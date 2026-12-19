"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.blogRouter = void 0;
const express_1 = require("express");
const auth_1 = require("../../middlewares/auth");
const upload_1 = require("../../middlewares/upload");
const blog_controller_1 = require("./blog.controller");
const router = (0, express_1.Router)();
// Public website routes.
router.get("/", blog_controller_1.getBlogSection);
router.get("/articles/:slug", blog_controller_1.getPublishedArticle);
// Admin operations.
router.get("/admin", auth_1.requireAdmin, blog_controller_1.getAdminBlogs);
router.patch("/section", auth_1.requireAdmin, blog_controller_1.updateBlogSection);
router.post("/articles", auth_1.requireAdmin, blog_controller_1.createBlog);
router.patch("/articles/:id", auth_1.requireAdmin, blog_controller_1.updateBlog);
router.delete("/articles/:id", auth_1.requireAdmin, blog_controller_1.deleteBlog);
router.post("/image", auth_1.requireAdmin, upload_1.upload.single("image"), blog_controller_1.uploadBlogImage);
exports.blogRouter = router;
