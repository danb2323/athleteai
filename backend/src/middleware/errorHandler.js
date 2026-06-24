import ApiError from "../utils/ApiError.js";

// 404 fallback for unmatched routes.
export const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

// Central error handler — every thrown/forwarded error lands here so the
// API always returns a consistent { success, message, errors? } shape.
export const errorHandler = (err, req, res, next) => {
  if (err.code === "P2002") {
    // Prisma unique constraint violation
    return res.status(409).json({
      success: false,
      message: "A record with that value already exists",
    });
  }

  if (err.code === "P2025") {
    return res.status(404).json({
      success: false,
      message: "Record not found",
    });
  }

  const statusCode = err instanceof ApiError ? err.statusCode : err.statusCode || 500;
  const message = statusCode === 500 ? "Something went wrong on our end" : err.message;

  if (statusCode === 500) {
    console.error("[UNHANDLED ERROR]", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { errors: err.details } : {}),
  });
};
