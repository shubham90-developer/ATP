import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import {
  getDevelopers,
  getDevelopersSection,
  getDeveloper,
  createDeveloper,
  updateDeveloper,
  deleteDeveloper,
  updateDevelopersSection,
  updateDeveloperLogo,
} from "./developers.controller";

const router = Router();

// Public website reads.
router.get("/", getDevelopers);
router.get("/section", getDevelopersSection);
router.get("/:id", getDeveloper);

// Admin writes.
router.patch("/section", requireAdmin, updateDevelopersSection);
router.post("/", requireAdmin, createDeveloper);
router.patch(
  "/:id/logo",
  requireAdmin,
  upload.single("image"),
  updateDeveloperLogo,
);
router.patch("/:id", requireAdmin, updateDeveloper);
router.put("/:id", requireAdmin, updateDeveloper);
router.delete("/:id", requireAdmin, deleteDeveloper);

export const developersRouter = router;
