// Sequelize settings, read from environment variables (see .env.example).
// Used by the API and by sequelize-cli (see .sequelizerc).
require("dotenv").config({ quiet: true });

const base = {
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || null,
  database: process.env.DB_NAME || "lottilog",
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  dialect: "mysql",
  logging: false,
};

module.exports = {
  development: base,
  production: base,
  // Tests run against an in-memory SQLite database
  test: { dialect: "sqlite", storage: ":memory:", logging: false },
};
