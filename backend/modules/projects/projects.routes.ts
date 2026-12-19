import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import {
  getProjects,
  getProjectsSection,
  getProject,
  getAdminProjects,
  getAdminProject,
  createProject,
  updateProject,
  deleteProject,
  updateProjectsSection,
  updateProjectMedia,
} from "./projects.controller";

const router = Router();

// Keep fixed routes above /:id. Website reads exclude disabled draft data.
router.get("/", getProjects);
router.get("/section", getProjectsSection);
router.get("/admin", requireAdmin, getAdminProjects);
router.get("/admin/:id", requireAdmin, getAdminProject);
router.get("/:id", getProject);

// Admin writes. Existing authentication middleware, no new auth system.
router.patch("/section", requireAdmin, updateProjectsSection);
router.patch("/media", requireAdmin, upload.single("file"), updateProjectMedia);
router.post("/", requireAdmin, createProject);
router.patch("/:id", requireAdmin, updateProject);
router.put("/:id", requireAdmin, updateProject);
router.delete("/:id", requireAdmin, deleteProject);

export const projectsRouter = router;
