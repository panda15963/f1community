export const ROUTES = {
  home: "/",
  community: "/community",
  races: "/races",
  drivers: "/drivers",
  teams: "/teams",
  circuits: "/circuits",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  admin: "/admin",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
