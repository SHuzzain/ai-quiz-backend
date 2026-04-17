import { Router } from "express";
import { AuthRequest } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { evaluateAnswerOpenAI } from "../../integrations/ai/openai.chat";
import * as aiTools from "./ai.tools.service";

const router = Router();

router.post(
  "/ai/evaluate-answer",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await evaluateAnswerOpenAI(req.body);
    res.json({ success: true, data });
  }),
);

router.post(
  "/ai/generate-question-bank",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await aiTools.generateQuestionBankFromDocument(req.body.content);
    res.json({ success: true, data });
  }),
);

router.post(
  "/ai/generate-question-variants",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await aiTools.generateQuestionVariants(req.body);
    res.json({ success: true, data });
  }),
);

router.post(
  "/ai/evaluate-question-quality",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await aiTools.evaluateQuestionQuality(req.body);
    res.json({ success: true, data });
  }),
);

router.post(
  "/ai/regenerate-question",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await aiTools.regenerateQuestionVariant(req.body);
    res.json({ success: true, data });
  }),
);

router.post(
  "/ai/analyze-document",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await aiTools.analyzeDocument(
      req.body.content,
      req.body.clarificationAnswer,
    );
    res.json({ success: true, data });
  }),
);

router.post(
  "/ai/extract-questions",
  asyncHandler(async (req: AuthRequest, res) => {
    const data = await aiTools.extractQuestionsFromText(
      req.body.content,
      req.body.count,
      req.body.topics,
    );
    res.json({ success: true, data });
  }),
);

export default router;
