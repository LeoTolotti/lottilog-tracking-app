require("dotenv").config({ quiet: true });
const models = require("../models");
const { createApp } = require("./app");

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  console.error("Set JWT_SECRET in .env (see .env.example)");
  process.exit(1);
}

const port = process.env.PORT || 3000;
createApp({ models, jwtSecret }).listen(port, () => {
  console.log(`LottiLog API listening on port ${port}`);
});
