import { Op } from "sequelize";
import { Question, Test } from "../../database/models";

export async function listTests(filters?: {
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, filters?.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters?.pageSize ?? 1000));
  const offset = (page - 1) * pageSize;

  const where: Record<string, unknown> = {};
  if (filters?.status) where.status = filters.status;
  if (filters?.search) {
    where.title = { [Op.iLike]: `%${filters.search}%` };
  }

  const { rows, count } = await Test.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit: pageSize,
    offset,
  });

  return {
    items: rows.map(mapTestRow),
    total: count,
  };
}

export async function getQuestionById(questionId: string) {
  const q = await Question.findByPk(questionId);
  if (!q) return null;
  return mapQuestionRow(q);
}

export async function getTestWithQuestions(testId: string) {
  const test = await Test.findByPk(testId);
  if (!test) return null;
  const questions = await Question.findAll({
    where: { testId },
    order: [["order", "ASC"]],
  });
  return {
    ...mapTestRow(test),
    totalMark: test.totalMark ?? 0,
    numberOfQuestions: test.numberOfQuestions ?? undefined,
    questions: questions.map(mapQuestionRow),
  };
}

export async function createTest(
  data: {
    title: string;
    description: string;
    scheduledDate: Date;
    duration: number;
    lessonId?: string;
    status?: string;
    totalMark?: number;
    numberOfQuestions?: number | null;
    conditions?: unknown;
  },
  createdBy: string,
) {
  const test = await Test.create({
    title: data.title,
    description: data.description,
    scheduledDate: data.scheduledDate,
    duration: data.duration,
    lessonId: data.lessonId ?? null,
    createdBy,
    status: data.status ?? "draft",
    questionCount: 0,
    totalMark: data.totalMark ?? 0,
    numberOfQuestions: data.numberOfQuestions ?? null,
    conditions: data.conditions ?? null,
  });
  return mapTestRow(test);
}

export async function updateTest(
  testId: string,
  data: Partial<{
    title: string;
    description: string;
    scheduledDate: Date;
    duration: number;
    lessonId?: string;
    status: string;
    totalMark: number;
    numberOfQuestions: number | null;
    questionCount: number;
    conditions: unknown;
  }>,
) {
  if (
    data.numberOfQuestions !== undefined &&
    data.numberOfQuestions !== null &&
    data.numberOfQuestions > 0
  ) {
    const t = await Test.findByPk(testId);
    const poolCount =
      typeof data.questionCount === "number"
        ? data.questionCount
        : t?.questionCount ?? 0;
    if (data.numberOfQuestions > poolCount) {
      throw new Error("Number of questions cannot exceed selected question count");
    }
  }

  const test = await Test.findByPk(testId);
  if (!test) throw new Error("Test not found");

  await test.update({
    ...(data.title !== undefined && { title: data.title }),
    ...(data.description !== undefined && { description: data.description }),
    ...(data.scheduledDate !== undefined && {
      scheduledDate: data.scheduledDate,
    }),
    ...(data.duration !== undefined && { duration: data.duration }),
    ...(data.status !== undefined && { status: data.status }),
    ...(data.lessonId !== undefined && { lessonId: data.lessonId }),
    ...(data.totalMark !== undefined && { totalMark: data.totalMark }),
    ...(data.numberOfQuestions !== undefined && {
      numberOfQuestions: data.numberOfQuestions,
    }),
    ...(data.questionCount !== undefined && {
      questionCount: data.questionCount,
    }),
    ...(data.conditions !== undefined && { conditions: data.conditions }),
  });

  await test.reload();
  return mapTestRow(test);
}

export async function deleteTest(testId: string) {
  await Test.destroy({ where: { id: testId } });
}

export async function addQuestion(
  testId: string,
  question: {
    questionText: string;
    correctAnswer: string;
    order: number;
    topic?: string;
    concept?: string;
    mark?: number;
    difficulty?: number;
    working?: string;
    difficultyReason?: string;
    hints?: string[];
    microLearning?: string;
  },
) {
  const q = await Question.create({
    testId,
    questionText: question.questionText,
    correctAnswer: question.correctAnswer,
    order: question.order,
    topic: question.topic ?? "",
    concept: question.concept ?? "",
    mark: question.mark ?? 0,
    difficulty: question.difficulty ?? 1,
    working: question.working ?? "",
    difficultyReason: question.difficultyReason ?? null,
    hints: question.hints ?? [],
    microLearning: question.microLearning ?? "",
  });
  const count = await Question.count({ where: { testId } });
  await Test.update({ questionCount: count }, { where: { id: testId } });
  return mapQuestionRow(q);
}

export async function updateQuestion(
  questionId: string,
  data: Partial<{
    questionText: string;
    correctAnswer: string;
    hints: string[];
    microLearning: string;
    order: number;
    topic: string;
    concept: string;
    difficulty: number;
    mark: number;
    working: string;
    difficultyReason: string;
  }>,
) {
  const q = await Question.findByPk(questionId);
  if (!q) throw new Error("Question not found");
  await q.update(data);
  await q.reload();
  return mapQuestionRow(q);
}

export async function deleteQuestion(questionId: string) {
  const q = await Question.findByPk(questionId);
  if (!q) return;
  const testId = q.testId;
  await q.destroy();
  const count = await Question.count({ where: { testId } });
  await Test.update({ questionCount: count }, { where: { id: testId } });
}

export async function getUpcomingTests() {
  const rows = await Test.findAll({
    where: { status: { [Op.in]: ["active", "scheduled"] } },
    limit: 2,
  });
  return rows.map(mapTestRow);
}

function parseConditions(conditions: unknown) {
  if (conditions == null || !Array.isArray(conditions)) return undefined;
  const out: {
    topics: string[];
    concept: string[];
    difficulty: number;
    numberOfQuestions: number;
  }[] = [];
  for (const c of conditions) {
    if (c && typeof c === "object") {
      const x = c as {
        topics?: string[];
        concept?: string[];
        difficulty?: number;
        numberOfQuestions?: number;
      };
      out.push({
        topics: x.topics ?? [],
        concept: x.concept ?? [],
        difficulty: typeof x.difficulty === "number" ? x.difficulty : 1,
        numberOfQuestions:
          typeof x.numberOfQuestions === "number" ? x.numberOfQuestions : 0,
      });
    }
  }
  return out.length ? out : undefined;
}

function mapTestRow(row: Test) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    scheduledDate: row.scheduledDate,
    duration: row.duration,
    createdAt: row.createdAt,
    createdBy: row.createdBy,
    lessonId: row.lessonId ?? undefined,
    questionCount: row.questionCount,
    totalMark: row.totalMark ?? 0,
    numberOfQuestions: row.numberOfQuestions ?? undefined,
    conditions: parseConditions(row.conditions),
  };
}

function mapQuestionRow(row: Question) {
  return {
    id: row.id,
    testId: row.testId,
    questionText: row.questionText,
    correctAnswer: row.correctAnswer,
    hints: row.hints ?? [],
    microLearning: row.microLearning ?? "",
    order: row.order,
    maxAttemptsBeforeStudy: row.maxAttemptsBeforeStudy ?? undefined,
    topic: row.topic ?? "",
    concept: row.concept ?? "",
    mark: row.mark ?? 0,
    difficulty: row.difficulty ?? 1,
    working: row.working ?? "",
    difficultyReason: row.difficultyReason ?? undefined,
  };
}
