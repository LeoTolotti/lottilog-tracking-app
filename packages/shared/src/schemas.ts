import { z } from "zod";

// Request bodies. The API validates with these; the app gets the same types.

/** A non-empty string, with the same message whether it is missing or blank. */
const required = (label: string, { trim = true } = {}) => {
  const message = `${label} is required`;
  const text = z.string({ error: message });
  return (trim ? text.trim() : text).min(1, message);
};

const code = required("Code");

export const loginRequest = z.object({
  name: required("Name"),
  password: required("Password", { trim: false }),
});

export const rastreioRequest = z.object({ code });

/** Expo push token. Its exact format is checked by the API with the Expo SDK. */
export const tokenRequest = z.object({ token: required("Token") });

export const verifyPassRequest = z.object({
  senhaAntiga: z.string(),
  novaSenha: z.string(),
  confNovaSenha: z.string(),
});

export const createRequest = z.object({
  code,
  product: required("Product"),
  local: z.string().optional(),
});

export const searchProductRequest = z.object({ code });

export const updateRequest = z.object({
  code,
  local: z.string().optional(),
  product: z.string().optional(),
});

/** Sent by the admin form: an empty recipient means every registered device. */
export const notificationsRequest = z.object({
  recipient: z.string().optional(),
  title: z.string().optional(),
  message: required("Message", { trim: false }),
});

export type LoginRequest = z.infer<typeof loginRequest>;
export type RastreioRequest = z.infer<typeof rastreioRequest>;
export type TokenRequest = z.infer<typeof tokenRequest>;
export type VerifyPassRequest = z.infer<typeof verifyPassRequest>;
export type CreateRequest = z.infer<typeof createRequest>;
export type SearchProductRequest = z.infer<typeof searchProductRequest>;
export type UpdateRequest = z.infer<typeof updateRequest>;
export type NotificationsRequest = z.infer<typeof notificationsRequest>;
