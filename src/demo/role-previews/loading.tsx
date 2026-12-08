import { ActivitySkeleton, LoadingRegion, MetricGridSkeleton, PageHeadingSkeleton, TableSkeleton } from "@/components/app-shell/app-shell-skeleton";
import { RoleShell } from "./role-shell";
import type { PreviewRole } from "./routes";

export function RoleLoading() {
  return <LoadingRegion label="Loading workspace">
    <PageHeadingSkeleton action />
    <MetricGridSkeleton count={4} detail />
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]"><TableSkeleton rows={5} /><ActivitySkeleton /></div>
  </LoadingRegion>;
}

export function RoleRouteLoading({ role }: { role: PreviewRole }) {
  return <RoleShell role={role} active=""><RoleLoading /></RoleShell>;
}
