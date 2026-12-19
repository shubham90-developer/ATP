import { Schema, model } from "mongoose";
import type {
  IDevelopersPage,
  IDevelopersSection,
  IDeveloper,
  ILocalizedString,
  ILocalizedMedia,
} from "./developers.interface";
import { developerSchema, sectionSchema } from "./developers.validation";

export const DEVELOPERS_ID = "developers";

const pageSchema = new Schema<IDevelopersPage>(
  {
    _id: { type: String, default: DEVELOPERS_ID },
    section: {
      type: Schema.Types.Mixed,
      required: true,
      validate: (value: unknown) => sectionSchema.safeParse(value).success,
    },
    // Single Mixed field containing a Zod-validated array; avoids [Mixed] typing errors.
    developers: {
      type: Schema.Types.Mixed,
      default: [],
      validate: (value: unknown) =>
        Array.isArray(value) &&
        value.every((item) => developerSchema.safeParse(item).success) &&
        new Set(value.map((item) => item.id)).size === value.length,
    },
  },
  {
    collection: "atp_developers",
    timestamps: true,
    optimisticConcurrency: true,
  },
);

export const DevelopersPage = model<IDevelopersPage>(
  "ATPDevelopersPage",
  pageSchema,
);

const t = (en: string, ar: string): ILocalizedString => ({ en, ar });
const logo = (url: string): ILocalizedMedia => ({
  en: { url, publicId: "" },
  ar: { url, publicId: "" },
});

export const DEFAULT_DEVELOPERS_SECTION: IDevelopersSection = {
  badge: t("Our Partner Network", "شبكة شركائنا"),
  title: t("The developers we", "المطورون الذين"),
  highlightedTitle: t("work with.", "نعمل معهم."),
  description: t(
    "AL Tharwaneya Property & General Maintenance is an Abu Dhabi-based real estate and property services company offering property buying, selling, management, and general maintenance solutions. The company focuses on reliable service, customer satisfaction, and professional property care.",
    "الثروانية للعقارات والصيانة العامة هي شركة عقارية وخدمات عقارية مقرها أبوظبي، تقدم حلول شراء العقارات وبيعها وإدارتها وصيانتها العامة. تركز الشركة على الخدمة الموثوقة ورضا العملاء والعناية الاحترافية بالعقارات.",
  ),
  searchPlaceholder: t("Search...", "بحث..."),
  emptyMessage: t("No developers found.", "لم يتم العثور على مطورين."),
  // Preserve original frontend metadata; admin can edit both languages.
  seo: {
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
        "الجدران الصوتية القابلة للطي والانزلاق",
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
        "اكتشف الحلول الداخلية المبتكرة والجدران المتحركة وأنظمة القواطع القابلة للنقل من الثروانية.",
      ),
      type: "website",
    },
  },
};

export const DEFAULT_DEVELOPERS: IDeveloper[] = [
  {
    id: "danube-properties",
    name: t("Danube Properties", "دانوب العقارية"),
    city: t("Abu Dhabi", "أبوظبي"),
    logo: logo("/img/developers/1.webp"),
    order: 0,
  },
  {
    id: "advanced-properties",
    name: t("ADVANCED PROPERTIES", "أدفانسد العقارية"),
    city: t("Abu Dhabi", "أبوظبي"),
    logo: logo("/img/developers/2.webp"),
    order: 1,
  },
  {
    id: "bloom",
    name: t("BLOOM", "بلوم"),
    city: t("Abu Dhabi", "أبوظبي"),
    logo: logo("/img/developers/3.webp"),
    order: 2,
  },
  {
    id: "aldar",
    name: t("Aldar", "الدار"),
    city: t("Abu Dhabi", "أبوظبي"),
    logo: logo("/img/developers/4.webp"),
    order: 3,
  },
];

// First call creates defaults only if the singleton document is missing.
// An empty developers array is intentional and must not be seeded again.
export async function ensureDevelopersPage() {
  const existing = await DevelopersPage.findById(DEVELOPERS_ID);
  if (existing) return existing;

  const section = sectionSchema.parse(DEFAULT_DEVELOPERS_SECTION);
  const developers = DEFAULT_DEVELOPERS.map((d) => developerSchema.parse(d));

  try {
    return await DevelopersPage.findOneAndUpdate(
      { _id: DEVELOPERS_ID },
      { $setOnInsert: { section, developers } },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).orFail();
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return DevelopersPage.findById(DEVELOPERS_ID).orFail();
    }
    throw error;
  }
}
