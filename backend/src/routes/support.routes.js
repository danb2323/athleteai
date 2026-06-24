import { Router } from "express";
import * as supportController from "../controllers/support.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { validate, ticketSchema } from "../utils/validators.js";

const router = Router();
router.use(requireAuth);

router.post("/tickets", validate(ticketSchema), supportController.createTicket);
router.get("/tickets", supportController.listTickets);
router.get("/tickets/:id", supportController.getTicket);
router.post("/tickets/:id/messages", supportController.replyToTicket);
router.patch("/tickets/:id", requireRole("ADMIN"), supportController.updateTicket);
router.patch("/tickets/:id/close", supportController.closeTicket);

export default router;
