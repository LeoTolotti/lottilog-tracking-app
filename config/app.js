import Constants from "expo-constants";

const extra = Constants.expoConfig?.extra ?? {};

// Values come from .env through app.config.js
export default {
  urlRoot: extra.apiUrl,
  geocodingAPI: extra.geocodingApiKey,
};
