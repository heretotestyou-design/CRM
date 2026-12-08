"use client";

import { NativeSelect } from "@/components/ui/native-select";
import { CalendarClock, ChartNoAxesCombined, CircleCheck, FileText, Inbox } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Breakdown } from "../chart";
import { activeLead, demoToday, isOverdue, leadValue, money, person, quoteValue } from "../data";
import { usePreview } from "../store";
import { DataTable } from "@/components/workspace/data-table";
import { Heading, LinkButton, Metric, Panel, Status } from "@/components/workspace/presentation";

export function SalesOverview() {
  const data=usePreview();
  const [period,setPeriod]=useState("all");
  const team=data.teams.find((item)=>item.id==="north");
  const leads=data.leads.filter((lead)=>lead.teamId==="north"&&(period==="all"||lead.created.startsWith(period)));
  const wins=leads.filter((lead)=>lead.stage==="Won"),open=leads.filter(activeLead);
  const inbox=open.filter((lead)=>!lead.ownerId);
  const due=open.filter((lead)=>lead.followUp&&lead.followUp<=demoToday);
  const quotes=data.quotations.filter((quote)=>quote.status==="Needs approval"&&leads.some((lead)=>lead.id===quote.leadId));
  const staff=data.members.filter((member)=>member.teamId==="north"&&member.role==="Sales Person").map((member)=>{
    const records=leads.filter((lead)=>lead.ownerId===member.id), won=records.filter((lead)=>lead.stage==="Won");
    return {id:member.id,name:member.name,assigned:records.length,open:records.filter(activeLead).length,new:records.filter((lead)=>lead.stage==="New").length,
      due:records.filter((lead)=>activeLead(lead)&&lead.followUp===demoToday).length,overdue:records.filter(isOverdue).length,
      quotes:data.quotations.filter((quote)=>quote.ownerId===member.id&&records.some((lead)=>lead.id===quote.leadId)).length,
      won:won.length,conversion:records.length?won.length/records.length*100:0,revenue:won.reduce((total,lead)=>total+leadValue(lead),0)};
  });
  const allTeamRows=data.teams.map((item)=>{
    const records=data.leads.filter((lead)=>lead.teamId===item.id&&(period==="all"||lead.created.startsWith(period)));
    const won=records.filter((lead)=>lead.stage==="Won");
    return {id:item.id,name:item.name,leads:records.length,won:won.length,revenue:won.reduce((total,lead)=>total+leadValue(lead),0)};
  });
  const canSeeAll=data.members.find((member)=>member.id===team?.lead)?.permissions.includes("See all teams");

  return <>
    <Heading title="Team overview" description={`${team?.name??"Team North"} · Sales performance and work awaiting your attention.`}>
      <NativeSelect aria-label="Reporting period" value={period} onChange={(event)=>setPeriod(event.target.value)}>
        <option value="all">All sample dates</option><option value="2026-12">December 2026</option><option value="2026-11">November 2026</option>
      </NativeSelect>
    </Heading>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-500/25 bg-blue-500/10 p-4">
      <div className="flex items-center gap-3"><Inbox className="size-5 text-[light-dark(#1d4ed8,#93c5fd)]" /><div>
        <h2 className="font-semibold">{inbox.length} {inbox.length===1?"lead":"leads"} waiting to be assigned</h2>
        <p className="text-sm text-muted-foreground">{inbox.filter((lead)=>lead.source==="Meta Ads").length} from Meta Ads · {inbox.filter((lead)=>lead.source==="Site visit").length} from field visits</p>
      </div></div>
      <LinkButton href="/test/sales-executive/lead-inbox">Assign now</LinkButton>
    </div>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-5">
      <Metric name="Team leads" value={leads.length} detail={`${open.length} open`} icon={<Inbox />} />
      <Metric name="Won" value={wins.length} detail={money(wins.reduce((sum,lead)=>sum+leadValue(lead),0))} tone="green" icon={<CircleCheck />} />
      <Metric name="Conversion" value={`${leads.length?(wins.length/leads.length*100).toFixed(1):"0.0"}%`} detail="Of all team leads" tone="violet" icon={<ChartNoAxesCombined />} />
      <Metric name="Follow-ups due" value={due.length} detail={`${leads.filter(isOverdue).length} overdue`} tone="amber" icon={<CalendarClock />} />
      <Metric name="Quotes awaiting approval" value={quotes.length} detail="Requested discounts" tone="violet" icon={<FileText />} />
    </div>
    <DataTable title="Sales persons in my team" search={(row)=>row.name} rows={staff} columns={[
      {id:"name",title:"Sales person",cell:(row)=><Link className="font-medium underline-offset-3 hover:underline" href={`/test/sales-executive/pipeline?owner=${row.id}`}>{row.name}</Link>,value:(row)=>row.name},
      {id:"assigned",title:"Assigned",cell:(row)=>row.assigned,value:(row)=>row.assigned},
      {id:"new",title:"Not yet contacted",cell:(row)=>row.new},{id:"due",title:"Due today",cell:(row)=>row.due},
      {id:"overdue",title:"Overdue",cell:(row)=><Status tone={row.overdue?"amber":"green"}>{row.overdue}</Status>,value:(row)=>row.overdue},
      {id:"quotes",title:"Quotes",cell:(row)=>row.quotes},{id:"won",title:"Won",cell:(row)=>row.won},
      {id:"conversion",title:"Conversion",cell:(row)=>`${row.conversion.toFixed(1)}%`,value:(row)=>row.conversion},
      {id:"revenue",title:"Revenue",cell:(row)=>money(row.revenue),value:(row)=>row.revenue},
    ]} />
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(300px,1fr)_minmax(0,2fr)]">
      <Breakdown title="Open leads per person" label="Open leads" rows={staff.map((row)=>({name:row.name,value:row.open}))} />
      <DataTable title="Quotations awaiting approval" rows={quotes} columns={[
        {id:"quote",title:"Quote",cell:(row)=>row.id},{id:"customer",title:"Customer",cell:(row)=>leads.find((lead)=>lead.id===row.leadId)?.name},
        {id:"by",title:"By",cell:(row)=>person(data.members,row.ownerId)},{id:"amount",title:"Amount",cell:(row)=>money(quoteValue(row)),value:quoteValue},
        {id:"discount",title:"Discount",cell:(row)=><Status tone="amber">{row.discount}%</Status>},
        {id:"review",title:<span className="sr-only">Actions</span>,cell:(row)=><LinkButton href={`/test/sales-executive/quotations?review=${row.id}`}>Review</LinkButton>},
      ]} empty="No quotations awaiting approval." />
    </div>
    {canSeeAll?<DataTable title="All teams" rows={allTeamRows} columns={[
      {id:"name",title:"Team",cell:(row)=>row.name},{id:"leads",title:"Leads",cell:(row)=>row.leads},{id:"won",title:"Won",cell:(row)=>row.won},
      {id:"revenue",title:"Revenue",cell:(row)=>money(row.revenue),value:(row)=>row.revenue},
    ]} />:<Panel title="Team visibility"><p className="text-sm text-muted-foreground">Your sample permissions give you access to {team?.name??"Team North"}.</p></Panel>}
  </>;
}
