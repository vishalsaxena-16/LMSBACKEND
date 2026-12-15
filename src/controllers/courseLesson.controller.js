import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";

const createLesson = asyncHandler(async (req, res) => {
  const { sectionId, title, type, duration, isFree, videoUrl, fileUrl, order } =
    req.body;

  if (!sectionId || !title) {
    throw new ApiError(400, "Section ID and lesson title are required");
  }

  const sectionExists = await prisma.courseSection.findUnique({
    where: { id: parseInt(sectionId, 10) },
  });

  if (!sectionExists) {
    throw new ApiError(404, "Course section not found");
  }

  let uploadedFileUrl = fileUrl || null;
  let publicId = null;

  if (req.file) {
    const uploaded = await uploadOnCloudinary(req.file.path, "course-lessons");
    uploadedFileUrl = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const lesson = await prisma.courseLesson.create({
    data: {
      sectionId: parseInt(sectionId, 10),
      title: title.trim(),
      type: type || "video",
      duration,
      isFree: isFree === "true" || isFree === true,
      videoUrl,
      fileUrl: uploadedFileUrl,
      publicId,
      order: order !== undefined ? parseInt(order, 10) : 0,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, lesson, "Lesson created successfully"));
});

const updateLesson = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { title, type, duration, isFree, videoUrl, fileUrl, order } = req.body;

  const existing = await prisma.courseLesson.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Lesson not found");
  }

  let updatedFileUrl = fileUrl !== undefined ? fileUrl : existing.fileUrl;
  let publicId = existing.publicId;

  if (req.file) {
    if (existing.publicId) {
      await deleteOnCloudinary(existing.publicId, "auto");
    }

    const uploaded = await uploadOnCloudinary(req.file.path, "course-lessons");
    updatedFileUrl = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const updated = await prisma.courseLesson.update({
    where: { id },
    data: {
      title: title ? title.trim() : undefined,
      type,
      duration,
      isFree: isFree !== undefined ? isFree === "true" || isFree === true : undefined,
      videoUrl,
      fileUrl: updatedFileUrl,
      publicId,
      order: order !== undefined ? parseInt(order, 10) : undefined,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Lesson updated successfully"));
});

const deleteLesson = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.courseLesson.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Lesson not found");
  }

  if (existing.publicId) {
    await deleteOnCloudinary(existing.publicId, "auto");
  }

  await prisma.courseLesson.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Lesson deleted successfully"));
});

export {
  createLesson,
  updateLesson,
  deleteLesson,
};
