import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Banner, DEFAULT_BANNER, DEFAULT_BANNER_MEDIA } from "./banner.mode";
import { createBannerSchema, updateBannerSchema } from "./banner.validation";
import type { IBanner, IMedia } from "./banner.interface";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";

const LANGS = ["en", "ar"] as const;

const MEDIA = [
  {
    key: "bgImages",
    type: "image",
    fields: { en: "bgImagesEn", ar: "bgImagesAr" },
  },
  {
    key: "bgVideos",
    type: "video",
    fields: { en: "bgVideosEn", ar: "bgVideosAr" },
  },
  {
    key: "posterImage",
    type: "image",
    fields: { en: "posterImageEn", ar: "posterImageAr" },
  },
] as const;

const ATP = { site: "atp" } as const;
const DEFAULT_ID = new mongoose.Types.ObjectId("6174702d62616e6e65722d31");
type Files = Record<string, Express.Multer.File[]>;
type Uploaded = IMedia & { type: "image" | "video" };

class InputError extends Error {}

const normalizeBody = (body: unknown): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(body ?? {}).map(([key, value]) => {
      if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
        try {
          return [key, JSON.parse(value)];
        } catch {
          // Zod will reject invalid JSON values.
        }
      }
      return [key, value];
    }),
  );

const fail = (res: Response, code: number, message: string) =>
  res.status(code).json({ status: "error", success: false, message });

const errorMessage = (error: unknown) => {
  if (error && typeof error === "object" && "message" in error)
    return String(error.message);
  return "Unable to process banner";
};

const handleError = (res: Response, error: unknown) => {
  const code =
    error instanceof InputError ||
    error instanceof mongoose.Error.ValidationError
      ? 400
      : error instanceof mongoose.Error.VersionError
        ? 409
        : 500;
  if (code === 500) console.error("Banner operation failed", error);
  return fail(
    res,
    code,
    code === 500 ? "Unable to process banner" : errorMessage(error),
  );
};

// Seed only when ATP has no records. The fixed ID prevents duplicate defaults
// from simultaneous requests. Existing audit records are never overwritten.
const ensureDefaultBanner = async () => {
  if (await Banner.exists(ATP)) return;
  try {
    await Banner.findOneAndUpdate(
      { _id: DEFAULT_ID, ...ATP },
      { $setOnInsert: { ...ATP, ...DEFAULT_BANNER, ...DEFAULT_BANNER_MEDIA } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );
  } catch (error) {
    if (!(await Banner.exists(ATP))) throw error;
  }
};

const validateFiles = (files: Files) => {
  for (const m of MEDIA) {
    for (const lang of LANGS) {
      for (const file of files[m.fields[lang]] ?? []) {
        if (!file.mimetype.startsWith(m.type + "/")) {
          throw new InputError(
            m.fields[lang] + " must contain " + m.type + " files",
          );
        }
        const limit = (m.type === "image" ? 10 : 100) * 1024 * 1024;
        if (file.size > limit)
          throw new InputError(
            file.originalname +
              " exceeds the " +
              (m.type === "image" ? 10 : 100) +
              " MB limit",
          );
      }
    }
  }
};

// New uploads replace only their own media field/language.
// Other languages and fields remain unchanged.
const applyMedia = async (
  banner: mongoose.HydratedDocument<IBanner>,
  files: Files,
  removePublicIds: string[],
  uploaded: Uploaded[],
) => {
  for (const m of MEDIA) {
    for (const lang of LANGS) {
      const current = banner[m.key][lang] ?? [];
      const selected = files[m.fields[lang]] ?? [];
      const next: IMedia[] = [];
      if (selected.length) {
        for (const file of selected) {
          const media = await uploadBuffer(
            file.buffer,
            "atp/home-banner/" + m.key,
            m.type,
          );
          uploaded.push({ ...media, type: m.type });
          next.push(media);
        }
      } else {
        for (const media of current) {
          if (!media.publicId || !removePublicIds.includes(media.publicId)) {
            next.push({ url: media.url, publicId: media.publicId });
          }
        }
      }
      banner.set(m.key + "." + lang, next);
    }
  }
};

// Clean up newly uploaded files if another upload fails before saving.
// Existing Cloudinary assets may be shared, so do not destroy them.
const cleanup = async (uploaded: Uploaded[]) => {
  await Promise.allSettled(
    uploaded.map((media) => deleteFromCloudinary(media.publicId, media.type)),
  );
};

export const getAllBanners = async (_req: Request, res: Response) => {
  try {
    await ensureDefaultBanner();
    const banners = await Banner.find(ATP).sort({ createdAt: 1 });
    return res.json({
      status: "success",
      success: true,
      results: banners.length,
      data: banners,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getBannerById = async (req: Request, res: Response) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return fail(res, 400, "Invalid banner id");
    const banner = await Banner.findOne({ _id: req.params.id, ...ATP });
    if (!banner) return fail(res, 404, "Banner not found");
    return res.json({ status: "success", success: true, data: banner });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createBanner = async (req: Request, res: Response) => {
  const uploaded: Uploaded[] = [];
  let saving = false;
  try {
    const parsed = createBannerSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success)
      return fail(
        res,
        400,
        parsed.error.issues
          .map((x) => x.path.join(".") + ": " + x.message)
          .join(", "),
      );
    const files = (req.files ?? {}) as Files;
    validateFiles(files);
    const banner = new Banner({ ...parsed.data, ...ATP });
    await applyMedia(banner, files, [], uploaded);
    await banner.validate();
    saving = true;
    await banner.save();
    return res
      .status(201)
      .json({ status: "success", success: true, data: banner });
  } catch (error) {
    if (!saving) await cleanup(uploaded);
    return handleError(res, error);
  }
};

export const updateBanner = async (req: Request, res: Response) => {
  const uploaded: Uploaded[] = [];
  let saving = false;
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return fail(res, 400, "Invalid banner id");
    const parsed = updateBannerSchema.safeParse(normalizeBody(req.body));
    if (!parsed.success)
      return fail(
        res,
        400,
        parsed.error.issues
          .map((x) => x.path.join(".") + ": " + x.message)
          .join(", "),
      );
    const banner = await Banner.findOne({ _id: req.params.id, ...ATP });
    if (!banner) return fail(res, 404, "Banner not found");
    const files = (req.files ?? {}) as Files;
    validateFiles(files);

    const { removePublicIds, ...textFields } = parsed.data;
    banner.set(textFields);
    await applyMedia(banner, files, removePublicIds, uploaded);
    await banner.validate();
    saving = true;
    await banner.save();
    return res.json({ status: "success", success: true, data: banner });
  } catch (error) {
    if (!saving || error instanceof mongoose.Error.VersionError)
      await cleanup(uploaded);
    return handleError(res, error);
  }
};

export const deleteBanner = async (req: Request, res: Response) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return fail(res, 400, "Invalid banner id");
    const banner = await Banner.findOneAndDelete({
      _id: req.params.id,
      ...ATP,
    });
    if (!banner) return fail(res, 404, "Banner not found");
    return res.json({
      status: "success",
      success: true,
      message: "Banner deleted",
    });
  } catch (error) {
    return handleError(res, error);
  }
};
