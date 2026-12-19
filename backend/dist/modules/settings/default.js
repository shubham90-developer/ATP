"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_SITE_SETTINGS = exports.SITE_SETTINGS_ID = void 0;
exports.SITE_SETTINGS_ID = "site-settings";
const t = (en, ar) => ({ en, ar });
const link = (en, ar, href) => ({
    label: t(en, ar),
    href,
});
const image = (url = "") => ({ url, publicId: "" });
// Initial values follow ATP's existing Footer.tsx, Logo.tsx and ContactUs.tsx.
// Keep unknown social/portal URLs empty instead of inventing profile links.
exports.DEFAULT_SITE_SETTINGS = {
    singleton: exports.SITE_SETTINGS_ID,
    companyName: t("Al Tharwaneya", "الثروانية"),
    tagline: t("Property & General Maintenance", "العقارات والصيانة العامة"),
    address: t("F8CW+4M8 - Khalidiyah St - Al Khalidiyah - W9 - Abu Dhabi - United Arab Emirates", "F8CW+4M8، شارع الخالدية، الخالدية، W9، أبوظبي، الإمارات العربية المتحدة"),
    officeHours: t("Monday - Saturday : 9:00 Am - 9:00Pm", "الاثنين - السبت: 9 صباحاً - 9 مساءً"),
    footerDescription: t("AL THARWANEYA offers expert services in General Maintenance and Real Estate.", "تقدم الثروانية خدمات متخصصة في الصيانة العامة والعقارات."),
    copyright: t("© 2026 Al Tharwaneya. All rights reserved.", "© 2026 الثروانية. جميع الحقوق محفوظة."),
    footerQuickLinksTitle: t("Company", "الشركة"),
    footerServicesTitle: t("Services", "الخدمات"),
    footerContactTitle: t("Al Tharwaneya", "الثروانية"),
    headerFollowTitle: t("FOLLOW US", "تابعونا"),
    whatsappCta: t("Chat with us anytime", "تواصل معنا في أي وقت"),
    footerColumns: [
        {
            title: t("Company", "الشركة"),
            links: [
                link("Home", "الرئيسية", "/"),
                link("Careers", "الوظائف", "/careers"),
                link("Locations", "المواقع", "/location"),
                link("Contact", "اتصل بنا", "/contact"),
                link("Insights", "المقالات", "/blog"),
            ],
        },
        {
            title: t("Company", "الشركة"),
            links: [
                link("About Us", "من نحن", "/about"),
                link("Why ATP", "لماذا ATP", "/why-atp"),
                link("Our Team", "فريقنا", "/our-team"),
                link("FAQ's", "الأسئلة الشائعة", "/faq"),
            ],
        },
        {
            title: t("Services", "الخدمات"),
            links: [
                link("Projects", "المشاريع", "/projects"),
                link("Developers", "المطورون", "/developers"),
                link("Services", "الخدمات", "/services"),
            ],
        },
    ],
    footerAddressHref: "/about",
    footerLegalLinks: [
        link("Privacy Policy", "سياسة الخصوصية", "/privacy-policy"),
        link("Terms of Service", "شروط الخدمة", "/terms"),
    ],
    phone: "+971 54 139 2060",
    alternatePhone: "",
    email: "info@atpuae.com",
    whatsapp: "+971541392060",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Abu+Dhabi",
    mapEmbedUrl: "",
    socials: {
        facebook: "",
        instagram: "",
        tiktok: "",
        threads: "",
        youtube: "",
        linkedin: "",
        x: "",
    },
    propertyPortals: {
        bayut: { label: "Bayut", href: "", logo: image("/img/icons/s2.png") },
        dubizzle: { label: "dubizzle", href: "", logo: image("/img/icons/s1.png") },
    },
    logo: image("/img/logo.webp"),
    footerLogo: image("/img/logo.webp"),
    favicon: image(),
};
