"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Banner = exports.DEFAULT_BANNER_MEDIA = exports.DEFAULT_BANNER = exports.DEFAULT_CONTROLS = void 0;
const mongoose_1 = require("mongoose");
exports.DEFAULT_CONTROLS = {
    play: { en: "Play video", ar: "تشغيل الفيديو" },
    pause: { en: "Pause video", ar: "إيقاف الفيديو مؤقتًا" },
    soundOn: { en: "Turn sound on", ar: "تشغيل الصوت" },
    soundOff: { en: "Turn sound off", ar: "كتم الصوت" },
};
exports.DEFAULT_BANNER = {
    establishmentYear: {
        en: "10 Years Of Excellence",
        ar: "10 سنوات من التميز",
    },
    titleRest: { en: "We Take Care of", ar: "نعتني بـ" },
    titleHighlight: { en: "your estate", ar: "عقارك" },
    intro: {
        en: "Our dedicated team is committed to delivering top-notch real estate management and Maintenance Services that set industry standards.",
        ar: "يلتزم فريقنا المتخصص بتقديم خدمات متميزة في إدارة العقارات والصيانة ترتقي بمعايير القطاع.",
    },
    primaryCta: {
        label: { en: "Our Services", ar: "خدماتنا" },
        href: { en: "/services", ar: "/services" },
        variant: "primary",
    },
    controls: exports.DEFAULT_CONTROLS,
};
// Original public paths from frontend/app/pages/HomeBanner.tsx.
// Both languages use the same media until an admin uploads replacements.
const localMedia = (url) => ({
    en: [{ url, publicId: "" }],
    ar: [{ url, publicId: "" }],
});
exports.DEFAULT_BANNER_MEDIA = {
    bgImages: { en: [], ar: [] },
    bgVideos: localMedia("/img/home-banner/1.mp4"),
    posterImage: localMedia("/img/banner/1.jpg"),
};
const localizedString = {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
};
const mediaSchema = new mongoose_1.Schema({
    url: { type: String, required: true },
    // Local frontend assets have no Cloudinary public ID.
    publicId: { type: String, default: "" },
}, { _id: false });
const localizedMedia = {
    en: { type: [mediaSchema], default: [] },
    ar: { type: [mediaSchema], default: [] },
};
const ctaSchema = new mongoose_1.Schema({
    label: localizedString,
    href: localizedString,
    variant: {
        type: String,
        enum: ["primary", "secondary"],
        default: "primary",
    },
}, { _id: false });
const controlsSchema = new mongoose_1.Schema({
    play: localizedString,
    pause: localizedString,
    soundOn: localizedString,
    soundOff: localizedString,
}, { _id: false });
const bannerSchema = new mongoose_1.Schema({
    // Isolates ATP banner records from old audit website records.
    site: {
        type: String,
        enum: ["atp"],
        required: true,
        default: "atp",
        index: true,
    },
    establishmentYear: localizedString,
    titleRest: localizedString,
    titleHighlight: localizedString,
    intro: localizedString,
    primaryCta: { type: ctaSchema, required: true },
    controls: { type: controlsSchema, default: () => exports.DEFAULT_CONTROLS },
    bgImages: localizedMedia,
    bgVideos: localizedMedia,
    posterImage: localizedMedia,
}, { timestamps: true, optimisticConcurrency: true });
// Keep the existing model and MongoDB collection.
exports.Banner = (0, mongoose_1.model)("Banner", bannerSchema);
