import { Router } from "express";
import {
  createFaq,
  getAllFaqs,
  getFaqById,
  updateFaq,
  deleteFaq,
} from "../controllers/faq.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Public routes
router.route("/").get(getAllFaqs);
router.route("/:id").get(getFaqById);

// Protected admin routes
router.use(authenticate);

router.route("/").post(createFaq);
router.route("/:id").put(updateFaq).delete(deleteFaq);

export default router;
