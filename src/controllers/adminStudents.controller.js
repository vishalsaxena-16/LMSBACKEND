import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getAllEnrolledStudents = asyncHandler(async (req, res) => {
  const { status, search } = req.query;

  const where = { courseId: { not: null } };

  if (status && status.toLowerCase() !== "all") {
    where.status = status;
  }

  if (search && search.trim() !== "") {
    const term = search.trim();
    where.OR = [
      { user: { name: { contains: term } } },
      { user: { email: { contains: term } } },
      { course: { title: { contains: term } } },
    ];
  }

  const enrollments = await prisma.userAccess.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      course: { select: { id: true, title: true, slug: true, price: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const students = enrollments.map((item) => ({
    id: item.id,
    userId: item.user?.id,
    name: item.user?.name,
    email: item.user?.email,
    phone: item.user?.phone,
    course: item.course?.title,
    courseId: item.course?.id,
    enrolledDate: item.createdAt,
    progress: item.progress,
    feesPaid: item.feesPaid || item.course?.price,
    status: item.status,
  }));

  res
    .status(200)
    .json(new ApiResponse(200, students, "Enrolled students fetched successfully"));
});

const updateStudentEnrollment = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { progress, status } = req.body;

  const existing = await prisma.userAccess.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Enrollment record not found");
  }

  const updated = await prisma.userAccess.update({
    where: { id },
    data: {
      progress: progress !== undefined ? parseInt(progress, 10) : undefined,
      status,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Student enrollment updated successfully"));
});

const removeStudentEnrollment = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.userAccess.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Enrollment record not found");
  }

  await prisma.userAccess.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Student enrollment removed successfully"));
});

export {
  getAllEnrolledStudents,
  updateStudentEnrollment,
  removeStudentEnrollment,
};
