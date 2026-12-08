import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminDashboard } from "@/demo/role-previews/admin/dashboard";
import { Teams } from "@/demo/role-previews/admin/teams";
import { Users } from "@/demo/role-previews/admin/users";
import { MetaAds } from "@/demo/role-previews/admin/meta-ads";
import { FieldTracking } from "@/demo/role-previews/admin/tracking";
import { RoleRouteLoading } from "@/demo/role-previews/loading";
import { RoleShell } from "@/demo/role-previews/role-shell";
import { roleParams, roleView } from "@/demo/role-previews/routes";

export const metadata: Metadata = { title:"Admin preview | Ceramica CRM" };
export function generateStaticParams() { return roleParams("admin"); }

const screens={dashboard:AdminDashboard,teams:Teams,users:Users,"meta-ads":MetaAds,"field-tracking":FieldTracking};

type Props = { params: Promise<{ view?: string[] }> };

export default function AdminPage({ params }: Props) {
  return <Suspense fallback={<RoleRouteLoading role="admin" />}><AdminView params={params} /></Suspense>;
}

async function AdminView({ params }: Props) {
  const view=roleView("admin",(await params).view);
  if(!view)notFound();
  const Screen=screens[view.id as keyof typeof screens];
  return <RoleShell role="admin" active={view.id}><Screen /></RoleShell>;
}
