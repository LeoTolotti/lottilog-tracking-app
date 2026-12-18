// Expo config: extends app.json with values from .env (see .env.example)
require("dotenv").config({ quiet: true });

module.exports = ({ config }) => ({
  ...config,
  extra: {
    apiUrl: process.env.API_URL || "http://localhost:3000/",
    geocodingApiKey: process.env.GOOGLE_GEOCODING_API_KEY || "",
  },
});
