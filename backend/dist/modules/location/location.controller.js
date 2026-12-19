"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLocation = getLocation;
exports.updateLocation = updateLocation;
exports.updateLocationMedia = updateLocationMedia;
const location_model_1 = require("./location.model");
const location_validation_1 = require("./location.validation");
const upload_1 = require("../../middlewares/upload");
const ok = (res, data) => res.status(200).json({ success: true, statusCode: 200, data });
const fail = (res, statusCode, message, errors) => res
    .status(statusCode)
    .json({
    success: false,
    statusCode,
    message,
    ...(errors ? { errors } : {}),
});
function handleError(res, error) {
    if (error?.name === "VersionError") {
        return fail(res, 409, "Location content changed. Refresh and try again.");
    }
    console.error("Location API:", error);
    return fail(res, 500, "Unable to process Location request");
}
// Public; returns only the unique Location page content.
// Shared UI sections continue using /about-us, /services, /projects and /enquiries.
async function getLocation(_req, res) {
    try {
        const page = await (0, location_model_1.ensureLocationPage)();
        return ok(res, page.section);
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function updateLocation(req, res) {
    const parsed = location_validation_1.updateLocationSchema.safeParse(req.body);
    if (!parsed.success) {
        return fail(res, 400, "Invalid location data", parsed.error.issues);
    }
    try {
        const page = await (0, location_model_1.ensureLocationPage)();
        const current = page.section;
        const input = parsed.data;
        page.section = location_validation_1.locationContentSchema.parse({
            banner: { ...current.banner, ...input.banner },
            controls: { ...current.controls, ...input.controls },
            seo: {
                ...current.seo,
                ...input.seo,
                openGraph: { ...current.seo.openGraph, ...input.seo?.openGraph },
            },
        });
        page.markModified("section");
        await page.save();
        return ok(res, page.section);
    }
    catch (error) {
        return handleError(res, error);
    }
}
// multipart/form-data: target=video|poster, language=en|ar, file=<file>
async function updateLocationMedia(req, res) {
    const parsed = location_validation_1.locationMediaSchema.safeParse(req.body);
    if (!parsed.success) {
        return fail(res, 400, "Invalid media target or language", parsed.error.issues);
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
        const page = await (0, location_model_1.ensureLocationPage)();
        const uploaded = await (0, upload_1.uploadBuffer)(req.file.buffer, `atp/location/${target}`, resourceType);
        uploadedId = uploaded.publicId;
        page.section.banner[target][language] = uploaded;
        page.markModified("section");
        writeAttempted = true;
        await page.save();
        // Do not delete the previous asset automatically: it may be shared
        // by the other language or another website section.
        return ok(res, page.section);
    }
    catch (error) {
        // Only remove a new upload when the write definitely did not commit.
        if (uploadedId &&
            (!writeAttempted || error?.name === "VersionError")) {
            await (0, upload_1.deleteFromCloudinary)(uploadedId, resourceType).catch(() => { });
        }
        return handleError(res, error);
    }
}
