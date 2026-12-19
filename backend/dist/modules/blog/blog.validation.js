"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateBlogSectionSchema = exports.blogSectionSchema = exports.updateBlogSchema = exports.createBlogSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z.string().trim().min(1).max(10000);
const localized = zod_1.z.object({ en: text, ar: text }).strict();
const paragraphs = zod_1.z
    .object({
    en: zod_1.z.array(text).min(1).max(100),
    ar: zod_1.z.array(text).min(1).max(100),
})
    .strict();
const imageUrl = zod_1.z
    .string()
    .trim()
    .max(2048)
    .refine((value) => {
    if (value === "")
        return true;
    if (/^\/(?![\/\\])/.test(value) && !/[\\\s]/.test(value))
        return true;
    try {
        return new URL(value).protocol === "https:";
    }
    catch {
        return false;
    }
}, "Use a local frontend path or HTTPS image URL");
const media = zod_1.z
    .object({
    url: imageUrl,
    publicId: zod_1.z.string().trim().max(500).default(""),
})
    .strict();
const localizedMedia = zod_1.z.object({ en: media, ar: media }).strict();
const articleFields = zod_1.z
    .object({
    slug: zod_1.z
        .string()
        .trim()
        .min(1)
        .max(150)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug"),
    title: localized,
    category: localized,
    author: localized,
    date: zod_1.z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((value) => {
        const date = new Date(value + "T00:00:00Z");
        return (Number.isFinite(date.getTime()) &&
            date.toISOString().slice(0, 10) === value);
    }, "Invalid date"),
    readTime: localized,
    description: localized,
    subtitle: localized,
    content: paragraphs,
    image: localizedMedia,
    featured: zod_1.z.boolean().default(false),
    showOnHome: zod_1.z.boolean().default(true),
    status: zod_1.z.enum(["draft", "published"]).default("draft"),
    order: zod_1.z.number().int().min(0).max(100000).default(0),
})
    .strict();
exports.createBlogSchema = articleFields.superRefine((data, ctx) => {
    if (data.status === "published" && !data.image.en.url && !data.image.ar.url) {
        ctx.addIssue({
            code: "custom",
            path: ["image"],
            message: "A published article must have a cover image",
        });
    }
});
// No defaults on PATCH: fields not supplied remain unchanged.
exports.updateBlogSchema = zod_1.z
    .object({
    slug: articleFields.shape.slug.optional(),
    title: localized.optional(),
    category: localized.optional(),
    author: localized.optional(),
    date: articleFields.shape.date.optional(),
    readTime: localized.optional(),
    description: localized.optional(),
    subtitle: localized.optional(),
    content: paragraphs.optional(),
    image: localizedMedia.optional(),
    featured: zod_1.z.boolean().optional(),
    showOnHome: zod_1.z.boolean().optional(),
    status: zod_1.z.enum(["draft", "published"]).optional(),
    order: zod_1.z.number().int().min(0).max(100000).optional(),
})
    .strict()
    .refine((value) => Object.keys(value).length > 0, "Provide at least one field");
const heading = zod_1.z
    .object({
    badge: localized,
    title: localized,
    highlightedTitle: localized,
    description: localized,
})
    .strict();
exports.blogSectionSchema = zod_1.z
    .object({
    home: heading.extend({ buttonLabel: localized }).strict(),
    listing: heading.extend({ readMoreLabel: localized }).strict(),
    labels: zod_1.z
        .object({
        home: localized,
        insights: localized,
        by: localized,
    })
        .strict(),
    seo: zod_1.z
        .object({
        title: localized,
        description: localized,
        keywords: paragraphs,
        openGraph: zod_1.z
            .object({ title: localized, description: localized })
            .strict(),
    })
        .strict(),
})
    .strict();
exports.updateBlogSectionSchema = exports.blogSectionSchema
    .partial()
    .refine((value) => Object.keys(value).length > 0, "Provide at least one section");
