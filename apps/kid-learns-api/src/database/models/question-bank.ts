import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class QuestionBank extends Model {
  declare id: string;
  declare title: string;
  declare lessonId: string | null;
  declare questions: unknown;
  declare configurations: unknown;
  declare createdBy: string | null;
  declare topic: string | null;
  declare concept: string | null;
  declare difficultyReason: string | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

QuestionBank.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: { type: DataTypes.STRING, allowNull: false },
    lessonId: DataTypes.UUID,
    questions: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    configurations: DataTypes.JSONB,
    createdBy: DataTypes.UUID,
    topic: DataTypes.STRING,
    concept: DataTypes.STRING,
    difficultyReason: { type: DataTypes.STRING, field: "difficulty_reason" },
  },
  {
    sequelize,
    tableName: "question_bank",
    underscored: true,
    timestamps: true,
  },
);
