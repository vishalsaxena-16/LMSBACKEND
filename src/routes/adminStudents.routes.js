import { Router } from "express";
import {
  getAllEnrolledStudents,
  updateStudentEnrollment,
  removeStudentEnrollment,
} from "../controllers/adminStudents.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.route("/").get(getAllEnrolledStudents);
router.route("/:id").put(updateStudentEnrollment).delete(removeStudentEnrollment);

export default router;
