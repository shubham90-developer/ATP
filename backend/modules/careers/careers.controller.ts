import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { isValidObjectId } from "mongoose";
import { CareerApplication, ensureCareersPage } from "./careers.model";
import type { ICareerRole, ApplicationStatus } from "./careers.interface";
import {
  sectionSchema,
  roleInputSchema,
  updateRoleSchema,
  applicationSchema,
  updateApplicationSchema,
  applicationStatuses,
} from "./careers.validation";

const ok = (res: Response, data: unknown, status = 200) =>
  res.status(status).json({ success: true, statusCode: status, data });
const fail = (
  res: Response,
  status: number,
  message: string,
  errors?: unknown,
) =>
  res
    .status(status)
    .json({
      success: false,
      statusCode: status,
      message,
      ...(errors ? { errors } : {}),
    });
const handleError = (res: Response, error: unknown) => {
  if ((error as { name?: string })?.name === "VersionError") {
    return fail(res, 409, "Careers data changed. Refresh and try again.");
  }
  console.error("Careers API:", error);
  return fail(res, 500, "Unable to process careers request");
};
const sorted = (roles: ICareerRole[]) =>
  [...roles].sort((a, b) => a.order - b.order);

export async function getCareers(_req: Request, res: Response) {
  try {
    const page = await ensureCareersPage();
    return ok(res, {
      section: page.section,
      roles: sorted(page.roles.filter((r) => r.status === "open")),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getAdminCareers(_req: Request, res: Response) {
  try {
    const page = await ensureCareersPage();
    return ok(res, { section: page.section, roles: sorted(page.roles) });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getCareerRole(req: Request, res: Response) {
  try {
    const page = await ensureCareersPage();
    const role = page.roles.find(
      (r) => r.slug === req.params.slug && r.status === "open",
    );
    return role ? ok(res, role) : fail(res, 404, "Job not found");
  } catch (error) {
    return handleError(res, error);
  }
}

// Admin saves the complete bilingual page section (no roles in this request).
export async function updateCareersSection(req: Request, res: Response) {
  const parsed = sectionSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid careers section", parsed.error.issues);
  try {
    const page = await ensureCareersPage();
    page.section = parsed.data;
    page.markModified("section");
    await page.save();
    return ok(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function createCareerRole(req: Request, res: Response) {
  const parsed = roleInputSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid job", parsed.error.issues);
  try {
    const page = await ensureCareersPage();
    if (page.roles.some((r) => r.slug === parsed.data.slug))
      return fail(res, 409, "Job slug already exists");
    const role: ICareerRole = { ...parsed.data, id: randomUUID() };
    page.roles = [...page.roles, role];
    page.markModified("roles");
    await page.save();
    return ok(res, role, 201);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateCareerRole(req: Request, res: Response) {
  const parsed = updateRoleSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid job update", parsed.error.issues);
  try {
    const page = await ensureCareersPage();
    const current = page.roles.find((r) => r.id === req.params.id);
    if (!current) return fail(res, 404, "Job not found");
    const role: ICareerRole = { ...current, ...parsed.data };
    if (page.roles.some((r) => r.id !== current.id && r.slug === role.slug))
      return fail(res, 409, "Job slug already exists");
    page.roles = page.roles.map((r) => (r.id === role.id ? role : r));
    page.markModified("roles");
    await page.save();
    return ok(res, role);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function deleteCareerRole(req: Request, res: Response) {
  try {
    const page = await ensureCareersPage();
    if (!page.roles.some((r) => r.id === req.params.id))
      return fail(res, 404, "Job not found");
    page.roles = page.roles.filter((r) => r.id !== req.params.id);
    page.markModified("roles");
    await page.save();
    // Existing applications retain their role title, slug and ID.
    return ok(res, { message: "Job deleted" });
  } catch (error) {
    return handleError(res, error);
  }
}

// Public application form. Role title is resolved from the database, not trusted from client input.
export async function submitCareerApplication(req: Request, res: Response) {
  const parsed = applicationSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid application", parsed.error.issues);
  try {
    const page = await ensureCareersPage();
    const role = page.roles.find(
      (r) => r.slug === req.params.slug && r.status === "open",
    );
    if (!role)
      return fail(res, 404, "This job is no longer accepting applications");
    const application = await CareerApplication.create({
      ...parsed.data,
      roleId: role.id,
      roleSlug: role.slug,
      roleTitle: role.title,
    });
    return res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Application submitted successfully",
      data: { _id: application._id },
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getCareerApplications(req: Request, res: Response) {
  try {
    const page = Math.min(
      100000,
      Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1),
    );
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(String(req.query.limit ?? "20"), 10) || 20),
    );
    const status = req.query.status;
    const roleId = req.query.roleId;
    const filter: { status?: ApplicationStatus; roleId?: string } = {};
    if (status !== undefined) {
      const validStatus = applicationStatuses.find((s) => s === status);
      if (!validStatus) return fail(res, 400, "Invalid status");
      filter.status = validStatus;
    }
    if (roleId !== undefined) {
      if (typeof roleId !== "string" || roleId.length > 100)
        return fail(res, 400, "Invalid job ID");
      filter.roleId = roleId;
    }
    const [data, total] = await Promise.all([
      CareerApplication.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      CareerApplication.countDocuments(filter),
    ]);
    return res.json({
      success: true,
      statusCode: 200,
      data,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getCareerApplication(req: Request, res: Response) {
  if (!isValidObjectId(req.params.id))
    return fail(res, 400, "Invalid application ID");
  try {
    const item = await CareerApplication.findById(req.params.id).lean();
    return item ? ok(res, item) : fail(res, 404, "Application not found");
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateCareerApplication(req: Request, res: Response) {
  if (!isValidObjectId(req.params.id))
    return fail(res, 400, "Invalid application ID");
  const parsed = updateApplicationSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid application update", parsed.error.issues);
  try {
    const item = await CareerApplication.findByIdAndUpdate(
      req.params.id,
      { $set: parsed.data },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );
    return item ? ok(res, item) : fail(res, 404, "Application not found");
  } catch (error) {
    return handleError(res, error);
  }
}

export async function deleteCareerApplication(req: Request, res: Response) {
  if (!isValidObjectId(req.params.id))
    return fail(res, 400, "Invalid application ID");
  try {
    const item = await CareerApplication.findByIdAndDelete(req.params.id);
    return item
      ? ok(res, { message: "Application deleted" })
      : fail(res, 404, "Application not found");
  } catch (error) {
    return handleError(res, error);
  }
}
