import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import {
  createBanner,
  getAllBanners,
  getBannerById,
  updateBanner,
  deleteBanner,
} from "./bannerController";

const router = Router();

const bannerFiles = upload.fields([
  { name: "bgImagesEn", maxCount: 10 },
  { name: "bgImagesAr", maxCount: 10 },
  { name: "posterImageEn", maxCount: 1 },
  { name: "posterImageAr", maxCount: 1 },
  { name: "bgVideosEn", maxCount: 5 },
  { name: "bgVideosAr", maxCount: 5 },
]);

router.get("/", getAllBanners);
router.get("/:id", getBannerById);
router.post("/", requireAdmin, bannerFiles, createBanner);
router.patch("/:id", requireAdmin, bannerFiles, updateBanner);
router.delete("/:id", requireAdmin, deleteBanner);

// Keep existing export name used by routes/index.ts.
export const homeBnnerRouter = router;
