"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.locationRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../../middlewares/auth");
const upload_1 = require("../../middlewares/upload");
const location_controller_1 = require("./location.controller");
const router = (0, express_1.Router)();
// Public reads, including metadata.
router.get("/", location_controller_1.getLocation);
router.get("/section", location_controller_1.getLocation);
// Use the same existing admin guard as Projects and Developers.
router.patch("/section", auth_1.requireAdmin, location_controller_1.updateLocation);
router.patch("/media", auth_1.requireAdmin, upload_1.upload.single("file"), location_controller_1.updateLocationMedia);
exports.locationRouter = router;
