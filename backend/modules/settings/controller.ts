import type { Request, Response } from "express";
import { SiteSettingsModel } from "./model";
import { DEFAULT_SITE_SETTINGS, SITE_SETTINGS_ID } from "./default";
import { updateSiteSettingsSchema } from "./validation";
import { uploadBuffer, deleteFromCloudinary } from "../../middlewares/upload";
import type { Media, SiteSettings } from "./interface";

const filter = { singleton: SITE_SETTINGS_ID };

const getOrCreate = async () => {
  try {
    return await SiteSettingsModel.findOneAndUpdate(
      filter,
      { $setOnInsert: structuredClone(DEFAULT_SITE_SETTINGS) },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
      },
    );
  } catch (error) {
    // Handle two simultaneous initial requests racing to create the singleton.
    if ((error as { code?: number })?.code === 11000) {
      return SiteSettingsModel.findOne(filter);
    }
    throw error;
  }
};

const publicData = (settings: SiteSettings) => ({
  ...settings,
  // Older settings records may have an empty image URL; keep the site visible.
  logo: settings.logo?.url ? settings.logo : DEFAULT_SITE_SETTINGS.logo,
  footerLogo: settings.footerLogo?.url
    ? settings.footerLogo
    : settings.logo?.url
      ? settings.logo
      : DEFAULT_SITE_SETTINGS.footerLogo,
});

export const getSettings = async (_req: Request, res: Response) => {
  try {
    const settings = await getOrCreate();
    if (!settings) throw new Error("Settings not found");
    return res.json({
      success: true,
      data: publicData(settings.toObject()),
    });
  } catch (error) {
    console.error("getSettings:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch settings",
    });
  }
};

const mediaFields = [
  { field: "logo", path: "logo" },
  { field: "footerLogo", path: "footerLogo" },
  { field: "favicon", path: "favicon" },
  { field: "bayutLogo", path: "propertyPortals.bayut.logo" },
  { field: "dubizzleLogo", path: "propertyPortals.dubizzle.logo" },
] as const;

const removeImage = async (publicId: string) => {
  if (!publicId) return;
  try {
    await deleteFromCloudinary(publicId, "image");
  } catch (error) {
    // The settings update has already succeeded; a cleanup failure must not
    // roll back the new image URL.
    console.error("Settings image cleanup failed:", error);
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  // Existing admin RTK sends a JSON string named "data" inside FormData.
  // Plain JSON PATCH requests are also supported.
  let input: unknown = req.body ?? {};
  if (typeof req.body?.data === "string") {
    try {
      input = JSON.parse(req.body.data);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON in data field",
      });
    }
  }

  const parsed = updateSiteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid site settings",
      errors: parsed.error.issues,
    });
  }

  const { socials, propertyPortals, ...rest } = parsed.data;
  const update: Record<string, unknown> = { ...rest };

  // Merge nested fields individually so partial patches do not clear other
  // social links, portal metadata, or stored portal image information.
  for (const [key, value] of Object.entries(socials ?? {})) {
    update["socials." + key] = value;
  }
  for (const [key, portal] of Object.entries(propertyPortals ?? {})) {
    for (const [field, value] of Object.entries(portal ?? {})) {
      update["propertyPortals." + key + "." + field] = value;
    }
  }

  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  const uploaded: Media[] = [];
  let saved = false;

  try {
    const current = await getOrCreate();
    if (!current) throw new Error("Settings not found");

    const previous = new Map<string, string>();
    for (const { field, path } of mediaFields) {
      const file = files?.[field]?.[0];
      if (!file) continue;

      const oldMedia = current.get(path) as Media | undefined;
      if (oldMedia?.publicId) previous.set(path, oldMedia.publicId);

      const result = await uploadBuffer(
        file.buffer,
        "atp/site-settings/" + field,
        "image",
      );
      uploaded.push(result);
      update[path] = result;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one settings field or image",
      });
    }

    const data = await SiteSettingsModel.findOneAndUpdate(
      filter,
      { $set: update },
      { returnDocument: "after", runValidators: true },
    );
    if (!data) throw new Error("Settings not found");
    saved = true;

    // Only remove replaced Cloudinary images after the database has saved the
    // new values. Keep images that are still referenced by another logo field.
    const activeIds = new Set(
      mediaFields.map(
        ({ path }) => (data.get(path) as Media | undefined)?.publicId,
      ),
    );
    for (const id of new Set(previous.values())) {
      if (!activeIds.has(id)) await removeImage(id);
    }

    return res.json({
      success: true,
      message: "Settings updated successfully",
      data: publicData(data.toObject()),
    });
  } catch (error) {
    // If uploading or saving fails, clean up this request's new uploads.
    if (!saved) {
      await Promise.all(uploaded.map((media) => removeImage(media.publicId)));
    }
    console.error("updateSettings:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update settings",
    });
  }
};
