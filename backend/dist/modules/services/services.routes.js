"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.servicesRouter = void 0;
const express_1 = require("express");
const upload_1 = require("../../middlewares/upload");
const auth_1 = require("../../middlewares/auth");
const services_controller_1 = require("./services.controller");
const router = (0, express_1.Router)();
// Public website content.
router.get("/", services_controller_1.getServices);
router.get("/section", services_controller_1.getServicesSection);
router.get("/:slug", services_controller_1.getService);
// Existing admin authentication protects content edits.
router.patch("/section", auth_1.requireAdmin, services_controller_1.updateServicesSection);
router.patch("/image", auth_1.requireAdmin, upload_1.upload.single("image"), services_controller_1.updateServiceImage);
router.post("/", auth_1.requireAdmin, services_controller_1.createService);
router.patch("/:slug", auth_1.requireAdmin, services_controller_1.updateService);
router.put("/:slug", auth_1.requireAdmin, services_controller_1.updateService);
router.delete("/:slug", auth_1.requireAdmin, services_controller_1.deleteService);
exports.servicesRouter = router;
