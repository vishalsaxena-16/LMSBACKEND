import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  getUsers,
  deleteUser,
} from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/logout").post(logoutUser);

// Secured routes
router.route("/current-user").get(authenticate, getCurrentUser);
router.route("/all").get(authenticate, getUsers);
router.route("/:userId").delete(authenticate, deleteUser);

export default router;
