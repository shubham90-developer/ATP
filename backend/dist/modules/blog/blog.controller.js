"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBlogSection = getBlogSection;
exports.getAdminBlogs = getAdminBlogs;
exports.getPublishedArticle = getPublishedArticle;
exports.updateBlogSection = updateBlogSection;
exports.createBlog = createBlog;
exports.updateBlog = updateBlog;
exports.deleteBlog = deleteBlog;
exports.uploadBlogImage = uploadBlogImage;
const mongoose_1 = __importDefault(require("mongoose"));
const blog_model_1 = require("./blog.model");
const blog_validation_1 = require("./blog.validation");
const upload_1 = require("../../middlewares/upload");
const ok = (res, data, code = 200) => res.status(code).json({ success: true, statusCode: code, data });
const fail = (res, code, message, errors) => res
    .status(code)
    .json({
    success: false,
    statusCode: code,
    message,
    ...(errors ? { errors } : {}),
});
const handleError = (res, error) => {
    if (error?.code === 11000)
        return fail(res, 409, "This blog slug already exists");
    if (error instanceof mongoose_1.default.Error.VersionError)
        return fail(res, 409, "Blog changed. Please refresh and try again");
    if (error instanceof mongoose_1.default.Error.ValidationError)
        return fail(res, 400, error.message);
    console.error("Blog API:", error);
    return fail(res, 500, "Unable to process blog request");
};
// GET /blog: published articles only. ?home=true restricts to home cards.
async function getBlogSection(req, res) {
    try {
        await (0, blog_model_1.ensureBlogDefaults)();
        const section = await blog_model_1.BlogSection.findById("blogs");
        let query = blog_model_1.BlogArticle.find({
            status: "published",
            ...(req.query.home === "true" ? { showOnHome: true } : {}),
        }).sort({ order: 1, date: -1, _id: 1 });
        if (req.query.home === "true")
            query = query.limit(3);
        const articles = await query;
        return ok(res, { section: section?.section, articles });
    }
    catch (error) {
        return handleError(res, error);
    }
}
// GET /blog/admin: includes drafts and published articles.
async function getAdminBlogs(_req, res) {
    try {
        await (0, blog_model_1.ensureBlogDefaults)();
        const section = await blog_model_1.BlogSection.findById("blogs");
        const articles = await blog_model_1.BlogArticle.find().sort({
            order: 1,
            date: -1,
            _id: 1,
        });
        return ok(res, { section: section?.section, articles });
    }
    catch (error) {
        return handleError(res, error);
    }
}
// GET /blog/articles/:slug
async function getPublishedArticle(req, res) {
    try {
        const slug = req.params.slug;
        if (typeof slug !== "string")
            return fail(res, 400, "Invalid slug");
        await (0, blog_model_1.ensureBlogDefaults)();
        const article = await blog_model_1.BlogArticle.findOne({ slug, status: "published" });
        if (!article)
            return fail(res, 404, "Article not found");
        return ok(res, article);
    }
    catch (error) {
        return handleError(res, error);
    }
}
// PATCH /blog/section: send any complete section group (home/listing/labels/seo).
async function updateBlogSection(req, res) {
    const parsed = blog_validation_1.updateBlogSectionSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid blog section", parsed.error.issues);
    try {
        await (0, blog_model_1.ensureBlogDefaults)();
        const page = await blog_model_1.BlogSection.findById("blogs");
        if (!page)
            return fail(res, 404, "Blog section not found");
        page.section = blog_validation_1.blogSectionSchema.parse({ ...page.section, ...parsed.data });
        page.markModified("section");
        await page.save();
        return ok(res, page.section);
    }
    catch (error) {
        return handleError(res, error);
    }
}
// POST /blog/articles: JSON body. Upload image first via POST /blog/image.
async function createBlog(req, res) {
    const parsed = blog_validation_1.createBlogSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid article", parsed.error.issues);
    try {
        await (0, blog_model_1.ensureBlogDefaults)();
        const article = await blog_model_1.BlogArticle.create(parsed.data);
        return ok(res, article, 201);
    }
    catch (error) {
        return handleError(res, error);
    }
}
// PATCH /blog/articles/:id (MongoDB ID, not slug).
async function updateBlog(req, res) {
    const id = req.params.id;
    if (typeof id !== "string" || !mongoose_1.default.isValidObjectId(id))
        return fail(res, 400, "Invalid article ID");
    const parsed = blog_validation_1.updateBlogSchema.safeParse(req.body);
    if (!parsed.success)
        return fail(res, 400, "Invalid article", parsed.error.issues);
    try {
        await (0, blog_model_1.ensureBlogDefaults)();
        const article = await blog_model_1.BlogArticle.findById(id);
        if (!article)
            return fail(res, 404, "Article not found");
        const current = article.toObject();
        const merged = blog_validation_1.createBlogSchema.safeParse({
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
    }
    catch (error) {
        return handleError(res, error);
    }
}
async function deleteBlog(req, res) {
    const id = req.params.id;
    if (typeof id !== "string" || !mongoose_1.default.isValidObjectId(id))
        return fail(res, 400, "Invalid article ID");
    try {
        await (0, blog_model_1.ensureBlogDefaults)();
        const article = await blog_model_1.BlogArticle.findByIdAndDelete(id);
        if (!article)
            return fail(res, 404, "Article not found");
        // Do not delete Cloudinary files here; they may be shared by both languages or articles.
        return ok(res, { message: "Article deleted" });
    }
    catch (error) {
        return handleError(res, error);
    }
}
// POST /blog/image: multipart/form-data with image=<file>.
// Send returned {url, publicId} in article.image.en or article.image.ar.
async function uploadBlogImage(req, res) {
    if (!req.file || !req.file.mimetype.startsWith("image/"))
        return fail(res, 400, "Please upload an image");
    if (req.file.size > 10 * 1024 * 1024)
        return fail(res, 400, "Image must be 10 MB or smaller");
    try {
        const media = await (0, upload_1.uploadBuffer)(req.file.buffer, "atp/blog", "image");
        return ok(res, media, 201);
    }
    catch (error) {
        return handleError(res, error);
    }
}
