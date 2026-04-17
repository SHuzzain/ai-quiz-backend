import { Router } from "express";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import { upload } from "../../config/upload.config";
import { asyncHandler } from "../../utils/asyncHandler";
import { param } from "../../utils/param";
import * as lessonsService from "./lessons.service";

const router = Router();

router.get(
  "/lessons",
  asyncHandler(async (_req: AuthRequest, res) => {
    const data = await lessonsService.getLessons();
    res.json({ success: true, data });
  }),
);

router.get(
  "/lessons/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await lessonsService.getLesson(param(req, "id"));
    res.json({ success: true, data });
  }),
);

router.post(
  "/lessons",
  roleMiddleware(["admin"]),
  upload.array("files", 10),
  asyncHandler(async (req: AuthRequest, res) => {
    const files = (req.files as Express.Multer.File[]) ?? [];
    const data = await lessonsService.createLessonFromUploads({
      title: (req.body.title as string) || "",
      description: req.body.description as string | undefined,
      uploadedBy: req.user!.id,
      files: files.map((f) => ({
        originalname: f.originalname,
        filename: f.filename,
        mimetype: f.mimetype,
      })),
    });
    res.status(201).json({ success: true, data });
  }),
);

router.delete(
  "/lessons/:id",
  roleMiddleware(["admin"]),
  asyncHandler(async (req: AuthRequest, res) => {
    await lessonsService.deleteLesson(param(req, "id"));
    res.json({ success: true });
  }),
);

export default router;
