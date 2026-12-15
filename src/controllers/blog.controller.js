import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";
import { getCache, setCache, deleteCache } from "../utils/redis.js";

const BLOGS_CACHE_KEY = "blogs:public";

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

const createBlog = asyncHandler(async (req, res) => {
  const {
    title,
    category,
    readTime,
    date,
    author,
    authorRole,
    authorAvatar,
    excerpt,
    content,
    slug: customSlug,
    image: imageUrlBody,
    isPublished,
  } = req.body;

  if (!title || !author || !excerpt || !content) {
    throw new ApiError(400, "Title, author, excerpt, and content are required");
  }

  let slug = generateSlug(customSlug || title);
  const slugExists = await prisma.blog.findUnique({ where: { slug } });
  if (slugExists) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  let image = imageUrlBody || null;
  let publicId = null;

  if (req.file) {
    const uploaded = await uploadOnCloudinary(req.file.path, "blogs");
    image = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const blog = await prisma.blog.create({
    data: {
      slug,
      title: title.trim(),
      category: category || "React 19 & Next.js",
      readTime: readTime || "5 min read",
      date:
        date ||
        new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
      author: author.trim(),
      authorRole,
      authorAvatar,
      excerpt: excerpt.trim(),
      content,
      image,
      publicId,
      isPublished:
        isPublished !== undefined
          ? isPublished === "true" || isPublished === true
          : true,
    },
  });

  await deleteCache(BLOGS_CACHE_KEY);

  res
    .status(201)
    .json(new ApiResponse(201, blog, "Blog created successfully"));
});

const getAllBlogs = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const hasFilters = Boolean(
    (category && category.toLowerCase() !== "all") || search
  );

  if (!hasFilters) {
    const cached = await getCache(BLOGS_CACHE_KEY);
    if (cached) {
      return res
        .status(200)
        .json(new ApiResponse(200, cached, "Blogs fetched from cache"));
    }
  }

  const where = { isPublished: true };

  if (category && category.toLowerCase() !== "all") {
    where.category = category;
  }

  if (search && search.trim() !== "") {
    where.OR = [
      { title: { contains: search.trim() } },
      { author: { contains: search.trim() } },
      { excerpt: { contains: search.trim() } },
    ];
  }

  const [blogs, categoryRows] = await Promise.all([
    prisma.blog.findMany({
      where,
      orderBy: { createdAt: "desc" },
    }),
    prisma.blog.findMany({
      where: { isPublished: true },
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  const categories = ["All", ...categoryRows.map((b) => b.category)];
  const data = { blogs, categories, total: blogs.length };

  if (!hasFilters) {
    await setCache(BLOGS_CACHE_KEY, data, 300);
  }

  res
    .status(200)
    .json(new ApiResponse(200, data, "Blogs fetched successfully"));
});

const getBlogByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isNumeric = /^\d+$/.test(idOrSlug);

  const blog = await prisma.blog.findFirst({
    where: isNumeric ? { id: parseInt(idOrSlug, 10) } : { slug: idOrSlug },
  });

  if (!blog) {
    throw new ApiError(404, "Blog not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, blog, "Blog fetched successfully"));
});

const updateBlog = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.blog.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Blog not found");
  }

  let image = req.body.image !== undefined ? req.body.image : existing.image;
  let publicId = existing.publicId;

  if (req.file) {
    if (existing.publicId) {
      await deleteOnCloudinary(existing.publicId);
    }

    const uploaded = await uploadOnCloudinary(req.file.path, "blogs");
    image = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const {
    title,
    category,
    readTime,
    date,
    author,
    authorRole,
    authorAvatar,
    excerpt,
    content,
    isPublished,
  } = req.body;

  const updated = await prisma.blog.update({
    where: { id },
    data: {
      title,
      category,
      readTime,
      date,
      author,
      authorRole,
      authorAvatar,
      excerpt,
      content,
      image,
      publicId,
      isPublished:
        isPublished !== undefined
          ? isPublished === "true" || isPublished === true
          : undefined,
    },
  });

  await deleteCache(BLOGS_CACHE_KEY);

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Blog updated successfully"));
});

const deleteBlog = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.blog.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Blog not found");
  }

  if (existing.publicId) {
    await deleteOnCloudinary(existing.publicId);
  }

  await prisma.blog.delete({ where: { id } });
  await deleteCache(BLOGS_CACHE_KEY);

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Blog deleted successfully"));
});

export {
  createBlog,
  getAllBlogs,
  getBlogByIdOrSlug,
  updateBlog,
  deleteBlog,
};
