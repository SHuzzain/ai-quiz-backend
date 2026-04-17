import { Router } from "express";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { param } from "../../utils/param";
import * as analyticsService from "./analytics.service";
import * as analyticsDashboard from "./analytics.dashboard.service";

const router = Router();

router.get(
  "/analytics/student-performance/:studentId",
  asyncHandler(async (req: AuthRequest, res) => {
    const studentId = param(req, "studentId");
    if (req.user?.role !== "admin" && req.user?.id !== studentId) {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }
    const testId = req.query.testId as string | undefined;
    const rows = await analyticsService.getStudentPerformance(
      studentId,
      testId,
    );
    res.json({ success: true, data: rows });
  }),
);

router.post(
  "/analytics/performance-metrics",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    await analyticsService.savePerformanceMetrics(req.body);
    res.json({ success: true });
  }),
);

router.get(
  "/analytics/filter-options",
  roleMiddleware(["admin"]),
  asyncHandler(async (_req: AuthRequest, res) => {
    const data = await analyticsDashboard.getAnalyticsFilterOptions();
    res.json({ success: true, data });
  }),
);

router.get(
  "/analytics/overall",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await analyticsDashboard.getOverallAnalytics({
      studentId: req.query.studentId as string | undefined,
      testId: req.query.testId as string | undefined,
      topic: req.query.topic as string | undefined,
      concept: req.query.concept as string | undefined,
    });
    res.json({ success: true, data });
  }),
);

router.get(
  "/analytics/charts",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await analyticsDashboard.getAnalyticsChartsData({
      studentId: req.query.studentId as string | undefined,
      testId: req.query.testId as string | undefined,
      topic: req.query.topic as string | undefined,
      concept: req.query.concept as string | undefined,
    });
    res.json({ success: true, data });
  }),
);

router.get(
  "/analytics/test/:testId",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await analyticsDashboard.getTestAnalytics(param(req, "testId"));
    res.json({ success: true, data });
  }),
);

router.get(
  "/analytics/all-attempts",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await analyticsDashboard.getAllTestAttempts(
      req.query.page ? Number(req.query.page) : 1,
      req.query.pageSize ? Number(req.query.pageSize) : 20,
      {
        search: req.query.search as string | undefined,
        status: req.query.status as string | undefined,
        minScore:
          req.query.minScore !== undefined
            ? Number(req.query.minScore)
            : undefined,
        maxScore:
          req.query.maxScore !== undefined
            ? Number(req.query.maxScore)
            : undefined,
      },
    );
    res.json({ success: true, data });
  }),
);

router.get(
  "/analytics/performance-metrics-list",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await analyticsDashboard.getPerformanceMetrics(
      req.query.page ? Number(req.query.page) : 1,
      req.query.pageSize ? Number(req.query.pageSize) : 20,
      {
        search: req.query.search as string | undefined,
        testId: req.query.testId as string | undefined,
        studentId: req.query.studentId as string | undefined,
      },
    );
    res.json({ success: true, data });
  }),
);

router.get(
  "/analytics/student-metrics",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await analyticsDashboard.getAllStudentMetrics(
      req.query.testId as string | undefined,
      req.query.studentId as string | undefined,
    );
    res.json({ success: true, data });
  }),
);

export default router;
