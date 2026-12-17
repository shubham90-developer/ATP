import type { Request, Response } from "express";
import { ensureServicesPage } from "./services.model";
import {
  serviceSchema,
  updateServiceSchema,
  updateSectionSchema,
  uploadImageSchema,
} from "./services.validation";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";
import type { ILocalizedMedia, IService } from "./services.interface";

const result = (res: Response, data: unknown, statusCode = 200) =>
  res.status(statusCode).json({ success: true, statusCode, data });

const fail = (res: Response, statusCode: number, message: string) =>
  res.status(statusCode).json({ success: false, statusCode, message });

const handleError = (res: Response, error: unknown) => {
  if ((error as { name?: string })?.name === "VersionError") {
    return fail(res, 409, "Content changed. Refresh and try again.");
  }
  console.error("Services API:", error);
  return fail(res, 500, "Unable to process services request");
};

const ordered = (services: IService[]) =>
  [...services].sort((a, b) => a.order - b.order);
const lookupSlug = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, "-");

export async function getServices(req: Request, res: Response) {
  try {
    const page = await ensureServicesPage();
    return result(res, {
      section: page.section,
      services: ordered(page.services),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getServicesSection(_req: Request, res: Response) {
  try {
    const page = await ensureServicesPage();
    return result(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getService(req: Request, res: Response) {
  try {
    const page = await ensureServicesPage();
    // Supports both existing /services/Real%20Estate URLs and canonical slugs.
    const service = page.services.find(
      (s) => s.slug === lookupSlug(String(req.params.slug)),
    );
    if (!service) return fail(res, 404, "Service not found");
    return result(res, service);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function createService(req: Request, res: Response) {
  const parsed = serviceSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(
      res,
      400,
      parsed.error.issues
        .map((i) => i.path.join(".") + ": " + i.message)
        .join("; "),
    );
  try {
    const page = await ensureServicesPage();
    if (page.services.some((s) => s.slug === parsed.data.slug))
      return fail(res, 409, "Slug already exists");
    page.services.push(parsed.data);
    page.markModified("services");
    await page.save();
    return result(res, parsed.data, 201);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateService(req: Request, res: Response) {
  const parsed = updateServiceSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(
      res,
      400,
      parsed.error.issues
        .map((i) => i.path.join(".") + ": " + i.message)
        .join("; "),
    );
  try {
    const page = await ensureServicesPage();
    const index = page.services.findIndex(
      (s) => s.slug === String(req.params.slug),
    );
    if (index < 0) return fail(res, 404, "Service not found");
    // Omitted groups remain unchanged; supplied groups replace that group.
    const service = { ...page.services[index], ...parsed.data };
    page.services[index] = service;
    page.markModified("services");
    await page.save();
    return result(res, service);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function deleteService(req: Request, res: Response) {
  try {
    const page = await ensureServicesPage();
    const index = page.services.findIndex(
      (s) => s.slug === String(req.params.slug),
    );
    if (index < 0) return fail(res, 404, "Service not found");
    page.services.splice(index, 1);
    page.markModified("services");
    await page.save();
    // Media can be shared with other sections. Never destroy existing media blindly.
    return result(res, { message: "Service deleted" });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateServicesSection(req: Request, res: Response) {
  const parsed = updateSectionSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(
      res,
      400,
      parsed.error.issues
        .map((i) => i.path.join(".") + ": " + i.message)
        .join("; "),
    );
  try {
    const page = await ensureServicesPage();
    page.section = { ...page.section, ...parsed.data };
    page.markModified("section");
    await page.save();
    return result(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

// multipart/form-data: image, target, language, slug (service slots), index (clientImage).
export async function updateServiceImage(req: Request, res: Response) {
  const parsed = uploadImageSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid image target, language, slug or index");
  if (!req.file || !req.file.mimetype.startsWith("image/"))
    return fail(res, 400, "An image file is required");
  if (req.file.size > 10 * 1024 * 1024)
    return fail(res, 400, "Image must be 10 MB or smaller");

  const { target, language, slug, index } = parsed.data;
  let uploadedId = "";
  try {
    const page = await ensureServicesPage();
    let slot: ILocalizedMedia;
    let group: "section" | "services";
    if (target === "watermark") {
      slot = page.section.watermark;
      group = "section";
    } else if (target === "menuImage") {
      slot = page.section.menu.image;
      group = "section";
    } else if (target === "clientImage") {
      if (
        index === undefined ||
        !page.section.enquiryForm.clientImages[index]
      ) {
        return fail(res, 404, "Client image slot not found");
      }
      slot = page.section.enquiryForm.clientImages[index];
      group = "section";
    } else {
      if (!slug) return fail(res, 400, "slug is required for a service image");
      const service = page.services.find((s) => s.slug === slug);
      if (!service) return fail(res, 404, "Service not found");
      slot =
        target === "coverageImage"
          ? service.coverage.image
          : target === "cardImage"
            ? service.cardImage
            : service.homeImage;
      group = "services";
    }

    const uploaded = await uploadBuffer(
      req.file.buffer,
      "atp/services/images",
      "image",
    );
    uploadedId = uploaded.publicId;
    slot[language] = uploaded;
    page.markModified(group);
    await page.save();
    // Only delete a newly uploaded asset on a failed save; old assets may be shared.
    uploadedId = "";
    return result(res, { target, language, slug, index, image: uploaded });
  } catch (error) {
    if (uploadedId)
      await deleteFromCloudinary(uploadedId, "image").catch(() => {});
    return handleError(res, error);
  }
}
