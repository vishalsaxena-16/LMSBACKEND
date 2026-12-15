import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";

const createStory = asyncHandler(async (req, res) => {
  const { name, quote, rating, image: imageUrlBody, isActive } = req.body;

  if (!name || !quote) {
    throw new ApiError(400, "Name and quote are required");
  }

  let image = imageUrlBody || null;
  let publicId = null;

  if (req.file) {
    const uploaded = await uploadOnCloudinary(req.file.path, "stories");
    image = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const parsedRating = rating ? Math.min(Math.max(parseInt(rating, 10), 1), 5) : 5;

  const story = await prisma.successStory.create({
    data: {
      name: name.trim(),
      quote: quote.trim(),
      rating: parsedRating,
      image,
      publicId,
      isActive: isActive !== undefined ? isActive === "true" || isActive === true : true,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, story, "Success story created successfully"));
});

const getAllStories = asyncHandler(async (req, res) => {
  const stories = await prisma.successStory.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  res
    .status(200)
    .json(new ApiResponse(200, stories, "Success stories fetched successfully"));
});

const getStoryById = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const story = await prisma.successStory.findUnique({
    where: { id },
  });

  if (!story) {
    throw new ApiError(404, "Success story not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, story, "Success story fetched successfully"));
});

const updateStory = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name, quote, rating, image: imageUrlBody, isActive } = req.body;

  const existing = await prisma.successStory.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new ApiError(404, "Success story not found");
  }

  let image = imageUrlBody !== undefined ? imageUrlBody : existing.image;
  let publicId = existing.publicId;

  if (req.file) {
    if (existing.publicId) {
      await deleteOnCloudinary(existing.publicId);
    }

    const uploaded = await uploadOnCloudinary(req.file.path, "stories");
    image = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const updatedStory = await prisma.successStory.update({
    where: { id },
    data: {
      name: name ? name.trim() : undefined,
      quote: quote ? quote.trim() : undefined,
      rating: rating ? Math.min(Math.max(parseInt(rating, 10), 1), 5) : undefined,
      image,
      publicId,
      isActive: isActive !== undefined ? isActive === "true" || isActive === true : undefined,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updatedStory, "Success story updated successfully"));
});

const deleteStory = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.successStory.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new ApiError(404, "Success story not found");
  }

  if (existing.publicId) {
    await deleteOnCloudinary(existing.publicId);
  }

  await prisma.successStory.delete({
    where: { id },
  });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Success story deleted successfully"));
});

export {
  createStory,
  getAllStories,
  getStoryById,
  updateStory,
  deleteStory,
};
