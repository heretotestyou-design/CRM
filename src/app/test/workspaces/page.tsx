import type { Metadata } from "next";
import { ArrowRight, BriefcaseBusiness, MapPin, Shield, UserRound } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heading, LinkButton } from "@/components/workspace/presentation";

export const metadata: Metadata = { title: "Role previews | Ceramica CRM" };
const roles = [
  { href:"/test/admin", title:"Admin", description:"Sales performance, teams, user roles, Meta Ads and field tracking.", icon:Shield },
  { href:"/test/sales-executive", title:"Sales Executive", description:"Team performance, lead assignment, pipeline and quote approvals.", icon:BriefcaseBusiness },
  { href:"/test/field-executive", title:"Field Executive", description:"Shift status, site map, new site leads and visit history.", icon:MapPin },
  { href:"/test/sales", title:"Sales Person", description:"Personal leads, follow-ups, pipeline and quotations.", icon:UserRound },
];

export default function WorkspacePreviews() {
  const navigation=roles.map(({href,title,icon:Icon})=>({id:href,href,label:title,icon:<Icon />}));
  return <AppShell brand={{name:"Ceramica CRM",workspace:"Role previews",href:"/test/workspaces"}} title="Role previews" navigation={navigation}>
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <Heading title="Role previews" description="Explore the Ceramica workflows with sample data.">
        <LinkButton href="/test/components">Workspace components</LinkButton>
      </Heading>
      <div className="grid gap-4 sm:grid-cols-2">{roles.map(({href,title,description,icon:Icon})=><Link key={href} href={href} className="rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
        <Card className="h-full gap-3 ring-border transition-colors hover:bg-secondary">
          <CardHeader className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg border bg-background"><Icon className="size-4" /></span><CardTitle className="text-base font-semibold">{title}</CardTitle><ArrowRight className="ml-auto size-4 text-muted-foreground" /></CardHeader>
          <CardContent className="text-sm text-muted-foreground">{description}</CardContent>
        </Card>
      </Link>)}</div>
    </div>
  </AppShell>;
}
