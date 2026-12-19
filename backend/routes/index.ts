import { Router } from "express";

import { homeBnnerRouter } from "../modules/home-banner/bannerRoute";
import { partnershipRouter } from "../modules/partnership/partnershipRoute";
import { aboutUsRouter } from "../modules/about-us/aboutUsRoute";
import { faqSectionRouter } from "../modules/faq-section/route";
import {
  contactContentRouter,
  enquiryRouter,
} from "../modules/enquiries/enquiry.routes";
import { legalPageRouter } from "../modules/P&T/legal.routes";
import { siteSettingsRouter } from "../modules/settings/route";
import { adminAuthRouter } from "../modules/admin-auth/admin.routes";
import { servicesRouter } from "../modules/services/services.routes";
import { developersRouter } from "../modules/developers/developers.routes";
import { projectsRouter } from "../modules/projects/projects.routes";
import { locationRouter } from "../modules/location/location.routes";
import { whyAtpRouter } from "../modules/why-atp/why-atp.routes";
import { blogRouter } from "../modules/blog/blog.routes";
import { careersRouter } from "../modules/careers/careers.routes";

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
  { path: "/services", route: servicesRouter },
  { path: "/developers", route: developersRouter },
  { path: "/projects", route: projectsRouter },
  { path: "/location", route: locationRouter },
  { path: "/why-atp", route: whyAtpRouter },
  {
    path: "/blog",
    route: blogRouter,
  },
  { path: "/careers", route: careersRouter },
  { path: "/enquiries", route: enquiryRouter },
  {
    path: "/contact-content",
    route: contactContentRouter,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
