"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectsRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../../middlewares/auth");
const upload_1 = require("../../middlewares/upload");
const projects_controller_1 = require("./projects.controller");
const router = (0, express_1.Router)();
// Keep fixed routes above /:id. Website reads exclude disabled draft data.
router.get("/", projects_controller_1.getProjects);
router.get("/section", projects_controller_1.getProjectsSection);
router.get("/admin", auth_1.requireAdmin, projects_controller_1.getAdminProjects);
router.get("/admin/:id", auth_1.requireAdmin, projects_controller_1.getAdminProject);
router.get("/:id", projects_controller_1.getProject);
// Admin writes. Existing authentication middleware, no new auth system.
router.patch("/section", auth_1.requireAdmin, projects_controller_1.updateProjectsSection);
router.patch("/media", auth_1.requireAdmin, upload_1.upload.single("file"), projects_controller_1.updateProjectMedia);
router.post("/", auth_1.requireAdmin, projects_controller_1.createProject);
router.patch("/:id", auth_1.requireAdmin, projects_controller_1.updateProject);
router.put("/:id", auth_1.requireAdmin, projects_controller_1.updateProject);
router.delete("/:id", auth_1.requireAdmin, projects_controller_1.deleteProject);
exports.projectsRouter = router;
