"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.developersRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../../middlewares/auth");
const upload_1 = require("../../middlewares/upload");
const developers_controller_1 = require("./developers.controller");
const router = (0, express_1.Router)();
// Public website reads.
router.get("/", developers_controller_1.getDevelopers);
router.get("/section", developers_controller_1.getDevelopersSection);
router.get("/:id", developers_controller_1.getDeveloper);
// Admin writes.
router.patch("/section", auth_1.requireAdmin, developers_controller_1.updateDevelopersSection);
router.post("/", auth_1.requireAdmin, developers_controller_1.createDeveloper);
router.patch("/:id/logo", auth_1.requireAdmin, upload_1.upload.single("image"), developers_controller_1.updateDeveloperLogo);
router.patch("/:id", auth_1.requireAdmin, developers_controller_1.updateDeveloper);
router.put("/:id", auth_1.requireAdmin, developers_controller_1.updateDeveloper);
router.delete("/:id", auth_1.requireAdmin, developers_controller_1.deleteDeveloper);
exports.developersRouter = router;
