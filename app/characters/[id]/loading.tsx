export default function Loading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-14 border-b border-border bg-background/95 animate-pulse" />
      <div className="px-4 py-4 space-y-4">
        <div className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
        <div className="h-28 rounded-lg bg-muted animate-pulse" />
        <div className="h-16 rounded-lg bg-muted animate-pulse" />
      </div>
    </div>
  );
}
