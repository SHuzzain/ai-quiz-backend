import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class Test extends Model {
  declare id: string;
  declare title: string;
  declare description: string;
  declare scheduledDate: Date;
  declare duration: number;
  declare createdAt: Date;
  declare createdBy: string;
  declare status: string;
  declare questionCount: number;
  declare lessonId: string | null;
  declare updatedAt: Date;
  declare totalMark: number | null;
  declare numberOfQuestions: number | null;
  declare conditions: unknown;
}

Test.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
    scheduledDate: { type: DataTypes.DATE, allowNull: false },
    duration: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
    createdBy: { type: DataTypes.UUID, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false, defaultValue: "draft" },
    questionCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    lessonId: DataTypes.UUID,
    totalMark: DataTypes.INTEGER,
    numberOfQuestions: DataTypes.INTEGER,
    conditions: DataTypes.JSONB,
  },
  {
    sequelize,
    tableName: "tests",
    underscored: true,
    timestamps: true,
  },
);
