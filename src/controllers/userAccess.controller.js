import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getMyAccess = asyncHandler(async (req, res) => {
  const accessList = await prisma.userAccess.findMany({
    where: { userId: req.user.id },
    include: {
      course: true,
      product: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = accessList
    .map((entry) => {
      if (entry.course) {
        return {
          accessId: entry.id,
          id: entry.course.slug,
          courseId: entry.course.id,
          type: "course",
          title: entry.course.title,
          image: entry.course.image,
          badge: entry.course.badge,
          rating: String(entry.course.rating),
          meta: entry.course.duration,
          ctaText: "Continue",
          ctaLink: `/course/${entry.course.slug}`,
        };
      }

      if (entry.product) {
        return {
          accessId: entry.id,
          id: `prod-${entry.product.id}`,
          productId: entry.product.id,
          type: "product",
          title: entry.product.title,
          badge: entry.product.type,
          meta: entry.product.format,
          ctaText: "Download",
          ctaLink: entry.product.fileUrl || entry.product.link || "#",
        };
      }

      return null;
    })
    .filter(Boolean);

  res
    .status(200)
    .json(new ApiResponse(200, formatted, "My access fetched successfully"));
});

const grantAccess = asyncHandler(async (req, res) => {
  const { courseId, productId } = req.body;

  if (!courseId && !productId) {
    throw new ApiError(400, "Course ID or Product ID is required");
  }

  if (courseId) {
    const existing = await prisma.userAccess.findUnique({
      where: {
        userId_courseId: {
          userId: req.user.id,
          courseId: parseInt(courseId, 10),
        },
      },
    });
    if (existing) {
      throw new ApiError(409, "You already have access to this course");
    }
  }

  if (productId) {
    const existing = await prisma.userAccess.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: parseInt(productId, 10),
        },
      },
    });
    if (existing) {
      throw new ApiError(409, "You already have access to this product");
    }
  }

  const access = await prisma.userAccess.create({
    data: {
      userId: req.user.id,
      courseId: courseId ? parseInt(courseId, 10) : null,
      productId: productId ? parseInt(productId, 10) : null,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, access, "Access granted successfully"));
});

const removeAccess = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.userAccess.findFirst({
    where: { id, userId: req.user.id },
  });

  if (!existing) {
    throw new ApiError(404, "Access record not found");
  }

  await prisma.userAccess.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Access removed successfully"));
});

export {
  getMyAccess,
  grantAccess,
  removeAccess,
};
