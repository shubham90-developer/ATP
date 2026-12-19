import { Schema, model } from "mongoose";
import type {
  ILocationContent,
  ILocationPage,
  ILocalizedMedia,
  ILocalizedString,
} from "./location.interface";
import { locationContentSchema } from "./location.validation";

export const LOCATION_ID = "location";

const pageSchema = new Schema<ILocationPage>(
  {
    _id: { type: String, default: LOCATION_ID },
    section: {
      type: Schema.Types.Mixed,
      required: true,
      validate: (value: unknown) =>
        locationContentSchema.safeParse(value).success,
    },
  },
  { collection: "atp_location", timestamps: true, optimisticConcurrency: true },
);

export const LocationPage = model<ILocationPage>("ATPLocationPage", pageSchema);

const t = (en: string, ar: string): ILocalizedString => ({ en, ar });
const m = (url: string): ILocalizedMedia => ({
  en: { url, publicId: "" },
  ar: { url, publicId: "" },
});

// Original content and media paths from frontend/app/location.
export const DEFAULT_LOCATION: ILocationContent = {
  banner: {
    title: t("We Take Care of", "نحن نعتني"),
    highlightedTitle: t("your estate", "بعقارك"),
    description: t(
      "The capital of the UAE, Abu Dhabi is a city with heart. A place that has drawn people from all over the world with its natural beauty, vibrant cultural scene, inspiring heritage and dynamic business landscape. A place that people love to call home.",
      "أبوظبي، عاصمة دولة الإمارات العربية المتحدة، مدينة تنبض بالحياة. استقطبت الناس من جميع أنحاء العالم بجمالها الطبيعي ومشهدها الثقافي النابض بالحيوية وتراثها الملهم وبيئة أعمالها الديناميكية. إنها مكان يحب الناس أن يسمّوه وطنهم.",
    ),
    video: m("/img/home-banner/1.mp4"),
    poster: m("/img/banner/1.jpg"),
  },
  controls: {
    playVideo: t("Play video", "تشغيل الفيديو"),
    pauseVideo: t("Pause video", "إيقاف الفيديو مؤقتاً"),
    soundOn: t("Turn sound on", "تشغيل الصوت"),
    soundOff: t("Turn sound off", "إيقاف الصوت"),
  },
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
        "الجدران المتحركة في الإمارات",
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

// A single Location document, created only when missing.
// No shared About Us, Services, FAQ or enquiry data is copied here.
export async function ensureLocationPage() {
  const existing = await LocationPage.findById(LOCATION_ID);
  if (existing) return existing;

  const section = locationContentSchema.parse(DEFAULT_LOCATION);

  try {
    return await LocationPage.findOneAndUpdate(
      { _id: LOCATION_ID },
      { $setOnInsert: { section } },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).orFail();
  } catch (error) {
    if ((error as { code?: number })?.code === 11000) {
      return LocationPage.findById(LOCATION_ID).orFail();
    }
    throw error;
  }
}
