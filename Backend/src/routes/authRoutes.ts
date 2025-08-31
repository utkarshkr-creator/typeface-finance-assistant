import { Router } from "express";
import * as AuthController from "../controllers/authController";

const router = Router();

router.post("/register", AuthController.register);
router.post("/login", AuthController.login);
router.post("/google", AuthController.googleLogin);
router.post("/github", AuthController.githubLogin);

export default router;