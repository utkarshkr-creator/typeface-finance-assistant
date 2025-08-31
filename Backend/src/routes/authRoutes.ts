import { Router } from "express";
import * as AuthController from "../controllers/authController";
import * as AuthMiddleware from "../middlewares/authMiddleware"

const router = Router();

router.post("/register",AuthMiddleware.registerMiddleware, AuthController.register);
router.post("/login", AuthMiddleware.loginMiddleware, AuthController.login);
router.post("/google", AuthController.googleLogin);
router.post("/github", AuthController.githubLogin);

export default router;