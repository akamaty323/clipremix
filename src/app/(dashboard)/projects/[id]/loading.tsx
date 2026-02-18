import { Skeleton } from "@/components/ui/skeleton";

export default function EditorLoading() {
  return (
    <div className="flex h-full flex-col gap-4">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-lg bg-slate-800" />
          <Skeleton className="h-6 w-48 rounded bg-slate-800" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-20 rounded-lg bg-slate-800" />
          <Skeleton className="h-9 w-28 rounded-lg bg-slate-800" />
        </div>
      </div>

      {/* Main content skeleton */}
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
        {/* Left: video + timeline */}
        <div className="flex flex-col gap-4">
          <Skeleton className="aspect-[9/16] max-w-[240px] rounded-xl bg-slate-800 mx-auto" />
          <Skeleton className="h-24 rounded-xl bg-slate-800" />
        </div>

        {/* Right: clip list */}
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl bg-slate-800" />
          ))}
        </div>
      </div>

      {/* Transcript skeleton */}
      <Skeleton className="h-28 rounded-xl bg-slate-800" />
    </div>
  );
}
