export function PageLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-16 w-2/3 max-w-md animate-pulse rounded-md bg-f1-surface" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-44 animate-pulse rounded-tr-2xl border border-f1-border bg-f1-surface"
          />
        ))}
      </div>
    </div>
  );
}
