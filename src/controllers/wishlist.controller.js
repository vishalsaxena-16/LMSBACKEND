import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getMyWishlist = asyncHandler(async (req, res) => {
  const items = await prisma.wishlist.findMany({
    where: { userId: req.user.id },
    include: {
      course: true,
      product: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = items
    .map((entry) => {
      if (entry.course) {
        return {
          wishlistId: entry.id,
          id: entry.course.slug,
          courseId: entry.course.id,
          type: "course",
          title: entry.course.title,
          image: entry.course.image,
          badge: entry.course.badge,
          rating: String(entry.course.rating),
          duration: entry.course.duration,
          price: entry.course.price,
          originalPrice: entry.course.originalPrice,
        };
      }

      if (entry.product) {
        return {
          wishlistId: entry.id,
          id: `prod-${entry.product.id}`,
          productId: entry.product.id,
          type: "product",
          title: entry.product.title,
          badge: entry.product.type,
          meta: entry.product.format,
        };
      }

      return null;
    })
    .filter(Boolean);

  res
    .status(200)
    .json(new ApiResponse(200, formatted, "Wishlist fetched successfully"));
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { courseId, productId } = req.body;

  if (!courseId && !productId) {
    throw new ApiError(400, "Course ID or Product ID is required");
  }

  if (courseId) {
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_courseId: {
          userId: req.user.id,
          courseId: parseInt(courseId, 10),
        },
      },
    });
    if (existing) {
      return res
        .status(200)
        .json(new ApiResponse(200, existing, "Already in wishlist"));
    }
  }

  if (productId) {
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId: parseInt(productId, 10),
        },
      },
    });
    if (existing) {
      return res
        .status(200)
        .json(new ApiResponse(200, existing, "Already in wishlist"));
    }
  }

  const item = await prisma.wishlist.create({
    data: {
      userId: req.user.id,
      courseId: courseId ? parseInt(courseId, 10) : null,
      productId: productId ? parseInt(productId, 10) : null,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, item, "Added to wishlist successfully"));
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.wishlist.findFirst({
    where: { id, userId: req.user.id },
  });

  if (!existing) {
    throw new ApiError(404, "Wishlist item not found");
  }

  await prisma.wishlist.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Removed from wishlist successfully"));
});

export {
  getMyWishlist,
  addToWishlist,
  removeFromWishlist,
};
