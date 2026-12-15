import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";
import { getCache, setCache, deleteCache } from "../utils/redis.js";

const COURSES_CACHE_KEY = "courses:public";

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

const parseHighlights = (highlights) => {
  if (!highlights) return [];
  if (Array.isArray(highlights)) return highlights;

  try {
    const parsed = JSON.parse(highlights);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    return String(highlights).split("\n").map((item) => item.trim()).filter(Boolean);
  }

  return [];
};

const createCourse = asyncHandler(async (req, res) => {
  const {
    title,
    category,
    description,
    badge,
    duration,
    students,
    rating,
    price,
    originalPrice,
    discount,
    validity,
    highlights,
    totalLessons,
    totalTests,
    totalAttachments,
    totalHours,
    order,
    slug: customSlug,
    image: imageUrlBody,
  } = req.body;

  if (!title || !description || !price) {
    throw new ApiError(400, "Title, description, and price are required");
  }

  let slug = generateSlug(customSlug || title);
  const slugExists = await prisma.course.findUnique({ where: { slug } });
  if (slugExists) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  let image = imageUrlBody || null;
  let publicId = null;

  if (req.file) {
    const uploaded = await uploadOnCloudinary(req.file.path, "courses");
    image = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const course = await prisma.course.create({
    data: {
      slug,
      title: title.trim(),
      category: category || "Web Dev",
      description: description.trim(),
      image,
      publicId,
      badge: badge || "LIVE BATCH",
      duration: duration || "4 Months",
      students: students || "1,000+",
      rating: rating ? parseFloat(rating) : 4.9,
      price,
      originalPrice,
      discount,
      validity: validity || "Valid for 1095 days",
      highlights: parseHighlights(highlights),
      totalLessons,
      totalTests,
      totalAttachments,
      totalHours,
      order: order ? parseInt(order, 10) : 0,
    },
  });

  await deleteCache(COURSES_CACHE_KEY);

  res
    .status(201)
    .json(new ApiResponse(201, course, "Course created successfully"));
});

const getAllCourses = asyncHandler(async (req, res) => {
  const { category, search, badge } = req.query;
  const hasFilters = Boolean(
    (category && category.toLowerCase() !== "all") || search || badge
  );

  if (!hasFilters) {
    const cached = await getCache(COURSES_CACHE_KEY);
    if (cached) {
      return res
        .status(200)
        .json(new ApiResponse(200, cached, "Courses fetched from cache"));
    }
  }

  const where = { isPublished: true };

  if (category && category.toLowerCase() !== "all") {
    where.category = category;
  }

  if (badge) {
    where.badge = badge;
  }

  if (search && search.trim() !== "") {
    where.OR = [
      { title: { contains: search.trim() } },
      { description: { contains: search.trim() } },
    ];
  }

  const [courses, categoryRows] = await Promise.all([
    prisma.course.findMany({
      where,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
    prisma.course.findMany({
      where: { isPublished: true },
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  const categories = ["All", ...categoryRows.map((c) => c.category)];
  const data = { courses, categories, total: courses.length };

  if (!hasFilters) {
    await setCache(COURSES_CACHE_KEY, data, 300);
  }

  res
    .status(200)
    .json(new ApiResponse(200, data, "Courses fetched successfully"));
});

const getCourseByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isNumeric = /^\d+$/.test(idOrSlug);

  const course = await prisma.course.findFirst({
    where: isNumeric ? { id: parseInt(idOrSlug, 10) } : { slug: idOrSlug },
    include: {
      sections: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!course) {
    throw new ApiError(404, "Course not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, course, "Course fetched successfully"));
});

const updateCourse = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.course.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Course not found");
  }

  let image = req.body.image !== undefined ? req.body.image : existing.image;
  let publicId = existing.publicId;

  if (req.file) {
    if (existing.publicId) {
      await deleteOnCloudinary(existing.publicId);
    }

    const uploaded = await uploadOnCloudinary(req.file.path, "courses");
    image = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const {
    title,
    category,
    description,
    badge,
    duration,
    students,
    rating,
    price,
    originalPrice,
    discount,
    validity,
    highlights,
    totalLessons,
    totalTests,
    totalAttachments,
    totalHours,
    order,
    isPublished,
  } = req.body;

  const updated = await prisma.course.update({
    where: { id },
    data: {
      title,
      category,
      description,
      image,
      publicId,
      badge,
      duration,
      students,
      rating: rating !== undefined ? parseFloat(rating) : undefined,
      price,
      originalPrice,
      discount,
      validity,
      highlights: highlights !== undefined ? parseHighlights(highlights) : undefined,
      totalLessons,
      totalTests,
      totalAttachments,
      totalHours,
      order: order !== undefined ? parseInt(order, 10) : undefined,
      isPublished:
        isPublished !== undefined
          ? isPublished === "true" || isPublished === true
          : undefined,
    },
  });

  await deleteCache(COURSES_CACHE_KEY);

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Course updated successfully"));
});

const deleteCourse = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.course.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Course not found");
  }

  if (existing.publicId) {
    await deleteOnCloudinary(existing.publicId);
  }

  await prisma.course.delete({ where: { id } });
  await deleteCache(COURSES_CACHE_KEY);

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Course deleted successfully"));
});

export {
  createCourse,
  getAllCourses,
  getCourseByIdOrSlug,
  updateCourse,
  deleteCourse,
};
