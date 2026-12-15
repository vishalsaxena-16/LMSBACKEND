import prisma from "../prismaClient.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary, deleteOnCloudinary } from "../utils/cloudinary.js";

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

const createProduct = asyncHandler(async (req, res) => {
  const {
    title,
    type,
    category,
    description,
    format,
    downloads,
    highlights,
    link,
    fileUrl: fileUrlBody,
    image,
    isPublished,
  } = req.body;

  if (!title || !description) {
    throw new ApiError(400, "Title and description are required");
  }

  let fileUrl = fileUrlBody || null;
  let publicId = null;

  if (req.file) {
    const uploaded = await uploadOnCloudinary(req.file.path, "products", "auto");
    fileUrl = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const product = await prisma.product.create({
    data: {
      title: title.trim(),
      type: type || "Cheat Sheet",
      category: category || "Architecture & Scalability",
      description: description.trim(),
      format: format || "PDF Document",
      downloads: downloads || "0+",
      highlights: parseHighlights(highlights),
      link,
      fileUrl,
      image,
      publicId,
      isPublished:
        isPublished !== undefined
          ? isPublished === "true" || isPublished === true
          : true,
    },
  });

  res
    .status(201)
    .json(new ApiResponse(201, product, "Product created successfully"));
});

const getAllProducts = asyncHandler(async (req, res) => {
  const { type, category, search } = req.query;

  const where = { isPublished: true };

  if (type && type.toLowerCase() !== "all") {
    where.type = type;
  }

  if (category && category.toLowerCase() !== "all") {
    where.category = category;
  }

  if (search && search.trim() !== "") {
    where.OR = [
      { title: { contains: search.trim() } },
      { description: { contains: search.trim() } },
    ];
  }

  const [products, typeRows, categoryRows] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { isPublished: true },
      select: { type: true },
      distinct: ["type"],
    }),
    prisma.product.findMany({
      where: { isPublished: true },
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        products,
        types: ["All", ...typeRows.map((t) => t.type)],
        categories: ["All", ...categoryRows.map((c) => c.category)],
        total: products.length,
      },
      "Products fetched successfully"
    )
  );
});

const getProductById = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  res
    .status(200)
    .json(new ApiResponse(200, product, "Product fetched successfully"));
});

const updateProduct = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Product not found");
  }

  let fileUrl = req.body.fileUrl !== undefined ? req.body.fileUrl : existing.fileUrl;
  let publicId = existing.publicId;

  if (req.file) {
    if (existing.publicId) {
      await deleteOnCloudinary(existing.publicId, "auto");
    }

    const uploaded = await uploadOnCloudinary(req.file.path, "products", "auto");
    fileUrl = uploaded?.secure_url;
    publicId = uploaded?.public_id;
  }

  const {
    title,
    type,
    category,
    description,
    format,
    downloads,
    highlights,
    link,
    image,
    isPublished,
  } = req.body;

  const updated = await prisma.product.update({
    where: { id },
    data: {
      title,
      type,
      category,
      description,
      format,
      downloads,
      highlights: highlights !== undefined ? parseHighlights(highlights) : undefined,
      link,
      fileUrl,
      image,
      publicId,
      isPublished:
        isPublished !== undefined
          ? isPublished === "true" || isPublished === true
          : undefined,
    },
  });

  res
    .status(200)
    .json(new ApiResponse(200, updated, "Product updated successfully"));
});

const deleteProduct = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, "Product not found");
  }

  if (existing.publicId) {
    await deleteOnCloudinary(existing.publicId, "auto");
  }

  await prisma.product.delete({ where: { id } });

  res
    .status(200)
    .json(new ApiResponse(200, {}, "Product deleted successfully"));
});

export {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
