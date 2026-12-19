"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_WHY_ATP = exports.WhyAtpPage = exports.WHY_ATP_ID = void 0;
exports.ensureWhyAtpPage = ensureWhyAtpPage;
const mongoose_1 = require("mongoose");
const why_atp_validation_1 = require("./why-atp.validation");
exports.WHY_ATP_ID = "why-atp";
const pageSchema = new mongoose_1.Schema({
    _id: { type: String, default: exports.WHY_ATP_ID },
    section: {
        type: mongoose_1.Schema.Types.Mixed,
        required: true,
        validate: (value) => why_atp_validation_1.whyAtpContentSchema.safeParse(value).success,
    },
}, { collection: "atp_why_atp", timestamps: true, optimisticConcurrency: true });
exports.WhyAtpPage = (0, mongoose_1.model)("ATPWhyAtpPage", pageSchema);
const t = (en, ar) => ({ en, ar });
const m = (url) => ({
    en: { url, publicId: "" },
    ar: { url, publicId: "" },
});
// Original content and media paths from frontend/app/why-atp.
exports.DEFAULT_WHY_ATP = {
    banner: {
        title: t("why", "لماذا"),
        highlightedTitle: t("ATP", "الثروانية"),
        description: t("ATP is your trusted partner, delivering exceptional real estate services through expertise, professionalism, transparency, and a commitment to excellence.", "الثروانية شريكك الموثوق، تقدم خدمات عقارية استثنائية من خلال الخبرة والاحترافية والشفافية والالتزام بالتميز."),
        video: m("/img/home-banner/1.mp4"),
        poster: m("/img/banner/1.jpg"),
    },
    controls: {
        playVideo: t("Play video", "تشغيل الفيديو"),
        pauseVideo: t("Pause video", "إيقاف الفيديو مؤقتاً"),
        soundOn: t("Turn sound on", "تشغيل الصوت"),
        soundOff: t("Turn sound off", "إيقاف الصوت"),
    },
    whyChooseUs: {
        badge: t("Why Choose Us", "لماذا تختارنا"),
        title: t("Real Estate General", "العقارات"),
        highlightedTitle: t("Maintenance", "والصيانة العامة"),
        image: m("/img/why/1.webp"),
        imageAlt: t("We take care of your estate", "نحن نعتني بعقارك"),
        points: [
            {
                id: "reputation",
                icon: "FiAward",
                title: t("We've Earned a Reputation for Excellence", "اكتسبنا سمعة متميزة"),
                description: t("We have built a strong reputation by consistently delivering high-quality services, maintaining professional standards, and exceeding client expectations through trust, transparency, and dedication.", "بنينا سمعة قوية من خلال تقديم خدمات عالية الجودة باستمرار، والحفاظ على المعايير المهنية، وتجاوز توقعات العملاء بالثقة والشفافية والتفاني."),
            },
            {
                id: "partnerships",
                icon: "FiUsers",
                title: t("We Build Partnerships", "نبني الشراكات"),
                description: t("We believe in building long-term partnerships based on trust, collaboration, and mutual respect. Our client-focused approach helps create lasting relationships and shared success.", "نؤمن ببناء شراكات طويلة الأمد تقوم على الثقة والتعاون والاحترام المتبادل. ويساعد نهجنا الذي يركز على العميل على بناء علاقات مستدامة وتحقيق النجاح المشترك."),
            },
            {
                id: "commitment",
                icon: "FiTarget",
                title: t("Guided by Commitment", "يقودنا الالتزام"),
                description: t("Our commitment to excellence drives everything we do. We focus on understanding client needs, providing reliable solutions, and delivering results with integrity and professionalism.", "التزامنا بالتميز يحرك كل ما نقوم به. نركز على فهم احتياجات العملاء وتقديم حلول موثوقة وتحقيق النتائج بنزاهة واحترافية."),
            },
            {
                id: "professionals",
                icon: "FiBriefcase",
                title: t("A Team of Professionals", "فريق من المحترفين"),
                description: t("Our experienced team brings together knowledge, expertise, and dedication to deliver effective solutions. We work collaboratively to ensure quality service and complete client satisfaction.", "يجمع فريقنا المتمرس بين المعرفة والخبرة والتفاني لتقديم حلول فعالة. نعمل معاً لضمان جودة الخدمة ورضا العملاء التام."),
            },
        ],
    },
    seo: {
        title: t("AL THARWANEYA | Interior Solutions & Operable Walls UAE", "الثروانية | الحلول الداخلية والجدران المتحركة في الإمارات"),
        description: t("AL THARWANEYA provides premium interior solutions, operable walls, movable partitions, and acoustic sliding folding wall systems across the UAE and GCC.", "تقدم الثروانية حلولاً داخلية متميزة وجدراناً متحركة وقواطع قابلة للنقل وأنظمة جدران عازلة للصوت قابلة للطي والانزلاق في الإمارات ودول الخليج."),
        keywords: {
            en: [
                "AL THARWANEYA",
                "Interior Solutions UAE",
                "Operable Walls UAE",
                "Movable Partitions",
                "Acoustic Sliding Folding Walls",
                "Office Partitions",
                "Space Management Solutions",
                "Interior Fit Out UAE",
            ],
            ar: [
                "الثروانية",
                "الحلول الداخلية في الإمارات",
                "الجدران المتحركة في الإمارات",
                "القواطع المتحركة",
                "الجدران الصوتية القابلة للطي والانزلاق",
                "قواطع المكاتب",
                "إدارة المساحات",
                "التشطيبات الداخلية في الإمارات",
            ],
        },
        openGraph: {
            title: t("AL THARWANEYA | Interior Solutions", "الثروانية | الحلول الداخلية"),
            description: t("Discover innovative interior solutions, operable walls, and movable partition systems by AL THARWANEYA.", "اكتشف الحلول الداخلية المبتكرة والجدران المتحركة وأنظمة القواطع القابلة للنقل من الثروانية."),
            type: "website",
        },
    },
};
// A single WhyAtp document, created only when missing.
// Counters, Who We Serve and Awards remain in the existing About Us API.
async function ensureWhyAtpPage() {
    const existing = await exports.WhyAtpPage.findById(exports.WHY_ATP_ID);
    if (existing)
        return existing;
    const section = why_atp_validation_1.whyAtpContentSchema.parse(exports.DEFAULT_WHY_ATP);
    try {
        return await exports.WhyAtpPage.findOneAndUpdate({ _id: exports.WHY_ATP_ID }, { $setOnInsert: { section } }, {
            upsert: true,
            returnDocument: "after",
            runValidators: true,
            setDefaultsOnInsert: true,
        }).orFail();
    }
    catch (error) {
        if (error?.code === 11000) {
            return exports.WhyAtpPage.findById(exports.WHY_ATP_ID).orFail();
        }
        throw error;
    }
}
