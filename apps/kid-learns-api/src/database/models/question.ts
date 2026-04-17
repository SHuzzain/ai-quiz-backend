import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class Question extends Model {
  declare id: string;
  declare testId: string;
  declare questionText: string;
  declare correctAnswer: string;
  declare hints: string[];
  declare microLearning: string;
  declare order: number;
  declare maxAttemptsBeforeStudy: number | null;
  declare topic: string | null;
  declare concept: string | null;
  declare mark: number | null;
  declare difficulty: number | null;
  declare difficultyReason: string | null;
  declare working: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Question.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    testId: { type: DataTypes.UUID, allowNull: false },
    questionText: { type: DataTypes.TEXT, allowNull: false },
    correctAnswer: { type: DataTypes.TEXT, allowNull: false },
    hints: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
    microLearning: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
    order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    maxAttemptsBeforeStudy: DataTypes.INTEGER,
    topic: DataTypes.STRING,
    concept: DataTypes.STRING,
    mark: DataTypes.INTEGER,
    difficulty: DataTypes.SMALLINT,
    difficultyReason: { type: DataTypes.STRING, field: "difficulty_reason" },
    working: DataTypes.TEXT,
  },
  {
    sequelize,
    tableName: "questions",
    underscored: true,
    timestamps: true,
  },
);
