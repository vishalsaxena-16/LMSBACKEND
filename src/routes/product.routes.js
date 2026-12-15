import { Router } from "express";
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public routes
router.route("/").get(getAllProducts);
router.route("/:id").get(getProductById);

// Protected admin routes
router.use(authenticate);

router.route("/").post(upload.single("file"), createProduct);
router.route("/:id").put(upload.single("file"), updateProduct).delete(deleteProduct);

export default router;
