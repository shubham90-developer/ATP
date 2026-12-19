"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDevelopers = getDevelopers;
exports.getDevelopersSection = getDevelopersSection;
exports.getDeveloper = getDeveloper;
exports.createDeveloper = createDeveloper;
exports.updateDeveloper = updateDeveloper;
exports.deleteDeveloper = deleteDeveloper;
exports.updateDevelopersSection = updateDevelopersSection;
exports.updateDeveloperLogo = updateDeveloperLogo;
const node_crypto_1 = require("node:crypto");
const developers_model_1 = require("./developers.model");
const developers_validation_1 = require("./developers.validation");
const upload_1 = require("../../middlewares/upload");
const ok = (res, data, statusCode = 200) => res.status(statusCode).json({ success: true, statusCode, data });
const fail = (res, statusCode, message, errors) => res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(errors ? { errors } : {}),
});
const handleError = (res, error) => {
    if (error?.name === "VersionError") {
        return fail(res, 409, "Content changed. Refresh and try again.");
    }
    console.error("Developers API:", error);
    return fail(res, 500, "Unable to process developers request");
};
const ordered = (developers) => [...developers].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
async function getDevelopers(_req, res) {
    try {
        const page = await (0, developers_model_1.ensureDevelopersPage)();
        return ok(res, {
            section: page.section,
            developers: ordered(page.developers),
        });
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function getDevelopersSection(_req, res) {
    try {
        const page = await (0, developers_model_1.ensureDevelopersPage)();
        return ok(res, page.section);
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function getDeveloper(req, res) {
    const id = developers_validation_1.developerIdSchema.safeParse(req.params.id);
    if (!id.success)
        return fail(res, 400, "Invalid developer id");
    try {
        const page = await (0, developers_model_1.ensureDevelopersPage)();
        const developer = page.developers.find((d) => d.id === id.data);
        if (!developer)
            return fail(res, 404, "Developer not found");
        return ok(res, developer);
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function createDeveloper(req, res) {
    const parsed = developers_validation_1.createDeveloperSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid developer data", parsed.error.issues);
    try {
        const page = await (0, developers_model_1.ensureDevelopersPage)();
        const developer = developers_validation_1.developerSchema.parse({
            ...parsed.data,
            id: (0, node_crypto_1.randomUUID)(),
        });
        page.developers.push(developer);
        page.markModified("developers");
        await page.save();
        return ok(res, developer, 201);
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function updateDeveloper(req, res) {
    const id = developers_validation_1.developerIdSchema.safeParse(req.params.id);
    if (!id.success)
        return fail(res, 400, "Invalid developer id");
    const parsed = developers_validation_1.updateDeveloperSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid developer data", parsed.error.issues);
    try {
        const page = await (0, developers_model_1.ensureDevelopersPage)();
        const index = page.developers.findIndex((d) => d.id === id.data);
        if (index === -1)
            return fail(res, 404, "Developer not found");
        const developer = developers_validation_1.developerSchema.parse({
            ...page.developers[index],
            ...parsed.data,
        });
        page.developers[index] = developer;
        page.markModified("developers");
        await page.save();
        return ok(res, developer);
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function deleteDeveloper(req, res) {
    const id = developers_validation_1.developerIdSchema.safeParse(req.params.id);
    if (!id.success)
        return fail(res, 400, "Invalid developer id");
    try {
        const page = await (0, developers_model_1.ensureDevelopersPage)();
        const index = page.developers.findIndex((d) => d.id === id.data);
        if (index === -1)
            return fail(res, 404, "Developer not found");
        page.developers.splice(index, 1);
        page.markModified("developers");
        await page.save();
        // Logos may be shared, so do not automatically delete Cloudinary assets.
        return ok(res, { id: id.data, message: "Developer deleted successfully" });
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function updateDevelopersSection(req, res) {
    const parsed = developers_validation_1.updateSectionSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid section data", parsed.error.issues);
    try {
        const page = await (0, developers_model_1.ensureDevelopersPage)();
        page.section = developers_validation_1.sectionSchema.parse({ ...page.section, ...parsed.data });
        page.markModified("section");
        await page.save();
        return ok(res, page.section);
    }
    catch (error) {
        return handleError(res, error);
    }
}
// multipart/form-data: language (en|ar), image (file)
async function updateDeveloperLogo(req, res) {
    const id = developers_validation_1.developerIdSchema.safeParse(req.params.id);
    if (!id.success)
        return fail(res, 400, "Invalid developer id");
    const parsed = developers_validation_1.uploadLogoSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Select language en or ar");
    if (!req.file || !req.file.mimetype.startsWith("image/")) {
        return fail(res, 400, "An image file is required");
    }
    if (req.file.size > 10 * 1024 * 1024) {
        return fail(res, 400, "Logo must be 10 MB or smaller");
    }
    let uploadedId = "";
    let writeAttempted = false;
    try {
        const page = await (0, developers_model_1.ensureDevelopersPage)();
        const developer = page.developers.find((d) => d.id === id.data);
        if (!developer)
            return fail(res, 404, "Developer not found");
        const image = await (0, upload_1.uploadBuffer)(req.file.buffer, "atp/developers/logos", "image");
        uploadedId = image.publicId;
        developer.logo[parsed.data.language] = image;
        page.markModified("developers");
        writeAttempted = true;
        await page.save();
        return ok(res, developer);
    }
    catch (error) {
        // Avoid deleting an asset if the database commit outcome is uncertain.
        if (uploadedId &&
            (!writeAttempted || error?.name === "VersionError")) {
            await (0, upload_1.deleteFromCloudinary)(uploadedId, "image").catch(() => { });
        }
        return handleError(res, error);
    }
}
