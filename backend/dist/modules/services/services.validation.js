"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImageSchema = exports.updateSectionSchema = exports.sectionSchema = exports.updateServiceSchema = exports.serviceSchema = exports.slugSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().max(15000);
const localized = zod_1.z.object({ en: text, ar: text }).strict();
const requiredLocalized = zod_1.z
    .object({ en: text.min(1), ar: text.min(1) })
    .strict();
const media = zod_1.z
    .object({
    url: zod_1.z
        .string()
        .trim()
        .max(2048)
        .refine((url) => url === "" ||
        /^\/(?!\/)/.test(url) ||
        /^https:\/\/[^\s]+$/i.test(url), "Use an original frontend path or HTTPS URL"),
    publicId: zod_1.z.string().max(500),
})
    .strict();
const image = zod_1.z.object({ en: media, ar: media }).strict();
const heading = {
    badge: localized,
    title: localized,
    highlightedTitle: localized,
};
const item = zod_1.z.object({ title: requiredLocalized, text: localized }).strict();
const faqItem = zod_1.z
    .object({ question: requiredLocalized, answer: localized })
    .strict();
const items = zod_1.z.array(item).max(100);
const options = zod_1.z.array(requiredLocalized).max(100);
const seo = zod_1.z
    .object({
    title: localized,
    description: localized,
    keywords: zod_1.z
        .object({ en: zod_1.z.array(text).max(100), ar: zod_1.z.array(text).max(100) })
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
exports.slugSchema = zod_1.z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .refine((slug) => !["section", "image"].includes(slug), "Reserved slug");
exports.serviceSchema = zod_1.z
    .object({
    slug: exports.slugSchema,
    title: requiredLocalized,
    text: localized,
    tags: localized,
    cardImage: image,
    homeImage: image,
    showOnHome: zod_1.z.boolean(),
    homeOrder: zod_1.z.number().int().nonnegative(),
    order: zod_1.z.number().int().nonnegative(),
    banner: zod_1.z.object({ ...heading, description: localized }).strict(),
    coverage: zod_1.z
        .object({ ...heading, items, image, imageAlt: localized })
        .strict(),
    whatHelps: zod_1.z.object({ ...heading, items }).strict(),
    howItWorks: zod_1.z.object({ ...heading, steps: items }).strict(),
    faq: zod_1.z.object({ ...heading, items: zod_1.z.array(faqItem).max(100) }).strict(),
    enquiry: zod_1.z
        .object({ badge: localized, disciplines: options, needs: options })
        .strict(),
    seo,
})
    .strict();
// PATCH accepts complete top-level sections; omitted sections are preserved.
exports.updateServiceSchema = exports.serviceSchema
    .omit({ slug: true })
    .partial()
    .refine((v) => Object.keys(v).length > 0, "Provide at least one field");
exports.sectionSchema = zod_1.z
    .object({
    watermark: image,
    menu: zod_1.z
        .object({
        heading: localized,
        viewAll: localized,
        label: localized,
        title: localized,
        cta: localized,
        image,
    })
        .strict(),
    banner: zod_1.z.object({ ...heading, description: localized }).strict(),
    listing: zod_1.z
        .object({
        ...heading,
        description: localized,
        exploreLabel: localized,
        viewAllLabel: localized,
    })
        .strict(),
    howWeWork: zod_1.z.object({ ...heading, steps: items }).strict(),
    areas: zod_1.z.object({ ...heading, locations: options }).strict(),
    enquiryForm: zod_1.z
        .object({
        ...heading,
        description: localized,
        quoteTitle: localized,
        quoteSubtitle: localized,
        projectTypes: options,
        projectStages: options,
        drawings: options,
        contactMethods: options,
        clientImages: zod_1.z.array(image).max(20),
        trustedTitle: localized,
        trustedText: localized,
        labels: zod_1.z.record(zod_1.z.string(), localized),
    })
        .strict(),
    seo,
})
    .strict();
exports.updateSectionSchema = exports.sectionSchema
    .partial()
    .refine((v) => Object.keys(v).length > 0, "Provide at least one field");
exports.uploadImageSchema = zod_1.z
    .object({
    target: zod_1.z.enum([
        "watermark",
        "menuImage",
        "clientImage",
        "cardImage",
        "homeImage",
        "coverageImage",
    ]),
    language: zod_1.z.enum(["en", "ar"]),
    slug: exports.slugSchema.optional(),
    index: zod_1.z.string().regex(/^\d+$/).transform(Number).optional(),
})
    .strict();
