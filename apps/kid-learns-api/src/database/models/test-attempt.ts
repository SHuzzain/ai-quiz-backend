import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class TestAttempt extends Model {
  declare id: string;
  declare testId: string;
  declare studentId: string;
  declare startedAt: Date;
  declare completedAt: Date | null;
  declare status: string;
  declare score: number | null;
  declare totalQuestions: number;
  declare correctAnswers: number;
  declare hintsUsed: number;
  declare timeTakenSeconds: number | null;
  declare basicScore: number | null;
  declare aiScore: number | null;
  declare aiScoreBreakdown: unknown;
  declare learningEngagementRate: number | null;
  declare averageTimePerQuestion: number | null;
  declare firstAttemptSuccessRate: number | null;
  declare hintDependencyRate: number | null;
  declare persistenceScore: number | null;
  declare confidenceIndicator: number | null;
  declare forcedStudyBreaks: number | null;
  declare masteryAchieved: boolean | null;
  declare questionsRequiringStudy: number | null;
  declare totalMark: number | null;
  declare selectedQuestionIds: string[] | null;
  declare attemptedQuestionIds: string[] | null;
  declare remainingQuestionIds: string[] | null;
  declare currentDifficulty: number | null;
  declare questionsAttemptedCount: number | null;
  declare currentQuestionId: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

TestAttempt.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    testId: { type: DataTypes.UUID, allowNull: false },
    studentId: { type: DataTypes.UUID, allowNull: false },
    startedAt: { type: DataTypes.DATE, allowNull: false },
    completedAt: DataTypes.DATE,
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: "in_progress" },
    score: DataTypes.DECIMAL,
    totalQuestions: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    correctAnswers: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    hintsUsed: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    timeTakenSeconds: DataTypes.INTEGER,
    basicScore: DataTypes.DECIMAL,
    aiScore: DataTypes.DECIMAL,
    aiScoreBreakdown: DataTypes.JSONB,
    learningEngagementRate: DataTypes.DECIMAL,
    averageTimePerQuestion: DataTypes.DECIMAL,
    firstAttemptSuccessRate: DataTypes.DECIMAL,
    hintDependencyRate: DataTypes.DECIMAL,
    persistenceScore: DataTypes.DECIMAL,
    confidenceIndicator: DataTypes.DECIMAL,
    forcedStudyBreaks: DataTypes.INTEGER,
    masteryAchieved: DataTypes.BOOLEAN,
    questionsRequiringStudy: DataTypes.INTEGER,
    totalMark: DataTypes.INTEGER,
    selectedQuestionIds: DataTypes.ARRAY(DataTypes.UUID),
    attemptedQuestionIds: DataTypes.ARRAY(DataTypes.UUID),
    remainingQuestionIds: DataTypes.ARRAY(DataTypes.UUID),
    currentDifficulty: DataTypes.INTEGER,
    questionsAttemptedCount: DataTypes.INTEGER,
    currentQuestionId: DataTypes.UUID,
  },
  {
    sequelize,
    tableName: "test_attempts",
    underscored: true,
    timestamps: true,
  },
);
