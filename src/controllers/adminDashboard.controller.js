import prisma from "../prismaClient.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalCourses,
    totalProducts,
    totalBlogs,
    totalStudents,
    totalEnrollments,
    totalInquiries,
    pendingArticleRequests,
    recentEnrollments,
    coursesWithCounts,
  ] = await Promise.all([
    prisma.course.count(),
    prisma.product.count(),
    prisma.blog.count(),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.userAccess.count(),
    prisma.contactInquiry.count(),
    prisma.blogSuggestion.count({ where: { status: "PENDING" } }),
    prisma.userAccess.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, title: true, price: true } },
        product: { select: { id: true, title: true } },
      },
    }),
    prisma.course.findMany({
      take: 5,
      orderBy: { order: "asc" },
      select: {
        id: true,
        title: true,
        badge: true,
        _count: { select: { userAccess: true } },
      },
    }),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        stats: {
          totalCourses,
          totalProducts,
          totalBlogs,
          totalStudents,
          totalEnrollments,
          totalInquiries,
          pendingArticleRequests,
        },
        recentEnrollments,
        coursesWithCounts,
      },
      "Admin dashboard data fetched successfully"
    )
  );
});

export { getAdminDashboard };
