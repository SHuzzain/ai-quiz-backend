import { Router } from "express";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { param } from "../../utils/param";
import * as testsService from "./tests.service";

const router = Router();

router.get(
  "/tests",
  asyncHandler(async (req: AuthRequest, res) => {
    const role = req.user?.role;
    const filters = {
      status: req.query.status as string | undefined,
      search: req.query.search as string | undefined,
      page: req.query.page ? Number(req.query.page) : undefined,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : undefined,
    };
    if (role === "student") {
      const r = await testsService.listTests({
        ...filters,
        status: filters.status ?? undefined,
      });
      const items = r.items.filter((t) =>
        ["active", "scheduled"].includes(t.status),
      );
      res.json({ success: true, data: { items, total: items.length } });
      return;
    }
    const r = await testsService.listTests(filters);
    res.json({ success: true, data: r });
  }),
);

router.get(
  "/tests/upcoming",
  asyncHandler(async (_req: AuthRequest, res) => {
    const items = await testsService.getUpcomingTests();
    res.json({ success: true, data: items });
  }),
);

router.get(
  "/tests/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await testsService.getTestWithQuestions(param(req, "id"));
    res.json({ success: true, data });
  }),
);

router.post(
  "/tests",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user!.id;
    const body = req.body as {
      title: string;
      description: string;
      scheduledDate: string;
      duration: number;
      lessonId?: string;
      status?: string;
      totalMark?: number;
      numberOfQuestions?: number | null;
      conditions?: unknown;
    };
    const data = await testsService.createTest(
      {
        ...body,
        scheduledDate: new Date(body.scheduledDate),
      },
      userId,
    );
    res.status(201).json({ success: true, data });
  }),
);

router.patch(
  "/tests/:id",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const body = req.body as Record<string, unknown>;
    const payload: Parameters<typeof testsService.updateTest>[1] = {};
    if (body.title) payload.title = body.title as string;
    if (body.description !== undefined) payload.description = body.description as string;
    if (body.scheduledDate)
      payload.scheduledDate = new Date(body.scheduledDate as string);
    if (body.duration !== undefined) payload.duration = body.duration as number;
    if (body.status) payload.status = body.status as string;
    if (body.lessonId !== undefined) payload.lessonId = body.lessonId as string;
    if (body.totalMark !== undefined) payload.totalMark = body.totalMark as number;
    if (body.numberOfQuestions !== undefined)
      payload.numberOfQuestions = body.numberOfQuestions as number | null;
    if (body.questionCount !== undefined)
      payload.questionCount = body.questionCount as number;
    if (body.conditions !== undefined) payload.conditions = body.conditions;
    const data = await testsService.updateTest(param(req, "id"), payload);
    res.json({ success: true, data });
  }),
);

router.delete(
  "/tests/:id",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    await testsService.deleteTest(param(req, "id"));
    res.json({ success: true });
  }),
);

router.post(
  "/tests/:testId/questions",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await testsService.addQuestion(param(req, "testId"), req.body);
    res.status(201).json({ success: true, data });
  }),
);

router.patch(
  "/questions/:id",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await testsService.updateQuestion(param(req, "id"), req.body);
    res.json({ success: true, data });
  }),
);

router.delete(
  "/questions/:id",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    await testsService.deleteQuestion(param(req, "id"));
    res.json({ success: true });
  }),
);

router.get(
  "/questions/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await testsService.getQuestionById(param(req, "id"));
    res.json({ success: true, data });
  }),
);

export default router;
