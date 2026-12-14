import { ROUTES } from "@/lib/constants/routes";

export type NavKey =
  | "community"
  | "races"
  | "drivers"
  | "teams"
  | "circuits"
  | "predictions";

export interface NavItem {
  key: NavKey;
  label: string;
  href: string;
}

export const siteConfig = {
  name: "F1 Community",
  description:
    "Formula 1 fan community, race calendar, live standings, predictions, drivers, constructors, and circuit telemetry hub.",
  navItems: [
    { key: "community", label: "Community", href: ROUTES.community },
    { key: "races", label: "Schedule", href: ROUTES.races },
    { key: "predictions", label: "Predictions", href: ROUTES.predictions },
    { key: "drivers", label: "Drivers", href: ROUTES.drivers },
    { key: "teams", label: "Teams", href: ROUTES.teams },
    { key: "circuits", label: "Circuits", href: ROUTES.circuits },
  ] satisfies NavItem[],
} as const;
