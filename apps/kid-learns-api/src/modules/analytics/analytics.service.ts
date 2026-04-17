import { PerformanceMetric, TestAttempt } from "../../database/models";

export async function getStudentPerformance(
  studentId: string,
  testId?: string,
) {
  const where: Record<string, unknown> = { studentId };
  if (testId) where.testId = testId;
  const rows = await PerformanceMetric.findAll({ where });
  return rows.map((m) => ({
    id: m.id,
    studentId: m.studentId,
    testId: m.testId,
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
  }));
}

export async function savePerformanceMetrics(metrics: {
  studentId: string;
  testId: string;
  averageBasicScore: number;
  averageAiScore: number;
  totalAttempts: number;
  improvementRate: number;
  consistencyScore: number;
  averageHintUsage: number;
  averageLearningEngagement: number;
  averageTimeEfficiency: number;
  strongTopics: string[];
  weakTopics: string[];
}): Promise<void> {
  const existing = await PerformanceMetric.findOne({
    where: {
      studentId: metrics.studentId,
      testId: metrics.testId,
    },
  });

  const payload = {
    studentId: metrics.studentId,
    testId: metrics.testId,
    averageBasicScore: metrics.averageBasicScore,
    averageAiScore: metrics.averageAiScore,
    totalAttempts: metrics.totalAttempts,
    improvementRate: metrics.improvementRate,
    consistencyScore: metrics.consistencyScore,
    averageHintUsage: metrics.averageHintUsage,
    averageLearningEngagement: metrics.averageLearningEngagement,
    averageTimeEfficiency: metrics.averageTimeEfficiency,
    strongTopics: metrics.strongTopics,
    weakTopics: metrics.weakTopics,
    calculatedAt: new Date(),
  };

  if (existing) {
    await existing.update(payload);
  } else {
    await PerformanceMetric.create(payload);
  }
}

export async function calculateAndSaveMetrics(
  studentId: string,
  testId: string,
): Promise<void> {
  const attempts = await TestAttempt.findAll({
    where: {
      studentId,
      testId,
      status: "completed",
    },
    order: [["completedAt", "ASC"]],
  });

  if (attempts.length === 0) return;

  const totalAttempts = attempts.length;
  const totalScore = attempts.reduce(
    (sum, a) => sum + (Number(a.score) || 0),
    0,
  );
  const averageTotalScore = Math.round(totalScore / totalAttempts);

  const totalBasicScore = attempts.reduce(
    (sum, a) => sum + (Number(a.basicScore) || Number(a.score) || 0),
    0,
  );
  const averageBasicScore = Math.round(totalBasicScore / totalAttempts);

  const totalAiScore = attempts.reduce(
    (sum, a) => sum + (Number(a.aiScore) || 0),
    0,
  );
  const averageAiScore = Math.round(totalAiScore / totalAttempts);

  const totalEngagement = attempts.reduce(
    (sum, a) => sum + (Number(a.learningEngagementRate) || 0),
    0,
  );
  const averageLearningEngagement = Math.round(
    totalEngagement / totalAttempts,
  );

  const firstScore = Number(attempts[0].score) || 0;
  const lastScore = Number(attempts[attempts.length - 1].score) || 0;
  const improvementRate = lastScore - firstScore;

  const variance =
    attempts.reduce(
      (sum, a) => sum + Math.pow((Number(a.score) || 0) - averageTotalScore, 2),
      0,
    ) / (totalAttempts || 1);
  const stdDev = Math.sqrt(variance);
  const consistencyScore = Math.max(0, Math.round(100 - stdDev));

  const totalHints = attempts.reduce((sum, a) => sum + (a.hintsUsed || 0), 0);
  const averageHintUsage = Number(
    (totalHints / (totalAttempts || 1)).toFixed(1),
  );

  const totalTime = attempts.reduce(
    (sum, a) => sum + (a.timeTakenSeconds || 0),
    0,
  );
  const averageTime = Math.round(totalTime / (totalAttempts || 1));

  await savePerformanceMetrics({
    studentId,
    testId,
    averageBasicScore,
    averageAiScore,
    totalAttempts,
    improvementRate,
    consistencyScore,
    averageHintUsage,
    averageLearningEngagement,
    averageTimeEfficiency: averageTime,
    strongTopics: [],
    weakTopics: [],
  });
}
