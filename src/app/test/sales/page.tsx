import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { SalesLoading } from "@/features/sales/sales-loading";
import { SalesShell } from "@/features/sales/sales-shell";
import { SalesWorkspace } from "@/features/sales/sales-workspace";

export const metadata: Metadata = {
  title: "My leads | Ceramica CRM",
  description: "Ceramica’s personal sales workspace for leads, follow-ups, and quotations.",
};

async function SalesPreview() {
  await io();
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  return <SalesWorkspace today={today} />;
}

export default function SalesPage() {
  return <SalesShell preview><Suspense fallback={<SalesLoading />}><SalesPreview /></Suspense></SalesShell>;
}
