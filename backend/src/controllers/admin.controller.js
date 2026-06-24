import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/admin/overview
// High-level platform usage numbers for the admin dashboard landing view.
export const getOverview = asyncHandler(async (req, res) => {
  const [userCount, athleteCount, coachCount, matchCount, openTickets, totalTickets, aiConversations] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "ATHLETE" } }),
      prisma.user.count({ where: { role: "COACH" } }),
      prisma.match.count(),
      prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      prisma.supportTicket.count(),
      prisma.aIConversation.count(),
    ]);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newUsersThisWeek = await prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } });
  const matchesThisWeek = await prisma.match.count({ where: { createdAt: { gte: sevenDaysAgo } } });

  res.json({
    success: true,
    data: {
      users: { total: userCount, athletes: athleteCount, coaches: coachCount, newThisWeek: newUsersThisWeek },
      matchesLogged: { total: matchCount, thisWeek: matchesThisWeek },
      support: { open: openTickets, total: totalTickets },
      aiConversations,
    },
  });
});

// PATCH /api/admin/users/:id/role
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["ATHLETE", "COACH", "ADMIN"].includes(role)) throw ApiError.badRequest("Invalid role");

  const user = await prisma.user.update({ where: { id: req.params.id }, data: { role } });
  res.json({ success: true, message: "Role updated", data: { user } });
});

// PATCH /api/admin/users/:id/status
export const setUserActive = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { isActive: Boolean(isActive) } });
  res.json({ success: true, message: isActive ? "User reactivated" : "User disabled", data: { user } });
});

// DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) throw ApiError.badRequest("You cannot delete your own admin account");
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "User deleted" });
});

// GET /api/admin/support/tickets  — full visibility across the platform
export const getAllTickets = asyncHandler(async (req, res) => {
  const { status, priority } = req.query;
  const tickets = await prisma.supportTicket.findMany({
    where: { ...(status ? { status } : {}), ...(priority ? { priority } : {}) },
    include: { owner: { select: { email: true, profile: true } }, _count: { select: { messages: true } } },
    orderBy: { updatedAt: "desc" },
  });
  res.json({ success: true, data: { tickets } });
});
