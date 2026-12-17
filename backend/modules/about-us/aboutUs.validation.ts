import { z } from "zod";
import { IMAGE_TARGETS, MAX_ITEMS } from "./aboutUs.interface";

const text = z
  .object({
    en: z.string().trim().min(1).max(10000),
    ar: z.string().trim().min(1).max(10000),
  })
  .strict();
const suffix = z
  .object({
    en: z.string().trim().max(300),
    ar: z.string().trim().max(300),
  })
  .strict();
const heading = {
  badge: text,
  title: text,
  highlightedTitle: text,
  titleSuffix: suffix,
};
const plain = z.string().trim().min(1).max(200);
const id = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9_-]{1,80}$/);
const icon = z
  .string()
  .trim()
  .regex(/^[a-zA-Z][a-zA-Z0-9_-]{0,59}$/);
const href = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      /^\/(?![\/\\])[^\\]*$/.test(v) ||
      /^#[a-zA-Z0-9_-]+$/.test(v) ||
      /^https?:\/\/[^\s]+$/i.test(v),
    "Use a safe relative path, anchor or HTTP(S) URL",
  );
const list = <T extends z.ZodTypeAny>(item: T) => z.array(item).max(MAX_ITEMS);
const imageList = <T extends z.ZodType<{ id: string }>>(
  item: T,
  max = MAX_ITEMS,
) =>
  z
    .array(item)
    .max(max)
    .refine(
      (items) => new Set(items.map((x) => x.id)).size === items.length,
      "Duplicate item ID",
    );
const card = z
  .object({ number: plain, title: text, text, icon: icon })
  .strict();
const stat = z
  .object({ value: text, label: text, icon: icon.optional() })
  .strict();
const member = z.object({ id, name: text, role: text }).strict();
const section = <T extends z.ZodRawShape>(shape: T) =>
  z.object(shape).strict().partial();
const keywords = z.object({ en: list(plain), ar: list(plain) }).strict();
const seo = section({
  title: text,
  description: text,
  keywords,
  openGraph: section({
    title: text,
    description: text,
    type: z.literal("website"),
  }),
});

// JSON updates are partial by section. Lists replace the entire list.
// Images are changed only via /image; client-supplied Cloudinary IDs are never accepted.
export const updateAboutUsSchema = z
  .object({
    hero: section({ ...heading, subtitle: text, description: text }),
    globalFootprint: section({
      ...heading,
      locations: list(z.object({ city: text, country: text }).strict()),
    }),
    counter: section({ ...heading, counters: list(stat) }),
    methodology: section({
      ...heading,
      steps: imageList(
        z
          .object({
            id,
            number: plain,
            title: text,
            text,
            imageSide: z.enum(["left", "right"]),
          })
          .strict(),
      ),
    }),
    market: section({
      ...heading,
      quote: text,
      quoteAuthor: text,
      description: text,
    }),
    whoWeServe: section({ ...heading, cards: list(card) }),
    quote: section({ text, author: text }),
    founder: section({
      ...heading,
      paragraphs: list(text),
      name: text,
      role: text,
      imageAlt: text,
    }),
    leadershipManagement: section({ ...heading, cards: list(card) }),
    awards: section({
      ...heading,
      totalLabel: text,
      swipeLabel: text,
      items: imageList(
        z
          .object({
            id,
            year: z.number().int().min(1900).max(2100),
            by: text,
            title: text,
          })
          .strict(),
      ),
    }),
    leadership: section({ ...heading, members: imageList(member) }),
    team: section({
      ...heading,
      buttonLabel: text,
      buttonHref: href,
      members: imageList(
        member.extend({
          moveUp: z.number().min(0).max(80),
          zoom: z.number().min(1).max(5),
        }),
      ),
    }),
    successStory: section({ ...heading, cards: list(card) }),
    faq: section({
      ...heading,
      items: list(z.object({ question: text, answer: text }).strict()),
    }),
    homeAbout: section({
      ...heading,
      description: text,
      images: imageList(z.object({ id }).strict(), 3),
      stats: list(stat),
      buttonLabel: text,
      buttonHref: href,
    }),
    seo,
  })
  .strict()
  .partial();
export type UpdateAboutUsInput = z.infer<typeof updateAboutUsSchema>;

export const imageUploadSchema = z
  .object({
    target: z.enum(IMAGE_TARGETS),
    language: z.enum(["en", "ar"]),
    itemId: id.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const needsId = [
      "methodology.steps",
      "awards.items",
      "leadership.members",
      "team.members",
      "homeAbout.images",
    ].includes(data.target);
    if (needsId !== Boolean(data.itemId)) {
      ctx.addIssue({
        code: "custom",
        path: ["itemId"],
        message: needsId ? "Item ID is required" : "Item ID is not applicable",
      });
    }
  });
