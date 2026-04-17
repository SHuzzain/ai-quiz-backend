import { Op } from "sequelize";
import {
  PerformanceMetric,
  Profile,
  Question,
  QuestionAttempt,
  Test,
  TestAttempt,
} from "../../database/models";
import {
  evaluateAnswerOpenAI,
  generateHintOpenAI,
  generateMicroLearningOpenAI,
} from "../../integrations/ai/openai.chat";
import {
  computeNextDifficulty,
  resolveAvailableDifficulty,
  type AttemptHistoryItem,
} from "./adaptive.engine";
import { calculateAndSaveMetrics } from "../analytics/analytics.service";

function normDifficulty(d: number | null | undefined): number {
  return Math.max(1, Math.min(5, Number(d) || 3));
}

export async function getStudentAttempts(studentId: string) {
  const rows = await TestAttempt.findAll({
    where: { studentId },
    include: [{ model: Test, as: "test", attributes: ["title"] }],
    order: [["startedAt", "DESC"]],
  });
  return rows.map((a) => {
    const t = a.get("test") as Test | undefined;
    return {
      ...mapAttempt(a),
      testTitle: t?.title,
    };
  });
}

export async function getTestAttempt(attemptId: string) {
  const row = await TestAttempt.findByPk(attemptId, {
    include: [{ model: Test, as: "test", attributes: ["title", "duration"] }],
  });
  if (!row) return null;
  const t = row.get("test") as Test | undefined;
  return {
    ...mapAttempt(row),
    testTitle: t?.title,
    durationMinutes: t?.duration ?? 0,
  };
}

export async function getAttemptDetailByStudentIdAndTestId(
  studentId: string,
  testId: string,
) {
  const attempt = await TestAttempt.findOne({
    where: { studentId, testId },
  });
  if (!attempt) throw new Error("Attempt not found");
  return mapAttempt(attempt);
}

export async function getAttemptDetails(attemptId: string) {
  const attempt = await TestAttempt.findByPk(attemptId);
  if (!attempt) return null;

  const test = await Test.findByPk(attempt.testId);
  if (!test) throw new Error("Test not found");

  const questions = await Question.findAll({
    where: { testId: attempt.testId },
    order: [["order", "ASC"]],
  });

  const questionAttempts = await QuestionAttempt.findAll({
    where: { attemptId },
  });

  const profile = await Profile.findOne({
    where: { userId: attempt.studentId },
  });

  const totalHintsUsed = questionAttempts.reduce(
    (acc, qa) => acc + (qa.hintsUsed || 0),
    0,
  );

  return {
    attempt: {
      id: attempt.id,
      studentId: attempt.studentId,
      testId: attempt.testId,
      startedAt: attempt.startedAt,
      completedAt: attempt.completedAt ?? undefined,
      status: attempt.status,
      totalQuestions: attempt.totalQuestions,
      correctAnswers: attempt.correctAnswers,
      hintsUsed: totalHintsUsed,
      timeTakenSeconds: attempt.timeTakenSeconds || 0,
      score: Number(attempt.score) || 0,
      basicScore: attempt.basicScore != null ? Number(attempt.basicScore) : undefined,
      aiScore: attempt.aiScore != null ? Number(attempt.aiScore) : undefined,
      masteryAchieved: attempt.masteryAchieved || false,
      firstAttemptSuccessRate:
        attempt.firstAttemptSuccessRate != null
          ? Number(attempt.firstAttemptSuccessRate)
          : undefined,
      learningEngagementRate: Number(attempt.learningEngagementRate) || 0,
      persistenceScore: attempt.persistenceScore,
      totalMark: attempt.totalMark || 0,
    },
    test: {
      id: test.id,
      title: test.title,
      description: test.description,
      status: test.status,
      scheduledDate: test.scheduledDate,
      duration: test.duration,
      createdAt: test.createdAt,
      createdBy: test.createdBy,
      lessonId: test.lessonId || undefined,
      questionCount: test.questionCount,
      questions: questions.map((q) => ({
        id: q.id,
        testId: q.testId,
        questionText: q.questionText,
        correctAnswer: q.correctAnswer,
        order: q.order,
      })),
    },
    questionResults: questionAttempts.map((qa) => ({
      id: qa.id,
      attemptId: qa.attemptId,
      questionId: qa.questionId,
      studentAnswer: qa.studentAnswer,
      isCorrect: qa.isCorrect,
      mark: qa.mark || 0,
      attemptsCount: qa.attemptsCount ?? 1,
      hintsUsed: qa.hintsUsed || 0,
      viewedMicroLearning: qa.microLearningViewed,
      timeTakenSeconds: qa.timeTakenSeconds || 0,
      answeredAt: qa.answeredAt,
      aiScore: qa.aiScore,
      aiFeedback: qa.aiFeedback,
      generatedHints: qa.generatedHints,
      usedNoHints: qa.usedNoHints,
      microLearningContent: qa.microLearningContent,
      answeredOnFirstAttempt: qa.answeredOnFirstAttempt || false,
      studyMaterialDownloaded: qa.studyMaterialDownloaded || false,
    })),
    student: profile
      ? { name: profile.name, email: profile.email }
      : null,
  };
}

export async function determineStartingDifficulty(
  studentId: string,
  testId: string | null,
): Promise<number> {
  const where: Record<string, unknown> = { studentId };
  if (testId) where.testId = testId;
  const row = await PerformanceMetric.findOne({
    where,
    order: [["calculatedAt", "DESC"]],
  });
  const score = row?.averageAiScore;
  if (score == null || typeof score !== "number") return 3;
  const accuracy = Number(score);
  if (accuracy >= 80) return 4;
  if (accuracy >= 60) return 3;
  if (accuracy >= 40) return 2;
  return 1;
}

function scoreToDifficulty(score: number): number {
  const s = Number(score);
  if (s >= 80) return 4;
  if (s >= 60) return 3;
  if (s >= 40) return 2;
  return 1;
}

async function getFirstQuestionForNewAttempt(
  testId: string,
  studentId: string,
  poolIds: string[],
): Promise<{ questionId: string; difficulty: number }> {
  if (poolIds.length === 0) throw new Error("No questions in pool");

  let targetDifficulty = 3;
  const previousAttempt = await TestAttempt.findOne({
    where: {
      testId,
      studentId,
      status: "completed",
    },
    order: [["completedAt", "DESC"]],
  });

  if (previousAttempt?.score != null) {
    const score = Number(previousAttempt.score);
    if (!Number.isNaN(score)) targetDifficulty = scoreToDifficulty(score);
  }

  const questions = await Question.findAll({
    where: { id: { [Op.in]: poolIds } },
    attributes: ["id", "difficulty"],
  });

  if (!questions.length) {
    return { questionId: poolIds[0], difficulty: targetDifficulty };
  }

  const idToDifficulty = new Map(
    questions.map((q) => [q.id, normDifficulty(q.difficulty)]),
  );
  const availableDifficulties = Array.from(
    new Set(questions.map((q) => normDifficulty(q.difficulty))),
  );
  const resolved =
    resolveAvailableDifficulty(targetDifficulty, availableDifficulties) ??
    availableDifficulties[0];
  const candidates = poolIds.filter((id) => idToDifficulty.get(id) === resolved);
  const pool = candidates.length > 0 ? candidates : poolIds;
  const chosenId = pool[Math.floor(Math.random() * pool.length)] ?? poolIds[0];
  const difficulty = idToDifficulty.get(chosenId) ?? targetDifficulty;

  return { questionId: chosenId, difficulty };
}

export async function startTestAttempt(testId: string, studentId: string) {
  const existingAttempt = await TestAttempt.findOne({
    where: {
      testId,
      studentId,
      status: "in_progress",
    },
  });

  if (existingAttempt) {
    return existingAttempt.id;
  }

  const test = await Test.findByPk(testId);
  if (!test) throw new Error("Test not found");

  const questionRows = await Question.findAll({
    where: { testId },
    attributes: ["id"],
  });
  const ids = questionRows.map((q) => q.id);
  const totalToAttempt =
    test.numberOfQuestions != null && test.numberOfQuestions > 0
      ? Math.min(test.numberOfQuestions, ids.length)
      : test.questionCount || ids.length;

  const { questionId: firstQuestionId, difficulty: firstDifficulty } =
    await getFirstQuestionForNewAttempt(testId, studentId, ids);

  const attempt = await TestAttempt.create({
    testId,
    studentId,
    startedAt: new Date(),
    status: "in_progress",
    totalQuestions: totalToAttempt,
    totalMark: test.totalMark || 0,
    correctAnswers: 0,
    hintsUsed: 0,
    selectedQuestionIds: ids,
    attemptedQuestionIds: [firstQuestionId],
    currentQuestionId: firstQuestionId,
    currentDifficulty: firstDifficulty,
    questionsAttemptedCount: 0,
  });

  try {
    await calculateAndSaveMetrics(attempt.studentId, attempt.testId);
  } catch (e) {
    console.error("Failed to update performance metrics:", e);
  }

  return attempt.id;
}

export async function getNextAdaptiveQuestion(
  attemptId: string,
  aiHistory?: AttemptHistoryItem[],
) {
  const attempt = await TestAttempt.findByPk(attemptId);
  if (!attempt) return null;

  const selected = attempt.selectedQuestionIds ?? [];
  const attempted = attempt.attemptedQuestionIds ?? [];
  const poolIds = selected.filter((id) => !attempted.includes(id));

  const questions = await Question.findAll({
    where: { id: { [Op.in]: poolIds } },
    attributes: ["id", "difficulty"],
  });

  if (!questions.length) return null;

  const norm = (d: number) => Math.max(1, Math.min(5, Number(d) || 3));
  const idToDifficulty = new Map(questions.map((q) => [q.id, norm(q.difficulty ?? 3)]));
  const availableDifficulties = Array.from(
    new Set(questions.map((q) => norm(q.difficulty ?? 3))),
  );

  const targetDifficulty = computeNextDifficulty(
    attempt.currentDifficulty ?? 3,
    aiHistory ?? [],
  );
  const resolved =
    resolveAvailableDifficulty(targetDifficulty, availableDifficulties) ??
    availableDifficulties[0];

  let candidates = poolIds.filter((id) => idToDifficulty.get(id) === resolved);
  if (candidates.length === 0) candidates = poolIds;
  const chosenId =
    candidates[Math.floor(Math.random() * candidates.length)] ?? poolIds[0];

  await attempt.update({
    currentDifficulty: resolved,
    currentQuestionId: chosenId,
    attemptedQuestionIds: [...attempted, chosenId],
  });

  return Question.findByPk(chosenId);
}

export async function updateDifficultyAfterAnswer(
  attemptId: string,
  questionId: string,
): Promise<void> {
  const qa = await QuestionAttempt.findOne({
    where: { attemptId, questionId },
  });
  const history =
    (qa?.attemptHistory as unknown as AttemptHistoryItem[] | null) ?? [];
  const att = await TestAttempt.findByPk(attemptId);
  const current = att?.currentDifficulty ?? 3;
  const next = computeNextDifficulty(current, history);
  await TestAttempt.update(
    { currentDifficulty: next },
    { where: { id: attemptId } },
  );
}

export async function submitAnswer(data: {
  attemptId: string;
  questionId: string;
  answer: string;
  timeTaken?: number;
  attemptsCount?: number;
  hintsUsed?: number;
  viewedMicroLearning?: boolean;
}) {
  const question = await Question.findByPk(data.questionId);
  if (!question) throw new Error("Question not found");

  let isCorrect =
    data.answer.toLowerCase().trim() ===
    question.correctAnswer.toLowerCase().trim();

  let feedback = isCorrect ? "Correct!" : undefined;
  let score = isCorrect ? 100 : 0;
  let aiScore: number | undefined = isCorrect ? 100 : undefined;

  if (!isCorrect && data.answer.trim().length > 0) {
    try {
      const evaluation = await evaluateAnswerOpenAI({
        questionText: question.questionText,
        correctAnswer: question.correctAnswer,
        studentAnswer: data.answer,
      });
      if (evaluation.isCorrect === true) {
        isCorrect = true;
        score = 100;
      }
      aiScore = evaluation.score;
      feedback = evaluation.feedback;
    } catch (err) {
      console.warn("AI Evaluation failed", err);
    }
  }

  const existing = await QuestionAttempt.findOne({
    where: {
      attemptId: data.attemptId,
      questionId: data.questionId,
    },
  });

  type HistItem = {
    answer: string;
    isCorrect: boolean;
    aiScore?: number;
    feedback?: string;
    timestamp: string;
  };

  let history: HistItem[] = [];
  if (existing?.attemptHistory && Array.isArray(existing.attemptHistory)) {
    history = existing.attemptHistory as HistItem[];
  }

  history.push({
    answer: data.answer,
    isCorrect,
    aiScore,
    feedback,
    timestamp: new Date().toISOString(),
  });

  const allAiScores = history
    .map((h) => h.aiScore)
    .filter((s): s is number => typeof s === "number");

  const bestAiScore =
    allAiScores.length > 0 ? Math.max(...allAiScores) : aiScore;

  const payload = {
    attemptId: data.attemptId,
    questionId: data.questionId,
    studentAnswer: data.answer,
    isCorrect,
    answeredAt: new Date(),
    timeTakenSeconds: data.timeTaken || 0,
    attemptsCount: data.attemptsCount || 1,
    hintsUsed: data.hintsUsed || 0,
    microLearningViewed: data.viewedMicroLearning || false,
    aiFeedback: feedback,
    aiScore: bestAiScore ?? null,
    attemptHistory: history,
    mark: question.mark || 0,
    difficulty: question.difficulty,
    answeredOnFirstAttempt: isCorrect && (data.attemptsCount ?? 1) === 1,
    usedNoHints: (data.hintsUsed || 0) === 0,
    showedPersistence: isCorrect && (data.attemptsCount || 1) > 1,
  };

  let qaRow: QuestionAttempt;
  if (existing) {
    await existing.update(payload);
    qaRow = existing;
  } else {
    qaRow = await QuestionAttempt.create(payload);
  }

  const aiHistory = qaRow.attemptHistory as unknown as AttemptHistoryItem[] | null;

  if (isCorrect) {
    const attemptRow = await TestAttempt.findByPk(data.attemptId);
    if (attemptRow) {
      const newCount = (attemptRow.questionsAttemptedCount ?? 0) + 1;
      await attemptRow.update({ questionsAttemptedCount: newCount });
      const totalQuestions = attemptRow.totalQuestions ?? 0;
      const isLastQuestion = totalQuestions > 0 && newCount >= totalQuestions;
      if (!isLastQuestion) {
        await getNextAdaptiveQuestion(data.attemptId, aiHistory ?? undefined);
      }
    } else {
      await getNextAdaptiveQuestion(data.attemptId, aiHistory ?? undefined);
    }
  }

  return {
    isCorrect,
    correctAnswer: question.correctAnswer,
    feedback,
    score,
  };
}

export async function useHint(
  attemptId: string,
  questionId: string,
  hintIndex: number,
  studentAnswer?: string,
): Promise<string> {
  const question = await Question.findByPk(questionId);
  if (!question) throw new Error("Question not found");

  const staticHints = question.hints || [];
  if (hintIndex < staticHints.length) {
    return staticHints[hintIndex];
  }

  const generatedIndex = hintIndex - staticHints.length;

  const qAttempt = await QuestionAttempt.findOne({
    where: { attemptId, questionId },
  });

  const generatedHints = qAttempt?.generatedHints || [];
  if (generatedHints[generatedIndex]) {
    return generatedHints[generatedIndex];
  }

  try {
    const newHint = await generateHintOpenAI({
      questionText: question.questionText,
      correctAnswer: question.correctAnswer,
      studentAnswer,
    });
    const updatedHints = [...generatedHints, newHint];
    if (qAttempt) {
      await qAttempt.update({ generatedHints: updatedHints });
    } else {
      await QuestionAttempt.create({
        attemptId,
        questionId,
        isCorrect: false,
        hintsUsed: 0,
        microLearningViewed: false,
        generatedHints: updatedHints,
      });
    }
    return newHint;
  } catch (err) {
    console.error("AI Hint Generation failed:", err);
    return "Think about the logic carefully! You can do it!";
  }
}

export async function getMicroLearning(
  questionId: string,
  attemptId?: string,
  studentQuestion?: string,
): Promise<string> {
  const question = await Question.findByPk(questionId);
  if (!question) return "";

  if (
    question.microLearning &&
    question.microLearning.trim() !== "" &&
    !studentQuestion
  ) {
    return question.microLearning;
  }

  if (attemptId) {
    const qAttempt = await QuestionAttempt.findOne({
      where: { attemptId, questionId },
    });

    if (qAttempt?.microLearningContent && !studentQuestion) {
      return qAttempt.microLearningContent;
    }

    try {
      const content = await generateMicroLearningOpenAI({
        questionText: question.questionText,
        correctAnswer: question.correctAnswer,
        studentQuestion,
      });
      if (qAttempt) {
        await qAttempt.update({ microLearningContent: content });
      } else {
        await QuestionAttempt.create({
          attemptId,
          questionId,
          isCorrect: false,
          hintsUsed: 0,
          microLearningViewed: false,
          microLearningContent: content,
        });
      }
      return content;
    } catch (err) {
      console.error("AI Micro-learning failed:", err);
      return "Learning is fun! Keep exploring this topic.";
    }
  }

  return "";
}

export async function trackStudyMaterialDownload(
  attemptId: string,
  questionId: string,
): Promise<void> {
  const existing = await QuestionAttempt.findOne({
    where: { attemptId, questionId },
  });
  if (existing) {
    await existing.update({
      studyMaterialDownloaded: true,
      downloadedAt: new Date(),
    });
  } else {
    await QuestionAttempt.create({
      attemptId,
      questionId,
      isCorrect: false,
      hintsUsed: 0,
      microLearningViewed: false,
      studyMaterialDownloaded: true,
      downloadedAt: new Date(),
    });
  }
}

/** Full scoring logic ported from frontend completeAttempt */
export async function completeAttempt(
  attemptId: string,
  metrics?: { timeTakenSeconds?: number },
) {
  const attemptData = await TestAttempt.findByPk(attemptId);
  if (!attemptData) throw new Error("Attempt not found");

  const testData = await Test.findByPk(attemptData.testId);
  if (!testData) throw new Error("Test not found");

  const qAttempts = await QuestionAttempt.findAll({
    where: { attemptId },
  });

  const attemptTotal = attemptData.totalQuestions;
  const questionsAnsweredCount = qAttempts.length;
  const totalQuestionsForAttempt =
    (attemptTotal != null && attemptTotal > 0
      ? attemptTotal
      : questionsAnsweredCount) || 1;

  type QARow = {
    attemptHistory?: Array<{ aiScore?: number }>;
    aiScore?: number | null;
    isCorrect?: boolean;
    hintsUsed?: number;
    microLearningViewed?: boolean;
    studyMaterialDownloaded?: boolean;
    difficulty?: number | null;
    mark?: number | null;
    timeTakenSeconds?: number | null;
    questionId: string;
    answeredOnFirstAttempt?: boolean;
    attemptsCount?: number | null;
  };

  const getAverageAiScore = (qa: QARow): number => {
    if (
      qa.attemptHistory &&
      Array.isArray(qa.attemptHistory) &&
      qa.attemptHistory.length > 0
    ) {
      const scores = qa.attemptHistory
        .map((h) => h?.aiScore)
        .filter((s): s is number => typeof s === "number");
      if (scores.length > 0) {
        return Math.round(
          scores.reduce((a: number, b: number) => a + b, 0) / scores.length,
        );
      }
    }
    return qa.aiScore ?? (qa.isCorrect ? 100 : 0);
  };

  const getDifficultyMultiplier = (difficulty: number | null | undefined) => {
    if (difficulty === null || difficulty === undefined) return 1.0;
    switch (difficulty) {
      case 1:
        return 1.0;
      case 2:
        return 0.9;
      case 3:
        return 0.75;
      case 4:
        return 0.6;
      case 5:
        return 0.5;
      default:
        return 1.0;
    }
  };

  const totalTimeTaken = qAttempts.reduce(
    (sum, qa) => sum + (qa.timeTakenSeconds || 0),
    0,
  );

  let totalWeightedMarks = 0;
  let totalQuestionMarks = 0;
  let correctCount = 0;
  let totalHintsUsedCount = 0;

  const totalTestMarks = testData.totalMark || 0;
  const safeTotalMarks = totalTestMarks > 0 ? totalTestMarks : 1;

  for (const qa of qAttempts) {
    const row = qa.toJSON() as QARow;
    const rawScore = getAverageAiScore(row);
    const isQuestionCorrect = rawScore >= 60;
    if (isQuestionCorrect) correctCount++;
    if (row.hintsUsed) totalHintsUsedCount += row.hintsUsed;

    const baseHintPenalty = (row.hintsUsed || 0) * 10;
    const baseMicroPenalty = row.microLearningViewed ? 20 : 0;
    const baseStudyPenalty = row.studyMaterialDownloaded ? 20 : 0;

    const diffMultiplier = getDifficultyMultiplier(row.difficulty);
    const totalPenalty =
      (baseHintPenalty + baseMicroPenalty + baseStudyPenalty) * diffMultiplier;

    const postPenaltyScore = Math.max(0, rawScore - totalPenalty);
    const questionMark = row.mark || 0;
    const weightedMark = (postPenaltyScore / 100) * questionMark;

    totalWeightedMarks += weightedMark;
    totalQuestionMarks += questionMark;
  }

  totalWeightedMarks =
    totalQuestionMarks > 0
      ? (totalWeightedMarks / totalQuestionMarks) * safeTotalMarks
      : 0;

  let finalScoreCalculated = Math.round(
    (totalWeightedMarks / safeTotalMarks) * 100,
  );

  const testDurationMinutesLimit = testData.duration || 0;
  let appliedTimePenaltyScore = 0;
  if (testDurationMinutesLimit > 0) {
    const timeTakenMinutesVal = totalTimeTaken / 60;
    const extraMinutesCount = Math.floor(
      timeTakenMinutesVal - testDurationMinutesLimit,
    );
    if (extraMinutesCount > 0) {
      let timePenaltyVal = extraMinutesCount * 1;
      if (extraMinutesCount > 5) timePenaltyVal += 10;
      appliedTimePenaltyScore = timePenaltyVal;
      finalScoreCalculated = Math.max(
        0,
        finalScoreCalculated - timePenaltyVal,
      );
    }
  }

  const engagedQuestionsCountVal = qAttempts.filter(
    (qa) => (qa.hintsUsed || 0) > 0 || qa.microLearningViewed,
  ).length;
  const learningEngagementRateVal =
    qAttempts.length > 0
      ? Math.round((engagedQuestionsCountVal / qAttempts.length) * 100)
      : 0;

  const averageTimePerQuestionVal =
    qAttempts.length > 0
      ? Math.round(totalTimeTaken / qAttempts.length)
      : 0;

  const firstAttemptCorrectCountVal = qAttempts.filter(
    (qa) => qa.isCorrect && qa.answeredOnFirstAttempt,
  ).length;
  const firstAttemptSuccessRateVal =
    qAttempts.length > 0
      ? Math.round((firstAttemptCorrectCountVal / qAttempts.length) * 100)
      : 0;

  const multiAttemptQuestionsVal = qAttempts.filter(
    (qa) => (qa.attemptsCount || 1) > 1,
  );
  const persistedCorrectCountVal = multiAttemptQuestionsVal.filter((qa) => {
    const score = getAverageAiScore(qa.toJSON() as QARow);
    return score >= 60;
  }).length;
  const persistenceScoreVal =
    multiAttemptQuestionsVal.length > 0
      ? Math.round(
        (persistedCorrectCountVal / multiAttemptQuestionsVal.length) * 100,
      )
      : 100;

  const masteryAchievedVal =
    finalScoreCalculated >= 90 && firstAttemptSuccessRateVal >= 80;

  const basicScoreVal = Math.round(
    (totalWeightedMarks / safeTotalMarks) * 100,
  );

  const fastCorrectCountVal = qAttempts.filter((qa) => {
    const score = getAverageAiScore(qa.toJSON() as QARow);
    return score >= 60 && (qa.timeTakenSeconds || 0) < 30;
  }).length;
  const confidenceIndicatorVal =
    correctCount > 0
      ? Math.round((fastCorrectCountVal / correctCount) * 100)
      : 0;

  const questionsRequiringStudyCountVal = qAttempts.filter((qa) => {
    const raw = getAverageAiScore(qa.toJSON() as QARow);
    const diffM = getDifficultyMultiplier(qa.difficulty);
    const baseHintPenalty = (qa.hintsUsed || 0) * 10;
    const baseMicroPenalty = qa.microLearningViewed ? 20 : 0;
    const baseStudyPenalty = qa.studyMaterialDownloaded ? 20 : 0;
    const totalPenalty =
      (baseHintPenalty + baseMicroPenalty + baseStudyPenalty) * diffM;
    const postPenaltyScore = Math.max(0, raw - totalPenalty);
    return postPenaltyScore < 60;
  }).length;

  const hintDependencyRateVal =
    correctCount > 0
      ? Math.round(
        (qAttempts.filter(
          (qa) =>
            (Number(qa.aiScore) || 0) >= 60 && (qa.hintsUsed || 0) > 0,
        ).length /
          correctCount) *
        100,
      )
      : 0;

  const scoreWithPenalties = Math.min(
    100,
    Math.max(0, finalScoreCalculated),
  );

  await attemptData.update({
    status: "completed",
    completedAt: new Date(),
    score: scoreWithPenalties,
    correctAnswers: correctCount,
    totalQuestions: totalQuestionsForAttempt,
    hintsUsed: totalHintsUsedCount,
    learningEngagementRate: learningEngagementRateVal,
    averageTimePerQuestion: averageTimePerQuestionVal,
    firstAttemptSuccessRate: firstAttemptSuccessRateVal,
    persistenceScore: persistenceScoreVal,
    masteryAchieved: masteryAchievedVal,
    basicScore: basicScoreVal,
    confidenceIndicator: confidenceIndicatorVal,
    questionsRequiringStudy: questionsRequiringStudyCountVal,
    hintDependencyRate: hintDependencyRateVal,
    timeTakenSeconds:
      metrics?.timeTakenSeconds ?? attemptData.timeTakenSeconds,
  });

  await calculateAndSaveMetrics(attemptData.studentId, attemptData.testId);

  const fullTest = await Test.findByPk(attemptData.testId);

  return {
    attempt: attemptData,
    questionResults: [],
    test: fullTest,
  };
}

export function mapAttempt(a: TestAttempt) {
  return {
    id: a.id,
    studentId: a.studentId,
    testId: a.testId,
    startedAt: a.startedAt,
    status: a.status,
    totalQuestions: a.totalQuestions ?? 0,
    totalMark: a.totalMark ?? 0,
    correctAnswers: a.correctAnswers ?? 0,
    hintsUsed: a.hintsUsed ?? 0,
    completedAt: a.completedAt ?? undefined,
    timeTakenSeconds: a.timeTakenSeconds ?? 0,
    score: Number(a.score) || 0,
    basicScore: a.basicScore != null ? Number(a.basicScore) : undefined,
    aiScore: a.aiScore != null ? Number(a.aiScore) : undefined,
    currentQuestionId: a.currentQuestionId ?? undefined,
    attemptedQuestionsCount: a.attemptedQuestionIds?.length ?? 0,
    questionsAttemptedCount: a.questionsAttemptedCount ?? 0,
  };
}
