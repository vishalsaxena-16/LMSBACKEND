import { Router } from "express";
import {
  createContactInquiry,
  getAllContactInquiries,
  getContactInquiryById,
  updateContactInquiryStatus,
  deleteContactInquiry,
} from "../controllers/contact.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Public route (About page contact form)
router.route("/").post(createContactInquiry);

// Protected admin routes
router.use(authenticate);

router.route("/").get(getAllContactInquiries);
router
  .route("/:id")
  .get(getContactInquiryById)
  .put(updateContactInquiryStatus)
  .delete(deleteContactInquiry);

export default router;
