import { Router } from "express";
import {
  createSection,
  getSectionsByCourse,
  updateSection,
  deleteSection,
} from "../controllers/courseSection.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Public route
router.route("/course/:courseId").get(getSectionsByCourse);

// Protected admin routes
router.use(authenticate);

router.route("/").post(createSection);
router.route("/:id").put(updateSection).delete(deleteSection);

export default router;
