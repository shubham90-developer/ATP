"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteBanner = exports.updateBanner = exports.createBanner = exports.getBannerById = exports.getAllBanners = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const banner_mode_1 = require("./banner.mode");
const banner_validation_1 = require("./banner.validation");
const upload_1 = require("../../middlewares/upload");
const LANGS = ["en", "ar"];
const MEDIA = [
    {
        key: "bgImages",
        type: "image",
        fields: { en: "bgImagesEn", ar: "bgImagesAr" },
    },
    {
        key: "bgVideos",
        type: "video",
        fields: { en: "bgVideosEn", ar: "bgVideosAr" },
    },
    {
        key: "posterImage",
        type: "image",
        fields: { en: "posterImageEn", ar: "posterImageAr" },
    },
];
const ATP = { site: "atp" };
const DEFAULT_ID = new mongoose_1.default.Types.ObjectId("6174702d62616e6e65722d31");
class InputError extends Error {
}
const normalizeBody = (body) => Object.fromEntries(Object.entries(body ?? {}).map(([key, value]) => {
    if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
        try {
            return [key, JSON.parse(value)];
        }
        catch {
            // Zod will reject invalid JSON values.
        }
    }
    return [key, value];
}));
const fail = (res, code, message) => res.status(code).json({ status: "error", success: false, message });
const errorMessage = (error) => {
    if (error && typeof error === "object" && "message" in error)
        return String(error.message);
    return "Unable to process banner";
};
const handleError = (res, error) => {
    const code = error instanceof InputError ||
        error instanceof mongoose_1.default.Error.ValidationError
        ? 400
        : error instanceof mongoose_1.default.Error.VersionError
            ? 409
            : 500;
    if (code === 500)
        console.error("Banner operation failed", error);
    return fail(res, code, code === 500 ? "Unable to process banner" : errorMessage(error));
};
// Seed only when ATP has no records. The fixed ID prevents duplicate defaults
// from simultaneous requests. Existing audit records are never overwritten.
const ensureDefaultBanner = async () => {
    if (await banner_mode_1.Banner.exists(ATP))
        return;
    try {
        await banner_mode_1.Banner.findOneAndUpdate({ _id: DEFAULT_ID, ...ATP }, { $setOnInsert: { ...ATP, ...banner_mode_1.DEFAULT_BANNER, ...banner_mode_1.DEFAULT_BANNER_MEDIA } }, {
            upsert: true,
            returnDocument: "after",
            runValidators: true,
            setDefaultsOnInsert: true,
        });
    }
    catch (error) {
        if (!(await banner_mode_1.Banner.exists(ATP)))
            throw error;
    }
};
const validateFiles = (files) => {
    for (const m of MEDIA) {
        for (const lang of LANGS) {
            for (const file of files[m.fields[lang]] ?? []) {
                if (!file.mimetype.startsWith(m.type + "/")) {
                    throw new InputError(m.fields[lang] + " must contain " + m.type + " files");
                }
                const limit = (m.type === "image" ? 10 : 100) * 1024 * 1024;
                if (file.size > limit)
                    throw new InputError(file.originalname +
                        " exceeds the " +
                        (m.type === "image" ? 10 : 100) +
                        " MB limit");
            }
        }
    }
};
// New uploads replace only their own media field/language.
// Other languages and fields remain unchanged.
const applyMedia = async (banner, files, removePublicIds, uploaded) => {
    for (const m of MEDIA) {
        for (const lang of LANGS) {
            const current = banner[m.key][lang] ?? [];
            const selected = files[m.fields[lang]] ?? [];
            const next = [];
            if (selected.length) {
                for (const file of selected) {
                    const media = await (0, upload_1.uploadBuffer)(file.buffer, "atp/home-banner/" + m.key, m.type);
                    uploaded.push({ ...media, type: m.type });
                    next.push(media);
                }
            }
            else {
                for (const media of current) {
                    if (!media.publicId || !removePublicIds.includes(media.publicId)) {
                        next.push({ url: media.url, publicId: media.publicId });
                    }
                }
            }
            banner.set(m.key + "." + lang, next);
        }
    }
};
// Clean up newly uploaded files if another upload fails before saving.
// Existing Cloudinary assets may be shared, so do not destroy them.
const cleanup = async (uploaded) => {
    await Promise.allSettled(uploaded.map((media) => (0, upload_1.deleteFromCloudinary)(media.publicId, media.type)));
};
const getAllBanners = async (_req, res) => {
    try {
        await ensureDefaultBanner();
        const banners = await banner_mode_1.Banner.find(ATP).sort({ createdAt: 1 });
        return res.json({
            status: "success",
            success: true,
            results: banners.length,
            data: banners,
        });
    }
    catch (error) {
        return handleError(res, error);
    }
};
exports.getAllBanners = getAllBanners;
const getBannerById = async (req, res) => {
    try {
        if (!mongoose_1.default.isValidObjectId(req.params.id))
            return fail(res, 400, "Invalid banner id");
        const banner = await banner_mode_1.Banner.findOne({ _id: req.params.id, ...ATP });
        if (!banner)
            return fail(res, 404, "Banner not found");
        return res.json({ status: "success", success: true, data: banner });
    }
    catch (error) {
        return handleError(res, error);
    }
};
exports.getBannerById = getBannerById;
const createBanner = async (req, res) => {
    const uploaded = [];
    let saving = false;
    try {
        const parsed = banner_validation_1.createBannerSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success)
            return fail(res, 400, parsed.error.issues
                .map((x) => x.path.join(".") + ": " + x.message)
                .join(", "));
        const files = (req.files ?? {});
        validateFiles(files);
        const banner = new banner_mode_1.Banner({ ...parsed.data, ...ATP });
        await applyMedia(banner, files, [], uploaded);
        await banner.validate();
        saving = true;
        await banner.save();
        return res
            .status(201)
            .json({ status: "success", success: true, data: banner });
    }
    catch (error) {
        if (!saving)
            await cleanup(uploaded);
        return handleError(res, error);
    }
};
exports.createBanner = createBanner;
const updateBanner = async (req, res) => {
    const uploaded = [];
    let saving = false;
    try {
        if (!mongoose_1.default.isValidObjectId(req.params.id))
            return fail(res, 400, "Invalid banner id");
        const parsed = banner_validation_1.updateBannerSchema.safeParse(normalizeBody(req.body));
        if (!parsed.success)
            return fail(res, 400, parsed.error.issues
                .map((x) => x.path.join(".") + ": " + x.message)
                .join(", "));
        const banner = await banner_mode_1.Banner.findOne({ _id: req.params.id, ...ATP });
        if (!banner)
            return fail(res, 404, "Banner not found");
        const files = (req.files ?? {});
        validateFiles(files);
        const { removePublicIds, ...textFields } = parsed.data;
        banner.set(textFields);
        await applyMedia(banner, files, removePublicIds, uploaded);
        await banner.validate();
        saving = true;
        await banner.save();
        return res.json({ status: "success", success: true, data: banner });
    }
    catch (error) {
        if (!saving || error instanceof mongoose_1.default.Error.VersionError)
            await cleanup(uploaded);
        return handleError(res, error);
    }
};
exports.updateBanner = updateBanner;
const deleteBanner = async (req, res) => {
    try {
        if (!mongoose_1.default.isValidObjectId(req.params.id))
            return fail(res, 400, "Invalid banner id");
        const banner = await banner_mode_1.Banner.findOneAndDelete({
            _id: req.params.id,
            ...ATP,
        });
        if (!banner)
            return fail(res, 404, "Banner not found");
        return res.json({
            status: "success",
            success: true,
            message: "Banner deleted",
        });
    }
    catch (error) {
        return handleError(res, error);
    }
};
exports.deleteBanner = deleteBanner;
