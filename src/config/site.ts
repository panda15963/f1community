import { ROUTES } from "@/lib/constants/routes";

export type NavKey =
  | "community"
  | "lounge"
  | "races"
  | "standings"
  | "regulations"
  | "guide"
  | "history"
  | "drivers"
  | "teams"
  | "circuits"
  | "compare"
  | "simulator"
  | "predictions"
  | "live"
  | "fantasy"
  | "arcade"
  | "radio";

export type NavGroupKey = "racing" | "grid" | "fanZone";

export interface NavItem {
  key: NavKey;
  label: string;
  href: string;
}

export type TopNavEntry =
  | {
      type: "link";
      key: NavKey;
      href: string;
    }
  | {
      type: "dropdown";
      groupKey: NavGroupKey;
      items: NavItem[];
    };

export const siteConfig = {
  name: "F1 Community",
  description:
    "Formula 1 fan community, race calendar, live standings, predictions, drivers, constructors, and circuit telemetry hub.",
  navItems: [
    { key: "community", label: "Community", href: ROUTES.community },
    { key: "lounge", label: "Paddock Lounge", href: ROUTES.lounge },
    { key: "races", label: "Schedule", href: ROUTES.races },
    { key: "standings", label: "Standings", href: ROUTES.standings },
    { key: "regulations", label: "Regulations", href: ROUTES.regulations },
    { key: "guide", label: "F1 Guide", href: ROUTES.guide },
    { key: "history", label: "History", href: ROUTES.history },
    { key: "predictions", label: "Predictions", href: ROUTES.predictions },
    { key: "live", label: "Live Timing", href: ROUTES.live },
    { key: "fantasy", label: "F1 Fantasy", href: ROUTES.fantasy },
    { key: "arcade", label: "Arcade & Quiz", href: ROUTES.arcade },
    { key: "drivers", label: "Drivers", href: ROUTES.drivers },
    { key: "teams", label: "Teams", href: ROUTES.teams },
    { key: "compare", label: "H2H Compare", href: ROUTES.compare },
    { key: "simulator", label: "Simulator", href: ROUTES.simulator },
    { key: "circuits", label: "Circuits", href: ROUTES.circuits },
    { key: "radio", label: "Radio", href: ROUTES.radio },
  ] satisfies NavItem[],
  topNav: [
    {
      type: "link",
      key: "community",
      href: ROUTES.community,
    },
    {
      type: "dropdown",
      groupKey: "racing",
      items: [
        { key: "live", label: "Live Timing", href: ROUTES.live },
        { key: "races", label: "Schedule", href: ROUTES.races },
        { key: "standings", label: "Standings", href: ROUTES.standings },
        { key: "regulations", label: "Regulations", href: ROUTES.regulations },
        { key: "guide", label: "F1 Guide", href: ROUTES.guide },
        { key: "history", label: "History", href: ROUTES.history },
        { key: "circuits", label: "Circuits", href: ROUTES.circuits },
      ],
    },
    {
      type: "dropdown",
      groupKey: "grid",
      items: [
        { key: "drivers", label: "Drivers", href: ROUTES.drivers },
        { key: "teams", label: "Teams", href: ROUTES.teams },
        { key: "compare", label: "H2H Compare", href: ROUTES.compare },
      ],
    },
    {
      type: "dropdown",
      groupKey: "fanZone",
      items: [
        { key: "fantasy", label: "F1 Fantasy", href: ROUTES.fantasy },
        { key: "arcade", label: "Arcade & Quiz", href: ROUTES.arcade },
        { key: "lounge", label: "Paddock Lounge", href: ROUTES.lounge },
        { key: "predictions", label: "Predictions", href: ROUTES.predictions },
        { key: "simulator", label: "Simulator", href: ROUTES.simulator },
        { key: "radio", label: "Radio", href: ROUTES.radio },
      ],
    },
  ] satisfies TopNavEntry[],
} as const;
