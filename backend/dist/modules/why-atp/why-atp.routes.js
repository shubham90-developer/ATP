"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.whyAtpRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../../middlewares/auth");
const upload_1 = require("../../middlewares/upload");
const why_atp_controller_1 = require("./why-atp.controller");
const router = (0, express_1.Router)();
// Public reads, including metadata.
router.get("/", why_atp_controller_1.getWhyAtp);
router.get("/section", why_atp_controller_1.getWhyAtp);
// Use the same existing admin guard as Projects and Developers.
router.patch("/section", auth_1.requireAdmin, why_atp_controller_1.updateWhyAtp);
router.patch("/media", auth_1.requireAdmin, upload_1.upload.single("file"), why_atp_controller_1.updateWhyAtpMedia);
exports.whyAtpRouter = router;
