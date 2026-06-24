import { Router } from "express";
import * as matchController from "../controllers/match.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate, matchSchema } from "../utils/validators.js";

const router = Router();
router.use(requireAuth);

router.post("/", validate(matchSchema), matchController.createMatch);
router.get("/", matchController.listMatches);
router.get("/:id", matchController.getMatch);
router.patch("/:id", matchController.updateMatch);
router.delete("/:id", matchController.deleteMatch);

export default router;
