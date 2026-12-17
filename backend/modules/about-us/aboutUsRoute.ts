import { Router } from "express";
import { upload } from "../../middlewares/upload";
import {
  getAboutUsData,
  createAboutUsData,
  updateAboutUsData,
  updateAboutUsImage,
  deleteAboutUsData,
} from "./aboutUsController";

const router = Router();

router.get("/", getAboutUsData);
router.post("/", createAboutUsData);
router.patch("/", updateAboutUsData);
router.put("/", updateAboutUsData);
router.patch("/image", upload.single("image"), updateAboutUsImage);
router.delete("/", deleteAboutUsData);

export const aboutUsRouter = router;
