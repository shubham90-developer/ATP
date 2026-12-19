import { Router, type RequestHandler } from "express";
import multer from "multer";
import { requireAdmin } from "../../middlewares/auth";
import { getSettings, updateSettings } from "./controller";

const router = Router();
const imageTypes = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

const settingsUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
    fields: 1,
    fieldSize: 512 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!imageTypes.has(file.mimetype)) {
      return cb(
        new Error("Only PNG, JPEG, WebP, AVIF, GIF and ICO images are allowed"),
      );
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

const parseImages: RequestHandler = (req, res, next) => {
  settingsUpload(req, res, (error: unknown) => {
    if (error) {
      const tooLarge =
        error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";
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
router.get("/", getSettings);

// Only signed-in admins can change content or upload logos.
router.patch("/", requireAdmin, parseImages, updateSettings);

export const siteSettingsRouter = router;
