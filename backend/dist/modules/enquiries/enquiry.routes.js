"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactContentRouter = exports.enquiryRouter = void 0;
const express_1 = require("express");
const express_rate_limit_1 = require("express-rate-limit");
const enquiry_controller_1 = require("./enquiry.controller");
const router = (0, express_1.Router)();
const enquiryLimiter = (0, express_rate_limit_1.rateLimit)({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many enquiries. Please try again later.",
    },
});
// Public: standard enquiries and Contact Us/Get A Quote.
router.post("/", enquiryLimiter, enquiry_controller_1.createEnquiry);
// Admin: protect all applicant/customer information and mutations.
router.get("/", enquiry_controller_1.getEnquiries);
router.get("/:id", enquiry_controller_1.getEnquiry);
router.patch("/:id", enquiry_controller_1.updateEnquiry);
router.delete("/:id", enquiry_controller_1.deleteEnquiry);
exports.enquiryRouter = router;
// Separate public configuration from private customer data.
// Mount this router at /contact-content in backend/routes/index.ts.
exports.contactContentRouter = (0, express_1.Router)();
exports.contactContentRouter.get("/", enquiry_controller_1.getContactContent);
exports.contactContentRouter.put("/", enquiry_controller_1.updateContactContent);
