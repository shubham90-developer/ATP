"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadLogoSchema = exports.updateSectionSchema = exports.sectionSchema = exports.updateDeveloperSchema = exports.createDeveloperSchema = exports.developerSchema = exports.developerIdSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1).max(15000);
const localized = zod_1.z.object({ en: text, ar: text }).strict();
const media = zod_1.z
    .object({
    url: zod_1.z
        .string()
        .trim()
        .max(2048)
        .refine((url) => url === "" ||
        /^\/(?!\/)/.test(url) ||
        /^https:\/\/[^\s]+$/i.test(url), "Use a frontend image path or an HTTPS URL"),
    publicId: zod_1.z.string().max(500),
})
    .strict();
const localizedMedia = zod_1.z.object({ en: media, ar: media }).strict();
exports.developerIdSchema = zod_1.z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/);
const developerFields = {
    name: localized,
    city: localized,
    logo: localizedMedia,
    order: zod_1.z.number().int().nonnegative(),
};
exports.developerSchema = zod_1.z
    .object({ id: exports.developerIdSchema, ...developerFields })
    .strict();
// Logos can be uploaded separately after the developer is created.
exports.createDeveloperSchema = zod_1.z
    .object({
    ...developerFields,
    logo: localizedMedia.default({
        en: { url: "", publicId: "" },
        ar: { url: "", publicId: "" },
    }),
    order: developerFields.order.default(0),
})
    .strict();
exports.updateDeveloperSchema = zod_1.z
    .object(developerFields)
    .partial()
    .strict()
    .refine((value) => Object.keys(value).length > 0, "Provide at least one field");
const seo = zod_1.z
    .object({
    title: localized,
    description: localized,
    keywords: zod_1.z
        .object({
        en: zod_1.z.array(text).max(100),
        ar: zod_1.z.array(text).max(100),
    })
        .strict(),
    openGraph: zod_1.z
        .object({
        title: localized,
        description: localized,
        type: zod_1.z.literal("website"),
    })
        .strict(),
})
    .strict();
exports.sectionSchema = zod_1.z
    .object({
    badge: localized,
    title: localized,
    highlightedTitle: localized,
    description: localized,
    searchPlaceholder: localized,
    emptyMessage: localized,
    seo,
})
    .strict();
exports.updateSectionSchema = exports.sectionSchema
    .partial()
    .refine((value) => Object.keys(value).length > 0, "Provide at least one field");
exports.uploadLogoSchema = zod_1.z
    .object({
    language: zod_1.z.enum(["en", "ar"]),
})
    .strict();
