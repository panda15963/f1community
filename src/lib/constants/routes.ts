export const ROUTES = {
  home: "/",
  community: "/community",
  races: "/races",
  standings: "/standings",
  regulations: "/regulations",
  guide: "/guide",
  history: "/history",
  drivers: "/drivers",
  teams: "/teams",
  circuits: "/circuits",
  predictions: "/predictions",
  radio: "/radio",
  pricing: "/pricing",
  profile: "/profile",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  admin: "/admin",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
