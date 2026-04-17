import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class PerformanceMetric extends Model {
  declare id: string;
  declare studentId: string | null;
  declare testId: string | null;
  declare averageBasicScore: number | null;
  declare averageAiScore: number | null;
  declare totalAttempts: number | null;
  declare improvementRate: number | null;
  declare consistencyScore: number | null;
  declare averageHintUsage: number | null;
  declare averageLearningEngagement: number | null;
  declare averageTimeEfficiency: number | null;
  declare strongTopics: string[] | null;
  declare weakTopics: string[] | null;
  declare calculatedAt: Date;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

PerformanceMetric.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    studentId: DataTypes.UUID,
    testId: DataTypes.UUID,
    averageBasicScore: DataTypes.DECIMAL,
    averageAiScore: DataTypes.DECIMAL,
    totalAttempts: DataTypes.INTEGER,
    improvementRate: DataTypes.DECIMAL,
    consistencyScore: DataTypes.DECIMAL,
    averageHintUsage: DataTypes.DECIMAL,
    averageLearningEngagement: DataTypes.DECIMAL,
    averageTimeEfficiency: DataTypes.DECIMAL,
    strongTopics: DataTypes.ARRAY(DataTypes.TEXT),
    weakTopics: DataTypes.ARRAY(DataTypes.TEXT),
    calculatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    tableName: "performance_metrics",
    underscored: true,
    timestamps: true,
  },
);
