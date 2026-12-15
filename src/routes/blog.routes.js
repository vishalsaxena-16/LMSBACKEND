import { Router } from "express";
import {
  createBlog,
  getAllBlogs,
  getBlogByIdOrSlug,
  updateBlog,
  deleteBlog,
} from "../controllers/blog.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public routes
router.route("/").get(getAllBlogs);
router.route("/:idOrSlug").get(getBlogByIdOrSlug);

// Protected admin routes
router.use(authenticate);

router.route("/").post(upload.single("image"), createBlog);
router.route("/:id").put(upload.single("image"), updateBlog).delete(deleteBlog);

export default router;
