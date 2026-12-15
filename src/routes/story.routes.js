import { Router } from "express";
import {
  createStory,
  getAllStories,
  getStoryById,
  updateStory,
  deleteStory,
} from "../controllers/story.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public routes
router.route("/").get(getAllStories);
router.route("/:id").get(getStoryById);

// Protected admin routes
router.use(authenticate);

router.route("/").post(upload.single("image"), createStory);
router.route("/:id").put(upload.single("image"), updateStory).delete(deleteStory);

export default router;
