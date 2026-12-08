"use client";

import { CalendarClock, FileText, GitBranch, Inbox, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { AppShell, type AppShellNavigation } from "@/components/app-shell/app-shell";
import {
  ActivityListSkeleton, ActivitySkeleton, LoadingRegion, MetricGridSkeleton, PageHeadingSkeleton,
} from "@/components/app-shell/app-shell-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading, LinkButton, Metric } from "@/components/workspace/presentation";

const navigation: AppShellNavigation = [
  { id: "overview", label: "Overview", href: "/test/components/app-shell", icon: <LayoutDashboard /> },
  { id: "sales", label: "Sales", icon: <GitBranch />, defaultOpen: true, items: [
    { id: "my-leads", label: "My leads", href: "/test/sales", icon: <Inbox /> },
  ] },
];

const metrics = [
  { title: "Assigned leads", value: "24", detail: "5 new assignments", icon: Inbox },
  { title: "Follow-ups due", value: "6", detail: "3 due today", icon: CalendarClock },
  { title: "Open quotations", value: "4", detail: "2 awaiting a response", icon: FileText },
];

const activity = [
  { name: "Aarav Builders", detail: "Confirm showroom visit", status: "Due today" },
  { name: "Meera Designs", detail: "Call about tile samples", status: "New" },
  { name: "Kaveri Homes", detail: "Floor tile quotation", status: "Quoted" },
];

export function AppShellPreview() {
  const [loading, setLoading] = useState(false);

  return (
    <AppShell
      brand={{ name: "Ceramica CRM", workspace: "Studio Tiles", href: "/test/components/app-shell" }}
      section={{ label: "Components" }}
      title="App Shell"
      navigation={navigation}
      activeItem="overview"
      actions={<Button type="button" variant="outline" className="h-10" onClick={() => setLoading((current) => !current)}>{loading ? "Show content" : "Show skeleton"}</Button>}
    >
      {loading ? (
        <LoadingRegion label="Loading preview content" className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">
          <PageHeadingSkeleton />
          <MetricGridSkeleton count={3} detail className="grid-cols-1 sm:grid-cols-3 xl:grid-cols-3" />
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_230px]">
            <ActivityListSkeleton />
            <ActivitySkeleton rows={2} footer={false} />
          </div>
        </LoadingRegion>
      ) : (
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-7 sm:py-8">
          <Heading title="Sales overview" description="See what needs your attention today.">
            <LinkButton href="/test/components">Workspace components</LinkButton>
          </Heading>
          <section aria-label="Sales summary" className="grid gap-3 sm:grid-cols-3">
            {metrics.map(({ title, value, detail, icon: Icon }) => (
              <Metric key={title} name={title} value={value} detail={detail} icon={<Icon aria-hidden="true" />} />
            ))}
          </section>
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_230px]">
            <Card className="gap-0 py-0 ring-border">
              <h2 className="border-b px-4 py-4 font-semibold">Recent activity</h2>
              <ul className="divide-y">
                {activity.map((entry) => (
                  <li key={entry.name} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div><p className="font-medium">{entry.name}</p><p className="text-xs text-muted-foreground">{entry.detail}</p></div>
                    <Badge variant="outline">{entry.status}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="gap-3 p-4 ring-border">
              <h2 className="font-semibold">Follow-ups due</h2>
              {activity.slice(0, 2).map((entry) => (
                <div key={entry.name} className="rounded-md border p-3">
                  <p className="font-medium">{entry.name}</p>
                  <p className="text-xs text-muted-foreground">{entry.detail}</p>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
