import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class UserRole extends Model {
  declare id: string;
  declare userId: string;
  declare role: "admin" | "student";
}

UserRole.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: { type: DataTypes.UUID, allowNull: false },
    role: { type: DataTypes.STRING(20), allowNull: false },
  },
  {
    sequelize,
    tableName: "user_roles",
    underscored: true,
    timestamps: false,
  },
);
