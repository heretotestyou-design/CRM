"use client";

import dynamic from "next/dynamic";
import { LoadingRegion } from "@/components/app-shell/app-shell-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export const SiteMap = dynamic(() => import("./site-map").then((module) => module.SiteMap), {
  ssr: false,
  loading: () => <LoadingRegion label="Loading site map"><Skeleton className="h-[360px] w-full rounded-lg" /></LoadingRegion>,
});
