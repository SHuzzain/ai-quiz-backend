import { Op } from "sequelize";
import { QuestionBank, QuestionBankItem } from "../../database/models";

export async function saveQuestionBankSet(data: {
  title: string;
  lessonId: string;
  questions: unknown;
  configurations: unknown;
  createdBy: string;
}) {
  const row = await QuestionBank.create({
    title: data.title,
    lessonId: data.lessonId,
    questions: data.questions,
    configurations: data.configurations,
    createdBy: data.createdBy,
  });
  return mapBankSet(row);
}

export async function getQuestionBankSets(filters?: {
  lessonId?: string;
  search?: string;
}) {
  const where: Record<string, unknown> = {};
  if (filters?.lessonId) where.lessonId = filters.lessonId;
  if (filters?.search) {
    where.title = { [Op.iLike]: `%${filters.search}%` };
  }
  const rows = await QuestionBank.findAll({
    where,
    order: [["createdAt", "DESC"]],
  });
  return rows.map(mapBankSet);
}

export async function getQuestionBankSet(id: string) {
  const row = await QuestionBank.findByPk(id);
  if (!row) throw new Error("Not found");
  return mapBankSet(row);
}

export async function updateQuestionBankSet(
  id: string,
  updates: Partial<{
    title: string;
    lessonId: string;
    questions: unknown;
  }>,
) {
  const row = await QuestionBank.findByPk(id);
  if (!row) throw new Error("Not found");
  await row.update(updates);
  await row.reload();
  return mapBankSet(row);
}

export async function deleteQuestionBankSet(id: string) {
  await QuestionBank.destroy({ where: { id } });
}

function mapBankSet(q: QuestionBank) {
  return {
    id: q.id,
    title: q.title,
    lessonId: q.lessonId,
    questions: q.questions,
    configurations: q.configurations,
    createdBy: q.createdBy,
    createdAt: q.createdAt,
    updatedAt: q.updatedAt,
  };
}

export async function getQuestionBankItems(filters?: {
  lessonId?: string;
  topic?: string;
  concept?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, filters?.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters?.pageSize ?? 10));
  const offset = (page - 1) * pageSize;

  const where: Record<string, unknown> = {};
  if (filters?.lessonId) where.lessonId = filters.lessonId;
  if (filters?.topic) where.topic = filters.topic;
  if (filters?.concept) where.conceptTested = filters.concept;
  if (filters?.search?.trim()) {
    const term = filters.search.trim();
    Object.assign(where, {
      [Op.or]: [
        { questionText: { [Op.iLike]: `%${term}%` } },
        { topic: { [Op.iLike]: `%${term}%` } },
        { conceptTested: { [Op.iLike]: `%${term}%` } },
      ],
    });
  }

  const { rows, count } = await QuestionBankItem.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit: pageSize,
    offset,
  });

  return {
    items: rows.map(mapBankItem),
    total: count,
  };
}

export async function createQuestionBankItems(
  items: Array<{
    question: string;
    answer: string;
    working?: string;
    topic: string;
    conceptTested: string;
    marks: number;
    difficulty: number;
  }>,
  options?: { lessonId?: string | null; createdBy?: string | null },
) {
  const rows = await QuestionBankItem.bulkCreate(
    items.map((q) => ({
      lessonId: options?.lessonId ?? null,
      testIds: [],
      questionText: q.question,
      correctAnswer: q.answer,
      working: q.working ?? "",
      topic: q.topic,
      conceptTested: q.conceptTested,
      marks: q.marks,
      difficulty: q.difficulty,
      createdBy: options?.createdBy ?? null,
    })),
  );
  return rows.map(mapBankItem);
}

export async function updateQuestionBankItem(
  id: string,
  updates: Partial<{
    lessonId: string | null;
    testIds: string[];
    questionText: string;
    correctAnswer: string;
    working: string | null;
    topic: string;
    conceptTested: string;
    marks: number;
    difficulty: number;
  }>,
) {
  const row = await QuestionBankItem.findByPk(id);
  if (!row) throw new Error("Not found");
  await row.update(updates);
  await row.reload();
  return mapBankItem(row);
}

export async function deleteQuestionBankItem(id: string) {
  await QuestionBankItem.destroy({ where: { id } });
}

function mapBankItem(row: QuestionBankItem) {
  return {
    id: row.id,
    lessonId: row.lessonId,
    testIds: row.testIds ?? [],
    questionText: row.questionText,
    correctAnswer: row.correctAnswer,
    working: row.working ?? null,
    topic: row.topic,
    conceptTested: row.conceptTested,
    marks: row.marks,
    difficulty: row.difficulty,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    createdBy: row.createdBy,
  };
}
