import { z } from "zod";

export const localizedString = z
  .object({
    en: z.string().trim().min(1).max(5000),
    ar: z.string().trim().min(1).max(5000),
  })
  .strict();

const safeHref = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (/^\/(?![\/\\])/.test(value) && !/[\\\s]/.test(value)) return true;
    try {
      const url = new URL(value);
      return ["https:", "http:"].includes(url.protocol);
    } catch {
      return false;
    }
  }, "Use a relative path or an HTTP(S) URL");

const ctaSchema = z
  .object({
    label: localizedString,
    href: z.object({ en: safeHref, ar: safeHref }).strict(),
    variant: z.enum(["primary", "secondary"]),
  })
  .strict();

const controlsSchema = z
  .object({
    play: localizedString,
    pause: localizedString,
    soundOn: localizedString,
    soundOff: localizedString,
  })
  .strict();

export const createBannerSchema = z
  .object({
    establishmentYear: localizedString,
    titleRest: localizedString,
    titleHighlight: localizedString,
    intro: localizedString,
    primaryCta: ctaSchema,
    controls: controlsSchema.optional(),
  })
  .strict();

export const updateBannerSchema = createBannerSchema
  .partial()
  .extend({
    removePublicIds: z.preprocess(
      (value) => (typeof value === "string" ? [value] : value),
      z.array(z.string().trim().min(1)).max(100).default([]),
    ),
  })
  .strict();
