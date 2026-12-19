"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateContactContent = exports.getContactContent = exports.deleteEnquiry = exports.updateEnquiry = exports.getEnquiry = exports.getEnquiries = exports.createEnquiry = void 0;
const mongoose_1 = require("mongoose");
const enquiry_model_1 = require("./enquiry.model");
const enquiry_interface_1 = require("./enquiry.interface");
const enquiry_validation_1 = require("./enquiry.validation");
// Lean reads of pre-existing enquiries do not contain newly added fields.
const withEnquiryDefaults = (item) => ({
    ...item,
    source: item.source ?? "general",
    phone: item.phone ?? "",
    preferredContact: item.preferredContact ?? "unspecified",
});
const createEnquiry = async (req, res, next) => {
    try {
        const parsed = enquiry_validation_1.createEnquirySchema.safeParse(req.body);
        if (!parsed.success)
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry",
                errors: parsed.error.flatten(),
            });
        const value = parsed.data;
        // Preserve all previous fields and store contact form submissions in the
        // same collection, without guessing the caller's country code.
        const enquiry = await enquiry_model_1.Enquiry.create("message" in value
            ? {
                name: value.name,
                email: value.email,
                companyName: value.companyName,
                countryCode: "",
                mobile: "",
                phone: value.phone,
                service: value.source === "quote" ? "Get a quote" : "General enquiry",
                requirements: value.message,
                source: value.source,
                preferredContact: value.preferredContact,
                language: value.language,
            }
            : value);
        return res.status(201).json({
            success: true,
            message: "Enquiry submitted successfully",
            data: { _id: enquiry._id },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createEnquiry = createEnquiry;
const getEnquiries = async (req, res, next) => {
    try {
        const page = Math.min(100000, Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1));
        const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit || "20"), 10) || 20));
        const filter = {};
        if (req.query.status !== undefined && req.query.status !== "") {
            const status = enquiry_validation_1.enquiryStatusSchema.safeParse(req.query.status);
            if (!status.success)
                return res
                    .status(400)
                    .json({ success: false, message: "Invalid status filter" });
            filter.status = status.data;
        }
        if (req.query.source !== undefined && req.query.source !== "") {
            const source = enquiry_validation_1.enquirySourceSchema.safeParse(req.query.source);
            if (!source.success)
                return res
                    .status(400)
                    .json({ success: false, message: "Invalid source filter" });
            if (source.data === "general") {
                // Old documents without a source are classified as general.
                filter.$or = [{ source: "general" }, { source: { $exists: false } }];
            }
            else
                filter.source = source.data;
        }
        const [items, total] = await Promise.all([
            enquiry_model_1.Enquiry.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            enquiry_model_1.Enquiry.countDocuments(filter),
        ]);
        return res.json({
            success: true,
            data: items.map(withEnquiryDefaults),
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getEnquiries = getEnquiries;
const getEnquiry = async (req, res, next) => {
    try {
        if (!(0, mongoose_1.isValidObjectId)(req.params.id))
            return res
                .status(400)
                .json({ success: false, message: "Invalid enquiry ID" });
        const item = await enquiry_model_1.Enquiry.findById(req.params.id).lean();
        if (!item)
            return res
                .status(404)
                .json({ success: false, message: "Enquiry not found" });
        return res.json({ success: true, data: withEnquiryDefaults(item) });
    }
    catch (error) {
        next(error);
    }
};
exports.getEnquiry = getEnquiry;
const updateEnquiry = async (req, res, next) => {
    try {
        if (!(0, mongoose_1.isValidObjectId)(req.params.id))
            return res
                .status(400)
                .json({ success: false, message: "Invalid enquiry ID" });
        const parsed = enquiry_validation_1.updateEnquirySchema.safeParse(req.body);
        if (!parsed.success)
            return res.status(400).json({
                success: false,
                message: "Invalid update",
                errors: parsed.error.flatten(),
            });
        const item = await enquiry_model_1.Enquiry.findByIdAndUpdate(req.params.id, { $set: parsed.data }, { returnDocument: "after", runValidators: true });
        if (!item)
            return res
                .status(404)
                .json({ success: false, message: "Enquiry not found" });
        return res.json({
            success: true,
            message: "Enquiry updated",
            data: withEnquiryDefaults(item),
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateEnquiry = updateEnquiry;
const deleteEnquiry = async (req, res, next) => {
    try {
        if (!(0, mongoose_1.isValidObjectId)(req.params.id))
            return res
                .status(400)
                .json({ success: false, message: "Invalid enquiry ID" });
        const item = await enquiry_model_1.Enquiry.findByIdAndDelete(req.params.id);
        if (!item)
            return res
                .status(404)
                .json({ success: false, message: "Enquiry not found" });
        return res.json({ success: true, message: "Enquiry deleted" });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteEnquiry = deleteEnquiry;
// Public contact content; initialized only if the document does not exist.
const getContactContent = async (_req, res, next) => {
    try {
        const page = await enquiry_model_1.ContactContent.findOneAndUpdate({ _id: enquiry_interface_1.CONTACT_CONTENT_ID }, { $setOnInsert: { content: enquiry_model_1.DEFAULT_CONTACT_CONTENT } }, { upsert: true, returnDocument: "after", runValidators: true }).lean();
        if (!page)
            throw new Error("Unable to initialize contact content");
        return res.json({ success: true, data: page.content });
    }
    catch (error) {
        next(error);
    }
};
exports.getContactContent = getContactContent;
// Admin sends the entire bilingual content object.
const updateContactContent = async (req, res, next) => {
    try {
        const parsed = enquiry_validation_1.contactContentSchema.safeParse(req.body);
        if (!parsed.success)
            return res.status(400).json({
                success: false,
                message: "Invalid contact content",
                errors: parsed.error.issues,
            });
        const page = await enquiry_model_1.ContactContent.findOneAndUpdate({ _id: enquiry_interface_1.CONTACT_CONTENT_ID }, { $set: { content: parsed.data } }, { upsert: true, returnDocument: "after", runValidators: true }).lean();
        if (!page)
            throw new Error("Unable to save contact content");
        return res.json({
            success: true,
            message: "Contact content updated",
            data: page.content,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateContactContent = updateContactContent;
