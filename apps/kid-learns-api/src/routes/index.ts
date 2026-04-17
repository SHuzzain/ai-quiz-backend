import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes";
import userRoutes from "../modules/user/user.routes";
import { authMiddleware } from "../middlewares/auth.middleware";
import testsRoutes from "../modules/tests/tests.routes";
import attemptsRoutes from "../modules/attempts/attempts.routes";
import analyticsRoutes from "../modules/analytics/analytics.routes";
import lessonsRoutes from "../modules/lessons/lessons.routes";
import coursesRoutes from "../modules/courses/courses.routes";
import questionBankRoutes from "../modules/question-bank/question-bank.routes";
import aiRoutes from "../modules/ai/ai.routes";
import profileRoutes from "../modules/profile/profile.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);

const protectedApi = Router();
protectedApi.use(authMiddleware);
protectedApi.use(testsRoutes);
protectedApi.use(attemptsRoutes);
protectedApi.use(analyticsRoutes);
protectedApi.use(lessonsRoutes);
protectedApi.use(coursesRoutes);
protectedApi.use(questionBankRoutes);
protectedApi.use(aiRoutes);
protectedApi.use(profileRoutes);

router.use("/", protectedApi);

export default router;
