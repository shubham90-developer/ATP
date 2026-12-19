"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSettings = exports.getSettings = void 0;
const model_1 = require("./model");
const default_1 = require("./default");
const validation_1 = require("./validation");
const upload_1 = require("../../middlewares/upload");
const filter = { singleton: default_1.SITE_SETTINGS_ID };
const getOrCreate = async () => {
    try {
        return await model_1.SiteSettingsModel.findOneAndUpdate(filter, { $setOnInsert: structuredClone(default_1.DEFAULT_SITE_SETTINGS) }, {
            upsert: true,
            returnDocument: "after",
            setDefaultsOnInsert: true,
        });
    }
    catch (error) {
        // Handle two simultaneous initial requests racing to create the singleton.
        if (error?.code === 11000) {
            return model_1.SiteSettingsModel.findOne(filter);
        }
        throw error;
    }
};
const publicData = (settings) => ({
    ...settings,
    // Older settings records may have an empty image URL; keep the site visible.
    logo: settings.logo?.url ? settings.logo : default_1.DEFAULT_SITE_SETTINGS.logo,
    footerLogo: settings.footerLogo?.url
        ? settings.footerLogo
        : settings.logo?.url
            ? settings.logo
            : default_1.DEFAULT_SITE_SETTINGS.footerLogo,
});
const getSettings = async (_req, res) => {
    try {
        const settings = await getOrCreate();
        if (!settings)
            throw new Error("Settings not found");
        return res.json({
            success: true,
            data: publicData(settings.toObject()),
        });
    }
    catch (error) {
        console.error("getSettings:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch settings",
        });
    }
};
exports.getSettings = getSettings;
const mediaFields = [
    { field: "logo", path: "logo" },
    { field: "footerLogo", path: "footerLogo" },
    { field: "favicon", path: "favicon" },
    { field: "bayutLogo", path: "propertyPortals.bayut.logo" },
    { field: "dubizzleLogo", path: "propertyPortals.dubizzle.logo" },
];
const removeImage = async (publicId) => {
    if (!publicId)
        return;
    try {
        await (0, upload_1.deleteFromCloudinary)(publicId, "image");
    }
    catch (error) {
        // The settings update has already succeeded; a cleanup failure must not
        // roll back the new image URL.
        console.error("Settings image cleanup failed:", error);
    }
};
const updateSettings = async (req, res) => {
    // Existing admin RTK sends a JSON string named "data" inside FormData.
    // Plain JSON PATCH requests are also supported.
    let input = req.body ?? {};
    if (typeof req.body?.data === "string") {
        try {
            input = JSON.parse(req.body.data);
        }
        catch {
            return res.status(400).json({
                success: false,
                message: "Invalid JSON in data field",
            });
        }
    }
    const parsed = validation_1.updateSiteSettingsSchema.safeParse(input);
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            message: "Invalid site settings",
            errors: parsed.error.issues,
        });
    }
    const { socials, propertyPortals, ...rest } = parsed.data;
    const update = { ...rest };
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
    const files = req.files;
    const uploaded = [];
    let saved = false;
    try {
        const current = await getOrCreate();
        if (!current)
            throw new Error("Settings not found");
        const previous = new Map();
        for (const { field, path } of mediaFields) {
            const file = files?.[field]?.[0];
            if (!file)
                continue;
            const oldMedia = current.get(path);
            if (oldMedia?.publicId)
                previous.set(path, oldMedia.publicId);
            const result = await (0, upload_1.uploadBuffer)(file.buffer, "atp/site-settings/" + field, "image");
            uploaded.push(result);
            update[path] = result;
        }
        if (Object.keys(update).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one settings field or image",
            });
        }
        const data = await model_1.SiteSettingsModel.findOneAndUpdate(filter, { $set: update }, { returnDocument: "after", runValidators: true });
        if (!data)
            throw new Error("Settings not found");
        saved = true;
        // Only remove replaced Cloudinary images after the database has saved the
        // new values. Keep images that are still referenced by another logo field.
        const activeIds = new Set(mediaFields.map(({ path }) => data.get(path)?.publicId));
        for (const id of new Set(previous.values())) {
            if (!activeIds.has(id))
                await removeImage(id);
        }
        return res.json({
            success: true,
            message: "Settings updated successfully",
            data: publicData(data.toObject()),
        });
    }
    catch (error) {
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
exports.updateSettings = updateSettings;
