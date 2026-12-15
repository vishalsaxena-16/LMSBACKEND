import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createSection = asyncHandler(async (req, res) => {
  const {
    courseId,
    sectionNumber,
    title,
    lessonsCount,
    attachmentsCount,
    trialBadge,
    order,
  } = req.body;

  if (!courseId || !title) {
    throw new ApiError(400, "Course ID and section title are required");
  }

  const courseExists = await prisma.course.findUnique({
    where: { id: parseInt(courseId, 10) },
  });

  if (!courseExists) {
    throw new ApiError(404, "Course not found");
  }

  const section = await prisma.courseSection.create({
    data: {
      courseId: parseInt(courseId, 10),
      sectionNumber: sectionNumber || "01",
      title: title.trim(),
      lessonsCount,
      attachmentsCount,
      trialBadge,
      order: order !== undefined ? parseInt(order, 10) : 0,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, section, "Section created successfully"));
});

const getSectionsByCourse = asyncHandler(async (req, res) => {
  const courseId = parseInt(req.params.courseId, 10);

  const sections = await prisma.courseSection.findMany({
    where: { courseId },
    orderBy: { order: "asc" },
    include: {
      lessons: {
        orderBy: { order: "asc" },
      },
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, sections, "Sections fetched successfully"));
});

const updateSection = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { sectionNumber, title, lessonsCount, attachmentsCount, trialBadge, order } =
    req.body;

  const existing = await prisma.courseSection.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Section not found");
  }

  const updated = await prisma.courseSection.update({
    where: { id },
    data: {
      sectionNumber,
      title: title ? title.trim() : undefined,
      lessonsCount,
      attachmentsCount,
      trialBadge,
      order: order !== undefined ? parseInt(order, 10) : undefined,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Section updated successfully"));
});

const deleteSection = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.courseSection.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Section not found");
  }

  await prisma.courseSection.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Section deleted successfully"));
});

export {
  createSection,
  getSectionsByCourse,
  updateSection,
  deleteSection,
};
