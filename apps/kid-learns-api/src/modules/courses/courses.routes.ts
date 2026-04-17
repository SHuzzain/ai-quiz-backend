import { Router } from "express";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { param } from "../../utils/param";
import * as coursesService from "./courses.service";

const router = Router();

router.get(
  "/courses",
  asyncHandler(async (_req: AuthRequest, res) => {
    const data = await coursesService.getCourses();
    res.json({ success: true, data });
  }),
);

router.get(
  "/courses/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await coursesService.getCourse(param(req, "id"));
    res.json({ success: true, data });
  }),
);

router.post(
  "/courses",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await coursesService.createCourse(req.body);
    res.status(201).json({ success: true, data });
  }),
);

router.patch(
  "/courses/:id",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await coursesService.updateCourse(param(req, "id"), req.body);
    res.json({ success: true, data });
  }),
);

router.delete(
  "/courses/:id",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    await coursesService.deleteCourse(param(req, "id"));
    res.json({ success: true });
  }),
);

export default router;
