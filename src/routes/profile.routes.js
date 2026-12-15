import { Router } from "express";
import {
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/profile.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.route("/").get(getProfile).put(updateProfile);
router.route("/password").put(changePassword);

export default router;
