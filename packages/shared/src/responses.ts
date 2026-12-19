// Response bodies as they travel in JSON: dates arrive as ISO strings.

export interface PublicUser {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDto {
  id: number;
  name: string;
  trackingId: number;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingDto {
  id: number;
  code: string;
  local: string | null;
  userId: number;
  createdAt: string;
  updatedAt: string;
  Products: ProductDto[];
}

export interface LoginResponse {
  user: PublicUser;
  token: string;
}

/** A sentence for the customer, or "Nenhum produto encontrado". */
export type RastreioResponse = string;

/** QR code of the tracking code, as a PNG data URL. */
export type CreateResponse = string;

export type SearchProductResponse = TrackingDto;

/** Confirmation message shown to staff. */
export type UpdateResponse = string;
export type VerifyPassResponse = string;

export interface NotificationsResponse {
  sent: number;
  tickets: unknown[];
}

export interface ValidationIssue {
  path: string;
  message: string;
}

/** Every error response; `issues` is present when the body failed validation. */
export interface ErrorResponse {
  error: string;
  issues?: ValidationIssue[];
}
