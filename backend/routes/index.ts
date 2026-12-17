import { Router } from "express";

import { homeBnnerRouter } from "../modules/home-banner/bannerRoute";
import { partnershipRouter } from "../modules/partnership/partnershipRoute";
import { aboutUsRouter } from "../modules/about-us/aboutUsRoute";
import { faqSectionRouter } from "../modules/faq-section/route";
import { enquiryRouter } from "../modules/enquiries/enquiry.routes";
import { legalPageRouter } from "../modules/P&T/legal.routes";
import { siteSettingsRouter } from "../modules/settings/route";
import { adminAuthRouter } from "../modules/admin-auth/admin.routes";

const router = Router();

const moduleRoutes = [
  { path: "/admin-auth", route: adminAuthRouter },

  { path: "/banners", route: homeBnnerRouter },
  { path: "/partners", route: partnershipRouter },
  { path: "/about-us", route: aboutUsRouter },
  { path: "/faq", route: faqSectionRouter },
  { path: "/enquiries", route: enquiryRouter },
  { path: "/legal-pages", route: legalPageRouter },
  { path: "/settings", route: siteSettingsRouter },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
