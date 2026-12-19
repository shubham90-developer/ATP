import { z } from "zod";

const localized = z.object({
  en: z.string().trim().max(4000),
  ar: z.string().trim().max(4000),
});

const requiredLocalized = z.object({
  en: z.string().trim().min(1).max(1000),
  ar: z.string().trim().min(1).max(1000),
});

const validWebUrl = (value: string): boolean => {
  if (/[\\\u0000-\u0020\u007f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

const optionalUrl = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (value) => value === "" || validWebUrl(value),
    "Enter a valid HTTP or HTTPS URL, or leave it empty",
  );

const href = z
  .string()
  .trim()
  .min(1)
  .max(2000)
  .refine(
    (value) =>
      !/[\\\u0000-\u0020\u007f]/.test(value) &&
      ((value.startsWith("/") && !value.startsWith("//")) ||
        validWebUrl(value)),
    "Enter an internal path or an HTTP/HTTPS URL",
  );

const footerLink = z.object({
  label: requiredLocalized,
  href,
});

const footerColumn = z.object({
  title: requiredLocalized,
  links: z.array(footerLink).max(30),
});

const phone = z
  .string()
  .trim()
  .max(30)
  .refine(
    (value) =>
      value === "" ||
      (/^\+?[\d ()-]+$/.test(value) &&
        value.replace(/\D/g, "").length >= 7 &&
        value.replace(/\D/g, "").length <= 15),
    "Enter a valid phone number",
  );

const socials = z
  .object({
    facebook: optionalUrl,
    instagram: optionalUrl,
    tiktok: optionalUrl,
    threads: optionalUrl,
    youtube: optionalUrl,
    linkedin: optionalUrl,
    x: optionalUrl,
  })
  .partial();

const portal = z
  .object({
    label: z.string().trim().min(1).max(100),
    href: optionalUrl,
  })
  .partial();

// Partial updates and existing full admin payloads are both supported.
// Unknown fields (_id, singleton, publicId, raw logo data, etc.) are ignored.
// Media changes are only accepted through the multipart file fields.
export const updateSiteSettingsSchema = z
  .object({
    companyName: localized,
    tagline: localized,
    address: localized,
    officeHours: localized,
    footerDescription: localized,
    copyright: localized,
    footerQuickLinksTitle: localized,
    footerServicesTitle: localized,
    footerContactTitle: localized,
    headerFollowTitle: localized,
    whatsappCta: localized,

    footerColumns: z.array(footerColumn).max(10),
    footerAddressHref: href,
    footerLegalLinks: z.array(footerLink).max(20),

    phone,
    alternatePhone: phone,
    email: z.union([z.literal(""), z.email().max(254)]),
    whatsapp: phone,
    googleMapsUrl: optionalUrl,
    mapEmbedUrl: optionalUrl,
    socials,
    propertyPortals: z
      .object({
        bayut: portal,
        dubizzle: portal,
      })
      .partial(),
  })
  .partial();

export type UpdateSiteSettingsInput = z.infer<typeof updateSiteSettingsSchema>;
