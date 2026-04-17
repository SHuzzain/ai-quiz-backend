import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class QuestionBankItem extends Model {
  declare id: string;
  declare lessonId: string | null;
  declare testIds: string[];
  declare questionText: string;
  declare correctAnswer: string;
  declare working: string | null;
  declare topic: string;
  declare conceptTested: string;
  declare marks: number;
  declare difficulty: number;
  declare createdBy: string | null;
  declare maxAttemptsBeforeStudy: number | null;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

QuestionBankItem.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    lessonId: DataTypes.UUID,
    testIds: { type: DataTypes.ARRAY(DataTypes.UUID), defaultValue: [] },
    questionText: { type: DataTypes.TEXT, allowNull: false },
    correctAnswer: { type: DataTypes.TEXT, allowNull: false },
    working: DataTypes.TEXT,
    topic: { type: DataTypes.STRING, allowNull: false },
    conceptTested: { type: DataTypes.STRING, allowNull: false },
    marks: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    difficulty: { type: DataTypes.INTEGER, allowNull: false },
    createdBy: DataTypes.UUID,
    maxAttemptsBeforeStudy: DataTypes.INTEGER,
  },
  {
    sequelize,
    tableName: "question_bank_items",
    underscored: true,
    timestamps: true,
  },
);
