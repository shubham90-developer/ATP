import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import {
  getWhyAtp,
  updateWhyAtp,
  updateWhyAtpMedia,
} from "./why-atp.controller";

const router = Router();

// Public reads, including metadata.
router.get("/", getWhyAtp);
router.get("/section", getWhyAtp);

// Use the same existing admin guard as Projects and Developers.
router.patch("/section", requireAdmin, updateWhyAtp);
router.patch("/media", requireAdmin, upload.single("file"), updateWhyAtpMedia);

export const whyAtpRouter = router;
