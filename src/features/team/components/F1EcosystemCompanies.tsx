"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils/cn";
import { useI18n } from "@/stores/localeStore";
import {
  F1_PARTICIPATING_COMPANIES,
  type F1CompanyCategory,
} from "../constants/f1Companies";

type CompanyFilter = "all" | F1CompanyCategory;

export function F1EcosystemCompanies() {
  const { locale } = useI18n();
  const isKo = locale === "ko";
  const [filter, setFilter] = useState<CompanyFilter>("all");
  const [query, setQuery] = useState("");

  const tabs: Array<{
    id: CompanyFilter;
    labelKo: string;
    labelEn: string;
    count: number;
  }> = useMemo(() => {
    const countOf = (cat: F1CompanyCategory) =>
      F1_PARTICIPATING_COMPANIES.filter((c) => c.category === cat).length;
    return [
      {
        id: "all",
        labelKo: "전체",
        labelEn: "All",
        count: F1_PARTICIPATING_COMPANIES.length,
      },
      {
        id: "global-partner",
        labelKo: "F1 글로벌 파트너",
        labelEn: "Global Partners",
        count: countOf("global-partner"),
      },
      {
        id: "power-unit",
        labelKo: "2026 파워유닛 · 완성차",
        labelEn: "2026 PU & OEMs",
        count: countOf("power-unit"),
      },
      {
        id: "supplier",
        labelKo: "공식 기술 공급사",
        labelEn: "Official Suppliers",
        count: countOf("supplier"),
      },
      {
        id: "historic",
        labelKo: "역대 F1 참가사",
        labelEn: "Historic OEMs",
        count: countOf("historic"),
      },
    ];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return F1_PARTICIPATING_COMPANIES.filter((company) => {
      if (filter !== "all" && company.category !== filter) return false;
      if (!q) return true;
      return (
        company.name.toLowerCase().includes(q) ||
        company.country.toLowerCase().includes(q) ||
        company.roleKo.toLowerCase().includes(q) ||
        company.roleEn.toLowerCase().includes(q) ||
        company.detailKo.toLowerCase().includes(q) ||
        company.detailEn.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const categoryBadge = (cat: F1CompanyCategory) => {
    switch (cat) {
      case "global-partner":
        return isKo ? "글로벌 파트너" : "GLOBAL PARTNER";
      case "power-unit":
        return isKo ? "2026 PU · OEM" : "2026 PU / OEM";
      case "supplier":
        return isKo ? "공식 기술 공급사" : "OFFICIAL SUPPLIER";
      case "historic":
        return isKo ? "역대 F1 참가사" : "HISTORIC OEM";
    }
  };

  return (
    <section className="mt-12 space-y-5 border-t-2 border-f1-red pt-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-f1-red uppercase">
            FORMULA 1 ECOSYSTEM · {F1_PARTICIPATING_COMPANIES.length} COMPANIES
          </span>
          <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-f1-text sm:text-3xl">
            {isKo
              ? "F1 참여 글로벌 기업 · 제조사 · 공식 공급사"
              : "Companies Participating in Formula 1"}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-f1-text-secondary sm:text-sm">
            {isKo
              ? "F1 공식 글로벌 파트너, 2026 파워유닛 완성차 제조사, 단독 기술 공급사 및 F1 역사를 함께한 대표 참가 기업을 한눈에 확인하세요."
              : "Explore Formula 1's global partners, 2026 power unit manufacturers, official technical suppliers, and iconic historic constructors."}
          </p>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isKo
              ? "기업명·분야 검색 (예: LVMH, Pirelli, Ford, AWS)..."
              : "Search company or role (e.g. LVMH, Pirelli, Ford)..."
          }
          className="w-full rounded-lg border border-f1-border bg-f1-surface px-3.5 py-2 text-xs text-f1-text placeholder:text-f1-text-muted focus:border-f1-red focus:outline-none lg:w-72"
        />
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-display text-xs font-bold transition-colors",
                active
                  ? "border-f1-red bg-f1-red text-white"
                  : "border-f1-border bg-f1-bg-alt text-f1-text-secondary hover:border-f1-red hover:text-f1-text"
              )}
            >
              <span>{isKo ? tab.labelKo : tab.labelEn}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                  active
                    ? "bg-white/20 text-white"
                    : "bg-f1-surface text-f1-text-muted"
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <Card variant="default" className="p-8 text-center text-xs text-f1-text-muted">
          {isKo
            ? "검색 조건과 일치하는 F1 참여 기업이 없습니다."
            : "No matching F1 companies found."}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((company) => (
            <Card
              key={company.id}
              variant="bracket"
              className="flex h-full flex-col justify-between gap-3 p-4 transition-colors hover:border-f1-red/70"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: company.accentHex }}
                    />
                    <span className="font-mono text-[10px] font-bold tracking-wider text-f1-text-muted uppercase">
                      {categoryBadge(company.category)}
                    </span>
                  </div>
                  <span className="shrink-0 rounded border border-f1-border bg-f1-bg-alt px-1.5 py-0.5 font-mono text-[10px] font-bold text-f1-text-secondary">
                    {company.country}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-base font-black text-f1-text">
                  {company.name}
                </h3>
                <p
                  className="mt-0.5 font-display text-xs font-bold"
                  style={{ color: company.accentHex }}
                >
                  {isKo ? company.roleKo : company.roleEn}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-f1-text-secondary">
                  {isKo ? company.detailKo : company.detailEn}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-f1-border pt-2.5 font-mono text-[10px] text-f1-text-muted">
                <span>{isKo ? "참여 기간" : "ERA"}</span>
                <span className="font-bold text-f1-text tabular-nums">
                  {company.era}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
