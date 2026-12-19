import { z } from "zod";

const text = z.string().trim().min(1).max(15000);
const localized = z.object({ en: text, ar: text }).strict();
const media = z
  .object({
    url: z
      .string()
      .trim()
      .max(2048)
      .refine(
        (url) =>
          url === "" ||
          /^\/(?!\/)/.test(url) ||
          /^https:\/\/[^\s]+$/i.test(url),
        "Use a frontend image path or an HTTPS URL",
      ),
    publicId: z.string().max(500),
  })
  .strict();
const localizedMedia = z.object({ en: media, ar: media }).strict();

export const developerIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9-]+$/);

const developerFields = {
  name: localized,
  city: localized,
  logo: localizedMedia,
  order: z.number().int().nonnegative(),
};

export const developerSchema = z
  .object({ id: developerIdSchema, ...developerFields })
  .strict();

// Logos can be uploaded separately after the developer is created.
export const createDeveloperSchema = z
  .object({
    ...developerFields,
    logo: localizedMedia.default({
      en: { url: "", publicId: "" },
      ar: { url: "", publicId: "" },
    }),
    order: developerFields.order.default(0),
  })
  .strict();

export const updateDeveloperSchema = z
  .object(developerFields)
  .partial()
  .strict()
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one field",
  );

const seo = z
  .object({
    title: localized,
    description: localized,
    keywords: z
      .object({
        en: z.array(text).max(100),
        ar: z.array(text).max(100),
      })
      .strict(),
    openGraph: z
      .object({
        title: localized,
        description: localized,
        type: z.literal("website"),
      })
      .strict(),
  })
  .strict();

export const sectionSchema = z
  .object({
    badge: localized,
    title: localized,
    highlightedTitle: localized,
    description: localized,
    searchPlaceholder: localized,
    emptyMessage: localized,
    seo,
  })
  .strict();

export const updateSectionSchema = sectionSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one field",
  );

export const uploadLogoSchema = z
  .object({
    language: z.enum(["en", "ar"]),
  })
  .strict();
