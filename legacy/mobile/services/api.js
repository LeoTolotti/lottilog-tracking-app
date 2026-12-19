import AsyncStorage from "@react-native-async-storage/async-storage";
import config from "../config/app";

export const SESSION_KEY = "userData";

export async function getSession() {
  const stored = await AsyncStorage.getItem(SESSION_KEY);
  return stored ? JSON.parse(stored) : null;
}

export function saveSession(session) {
  return AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  return AsyncStorage.removeItem(SESSION_KEY);
}

/**
 * POSTs JSON to the API. Authenticated calls send the stored token.
 * Resolves to { ok, status, data }.
 */
export async function post(path, body, { auth = false } = {}) {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (auth) {
    const session = await getSession();
    if (session?.token) headers.Authorization = `Bearer ${session.token}`;
  }

  const response = await fetch(`${config.urlRoot}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const text = await response.text();
  return {
    ok: response.ok,
    status: response.status,
    data: text ? JSON.parse(text) : null,
  };
}
