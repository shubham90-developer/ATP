import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type Language = "en" | "ar";

export type Localized = { en: string; ar: string };
export type Media = { url: string; publicId: string };

export interface FooterLink {
  label: Localized;
  href: string;
}

export interface FooterColumn {
  title: Localized;
  links: FooterLink[];
}

export interface PropertyPortal {
  label: string;
  href: string;
  logo: Media;
}

export interface SiteSettings {
  singleton: string;
  companyName: Localized;
  tagline: Localized;
  address: Localized;
  officeHours: Localized;
  footerDescription: Localized;
  copyright: Localized;

  // Kept for compatibility with the existing admin settings API.
  footerQuickLinksTitle: Localized;
  footerServicesTitle: Localized;
  footerContactTitle: Localized;
  headerFollowTitle: Localized;
  whatsappCta: Localized;

  // The first three footer columns, office address link and legal links.
  footerColumns: FooterColumn[];
  footerAddressHref: string;
  footerLegalLinks: FooterLink[];

  phone: string;
  alternatePhone: string;
  email: string;
  whatsapp: string;
  googleMapsUrl: string;
  mapEmbedUrl: string;

  socials: {
    facebook: string;
    instagram: string;
    tiktok: string;
    threads: string;
    youtube: string;
    linkedin: string;
    x: string;
  };

  propertyPortals: {
    bayut: PropertyPortal;
    dubizzle: PropertyPortal;
  };

  // Separate images for the navbar, footer and favicon.
  logo: Media;
  footerLogo: Media;
  favicon: Media;
}

export const SITE_SETTINGS_ID = "site-settings";
const t = (en: string, ar: string): Localized => ({ en, ar });
const link = (en: string, ar: string, href: string): FooterLink => ({
  label: t(en, ar),
  href,
});
const image = (url = ""): Media => ({ url, publicId: "" });

// Used only while the settings API is loading or unavailable.
// Blank social/portal URLs remain disabled until the admin supplies them.
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  singleton: SITE_SETTINGS_ID,
  companyName: t("Al Tharwaneya", "الثروانية"),
  tagline: t("Property & General Maintenance", "العقارات والصيانة العامة"),
  address: t(
    "F8CW+4M8 - Khalidiyah St - Al Khalidiyah - W9 - Abu Dhabi - United Arab Emirates",
    "F8CW+4M8، شارع الخالدية، الخالدية، W9، أبوظبي، الإمارات العربية المتحدة",
  ),
  officeHours: t(
    "Monday - Saturday : 9:00 Am - 9:00Pm",
    "الاثنين - السبت: 9 صباحاً - 9 مساءً",
  ),
  footerDescription: t(
    "AL THARWANEYA offers expert services in General Maintenance and Real Estate.",
    "تقدم الثروانية خدمات متخصصة في الصيانة العامة والعقارات.",
  ),
  copyright: t(
    "© 2026 Al Tharwaneya. All rights reserved.",
    "© 2026 الثروانية. جميع الحقوق محفوظة.",
  ),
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

interface SettingsResponse {
  success: boolean;
  data: SiteSettings;
  message?: string;
}

const baseUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");

// New footer fields have defaults if an older record is missing them. Do not
// replace intentional empty strings/arrays with static content.
export function resolveSiteSettings(data?: SiteSettings): SiteSettings {
  const defaults = DEFAULT_SITE_SETTINGS;
  if (!data) return defaults;
  return {
    ...defaults,
    ...data,
    footerColumns: Array.isArray(data.footerColumns)
      ? data.footerColumns
      : defaults.footerColumns,
    footerLegalLinks: Array.isArray(data.footerLegalLinks)
      ? data.footerLegalLinks
      : defaults.footerLegalLinks,
    socials: { ...defaults.socials, ...data.socials },
    propertyPortals: {
      bayut: {
        ...defaults.propertyPortals.bayut,
        ...data.propertyPortals?.bayut,
      },
      dubizzle: {
        ...defaults.propertyPortals.dubizzle,
        ...data.propertyPortals?.dubizzle,
      },
    },
  };
}

export const siteSettingsApi = createApi({
  reducerPath: "siteSettingsApi",
  baseQuery: fetchBaseQuery({ baseUrl }),
  tagTypes: ["SiteSettings"],
  endpoints: (builder) => ({
    getSiteSettings: builder.query<SiteSettings, void>({
      query: () => "/settings",
      transformResponse: (response: SettingsResponse) =>
        resolveSiteSettings(response.data),
      providesTags: ["SiteSettings"],
    }),
  }),
});

export const { useGetSiteSettingsQuery } = siteSettingsApi;

export const siteSettingsQueryOptions = {
  refetchOnMountOrArgChange: 30,
  refetchOnFocus: true,
  refetchOnReconnect: true,
};

export const settingsText = (
  value: Localized | undefined,
  language: Language,
) => value?.[language] || value?.en || "";

export function safeExternalUrl(value: string | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw || /[\\\u0000-\u0020\u007f]/.test(raw)) return undefined;
  try {
    const parsed = new URL(raw);
    if (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      !parsed.username &&
      !parsed.password
    ) {
      return parsed.href;
    }
  } catch {}
  return undefined;
}

export function safeSiteHref(value: string | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw || /[\\\u0000-\u0020\u007f]/.test(raw)) return undefined;
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return safeExternalUrl(raw);
}

export function settingsLogo(
  settings: SiteSettings,
  language: Language,
): string {
  // The admin label is "Arabic logo", but its existing backend field is
  // still footerLogo. Both website placements follow the selected language.
  const englishLogo = safeSiteHref(settings.logo?.url);
  const arabicLogo = safeSiteHref(settings.footerLogo?.url);
  return (
    (language === "ar"
      ? arabicLogo || englishLogo
      : englishLogo || arabicLogo) || DEFAULT_SITE_SETTINGS.logo.url
  );
}

export function settingsPhoneHref(value: string): string | undefined {
  const raw = value.trim();
  const digits = raw.replace(/\D/g, "");
  if (!/^\+?[\d ()-]+$/.test(raw) || !/^\d{7,15}$/.test(digits))
    return undefined;
  return "tel:" + (raw.startsWith("+") ? "+" : "") + digits;
}
