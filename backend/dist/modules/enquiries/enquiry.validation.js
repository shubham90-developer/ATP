"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactContentSchema = exports.updateEnquirySchema = exports.createEnquirySchema = exports.contactEnquirySchema = exports.standardEnquirySchema = exports.enquirySourceSchema = exports.enquiryStatusSchema = void 0;
const zod_1 = require("zod");
const enquiry_interface_1 = require("./enquiry.interface");
const basicFields = {
    name: zod_1.z.string().trim().min(1).max(150),
    companyName: zod_1.z.string().trim().max(200).optional().default(""),
    email: zod_1.z.string().trim().toLowerCase().email().max(254),
    language: zod_1.z.enum(["en", "ar"]).default("en"),
};
const phoneNumber = zod_1.z
    .string()
    .trim()
    .max(30)
    .refine((input) => {
    if (!input)
        return true;
    const digits = input.replace(/\D/g, "");
    return (/^\+?[\d\s().-]+$/.test(input) &&
        digits.length >= 7 &&
        digits.length <= 15);
}, "Enter a valid phone number");
exports.enquiryStatusSchema = zod_1.z.enum(enquiry_interface_1.enquiryStatuses);
exports.enquirySourceSchema = zod_1.z.enum(enquiry_interface_1.enquirySources);
// Backward compatible with forms on home, project, location and service pages.
exports.standardEnquirySchema = zod_1.z
    .object({
    ...basicFields,
    countryCode: zod_1.z
        .string()
        .trim()
        .regex(/^\+\d{1,4}$/)
        .default("+971"),
    mobile: zod_1.z
        .string()
        .trim()
        .regex(/^\d{7,15}$/),
    service: zod_1.z.string().trim().min(1).max(200),
    requirements: zod_1.z.string().trim().min(1).max(5000),
    source: zod_1.z.enum(enquiry_interface_1.standardEnquirySources).default("general"),
})
    .strict();
// Contact Us and Get A Quote share the same form and collection.
exports.contactEnquirySchema = zod_1.z
    .object({
    ...basicFields,
    source: zod_1.z.enum(["contact", "quote"]),
    phone: phoneNumber.default(""),
    message: zod_1.z.string().trim().min(1).max(5000),
    preferredContact: zod_1.z.enum(enquiry_interface_1.contactMethods).default("email"),
})
    .strict()
    .superRefine((value, ctx) => {
    if (value.preferredContact !== "email" && !value.phone) {
        ctx.addIssue({
            code: "custom",
            path: ["phone"],
            message: "Phone number is required for phone or WhatsApp contact",
        });
    }
});
// The two request shapes are normalized by the controller.
exports.createEnquirySchema = zod_1.z.union([
    exports.standardEnquirySchema,
    exports.contactEnquirySchema,
]);
exports.updateEnquirySchema = zod_1.z
    .object({
    status: exports.enquiryStatusSchema.optional(),
    adminNotes: zod_1.z.string().trim().max(5000).optional(),
})
    .strict()
    .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field",
});
const text = (max) => zod_1.z.string().trim().min(1).max(max);
const localized = (max = 5000) => zod_1.z.object({ en: text(max), ar: text(max) }).strict();
const field = zod_1.z
    .object({
    label: localized(200),
    placeholder: localized(500),
})
    .strict();
const httpsUrl = zod_1.z
    .string()
    .trim()
    .max(2000)
    .refine((input) => {
    if (!input)
        return true;
    try {
        return new URL(input).protocol === "https:";
    }
    catch {
        return false;
    }
}, "Enter a valid HTTPS URL");
const publicPhone = phoneNumber.refine((value) => Boolean(value), "Phone number is required");
exports.contactContentSchema = zod_1.z
    .object({
    banner: zod_1.z
        .object({
        badge: localized(200),
        title: localized(500),
        highlightedTitle: localized(500),
        description: localized(),
    })
        .strict(),
    form: zod_1.z
        .object({
        fields: zod_1.z
            .object({ name: field, email: field, phone: field, message: field })
            .strict(),
        methodLabel: localized(200),
        methods: zod_1.z
            .object({
            email: localized(100),
            phone: localized(100),
            whatsapp: localized(100),
        })
            .strict(),
        submitLabel: localized(200),
        sendingLabel: localized(200),
        successMessage: localized(500),
        errorMessage: localized(500),
    })
        .strict(),
    directLines: zod_1.z
        .object({
        title: localized(200),
        labels: zod_1.z
            .object({
            email: localized(100),
            phone: localized(100),
            whatsapp: localized(100),
            office: localized(100),
            hours: localized(100),
        })
            .strict(),
        email: zod_1.z.string().trim().toLowerCase().email().max(254),
        phone: publicPhone,
        whatsapp: publicPhone,
        address: localized(1000),
        officeHours: localized(500),
        googleMapsUrl: httpsUrl,
    })
        .strict(),
})
    .strict();
