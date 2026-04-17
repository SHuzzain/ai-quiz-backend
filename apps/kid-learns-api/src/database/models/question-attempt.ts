import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class QuestionAttempt extends Model {
  declare id: string;
  declare attemptId: string;
  declare questionId: string;
  declare studentAnswer: string | null;
  declare isCorrect: boolean;
  declare hintsUsed: number;
  declare microLearningViewed: boolean;
  declare answeredAt: Date | null;
  declare attemptsCount: number | null;
  declare timeTakenSeconds: number | null;
  declare aiFeedback: string | null;
  declare aiScore: number | null;
  declare attemptHistory: unknown;
  declare mark: number | null;
  declare difficulty: number | null;
  declare answeredOnFirstAttempt: boolean | null;
  declare usedNoHints: boolean | null;
  declare showedPersistence: boolean | null;
  declare studyMaterialDownloaded: boolean | null;
  declare downloadedAt: Date | null;
  declare generatedHints: string[] | null;
  declare microLearningContent: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

QuestionAttempt.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    attemptId: { type: DataTypes.UUID, allowNull: false },
    questionId: { type: DataTypes.UUID, allowNull: false },
    studentAnswer: DataTypes.TEXT,
    isCorrect: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    hintsUsed: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    microLearningViewed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    answeredAt: DataTypes.DATE,
    attemptsCount: DataTypes.INTEGER,
    timeTakenSeconds: DataTypes.INTEGER,
    aiFeedback: DataTypes.TEXT,
    aiScore: DataTypes.INTEGER,
    attemptHistory: DataTypes.JSONB,
    mark: DataTypes.INTEGER,
    difficulty: DataTypes.SMALLINT,
    answeredOnFirstAttempt: DataTypes.BOOLEAN,
    usedNoHints: DataTypes.BOOLEAN,
    showedPersistence: DataTypes.BOOLEAN,
    studyMaterialDownloaded: DataTypes.BOOLEAN,
    downloadedAt: DataTypes.DATE,
    generatedHints: DataTypes.ARRAY(DataTypes.TEXT),
    microLearningContent: DataTypes.TEXT,
  },
  {
    sequelize,
    tableName: "question_attempts",
    underscored: true,
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["attempt_id", "question_id"],
        name: "question_attempts_attempt_question_unique",
      },
    ],
  },
);
