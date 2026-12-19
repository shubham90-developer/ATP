"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMediaSchema = exports.updateSectionSchema = exports.sectionSchema = exports.updateProjectSchema = exports.createProjectSchema = exports.projectSchema = exports.slugSchema = exports.projectIdSchema = void 0;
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
        .refine((value) => value === "" ||
        /^\/(?!\/)/.test(value) ||
        /^https:\/\/[^\s]+$/i.test(value), "Use an original frontend path or HTTPS URL"),
    publicId: zod_1.z.string().max(500),
})
    .strict();
const image = zod_1.z.object({ en: media, ar: media }).strict();
const heading = {
    badge: localized,
    title: localized,
    highlightedTitle: localized,
};
const stat = zod_1.z
    .object({ label: requiredLocalized, value: requiredLocalized })
    .strict();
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
exports.projectIdSchema = zod_1.z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/);
exports.slugSchema = zod_1.z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/)
    .refine((value) => !["section", "image", "media", "admin"].includes(value), "Reserved slug");
const unit = zod_1.z
    .object({
    code: zod_1.z.string().trim().min(1).max(150),
    community: requiredLocalized,
    property: requiredLocalized,
    status: requiredLocalized,
    type: requiredLocalized,
    bedroom: requiredLocalized,
    view: requiredLocalized,
})
    .strict();
const unitItems = zod_1.z
    .array(unit)
    .max(500)
    .refine((rows) => new Set(rows.map((row) => row.code.toLowerCase())).size === rows.length, "Duplicate unit codes");
exports.projectSchema = zod_1.z
    .object({
    id: exports.projectIdSchema,
    slug: exports.slugSchema,
    title: requiredLocalized,
    description: localized,
    destination: requiredLocalized,
    image,
    video: image,
    order: zod_1.z.number().int().nonnegative(),
    showInMenu: zod_1.z.boolean(),
    banner: zod_1.z
        .object({
        ...heading,
        description: localized,
        video: image,
        poster: image,
        badges: zod_1.z
            .array(zod_1.z
            .object({
            label: requiredLocalized,
            color: zod_1.z.enum([
                "blue",
                "green",
                "yellow",
                "purple",
                "red",
                "gray",
            ]),
        })
            .strict())
            .max(20),
    })
        .strict(),
    details: zod_1.z
        .object({
        ...heading,
        paragraphs: zod_1.z.array(localized).max(30),
        image,
        imageAlt: localized,
    })
        .strict(),
    amenities: zod_1.z
        .object({
        ...heading,
        enabled: zod_1.z.boolean(),
        items: zod_1.z
            .array(zod_1.z.object({ title: requiredLocalized, image }).strict())
            .max(100),
    })
        .strict(),
    unitSummary: zod_1.z
        .object({
        ...heading,
        enabled: zod_1.z.boolean(),
        counters: zod_1.z.array(stat).max(100),
    })
        .strict(),
    availableUnits: zod_1.z
        .object({ ...heading, enabled: zod_1.z.boolean(), items: unitItems })
        .strict(),
    testimonials: zod_1.z
        .object({
        ...heading,
        enabled: zod_1.z.boolean(),
        items: zod_1.z
            .array(zod_1.z
            .object({
            name: requiredLocalized,
            role: localized,
            text: requiredLocalized,
            rating: zod_1.z.number().int().min(1).max(5),
            image,
        })
            .strict())
            .max(100),
    })
        .strict(),
    seo,
})
    .strict();
exports.createProjectSchema = exports.projectSchema.omit({ id: true });
exports.updateProjectSchema = exports.projectSchema
    .omit({ id: true, slug: true })
    .partial()
    .refine((value) => Object.keys(value).length > 0, "Provide at least one field");
exports.sectionSchema = zod_1.z
    .object({
    watermark: image,
    banner: zod_1.z.object({ ...heading, description: localized }).strict(),
    listing: zod_1.z
        .object({
        filterLabel: localized,
        allLabel: localized,
        exploreLabel: localized,
        emptyMessage: localized,
    })
        .strict(),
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
    home: zod_1.z
        .object({
        ...heading,
        cta: localized,
        galleryTitle: localized,
        showcaseLabel: localized,
        gallery: zod_1.z.array(image).max(100),
        showcase: zod_1.z.array(image).max(3),
        showStats: zod_1.z.boolean(),
        stats: zod_1.z.array(stat).max(20),
    })
        .strict(),
    unitTable: zod_1.z
        .object({
        columns: zod_1.z
            .object({
            community: localized,
            property: localized,
            code: localized,
            status: localized,
            type: localized,
            bedroom: localized,
            view: localized,
        })
            .strict(),
        pageSizes: zod_1.z.array(zod_1.z.number().int().min(1).max(100)).min(1).max(10),
        show: localized,
        entries: localized,
        searchPlaceholder: localized,
        emptyMessage: localized,
        showing: localized,
        to: localized,
        of: localized,
        previous: localized,
        next: localized,
    })
        .strict(),
    controls: zod_1.z
        .object({
        playVideo: localized,
        pauseVideo: localized,
        soundOn: localized,
        soundOff: localized,
        previousReview: localized,
        nextReview: localized,
        openPhoto: localized,
        closeGallery: localized,
        previousPhoto: localized,
        nextPhoto: localized,
        galleryLabel: localized,
    })
        .strict(),
    enquiryForm: zod_1.z
        .object({
        ...heading,
        description: localized,
        quoteTitle: localized,
        quoteSubtitle: localized,
        countryCode: zod_1.z.string().regex(/^\+\d{1,4}$/),
        locations: zod_1.z.array(requiredLocalized).min(1).max(100),
        interests: zod_1.z.array(requiredLocalized).min(1).max(100),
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
    .refine((value) => Object.keys(value).length > 0, "Provide at least one field");
exports.uploadMediaSchema = zod_1.z
    .object({
    target: zod_1.z.enum([
        "watermark",
        "menuImage",
        "homeGallery",
        "homeShowcase",
        "clientImage",
        "projectImage",
        "projectVideo",
        "bannerVideo",
        "bannerPoster",
        "detailsImage",
        "amenityImage",
        "testimonialImage",
    ]),
    language: zod_1.z.enum(["en", "ar"]),
    id: exports.projectIdSchema.optional(),
    index: zod_1.z
        .string()
        .regex(/^\d+$/)
        .transform(Number)
        .refine(Number.isSafeInteger)
        .optional(),
})
    .strict();
