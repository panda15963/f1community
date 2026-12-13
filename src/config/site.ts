import { ROUTES } from "@/lib/constants/routes";

export interface NavItem {
  label: string;
  href: string;
}

export const siteConfig = {
  name: "F1 Community",
  description: "Formula 1 팬들을 위한 커뮤니티, 레이스 일정, 드라이버·팀·서킷 정보 허브",
  navItems: [
    { label: "커뮤니티", href: ROUTES.community },
    { label: "레이스", href: ROUTES.races },
    { label: "드라이버", href: ROUTES.drivers },
    { label: "팀", href: ROUTES.teams },
    { label: "서킷", href: ROUTES.circuits },
  ] satisfies NavItem[],
} as const;
