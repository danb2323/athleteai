import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { notifyUser } from "./notification.controller.js";

const isStaff = (role) => role === "ADMIN";

// POST /api/support/tickets
export const createTicket = asyncHandler(async (req, res) => {
  const { subject, category, priority, message } = req.body;

  const ticket = await prisma.supportTicket.create({
    data: {
      ownerId: req.user.id,
      subject,
      category: category || "GENERAL",
      priority: priority || "MEDIUM",
      messages: {
        create: { senderId: req.user.id, senderType: "USER", body: message },
      },
    },
    include: { messages: true },
  });

  res.status(201).json({ success: true, message: "Ticket created", data: { ticket } });
});

// GET /api/support/tickets
// Athletes/coaches see only their own tickets; admins see everything
// (optionally filtered by status).
export const listTickets = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const where = {
    ...(isStaff(req.user.role) ? {} : { ownerId: req.user.id }),
    ...(status ? { status } : {}),
  };

  const tickets = await prisma.supportTicket.findMany({
    where,
    include: {
      owner: { select: { id: true, email: true, profile: true } },
      _count: { select: { messages: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  res.json({ success: true, data: { tickets } });
});

// GET /api/support/tickets/:id
export const getTicket = asyncHandler(async (req, res) => {
  const ticket = await prisma.supportTicket.findUnique({
    where: { id: req.params.id },
    include: {
      owner: { select: { id: true, email: true, profile: true } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { id: true, profile: true, role: true } } } },
    },
  });
  if (!ticket) throw ApiError.notFound("Ticket not found");
  if (!isStaff(req.user.role) && ticket.ownerId !== req.user.id) {
    throw ApiError.forbidden("You can only view your own tickets");
  }
  res.json({ success: true, data: { ticket } });
});

// POST /api/support/tickets/:id/messages
export const replyToTicket = asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message?.trim()) throw ApiError.badRequest("Message body is required");

  const ticket = await prisma.supportTicket.findUnique({ where: { id: req.params.id } });
  if (!ticket) throw ApiError.notFound("Ticket not found");
  if (!isStaff(req.user.role) && ticket.ownerId !== req.user.id) {
    throw ApiError.forbidden("You can only reply to your own tickets");
  }

  const reply = await prisma.message.create({
    data: {
      ticketId: ticket.id,
      senderId: req.user.id,
      senderType: isStaff(req.user.role) ? "ADMIN" : "USER",
      body: message,
    },
  });

  // Re-opens a resolved ticket if the owner replies again; reflects status
  // forward if staff are actively responding.
  await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: {
      status: isStaff(req.user.role) ? "IN_PROGRESS" : ticket.status === "RESOLVED" ? "OPEN" : ticket.status,
      updatedAt: new Date(),
    },
  });

  if (isStaff(req.user.role) && ticket.ownerId !== req.user.id) {
    await notifyUser(ticket.ownerId, {
      type: "SUPPORT",
      title: "New reply on your support ticket",
      body: `Support replied to "${ticket.subject}"`,
      link: `/support/${ticket.id}`,
    });
  }

  res.status(201).json({ success: true, message: "Reply sent", data: { reply } });
});

// PATCH /api/support/tickets/:id   (admin: status, priority, assignee)
export const updateTicket = asyncHandler(async (req, res) => {
  if (!isStaff(req.user.role)) throw ApiError.forbidden("Only admins can update ticket metadata");

  const { status, priority, assigneeId } = req.body;
  const ticket = await prisma.supportTicket.update({
    where: { id: req.params.id },
    data: {
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(assigneeId !== undefined ? { assigneeId } : {}),
      ...(status === "CLOSED" ? { closedAt: new Date() } : {}),
    },
  });

  res.json({ success: true, message: "Ticket updated", data: { ticket } });
});

// PATCH /api/support/tickets/:id/close
export const closeTicket = asyncHandler(async (req, res) => {
  const ticket = await prisma.supportTicket.findUnique({ where: { id: req.params.id } });
  if (!ticket) throw ApiError.notFound("Ticket not found");
  if (!isStaff(req.user.role) && ticket.ownerId !== req.user.id) {
    throw ApiError.forbidden();
  }

  const updated = await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: { status: "CLOSED", closedAt: new Date() },
  });

  res.json({ success: true, message: "Ticket closed", data: { ticket: updated } });
});
