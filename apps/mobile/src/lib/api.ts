import {
  routes,
  type CreateRequest,
  type CreateResponse,
  type ErrorResponse,
  type LoginRequest,
  type LoginResponse,
  type RastreioRequest,
  type RastreioResponse,
  type RoutePath,
  type SearchProductRequest,
  type SearchProductResponse,
  type TokenRequest,
  type UpdateRequest,
  type UpdateResponse,
  type VerifyPassRequest,
  type VerifyPassResponse,
} from "@lottilog/shared";

import { apiUrl } from "./config";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

const NETWORK_ERROR = "Sem conexão com o servidor";

/** Turns any error body the API sends into one sentence for the screen. */
export function errorMessage(status: number, body: unknown): string {
  if (typeof body === "string" && body) return body;
  if (body && typeof body === "object") {
    const { error, issues } = body as Partial<ErrorResponse>;
    const firstIssue = issues?.[0]?.message;
    if (firstIssue) return firstIssue;
    if (error) return error;
  }
  if (status === 401) return "Sessão expirada, entre de novo";
  return `Erro ${status} no servidor`;
}

async function post<Res>(path: RoutePath, body: unknown, token?: string): Promise<ApiResult<Res>> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${apiUrl}${path}`, { method: "POST", headers, body: JSON.stringify(body) });
  } catch {
    return { ok: false, status: 0, error: NETWORK_ERROR };
  }

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!response.ok) return { ok: false, status: response.status, error: errorMessage(response.status, data) };
  return { ok: true, data: data as Res };
}

/** Every call the app makes, typed by the shared contract. */
export const api = {
  login: (body: LoginRequest) => post<LoginResponse>(routes.login, body),
  rastreio: (body: RastreioRequest) => post<RastreioResponse>(routes.rastreio, body),
  registerPushToken: (body: TokenRequest) => post<null>(routes.token, body),
  verifyPass: (token: string, body: VerifyPassRequest) => post<VerifyPassResponse>(routes.verifyPass, body, token),
  create: (token: string, body: CreateRequest) => post<CreateResponse>(routes.create, body, token),
  searchProduct: (token: string, body: SearchProductRequest) =>
    post<SearchProductResponse>(routes.searchProduct, body, token),
  update: (token: string, body: UpdateRequest) => post<UpdateResponse>(routes.update, body, token),
};
