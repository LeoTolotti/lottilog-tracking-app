/** Every API path, in one place for the API and the app. */
export const routes = {
  login: "/login",
  rastreio: "/rastreio",
  token: "/token",
  verifyPass: "/verifyPass",
  create: "/create",
  searchProduct: "/searchProduct",
  update: "/update",
  notifications: "/notifications",
} as const;

export type RouteName = keyof typeof routes;
export type RoutePath = (typeof routes)[RouteName];
