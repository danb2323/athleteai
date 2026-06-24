import { verifyAccessToken } from "../services/token.service.js";
import ApiError from "../utils/ApiError.js";
import prisma from "../lib/prisma.js";

// Verifies the bearer access token and attaches a lightweight `req.user`.
// Confirms the user still exists & is active so a deleted/disabled account
// can't keep using a token issued before deactivation.
export const requireAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) throw ApiError.unauthorized("Missing access token");

    const payload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      throw ApiError.unauthorized("Account not found or disabled");
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(ApiError.unauthorized("Access token expired"));
    }
    if (err.name === "JsonWebTokenError") {
      return next(ApiError.unauthorized("Invalid access token"));
    }
    next(err);
  }
};

// Attaches req.user if a valid token is present, but never blocks the
// request. Useful for endpoints with optional personalization.
export const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return next();
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, isActive: true },
    });
    if (user?.isActive) req.user = user;
    next();
  } catch {
    next();
  }
};
