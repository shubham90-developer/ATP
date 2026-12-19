import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import {
  getLocation,
  updateLocation,
  updateLocationMedia,
} from "./location.controller";

const router = Router();

// Public reads, including metadata.
router.get("/", getLocation);
router.get("/section", getLocation);

// Use the same existing admin guard as Projects and Developers.
router.patch("/section", requireAdmin, updateLocation);
router.patch(
  "/media",
  requireAdmin,
  upload.single("file"),
  updateLocationMedia,
);

export const locationRouter = router;
