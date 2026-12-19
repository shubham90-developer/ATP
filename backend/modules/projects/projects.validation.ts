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
        (value) =>
          value === "" ||
          /^\/(?!\/)/.test(value) ||
          /^https:\/\/[^\s]+$/i.test(value),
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
const stat = z
  .object({ label: requiredLocalized, value: requiredLocalized })
  .strict();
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
export const projectIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9-]+$/);
export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/)
  .refine(
    (value) => !["section", "image", "media", "admin"].includes(value),
    "Reserved slug",
  );
const unit = z
  .object({
    code: z.string().trim().min(1).max(150),
    community: requiredLocalized,
    property: requiredLocalized,
    status: requiredLocalized,
    type: requiredLocalized,
    bedroom: requiredLocalized,
    view: requiredLocalized,
  })
  .strict();
const unitItems = z
  .array(unit)
  .max(500)
  .refine(
    (rows) =>
      new Set(rows.map((row) => row.code.toLowerCase())).size === rows.length,
    "Duplicate unit codes",
  );
export const projectSchema = z
  .object({
    id: projectIdSchema,
    slug: slugSchema,
    title: requiredLocalized,
    description: localized,
    destination: requiredLocalized,
    image,
    video: image,
    order: z.number().int().nonnegative(),
    showInMenu: z.boolean(),
    banner: z
      .object({
        ...heading,
        description: localized,
        video: image,
        poster: image,
        badges: z
          .array(
            z
              .object({
                label: requiredLocalized,
                color: z.enum([
                  "blue",
                  "green",
                  "yellow",
                  "purple",
                  "red",
                  "gray",
                ]),
              })
              .strict(),
          )
          .max(20),
      })
      .strict(),
    details: z
      .object({
        ...heading,
        paragraphs: z.array(localized).max(30),
        image,
        imageAlt: localized,
      })
      .strict(),
    amenities: z
      .object({
        ...heading,
        enabled: z.boolean(),
        items: z
          .array(z.object({ title: requiredLocalized, image }).strict())
          .max(100),
      })
      .strict(),
    unitSummary: z
      .object({
        ...heading,
        enabled: z.boolean(),
        counters: z.array(stat).max(100),
      })
      .strict(),
    availableUnits: z
      .object({ ...heading, enabled: z.boolean(), items: unitItems })
      .strict(),
    testimonials: z
      .object({
        ...heading,
        enabled: z.boolean(),
        items: z
          .array(
            z
              .object({
                name: requiredLocalized,
                role: localized,
                text: requiredLocalized,
                rating: z.number().int().min(1).max(5),
                image,
              })
              .strict(),
          )
          .max(100),
      })
      .strict(),
    seo,
  })
  .strict();

export const createProjectSchema = projectSchema.omit({ id: true });
export const updateProjectSchema = projectSchema
  .omit({ id: true, slug: true })
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one field",
  );

export const sectionSchema = z
  .object({
    watermark: image,
    banner: z.object({ ...heading, description: localized }).strict(),
    listing: z
      .object({
        filterLabel: localized,
        allLabel: localized,
        exploreLabel: localized,
        emptyMessage: localized,
      })
      .strict(),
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
    home: z
      .object({
        ...heading,
        cta: localized,
        galleryTitle: localized,
        showcaseLabel: localized,
        gallery: z.array(image).max(100),
        showcase: z.array(image).max(3),
        showStats: z.boolean(),
        stats: z.array(stat).max(20),
      })
      .strict(),
    unitTable: z
      .object({
        columns: z
          .object({
            community: localized,
            property: localized,
            code: localized,
            status: localized,
            type: localized,
            bedroom: localized,
            view: localized,
          })
          .strict(),
        pageSizes: z.array(z.number().int().min(1).max(100)).min(1).max(10),
        show: localized,
        entries: localized,
        searchPlaceholder: localized,
        emptyMessage: localized,
        showing: localized,
        to: localized,
        of: localized,
        previous: localized,
        next: localized,
      })
      .strict(),
    controls: z
      .object({
        playVideo: localized,
        pauseVideo: localized,
        soundOn: localized,
        soundOff: localized,
        previousReview: localized,
        nextReview: localized,
        openPhoto: localized,
        closeGallery: localized,
        previousPhoto: localized,
        nextPhoto: localized,
        galleryLabel: localized,
      })
      .strict(),
    enquiryForm: z
      .object({
        ...heading,
        description: localized,
        quoteTitle: localized,
        quoteSubtitle: localized,
        countryCode: z.string().regex(/^\+\d{1,4}$/),
        locations: z.array(requiredLocalized).min(1).max(100),
        interests: z.array(requiredLocalized).min(1).max(100),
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
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one field",
  );

export const uploadMediaSchema = z
  .object({
    target: z.enum([
      "watermark",
      "menuImage",
      "homeGallery",
      "homeShowcase",
      "clientImage",
      "projectImage",
      "projectVideo",
      "bannerVideo",
      "bannerPoster",
      "detailsImage",
      "amenityImage",
      "testimonialImage",
    ]),
    language: z.enum(["en", "ar"]),
    id: projectIdSchema.optional(),
    index: z
      .string()
      .regex(/^\d+$/)
      .transform(Number)
      .refine(Number.isSafeInteger)
      .optional(),
  })
  .strict();
