import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { validate, updateProfileSchema } from "../utils/validators.js";

const router = Router();

router.use(requireAuth);

router.patch("/me/profile", validate(updateProfileSchema), userController.updateProfile);
router.patch("/me/password", userController.changePassword);

// Coaches & admins can browse athlete profiles for comparison features.
router.get("/", requireRole("COACH", "ADMIN"), userController.listUsers);
router.get("/:id", requireRole("COACH", "ADMIN"), userController.getUserById);

export default router;
