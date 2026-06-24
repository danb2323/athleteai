import ApiError from "../utils/ApiError.js";

// Usage: router.get('/admin', requireAuth, requireRole('ADMIN'), handler)
export const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!allowedRoles.includes(req.user.role)) {
    return next(
      ApiError.forbidden(
        `This action requires one of the following roles: ${allowedRoles.join(", ")}`
      )
    );
  }
  next();
};
