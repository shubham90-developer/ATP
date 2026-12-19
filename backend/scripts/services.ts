// backend/scripts/projects.ts
// npm run seed:projects                  (upload local images; keep videos local)
// npm run seed:projects -- --local-images (initialize defaults only)
// npm run seed:projects -- --upload-videos (also upload original project videos)
// Does not overwrite admin edits or restore deleted projects.
import "dotenv/config";
import mongoose from "mongoose";
import { stat, readFile } from "node:fs/promises";
import path from "node:path";
import { ensureProjectsPage } from "../modules/projects/projects.model";
import type {
  ILocalizedMedia,
  IMedia,
} from "../modules/projects/projects.interface";
import {
  uploadBuffer,
  deleteFromCloudinary,
  type ResourceType,
} from "../middlewares/upload";

type Slot = { media: ILocalizedMedia; resourceType: ResourceType };
type Uploaded = IMedia & { resourceType: ResourceType };

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Set MONGODB_URI in backend/.env");
  const publicDir = path.resolve(
    process.env.FRONTEND_PUBLIC_DIR ||
      path.resolve(process.cwd(), "../frontend/public"),
  );
  const uploadVideos = process.argv.includes("--upload-videos");
  const uploadedIds: Uploaded[] = [];
  let writeAttempted = false;

  await mongoose.connect(uri);
  try {
    const page = await ensureProjectsPage();
    if (process.argv.includes("--local-images")) {
      console.log("Projects ready:", page.projects.length);
      return;
    }

    const { section, projects } = page;
    const imageSlots: ILocalizedMedia[] = [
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
    const slots: Slot[] = imageSlots.map((media) => ({
      media,
      resourceType: "image",
    }));
    if (uploadVideos) {
      slots.push(
        ...projects.flatMap((p) =>
          [p.video, p.banner.video].map((media) => ({
            media,
            resourceType: "video" as const,
          })),
        ),
      );
    }

    // Preflight all files before uploading anything. Upload each unique path once.
    const paths = new Map<
      string,
      { filename: string; resourceType: ResourceType }
    >();
    for (const { media, resourceType } of slots) {
      for (const lang of ["en", "ar"] as const) {
        const url = media[lang].url;
        if (!url.startsWith("/") || url.startsWith("//")) continue;
        const key = resourceType + ":" + url;
        if (paths.has(key)) continue;
        const filename = path.resolve(publicDir, url.slice(1));
        if (!filename.startsWith(publicDir + path.sep))
          throw new Error("Invalid image or video path: " + url);
        const info = await stat(filename).catch(() => {
          throw new Error("Frontend asset not found: " + filename);
        });
        const limit = resourceType === "image" ? 10 : 100;
        if (!info.isFile() || info.size === 0)
          throw new Error("Invalid file: " + filename);
        if (info.size > limit * 1024 * 1024) {
          throw new Error(
            filename +
              " exceeds " +
              limit +
              " MB. Compress it or keep the asset local.",
          );
        }
        paths.set(key, { filename, resourceType });
      }
    }

    const uploads = new Map<string, IMedia>();
    for (const [key, { filename, resourceType }] of paths) {
      // Read one file at a time to avoid keeping all project videos in memory.
      const media = await uploadBuffer(
        await readFile(filename),
        "atp/projects/" + resourceType + "s",
        resourceType,
      );
      uploads.set(key, media);
      uploadedIds.push({ ...media, resourceType });
    }

    for (const { media, resourceType } of slots) {
      for (const lang of ["en", "ar"] as const) {
        const uploaded = uploads.get(resourceType + ":" + media[lang].url);
        if (uploaded) media[lang] = { ...uploaded };
      }
    }

    if (uploads.size) {
      page.markModified("section");
      page.markModified("projects");
      writeAttempted = true;
      await page.save();
    }
    console.log(
      "Projects ready:",
      projects.length,
      "| Assets uploaded:",
      uploads.size,
    );
  } catch (error) {
    if (
      !writeAttempted ||
      (error as { name?: string })?.name === "VersionError"
    ) {
      for (const { publicId, resourceType } of uploadedIds) {
        await deleteFromCloudinary(publicId, resourceType).catch(() => {});
      }
    }
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
