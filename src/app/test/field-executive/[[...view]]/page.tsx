import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FieldProfile, FieldToday, FieldVisits } from "@/demo/role-previews/field-executive/activity";
import { FieldMap } from "@/demo/role-previews/field-executive/map-view";
import { NewFieldLead, SyncFieldLeads } from "@/demo/role-previews/field-executive/new-lead";
import { RoleLoading, RoleRouteLoading } from "@/demo/role-previews/loading";
import { RoleShell } from "@/demo/role-previews/role-shell";
import { roleParams, roleView } from "@/demo/role-previews/routes";

export const metadata: Metadata = { title:"Field Executive preview | Ceramica CRM" };
export function generateStaticParams() { return roleParams("field"); }

const screens={today:FieldToday,map:FieldMap,"new-lead":NewFieldLead,visits:FieldVisits,profile:FieldProfile};

type Props = { params: Promise<{ view?: string[] }> };

export default function FieldExecutivePage({ params }: Props) {
  return <Suspense fallback={<RoleRouteLoading role="field" />}><FieldExecutiveView params={params} /></Suspense>;
}

async function FieldExecutiveView({ params }: Props) {
  const view=roleView("field",(await params).view);
  if(!view)notFound();
  const Screen=screens[view.id as keyof typeof screens];
  return <RoleShell role="field" active={view.id}><SyncFieldLeads /><Suspense fallback={<RoleLoading />}><Screen /></Suspense></RoleShell>;
}
