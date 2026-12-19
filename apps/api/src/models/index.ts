import { Sequelize, type Options } from "sequelize";
import { initProduct } from "./product";
import { initToken } from "./token";
import { initTracking } from "./tracking";
import { initUser } from "./user";

type DatabaseConfig = Options & { use_env_variable?: string };

// config/database.js stays in JavaScript because sequelize-cli reads it
// directly; src/ and dist/ sit at the same depth, so this path works in both.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const databaseConfig = require("../../config/database.js") as Record<string, DatabaseConfig>;

const env = process.env.NODE_ENV ?? "development";
const config = databaseConfig[env];
if (!config) {
  throw new Error(`No database settings for NODE_ENV="${env}" in config/database.js`);
}

const sequelize = config.use_env_variable
  ? new Sequelize(process.env[config.use_env_variable] ?? "", config)
  : new Sequelize(config);

const User = initUser(sequelize);
const Tracking = initTracking(sequelize);
const Product = initProduct(sequelize);
const Token = initToken(sequelize);

User.hasMany(Tracking, { foreignKey: "userId" });
Tracking.belongsTo(User, { foreignKey: "userId" });
Tracking.hasMany(Product, { foreignKey: "trackingId" });
Product.belongsTo(Tracking, { foreignKey: "trackingId" });

export const models = { sequelize, User, Tracking, Product, Token };
export type Models = typeof models;
