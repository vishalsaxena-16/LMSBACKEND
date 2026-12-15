import { Router } from "express";
import { getAdminDashboard } from "../controllers/adminDashboard.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);
router.route("/").get(getAdminDashboard);

export default router;
