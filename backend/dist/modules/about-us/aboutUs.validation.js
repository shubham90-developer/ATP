"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.imageUploadSchema = exports.updateAboutUsSchema = void 0;
const zod_1 = require("zod");
const aboutUs_interface_1 = require("./aboutUs.interface");
const text = zod_1.z
    .object({
    en: zod_1.z.string().trim().min(1).max(10000),
    ar: zod_1.z.string().trim().min(1).max(10000),
})
    .strict();
const suffix = zod_1.z
    .object({
    en: zod_1.z.string().trim().max(300),
    ar: zod_1.z.string().trim().max(300),
})
    .strict();
const heading = {
    badge: text,
    title: text,
    highlightedTitle: text,
    titleSuffix: suffix,
};
const plain = zod_1.z.string().trim().min(1).max(200);
const id = zod_1.z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{1,80}$/);
const icon = zod_1.z
    .string()
    .trim()
    .regex(/^[a-zA-Z][a-zA-Z0-9_-]{0,59}$/);
const href = zod_1.z
    .string()
    .trim()
    .max(500)
    .refine((v) => /^\/(?![\/\\])[^\\]*$/.test(v) ||
    /^#[a-zA-Z0-9_-]+$/.test(v) ||
    /^https?:\/\/[^\s]+$/i.test(v), "Use a safe relative path, anchor or HTTP(S) URL");
const list = (item) => zod_1.z.array(item).max(aboutUs_interface_1.MAX_ITEMS);
const imageList = (item, max = aboutUs_interface_1.MAX_ITEMS) => zod_1.z
    .array(item)
    .max(max)
    .refine((items) => new Set(items.map((x) => x.id)).size === items.length, "Duplicate item ID");
const card = zod_1.z
    .object({ number: plain, title: text, text, icon: icon })
    .strict();
const stat = zod_1.z
    .object({ value: text, label: text, icon: icon.optional() })
    .strict();
const member = zod_1.z.object({ id, name: text, role: text }).strict();
const section = (shape) => zod_1.z.object(shape).strict().partial();
const keywords = zod_1.z.object({ en: list(plain), ar: list(plain) }).strict();
const seo = section({
    title: text,
    description: text,
    keywords,
    openGraph: section({
        title: text,
        description: text,
        type: zod_1.z.literal("website"),
    }),
});
// JSON updates are partial by section. Lists replace the entire list.
// Images are changed only via /image; client-supplied Cloudinary IDs are never accepted.
exports.updateAboutUsSchema = zod_1.z
    .object({
    hero: section({ ...heading, subtitle: text, description: text }),
    globalFootprint: section({
        ...heading,
        locations: list(zod_1.z.object({ city: text, country: text }).strict()),
    }),
    counter: section({ ...heading, counters: list(stat) }),
    methodology: section({
        ...heading,
        steps: imageList(zod_1.z
            .object({
            id,
            number: plain,
            title: text,
            text,
            imageSide: zod_1.z.enum(["left", "right"]),
        })
            .strict()),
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
        items: imageList(zod_1.z
            .object({
            id,
            year: zod_1.z.number().int().min(1900).max(2100),
            by: text,
            title: text,
        })
            .strict()),
    }),
    leadership: section({ ...heading, members: imageList(member) }),
    team: section({
        ...heading,
        buttonLabel: text,
        buttonHref: href,
        members: imageList(member.extend({
            moveUp: zod_1.z.number().min(0).max(80),
            zoom: zod_1.z.number().min(1).max(5),
        })),
    }),
    successStory: section({ ...heading, cards: list(card) }),
    faq: section({
        ...heading,
        items: list(zod_1.z.object({ question: text, answer: text }).strict()),
    }),
    homeAbout: section({
        ...heading,
        description: text,
        images: imageList(zod_1.z.object({ id }).strict(), 3),
        stats: list(stat),
        buttonLabel: text,
        buttonHref: href,
    }),
    seo,
})
    .strict()
    .partial();
exports.imageUploadSchema = zod_1.z
    .object({
    target: zod_1.z.enum(aboutUs_interface_1.IMAGE_TARGETS),
    language: zod_1.z.enum(["en", "ar"]),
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
