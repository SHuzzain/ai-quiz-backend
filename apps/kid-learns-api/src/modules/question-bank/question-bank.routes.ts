import { Router } from "express";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { param } from "../../utils/param";
import * as qbService from "./question-bank.service";

const router = Router();

router.post(
  "/question-bank/sets",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await qbService.saveQuestionBankSet({
      ...req.body,
      createdBy: req.user!.id,
    });
    res.status(201).json({ success: true, data });
  }),
);

router.get(
  "/question-bank/sets",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await qbService.getQuestionBankSets({
      lessonId: req.query.lessonId as string | undefined,
      search: req.query.search as string | undefined,
    });
    res.json({ success: true, data });
  }),
);

router.get(
  "/question-bank/sets/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await qbService.getQuestionBankSet(param(req, "id"));
    res.json({ success: true, data });
  }),
);

router.patch(
  "/question-bank/sets/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await qbService.updateQuestionBankSet(param(req, "id"), req.body);
    res.json({ success: true, data });
  }),
);

router.delete(
  "/question-bank/sets/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    await qbService.deleteQuestionBankSet(param(req, "id"));
    res.json({ success: true });
  }),
);

router.get(
  "/question-bank/items",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await qbService.getQuestionBankItems({
      lessonId: req.query.lessonId as string | undefined,
      topic: req.query.topic as string | undefined,
      concept: req.query.concept as string | undefined,
      search: req.query.search as string | undefined,
      page: req.query.page ? Number(req.query.page) : undefined,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : undefined,
    });
    res.json({ success: true, data });
  }),
);

router.post(
  "/question-bank/items/bulk",
  asyncHandler(async (req: AuthRequest, res) => {
    const { items, lessonId } = req.body as {
      items: Parameters<typeof qbService.createQuestionBankItems>[0];
      lessonId?: string | null;
    };
    const data = await qbService.createQuestionBankItems(items, {
      lessonId,
      createdBy: req.user!.id,
    });
    res.status(201).json({ success: true, data });
  }),
);

router.patch(
  "/question-bank/items/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await qbService.updateQuestionBankItem(param(req, "id"), req.body);
    res.json({ success: true, data });
  }),
);

router.delete(
  "/question-bank/items/:id",
  asyncHandler(async (req: AuthRequest, res) => {
    await qbService.deleteQuestionBankItem(param(req, "id"));
    res.json({ success: true });
  }),
);

export default router;
