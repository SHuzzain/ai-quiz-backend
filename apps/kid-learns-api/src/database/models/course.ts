import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/db";

export class Course extends Model {
  declare id: string;
  declare name: string;
  declare description: string;
  declare price: number;
  declare imageUrl: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Course.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    price: { type: DataTypes.DECIMAL, allowNull: false },
    imageUrl: { type: DataTypes.STRING, allowNull: false },
  },
  {
    sequelize,
    tableName: "courses",
    underscored: true,
    timestamps: true,
  },
);
