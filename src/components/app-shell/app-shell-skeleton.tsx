import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function LoadingRegion({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <span role="status" className="sr-only">{label}</span>
      <div aria-busy="true" aria-hidden="true" className="grid gap-6">{children}</div>
    </div>
  );
}

export function PageHeadingSkeleton({ action = false }: { action?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 flex-1 basis-56 space-y-2">
        <Skeleton className="h-9 w-36 sm:h-10" />
        <div className="flex h-6 items-center">
          <Skeleton className="h-4 w-full max-w-80" />
        </div>
      </div>
      {action && <Skeleton className="h-10 w-28" />}
    </div>
  );
}

export function MetricGridSkeleton({
  count = 4, detail = false, className,
}: { count?: number; detail?: boolean; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 xl:grid-cols-4", className)}>
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} className={cn("relative p-4 ring-border", detail ? "gap-2" : "gap-1")}>
          <div className="flex h-5 items-center justify-between gap-3">
            <Skeleton className="h-4 w-full max-w-28" />
            {detail && <Skeleton className="size-4 shrink-0" />}
          </div>
          <div className="flex h-8 items-center">
            <Skeleton className="h-7 w-10" />
          </div>
          {detail ? (
            <div className="flex h-4 items-center">
              <Skeleton className="h-3 w-24" />
            </div>
          ) : (
            <Skeleton className="absolute top-1/2 right-4 hidden size-10 -translate-y-1/2 rounded-lg sm:block" />
          )}
        </Card>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6, toolbar = false }: { rows?: number; toolbar?: boolean }) {
  const grid = "grid items-center gap-2 sm:gap-4 grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,0.65fr)] sm:grid-cols-[minmax(0,1.7fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,0.65fr)]";
  return (
    <Card className="gap-0 py-0 ring-border">
      {toolbar && (
        <div className="grid gap-4 px-5 pt-5 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-9 w-full sm:w-52" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-8 w-11" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-14" />
          </div>
        </div>
      )}
      <div className={cn(grid, "bg-secondary px-3 py-3 sm:px-5")}>
        <Skeleton className="h-3 w-full max-w-24" />
        <Skeleton className="hidden h-3 w-12 sm:block" />
        <Skeleton className="h-3 w-full max-w-12" />
        <Skeleton className="h-3 w-full max-w-16" />
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={cn(grid, "min-h-[61px] border-b px-3 py-3 sm:min-h-[66px] sm:px-5")}>
          <div className="grid min-w-0 gap-1.5">
            <Skeleton className="h-3.5 w-full max-w-36" />
            <Skeleton className="h-3 w-3/4 max-w-28" />
          </div>
          <Skeleton className="hidden h-3 w-full max-w-16 sm:block" />
          <Skeleton className="h-5 w-full max-w-16 rounded" />
          <Skeleton className="h-3 w-full max-w-14" />
        </div>
      ))}
      {toolbar && <Skeleton className="mx-5 my-3 h-3 w-16" />}
    </Card>
  );
}

export function ActivityListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <Card className="gap-0 py-0 ring-border">
      <div className="flex min-h-[53px] items-center border-b px-4">
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="divide-y">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-3">
            <div className="grid min-w-0 flex-1 gap-1.5">
              <Skeleton className="h-4 w-full max-w-32" />
              <Skeleton className="h-3 w-full max-w-40" />
            </div>
            <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ActivitySkeleton({ rows = 3, footer = true }: { rows?: number; footer?: boolean }) {
  return (
    <Card className="gap-3 p-4 ring-border">
      <Skeleton className="h-5 w-28" />
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="grid min-h-[62px] content-center gap-1.5 rounded-md border border-border p-3">
          <Skeleton className="h-3.5 w-3/5" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      ))}
      {footer && <Skeleton className="h-5 w-24" />}
    </Card>
  );
}
