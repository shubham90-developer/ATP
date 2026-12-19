"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bannerRoute_1 = require("../modules/home-banner/bannerRoute");
const partnershipRoute_1 = require("../modules/partnership/partnershipRoute");
const aboutUsRoute_1 = require("../modules/about-us/aboutUsRoute");
const route_1 = require("../modules/faq-section/route");
const enquiry_routes_1 = require("../modules/enquiries/enquiry.routes");
const legal_routes_1 = require("../modules/P&T/legal.routes");
const route_2 = require("../modules/settings/route");
const admin_routes_1 = require("../modules/admin-auth/admin.routes");
const services_routes_1 = require("../modules/services/services.routes");
const developers_routes_1 = require("../modules/developers/developers.routes");
const projects_routes_1 = require("../modules/projects/projects.routes");
const location_routes_1 = require("../modules/location/location.routes");
const why_atp_routes_1 = require("../modules/why-atp/why-atp.routes");
const blog_routes_1 = require("../modules/blog/blog.routes");
const careers_routes_1 = require("../modules/careers/careers.routes");
const router = (0, express_1.Router)();
const moduleRoutes = [
    { path: "/admin-auth", route: admin_routes_1.adminAuthRouter },
    { path: "/banners", route: bannerRoute_1.homeBnnerRouter },
    { path: "/partners", route: partnershipRoute_1.partnershipRouter },
    { path: "/about-us", route: aboutUsRoute_1.aboutUsRouter },
    { path: "/faq", route: route_1.faqSectionRouter },
    { path: "/enquiries", route: enquiry_routes_1.enquiryRouter },
    { path: "/legal-pages", route: legal_routes_1.legalPageRouter },
    { path: "/settings", route: route_2.siteSettingsRouter },
    { path: "/services", route: services_routes_1.servicesRouter },
    { path: "/developers", route: developers_routes_1.developersRouter },
    { path: "/projects", route: projects_routes_1.projectsRouter },
    { path: "/location", route: location_routes_1.locationRouter },
    { path: "/why-atp", route: why_atp_routes_1.whyAtpRouter },
    {
        path: "/blog",
        route: blog_routes_1.blogRouter,
    },
    { path: "/careers", route: careers_routes_1.careersRouter },
    { path: "/enquiries", route: enquiry_routes_1.enquiryRouter },
    {
        path: "/contact-content",
        route: enquiry_routes_1.contactContentRouter,
    },
];
moduleRoutes.forEach((route) => router.use(route.path, route.route));
exports.default = router;
