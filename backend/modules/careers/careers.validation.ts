import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);
const localized = (max = 5000) => z.object({ en: text(max), ar: text(max) });
const item = z.object({ title: localized(250), description: localized() });
const heading = {
  badge: localized(200),
  title: localized(500),
  highlightedTitle: localized(500),
};
const field = z.object({ label: localized(200), placeholder: localized(300) });

export const sectionSchema = z.object({
  banner: z.object({
    ...heading,
    description: localized(),
    counters: z
      .array(z.object({ value: localized(100), label: localized(200) }))
      .max(30),
  }),
  hiring: z.object({ ...heading, steps: z.array(item).max(30) }),
  listing: z.object({ badge: localized(200), title: localized(200) }),
  details: z.object({
    responsibilitiesTitle: localized(200),
    requirementsTitle: localized(200),
    applyTitle: localized(200),
    applyDescription: localized(),
    submitLabel: localized(200),
    fields: z.object({
      name: field,
      email: field,
      phone: field,
      linkedin: field,
      note: field,
    }),
  }),
});

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(180)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const roleInputSchema = z.object({
  slug,
  department: localized(200),
  title: localized(250),
  description: localized(),
  location: localized(200),
  type: localized(150),
  summary: localized(),
  responsibilities: z.array(item).max(100),
  requirements: z.array(localized()).max(100),
  status: z.enum(["draft", "open", "closed"]),
  order: z.number().int().min(0).max(100000),
});
export const roleSchema = roleInputSchema.extend({ id: text(100) });
export const updateRoleSchema = roleInputSchema.partial();
export const applicationStatuses = [
  "new",
  "reviewing",
  "shortlisted",
  "rejected",
  "hired",
] as const;
export const applicationSchema = z.object({
  name: text(150),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(30)
    .regex(/^[+\d\s().-]+$/),
  linkedin: z
    .union([
      z.literal(""),
      z
        .string()
        .trim()
        .max(500)
        .url()
        .refine((value) => {
          try {
            const url = new URL(value);
            return (
              url.protocol === "https:" &&
              (url.hostname === "linkedin.com" ||
                url.hostname.endsWith(".linkedin.com"))
            );
          } catch {
            return false;
          }
        }, "Enter a valid LinkedIn profile URL"),
    ])
    .default(""),
  note: z.string().trim().max(5000).default(""),
  language: z.enum(["en", "ar"]).default("en"),
});
export const updateApplicationSchema = z.object({
  status: z.enum(applicationStatuses).optional(),
  adminNotes: z.string().trim().max(5000).optional(),
});
