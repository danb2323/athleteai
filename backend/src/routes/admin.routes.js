import { Router } from "express";
import * as adminController from "../controllers/admin.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";

const router = Router();
router.use(requireAuth, requireRole("ADMIN"));

router.get("/overview", adminController.getOverview);
router.patch("/users/:id/role", adminController.updateUserRole);
router.patch("/users/:id/status", adminController.setUserActive);
router.delete("/users/:id", adminController.deleteUser);
router.get("/support/tickets", adminController.getAllTickets);

export default router;
