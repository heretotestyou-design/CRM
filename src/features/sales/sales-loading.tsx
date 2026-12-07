import {
  ActivitySkeleton, LoadingRegion, MetricGridSkeleton, PageHeadingSkeleton, TableSkeleton,
} from "@/components/app-shell/app-shell-skeleton";

export function SalesLoading() {
  return (
    <LoadingRegion label="Loading sales workspace" className="mx-auto max-w-[1470px] px-4 py-6 sm:px-6 sm:py-8">
      <PageHeadingSkeleton action />
      <MetricGridSkeleton />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_265px]">
        <TableSkeleton toolbar />
        <ActivitySkeleton />
      </div>
    </LoadingRegion>
  );
}
