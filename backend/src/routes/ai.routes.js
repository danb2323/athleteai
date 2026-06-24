import { Router } from "express";
import * as aiController from "../controllers/ai.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate, aiChatSchema } from "../utils/validators.js";
import rateLimit from "express-rate-limit";

const router = Router();
router.use(requireAuth);

// AI calls cost money — keep a sane per-user cap independent of the
// global API rate limit.
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "You're sending messages too quickly. Please slow down." },
});

router.get("/conversations", aiController.listConversations);
router.get("/conversations/:id", aiController.getConversation);
router.post("/chat", aiLimiter, validate(aiChatSchema), aiController.chat);
router.delete("/conversations/:id", aiController.deleteConversation);

export default router;
