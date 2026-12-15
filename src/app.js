import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import morgan from "morgan";

dotenv.config();

const app = express();
app.use(morgan("dev"));

const corsOrigins = [
  process.env.CORS_ORIGIN,
  process.env.CORS_ORIGIN_ADMIN,
].filter(Boolean);

app.use(
  cors({
    origin: corsOrigins.length > 0 ? corsOrigins : "*",
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(express.static("public"));
app.use(cookieParser());

// Routes import
import userRouter from "./routes/user.routes.js";
import trendingRouter from "./routes/trending.routes.js";
import storyRouter from "./routes/story.routes.js";
import faqRouter from "./routes/faq.routes.js";
import courseRouter from "./routes/course.routes.js";
import courseSectionRouter from "./routes/courseSection.routes.js";
import courseLessonRouter from "./routes/courseLesson.routes.js";
import blogRouter from "./routes/blog.routes.js";
import blogSuggestionRouter from "./routes/blogSuggestion.routes.js";
import productRouter from "./routes/product.routes.js";
import contactRouter from "./routes/contact.routes.js";
import profileRouter from "./routes/profile.routes.js";
import userAccessRouter from "./routes/userAccess.routes.js";
import wishlistRouter from "./routes/wishlist.routes.js";
import adminDashboardRouter from "./routes/adminDashboard.routes.js";
import adminStudentsRouter from "./routes/adminStudents.routes.js";

// Routes declaration
app.use("/api/users", userRouter);
app.use("/api/trending", trendingRouter);
app.use("/api/stories", storyRouter);
app.use("/api/faqs", faqRouter);
app.use("/api/courses", courseRouter);
app.use("/api/course-sections", courseSectionRouter);
app.use("/api/course-lessons", courseLessonRouter);
app.use("/api/blogs", blogRouter);
app.use("/api/blog-suggestions", blogSuggestionRouter);
app.use("/api/products", productRouter);
app.use("/api/contacts", contactRouter);
app.use("/api/profile", profileRouter);
app.use("/api/access", userAccessRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/admin/dashboard", adminDashboardRouter);
app.use("/api/admin/students", adminStudentsRouter);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: err.errors || [],
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
