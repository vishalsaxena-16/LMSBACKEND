import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createContactInquiry = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    throw new ApiError(400, "Name, email, subject, and message are required");
  }

  const inquiry = await prisma.contactInquiry.create({
    data: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, inquiry, "Message sent successfully"));
});

const getAllContactInquiries = asyncHandler(async (req, res) => {
  const { status, search } = req.query;

  const where = {};

  if (status && status.toLowerCase() !== "all") {
    where.status = status;
  }

  if (search && search.trim() !== "") {
    const term = search.trim();
    where.OR = [
      { name: { contains: term } },
      { email: { contains: term } },
      { subject: { contains: term } },
      { message: { contains: term } },
    ];
  }

  const inquiries = await prisma.contactInquiry.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  res
    .status(200)
    .json(new ApiResponse(200, inquiries, "Contact inquiries fetched successfully"));
});

const getContactInquiryById = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const inquiry = await prisma.contactInquiry.findUnique({ where: { id } });
  if (!inquiry) {
    throw new ApiError(404, "Contact inquiry not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, inquiry, "Contact inquiry fetched successfully"));
});

const updateContactInquiryStatus = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;

  if (!status) {
    throw new ApiError(400, "Status is required");
  }

  const existing = await prisma.contactInquiry.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Contact inquiry not found");
  }

  const updated = await prisma.contactInquiry.update({
    where: { id },
    data: { status },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Inquiry status updated successfully"));
});

const deleteContactInquiry = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.contactInquiry.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Contact inquiry not found");
  }

  await prisma.contactInquiry.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Contact inquiry deleted successfully"));
});

export {
  createContactInquiry,
  getAllContactInquiries,
  getContactInquiryById,
  updateContactInquiryStatus,
  deleteContactInquiry,
};
