import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-tr-2xl rounded-bl-md rounded-br-md border border-dashed border-f1-border-strong bg-f1-surface px-6 py-12 text-center">
      <span className="mb-3 inline-block h-1 w-10 bg-f1-red" />
      <h3 className="font-display text-lg font-bold text-f1-text">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm text-f1-text-secondary">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
