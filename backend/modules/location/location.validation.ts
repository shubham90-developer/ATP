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

export const locationContentSchema = z
  .object({
    banner,
    controls,
    seo,
  })
  .strict();

// Text updates cannot overwrite Cloudinary URLs/public IDs.
export const updateLocationSchema = z
  .object({
    banner: bannerText.partial().optional(),
    controls: controls.partial().optional(),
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

export const locationMediaSchema = z
  .object({
    target: z.enum(["video", "poster"]),
    language: z.enum(["en", "ar"]),
  })
  .strict();
