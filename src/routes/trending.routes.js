import { Router } from "express";
import {
  getTrendingData,
  upsertTrendingHeader,
  getAllTrendingSlidesAdmin,
  createTrendingSlide,
  updateTrendingSlide,
  deleteTrendingSlide,
} from "../controllers/trending.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Public route
router.route("/").get(getTrendingData);

// Protected admin routes
router.use(authenticate);

router.route("/header").put(upsertTrendingHeader);
router.route("/admin/slides").get(getAllTrendingSlidesAdmin);
router.route("/slides").post(createTrendingSlide);
router.route("/slides/:id").put(updateTrendingSlide).delete(deleteTrendingSlide);

export default router;
