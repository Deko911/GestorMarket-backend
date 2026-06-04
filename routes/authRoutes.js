import { Router } from "express";
import AuthController from "../controllers/AuthController.js";
import { protect } from "../utils/authMiddleware.js";

const router = Router();

router.post("/login", AuthController.login);
router.post("/logout", protect, AuthController.logout);
router.get("/profile", protect, AuthController.getProfile);

export default router;
