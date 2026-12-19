"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// backend/scripts/projects.ts
// npm run seed:projects                  (upload local images; keep videos local)
// npm run seed:projects -- --local-images (initialize defaults only)
// npm run seed:projects -- --upload-videos (also upload original project videos)
// Does not overwrite admin edits or restore deleted projects.
require("dotenv/config");
const mongoose_1 = __importDefault(require("mongoose"));
const promises_1 = require("node:fs/promises");
const node_path_1 = __importDefault(require("node:path"));
const projects_model_1 = require("../modules/projects/projects.model");
const upload_1 = require("../middlewares/upload");
async function run() {
    const uri = process.env.MONGODB_URI;
    if (!uri)
        throw new Error("Set MONGODB_URI in backend/.env");
    const publicDir = node_path_1.default.resolve(process.env.FRONTEND_PUBLIC_DIR ||
        node_path_1.default.resolve(process.cwd(), "../frontend/public"));
    const uploadVideos = process.argv.includes("--upload-videos");
    const uploadedIds = [];
    let writeAttempted = false;
    await mongoose_1.default.connect(uri);
    try {
        const page = await (0, projects_model_1.ensureProjectsPage)();
        if (process.argv.includes("--local-images")) {
            console.log("Projects ready:", page.projects.length);
            return;
        }
        const { section, projects } = page;
        const imageSlots = [
            section.watermark,
            section.menu.image,
            ...section.home.gallery,
            ...section.home.showcase,
            ...section.enquiryForm.clientImages,
            ...projects.flatMap((p) => [
                p.image,
                p.banner.poster,
                p.details.image,
                ...p.amenities.items.map((a) => a.image),
                ...p.testimonials.items.map((t) => t.image),
            ]),
        ];
        const slots = imageSlots.map((media) => ({
            media,
            resourceType: "image",
        }));
        if (uploadVideos) {
            slots.push(...projects.flatMap((p) => [p.video, p.banner.video].map((media) => ({
                media,
                resourceType: "video",
            }))));
        }
        // Preflight all files before uploading anything. Upload each unique path once.
        const paths = new Map();
        for (const { media, resourceType } of slots) {
            for (const lang of ["en", "ar"]) {
                const url = media[lang].url;
                if (!url.startsWith("/") || url.startsWith("//"))
                    continue;
                const key = resourceType + ":" + url;
                if (paths.has(key))
                    continue;
                const filename = node_path_1.default.resolve(publicDir, url.slice(1));
                if (!filename.startsWith(publicDir + node_path_1.default.sep))
                    throw new Error("Invalid image or video path: " + url);
                const info = await (0, promises_1.stat)(filename).catch(() => {
                    throw new Error("Frontend asset not found: " + filename);
                });
                const limit = resourceType === "image" ? 10 : 100;
                if (!info.isFile() || info.size === 0)
                    throw new Error("Invalid file: " + filename);
                if (info.size > limit * 1024 * 1024) {
                    throw new Error(filename +
                        " exceeds " +
                        limit +
                        " MB. Compress it or keep the asset local.");
                }
                paths.set(key, { filename, resourceType });
            }
        }
        const uploads = new Map();
        for (const [key, { filename, resourceType }] of paths) {
            // Read one file at a time to avoid keeping all project videos in memory.
            const media = await (0, upload_1.uploadBuffer)(await (0, promises_1.readFile)(filename), "atp/projects/" + resourceType + "s", resourceType);
            uploads.set(key, media);
            uploadedIds.push({ ...media, resourceType });
        }
        for (const { media, resourceType } of slots) {
            for (const lang of ["en", "ar"]) {
                const uploaded = uploads.get(resourceType + ":" + media[lang].url);
                if (uploaded)
                    media[lang] = { ...uploaded };
            }
        }
        if (uploads.size) {
            page.markModified("section");
            page.markModified("projects");
            writeAttempted = true;
            await page.save();
        }
        console.log("Projects ready:", projects.length, "| Assets uploaded:", uploads.size);
    }
    catch (error) {
        if (!writeAttempted ||
            error?.name === "VersionError") {
            for (const { publicId, resourceType } of uploadedIds) {
                await (0, upload_1.deleteFromCloudinary)(publicId, resourceType).catch(() => { });
            }
        }
        throw error;
    }
    finally {
        await mongoose_1.default.disconnect();
    }
}
run().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});
