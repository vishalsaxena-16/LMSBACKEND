import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createFaq = asyncHandler(async (req, res) => {
  const { question, answer, order, isActive } = req.body;

  if (!question || !answer) {
    throw new ApiError(400, "Question and answer are required");
  }

  const faq = await prisma.fAQ.create({
    data: {
      question: question.trim(),
      answer: answer.trim(),
      order: order !== undefined ? parseInt(order, 10) : 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, faq, "FAQ created successfully"));
});

const getAllFaqs = asyncHandler(async (req, res) => {
  const faqs = await prisma.fAQ.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  res
    .status(200)
    .json(new ApiResponse(200, faqs, "FAQs fetched successfully"));
});

const getFaqById = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const faq = await prisma.fAQ.findUnique({
    where: { id },
  });

  if (!faq) {
    throw new ApiError(404, "FAQ not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, faq, "FAQ fetched successfully"));
});

const updateFaq = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { question, answer, order, isActive } = req.body;

  const existing = await prisma.fAQ.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new ApiError(404, "FAQ not found");
  }

  const updatedFaq = await prisma.fAQ.update({
    where: { id },
    data: {
      question: question ? question.trim() : undefined,
      answer: answer ? answer.trim() : undefined,
      order: order !== undefined ? parseInt(order, 10) : undefined,
      isActive,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updatedFaq, "FAQ updated successfully"));
});

const deleteFaq = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.fAQ.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new ApiError(404, "FAQ not found");
  }

  await prisma.fAQ.delete({
    where: { id },
  });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "FAQ deleted successfully"));
});

export {
  createFaq,
  getAllFaqs,
  getFaqById,
  updateFaq,
  deleteFaq,
};
