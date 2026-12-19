"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.homeBnnerRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../../middlewares/auth");
const upload_1 = require("../../middlewares/upload");
const bannerController_1 = require("./bannerController");
const router = (0, express_1.Router)();
const bannerFiles = upload_1.upload.fields([
    { name: "bgImagesEn", maxCount: 10 },
    { name: "bgImagesAr", maxCount: 10 },
    { name: "posterImageEn", maxCount: 1 },
    { name: "posterImageAr", maxCount: 1 },
    { name: "bgVideosEn", maxCount: 5 },
    { name: "bgVideosAr", maxCount: 5 },
]);
router.get("/", bannerController_1.getAllBanners);
router.get("/:id", bannerController_1.getBannerById);
router.post("/", auth_1.requireAdmin, bannerFiles, bannerController_1.createBanner);
router.patch("/:id", auth_1.requireAdmin, bannerFiles, bannerController_1.updateBanner);
router.delete("/:id", auth_1.requireAdmin, bannerController_1.deleteBanner);
// Keep existing export name used by routes/index.ts.
exports.homeBnnerRouter = router;
