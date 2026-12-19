import { Schema, model } from "mongoose";
import type {
  ILocalizedString,
  ITextItem,
  ICareersSection,
  ICareerRole,
  ICareersPage,
  ICareerApplication,
} from "./careers.interface";
import {
  roleSchema,
  sectionSchema,
  applicationStatuses,
} from "./careers.validation";

const t = (en: string, ar: string): ILocalizedString => ({ en, ar });
const item = (
  en: string,
  ar: string,
  textEn: string,
  textAr: string,
): ITextItem => ({ title: t(en, ar), description: t(textEn, textAr) });
const field = (
  en: string,
  ar: string,
  placeholderEn: string,
  placeholderAr: string,
) => ({ label: t(en, ar), placeholder: t(placeholderEn, placeholderAr) });

export const CAREERS_ID = "careers";
export const DEFAULT_SECTION: ICareersSection = {
  banner: {
    badge: t("Careers at AL THARWANEYA", "الوظائف في الثروانية"),
    title: t("Build the future of luxury", "ابنِ مستقبل"),
    highlightedTitle: t("real estate.", "العقارات الفاخرة."),
    description: t(
      "Join a team of advisors, marketers, and consultants shaping the most considered real estate experience in the UAE.",
      "انضم إلى فريق من المستشارين والمسوقين والخبراء الذين يسهمون في تطوير تجربة عقارية متميزة في الإمارات.",
    ),
    counters: [
      {
        value: t("18+ Years", "+18 عاماً"),
        label: t("Building together", "نبني معاً"),
      },
      { value: t("200+", "+200"), label: t("Team members", "أعضاء الفريق") },
      { value: t("4", "4"), label: t("Locations", "المواقع") },
      {
        value: t("4.8 / 5", "4.8 / 5"),
        label: t("Glassdoor rating", "تقييم غلاس دور"),
      },
    ],
  },
  hiring: {
    badge: t("Hiring Steps", "خطوات التوظيف"),
    title: t("Your path at", "مسيرتك في"),
    highlightedTitle: t("AL THARWANEYA.", "الثروانية."),
    steps: [
      item(
        "Apply",
        "التقديم",
        "Submit your details in under two minutes. We review every application personally.",
        "أرسل بياناتك في أقل من دقيقتين. نراجع كل طلب بشكل شخصي.",
      ),
      item(
        "Initial Screen",
        "الفرز الأولي",
        "A 30-minute call with our people team to learn about you and share more about the role.",
        "مكالمة مدتها 30 دقيقة مع فريق الموارد البشرية للتعرف عليك وتوضيح تفاصيل الوظيفة.",
      ),
      item(
        "Interviews",
        "المقابلات",
        "Two focused conversations: one with the hiring manager, one with a senior leader.",
        "مقابلتان مركزتان: الأولى مع مدير التوظيف والثانية مع أحد كبار المسؤولين.",
      ),
      item(
        "Offer",
        "العرض",
        "A clear, competitive offer with no hidden clauses. We move fast once we've decided.",
        "عرض واضح وتنافسي دون بنود مخفية. نتحرك بسرعة بعد اتخاذ القرار.",
      ),
      item(
        "Onboard",
        "الانضمام",
        "A structured first 90 days designed to set you up for long-term success at AL THARWANEYA.",
        "برنامج منظم لأول 90 يوماً لمساعدتك على النجاح على المدى الطويل في الثروانية.",
      ),
    ],
  },
  listing: {
    badge: t("AL THARWANEYA", "الثروانية"),
    title: t("Open roles", "الوظائف المتاحة"),
  },
  details: {
    responsibilitiesTitle: t("Responsibilities", "المسؤوليات"),
    requirementsTitle: t("Requirements", "المتطلبات"),
    applyTitle: t("Apply for this role", "تقدّم لهذه الوظيفة"),
    applyDescription: t(
      "Share your details and we'll be in touch.",
      "شارك بياناتك وسنتواصل معك.",
    ),
    submitLabel: t("Submit application", "إرسال الطلب"),
    fields: {
      name: field("Full name", "الاسم الكامل", "Your full name", "اسمك الكامل"),
      email: field(
        "Email address",
        "البريد الإلكتروني",
        "you@example.com",
        "you@example.com",
      ),
      phone: field(
        "Phone number",
        "رقم الهاتف",
        "+971 50 000 0000",
        "+971 50 000 0000",
      ),
      linkedin: field(
        "LinkedIn profile (optional)",
        "حساب لينكدإن (اختياري)",
        "https://linkedin.com/in/your-profile",
        "https://linkedin.com/in/your-profile",
      ),
      note: field(
        "Cover note (optional)",
        "نبذة تعريفية (اختياري)",
        "Tell us what excites you about this role.",
        "أخبرنا بما يحمسك لهذه الوظيفة.",
      ),
    },
  },
};
const role = (
  slug: string,
  department: ILocalizedString,
  title: ILocalizedString,
  description: ILocalizedString,
  order: number,
): ICareerRole => ({
  id: slug,
  slug,
  department,
  title,
  description,
  location: t("Abu Dhabi", "أبوظبي"),
  type: t("Full Time", "دوام كامل"),
  summary: description,
  responsibilities: [],
  requirements: [],
  status: "open",
  order,
});

// Original frontend role cards. Only the social media role has real detail text in the source.
export const DEFAULT_ROLES: ICareerRole[] = [
  {
    ...role(
      "social-media-content-specialist",
      t("Marketing", "التسويق"),
      t(
        "S. Media/Content Specialist",
        "أخصائي وسائل التواصل الاجتماعي والمحتوى",
      ),
      t(
        "Social Media/Content Specialist",
        "أخصائي وسائل التواصل الاجتماعي والمحتوى",
      ),
      0,
    ),
    responsibilities: [
      item(
        "Content Planning",
        "تخطيط المحتوى",
        "Own and maintain the content calendar across all companies, aligned to campaigns, launches and key dates.",
        "إدارة تقويم المحتوى لجميع الشركات بما يتوافق مع الحملات والإطلاقات والمواعيد المهمة.",
      ),
      item(
        "Copywriting",
        "كتابة المحتوى",
        "Write captions and short-form copy for Instagram, LinkedIn, Facebook and TikTok, adapting tone per brand.",
        "كتابة النصوص القصيرة لمنصات إنستغرام ولينكدإن وفيسبوك وتيك توك بما يناسب هوية كل علامة.",
      ),
      item(
        "Scheduling",
        "الجدولة",
        "Schedule and publish approved content via Hootsuite or Buffer, keeping queues clean and consistent.",
        "جدولة ونشر المحتوى المعتمد باستخدام هوت سويت أو بافر مع الحفاظ على انتظام قوائم النشر.",
      ),
      item(
        "Community Management",
        "إدارة المجتمع",
        "Monitor channels daily, respond to comments and DMs, and escalate anything needing sales or management input.",
        "متابعة القنوات يومياً والرد على التعليقات والرسائل وتحويل ما يتطلب تدخل المبيعات أو الإدارة.",
      ),
      item(
        "Optimisation",
        "التحسين",
        "Optimise profiles, hashtags and posting strategies using platform data.",
        "تحسين الحسابات والوسوم واستراتيجيات النشر باستخدام بيانات المنصات.",
      ),
      item(
        "Reporting",
        "التقارير",
        "Deliver weekly and monthly performance reports with clear recommendations.",
        "إعداد تقارير أداء أسبوعية وشهرية مع توصيات واضحة.",
      ),
      item(
        "Approvals",
        "الموافقات",
        "Coordinate content sign-off before scheduling and follow briefing processes.",
        "تنسيق اعتماد المحتوى قبل الجدولة واتباع إجراءات إعداد الملخصات.",
      ),
    ],
    requirements: [
      t(
        "3-5 years of social media experience, ideally in real estate or a related sector",
        "خبرة من 3 إلى 5 سنوات في وسائل التواصل الاجتماعي، ويفضل في العقارات أو قطاع ذي صلة.",
      ),
      t(
        "Hands-on with social media management tools",
        "خبرة عملية بأدوات إدارة وسائل التواصل الاجتماعي.",
      ),
      t(
        "Strong copywriter, consistent across multiple brands and platforms",
        "مهارات قوية في كتابة المحتوى عبر مختلف العلامات والمنصات.",
      ),
      t(
        "Data-literate: reads analytics and turns them into actions",
        "القدرة على قراءة التحليلات وتحويلها إلى إجراءات.",
      ),
      t(
        "UAE market familiarity is a strong advantage",
        "معرفة سوق الإمارات ميزة مهمة.",
      ),
      t("English proficient", "إجادة اللغة الإنجليزية."),
    ],
  },
  role(
    "property-consultant",
    t("Customer Experience", "تجربة العملاء"),
    t("Property Consultant", "مستشار عقاري"),
    t("Property Consultant", "مستشار عقاري"),
    1,
  ),
  role(
    "legal-compliance-advisor",
    t("Operations", "العمليات"),
    t("Legal & Compliance Advisor", "مستشار قانوني وامتثال"),
    t("Legal & Compliance Advisor", "مستشار قانوني وامتثال"),
    2,
  ),
  role(
    "senior-videographer",
    t("Marketing", "التسويق"),
    t("Senior Videographer", "مصور فيديو أول"),
    t("Senior Videographer", "مصور فيديو أول"),
    3,
  ),
];

const pageSchema = new Schema<ICareersPage>(
  {
    _id: { type: String, default: CAREERS_ID },
    section: {
      type: Schema.Types.Mixed,
      required: true,
      validate: (value: unknown) => sectionSchema.safeParse(value).success,
    },
    roles: {
      type: Schema.Types.Mixed,
      default: [],
      validate: (value: unknown) =>
        Array.isArray(value) &&
        value.every((r) => roleSchema.safeParse(r).success) &&
        new Set(value.map((r) => r.id)).size === value.length &&
        new Set(value.map((r) => r.slug)).size === value.length,
    },
  },
  { collection: "atp_careers", timestamps: true, optimisticConcurrency: true },
);

export const CareersPage = model<ICareersPage>("ATPCareersPage", pageSchema);

// Seed only once, including after admin deletes all jobs. Never overwrite updates.
export async function ensureCareersPage() {
  const existing = await CareersPage.findById(CAREERS_ID);
  if (existing) return existing;
  const page = await CareersPage.findOneAndUpdate(
    { _id: CAREERS_ID },
    { $setOnInsert: { section: DEFAULT_SECTION, roles: DEFAULT_ROLES } },
    { upsert: true, returnDocument: "after", runValidators: true },
  );
  if (!page) throw new Error("Unable to initialize careers");
  return page;
}

const localizedSchema = new Schema<ILocalizedString>(
  {
    en: { type: String, required: true },
    ar: { type: String, required: true },
  },
  { _id: false },
);

const applicationModelSchema = new Schema<ICareerApplication>(
  {
    roleId: { type: String, required: true },
    roleSlug: { type: String, required: true },
    roleTitle: { type: localizedSchema, required: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    linkedin: { type: String, default: "", maxlength: 500 },
    note: { type: String, default: "", maxlength: 5000 },
    language: { type: String, enum: ["en", "ar"], default: "en" },
    status: { type: String, enum: [...applicationStatuses], default: "new" },
    adminNotes: { type: String, default: "", maxlength: 5000 },
  },
  { collection: "atp_career_applications", timestamps: true },
);
applicationModelSchema.index({ createdAt: -1 });
applicationModelSchema.index({ status: 1, createdAt: -1 });
applicationModelSchema.index({ roleId: 1, createdAt: -1 });

export const CareerApplication = model<ICareerApplication>(
  "ATPCareerApplication",
  applicationModelSchema,
);
