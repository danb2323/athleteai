import prisma from "../lib/prisma.js";
import asyncHandler from "../utils/asyncHandler.js";

// Internal helper used by other controllers (support, AI, admin) to push
// an in-app notification. Not a route handler itself.
export const notifyUser = async (userId, { type, title, body, link }) => {
  return prisma.notification.create({ data: { userId, type, title, body, link } });
};

// GET /api/notifications
export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  res.json({ success: true, data: { notifications } });
});

// PATCH /api/notifications/:id/read
export const markRead = asyncHandler(async (req, res) => {
  const notification = await prisma.notification.update({
    where: { id: req.params.id },
    data: { isRead: true },
  });
  res.json({ success: true, data: { notification } });
});

// PATCH /api/notifications/read-all
export const markAllRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user.id, isRead: false },
    data: { isRead: true },
  });
  res.json({ success: true, message: "All notifications marked as read" });
});
