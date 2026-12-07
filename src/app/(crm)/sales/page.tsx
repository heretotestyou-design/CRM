import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { hasSalesSampleSession } from "@/features/auth/sample-session";
import { SalesLoading } from "@/features/sales/sales-loading";
import { SalesShell } from "@/features/sales/sales-shell";
import { SalesWorkspace } from "@/features/sales/sales-workspace";

export const metadata: Metadata = {
  title: "Sales Person | Ceramica CRM",
  description: "Sample workspace for leads, follow-ups, and quotations.",
  robots: { index: false, follow: false },
};

async function SampleWorkspace() {
  if (!(await hasSalesSampleSession())) redirect("/sign-in");

  await io();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  return <SalesShell><SalesWorkspace today={today} /></SalesShell>;
}

export default function SalesPage() {
  return (
    <Suspense fallback={<SalesLoading />}>
      <SampleWorkspace />
    </Suspense>
  );
}
