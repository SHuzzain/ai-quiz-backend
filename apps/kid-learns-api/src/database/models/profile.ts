import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class Profile extends Model {
  declare id: string;
  declare userId: string;
  declare name: string;
  declare email: string;
  declare avatarUrl: string | null;
  declare grade: number | null;
  declare readonly createdAt: Date;
  declare lastActiveAt: Date;
  declare readonly updatedAt: Date;
}

Profile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: { type: DataTypes.UUID, allowNull: false, unique: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    avatarUrl: DataTypes.STRING,
    grade: DataTypes.INTEGER,
    lastActiveAt: { type: DataTypes.DATE, allowNull: false },
  },
  {
    sequelize,
    tableName: "profiles",
    underscored: true,
    timestamps: true,
  },
);
