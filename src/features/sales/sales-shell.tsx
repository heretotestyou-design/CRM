"use client";

import Link from "next/link";
import { CalendarClock, FileText, GitBranch, Grid2X2, Inbox, LogOut, UsersRound } from "lucide-react";
import { createContext, useContext, useState, type ReactNode } from "react";
import { AppShell, type AppShellNavigation } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { salesSampleAccount, salesSampleRoute } from "@/features/auth/sample-account";
import { signOutSalesSample } from "@/features/auth/sample-actions";
import "./sales-shell.css";

export const salesViews = [
  { name: "My leads", icon: Inbox, description: "Review new assignments and keep your enquiries moving." },
  { name: "Follow-ups", icon: CalendarClock, description: "See what’s due and schedule your next action." },
  { name: "Pipeline", icon: GitBranch, description: "Track your leads from first contact through to a decision." },
  { name: "Quotations", icon: FileText, description: "Prepare tile quotations and share a PDF with your customers." },
  { name: "Customers", icon: UsersRound, description: "Find customer details from your won leads." },
] as const;

export type SalesView = (typeof salesViews)[number]["name"];

const SalesViewContext = createContext<{ view: SalesView; selectView: (view: SalesView) => void } | null>(null);
const links = salesViews.map(({ name, icon: Icon }) => ({ id: name, label: name, icon: <Icon /> }));
const navigation: AppShellNavigation = [
  { id: "sales", label: "Sales", icon: <GitBranch />, items: links.slice(0, 3), defaultOpen: true },
  ...links.slice(3),
];

export function useSalesView() {
  const context = useContext(SalesViewContext);
  if (!context) throw new Error("Sales workspace content must be rendered inside SalesShell.");
  return context;
}

export function SalesShell({ children, preview = false }: { children: ReactNode; preview?: boolean }) {
  const [view, selectView] = useState<SalesView>("My leads");

  return (
    <SalesViewContext.Provider value={{ view, selectView }}>
      <AppShell
        className="sales-shell"
        brand={{
          name: "Ceramica CRM",
          workspace: salesSampleAccount.workspace,
          href: preview ? "/test/sales" : salesSampleRoute,
          logo: <Grid2X2 />,
        }}
        section={{ label: "Sales workspace" }}
        title={view}
        navigation={navigation}
        activeItem={view}
        onNavigate={(id) => {
          const target = salesViews.find((entry) => entry.name === id);
          if (target) selectView(target.name);
        }}
        actions={<Badge variant="outline" className="sales-sample-badge gap-1.5">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> Sample data
        </Badge>}
        footer={
          <div className="grid gap-2">
            <div data-shell-identity className="flex items-center gap-2.5 rounded-lg border bg-background px-2 py-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold" aria-hidden="true">{salesSampleAccount.initials}</span>
              <div data-shell-label className="min-w-0">
                <p className="truncate text-sm font-semibold">{salesSampleAccount.name}</p>
                <p className="text-xs text-muted-foreground">Sales Person</p>
              </div>
            </div>
            {preview ? (
              <Button asChild data-shell-item variant="ghost" className="h-10 justify-start gap-2.5">
                <Link href="/test/sales/sign-in" aria-label="Back to sign in" title="Back to sign in"><LogOut aria-hidden="true" /><span data-shell-label>Back to sign in</span></Link>
              </Button>
            ) : (
              <form action={signOutSalesSample}>
                <Button data-shell-item type="submit" variant="ghost" className="h-10 w-full justify-start gap-2.5" aria-label="Sign out" title="Sign out">
                  <LogOut aria-hidden="true" /><span data-shell-label>Sign out</span>
                </Button>
              </form>
            )}
          </div>
        }
      >
        {children}
      </AppShell>
    </SalesViewContext.Provider>
  );
}
