import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createSuggestion = asyncHandler(async (req, res) => {
  const { topicName, topicArea, userName, userEmail, referenceLink, message } = req.body;

  if (!topicName || !topicArea) {
    throw new ApiError(400, "Topic name and topic area are required");
  }

  const suggestion = await prisma.blogSuggestion.create({
    data: {
      topicName: topicName.trim(),
      topicArea: topicArea.trim(),
      userName: userName?.trim(),
      userEmail: userEmail?.trim().toLowerCase(),
      referenceLink,
      message,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, suggestion, "Article suggestion submitted successfully"));
});

const getAllSuggestions = asyncHandler(async (req, res) => {
  const { status, search } = req.query;

  const where = {};

  if (status && status.toLowerCase() !== "all") {
    where.status = status;
  }

  if (search && search.trim() !== "") {
    const term = search.trim();
    where.OR = [
      { topicName: { contains: term } },
      { topicArea: { contains: term } },
      { userName: { contains: term } },
      { userEmail: { contains: term } },
      { message: { contains: term } },
    ];
  }

  const suggestions = await prisma.blogSuggestion.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  res
    .status(200)
    .json(new ApiResponse(200, suggestions, "Article suggestions fetched successfully"));
});

const updateSuggestionStatus = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;

  const existing = await prisma.blogSuggestion.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Suggestion not found");
  }

  const updated = await prisma.blogSuggestion.update({
    where: { id },
    data: { status },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Suggestion status updated successfully"));
});

const deleteSuggestion = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.blogSuggestion.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Suggestion not found");
  }

  await prisma.blogSuggestion.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Suggestion deleted successfully"));
});


export {
  createSuggestion,
  getAllSuggestions,
  updateSuggestionStatus,
  deleteSuggestion,
};
