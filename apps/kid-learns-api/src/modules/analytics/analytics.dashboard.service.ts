import { Op } from "sequelize";
import {
  PerformanceMetric,
  Profile,
  Test,
  TestAttempt,
  UserRole,
} from "../../database/models";
import type { Json } from "../../types/json";
import { mapAttempt } from "../attempts/attempts.service";

function getTestConditionValues(conditions: Json | null): {
  topics: string[];
  concepts: string[];
} {
  const topics = new Set<string>();
  const concepts = new Set<string>();
  if (conditions == null || !Array.isArray(conditions))
    return { topics: [], concepts: [] };
  for (const c of conditions) {
    if (c && typeof c === "object") {
      const x = c as { topics?: string[]; concept?: string[] };
      (x.topics ?? []).forEach((t) => topics.add(t));
      (x.concept ?? []).forEach((co) => concepts.add(co));
    }
  }
  return {
    topics: Array.from(topics).filter(Boolean).sort(),
    concepts: Array.from(concepts).filter(Boolean).sort(),
  };
}

async function getTestIdsByTopicOrConcept(
  topic?: string,
  concept?: string,
): Promise<Set<string> | null> {
  if (!topic && !concept) return null;
  const tests = await Test.findAll({ attributes: ["id", "conditions"] });
  const ids = new Set<string>();
  for (const t of tests) {
    const { topics: topicsList, concepts: conceptsList } = getTestConditionValues(
      t.conditions as Json,
    );
    const matchTopic = !topic || topicsList.some((x) => x === topic);
    const matchConcept = !concept || conceptsList.some((x) => x === concept);
    if (matchTopic && matchConcept) ids.add(t.id);
  }
  return ids;
}

export async function getAnalyticsFilterOptions() {
  const studentRows = await UserRole.findAll({
    where: { role: "student" },
    attributes: ["userId"],
  });
  const studentIds = studentRows.map((r) => r.userId);
  const tests = await Test.findAll({ attributes: ["id", "title", "conditions"] });

  let students: { id: string; name: string }[] = [];
  if (studentIds.length > 0) {
    const profiles = await Profile.findAll({
      where: { userId: { [Op.in]: studentIds } },
      attributes: ["userId", "name"],
    });
    const nameByUserId = new Map<string, string>();
    profiles.forEach((p) => nameByUserId.set(p.userId, p.name || p.userId));
    students = studentIds.map((id) => ({
      id,
      name: nameByUserId.get(id) || id,
    }));
  }

  const topicsSet = new Set<string>();
  const conceptsSet = new Set<string>();
  tests.forEach((t) => {
    const { topics: tTopics, concepts: tConcepts } = getTestConditionValues(
      t.conditions as Json,
    );
    tTopics.forEach((x) => topicsSet.add(x));
    tConcepts.forEach((x) => conceptsSet.add(x));
  });

  return {
    students,
    tests: tests.map((t) => ({ id: t.id, title: t.title })),
    topics: Array.from(topicsSet).filter(Boolean).sort(),
    concepts: Array.from(conceptsSet).filter(Boolean).sort(),
  };
}

export interface AnalyticsFilters {
  studentId?: string;
  testId?: string;
  topic?: string;
  concept?: string;
}

export async function getOverallAnalytics(filters?: AnalyticsFilters) {
  const testsCount = await Test.count();
  const studentsCount = await UserRole.count({ where: { role: "student" } });

  const where: Record<string, unknown> = {};
  if (filters?.studentId) where.studentId = filters.studentId;
  if (filters?.testId) where.testId = filters.testId;

  let attempts = await TestAttempt.findAll({
    where,
    include: [{ model: Test, as: "test", attributes: ["title"] }],
  });

  if (filters?.topic || filters?.concept) {
    const allowed = await getTestIdsByTopicOrConcept(filters.topic, filters.concept);
    if (allowed && allowed.size > 0) {
      attempts = attempts.filter((a) => allowed.has(a.testId));
    } else if (allowed && allowed.size === 0) {
      attempts = [];
    }
  }

  const totalAttempts = attempts.length;
  const completedAttempts = attempts.filter((a) => a.status === "completed");
  const totalScore = completedAttempts.reduce(
    (sum, a) => sum + (Number(a.score) || 0),
    0,
  );
  const averageScore =
    completedAttempts.length > 0
      ? Math.round(totalScore / completedAttempts.length)
      : 0;

  const contentMap = new Map<
    string,
    {
      testId: string;
      testTitle: string;
      totalAttempts: number;
      averageScore: number;
      averageTime: number;
      averageHintsUsed: number;
      completionRate: number;
    }
  >();

  attempts.forEach((attempt) => {
    const testId = attempt.testId;
    const t = attempt.get("test") as Test | undefined;
    const testTitle = t?.title || "Unknown Test";
    if (!contentMap.has(testId)) {
      contentMap.set(testId, {
        testId,
        testTitle,
        totalAttempts: 0,
        averageScore: 0,
        averageTime: 0,
        averageHintsUsed: 0,
        completionRate: 0,
      });
    }
    const metrics = contentMap.get(testId)!;
    metrics.totalAttempts += 1;
  });

  const testAnalytics = Array.from(contentMap.values()).map((metric) => {
    const testAttempts = attempts.filter((a) => a.testId === metric.testId);
    const completed = testAttempts.filter((a) => a.status === "completed");
    const avgScore =
      completed.length > 0
        ? completed.reduce((sum, a) => sum + (Number(a.score) || 0), 0) /
        completed.length
        : 0;
    const avgTime =
      completed.length > 0
        ? completed.reduce(
          (sum, a) => sum + (a.timeTakenSeconds || 0),
          0,
        ) / completed.length
        : 0;
    const avgHints =
      completed.length > 0
        ? completed.reduce((sum, a) => sum + (a.hintsUsed || 0), 0) /
        completed.length
        : 0;
    const completionRate =
      testAttempts.length > 0
        ? Math.round((completed.length / testAttempts.length) * 100)
        : 0;
    return {
      ...metric,
      averageScore: Math.round(avgScore),
      averageTime: Math.round(avgTime),
      averageHintsUsed: Math.round(avgHints * 10) / 10,
      completionRate,
    };
  });

  return {
    totalTests: testsCount,
    totalStudents: studentsCount,
    totalAttempts,
    averageScore,
    testAnalytics,
  };
}

export async function getAnalyticsChartsData(filters?: AnalyticsFilters) {
  const where: Record<string, unknown> = {};
  if (filters?.studentId) where.studentId = filters.studentId;
  if (filters?.testId) where.testId = filters.testId;

  let list = await TestAttempt.findAll({
    where,
    attributes: [
      "testId",
      "score",
      "status",
      "hintsUsed",
      "completedAt",
    ],
  });

  if (filters?.topic || filters?.concept) {
    const allowed = await getTestIdsByTopicOrConcept(filters.topic, filters.concept);
    if (allowed && allowed.size === 0) {
      list = [];
    } else if (allowed && allowed.size > 0) {
      list = list.filter((a) => allowed.has(a.testId));
    }
  }

  const byDate: Record<string, { sum: number; count: number }> = {};
  const completionCounts: Record<string, number> = {
    completed: 0,
    in_progress: 0,
    abandoned: 0,
  };
  const hintsBuckets: Record<string, number> = {
    "0": 0,
    "1-2": 0,
    "3-5": 0,
    "6+": 0,
  };

  for (const a of list) {
    const status =
      a.status === "completed"
        ? "completed"
        : a.status === "in_progress"
          ? "in_progress"
          : "abandoned";
    completionCounts[status] = (completionCounts[status] ?? 0) + 1;

    const hints = a.hintsUsed ?? 0;
    if (hints <= 0) hintsBuckets["0"]++;
    else if (hints <= 2) hintsBuckets["1-2"]++;
    else if (hints <= 5) hintsBuckets["3-5"]++;
    else hintsBuckets["6+"]++;

    const dateStr = a.completedAt
      ? a.completedAt.toISOString().slice(0, 10)
      : null;
    if (dateStr && a.status === "completed") {
      if (!byDate[dateStr]) byDate[dateStr] = { sum: 0, count: 0 };
      byDate[dateStr].count++;
      byDate[dateStr].sum += Number(a.score) || 0;
    }
  }

  const scoreOverTime = Object.entries(byDate)
    .map(([date, v]) => ({
      date,
      attempts: v.count,
      avgScore: v.count > 0 ? Math.round(v.sum / v.count) : 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const completionBreakdown = [
    { name: "Completed", value: completionCounts.completed ?? 0 },
    { name: "In Progress", value: completionCounts.in_progress ?? 0 },
    { name: "Abandoned", value: completionCounts.abandoned ?? 0 },
  ].filter((x) => x.value > 0);

  const hintsDistribution = [
    { range: "0", count: hintsBuckets["0"] },
    { range: "1-2", count: hintsBuckets["1-2"] },
    { range: "3-5", count: hintsBuckets["3-5"] },
    { range: "6+", count: hintsBuckets["6+"] },
  ];

  return { scoreOverTime, completionBreakdown, hintsDistribution };
}

export async function getTestAnalytics(testId: string) {
  const attempts = await TestAttempt.findAll({ where: { testId } });
  const totalAttempts = attempts.length;
  const completed = attempts.filter((a) => a.status === "completed");
  const avgScore =
    completed.length > 0
      ? completed.reduce((sum, a) => sum + (Number(a.score) || 0), 0) /
      completed.length
      : 0;
  const avgTime =
    completed.length > 0
      ? completed.reduce((sum, a) => sum + (a.timeTakenSeconds || 0), 0) /
      completed.length
      : 0;
  return {
    testId,
    totalAttempts,
    averageScore: Math.round(avgScore),
    averageTime: Math.round(avgTime),
    completedCount: completed.length,
  };
}

export async function getAllTestAttempts(
  page = 1,
  pageSize = 20,
  filters?: {
    search?: string;
    status?: string;
    minScore?: number;
    maxScore?: number;
  },
) {
  const offset = (page - 1) * pageSize;
  const where: Record<string, unknown> = {};
  if (filters?.status && filters.status !== "all") {
    where.status = filters.status;
  }
  if (filters?.minScore !== undefined || filters?.maxScore !== undefined) {
    where.score = {
      ...(filters?.minScore !== undefined ? { [Op.gte]: filters.minScore } : {}),
      ...(filters?.maxScore !== undefined ? { [Op.lte]: filters.maxScore } : {}),
    };
  }

  const { rows, count } = await TestAttempt.findAndCountAll({
    where,
    include: [
      { model: Test, as: "test", attributes: ["title"] },
      {
        model: Profile,
        as: "studentProfile",
        attributes: ["name", "email"],
        required: !!filters?.search,
        ...(filters?.search
          ? {
            where: {
              [Op.or]: [
                { name: { [Op.iLike]: `%${filters.search}%` } },
                { email: { [Op.iLike]: `%${filters.search}%` } },
              ],
            },
          }
          : {}),
      },
    ],
    order: [["startedAt", "DESC"]],
    limit: pageSize,
    offset,
    distinct: true,
  });

  return {
    data: rows.map((attempt) => {
      const test = attempt.get("test") as Test | undefined;
      const student = attempt.get("studentProfile") as Profile | undefined;
      return {
        ...mapAttempt(attempt),
        testTitle: test?.title,
        studentName: student?.name || student?.email || "Unknown",
      };
    }),
    total: count,
    page,
    pageSize,
    totalPages: Math.ceil(count / pageSize),
  };
}

export async function getPerformanceMetrics(
  page = 1,
  pageSize = 20,
  filters?: { search?: string; testId?: string; studentId?: string },
) {
  const offset = (page - 1) * pageSize;
  const where: Record<string, unknown> = {};
  if (filters?.testId && filters.testId !== "all") {
    where.testId = filters.testId;
  }
  if (filters?.studentId) {
    where.studentId = filters.studentId;
  }

  const { rows, count } = await PerformanceMetric.findAndCountAll({
    where,
    include: [
      { model: Test, as: "perfTest", attributes: ["title"] },
      {
        model: Profile,
        as: "studentProfile",
        attributes: ["name", "email"],
        required: !!filters?.search,
        ...(filters?.search
          ? {
            where: {
              [Op.or]: [
                { name: { [Op.iLike]: `%${filters.search}%` } },
                { email: { [Op.iLike]: `%${filters.search}%` } },
              ],
            },
          }
          : {}),
      },
    ],
    order: [["calculatedAt", "DESC"]],
    limit: pageSize,
    offset,
    distinct: true,
  });

  return {
    data: rows.map((m) => {
      const test = m.get("perfTest") as Test | undefined;
      const student = m.get("studentProfile") as Profile | undefined;
      return {
        id: m.id,
        studentId: m.studentId,
        testId: m.testId,
        testTitle: test?.title,
        studentName: student?.name || student?.email,
        averageBasicScore: Number(m.averageBasicScore) || 0,
        averageAiScore: Number(m.averageAiScore) || 0,
        totalAttempts: m.totalAttempts || 0,
        improvementRate: Number(m.improvementRate) || 0,
        consistencyScore: Number(m.consistencyScore) || 0,
        averageHintUsage: Number(m.averageHintUsage) || 0,
        averageLearningEngagement: Number(m.averageLearningEngagement) || 0,
        averageTimeEfficiency: Number(m.averageTimeEfficiency) || 0,
        strongTopics: m.strongTopics || [],
        weakTopics: m.weakTopics || [],
        calculatedAt: m.calculatedAt,
      };
    }),
    total: count,
    page,
    totalPages: Math.ceil(count / pageSize),
  };
}

export async function getAllStudentMetrics(testId?: string, studentId?: string) {
  const where: Record<string, unknown> = {};
  if (testId && testId !== "all") where.testId = testId;
  if (studentId) where.studentId = studentId;

  const rows = await PerformanceMetric.findAll({
    where,
    include: [
      { model: Test, as: "perfTest", attributes: ["title"] },
      {
        model: Profile,
        as: "studentProfile",
        attributes: ["name", "avatarUrl"],
      },
    ],
    order: [["calculatedAt", "DESC"]],
  });

  return rows.map((m) => {
    const test = m.get("perfTest") as Test | undefined;
    const student = m.get("studentProfile") as Profile | undefined;
    return {
      studentId: m.studentId,
      testId: m.testId,
      averageBasicScore: Number(m.averageBasicScore) || 0,
      averageLearningEngagement: Number(m.averageLearningEngagement) || 0,
      totalAttempts: m.totalAttempts || 0,
      testTitle: test?.title,
      studentName: student?.name,
      avatarUrl: student?.avatarUrl,
    };
  });
}
