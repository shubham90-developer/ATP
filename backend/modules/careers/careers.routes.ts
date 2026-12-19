import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAdmin } from "../../middlewares/auth";
import {
  getCareers,
  getAdminCareers,
  getCareerRole,
  updateCareersSection,
  createCareerRole,
  updateCareerRole,
  deleteCareerRole,
  submitCareerApplication,
  getCareerApplications,
  getCareerApplication,
  updateCareerApplication,
  deleteCareerApplication,
} from "./careers.controller";

const router = Router();
const applicationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many applications. Please try again later.",
  },
});

// Public website APIs
router.get("/", getCareers);
router.get("/roles/:slug", getCareerRole);
router.post("/roles/:slug/apply", applicationLimiter, submitCareerApplication);

// Admin content and job management
router.get("/admin", requireAdmin, getAdminCareers);
router.put("/section", requireAdmin, updateCareersSection);
router.post("/roles", requireAdmin, createCareerRole);
router.patch("/roles/:id", requireAdmin, updateCareerRole);
router.delete("/roles/:id", requireAdmin, deleteCareerRole);

// Admin-only applications: never expose applicant details publicly
router.get("/applications", requireAdmin, getCareerApplications);
router.get("/applications/:id", requireAdmin, getCareerApplication);
router.patch("/applications/:id", requireAdmin, updateCareerApplication);
router.delete("/applications/:id", requireAdmin, deleteCareerApplication);

export const careersRouter = router;
