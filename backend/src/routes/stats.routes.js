import { Router } from "express";
import * as statsController from "../controllers/stats.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/summary", statsController.getSummary);
router.get("/monthly", statsController.getMonthly);

export default router;
