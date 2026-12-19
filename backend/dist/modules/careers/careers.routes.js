"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.careersRouter = void 0;
const express_1 = require("express");
const express_rate_limit_1 = require("express-rate-limit");
const auth_1 = require("../../middlewares/auth");
const careers_controller_1 = require("./careers.controller");
const router = (0, express_1.Router)();
const applicationLimiter = (0, express_rate_limit_1.rateLimit)({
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
router.get("/", careers_controller_1.getCareers);
router.get("/roles/:slug", careers_controller_1.getCareerRole);
router.post("/roles/:slug/apply", applicationLimiter, careers_controller_1.submitCareerApplication);
// Admin content and job management
router.get("/admin", auth_1.requireAdmin, careers_controller_1.getAdminCareers);
router.put("/section", auth_1.requireAdmin, careers_controller_1.updateCareersSection);
router.post("/roles", auth_1.requireAdmin, careers_controller_1.createCareerRole);
router.patch("/roles/:id", auth_1.requireAdmin, careers_controller_1.updateCareerRole);
router.delete("/roles/:id", auth_1.requireAdmin, careers_controller_1.deleteCareerRole);
// Admin-only applications: never expose applicant details publicly
router.get("/applications", auth_1.requireAdmin, careers_controller_1.getCareerApplications);
router.get("/applications/:id", auth_1.requireAdmin, careers_controller_1.getCareerApplication);
router.patch("/applications/:id", auth_1.requireAdmin, careers_controller_1.updateCareerApplication);
router.delete("/applications/:id", auth_1.requireAdmin, careers_controller_1.deleteCareerApplication);
exports.careersRouter = router;
