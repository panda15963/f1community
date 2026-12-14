import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b-2 border-f1-red pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <div className="mb-1 flex items-center gap-2 font-display text-xs font-bold tracking-[0.14em] text-f1-red uppercase">
            <span className="inline-block h-3 w-1 bg-f1-red" />
            {eyebrow}
          </div>
        ) : null}
        <h1 className="font-display text-2xl font-black tracking-tight text-f1-text sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm text-f1-text-secondary">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}
