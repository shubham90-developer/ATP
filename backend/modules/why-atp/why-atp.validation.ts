import { z } from "zod";

const text = z
  .object({
    en: z.string().trim().min(1).max(5000),
    ar: z.string().trim().min(1).max(5000),
  })
  .strict();

const media = z
  .object({
    url: z.string().trim().max(2048),
    publicId: z.string().max(512),
  })
  .strict();

const localizedMedia = z
  .object({
    en: media,
    ar: media,
  })
  .strict();

const bannerText = z
  .object({
    title: text,
    highlightedTitle: text,
    description: text,
  })
  .strict();

const banner = bannerText.extend({
  video: localizedMedia,
  poster: localizedMedia,
});

const pointSchema = z
  .object({
    id: z.string().trim().min(1).max(100),
    icon: z.enum(["FiAward", "FiUsers", "FiTarget", "FiBriefcase"]),
    title: text,
    description: text,
  })
  .strict();

const points = z
  .array(pointSchema)
  .max(50)
  .refine(
    (items) => new Set(items.map((item) => item.id)).size === items.length,
    { message: "Point IDs must be unique" },
  );

const whyChooseUsText = z
  .object({
    badge: text,
    title: text,
    highlightedTitle: text,
    imageAlt: text,
    points,
  })
  .strict();

const whyChooseUs = whyChooseUsText.extend({ image: localizedMedia });

const controls = z
  .object({
    playVideo: text,
    pauseVideo: text,
    soundOn: text,
    soundOff: text,
  })
  .strict();

const openGraph = z
  .object({
    title: text,
    description: text,
    type: z.literal("website"),
  })
  .strict();

const seo = z
  .object({
    title: text,
    description: text,
    keywords: z
      .object({
        en: z.array(z.string().trim().min(1).max(150)).max(100),
        ar: z.array(z.string().trim().min(1).max(150)).max(100),
      })
      .strict(),
    openGraph,
  })
  .strict();

export const whyAtpContentSchema = z
  .object({
    banner,
    controls,
    whyChooseUs,
    seo,
  })
  .strict();

// Text updates cannot overwrite Cloudinary URLs/public IDs.
export const updateWhyAtpSchema = z
  .object({
    banner: bannerText.partial().optional(),
    controls: controls.partial().optional(),
    // Add, edit, reorder or remove cards within the points array.
    whyChooseUs: whyChooseUsText.partial().optional(),
    seo: seo
      .partial()
      .extend({
        openGraph: openGraph.partial().optional(),
      })
      .optional(),
  })
  .strict()
  .refine(
    (value) =>
      Object.values(value).some(
        (group) => group && Object.keys(group).length > 0,
      ),
    { message: "Provide at least one field to update" },
  );

export const whyAtpMediaSchema = z
  .object({
    target: z.enum(["video", "poster", "image"]),
    language: z.enum(["en", "ar"]),
  })
  .strict();
