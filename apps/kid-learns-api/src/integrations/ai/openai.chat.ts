import { env } from "../../config/env";

const OPENAI_CHAT = "https://api.openai.com/v1/chat/completions";

async function chatCompletion(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  options?: { temperature?: number; jsonMode?: boolean },
): Promise<string> {
  const key = env.ai.openaiApiKey;
  if (!key) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  const body: Record<string, unknown> = {
    model: "gpt-4o-mini",
    messages,
    temperature: options?.temperature ?? 0.3,
  };
  if (options?.jsonMode) {
    body.response_format = { type: "json_object" };
  }
  const res = await fetch(OPENAI_CHAT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${errText}`);
  }
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty OpenAI response");
  return text;
}

export async function evaluateAnswerOpenAI(params: {
  questionText: string;
  correctAnswer: string;
  studentAnswer: string;
}): Promise<{ score: number; isCorrect: boolean; feedback: string }> {
  const system = `You are a strict but fair teacher grading a test.
Evaluate the student's answer compared to the correct answer.
Rubric:
- 100: Perfect match, correct synonym, or fully correct interpretation.
- 90-99: Minor typo (1-2 letters) but clearly correct meaning.
- 80-89: Correct concept but slightly vague or missing a small detail.
- 50-79: Partially correct but missing key keywords or context.
- 0–49: Incorrect, irrelevant, or numerically incorrect.
Return JSON ONLY:
{"score": number (0-100), "isCorrect": boolean (true ONLY if score >= 80), "feedback": "One short sentence."}`;

  const user = `Question: "${params.questionText}"
Correct Answer: "${params.correctAnswer}"
Student Answer: "${params.studentAnswer}"
Grade this answer.`;

  const raw = await chatCompletion(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { jsonMode: true, temperature: 0.2 },
  );
  const clean = raw.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean) as {
    score: number;
    isCorrect: boolean;
    feedback: string;
  };
  return parsed;
}

export async function generateHintOpenAI(params: {
  questionText: string;
  correctAnswer: string;
  studentAnswer?: string;
}): Promise<string> {
  const system = `You are a patient teacher for young children.
Give a short hint (1-2 sentences). Do NOT give the direct answer. Be encouraging.`;

  const user = `Question: "${params.questionText}"
Correct Answer: "${params.correctAnswer}"
${params.studentAnswer ? `Student's wrong answer: "${params.studentAnswer}"` : ""}
Give a helpful hint.`;

  const text = await chatCompletion(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { temperature: 0.6 },
  );
  return text.trim();
}

export async function generateMicroLearningOpenAI(params: {
  questionText: string;
  correctAnswer: string;
  studentQuestion?: string;
}): Promise<string> {
  const system = `You are a fun teacher for young kids. Explain simply in 3-4 sentences. Use emojis.`;

  let user = `Question: "${params.questionText}"
Correct Answer: "${params.correctAnswer}"
Explain the concept to a child.`;
  if (params.studentQuestion) {
    user += `\nStudent follow-up: "${params.studentQuestion}"`;
  }

  const text = await chatCompletion(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { temperature: 0.5 },
  );
  return text.trim();
}

export async function generateTextPrompt(
  system: string,
  user: string,
  temperature = 0.4,
): Promise<string> {
  return chatCompletion(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { temperature },
  );
}
