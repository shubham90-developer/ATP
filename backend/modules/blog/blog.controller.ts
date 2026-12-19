import type { Request, Response } from "express";
import mongoose from "mongoose";
import { BlogArticle, BlogSection, ensureBlogDefaults } from "./blog.model";
import {
  createBlogSchema,
  updateBlogSchema,
  updateBlogSectionSchema,
  blogSectionSchema,
} from "./blog.validation";
import { uploadBuffer } from "../../middlewares/upload";

const ok = (res: Response, data: unknown, code = 200) =>
  res.status(code).json({ success: true, statusCode: code, data });

const fail = (res: Response, code: number, message: string, errors?: unknown) =>
  res
    .status(code)
    .json({
      success: false,
      statusCode: code,
      message,
      ...(errors ? { errors } : {}),
    });

const handleError = (res: Response, error: unknown) => {
  if ((error as { code?: number })?.code === 11000)
    return fail(res, 409, "This blog slug already exists");
  if (error instanceof mongoose.Error.VersionError)
    return fail(res, 409, "Blog changed. Please refresh and try again");
  if (error instanceof mongoose.Error.ValidationError)
    return fail(res, 400, error.message);
  console.error("Blog API:", error);
  return fail(res, 500, "Unable to process blog request");
};

// GET /blog: published articles only. ?home=true restricts to home cards.
export async function getBlogSection(req: Request, res: Response) {
  try {
    await ensureBlogDefaults();
    const section = await BlogSection.findById("blogs");
    let query = BlogArticle.find({
      status: "published",
      ...(req.query.home === "true" ? { showOnHome: true } : {}),
    }).sort({ order: 1, date: -1, _id: 1 });
    if (req.query.home === "true") query = query.limit(3);
    const articles = await query;
    return ok(res, { section: section?.section, articles });
  } catch (error) {
    return handleError(res, error);
  }
}

// GET /blog/admin: includes drafts and published articles.
export async function getAdminBlogs(_req: Request, res: Response) {
  try {
    await ensureBlogDefaults();
    const section = await BlogSection.findById("blogs");
    const articles = await BlogArticle.find().sort({
      order: 1,
      date: -1,
      _id: 1,
    });
    return ok(res, { section: section?.section, articles });
  } catch (error) {
    return handleError(res, error);
  }
}

// GET /blog/articles/:slug
export async function getPublishedArticle(req: Request, res: Response) {
  try {
    const slug = req.params.slug;
    if (typeof slug !== "string") return fail(res, 400, "Invalid slug");
    await ensureBlogDefaults();
    const article = await BlogArticle.findOne({ slug, status: "published" });
    if (!article) return fail(res, 404, "Article not found");
    return ok(res, article);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /blog/section: send any complete section group (home/listing/labels/seo).
export async function updateBlogSection(req: Request, res: Response) {
  const parsed = updateBlogSectionSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid blog section", parsed.error.issues);
  try {
    await ensureBlogDefaults();
    const page = await BlogSection.findById("blogs");
    if (!page) return fail(res, 404, "Blog section not found");
    page.section = blogSectionSchema.parse({ ...page.section, ...parsed.data });
    page.markModified("section");
    await page.save();
    return ok(res, page.section);
  } catch (error) {
    return handleError(res, error);
  }
}

// POST /blog/articles: JSON body. Upload image first via POST /blog/image.
export async function createBlog(req: Request, res: Response) {
  const parsed = createBlogSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid article", parsed.error.issues);
  try {
    await ensureBlogDefaults();
    const article = await BlogArticle.create(parsed.data);
    return ok(res, article, 201);
  } catch (error) {
    return handleError(res, error);
  }
}

// PATCH /blog/articles/:id (MongoDB ID, not slug).
export async function updateBlog(req: Request, res: Response) {
  const id = req.params.id;
  if (typeof id !== "string" || !mongoose.isValidObjectId(id))
    return fail(res, 400, "Invalid article ID");
  const parsed = updateBlogSchema.safeParse(req.body);
  if (!parsed.success)
    return fail(res, 400, "Invalid article", parsed.error.issues);

  try {
    await ensureBlogDefaults();
    const article = await BlogArticle.findById(id);
    if (!article) return fail(res, 404, "Article not found");
    const current = article.toObject();
    const merged = createBlogSchema.safeParse({
      slug: current.slug,
      title: current.title,
      category: current.category,
      author: current.author,
      date: current.date,
      readTime: current.readTime,
      description: current.description,
      subtitle: current.subtitle,
      content: current.content,
      image: current.image,
      featured: current.featured,
      showOnHome: current.showOnHome,
      status: current.status,
      order: current.order,
      ...parsed.data,
    });
    if (!merged.success)
      return fail(res, 400, "Invalid article", merged.error.issues);
    article.set(merged.data);
    await article.save();
    return ok(res, article);
  } catch (error) {
    return handleError(res, error);
  }
}

export async function deleteBlog(req: Request, res: Response) {
  const id = req.params.id;
  if (typeof id !== "string" || !mongoose.isValidObjectId(id))
    return fail(res, 400, "Invalid article ID");
  try {
    await ensureBlogDefaults();
    const article = await BlogArticle.findByIdAndDelete(id);
    if (!article) return fail(res, 404, "Article not found");
    // Do not delete Cloudinary files here; they may be shared by both languages or articles.
    return ok(res, { message: "Article deleted" });
  } catch (error) {
    return handleError(res, error);
  }
}

// POST /blog/image: multipart/form-data with image=<file>.
// Send returned {url, publicId} in article.image.en or article.image.ar.
export async function uploadBlogImage(req: Request, res: Response) {
  if (!req.file || !req.file.mimetype.startsWith("image/"))
    return fail(res, 400, "Please upload an image");
  if (req.file.size > 10 * 1024 * 1024)
    return fail(res, 400, "Image must be 10 MB or smaller");

  try {
    const media = await uploadBuffer(req.file.buffer, "atp/blog", "image");
    return ok(res, media, 201);
  } catch (error) {
    return handleError(res, error);
  }
}
