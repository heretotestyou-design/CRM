"use client";

import { FileText, GitBranch, Inbox, LayoutDashboard, Link2, Map as MapIcon, Plus, Radar, Route, Shield, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell/app-shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NotificationCenter } from "./notification-center";
import { roleHref, roleRoutes, type PreviewRole } from "./routes";
import "./roles.css";

const icons = [LayoutDashboard, UsersRound, Shield, Link2, Radar];
const roleIcons = { admin: icons, sales: [LayoutDashboard, Inbox, GitBranch, FileText, Plus], field: [LayoutDashboard, MapIcon, Plus, Route, UserRound] };

export function RoleShell({ role, active, children }: { role: PreviewRole; active: string; children: ReactNode }) {
  const config = roleRoutes[role];
  const navigation = config.views.map(({ id, label }, index) => {
    const Icon = roleIcons[role][index];
    return { id, label, href: roleHref(role, id), icon: <Icon /> };
  });
  return <AppShell
    brand={{ name: "Ceramica CRM", workspace: config.workspace, href: config.base }}
    section={{ label: config.label, href: config.base }}
    title={navigation.find((item) => item.id === active)?.label ?? config.label}
    navigation={navigation} activeItem={active}
    actions={<><span className="hidden rounded-md border px-2 py-1 text-xs font-medium text-muted-foreground sm:inline">Sample data</span><NotificationCenter role={role} /></>}
    footer={<div className="grid gap-2">
      <p className="truncate text-sm font-medium" data-shell-label>{config.user}</p>
      <Button variant="outline" asChild data-shell-item className="justify-start">
        <Link href="/test/workspaces" aria-label="Switch workspace" title="Switch workspace"><UsersRound aria-hidden="true" /><span data-shell-label>Switch workspace</span></Link>
      </Button>
    </div>}
    className="role-preview"
  >
    <div className={cn("mx-auto grid max-w-[1520px] gap-6 px-4 py-5 sm:px-6 sm:py-8", role === "field" && "max-w-5xl pb-24 md:pb-8")}>{children}</div>
    {role === "field" && <nav aria-label="Field tools" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t bg-card p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden">
      {navigation.map((item, index) => <Link key={item.id} href={item.href} aria-current={active === item.id ? "page" : undefined}
        className={cn("grid min-h-12 place-items-center content-center gap-1 rounded-lg text-[11px] text-muted-foreground [&_svg]:size-4", active === item.id && "bg-secondary font-semibold text-foreground")}>
        {item.icon}{["Today", "Map", "Lead", "Visits", "Me"][index]}
      </Link>)}
    </nav>}
  </AppShell>;
}
