import { z } from "zod";

const text = z.string().trim().min(1).max(10000);
const localized = z.object({ en: text, ar: text }).strict();
const paragraphs = z
  .object({
    en: z.array(text).min(1).max(100),
    ar: z.array(text).min(1).max(100),
  })
  .strict();

const imageUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (value === "") return true;
    if (/^\/(?![\/\\])/.test(value) && !/[\\\s]/.test(value)) return true;
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Use a local frontend path or HTTPS image URL");

const media = z
  .object({
    url: imageUrl,
    publicId: z.string().trim().max(500).default(""),
  })
  .strict();

const localizedMedia = z.object({ en: media, ar: media }).strict();

const articleFields = z
  .object({
    slug: z
      .string()
      .trim()
      .min(1)
      .max(150)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug"),
    title: localized,
    category: localized,
    author: localized,
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine((value) => {
        const date = new Date(value + "T00:00:00Z");
        return (
          Number.isFinite(date.getTime()) &&
          date.toISOString().slice(0, 10) === value
        );
      }, "Invalid date"),
    readTime: localized,
    description: localized,
    subtitle: localized,
    content: paragraphs,
    image: localizedMedia,
    featured: z.boolean().default(false),
    showOnHome: z.boolean().default(true),
    status: z.enum(["draft", "published"]).default("draft"),
    order: z.number().int().min(0).max(100000).default(0),
  })
  .strict();

export const createBlogSchema = articleFields.superRefine((data, ctx) => {
  if (data.status === "published" && !data.image.en.url && !data.image.ar.url) {
    ctx.addIssue({
      code: "custom",
      path: ["image"],
      message: "A published article must have a cover image",
    });
  }
});

// No defaults on PATCH: fields not supplied remain unchanged.
export const updateBlogSchema = z
  .object({
    slug: articleFields.shape.slug.optional(),
    title: localized.optional(),
    category: localized.optional(),
    author: localized.optional(),
    date: articleFields.shape.date.optional(),
    readTime: localized.optional(),
    description: localized.optional(),
    subtitle: localized.optional(),
    content: paragraphs.optional(),
    image: localizedMedia.optional(),
    featured: z.boolean().optional(),
    showOnHome: z.boolean().optional(),
    status: z.enum(["draft", "published"]).optional(),
    order: z.number().int().min(0).max(100000).optional(),
  })
  .strict()
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one field",
  );

const heading = z
  .object({
    badge: localized,
    title: localized,
    highlightedTitle: localized,
    description: localized,
  })
  .strict();

export const blogSectionSchema = z
  .object({
    home: heading.extend({ buttonLabel: localized }).strict(),
    listing: heading.extend({ readMoreLabel: localized }).strict(),
    labels: z
      .object({
        home: localized,
        insights: localized,
        by: localized,
      })
      .strict(),
    seo: z
      .object({
        title: localized,
        description: localized,
        keywords: paragraphs,
        openGraph: z
          .object({ title: localized, description: localized })
          .strict(),
      })
      .strict(),
  })
  .strict();

export const updateBlogSectionSchema = blogSectionSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one section",
  );
