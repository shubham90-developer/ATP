"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCareers = getCareers;
exports.getAdminCareers = getAdminCareers;
exports.getCareerRole = getCareerRole;
exports.updateCareersSection = updateCareersSection;
exports.createCareerRole = createCareerRole;
exports.updateCareerRole = updateCareerRole;
exports.deleteCareerRole = deleteCareerRole;
exports.submitCareerApplication = submitCareerApplication;
exports.getCareerApplications = getCareerApplications;
exports.getCareerApplication = getCareerApplication;
exports.updateCareerApplication = updateCareerApplication;
exports.deleteCareerApplication = deleteCareerApplication;
const node_crypto_1 = require("node:crypto");
const mongoose_1 = require("mongoose");
const careers_model_1 = require("./careers.model");
const careers_validation_1 = require("./careers.validation");
const ok = (res, data, status = 200) => res.status(status).json({ success: true, statusCode: status, data });
const fail = (res, status, message, errors) => res
    .status(status)
    .json({
    success: false,
    statusCode: status,
    message,
    ...(errors ? { errors } : {}),
});
const handleError = (res, error) => {
    if (error?.name === "VersionError") {
        return fail(res, 409, "Careers data changed. Refresh and try again.");
    }
    console.error("Careers API:", error);
    return fail(res, 500, "Unable to process careers request");
};
const sorted = (roles) => [...roles].sort((a, b) => a.order - b.order);
async function getCareers(_req, res) {
    try {
        const page = await (0, careers_model_1.ensureCareersPage)();
        return ok(res, {
            section: page.section,
            roles: sorted(page.roles.filter((r) => r.status === "open")),
        });
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function getAdminCareers(_req, res) {
    try {
        const page = await (0, careers_model_1.ensureCareersPage)();
        return ok(res, { section: page.section, roles: sorted(page.roles) });
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function getCareerRole(req, res) {
    try {
        const page = await (0, careers_model_1.ensureCareersPage)();
        const role = page.roles.find((r) => r.slug === req.params.slug && r.status === "open");
        return role ? ok(res, role) : fail(res, 404, "Job not found");
    }
    catch (error) {
        return handleError(res, error);
    }
}
// Admin saves the complete bilingual page section (no roles in this request).
async function updateCareersSection(req, res) {
    const parsed = careers_validation_1.sectionSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid careers section", parsed.error.issues);
    try {
        const page = await (0, careers_model_1.ensureCareersPage)();
        page.section = parsed.data;
        page.markModified("section");
        await page.save();
        return ok(res, page.section);
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function createCareerRole(req, res) {
    const parsed = careers_validation_1.roleInputSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid job", parsed.error.issues);
    try {
        const page = await (0, careers_model_1.ensureCareersPage)();
        if (page.roles.some((r) => r.slug === parsed.data.slug))
            return fail(res, 409, "Job slug already exists");
        const role = { ...parsed.data, id: (0, node_crypto_1.randomUUID)() };
        page.roles = [...page.roles, role];
        page.markModified("roles");
        await page.save();
        return ok(res, role, 201);
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function updateCareerRole(req, res) {
    const parsed = careers_validation_1.updateRoleSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid job update", parsed.error.issues);
    try {
        const page = await (0, careers_model_1.ensureCareersPage)();
        const current = page.roles.find((r) => r.id === req.params.id);
        if (!current)
            return fail(res, 404, "Job not found");
        const role = { ...current, ...parsed.data };
        if (page.roles.some((r) => r.id !== current.id && r.slug === role.slug))
            return fail(res, 409, "Job slug already exists");
        page.roles = page.roles.map((r) => (r.id === role.id ? role : r));
        page.markModified("roles");
        await page.save();
        return ok(res, role);
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function deleteCareerRole(req, res) {
    try {
        const page = await (0, careers_model_1.ensureCareersPage)();
        if (!page.roles.some((r) => r.id === req.params.id))
            return fail(res, 404, "Job not found");
        page.roles = page.roles.filter((r) => r.id !== req.params.id);
        page.markModified("roles");
        await page.save();
        // Existing applications retain their role title, slug and ID.
        return ok(res, { message: "Job deleted" });
    }
    catch (error) {
        return handleError(res, error);
    }
}
// Public application form. Role title is resolved from the database, not trusted from client input.
async function submitCareerApplication(req, res) {
    const parsed = careers_validation_1.applicationSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid application", parsed.error.issues);
    try {
        const page = await (0, careers_model_1.ensureCareersPage)();
        const role = page.roles.find((r) => r.slug === req.params.slug && r.status === "open");
        if (!role)
            return fail(res, 404, "This job is no longer accepting applications");
        const application = await careers_model_1.CareerApplication.create({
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
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function getCareerApplications(req, res) {
    try {
        const page = Math.min(100000, Math.max(1, Number.parseInt(String(req.query.page ?? "1"), 10) || 1));
        const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit ?? "20"), 10) || 20));
        const status = req.query.status;
        const roleId = req.query.roleId;
        const filter = {};
        if (status !== undefined) {
            const validStatus = careers_validation_1.applicationStatuses.find((s) => s === status);
            if (!validStatus)
                return fail(res, 400, "Invalid status");
            filter.status = validStatus;
        }
        if (roleId !== undefined) {
            if (typeof roleId !== "string" || roleId.length > 100)
                return fail(res, 400, "Invalid job ID");
            filter.roleId = roleId;
        }
        const [data, total] = await Promise.all([
            careers_model_1.CareerApplication.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            careers_model_1.CareerApplication.countDocuments(filter),
        ]);
        return res.json({
            success: true,
            statusCode: 200,
            data,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function getCareerApplication(req, res) {
    if (!(0, mongoose_1.isValidObjectId)(req.params.id))
        return fail(res, 400, "Invalid application ID");
    try {
        const item = await careers_model_1.CareerApplication.findById(req.params.id).lean();
        return item ? ok(res, item) : fail(res, 404, "Application not found");
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function updateCareerApplication(req, res) {
    if (!(0, mongoose_1.isValidObjectId)(req.params.id))
        return fail(res, 400, "Invalid application ID");
    const parsed = careers_validation_1.updateApplicationSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid application update", parsed.error.issues);
    try {
        const item = await careers_model_1.CareerApplication.findByIdAndUpdate(req.params.id, { $set: parsed.data }, {
            returnDocument: "after",
            runValidators: true,
        });
        return item ? ok(res, item) : fail(res, 404, "Application not found");
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function deleteCareerApplication(req, res) {
    if (!(0, mongoose_1.isValidObjectId)(req.params.id))
        return fail(res, 400, "Invalid application ID");
    try {
        const item = await careers_model_1.CareerApplication.findByIdAndDelete(req.params.id);
        return item
            ? ok(res, { message: "Application deleted" })
            : fail(res, 404, "Application not found");
    }
    catch (error) {
        return handleError(res, error);
    }
}
