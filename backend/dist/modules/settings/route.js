"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.siteSettingsRouter = void 0;
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const auth_1 = require("../../middlewares/auth");
const controller_1 = require("./controller");
const router = (0, express_1.Router)();
const imageTypes = new Set([
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/avif",
    "image/gif",
    "image/x-icon",
    "image/vnd.microsoft.icon",
]);
const settingsUpload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5,
        fields: 1,
        fieldSize: 512 * 1024,
    },
    fileFilter: (_req, file, cb) => {
        if (!imageTypes.has(file.mimetype)) {
            return cb(new Error("Only PNG, JPEG, WebP, AVIF, GIF and ICO images are allowed"));
        }
        cb(null, true);
    },
}).fields([
    { name: "logo", maxCount: 1 },
    { name: "footerLogo", maxCount: 1 },
    { name: "favicon", maxCount: 1 },
    { name: "bayutLogo", maxCount: 1 },
    { name: "dubizzleLogo", maxCount: 1 },
]);
const parseImages = (req, res, next) => {
    settingsUpload(req, res, (error) => {
        if (error) {
            const tooLarge = error instanceof multer_1.default.MulterError && error.code === "LIMIT_FILE_SIZE";
            return res.status(tooLarge ? 413 : 400).json({
                success: false,
                message: tooLarge
                    ? "Each image must be 5 MB or smaller"
                    : error instanceof Error
                        ? error.message
                        : "Invalid upload",
            });
        }
        next();
    });
};
// Public website uses this endpoint to render its navbar and footer.
router.get("/", controller_1.getSettings);
// Only signed-in admins can change content or upload logos.
router.patch("/", auth_1.requireAdmin, parseImages, controller_1.updateSettings);
exports.siteSettingsRouter = router;
