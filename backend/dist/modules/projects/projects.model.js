"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_PROJECTS = exports.DEFAULT_PROJECTS_SECTION = exports.ProjectsPage = exports.PROJECTS_ID = void 0;
exports.ensureProjectsPage = ensureProjectsPage;
const mongoose_1 = require("mongoose");
const projects_validation_1 = require("./projects.validation");
exports.PROJECTS_ID = "projects";
const pageSchema = new mongoose_1.Schema({
    _id: { type: String, default: exports.PROJECTS_ID },
    section: {
        type: mongoose_1.Schema.Types.Mixed,
        required: true,
        validate: (value) => projects_validation_1.sectionSchema.safeParse(value).success,
    },
    // Use one Mixed field for a Zod-validated array (not [Schema.Types.Mixed]).
    projects: {
        type: mongoose_1.Schema.Types.Mixed,
        default: [],
        validate: (value) => Array.isArray(value) &&
            value.every((project) => projects_validation_1.projectSchema.safeParse(project).success) &&
            new Set(value.map((project) => project.id)).size === value.length &&
            new Set(value.map((project) => project.slug)).size === value.length,
    },
}, { collection: "atp_projects", timestamps: true, optimisticConcurrency: true });
exports.ProjectsPage = (0, mongoose_1.model)("ATPProjectsPage", pageSchema);
const t = (en, ar) => ({ en, ar });
const m = (url = "") => ({
    en: { url, publicId: "" },
    ar: { url, publicId: "" },
});
const h = (badge, title, highlightedTitle) => ({ badge, title, highlightedTitle });
const stat = (en, ar, valueEn, valueAr) => ({ label: t(en, ar), value: t(valueEn, valueAr) });
const originalSeo = {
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
            "الجدران المتحركة",
            "القواطع المتحركة",
            "الجدران الصوتية القابلة للطي والانزلاق",
            "قواطع المكاتب",
            "إدارة المساحات",
            "التشطيبات الداخلية في الإمارات",
        ],
    },
    openGraph: {
        title: t("AL THARWANEYA | Interior Solutions", "الثروانية | الحلول الداخلية"),
        description: t("Discover innovative interior solutions, operable walls, and movable partition systems by AL THARWANEYA.", "اكتشف الحلول الداخلية المبتكرة والجدران المتحركة وأنظمة القواطع من الثروانية."),
        type: "website",
    },
};
exports.DEFAULT_PROJECTS_SECTION = {
    watermark: m("/img/logo.webp"),
    banner: {
        ...h(t("Our Projects", "مشاريعنا"), t("New", "مشاريع"), t("Projects", "جديدة")),
        description: t("Landmark projects across the UAE, each shaped in partnership with the region's leading developers.", "مشاريع بارزة في أنحاء الإمارات، تم تطوير كل منها بالشراكة مع أبرز المطورين في المنطقة."),
    },
    listing: {
        filterLabel: t("Filter by Destination", "التصفية حسب الوجهة"),
        allLabel: t("All", "الكل"),
        exploreLabel: t("Explore Project", "استكشف المشروع"),
        emptyMessage: t("No projects found for this destination.", "لم يتم العثور على مشاريع لهذه الوجهة."),
    },
    menu: {
        heading: t("All Projects", "جميع المشاريع"),
        viewAll: t("View all projects", "عرض جميع المشاريع"),
        label: t("Abu Dhabi", "أبوظبي"),
        title: t("ATP Properties", "عقارات الثروانية"),
        cta: t("Discover the project", "اكتشف المشروع"),
        image: m("/img/projects/1.jpg"),
    },
    home: {
        ...h(t("Our Signature Projects", "مشاريعنا المميزة"), t("Delivering Excellence Through Our Projects in", "نقدم التميز من خلال مشاريعنا في"), t("Abu Dhabi", "أبوظبي")),
        cta: t("Discover the Project", "اكتشف المشروع"),
        galleryTitle: t("Project Gallery", "معرض المشاريع"),
        showcaseLabel: t("ATP Properties", "عقارات الثروانية"),
        gallery: [
            "/img/projects/1.avif",
            "/img/projects/2.avif",
            "/img/projects/AL Shamkha.avif",
            "/img/projects/Fay Al Reeman 2.webp",
            "/img/projects/Fay Al Reeman.webp",
            "/img/projects/Fujaira.jpg",
            "/img/projects/Yas Golf Collection.webp",
        ].map(m),
        showcase: [
            "/img/projects/1.avif",
            "/img/projects/2.avif",
            "/img/projects/3.avif",
        ].map(m),
        // The source does not identify which project these figures belong to.
        // Preserve for admin review but do not publish them as confirmed facts.
        showStats: false,
        stats: [
            stat("Starting Price", "السعر الابتدائي", "AED 5.1M", "5.1 مليون درهم"),
            stat("Residences", "الوحدات السكنية", "3–5 Bed Villas", "فلل من 3 إلى 5 غرف نوم"),
            stat("Handover", "التسليم", "Q2 2028", "الربع الثاني 2028"),
            stat("Status", "الحالة", "Off-Plan", "على المخطط"),
        ],
    },
    unitTable: {
        columns: {
            community: t("Community", "المجمع"),
            property: t("Property Name", "اسم العقار"),
            code: t("End Unit Code", "رمز الوحدة"),
            status: t("Status", "الحالة"),
            type: t("Unit Type", "نوع الوحدة"),
            bedroom: t("Bedroom", "غرف النوم"),
            view: t("Unit View", "إطلالة الوحدة"),
        },
        pageSizes: [10, 25, 50],
        show: t("Show", "عرض"),
        entries: t("entries", "سجلات"),
        searchPlaceholder: t("Search...", "بحث..."),
        emptyMessage: t("No units found", "لم يتم العثور على وحدات"),
        showing: t("Showing", "عرض"),
        to: t("to", "إلى"),
        of: t("of", "من"),
        previous: t("Previous", "السابق"),
        next: t("Next", "التالي"),
    },
    controls: {
        playVideo: t("Play video", "تشغيل الفيديو"),
        pauseVideo: t("Pause video", "إيقاف الفيديو مؤقتاً"),
        soundOn: t("Turn sound on", "تشغيل الصوت"),
        soundOff: t("Turn sound off", "إيقاف الصوت"),
        previousReview: t("Previous review", "التقييم السابق"),
        nextReview: t("Next review", "التقييم التالي"),
        openPhoto: t("Open photo", "فتح الصورة"),
        closeGallery: t("Close gallery", "إغلاق المعرض"),
        previousPhoto: t("Previous photo", "الصورة السابقة"),
        nextPhoto: t("Next photo", "الصورة التالية"),
        galleryLabel: t("Project gallery", "معرض المشاريع"),
    },
    enquiryForm: {
        ...h(t("Get A Quote", "احصل على عرض سعر"), t("Make outsourcing a reality as quick as", "ابدأ بالاستعانة بخدماتنا خلال"), t("24 hours!", "24 ساعة!")),
        description: t("Get reliable outsourcing solutions tailored to your business needs, with fast and seamless service delivery within 24 hours.", "احصل على حلول موثوقة مصممة لتلبية احتياجات أعمالك، مع تقديم خدمة سريعة وسلسة خلال 24 ساعة."),
        quoteTitle: t("Get A Quote", "احصل على عرض سعر"),
        quoteSubtitle: t("Make outsourcing a reality as quick as 24 hours!", "ابدأ بالاستعانة بخدماتنا خلال 24 ساعة!"),
        countryCode: "+971",
        locations: [
            t("Abu Dhabi", "أبوظبي"),
            t("Dubai", "دبي"),
            t("Sharjah", "الشارقة"),
            t("Ajman", "عجمان"),
            t("Al Ain", "العين"),
            t("Other", "أخرى"),
        ],
        interests: [
            t("Residences", "الوحدات السكنية"),
            t("Projects", "المشاريع"),
            t("All", "الكل"),
        ],
        clientImages: [
            "/img/team/CEO STANDING.webp",
            "/img/team/ARSHAD.webp",
            "/img/team/GOHAR.webp",
        ].map(m),
        trustedTitle: t("Trusted by", "يثق بنا"),
        trustedText: t("+300 clients across the Abu Dhabi.", "أكثر من 300 عميل في أبوظبي."),
        labels: {
            name: t("Your Name", "اسمك"),
            email: t("Email Address", "البريد الإلكتروني"),
            mobile: t("Mobile", "رقم الهاتف"),
            mobileHint: t("Enter your number without +971", "أدخل رقمك دون +971"),
            location: t("Select a Location", "اختر الموقع"),
            message: t("How can we help you?", "كيف يمكننا مساعدتك؟"),
            submit: t("Send Message", "إرسال الرسالة"),
            sending: t("Sending...", "جارٍ الإرسال..."),
            privacy: t("No obligation. Your information is secure and confidential.", "دون أي التزام. معلوماتك آمنة وسرية."),
            success: t("Thank you! Your message has been sent.", "شكراً! تم إرسال رسالتك."),
            error: t("Message not sent. Please try again.", "لم يتم إرسال الرسالة. حاول مرة أخرى."),
        },
    },
    seo: originalSeo,
};
const abuDhabi = t("Abu Dhabi", "أبوظبي");
const shamkha = t("Al Shamkha", "الشامخة");
const cards = [
    {
        title: t("ATP Properties", "عقارات الثروانية"),
        slug: "atp-properties",
        destination: abuDhabi,
        image: "/img/projects/1.avif",
        video: "/img/projects/AL SHAMKHA.mp4",
    },
    {
        title: t("AL Shamkha", "الشامخة"),
        slug: "al-shamkha",
        destination: abuDhabi,
        image: "/img/projects/AL Shamkha.avif",
        video: "/img/projects/AL SHAMKHA.mp4",
    },
    {
        title: t("Fujaira", "الفجيرة"),
        slug: "fujaira",
        destination: t("Fujairah", "الفجيرة"),
        image: "/img/projects/Fujaira.jpg",
        video: "/img/projects/FUJAIRA.mp4",
    },
    {
        title: t("Yas Golf Collection", "ياس غولف كوليكشن"),
        slug: "yas-golf-collection",
        destination: t("Yas Island", "جزيرة ياس"),
        image: "/img/projects/Yas Golf Collection.webp",
        video: "/img/projects/Yas Golf Collection.mp4",
    },
    {
        title: t("Fay Al Reeman 2", "فاي الريمان 2"),
        slug: "fay-al-reeman-2",
        destination: shamkha,
        image: "/img/projects/Fay Al Reeman 2.webp",
        video: "/img/projects/AL SHAMKHA.mp4",
    },
    {
        title: t("Fay Al Reeman", "فاي الريمان"),
        slug: "fay-al-reeman",
        destination: shamkha,
        image: "/img/projects/Fay Al Reeman.webp",
        video: "/img/projects/AL SHAMKHA.mp4",
    },
    {
        title: t("Reeman Living 2", "ريمان ليفينغ 2"),
        slug: "reeman-living-2",
        destination: shamkha,
        image: "/img/projects/2.avif",
        video: "/img/projects/Reeman Living.mp4",
    },
    {
        title: t("Reeman Living", "ريمان ليفينغ"),
        slug: "reeman-living",
        destination: shamkha,
        image: "/img/projects/2.avif",
        video: "/img/projects/Reeman Living.mp4",
    },
];
const shamkhaText = t("Al Shamkha is a fast-growing suburb close to Abu Dhabi city and major highways. Homes feature built-in wardrobes, balconies and covered parking, with community amenities including a gym and swimming pool.", "الشامخة منطقة سكنية سريعة النمو بالقرب من مدينة أبوظبي والطرق الرئيسية. تتميز المنازل بخزائن مدمجة وشرفات ومواقف سيارات مغطاة، مع مرافق مجتمعية تشمل صالة رياضية ومسبحاً.");
const amenities = [
    { title: t("GYM", "صالة رياضية"), image: m("/img/Amenities/1.webp") },
    { title: t("Swimming Pool", "مسبح"), image: m("/img/Amenities/2.webp") },
    {
        title: t("Built In Wardrobes", "خزائن مدمجة"),
        image: m("/img/Amenities/3.webp"),
    },
    {
        title: t("Covered Parking", "مواقف سيارات مغطاة"),
        image: m("/img/Amenities/4.webp"),
    },
    { title: t("Balcony", "شرفة"), image: m("/img/Amenities/5.webp") },
    {
        title: t("Pets Allowed", "يسمح بالحيوانات الأليفة"),
        image: m("/img/Amenities/6.webp"),
    },
];
const originalUnitCounters = [
    stat("1 BHK", "غرفة نوم واحدة", "7", "7"),
    stat("2 BHK", "غرفتا نوم", "15", "15"),
    stat("3 BHK", "3 غرف نوم", "4", "4"),
    stat("Total Units", "إجمالي الوحدات", "28", "28"),
];
// Original example rows are NOT confirmed inventory; admin must verify and enable.
const originalUnitRows = [
    ["094", "6"],
    ["054", "5"],
    ["173", "6"],
    ["187", "4"],
    ["138", "6"],
].map(([no, beds]) => ({
    code: "AlReeman2-N5A-V-" + no,
    community: t("AlReeman2", "الريمان 2"),
    property: t("Fay Alreeman", "فاي الريمان"),
    status: t("Available", "متاحة"),
    type: t("Villa", "فيلا"),
    bedroom: t(beds + "BHK", beds + " غرف نوم"),
    view: t("Standard B2B", "إطلالة خلفية قياسية"),
}));
exports.DEFAULT_PROJECTS = cards.map((card, order) => {
    const isShamkha = card.slug === "al-shamkha";
    // The list supplied placeholder descriptions for every project.
    // Replace them with neutral copy, without inventing amenities or prices.
    const description = isShamkha
        ? t("Family-friendly homes in Al Shamkha with easy access to Abu Dhabi.", "منازل مناسبة للعائلات في الشامخة مع سهولة الوصول إلى أبوظبي.")
        : t("Explore " +
            card.title.en +
            " in " +
            card.destination.en +
            ". Contact our team for project information.", "استكشف " +
            card.title.ar +
            " في " +
            card.destination.ar +
            ". تواصل مع فريقنا لمعلومات المشروع.");
    const projectHeading = isShamkha
        ? h(t("Projects", "المشاريع"), t("AL", "مشروع"), t("Shamkha", "الشامخة"))
        : h(t("Projects", "المشاريع"), card.title, t("", ""));
    return {
        // Preserve original listing URLs: /projects/<slug>/<id>.
        id: String(order + 1),
        slug: card.slug,
        title: card.title,
        description,
        destination: card.destination,
        image: m(card.image),
        video: m(card.video),
        order,
        showInMenu: order !== 0,
        banner: {
            ...projectHeading,
            description,
            video: m(isShamkha ? "/img/home-banner/1.mp4" : card.video),
            poster: m(card.image),
            // The source had all six contradictory badges on every detail page.
            // Add verified promotional/status badges in admin instead.
            badges: [],
        },
        details: {
            ...projectHeading,
            paragraphs: [isShamkha ? shamkhaText : description],
            image: m(isShamkha ? "/img/projects/1.avif" : card.image),
            imageAlt: card.title,
        },
        amenities: {
            ...h(t("Premium Amenities", "مرافق متميزة"), t("Enjoy modern amenities designed for comfort, convenience, and a", "استمتع بمرافق عصرية مصممة للراحة والسهولة و"), t("better lifestyle.", "أسلوب حياة أفضل.")),
            enabled: isShamkha,
            items: isShamkha ? amenities : [],
        },
        unitSummary: {
            ...h(card.title, t("NUMBER OF", "عدد"), t("UNITS", "الوحدات")),
            enabled: false,
            counters: isShamkha ? originalUnitCounters : [],
        },
        availableUnits: {
            ...h(card.title, t("Available", "الوحدات"), t("Units.", "المتاحة.")),
            enabled: false,
            items: isShamkha ? originalUnitRows : [],
        },
        testimonials: {
            ...h(t("Client Feedback", "آراء العملاء"), t("Trusted by Businesses, Valued by", "تثق بنا الشركات ويقدرنا"), t("Clients", "العملاء")),
            enabled: false,
            // Original reviews were explicitly placeholders. Never invent customer reviews.
            items: [],
        },
        seo: {
            title: t("AL THARWANEYA | " + card.title.en, "الثروانية | " + card.title.ar),
            description,
            keywords: {
                en: ["AL THARWANEYA", card.title.en, card.destination.en],
                ar: ["الثروانية", card.title.ar, card.destination.ar],
            },
            openGraph: { title: card.title, description, type: "website" },
        },
    };
});
// Temporary shared image approved for Reeman Living and Reeman Living 2.
// Repair only the obsolete original path, not matching Cloudinary URLs or
// other images already set by the admin.
function repairLegacyReemanImages(projects) {
    let changed = false;
    for (const project of projects) {
        if (project.slug !== "reeman-living" && project.slug !== "reeman-living-2")
            continue;
        for (const slot of [
            project.image,
            project.banner.poster,
            project.details.image,
        ]) {
            for (const language of ["en", "ar"]) {
                if (slot[language].url === "/img/projects/5.jpg" &&
                    !slot[language].publicId) {
                    slot[language] = { url: "/img/projects/2.avif", publicId: "" };
                    changed = true;
                }
            }
        }
    }
    return changed;
}
async function ensureProjectsPage() {
    const existing = await exports.ProjectsPage.findById(exports.PROJECTS_ID);
    if (existing) {
        // Also fix data initialized by an earlier seeder run.
        if (repairLegacyReemanImages(existing.projects)) {
            existing.markModified("projects");
            await existing.save();
        }
        return existing;
    }
    const section = projects_validation_1.sectionSchema.parse(exports.DEFAULT_PROJECTS_SECTION);
    const projects = exports.DEFAULT_PROJECTS.map((project) => projects_validation_1.projectSchema.parse(project));
    try {
        return await exports.ProjectsPage.findOneAndUpdate({ _id: exports.PROJECTS_ID }, { $setOnInsert: { section, projects } }, {
            upsert: true,
            returnDocument: "after",
            runValidators: true,
            setDefaultsOnInsert: true,
        }).orFail();
    }
    catch (error) {
        if (error.code === 11000)
            return exports.ProjectsPage.findById(exports.PROJECTS_ID).orFail();
        throw error;
    }
}
