import { Router } from "express";
import {
  createCourse,
  getAllCourses,
  getCourseByIdOrSlug,
  updateCourse,
  deleteCourse,
} from "../controllers/course.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public routes
router.route("/").get(getAllCourses);
router.route("/:idOrSlug").get(getCourseByIdOrSlug);

// Protected admin routes
router.use(authenticate);

router.route("/").post(upload.single("image"), createCourse);
router.route("/:id").put(upload.single("image"), updateCourse).delete(deleteCourse);

export default router;
