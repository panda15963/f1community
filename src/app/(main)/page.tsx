import Link from "next/link";
import { Card } from "@/components/common/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants/routes";

const quickLinks = [
  {
    title: "커뮤니티",
    description: "F1 팬들과 자유롭게 토론하고 소식을 나누세요.",
    href: ROUTES.community,
  },
  {
    title: "레이스 일정",
    description: "시즌 그랑프리 일정과 결과를 확인하세요.",
    href: ROUTES.races,
  },
  {
    title: "드라이버",
    description: "그리드 드라이버 프로필과 포인트를 살펴보세요.",
    href: ROUTES.drivers,
  },
  {
    title: "팀",
    description: "컨스트럭터 팀 정보와 스탠딩을 확인하세요.",
    href: ROUTES.teams,
  },
  {
    title: "서킷",
    description: "전 세계 F1 서킷 스펙과 랩 레코드를 확인하세요.",
    href: ROUTES.circuits,
  },
];

export default function HomePage() {
  return (
    <div>
      <PageHeader
        title={siteConfig.name}
        description={siteConfig.description}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickLinks.map((item) => (
          <Link key={item.href} href={item.href} className="group block">
            <Card className="h-full transition-colors group-hover:border-red-500">
              <h2 className="text-lg font-semibold text-zinc-900 group-hover:text-red-600 dark:text-zinc-50">
                {item.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {item.description}
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
