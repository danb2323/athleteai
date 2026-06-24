import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// PATCH /api/users/me/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await prisma.profile.update({
    where: { userId: req.user.id },
    data: req.body,
  });
  res.json({ success: true, message: "Profile updated", data: { profile } });
});

// PATCH /api/users/me/password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    throw ApiError.badRequest("currentPassword and a newPassword (min 8 chars) are required");
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw ApiError.unauthorized("Current password is incorrect");

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

  res.json({ success: true, message: "Password changed" });
});

// GET /api/users/:id  (coach/admin viewing an athlete's public profile)
export const getUserById = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      profile: true,
    },
  });
  if (!user) throw ApiError.notFound("User not found");
  res.json({ success: true, data: { user } });
});

// GET /api/users  (coach/admin: list athletes, optionally filtered)
export const listUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;

  const where = {
    ...(role ? { role } : {}),
    ...(search
      ? {
          OR: [
            { email: { contains: search, mode: "insensitive" } },
            { profile: { firstName: { contains: search, mode: "insensitive" } } },
            { profile: { lastName: { contains: search, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: { id: true, email: true, role: true, isActive: true, createdAt: true, profile: true },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where }),
  ]);

  res.json({
    success: true,
    data: { users, total, page: Number(page), limit: Number(limit) },
  });
});
