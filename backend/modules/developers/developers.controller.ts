import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { ensureDevelopersPage } from "./developers.model";
import {
  createDeveloperSchema,
  updateDeveloperSchema,
  updateSectionSchema,
  developerSchema,
  sectionSchema,
  developerIdSchema,
  uploadLogoSchema,
} from "./developers.validation";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";
import type { IDeveloper } from "./developers.interface";

const ok = (res: Response, data: unknown, statusCode = 200) =>
  res.status(statusCode).json({ success: true, statusCode, data });

const fail = (
  res: Response,
  statusCode: number,
  message: string,
  errors?: unknown,
) =>
  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(errors ? { errors } : {}),
  });

const handleError = (res: Response, error: unknown) => {
  if ((error as { name?: string })?.name === "VersionError") {
    return fail(res, 409, "Content changed. Refresh and try again.");
  }
  console.error("Developers API:", error);
  return fail(res, 500, "Unable to process developers request");
};

const ordered = (developers: IDeveloper[]) =>
  [...developers].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

export async function getDevelopers(_req: Request, res: Response) {
  try {
    const page = await ensureDevelopersPage();
    return ok(res, {
      section: page.section,
      developers: ordered(page.developers),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getDevelopersSection(_req: Request, res: Response) {
  try {
    const page = await ensureDevelopersPage();
    return ok(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getDeveloper(req: Request, res: Response) {
  const id = developerIdSchema.safeParse(req.params.id);
  if (!id.success) return fail(res, 400, "Invalid developer id");
  try {
    const page = await ensureDevelopersPage();
    const developer = page.developers.find((d) => d.id === id.data);
    if (!developer) return fail(res, 404, "Developer not found");
    return ok(res, developer);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function createDeveloper(req: Request, res: Response) {
  const parsed = createDeveloperSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid developer data", parsed.error.issues);
  try {
    const page = await ensureDevelopersPage();
    const developer: IDeveloper = developerSchema.parse({
      ...parsed.data,
      id: randomUUID(),
    });
    page.developers.push(developer);
    page.markModified("developers");
    await page.save();
    return ok(res, developer, 201);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateDeveloper(req: Request, res: Response) {
  const id = developerIdSchema.safeParse(req.params.id);
  if (!id.success) return fail(res, 400, "Invalid developer id");
  const parsed = updateDeveloperSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid developer data", parsed.error.issues);
  try {
    const page = await ensureDevelopersPage();
    const index = page.developers.findIndex((d) => d.id === id.data);
    if (index === -1) return fail(res, 404, "Developer not found");
    const developer = developerSchema.parse({
      ...page.developers[index],
      ...parsed.data,
    });
    page.developers[index] = developer;
    page.markModified("developers");
    await page.save();
    return ok(res, developer);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function deleteDeveloper(req: Request, res: Response) {
  const id = developerIdSchema.safeParse(req.params.id);
  if (!id.success) return fail(res, 400, "Invalid developer id");
  try {
    const page = await ensureDevelopersPage();
    const index = page.developers.findIndex((d) => d.id === id.data);
    if (index === -1) return fail(res, 404, "Developer not found");
    page.developers.splice(index, 1);
    page.markModified("developers");
    await page.save();
    // Logos may be shared, so do not automatically delete Cloudinary assets.
    return ok(res, { id: id.data, message: "Developer deleted successfully" });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateDevelopersSection(req: Request, res: Response) {
  const parsed = updateSectionSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid section data", parsed.error.issues);
  try {
    const page = await ensureDevelopersPage();
    page.section = sectionSchema.parse({ ...page.section, ...parsed.data });
    page.markModified("section");
    await page.save();
    return ok(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

// multipart/form-data: language (en|ar), image (file)
export async function updateDeveloperLogo(req: Request, res: Response) {
  const id = developerIdSchema.safeParse(req.params.id);
  if (!id.success) return fail(res, 400, "Invalid developer id");
  const parsed = uploadLogoSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, 400, "Select language en or ar");
  if (!req.file || !req.file.mimetype.startsWith("image/")) {
    return fail(res, 400, "An image file is required");
  }
  if (req.file.size > 10 * 1024 * 1024) {
    return fail(res, 400, "Logo must be 10 MB or smaller");
  }

  let uploadedId = "";
  let writeAttempted = false;
  try {
    const page = await ensureDevelopersPage();
    const developer = page.developers.find((d) => d.id === id.data);
    if (!developer) return fail(res, 404, "Developer not found");
    const image = await uploadBuffer(
      req.file.buffer,
      "atp/developers/logos",
      "image",
    );
    uploadedId = image.publicId;
    developer.logo[parsed.data.language] = image;
    page.markModified("developers");
    writeAttempted = true;
    await page.save();
    return ok(res, developer);
  } catch (error) {
    // Avoid deleting an asset if the database commit outcome is uncertain.
    if (
      uploadedId &&
      (!writeAttempted || (error as { name?: string })?.name === "VersionError")
    ) {
      await deleteFromCloudinary(uploadedId, "image").catch(() => {});
    }
    return handleError(res, error);
  }
}
