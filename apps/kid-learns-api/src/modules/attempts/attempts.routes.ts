import { Router } from "express";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { param } from "../../utils/param";
import * as attemptsService from "./attempts.service";

const router = Router();

router.get(
  "/attempts/student/:studentId",
  asyncHandler(async (req: AuthRequest, res) => {
    const studentId = param(req, "studentId");
    if (req.user?.role !== "admin" && req.user?.id !== studentId) {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }
    const data = await attemptsService.getStudentAttempts(studentId);
    res.json({ success: true, data });
  }),
);

router.get(
  "/attempts/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await attemptsService.getTestAttempt(param(req, "id"));
    res.json({ success: true, data });
  }),
);

router.get(
  "/attempts/:id/details",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await attemptsService.getAttemptDetails(param(req, "id"));
    res.json({ success: true, data });
  }),
);

router.get(
  "/attempts/by-student-test/:studentId/:testId",
  asyncHandler(async (req: AuthRequest, res) => {
    const studentId = param(req, "studentId");
    const testId = param(req, "testId");
    if (req.user?.role !== "admin" && req.user?.id !== studentId) {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }
    const data = await attemptsService.getAttemptDetailByStudentIdAndTestId(
      studentId,
      testId,
    );
    res.json({ success: true, data });
  }),
);

router.post(
  "/attempts/start",
  asyncHandler(async (req: AuthRequest, res) => {
    const { testId, studentId } = req.body as {
      testId: string;
      studentId: string;
    };
    if (req.user?.role !== "admin" && req.user?.id !== studentId) {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }
    const id = await attemptsService.startTestAttempt(testId, studentId);
    res.json({ success: true, data: { id } });
  }),
);

router.post(
  "/attempts/submit-answer",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await attemptsService.submitAnswer(req.body);
    res.json({ success: true, data });
  }),
);

router.post(
  "/attempts/next-question",
  asyncHandler(async (req: AuthRequest, res) => {
    const { attemptId, aiHistory } = req.body as {
      attemptId: string;
      aiHistory?: unknown[];
    };
    const q = await attemptsService.getNextAdaptiveQuestion(
      attemptId,
      aiHistory as never,
    );
    res.json({ success: true, data: q });
  }),
);

router.post(
  "/attempts/update-difficulty",
  asyncHandler(async (req: AuthRequest, res) => {
    const { attemptId, questionId } = req.body as {
      attemptId: string;
      questionId: string;
    };
    await attemptsService.updateDifficultyAfterAnswer(attemptId, questionId);
    res.json({ success: true });
  }),
);

router.post(
  "/attempts/hint",
  asyncHandler(async (req: AuthRequest, res) => {
    const { attemptId, questionId, hintIndex, studentAnswer } = req.body as {
      attemptId: string;
      questionId: string;
      hintIndex: number;
      studentAnswer?: string;
    };
    const hint = await attemptsService.useHint(
      attemptId,
      questionId,
      hintIndex,
      studentAnswer,
    );
    res.json({ success: true, data: { hint } });
  }),
);

router.post(
  "/attempts/micro-learning",
  asyncHandler(async (req: AuthRequest, res) => {
    const { questionId, attemptId, studentQuestion } = req.body as {
      questionId: string;
      attemptId?: string;
      studentQuestion?: string;
    };
    const content = await attemptsService.getMicroLearning(
      questionId,
      attemptId,
      studentQuestion,
    );
    res.json({ success: true, data: { content } });
  }),
);

router.post(
  "/attempts/track-study-download",
  asyncHandler(async (req: AuthRequest, res) => {
    const { attemptId, questionId } = req.body as {
      attemptId: string;
      questionId: string;
    };
    await attemptsService.trackStudyMaterialDownload(attemptId, questionId);
    res.json({ success: true });
  }),
);

router.post(
  "/attempts/:id/complete",
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await attemptsService.completeAttempt(
      param(req, "id"),
      req.body?.timeTakenSeconds !== undefined
        ? { timeTakenSeconds: req.body.timeTakenSeconds }
        : undefined,
    );
    res.json({ success: true, data: result });
  }),
);

router.get(
  "/attempts/difficulty/start",
  asyncHandler(async (req: AuthRequest, res) => {
    const studentId = req.query.studentId as string;
    const testId = (req.query.testId as string) || null;
    const d = await attemptsService.determineStartingDifficulty(studentId, testId);
    res.json({ success: true, data: { difficulty: d } });
  }),
);

export default router;
