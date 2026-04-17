import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class User extends Model {
  declare id: string;
  declare email: string;
  declare passwordHash: string;
  declare readonly createdAt: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
  },
  {
    sequelize,
    tableName: "users",
    underscored: true,
    timestamps: true,
    updatedAt: false,
  },
);
