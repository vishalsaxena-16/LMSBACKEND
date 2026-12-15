import { Router } from "express";
import {
  createSuggestion,
  getAllSuggestions,
  updateSuggestionStatus,
  deleteSuggestion,
} from "../controllers/blogSuggestion.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Public route (from BlogPage suggestion form)
router.route("/").post(createSuggestion);

// Protected admin routes
router.use(authenticate);

router.route("/").get(getAllSuggestions);
router.route("/:id").put(updateSuggestionStatus).delete(deleteSuggestion);

export default router;
