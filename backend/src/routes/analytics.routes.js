import { Router } from "express";
import * as analyticsController from "../controllers/analytics.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";

const router = Router();
router.use(requireAuth);

router.get("/trends", analyticsController.getTrends);
router.get("/chart", analyticsController.getChart);
router.get("/team", requireRole("COACH", "ADMIN"), analyticsController.getTeamPerformance);
router.post("/compare", requireRole("COACH", "ADMIN"), analyticsController.comparePlayers);
router.post("/report", requireRole("COACH", "ADMIN"), analyticsController.exportReport);

export default router;
