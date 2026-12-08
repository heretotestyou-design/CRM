import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddLead } from "@/demo/role-previews/sales-executive/add-lead";
import { LeadInbox } from "@/demo/role-previews/sales-executive/inbox";
import { SalesOverview } from "@/demo/role-previews/sales-executive/overview";
import { Pipeline } from "@/demo/role-previews/sales-executive/pipeline";
import { Quotations } from "@/demo/role-previews/sales-executive/quotations";
import { RoleLoading, RoleRouteLoading } from "@/demo/role-previews/loading";
import { RoleShell } from "@/demo/role-previews/role-shell";
import { roleParams, roleView } from "@/demo/role-previews/routes";

export const metadata: Metadata = { title:"Sales Executive preview | Ceramica CRM" };
export function generateStaticParams() { return roleParams("sales"); }

const screens={overview:SalesOverview,"lead-inbox":LeadInbox,pipeline:Pipeline,quotations:Quotations,"add-lead":AddLead};

type Props = { params: Promise<{ view?: string[] }> };

export default function SalesExecutivePage({ params }: Props) {
  return <Suspense fallback={<RoleRouteLoading role="sales" />}><SalesExecutiveView params={params} /></Suspense>;
}

async function SalesExecutiveView({ params }: Props) {
  const view=roleView("sales",(await params).view);
  if(!view)notFound();
  const Screen=screens[view.id as keyof typeof screens];
  return <RoleShell role="sales" active={view.id}><Suspense fallback={<RoleLoading />}><Screen /></Suspense></RoleShell>;
}
