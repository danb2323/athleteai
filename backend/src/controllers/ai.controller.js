import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getCoachReply, generateConversationTitle } from "../services/ai/aiService.js";

// GET /api/ai/conversations
export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await prisma.aIConversation.findMany({
    where: { userId: req.user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, intent: true, createdAt: true, updatedAt: true },
  });
  res.json({ success: true, data: { conversations } });
});

// GET /api/ai/conversations/:id
export const getConversation = asyncHandler(async (req, res) => {
  const conversation = await prisma.aIConversation.findUnique({
    where: { id: req.params.id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!conversation || conversation.userId !== req.user.id) {
    throw ApiError.notFound("Conversation not found");
  }
  res.json({ success: true, data: { conversation } });
});

// POST /api/ai/chat
// Core AI Coach endpoint. Creates a conversation on first message, stores
// both sides of the exchange, and replies using player-stats-grounded context.
export const chat = asyncHandler(async (req, res) => {
  const { conversationId, intent = "GENERAL", message } = req.body;

  let conversation = conversationId
    ? await prisma.aIConversation.findUnique({ where: { id: conversationId } })
    : null;

  if (conversation && conversation.userId !== req.user.id) {
    throw ApiError.forbidden("This conversation does not belong to you");
  }

  if (!conversation) {
    const title = await generateConversationTitle(message);
    conversation = await prisma.aIConversation.create({
      data: { userId: req.user.id, title, intent },
    });
  }

  const priorMessages = await prisma.aIMessage.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "asc" },
    take: 20, // cap history sent to the model to control token cost/latency
  });

  // Persist the user's message immediately so it isn't lost if the
  // downstream OpenAI call fails.
  await prisma.aIMessage.create({
    data: { conversationId: conversation.id, role: "user", content: message },
  });

  const { reply, tokensUsed, contextUsed } = await getCoachReply({
    userId: req.user.id,
    intent,
    history: priorMessages.map((m) => ({ role: m.role, content: m.content })),
    message,
  });

  const aiMessage = await prisma.aIMessage.create({
    data: { conversationId: conversation.id, role: "assistant", content: reply, tokensUsed },
  });

  await prisma.aIConversation.update({
    where: { id: conversation.id },
    data: { updatedAt: new Date() },
  });

  res.json({
    success: true,
    data: {
      conversationId: conversation.id,
      conversationTitle: conversation.title,
      message: aiMessage,
      contextUsed,
    },
  });
});

// DELETE /api/ai/conversations/:id
export const deleteConversation = asyncHandler(async (req, res) => {
  const conversation = await prisma.aIConversation.findUnique({ where: { id: req.params.id } });
  if (!conversation || conversation.userId !== req.user.id) {
    throw ApiError.notFound("Conversation not found");
  }
  await prisma.aIConversation.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Conversation deleted" });
});
