import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class Lesson extends Model {
  declare id: string;
  declare title: string;
  declare description: string | null;
  declare uploadedAt: Date;
  declare uploadedBy: string;
  declare files: unknown;
  declare readonly updatedAt: Date;
}

Lesson.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT,
    uploadedAt: { type: DataTypes.DATE, allowNull: false },
    uploadedBy: { type: DataTypes.UUID, allowNull: false },
    files: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
  },
  {
    sequelize,
    tableName: "lessons",
    underscored: true,
    timestamps: true,
    createdAt: false,
  },
);
