import type { Request, Response } from "express";
import { ensureWhyAtpPage } from "./why-atp.model";
import {
  whyAtpContentSchema,
  updateWhyAtpSchema,
  whyAtpMediaSchema,
} from "./why-atp.validation";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

const ok = (res: Response, data: unknown) =>
  res.status(200).json({ success: true, statusCode: 200, data });

const fail = (
  res: Response,
  statusCode: number,
  message: string,
  errors?: unknown,
) =>
  res
    .status(statusCode)
    .json({
      success: false,
      statusCode,
      message,
      ...(errors ? { errors } : {}),
    });

function handleError(res: Response, error: unknown) {
  if ((error as { name?: string })?.name === "VersionError") {
    return fail(res, 409, "Why ATP content changed. Refresh and try again.");
  }
  console.error("Why ATP API:", error);
  return fail(res, 500, "Unable to process Why ATP request");
}

// Public; returns only the unique WhyAtp page content.
// Shared counters, Who We Serve and awards continue using /about-us.
export async function getWhyAtp(_req: Request, res: Response) {
  try {
    const page = await ensureWhyAtpPage();
    return ok(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateWhyAtp(req: Request, res: Response) {
  const parsed = updateWhyAtpSchema.safeParse(req.body);
  if (!parsed.success) {
    return fail(res, 400, "Invalid Why ATP data", parsed.error.issues);
  }

  try {
    const page = await ensureWhyAtpPage();
    const current = page.section;
    const input = parsed.data;

    page.section = whyAtpContentSchema.parse({
      banner: { ...current.banner, ...input.banner },
      controls: { ...current.controls, ...input.controls },
      whyChooseUs: { ...current.whyChooseUs, ...input.whyChooseUs },
      seo: {
        ...current.seo,
        ...input.seo,
        openGraph: { ...current.seo.openGraph, ...input.seo?.openGraph },
      },
    });

    page.markModified("section");
    await page.save();
    return ok(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

// multipart/form-data: target=video|poster|image, language=en|ar, file=<file>
export async function updateWhyAtpMedia(req: Request, res: Response) {
  const parsed = whyAtpMediaSchema.safeParse(req.body);
  if (!parsed.success) {
    return fail(
      res,
      400,
      "Invalid media target or language",
      parsed.error.issues,
    );
  }

  const { target, language } = parsed.data;
  const resourceType = target === "video" ? "video" : "image";
  if (!req.file || !req.file.mimetype.startsWith(resourceType + "/")) {
    return fail(res, 400, `Please upload a valid ${resourceType} file`);
  }
  const maxMB = resourceType === "image" ? 10 : 100;
  if (req.file.size > maxMB * 1024 * 1024) {
    return fail(res, 400, `File must be ${maxMB} MB or smaller`);
  }

  let uploadedId = "";
  let writeAttempted = false;
  try {
    const page = await ensureWhyAtpPage();
    const uploaded = await uploadBuffer(
      req.file.buffer,
      `atp/why-atp/${target}`,
      resourceType,
    );

    uploadedId = uploaded.publicId;
    if (target === "image") {
      page.section.whyChooseUs.image[language] = uploaded;
    } else {
      page.section.banner[target][language] = uploaded;
    }
    page.markModified("section");
    writeAttempted = true;
    await page.save();

    // Do not delete the previous asset automatically: it may be shared
    // by the other language or another website section.
    return ok(res, page.section);
  } catch (error) {
    // Only remove a new upload when the write definitely did not commit.
    if (
      uploadedId &&
      (!writeAttempted || (error as { name?: string })?.name === "VersionError")
    ) {
      await deleteFromCloudinary(uploadedId, resourceType).catch(() => {});
    }
    return handleError(res, error);
  }
}
