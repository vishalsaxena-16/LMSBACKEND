import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getCache, setCache, deleteCache } from "../utils/redis.js";

const TRENDING_CACHE_KEY = "trending:public";

const parseTopics = (topics) => {
  if (!topics) return [];
  if (Array.isArray(topics)) return topics;

  try {
    const parsed = JSON.parse(topics);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    return String(topics).split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
};

// Public: Get Trending header + active slides (Redis cached)
const getTrendingData = asyncHandler(async (req, res) => {
  const cached = await getCache(TRENDING_CACHE_KEY);
  if (cached) {
    return res.status(200).json(new ApiResponse(200, cached, "Trending data fetched from cache"));
  }

  const [header, slides] = await Promise.all([
    prisma.trendingHeader.findFirst(),
    prisma.trendingSlide.findMany({
      where: { isActive: true },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  const data = {
    header: header || {
      heading: "Trending",
      subHeading: "Latest and most Impactful Course that Combine Fresh Insights with real-world application.",
      highlightText: "Combine Fresh Insights",
    },
    slides,
  };

  await setCache(TRENDING_CACHE_KEY, data, 300);
  return res.status(200).json(new ApiResponse(200, data, "Trending data fetched successfully"));
});

// Admin: Create or update Trending header
const upsertTrendingHeader = asyncHandler(async (req, res) => {
  const { heading, subHeading, highlightText } = req.body;
  if (!heading || !subHeading) {
    throw new ApiError(400, "Heading and subHeading are required");
  }

  const existing = await prisma.trendingHeader.findFirst();
  const header = existing
    ? await prisma.trendingHeader.update({
        where: { id: existing.id },
        data: { heading, subHeading, highlightText },
      })
    : await prisma.trendingHeader.create({
        data: { heading, subHeading, highlightText },
      });

  await deleteCache(TRENDING_CACHE_KEY);
  return res.status(200).json(new ApiResponse(200, header, "Trending header updated successfully"));
});

// Admin: Get all slides
const getAllTrendingSlidesAdmin = asyncHandler(async (req, res) => {
  const slides = await prisma.trendingSlide.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return res.status(200).json(new ApiResponse(200, slides, "Trending slides fetched successfully"));
});

// Admin: Create slide
const createTrendingSlide = asyncHandler(async (req, res) => {
  const { badge, title, caption, description, gradient, topics, order, isActive } = req.body;
  if (!badge || !title || !caption || !description) {
    throw new ApiError(400, "Badge, title, caption, and description are required");
  }

  const slide = await prisma.trendingSlide.create({
    data: {
      badge,
      title,
      caption,
      description,
      gradient: gradient || "from-cyan-600/30 via-blue-600/10 to-black",
      topics: parseTopics(topics),
      order: order !== undefined ? parseInt(order, 10) : 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    },
  });

  await deleteCache(TRENDING_CACHE_KEY);
  return res.status(201).json(new ApiResponse(201, slide, "Trending slide created successfully"));
});

// Admin: Update slide
const updateTrendingSlide = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existing = await prisma.trendingSlide.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Trending slide not found");
  }

  const { badge, title, caption, description, gradient, topics, order, isActive } = req.body;

  const updated = await prisma.trendingSlide.update({
    where: { id },
    data: {
      badge,
      title,
      caption,
      description,
      gradient,
      topics: topics !== undefined ? parseTopics(topics) : undefined,
      order: order !== undefined ? parseInt(order, 10) : undefined,
      isActive,
    },
  });

  await deleteCache(TRENDING_CACHE_KEY);
  return res.status(200).json(new ApiResponse(200, updated, "Trending slide updated successfully"));
});

// Admin: Delete slide
const deleteTrendingSlide = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const existing = await prisma.trendingSlide.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Trending slide not found");
  }

  await prisma.trendingSlide.delete({ where: { id } });
  await deleteCache(TRENDING_CACHE_KEY);

  return res.status(200).json(new ApiResponse(200, {}, "Trending slide deleted successfully"));
});

export {
  getTrendingData,
  upsertTrendingHeader,
  getAllTrendingSlidesAdmin,
  createTrendingSlide,
  updateTrendingSlide,
  deleteTrendingSlide,
};
