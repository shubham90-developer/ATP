"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAboutUsData = exports.createAboutUsData = void 0;
exports.getAboutUsData = getAboutUsData;
exports.updateAboutUsImage = updateAboutUsImage;
exports.deleteAboutUsData = deleteAboutUsData;
const aboutUs_model_1 = require("./aboutUs.model");
const aboutUs_validation_1 = require("./aboutUs.validation");
const upload_1 = require("../../middlewares/upload");
const imageLists = new Set([
    "methodology.steps",
    "awards.items",
    "leadership.members",
    "team.members",
    "homeAbout.images",
]);
const emptyImages = () => ({ en: [], ar: [] });
const duplicate = (err) => typeof err === "object" &&
    err !== null &&
    "code" in err &&
    err.code === 11000;
// Insert defaults only once. Preserve updates, including data from the earlier ATP hero module.
async function getOrCreate() {
    let about = await aboutUs_model_1.AboutUs.findById(aboutUs_model_1.ABOUT_US_ID);
    if (!about) {
        try {
            return await aboutUs_model_1.AboutUs.create({ _id: aboutUs_model_1.ABOUT_US_ID, ...aboutUs_model_1.DEFAULT_ABOUT_US });
        }
        catch (err) {
            if (!duplicate(err))
                throw err;
            about = await aboutUs_model_1.AboutUs.findById(aboutUs_model_1.ABOUT_US_ID);
            if (!about)
                throw err;
        }
    }
    // If the earlier hero-only version exists, fill only missing fields.
    let changed = false;
    for (const [key, defaults] of Object.entries(aboutUs_model_1.DEFAULT_ABOUT_US)) {
        if (about.get(key) == null) {
            about.set(key, defaults);
            changed = true;
        }
        else if (key !== "watermark") {
            for (const [field, value] of Object.entries(defaults)) {
                if (about.get(`${key}.${field}`) == null) {
                    about.set(`${key}.${field}`, value);
                    changed = true;
                }
            }
        }
    }
    if (changed) {
        try {
            await about.save();
        }
        catch (err) {
            if (!(err instanceof Error && err.name === "VersionError"))
                throw err;
            const updated = await aboutUs_model_1.AboutUs.findById(aboutUs_model_1.ABOUT_US_ID);
            if (!updated)
                throw err;
            return updated;
        }
    }
    return about;
}
function collectImageIds(value) {
    if (!value || typeof value !== "object")
        return [];
    if (Array.isArray(value))
        return value.flatMap(collectImageIds);
    const item = value;
    if (typeof item.url === "string" && typeof item.publicId === "string") {
        return item.publicId ? [item.publicId] : [];
    }
    return Object.values(item).flatMap(collectImageIds);
}
async function removeImages(ids) {
    await Promise.allSettled([...new Set(ids)].map((id) => (0, upload_1.deleteFromCloudinary)(id, "image")));
}
async function removeOrphans(previousIds, about) {
    const retainedIds = new Set(collectImageIds(about.toObject()));
    await removeImages(previousIds.filter((id) => !retainedIds.has(id)));
}
function applyUpdates(about, data) {
    for (const [section, values] of Object.entries(data)) {
        if (!values)
            continue;
        for (const [field, value] of Object.entries(values)) {
            if (value === undefined)
                continue;
            const path = `${section}.${field}`;
            if (imageLists.has(path)) {
                // Keep each image when its item is edited or reordered.
                const current = (about.get(path) ?? []);
                const incoming = value;
                const merged = incoming.map((row) => {
                    const old = current.find((item) => item.id === row.id);
                    return { ...row, image: old?.image ?? emptyImages() };
                });
                about.set(path, merged);
            }
            else if (path === "seo.openGraph") {
                for (const [key, val] of Object.entries(value)) {
                    if (val !== undefined)
                        about.set(`${path}.${key}`, val);
                }
            }
            else {
                about.set(path, value);
            }
        }
    }
}
function handleError(res, err) {
    if (duplicate(err) ||
        (err instanceof Error &&
            ["VersionError", "DocumentNotFoundError"].includes(err.name))) {
        res.status(409).json({
            success: false,
            statusCode: 409,
            message: "Content changed. Reload and try again.",
        });
        return;
    }
    console.error("About Us:", err);
    res.status(500).json({
        success: false,
        statusCode: 500,
        message: "About Us request failed",
    });
}
// GET /about-us — public; creates the original default content if absent.
async function getAboutUsData(_req, res) {
    try {
        const data = await getOrCreate();
        res.status(200).json({ success: true, statusCode: 200, data });
    }
    catch (err) {
        handleError(res, err);
    }
}
async function saveContent(req, res, create) {
    try {
        const parsed = aboutUs_validation_1.updateAboutUsSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
            res.status(400).json({
                success: false,
                statusCode: 400,
                message: "Invalid About Us data",
                errors: parsed.error.issues,
            });
            return;
        }
        if (!create &&
            !Object.values(parsed.data).some((section) => section && Object.keys(section).length)) {
            res.status(400).json({
                success: false,
                statusCode: 400,
                message: "No changes provided",
            });
            return;
        }
        if (create && (await aboutUs_model_1.AboutUs.exists({ _id: aboutUs_model_1.ABOUT_US_ID }))) {
            res.status(409).json({
                success: false,
                statusCode: 409,
                message: "About Us already exists. Use PATCH.",
            });
            return;
        }
        const about = create
            ? new aboutUs_model_1.AboutUs({ _id: aboutUs_model_1.ABOUT_US_ID, ...aboutUs_model_1.DEFAULT_ABOUT_US })
            : await getOrCreate();
        const oldIds = collectImageIds(about.toObject());
        applyUpdates(about, parsed.data);
        await about.save();
        await removeOrphans(oldIds, about);
        const statusCode = create ? 201 : 200;
        res.status(statusCode).json({
            success: true,
            statusCode,
            message: create ? "About Us created" : "About Us updated",
            data: about,
        });
    }
    catch (err) {
        handleError(res, err);
    }
}
const createAboutUsData = (req, res) => saveContent(req, res, true);
exports.createAboutUsData = createAboutUsData;
const updateAboutUsData = (req, res) => saveContent(req, res, false);
exports.updateAboutUsData = updateAboutUsData;
// Resolve a whitelisted target, never an arbitrary client-supplied MongoDB path.
function resolveImagePath(about, target, itemId) {
    if (!imageLists.has(target))
        return target;
    const rows = (about.get(target) ?? []);
    const index = rows.findIndex((item) => item.id === itemId);
    return index === -1 ? null : `${target}.${index}.image`;
}
// PATCH /about-us/image — multipart: target, language, optional itemId, image.
async function updateAboutUsImage(req, res) {
    let newMedia;
    try {
        const parsed = aboutUs_validation_1.imageUploadSchema.safeParse(req.body ?? {});
        if (!parsed.success ||
            !req.file ||
            !req.file.mimetype.startsWith("image/")) {
            res.status(400).json({
                success: false,
                statusCode: 400,
                message: "Provide a valid image, target, language and itemId where required",
                ...(parsed.success ? {} : { errors: parsed.error.issues }),
            });
            return;
        }
        const { target, language, itemId } = parsed.data;
        const about = await getOrCreate();
        const path = resolveImagePath(about, target, itemId);
        if (!path) {
            res.status(404).json({
                success: false,
                statusCode: 404,
                message: "Image item not found",
            });
            return;
        }
        const oldIds = collectImageIds(about.toObject());
        newMedia = await (0, upload_1.uploadBuffer)(req.file.buffer, "atp-website/about-us", "image");
        // Replace this language only; preserve the other language.
        about.set(`${path}.${language}`, [newMedia]);
        await about.save();
        newMedia = undefined; // MongoDB now references this image.
        await removeOrphans(oldIds, about);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Image updated",
            data: about,
        });
    }
    catch (err) {
        if (newMedia)
            await removeImages([newMedia.publicId]);
        handleError(res, err);
    }
}
// DELETE /about-us — the next GET automatically restores the defaults.
async function deleteAboutUsData(_req, res) {
    try {
        const about = await aboutUs_model_1.AboutUs.findByIdAndDelete(aboutUs_model_1.ABOUT_US_ID);
        if (!about) {
            res.status(404).json({
                success: false,
                statusCode: 404,
                message: "About Us not found",
            });
            return;
        }
        await removeImages(collectImageIds(about.toObject()));
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "About Us deleted. Defaults will be recreated on next GET.",
        });
    }
    catch (err) {
        handleError(res, err);
    }
}
