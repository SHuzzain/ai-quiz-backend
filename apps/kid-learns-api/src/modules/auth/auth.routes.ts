import { Router } from "express";
import { login, register, me } from "./auth.controller";
import { validationMiddleware } from "../../middlewares/validation.middleware";
import { loginSchema, registerSchema } from "./auth.validation";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/login", validationMiddleware(loginSchema), login);
router.post("/register", validationMiddleware(registerSchema), register);
router.get("/me", authMiddleware, me);

export default router;
