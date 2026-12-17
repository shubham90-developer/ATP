import { Schema, model } from "mongoose";
import type {
  ILocalizedString,
  ILocalizedMedia,
  IService,
  IServicesPage,
  IServicesSection,
  ITextItem,
  IFaqItem,
  ISeo,
} from "./services.interface";
import { sectionSchema, serviceSchema } from "./services.validation";

export const SERVICES_ID = "services";

// Every content group is validated with Zod before persistence, including seeds.
// Mixed nested sections keep the schema compact while retaining strict validation.
const pageSchema = new Schema<IServicesPage>(
  {
    _id: { type: String, default: SERVICES_ID },
    section: {
      type: Schema.Types.Mixed,
      required: true,
      validate: (v: unknown) => sectionSchema.safeParse(v).success,
    },
    services: {
      type: Schema.Types.Mixed,
      default: [],
      validate: (v: unknown) =>
        Array.isArray(v) &&
        v.every((item) => serviceSchema.safeParse(item).success) &&
        new Set(v.map((item) => item.slug)).size === v.length,
    },
  },
  { collection: "atp_services", timestamps: true, optimisticConcurrency: true },
);

export const ServicesPage = model<IServicesPage>("ATPServicesPage", pageSchema);

const t = (en: string, ar: string): ILocalizedString => ({ en, ar });
const m = (url = ""): ILocalizedMedia => ({
  en: { url, publicId: "" },
  ar: { url, publicId: "" },
});
const h = (
  badge: ILocalizedString,
  title: ILocalizedString,
  highlightedTitle = t("", ""),
) => ({ badge, title, highlightedTitle });
const item = (
  en: string,
  ar: string,
  textEn: string,
  textAr: string,
): ITextItem => ({ title: t(en, ar), text: t(textEn, textAr) });
const f = (
  en: string,
  ar: string,
  answerEn: string,
  answerAr: string,
): IFaqItem => ({ question: t(en, ar), answer: t(answerEn, answerAr) });
const brand = t("AL THARWANEYA", "الثروانية");
const faqHeading = h(
  t("FAQ", "الأسئلة الشائعة"),
  t("Frequently Asked", "الأسئلة"),
  t("Questions", "الشائعة"),
);
const coverageHeading = (badge: ILocalizedString) =>
  h(badge, t("What we", "ما الذي"), t("cover", "نغطيه"));
const helpsHeading = (badge: ILocalizedString) =>
  h(
    badge,
    t("What helps us respond", "ما يساعدنا على الاستجابة"),
    t("faster", "بسرعة أكبر"),
  );
const processHeading = h(brand, t("How it", "كيف"), t("works", "نعمل"));

const originalSeo: ISeo = {
  title: t(
    "AL THARWANEYA | Interior Solutions & Operable Walls UAE",
    "الثروانية | الحلول الداخلية والجدران المتحركة في الإمارات",
  ),
  description: t(
    "AL THARWANEYA provides premium interior solutions, operable walls, movable partitions, and acoustic sliding folding wall systems across the UAE and GCC.",
    "تقدم الثروانية حلولاً داخلية متميزة وجدراناً متحركة وقواطع قابلة للنقل وأنظمة جدران عازلة للصوت قابلة للطي والانزلاق في الإمارات ودول الخليج.",
  ),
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
      "الجدران الصوتية القابلة للطي",
      "قواطع المكاتب",
      "إدارة المساحات",
      "التشطيبات الداخلية في الإمارات",
    ],
  },
  openGraph: {
    title: t(
      "AL THARWANEYA | Interior Solutions",
      "الثروانية | الحلول الداخلية",
    ),
    description: t(
      "Discover innovative interior solutions, operable walls, and movable partition systems by AL THARWANEYA.",
      "اكتشف الحلول الداخلية المبتكرة والجدران المتحركة وأنظمة القواطع من الثروانية.",
    ),
    type: "website",
  },
};

export const DEFAULT_SECTION: IServicesSection = {
  watermark: m("/img/logo.webp"),
  menu: {
    heading: t("All Services", "جميع الخدمات"),
    viewAll: t("View all services", "عرض جميع الخدمات"),
    label: t("Our services", "خدماتنا"),
    title: t("ATP Services", "خدمات الثروانية"),
    cta: t("Discover our services", "اكتشف خدماتنا"),
    image: m("/img/services/banner.jpg"),
  },
  banner: {
    ...h(
      t("Our Services", "خدماتنا"),
      t(
        "Building systems, properties and upkeep in",
        "أنظمة المباني والعقارات والصيانة في",
      ),
      t("one place", "مكان واحد"),
    ),
    description: t(
      "Choose a service to see everything it covers and send an inquiry written for that service.",
      "اختر خدمة للاطلاع على كل ما تغطيه وإرسال استفسار خاص بها.",
    ),
  },
  listing: {
    ...h(
      t("Discover Our Comprehensive Services", "اكتشف خدماتنا الشاملة"),
      t(
        "Discover Our Complete Range of Professional",
        "اكتشف مجموعتنا الكاملة من",
      ),
      t("Property Solutions", "الحلول العقارية المتخصصة"),
    ),
    description: t(
      "Explore our wide range of professional property maintenance, interior, and facility solutions, delivering quality and excellence across Abu Dhabi.",
      "استكشف مجموعتنا الواسعة من حلول صيانة العقارات والتصميم الداخلي والمرافق، التي تقدم الجودة والتميز في أبوظبي.",
    ),
    exploreLabel: t("Explore Services", "استكشف الخدمات"),
    viewAllLabel: t("View All Services", "عرض جميع الخدمات"),
  },
  howWeWork: {
    ...h(brand, t("How we work", "كيف نعمل"), t("with you", "معك")),
    steps: [
      item(
        "Send an inquiry",
        "أرسل استفساراً",
        "Fill in the form for your service. Our sales team calls or emails you.",
        "املأ نموذج الخدمة وسيتصل بك فريق المبيعات أو يراسلك بالبريد الإلكتروني.",
      ),
      item(
        "Receive a quote",
        "استلم عرض سعر",
        "We send a quotation based on your details.",
        "نرسل عرض سعر بناءً على تفاصيلك.",
      ),
      item(
        "Site visit",
        "زيارة الموقع",
        "We book a visit to the property to confirm the scope and start.",
        "نحدد زيارة للعقار لتأكيد نطاق العمل والبدء.",
      ),
    ],
  },
  areas: {
    ...h(brand, t("Areas we", "المناطق التي"), t("cover", "نغطيها")),
    locations: [
      t("Abu Dhabi", "أبوظبي"),
      t("Dubai", "دبي"),
      t("Ras Al Khaimah", "رأس الخيمة"),
      t("AL Shamkha", "الشامخة"),
      t("Fujaira", "الفجيرة"),
      t("Yas Golf", "ياس غولف"),
    ],
  },
  enquiryForm: {
    ...h(
      t("MEP inquiry", "استفسار الأعمال الميكانيكية والكهربائية والصحية"),
      t(
        "Make outsourcing a reality as quick as",
        "ابدأ بالاستعانة بخدماتنا خلال",
      ),
      t("24 hours!", "24 ساعة!"),
    ),
    description: t(
      "Tell us about the project. A site visit or a drawing review comes next, then a priced scope.",
      "أخبرنا عن المشروع. تلي ذلك زيارة الموقع أو مراجعة المخططات ثم تحديد نطاق العمل وتكلفته.",
    ),
    quoteTitle: t("Get A Quote", "احصل على عرض سعر"),
    quoteSubtitle: t(
      "Make outsourcing a reality as quick as 24 hours!",
      "ابدأ بالاستعانة بخدماتنا خلال 24 ساعة!",
    ),
    projectTypes: [
      t("Villa", "فيلا"),
      t("Residential building", "مبنى سكني"),
      t("Commercial", "تجاري"),
      t("Industrial", "صناعي"),
      t("Other", "أخرى"),
    ],
    projectStages: [
      t("Design", "التصميم"),
      t("Tender", "المناقصة"),
      t("Under construction", "قيد الإنشاء"),
      t("Existing building", "مبنى قائم"),
    ],
    drawings: [
      t("Architectural and MEP", "معمارية وميكانيكية وكهربائية وصحية"),
      t("Architectural only", "معمارية فقط"),
      t("No drawings yet", "لا توجد مخططات بعد"),
    ],
    contactMethods: [
      t("Phone call", "مكالمة هاتفية"),
      t("WhatsApp", "واتساب"),
      t("Email", "البريد الإلكتروني"),
    ],
    clientImages: [
      m("/img/team/CEO STANDING.webp"),
      m("/img/team/ARSHAD.webp"),
      m("/img/team/GOHAR.webp"),
    ],
    trustedTitle: t("Trusted by", "يثق بنا"),
    trustedText: t(
      "+300 clients across the Abu Dhabi.",
      "أكثر من 300 عميل في أبوظبي.",
    ),
    labels: {
      project: t("Project", "المشروع"),
      projectType: t("Project type", "نوع المشروع"),
      location: t("Location (area and emirate)", "الموقع (المنطقة والإمارة)"),
      area: t("Built-up area (sq ft)", "المساحة المبنية (قدم مربع)"),
      stage: t("Project stage", "مرحلة المشروع"),
      startDate: t("Target start date", "تاريخ البدء المستهدف"),
      scope: t("Scope", "نطاق العمل"),
      disciplines: t("Disciplines needed", "التخصصات المطلوبة"),
      needs: t("What you need from us", "ما تحتاجه منا"),
      drawings: t("Do you have drawings?", "هل لديك مخططات؟"),
      files: t("Attach drawings or photos", "أرفق المخططات أو الصور"),
      message: t("Anything else we should know", "أي تفاصيل أخرى"),
      yourDetails: t("Your details", "بياناتك"),
      name: t("Full name", "الاسم الكامل"),
      company: t("Company", "الشركة"),
      mobile: t("Phone or WhatsApp number", "رقم الهاتف أو واتساب"),
      email: t("Email", "البريد الإلكتروني"),
      contactBy: t("Best way to reach you", "أفضل طريقة للتواصل معك"),
      optional: t("(optional)", "(اختياري)"),
      select: t("Select", "اختر"),
      submit: t("Prepare my inquiry", "جهّز استفساري"),
      sending: t("Sending...", "جارٍ الإرسال..."),
      privacy: t(
        "No obligation. Your information is secure and confidential.",
        "دون أي التزام. معلوماتك آمنة وسرية.",
      ),
      success: t(
        "Thank you! Your message has been sent.",
        "شكراً! تم إرسال رسالتك.",
      ),
      error: t(
        "Message not sent. Please try again.",
        "لم يتم إرسال الرسالة. حاول مرة أخرى.",
      ),
    },
  },
  seo: originalSeo,
};

const mepBadge = t(
  "Mechanical, Electrical and Plumbing",
  "الأعمال الميكانيكية والكهربائية والصحية",
);
const mepCovers = [
  item(
    "Electrical",
    "الكهرباء",
    "Main and sub-distribution, DBs, lighting, small power, earthing, generators and ATS panels.",
    "التوزيع الرئيسي والفرعي ولوحات التوزيع والإضاءة والطاقة والتأريض والمولدات ولوحات التحويل الآلي.",
  ),
  item(
    "Plumbing and drainage",
    "السباكة والصرف",
    "Cold and hot water, drainage and vent stacks, pumps, tanks and sanitary fixtures.",
    "المياه الباردة والساخنة والصرف والتهوية والمضخات والخزانات والأدوات الصحية.",
  ),
  item(
    "Fire fighting and fire alarm",
    "مكافحة الحريق والإنذار",
    "Sprinklers, hose reels, extinguishers, detection and alarm systems built to Civil Defence requirements.",
    "الرشاشات وبكرات الخراطيم والطفايات وأنظمة الكشف والإنذار وفق متطلبات الدفاع المدني.",
  ),
  item(
    "ELV and low current",
    "أنظمة الجهد المنخفض",
    "Structured cabling, CCTV, access control, intercom, public address and TV distribution.",
    "الكابلات المنظمة وكاميرات المراقبة والتحكم في الدخول والاتصال الداخلي والنداء العام وتوزيع التلفزيون.",
  ),
  item(
    "BMS and controls",
    "أنظمة إدارة المباني والتحكم",
    "Lighting and plant controls, metering and monitoring for larger buildings.",
    "التحكم في الإضاءة والمعدات والقياس والمراقبة للمباني الكبيرة.",
  ),
  item(
    "Authority approvals",
    "موافقات الجهات المختصة",
    "Drawings and submissions for ADDC, Civil Defence and municipality approvals in Abu Dhabi, and DEWA or SEWA elsewhere, with NOCs.",
    "المخططات والطلبات لموافقات شركة أبوظبي للتوزيع والدفاع المدني والبلدية في أبوظبي، وهيئات الكهرباء والمياه في دبي أو الشارقة، مع شهادات عدم الممانعة.",
  ),
];
const mepSteps = [
  item(
    "Site visit and scope review",
    "زيارة الموقع ومراجعة النطاق",
    "We check the building or drawings and agree what is included.",
    "نفحص المبنى أو المخططات ونتفق على نطاق العمل.",
  ),
  item(
    "Design and BOQ",
    "التصميم وجدول الكميات",
    "Load calculations, drawings and a priced bill of quantities.",
    "حسابات الأحمال والمخططات وجدول الكميات المسعّر.",
  ),
  item(
    "Approvals",
    "الموافقات",
    "Submissions to the authorities for the emirate where the project sits.",
    "تقديم الطلبات للجهات المختصة في الإمارة التي يقع فيها المشروع.",
  ),
  item(
    "Installation with inspections",
    "التركيب مع التفتيش",
    "Works are inspected at first fix, second fix and before closing ceilings.",
    "يتم فحص الأعمال في مرحلتي التمديدات الأولى والثانية وقبل إغلاق الأسقف.",
  ),
  item(
    "Testing and commissioning",
    "الاختبار والتشغيل",
    "Insulation, earth, pressure and function tests, witnessed where required.",
    "اختبارات العزل والتأريض والضغط والوظائف، بحضور الجهات المعنية عند الحاجة.",
  ),
  item(
    "Handover",
    "التسليم",
    "As-built drawings, test records, O&M manuals and defects period support.",
    "مخططات التنفيذ وسجلات الاختبارات وأدلة التشغيل والصيانة والدعم خلال فترة معالجة العيوب.",
  ),
];

const realEstateFaqs = [
  f(
    "How do you help me find the right property?",
    "كيف تساعدونني في العثور على العقار المناسب؟",
    "We start by understanding your goals, budget and lifestyle, then shortlist properties that fit and guide you through every viewing and decision.",
    "نبدأ بفهم أهدافك وميزانيتك وأسلوب حياتك، ثم نختار العقارات المناسبة ونرشدك خلال كل معاينة وقرار.",
  ),
  f(
    "Do you assist with financing and paperwork?",
    "هل تساعدون في التمويل والإجراءات الورقية؟",
    "Yes. We coordinate with banks and regulated partners and handle the documentation so the transaction stays clear and compliant.",
    "نعم، ننسق مع البنوك والشركاء الخاضعين للرقابة ونتولى الوثائق لضمان وضوح المعاملة وامتثالها.",
  ),
  f(
    "Do you work with international buyers?",
    "هل تتعاملون مع مشترين دوليين؟",
    "Yes. We support buyers from around the world, including remote viewings, legal guidance and relocation support.",
    "نعم، ندعم المشترين من جميع أنحاء العالم، بما في ذلك المعاينات عن بعد والتوجيه القانوني ودعم الانتقال.",
  ),
  f(
    "What types of properties do you offer?",
    "ما أنواع العقارات التي تقدمونها؟",
    "We offer residential and commercial properties, including apartments, villas and off-plan developments.",
    "نقدم عقارات سكنية وتجارية تشمل الشقق والفلل والمشاريع على المخطط.",
  ),
  f(
    "Can I schedule a private viewing?",
    "هل يمكنني حجز معاينة خاصة؟",
    "Of course. Contact us and we will arrange a private viewing at a time that suits you.",
    "بالطبع، تواصل معنا وسنرتب معاينة خاصة في الوقت المناسب لك.",
  ),
  f(
    "What about post-purchase service?",
    "ماذا عن خدمات ما بعد الشراء؟",
    "Our support continues after closing, from property management and maintenance to resale and portfolio advice.",
    "يستمر دعمنا بعد إتمام الصفقة، من إدارة العقارات والصيانة إلى إعادة البيع واستشارات المحافظ.",
  ),
];

type Card = {
  slug: string;
  title: ILocalizedString;
  text: ILocalizedString;
  tags: ILocalizedString;
  path: string;
  homePath?: string;
  homeOrder?: number;
};
const cards: Card[] = [
  {
    slug: "mep",
    title: t("MEP", "الأعمال الميكانيكية والكهربائية والصحية"),
    text: t(
      "Electrical, plumbing, fire systems and low-current works from design to handover.",
      "الأعمال الكهربائية والصحية وأنظمة الحريق والتيار المنخفض من التصميم حتى التسليم.",
    ),
    tags: t(
      "Electrical · Plumbing · Fire fighting · ELV",
      "الكهرباء · السباكة · مكافحة الحريق · التيار المنخفض",
    ),
    path: "/img/services/mep.jpg",
  },
  {
    slug: "hvac",
    title: t("HVAC", "التدفئة والتهوية وتكييف الهواء"),
    text: t(
      "New cooling systems, replacements, annual maintenance contracts and repairs.",
      "أنظمة تبريد جديدة واستبدال وعقود صيانة سنوية وإصلاحات.",
    ),
    tags: t(
      "Split · VRF · Chilled water · Ventilation",
      "سبليت · تدفق وسيط التبريد المتغير · المياه المبردة · التهوية",
    ),
    path: "/img/services/hvac.jpg",
  },
  {
    slug: "real-estate",
    title: t("Real Estate", "العقارات"),
    text: t(
      "Leasing and selling properties, including projects from all our listed developers.",
      "تأجير وبيع العقارات بما في ذلك مشاريع جميع المطورين المدرجين لدينا.",
    ),
    tags: t(
      "Lease · Sale · Off-plan · Developers",
      "تأجير · بيع · على المخطط · مطورون",
    ),
    path: "/img/services/real-estate.jpg",
    homePath: "/img/services/1.jpg",
    homeOrder: 0,
  },
  {
    slug: "property-management",
    title: t("Property Management", "إدارة العقارات"),
    text: t(
      "Tenant sourcing, rent collection, maintenance coordination and owner reporting.",
      "استقطاب المستأجرين وتحصيل الإيجارات وتنسيق الصيانة وإعداد التقارير للمالكين.",
    ),
    tags: t(
      "Tenants · Rent · Maintenance · Reporting",
      "المستأجرون · الإيجار · الصيانة · التقارير",
    ),
    path: "/img/services/property management.jpg",
    homePath: "/img/services/property management.jpg",
    homeOrder: 2,
  },
  {
    slug: "general-maintenance",
    title: t("General Maintenance", "الصيانة العامة"),
    text: t(
      "Repairs, painting, carpentry, tiling and other small works, one-off or by contract.",
      "الإصلاحات والدهان والنجارة وتركيب البلاط والأعمال الصغيرة الأخرى لمرة واحدة أو بعقد.",
    ),
    tags: t(
      "Plumbing · Electrical · Painting · Carpentry",
      "السباكة · الكهرباء · الدهان · النجارة",
    ),
    path: "/img/services/general maintence.jpg",
    homePath: "/img/services/2.jpg",
    homeOrder: 1,
  },
];

export const DEFAULT_SERVICES: IService[] = cards.map((card, order) => {
  const isMep = card.slug === "mep";
  const badge = isMep ? mepBadge : card.title;
  return {
    slug: card.slug,
    title: card.title,
    text: card.text,
    tags: card.tags,
    cardImage: m(card.path),
    homeImage: m(card.homePath || card.path),
    showOnHome: card.homeOrder !== undefined,
    homeOrder: card.homeOrder ?? order,
    order,
    banner: {
      ...h(badge, card.title),
      description: isMep
        ? t(
            "Complete electrical, plumbing, fire and low-current works for villas, buildings and fit-outs, from design coordination through testing and handover.",
            "أعمال كهربائية وصحية وأنظمة حريق وتيار منخفض متكاملة للفلل والمباني والتشطيبات، من تنسيق التصميم حتى الاختبار والتسليم.",
          )
        : card.text,
    },
    coverage: {
      ...coverageHeading(badge),
      items: isMep ? mepCovers : [],
      image: m(card.path),
      imageAlt: isMep
        ? t(
            "Mechanical, electrical and plumbing services",
            "خدمات الأعمال الميكانيكية والكهربائية والصحية",
          )
        : card.title,
    },
    // The original Whathelps component repeats the MEP coverage list.
    whatHelps: { ...helpsHeading(badge), items: isMep ? mepCovers : [] },
    howItWorks: { ...processHeading, steps: isMep ? mepSteps : [] },
    // The original detail FAQ is about real estate, not MEP.
    faq: {
      ...faqHeading,
      items: card.slug === "real-estate" ? realEstateFaqs : [],
    },
    enquiry: {
      badge: isMep
        ? DEFAULT_SECTION.enquiryForm.badge
        : t(card.title.en + " inquiry", "استفسار " + card.title.ar),
      disciplines: isMep
        ? [
            t("Electrical", "الكهرباء"),
            t("Plumbing and drainage", "السباكة والصرف"),
            t("Fire fighting", "مكافحة الحريق"),
            t("Fire alarm", "إنذار الحريق"),
            t("ELV and low current", "التيار المنخفض"),
            t("BMS and controls", "إدارة المباني والتحكم"),
            t("Not sure", "غير متأكد"),
          ]
        : [],
      needs: isMep
        ? [
            t("Design and drawings", "التصميم والمخططات"),
            t("Supply and installation", "التوريد والتركيب"),
            t("Testing and commissioning", "الاختبار والتشغيل"),
            t(
              "Authority approvals and NOCs",
              "موافقات الجهات وشهادات عدم الممانعة",
            ),
            t("Maintenance after handover", "الصيانة بعد التسليم"),
          ]
        : [],
    },
    seo: {
      ...originalSeo,
      title: t(
        "AL THARWANEYA | " + card.title.en,
        "الثروانية | " + card.title.ar,
      ),
      description: card.text,
      openGraph: { title: card.title, description: card.text, type: "website" },
    },
  };
});

// Atomic singleton initialization. Deleting every service will NOT reseed the list.
export async function ensureServicesPage() {
  const existing = await ServicesPage.findById(SERVICES_ID);
  if (existing) return existing;
  sectionSchema.parse(DEFAULT_SECTION);
  DEFAULT_SERVICES.forEach((service) => serviceSchema.parse(service));
  try {
    return await ServicesPage.findOneAndUpdate(
      { _id: SERVICES_ID },
      {
        $setOnInsert: { section: DEFAULT_SECTION, services: DEFAULT_SERVICES },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      },
    ).orFail();
  } catch (error) {
    if ((error as { code?: number }).code === 11000)
      return ServicesPage.findById(SERVICES_ID).orFail();
    throw error;
  }
}
