"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_BLOG_ARTICLES = exports.DEFAULT_BLOG_SECTION = exports.BlogSection = exports.BlogArticle = void 0;
exports.ensureBlogDefaults = ensureBlogDefaults;
const mongoose_1 = require("mongoose");
const blog_validation_1 = require("./blog.validation");
const localized = new mongoose_1.Schema({
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
}, { _id: false });
const media = new mongoose_1.Schema({
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
}, { _id: false });
const localizedMedia = new mongoose_1.Schema({
    en: { type: media, required: true },
    ar: { type: media, required: true },
}, { _id: false });
const articleSchema = new mongoose_1.Schema({
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: localized, required: true },
    category: { type: localized, required: true },
    author: { type: localized, required: true },
    date: { type: String, required: true },
    readTime: { type: localized, required: true },
    description: { type: localized, required: true },
    subtitle: { type: localized, required: true },
    content: {
        en: { type: [String], required: true },
        ar: { type: [String], required: true },
    },
    image: { type: localizedMedia, required: true },
    featured: { type: Boolean, default: false },
    showOnHome: { type: Boolean, default: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    order: { type: Number, min: 0, default: 0 },
}, {
    timestamps: true,
    collection: "atp_blog_articles",
    optimisticConcurrency: true,
});
articleSchema.index({ status: 1, order: 1, date: -1 });
articleSchema.index({ status: 1, showOnHome: 1, order: 1, date: -1 });
const sectionSchema = new mongoose_1.Schema({
    _id: { type: String, default: "blogs" },
    section: {
        type: mongoose_1.Schema.Types.Mixed,
        required: true,
        validate: (value) => blog_validation_1.blogSectionSchema.safeParse(value).success,
    },
    defaultsSeeded: { type: Boolean, default: false },
}, {
    timestamps: true,
    collection: "atp_blog_sections",
    optimisticConcurrency: true,
});
// Separate ATP collections: the original audit BlogSection is not modified.
exports.BlogArticle = mongoose_1.models.ATPBlogArticle ??
    (0, mongoose_1.model)("ATPBlogArticle", articleSchema);
exports.BlogSection = mongoose_1.models.ATPBlogSection ??
    (0, mongoose_1.model)("ATPBlogSection", sectionSchema);
const t = (en, ar) => ({ en, ar });
const image = (url) => ({
    en: { url, publicId: "" },
    ar: { url, publicId: "" },
});
exports.DEFAULT_BLOG_SECTION = {
    home: {
        badge: t("Our Blog", "مدونتنا"),
        title: t("Latest news,", "أحدث الأخبار،"),
        highlightedTitle: t("and insights", "والرؤى"),
        description: t("Explore articles on real estate, property management and maintenance in Abu Dhabi.", "استكشف مقالات حول العقارات وإدارة الممتلكات والصيانة في أبوظبي."),
        buttonLabel: t("View More insights", "عرض المزيد من المقالات"),
    },
    listing: {
        badge: t("Insights", "رؤى"),
        title: t("Market Intelligence &", "رؤى السوق و"),
        highlightedTitle: t("lifestyle.", "نمط الحياة."),
        description: t("Stay informed with expert insights on the UAE real estate market, investment trends, and the ATP lifestyle.", "ابقَ على اطلاع برؤى الخبراء حول سوق العقارات في الإمارات واتجاهات الاستثمار ونمط الحياة مع الثروانية."),
        readMoreLabel: t("Read More", "اقرأ المزيد"),
    },
    labels: {
        home: t("Home", "الرئيسية"),
        insights: t("Insights", "رؤى"),
        by: t("By", "بقلم"),
    },
    seo: {
        title: t("Blogs & Insights | AL THARWANEYA", "المدونة والرؤى | الثروانية"),
        description: t("Articles on real estate, property management and maintenance in Abu Dhabi.", "مقالات حول العقارات وإدارة الممتلكات والصيانة في أبوظبي."),
        keywords: {
            en: ["Abu Dhabi real estate", "Property management", "Home maintenance"],
            ar: ["عقارات أبوظبي", "إدارة الممتلكات", "صيانة المنازل"],
        },
        openGraph: {
            title: t("Blogs & Insights | AL THARWANEYA", "المدونة والرؤى | الثروانية"),
            description: t("Explore property and maintenance insights from AL THARWANEYA.", "استكشف رؤى العقارات والصيانة من الثروانية."),
        },
    },
};
const author = t("Al Tharwaneya", "الثروانية");
// The frontend has three actual blog cards. Their title, slug, author,
// category, date and image are preserved. Detail paragraphs are new
// starter content because the original detail screen uses unrelated sample data.
exports.DEFAULT_BLOG_ARTICLES = [
    {
        slug: "buying-property-in-abu-dhabi",
        title: t("A Guide to Buying Property in Abu Dhabi", "دليل شراء العقارات في أبوظبي"),
        category: t("Real Estate", "العقارات"),
        author,
        date: "2026-11-20",
        image: image("/img/blog/1.avif"),
        readTime: t("2 min", "دقيقتان"),
        description: t("An overview of the practical considerations involved in finding and buying a home in Abu Dhabi.", "نظرة عامة على الاعتبارات العملية عند البحث عن منزل وشرائه في أبوظبي."),
        subtitle: t("Understanding the property search process", "فهم مراحل البحث عن العقار"),
        content: {
            en: [
                "A property search often begins with identifying the type of home, preferred neighbourhood and space required. Apartments, villas and townhouses offer different layouts and living experiences.",
                "A viewing provides an opportunity to examine the condition of a property, the surrounding community, access to amenities and maintenance arrangements.",
                "The purchase process involves documentation and coordination between the parties. A property advisor can explain the stages and help arrange viewings and communication.",
            ],
            ar: [
                "يبدأ البحث عن العقار عادة بتحديد نوع المنزل والمنطقة المفضلة والمساحة المطلوبة. وتقدم الشقق والفلل والمنازل المتلاصقة تصاميم وتجارب سكنية مختلفة.",
                "تتيح معاينة العقار فرصة للتعرف على حالته والمجتمع المحيط به وسهولة الوصول إلى المرافق وترتيبات الصيانة.",
                "تتضمن عملية الشراء الوثائق والتنسيق بين الأطراف. ويمكن للمستشار العقاري شرح المراحل والمساعدة في ترتيب المعاينات والتواصل.",
            ],
        },
        featured: true,
        showOnHome: true,
        status: "published",
        order: 0,
    },
    {
        slug: "home-maintenance-checklist",
        title: t("Essential Home Maintenance Checklist for Owners", "قائمة الصيانة المنزلية الأساسية للملاك"),
        category: t("Maintenance", "الصيانة"),
        author,
        date: "2026-11-12",
        image: image("/img/blog/2.avif"),
        readTime: t("2 min", "دقيقتان"),
        description: t("Discover the main areas covered by routine home maintenance and property care.", "تعرف على المجالات الرئيسية التي تشملها الصيانة المنزلية الدورية والعناية بالعقار."),
        subtitle: t("Keeping your home in good condition", "الحفاظ على منزلك بحالة جيدة"),
        content: {
            en: [
                "Routine property care includes checks of cooling systems, plumbing fixtures, doors, windows and visible signs of moisture. Maintenance records can help owners track the condition of the home.",
                "Professional maintenance visits may cover air-conditioning servicing, water leaks, electrical faults and repairs to finishes. The scope of each visit depends on the property's condition.",
                "A clear maintenance schedule and records of completed work can help property owners coordinate service requests and communicate with maintenance teams.",
            ],
            ar: [
                "تشمل العناية الدورية بالعقار فحص أنظمة التبريد وتجهيزات السباكة والأبواب والنوافذ وعلامات الرطوبة الظاهرة. وتساعد سجلات الصيانة الملاك على متابعة حالة المنزل.",
                "قد تشمل زيارات الصيانة المتخصصة صيانة التكييف وتسربات المياه والأعطال الكهربائية وإصلاح التشطيبات. ويعتمد نطاق كل زيارة على حالة العقار.",
                "يمكن لجدول صيانة واضح وسجلات الأعمال المنجزة مساعدة الملاك في تنسيق طلبات الخدمة والتواصل مع فرق الصيانة.",
            ],
        },
        featured: false,
        showOnHome: true,
        status: "published",
        order: 1,
    },
    {
        slug: "property-management-benefits",
        title: t("How Property Management Helps Landlords", "كيف تساعد إدارة العقارات الملاك"),
        category: t("Property Management", "إدارة العقارات"),
        author,
        date: "2026-11-05",
        image: image("/img/blog/3.avif"),
        readTime: t("2 min", "دقيقتان"),
        description: t("Explore how property management supports everyday communication, maintenance and administration.", "اكتشف كيف تدعم إدارة العقارات التواصل اليومي والصيانة والأعمال الإدارية."),
        subtitle: t("Managing the day-to-day needs of a property", "إدارة الاحتياجات اليومية للعقار"),
        content: {
            en: [
                "Property management brings together day-to-day tasks such as tenant communication, maintenance coordination, property inspections and document organization.",
                "A property management team can act as a point of contact for service requests and provide owners with updates on completed work and outstanding issues.",
                "The services included in a management arrangement depend on the property and the agreed scope of work. Clear communication helps owners and tenants understand their respective responsibilities.",
            ],
            ar: [
                "تجمع إدارة العقارات المهام اليومية مثل التواصل مع المستأجرين وتنسيق الصيانة ومعاينة العقار وتنظيم الوثائق.",
                "يمكن لفريق إدارة العقارات أن يكون جهة اتصال لطلبات الخدمة وأن يزود الملاك بتحديثات حول الأعمال المنجزة والمسائل المعلقة.",
                "تعتمد الخدمات المشمولة في ترتيبات الإدارة على العقار ونطاق العمل المتفق عليه. ويساعد التواصل الواضح الملاك والمستأجرين على فهم مسؤولياتهم.",
            ],
        },
        featured: false,
        showOnHome: true,
        status: "published",
        order: 2,
    },
];
let seedPromise;
async function seedDefaults() {
    const section = await exports.BlogSection.findById("blogs");
    if (section?.defaultsSeeded)
        return;
    await exports.BlogArticle.init();
    // Use upserts by unique slug so existing edited articles are not overwritten.
    for (const input of exports.DEFAULT_BLOG_ARTICLES) {
        const article = blog_validation_1.createBlogSchema.parse(input);
        try {
            await exports.BlogArticle.updateOne({ slug: article.slug }, { $setOnInsert: article }, { upsert: true, runValidators: true });
        }
        catch (error) {
            if (error?.code !== 11000 ||
                !(await exports.BlogArticle.exists({ slug: article.slug })))
                throw error;
        }
    }
    // Mark the initial seed completed. Deleting an article later won't recreate it.
    try {
        await exports.BlogSection.updateOne({ _id: "blogs" }, {
            $set: { defaultsSeeded: true },
            $setOnInsert: { section: exports.DEFAULT_BLOG_SECTION },
        }, { upsert: true, runValidators: true, setDefaultsOnInsert: true });
    }
    catch (error) {
        if (error?.code !== 11000 ||
            !(await exports.BlogSection.exists({ _id: "blogs", defaultsSeeded: true })))
            throw error;
    }
}
async function ensureBlogDefaults() {
    if (!seedPromise) {
        seedPromise = seedDefaults().finally(() => {
            seedPromise = undefined;
        });
    }
    await seedPromise;
}
