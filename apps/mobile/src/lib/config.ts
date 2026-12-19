// EXPO_PUBLIC_ variables are inlined at build time (see .env.example).
// On a phone, use your computer's LAN IP: localhost is the phone itself.
export const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000").replace(/\/+$/, "");
