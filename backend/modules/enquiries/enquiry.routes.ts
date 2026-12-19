import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  createEnquiry,
  getEnquiries,
  getEnquiry,
  updateEnquiry,
  deleteEnquiry,
  getContactContent,
  updateContactContent,
} from "./enquiry.controller";

const router = Router();
const enquiryLimiter = rateLimit({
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
router.post("/", enquiryLimiter, createEnquiry);

// Admin: protect all applicant/customer information and mutations.
router.get("/", getEnquiries);
router.get("/:id", getEnquiry);
router.patch("/:id", updateEnquiry);
router.delete("/:id", deleteEnquiry);

export const enquiryRouter = router;

// Separate public configuration from private customer data.
// Mount this router at /contact-content in backend/routes/index.ts.
export const contactContentRouter = Router();
contactContentRouter.get("/", getContactContent);
contactContentRouter.put("/", updateContactContent);
