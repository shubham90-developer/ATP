"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateApplicationSchema = exports.applicationSchema = exports.applicationStatuses = exports.updateRoleSchema = exports.roleSchema = exports.roleInputSchema = exports.sectionSchema = void 0;
const zod_1 = require("zod");
const text = (max) => zod_1.z.string().trim().min(1).max(max);
const localized = (max = 5000) => zod_1.z.object({ en: text(max), ar: text(max) });
const item = zod_1.z.object({ title: localized(250), description: localized() });
const heading = {
    badge: localized(200),
    title: localized(500),
    highlightedTitle: localized(500),
};
const field = zod_1.z.object({ label: localized(200), placeholder: localized(300) });
exports.sectionSchema = zod_1.z.object({
    banner: zod_1.z.object({
        ...heading,
        description: localized(),
        counters: zod_1.z
            .array(zod_1.z.object({ value: localized(100), label: localized(200) }))
            .max(30),
    }),
    hiring: zod_1.z.object({ ...heading, steps: zod_1.z.array(item).max(30) }),
    listing: zod_1.z.object({ badge: localized(200), title: localized(200) }),
    details: zod_1.z.object({
        responsibilitiesTitle: localized(200),
        requirementsTitle: localized(200),
        applyTitle: localized(200),
        applyDescription: localized(),
        submitLabel: localized(200),
        fields: zod_1.z.object({
            name: field,
            email: field,
            phone: field,
            linkedin: field,
            note: field,
        }),
    }),
});
const slug = zod_1.z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
exports.roleInputSchema = zod_1.z.object({
    slug,
    department: localized(200),
    title: localized(250),
    description: localized(),
    location: localized(200),
    type: localized(150),
    summary: localized(),
    responsibilities: zod_1.z.array(item).max(100),
    requirements: zod_1.z.array(localized()).max(100),
    status: zod_1.z.enum(["draft", "open", "closed"]),
    order: zod_1.z.number().int().min(0).max(100000),
});
exports.roleSchema = exports.roleInputSchema.extend({ id: text(100) });
exports.updateRoleSchema = exports.roleInputSchema.partial();
exports.applicationStatuses = [
    "new",
    "reviewing",
    "shortlisted",
    "rejected",
    "hired",
];
exports.applicationSchema = zod_1.z.object({
    name: text(150),
    email: zod_1.z.string().trim().toLowerCase().email().max(254),
    phone: zod_1.z
        .string()
        .trim()
        .min(7)
        .max(30)
        .regex(/^[+\d\s().-]+$/),
    linkedin: zod_1.z
        .union([
        zod_1.z.literal(""),
        zod_1.z
            .string()
            .trim()
            .max(500)
            .url()
            .refine((value) => {
            try {
                const url = new URL(value);
                return (url.protocol === "https:" &&
                    (url.hostname === "linkedin.com" ||
                        url.hostname.endsWith(".linkedin.com")));
            }
            catch {
                return false;
            }
        }, "Enter a valid LinkedIn profile URL"),
    ])
        .default(""),
    note: zod_1.z.string().trim().max(5000).default(""),
    language: zod_1.z.enum(["en", "ar"]).default("en"),
});
exports.updateApplicationSchema = zod_1.z.object({
    status: zod_1.z.enum(exports.applicationStatuses).optional(),
    adminNotes: zod_1.z.string().trim().max(5000).optional(),
});
