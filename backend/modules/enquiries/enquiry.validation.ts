import { z } from "zod";
import {
  contactMethods,
  enquirySources,
  enquiryStatuses,
  standardEnquirySources,
} from "./enquiry.interface";

const basicFields = {
  name: z.string().trim().min(1).max(150),
  companyName: z.string().trim().max(200).optional().default(""),
  email: z.string().trim().toLowerCase().email().max(254),
  language: z.enum(["en", "ar"]).default("en"),
};

const phoneNumber = z
  .string()
  .trim()
  .max(30)
  .refine((input) => {
    if (!input) return true;
    const digits = input.replace(/\D/g, "");
    return (
      /^\+?[\d\s().-]+$/.test(input) &&
      digits.length >= 7 &&
      digits.length <= 15
    );
  }, "Enter a valid phone number");

export const enquiryStatusSchema = z.enum(enquiryStatuses);
export const enquirySourceSchema = z.enum(enquirySources);

// Backward compatible with forms on home, project, location and service pages.
export const standardEnquirySchema = z
  .object({
    ...basicFields,
    countryCode: z
      .string()
      .trim()
      .regex(/^\+\d{1,4}$/)
      .default("+971"),
    mobile: z
      .string()
      .trim()
      .regex(/^\d{7,15}$/),
    service: z.string().trim().min(1).max(200),
    requirements: z.string().trim().min(1).max(5000),
    source: z.enum(standardEnquirySources).default("general"),
  })
  .strict();

// Contact Us and Get A Quote share the same form and collection.
export const contactEnquirySchema = z
  .object({
    ...basicFields,
    source: z.enum(["contact", "quote"]),
    phone: phoneNumber.default(""),
    message: z.string().trim().min(1).max(5000),
    preferredContact: z.enum(contactMethods).default("email"),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.preferredContact !== "email" && !value.phone) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Phone number is required for phone or WhatsApp contact",
      });
    }
  });

// The two request shapes are normalized by the controller.
export const createEnquirySchema = z.union([
  standardEnquirySchema,
  contactEnquirySchema,
]);

export const updateEnquirySchema = z
  .object({
    status: enquiryStatusSchema.optional(),
    adminNotes: z.string().trim().max(5000).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field",
  });

const text = (max: number) => z.string().trim().min(1).max(max);
const localized = (max = 5000) =>
  z.object({ en: text(max), ar: text(max) }).strict();
const field = z
  .object({
    label: localized(200),
    placeholder: localized(500),
  })
  .strict();
const httpsUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((input) => {
    if (!input) return true;
    try {
      return new URL(input).protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a valid HTTPS URL");
const publicPhone = phoneNumber.refine(
  (value) => Boolean(value),
  "Phone number is required",
);

export const contactContentSchema = z
  .object({
    banner: z
      .object({
        badge: localized(200),
        title: localized(500),
        highlightedTitle: localized(500),
        description: localized(),
      })
      .strict(),
    form: z
      .object({
        fields: z
          .object({ name: field, email: field, phone: field, message: field })
          .strict(),
        methodLabel: localized(200),
        methods: z
          .object({
            email: localized(100),
            phone: localized(100),
            whatsapp: localized(100),
          })
          .strict(),
        submitLabel: localized(200),
        sendingLabel: localized(200),
        successMessage: localized(500),
        errorMessage: localized(500),
      })
      .strict(),
    directLines: z
      .object({
        title: localized(200),
        labels: z
          .object({
            email: localized(100),
            phone: localized(100),
            whatsapp: localized(100),
            office: localized(100),
            hours: localized(100),
          })
          .strict(),
        email: z.string().trim().toLowerCase().email().max(254),
        phone: publicPhone,
        whatsapp: publicPhone,
        address: localized(1000),
        officeHours: localized(500),
        googleMapsUrl: httpsUrl,
      })
      .strict(),
  })
  .strict();
