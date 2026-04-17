import { generateTextPrompt } from "../../integrations/ai/openai.chat";

export async function generateQuestionBankFromDocument(content: string): Promise<{
  questions: Array<{
    question: string;
    answer: string;
    working: string;
    topic: string;
    conceptTested: string;
    marks: number;
    difficulty: number;
  }>;
}> {
  const system = `You are an expert educational content creator.
Generate exactly 10 high-quality questions for a Question Bank from the document.
Each question must have: question, answer, working (or empty string), topic, conceptTested, marks (integer), difficulty (1-5).
Return JSON ONLY: {"questions":[...]}`;

  const truncated = content.substring(0, 12000);
  const user = `Generate exactly 10 question bank entries from:\n\n${truncated}`;

  const raw = await generateTextPrompt(system, user, 0.5);
  const clean = raw.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean) as {
    questions: Array<{
      question: string;
      answer: string;
      working: string;
      topic: string;
      conceptTested: string;
      marks: number;
      difficulty: number;
    }>;
  };
  if (!parsed?.questions?.length) {
    throw new Error("Invalid AI response for question bank");
  }
  return parsed;
}

export async function generateQuestionVariants(payload: {
  documentText?: string;
  configurations: unknown[];
}): Promise<{ questions: unknown[] }> {
  const system = `Generate question variants as JSON: {"questions": [...]}`;
  const user = JSON.stringify(payload).slice(0, 12000);
  const raw = await generateTextPrompt(system, user, 0.5);
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean) as { questions: unknown[] };
}

export async function evaluateQuestionQuality(payload: {
  question: string;
  answer: string;
  working?: string;
}): Promise<{ isCorrect: boolean; feedback: string; suggestedImprovement?: string }> {
  const system = `Evaluate question quality for kids' learning. Return JSON only:
{"isCorrect": boolean, "feedback": string, "suggestedImprovement": string}`;
  const user = JSON.stringify(payload);
  const raw = await generateTextPrompt(system, user, 0.3);
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

export async function regenerateQuestionVariant(
  payload: unknown,
): Promise<Record<string, unknown>> {
  const system = `Regenerate one question variant. Return JSON object with question fields.`;
  const user = JSON.stringify(payload).slice(0, 8000);
  const raw = await generateTextPrompt(system, user, 0.5);
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean) as Record<string, unknown>;
}

export async function analyzeDocument(
  content: string,
  clarificationAnswer?: string,
): Promise<Record<string, unknown>> {
  const system = `Analyze educational document. Return JSON with summary and key points.`;
  const user = `${content.slice(0, 8000)}\n${clarificationAnswer ?? ""}`;
  const raw = await generateTextPrompt(system, user, 0.3);
  const clean = raw.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(clean);
  } catch {
    return { summary: raw };
  }
}

export async function extractQuestionsFromText(
  content: string,
  count: number,
  topics?: string[],
): Promise<Record<string, unknown>> {
  const system = `Extract ${count} questions from text. Return JSON { "questions": [...] }`;
  const user = `${content.slice(0, 8000)}\nTopics: ${(topics ?? []).join(", ")}`;
  const raw = await generateTextPrompt(system, user, 0.3);
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}
