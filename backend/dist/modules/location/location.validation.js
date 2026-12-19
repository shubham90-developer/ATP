"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.locationMediaSchema = exports.updateLocationSchema = exports.locationContentSchema = void 0;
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
exports.locationContentSchema = zod_1.z
    .object({
    banner,
    controls,
    seo,
})
    .strict();
// Text updates cannot overwrite Cloudinary URLs/public IDs.
exports.updateLocationSchema = zod_1.z
    .object({
    banner: bannerText.partial().optional(),
    controls: controls.partial().optional(),
    seo: seo
        .partial()
        .extend({
        openGraph: openGraph.partial().optional(),
    })
        .optional(),
})
    .strict()
    .refine((value) => Object.values(value).some((group) => group && Object.keys(group).length > 0), { message: "Provide at least one field to update" });
exports.locationMediaSchema = zod_1.z
    .object({
    target: zod_1.z.enum(["video", "poster"]),
    language: zod_1.z.enum(["en", "ar"]),
})
    .strict();
