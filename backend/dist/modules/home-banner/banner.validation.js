"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateBannerSchema = exports.createBannerSchema = exports.localizedString = void 0;
const zod_1 = require("zod");
exports.localizedString = zod_1.z
    .object({
    en: zod_1.z.string().trim().min(1).max(5000),
    ar: zod_1.z.string().trim().min(1).max(5000),
})
    .strict();
const safeHref = zod_1.z
    .string()
    .trim()
    .max(2048)
    .refine((value) => {
    if (/^\/(?![\/\\])/.test(value) && !/[\\\s]/.test(value))
        return true;
    try {
        const url = new URL(value);
        return ["https:", "http:"].includes(url.protocol);
    }
    catch {
        return false;
    }
}, "Use a relative path or an HTTP(S) URL");
const ctaSchema = zod_1.z
    .object({
    label: exports.localizedString,
    href: zod_1.z.object({ en: safeHref, ar: safeHref }).strict(),
    variant: zod_1.z.enum(["primary", "secondary"]),
})
    .strict();
const controlsSchema = zod_1.z
    .object({
    play: exports.localizedString,
    pause: exports.localizedString,
    soundOn: exports.localizedString,
    soundOff: exports.localizedString,
})
    .strict();
exports.createBannerSchema = zod_1.z
    .object({
    establishmentYear: exports.localizedString,
    titleRest: exports.localizedString,
    titleHighlight: exports.localizedString,
    intro: exports.localizedString,
    primaryCta: ctaSchema,
    controls: controlsSchema.optional(),
})
    .strict();
exports.updateBannerSchema = exports.createBannerSchema
    .partial()
    .extend({
    removePublicIds: zod_1.z.preprocess((value) => (typeof value === "string" ? [value] : value), zod_1.z.array(zod_1.z.string().trim().min(1)).max(100).default([])),
})
    .strict();
