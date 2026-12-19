import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { ensureProjectsPage } from "./projects.model";
import {
  projectSchema,
  createProjectSchema,
  updateProjectSchema,
  sectionSchema,
  updateSectionSchema,
  projectIdSchema,
  uploadMediaSchema,
} from "./projects.validation";
import {
  uploadBuffer,
  deleteFromCloudinary,
  type ResourceType,
} from "../../middlewares/upload";
import type {
  IProject,
  IProjectsSection,
  ILocalizedMedia,
  ProjectMediaTarget,
} from "./projects.interface";

const ok = (res: Response, data: unknown, statusCode = 200) =>
  res.status(statusCode).json({ success: true, statusCode, data });
const fail = (
  res: Response,
  statusCode: number,
  message: string,
  errors?: unknown,
) =>
  res
    .status(statusCode)
    .json({
      success: false,
      statusCode,
      message,
      ...(errors ? { errors } : {}),
    });
const handleError = (res: Response, error: unknown) => {
  if ((error as { name?: string })?.name === "VersionError") {
    return fail(res, 409, "Content changed. Refresh and try again.");
  }
  console.error("Projects API:", error);
  return fail(res, 500, "Unable to process projects request");
};

const ordered = (projects: IProject[]) =>
  [...projects].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

// Draft figures and unverified availability never appear in website responses.
const publicSection = (section: IProjectsSection): IProjectsSection => ({
  ...section,
  home: {
    ...section.home,
    stats: section.home.showStats ? section.home.stats : [],
  },
});
const publicProject = (project: IProject): IProject => ({
  ...project,
  amenities: {
    ...project.amenities,
    items: project.amenities.enabled ? project.amenities.items : [],
  },
  unitSummary: {
    ...project.unitSummary,
    counters: project.unitSummary.enabled ? project.unitSummary.counters : [],
  },
  availableUnits: {
    ...project.availableUnits,
    items: project.availableUnits.enabled ? project.availableUnits.items : [],
  },
  testimonials: {
    ...project.testimonials,
    items: project.testimonials.enabled ? project.testimonials.items : [],
  },
});

export async function getProjects(_req: Request, res: Response) {
  try {
    const page = await ensureProjectsPage();
    return ok(res, {
      section: publicSection(page.section),
      projects: ordered(page.projects).map(publicProject),
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getAdminProjects(_req: Request, res: Response) {
  try {
    const page = await ensureProjectsPage();
    return ok(res, { section: page.section, projects: ordered(page.projects) });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getProjectsSection(_req: Request, res: Response) {
  try {
    const page = await ensureProjectsPage();
    return ok(res, publicSection(page.section));
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getProject(req: Request, res: Response) {
  const id = projectIdSchema.safeParse(req.params.id);
  if (!id.success) return fail(res, 400, "Invalid project id or slug");
  try {
    const page = await ensureProjectsPage();
    const project =
      page.projects.find((p) => p.id === id.data) ??
      page.projects.find((p) => p.slug === id.data);
    if (!project) return fail(res, 404, "Project not found");
    return ok(res, publicProject(project));
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getAdminProject(req: Request, res: Response) {
  const id = projectIdSchema.safeParse(req.params.id);
  if (!id.success) return fail(res, 400, "Invalid project id");
  try {
    const page = await ensureProjectsPage();
    const project = page.projects.find((p) => p.id === id.data);
    if (!project) return fail(res, 404, "Project not found");
    return ok(res, project);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function createProject(req: Request, res: Response) {
  const parsed = createProjectSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid project data", parsed.error.issues);
  try {
    const page = await ensureProjectsPage();
    if (
      page.projects.some(
        (p) => p.slug === parsed.data.slug || p.id === parsed.data.slug,
      )
    ) {
      return fail(res, 409, "Project slug already exists");
    }
    const project = projectSchema.parse({ ...parsed.data, id: randomUUID() });
    page.projects.push(project);
    page.markModified("projects");
    await page.save();
    return ok(res, project, 201);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateProject(req: Request, res: Response) {
  const id = projectIdSchema.safeParse(req.params.id);
  if (!id.success) return fail(res, 400, "Invalid project id");
  const parsed = updateProjectSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid project data", parsed.error.issues);
  try {
    const page = await ensureProjectsPage();
    const index = page.projects.findIndex((p) => p.id === id.data);
    if (index === -1) return fail(res, 404, "Project not found");
    const project = projectSchema.parse({
      ...page.projects[index],
      ...parsed.data,
    });
    page.projects[index] = project;
    page.markModified("projects");
    await page.save();
    return ok(res, project);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function deleteProject(req: Request, res: Response) {
  const id = projectIdSchema.safeParse(req.params.id);
  if (!id.success) return fail(res, 400, "Invalid project id");
  try {
    const page = await ensureProjectsPage();
    const index = page.projects.findIndex((p) => p.id === id.data);
    if (index === -1) return fail(res, 404, "Project not found");
    page.projects.splice(index, 1);
    page.markModified("projects");
    await page.save();
    // Do not remove Cloudinary assets that may be referenced by other projects.
    return ok(res, { id: id.data, message: "Project deleted successfully" });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateProjectsSection(req: Request, res: Response) {
  const parsed = updateSectionSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid section data", parsed.error.issues);
  try {
    const page = await ensureProjectsPage();
    page.section = sectionSchema.parse({ ...page.section, ...parsed.data });
    page.markModified("section");
    await page.save();
    return ok(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

// A single upload endpoint for all bilingual image/video slots.
// multipart/form-data: target, language, id (project targets), index (array targets), file.
const sectionTargets: ProjectMediaTarget[] = [
  "watermark",
  "menuImage",
  "homeGallery",
  "homeShowcase",
  "clientImage",
];
function sectionMedia(
  section: IProjectsSection,
  target: ProjectMediaTarget,
  index?: number,
): ILocalizedMedia | undefined {
  switch (target) {
    case "watermark":
      return section.watermark;
    case "menuImage":
      return section.menu.image;
    case "homeGallery":
      return index === undefined ? undefined : section.home.gallery[index];
    case "homeShowcase":
      return index === undefined ? undefined : section.home.showcase[index];
    case "clientImage":
      return index === undefined
        ? undefined
        : section.enquiryForm.clientImages[index];
    default:
      return undefined;
  }
}
function projectMedia(
  project: IProject,
  target: ProjectMediaTarget,
  index?: number,
): ILocalizedMedia | undefined {
  switch (target) {
    case "projectImage":
      return project.image;
    case "projectVideo":
      return project.video;
    case "bannerVideo":
      return project.banner.video;
    case "bannerPoster":
      return project.banner.poster;
    case "detailsImage":
      return project.details.image;
    case "amenityImage":
      return index === undefined
        ? undefined
        : project.amenities.items[index]?.image;
    case "testimonialImage":
      return index === undefined
        ? undefined
        : project.testimonials.items[index]?.image;
    default:
      return undefined;
  }
}

export async function updateProjectMedia(req: Request, res: Response) {
  const parsed = uploadMediaSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(
      res,
      400,
      "Invalid upload target, language, id or index",
      parsed.error.issues,
    );
  const { target, language, id, index } = parsed.data;
  const resourceType: ResourceType =
    target === "projectVideo" || target === "bannerVideo" ? "video" : "image";
  if (!req.file || !req.file.mimetype.startsWith(resourceType + "/")) {
    return fail(res, 400, "A valid " + resourceType + " file is required");
  }
  const limit = resourceType === "image" ? 10 : 100;
  if (req.file.size > limit * 1024 * 1024) {
    return fail(
      res,
      400,
      resourceType + " must be " + limit + " MB or smaller",
    );
  }

  let uploadedId = "";
  let writeAttempted = false;
  try {
    const page = await ensureProjectsPage();
    const isSection = sectionTargets.includes(target);
    let slot: ILocalizedMedia | undefined;
    if (isSection) {
      slot = sectionMedia(page.section, target, index);
    } else {
      if (!id) return fail(res, 400, "Project id is required");
      const project = page.projects.find((p) => p.id === id);
      if (!project) return fail(res, 404, "Project not found");
      slot = projectMedia(project, target, index);
    }

    if (!slot)
      return fail(
        res,
        404,
        "Media slot not found. Create array items before uploading.",
      );
    const media = await uploadBuffer(
      req.file.buffer,
      "atp/projects/" + resourceType + "s",
      resourceType,
    );
    uploadedId = media.publicId;
    slot[language] = media;
    page.markModified(isSection ? "section" : "projects");
    writeAttempted = true;
    await page.save();
    return ok(res, { target, language, id, index, media });
  } catch (error) {
    // If the database outcome is uncertain, preserve the possibly referenced asset.
    if (
      uploadedId &&
      (!writeAttempted || (error as { name?: string })?.name === "VersionError")
    ) {
      await deleteFromCloudinary(uploadedId, resourceType).catch(() => {});
    }
    return handleError(res, error);
  }
}
