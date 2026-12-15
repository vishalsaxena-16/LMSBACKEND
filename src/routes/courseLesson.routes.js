import { Router } from "express";
import {
  createLesson,
  updateLesson,
  deleteLesson,
} from "../controllers/courseLesson.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Protected admin routes
router.use(authenticate);

router.route("/").post(upload.single("file"), createLesson);
router.route("/:id").put(upload.single("file"), updateLesson).delete(deleteLesson);

export default router;
