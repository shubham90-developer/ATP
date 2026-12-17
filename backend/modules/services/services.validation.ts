import { z } from "zod";

const text = z.string().trim().max(15000);
const localized = z.object({ en: text, ar: text }).strict();
const requiredLocalized = z
  .object({ en: text.min(1), ar: text.min(1) })
  .strict();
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
        "Use an original frontend path or HTTPS URL",
      ),
    publicId: z.string().max(500),
  })
  .strict();
const image = z.object({ en: media, ar: media }).strict();
const heading = {
  badge: localized,
  title: localized,
  highlightedTitle: localized,
};
const item = z.object({ title: requiredLocalized, text: localized }).strict();
const faqItem = z
  .object({ question: requiredLocalized, answer: localized })
  .strict();
const items = z.array(item).max(100);
const options = z.array(requiredLocalized).max(100);
const seo = z
  .object({
    title: localized,
    description: localized,
    keywords: z
      .object({ en: z.array(text).max(100), ar: z.array(text).max(100) })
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

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .refine((slug) => !["section", "image"].includes(slug), "Reserved slug");
export const serviceSchema = z
  .object({
    slug: slugSchema,
    title: requiredLocalized,
    text: localized,
    tags: localized,
    cardImage: image,
    homeImage: image,
    showOnHome: z.boolean(),
    homeOrder: z.number().int().nonnegative(),
    order: z.number().int().nonnegative(),
    banner: z.object({ ...heading, description: localized }).strict(),
    coverage: z
      .object({ ...heading, items, image, imageAlt: localized })
      .strict(),
    whatHelps: z.object({ ...heading, items }).strict(),
    howItWorks: z.object({ ...heading, steps: items }).strict(),
    faq: z.object({ ...heading, items: z.array(faqItem).max(100) }).strict(),
    enquiry: z
      .object({ badge: localized, disciplines: options, needs: options })
      .strict(),
    seo,
  })
  .strict();

// PATCH accepts complete top-level sections; omitted sections are preserved.
export const updateServiceSchema = serviceSchema
  .omit({ slug: true })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Provide at least one field");
export const sectionSchema = z
  .object({
    watermark: image,
    menu: z
      .object({
        heading: localized,
        viewAll: localized,
        label: localized,
        title: localized,
        cta: localized,
        image,
      })
      .strict(),
    banner: z.object({ ...heading, description: localized }).strict(),
    listing: z
      .object({
        ...heading,
        description: localized,
        exploreLabel: localized,
        viewAllLabel: localized,
      })
      .strict(),
    howWeWork: z.object({ ...heading, steps: items }).strict(),
    areas: z.object({ ...heading, locations: options }).strict(),
    enquiryForm: z
      .object({
        ...heading,
        description: localized,
        quoteTitle: localized,
        quoteSubtitle: localized,
        projectTypes: options,
        projectStages: options,
        drawings: options,
        contactMethods: options,
        clientImages: z.array(image).max(20),
        trustedTitle: localized,
        trustedText: localized,
        labels: z.record(z.string(), localized),
      })
      .strict(),
    seo,
  })
  .strict();
export const updateSectionSchema = sectionSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Provide at least one field");
export const uploadImageSchema = z
  .object({
    target: z.enum([
      "watermark",
      "menuImage",
      "clientImage",
      "cardImage",
      "homeImage",
      "coverageImage",
    ]),
    language: z.enum(["en", "ar"]),
    slug: slugSchema.optional(),
    index: z.string().regex(/^\d+$/).transform(Number).optional(),
  })
  .strict();
