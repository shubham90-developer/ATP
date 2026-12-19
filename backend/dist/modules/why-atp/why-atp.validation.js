"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.whyAtpMediaSchema = exports.updateWhyAtpSchema = exports.whyAtpContentSchema = void 0;
const zod_1 = require("zod");
const text = zod_1.z
    .object({
    en: zod_1.z.string().trim().min(1).max(5000),
    ar: zod_1.z.string().trim().min(1).max(5000),
})
    .strict();
const media = zod_1.z
    .object({
    url: zod_1.z.string().trim().max(2048),
    publicId: zod_1.z.string().max(512),
})
    .strict();
const localizedMedia = zod_1.z
    .object({
    en: media,
    ar: media,
})
    .strict();
const bannerText = zod_1.z
    .object({
    title: text,
    highlightedTitle: text,
    description: text,
})
    .strict();
const banner = bannerText.extend({
    video: localizedMedia,
    poster: localizedMedia,
});
const pointSchema = zod_1.z
    .object({
    id: zod_1.z.string().trim().min(1).max(100),
    icon: zod_1.z.enum(["FiAward", "FiUsers", "FiTarget", "FiBriefcase"]),
    title: text,
    description: text,
})
    .strict();
const points = zod_1.z
    .array(pointSchema)
    .max(50)
    .refine((items) => new Set(items.map((item) => item.id)).size === items.length, { message: "Point IDs must be unique" });
const whyChooseUsText = zod_1.z
    .object({
    badge: text,
    title: text,
    highlightedTitle: text,
    imageAlt: text,
    points,
})
    .strict();
const whyChooseUs = whyChooseUsText.extend({ image: localizedMedia });
const controls = zod_1.z
    .object({
    playVideo: text,
    pauseVideo: text,
    soundOn: text,
    soundOff: text,
})
    .strict();
const openGraph = zod_1.z
    .object({
    title: text,
    description: text,
    type: zod_1.z.literal("website"),
})
    .strict();
const seo = zod_1.z
    .object({
    title: text,
    description: text,
    keywords: zod_1.z
        .object({
        en: zod_1.z.array(zod_1.z.string().trim().min(1).max(150)).max(100),
        ar: zod_1.z.array(zod_1.z.string().trim().min(1).max(150)).max(100),
    })
        .strict(),
    openGraph,
})
    .strict();
exports.whyAtpContentSchema = zod_1.z
    .object({
    banner,
    controls,
    whyChooseUs,
    seo,
})
    .strict();
// Text updates cannot overwrite Cloudinary URLs/public IDs.
exports.updateWhyAtpSchema = zod_1.z
    .object({
    banner: bannerText.partial().optional(),
    controls: controls.partial().optional(),
    // Add, edit, reorder or remove cards within the points array.
    whyChooseUs: whyChooseUsText.partial().optional(),
    seo: seo
        .partial()
        .extend({
        openGraph: openGraph.partial().optional(),
    })
        .optional(),
})
    .strict()
    .refine((value) => Object.values(value).some((group) => group && Object.keys(group).length > 0), { message: "Provide at least one field to update" });
exports.whyAtpMediaSchema = zod_1.z
    .object({
    target: zod_1.z.enum(["video", "poster", "image"]),
    language: zod_1.z.enum(["en", "ar"]),
})
    .strict();
