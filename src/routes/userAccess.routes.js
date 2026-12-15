import { Router } from "express";
import {
  getMyAccess,
  grantAccess,
  removeAccess,
} from "../controllers/userAccess.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.route("/").get(getMyAccess).post(grantAccess);
router.route("/:id").delete(removeAccess);

export default router;
