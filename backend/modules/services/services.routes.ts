import { Router } from "express";
import { upload } from "../../middlewares/upload";
import { requireAdmin } from "../../middlewares/auth";
import {
  getServices,
  getServicesSection,
  getService,
  createService,
  updateService,
  deleteService,
  updateServicesSection,
  updateServiceImage,
} from "./services.controller";

const router = Router();

// Public website content.
router.get("/", getServices);
router.get("/section", getServicesSection);
router.get("/:slug", getService);

// Existing admin authentication protects content edits.
router.patch("/section", requireAdmin, updateServicesSection);
router.patch(
  "/image",
  requireAdmin,
  upload.single("image"),
  updateServiceImage,
);
router.post("/", requireAdmin, createService);
router.patch("/:slug", requireAdmin, updateService);
router.put("/:slug", requireAdmin, updateService);
router.delete("/:slug", requireAdmin, deleteService);

export const servicesRouter = router;
