import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth";
import { upload } from "../../middlewares/upload";
import {
  getBlogSection,
  getAdminBlogs,
  getPublishedArticle,
  updateBlogSection,
  createBlog,
  updateBlog,
  deleteBlog,
  uploadBlogImage,
} from "./blog.controller";

const router = Router();

// Public website routes.
router.get("/", getBlogSection);
router.get("/articles/:slug", getPublishedArticle);

// Admin operations.
router.get("/admin", requireAdmin, getAdminBlogs);
router.patch("/section", requireAdmin, updateBlogSection);
router.post("/articles", requireAdmin, createBlog);
router.patch("/articles/:id", requireAdmin, updateBlog);
router.delete("/articles/:id", requireAdmin, deleteBlog);
router.post("/image", requireAdmin, upload.single("image"), uploadBlogImage);

export const blogRouter = router;
