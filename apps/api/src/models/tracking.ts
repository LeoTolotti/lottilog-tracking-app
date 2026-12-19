import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
  type Sequelize,
} from "sequelize";
import type { Product } from "./product";

export class Tracking extends Model<InferAttributes<Tracking>, InferCreationAttributes<Tracking>> {
  declare id: CreationOptional<number>;
  declare code: string;
  declare local: CreationOptional<string | null>;
  declare userId: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  // Filled when queried with `include: [{ model: Product }]`
  declare Products?: NonAttribute<Product[]>;
}

export function initTracking(sequelize: Sequelize): typeof Tracking {
  Tracking.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      code: DataTypes.STRING,
      local: DataTypes.STRING,
      userId: DataTypes.INTEGER,
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    { sequelize, modelName: "Tracking" }
  );
  return Tracking;
}
