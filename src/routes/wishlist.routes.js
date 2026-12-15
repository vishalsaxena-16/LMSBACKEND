import { Router } from "express";
import {
  getMyWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../controllers/wishlist.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.route("/").get(getMyWishlist).post(addToWishlist);
router.route("/:id").delete(removeFromWishlist);

export default router;
