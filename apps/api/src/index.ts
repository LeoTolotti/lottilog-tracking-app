import dotenv from "dotenv";
import { createApp } from "./app";
import { models } from "./models";

dotenv.config({ quiet: true });

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  console.error("Set JWT_SECRET in .env (see .env.example)");
  process.exit(1);
}

const port = Number(process.env.PORT ?? 3000);
createApp({ models, jwtSecret }).listen(port, () => {
  console.log(`LottiLog API listening on port ${port}`);
});
