"use client";

import { NativeSelect } from "@/components/ui/native-select";
import { CalendarClock, ChartNoAxesCombined, CircleCheck, Clock3, Download, Inbox, Wallet } from "lucide-react";
import { useState } from "react";
import { Breakdown } from "../chart";
import {
  activeLead, demoToday, fieldExecutive, isOverdue, leadValue, money, person, sources, stages, teamName,
} from "../data";
import { usePreview } from "../store";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/workspace/data-table";
import { Heading, LinkButton, Metric, Status } from "@/components/workspace/presentation";

function exportCsv(rows: (string | number)[][]) {
  const data = rows.map((row) => row.map((value) => {
    const text = String(value);
    const safe = /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([data], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "ceramica-sample-sales-performance.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AdminDashboard() {
  const data = usePreview();
  const [teamId, setTeamId] = useState("all");
  const [period, setPeriod] = useState("all");
  const matches = data.leads.filter((lead) => (teamId === "all" || lead.teamId === teamId)
    && (period === "all" || lead.created.slice(0, 7) === period));
  const wins = matches.filter((lead) => lead.stage === "Won");
  const open = matches.filter(activeLead);
  const overdue = matches.filter(isOverdue);
  const conversion = (won: number, leads: number) => (leads ? (won / leads) * 100 : 0);
  const teamRows = data.teams.filter((team) => teamId === "all" || team.id === teamId).map((team) => {
    const leads = matches.filter((lead) => lead.teamId === team.id);
    const won = leads.filter((lead) => lead.stage === "Won");
    return { id: team.id, name: team.name, manager: person(data.members, team.lead), staff: data.members.filter((member) => member.teamId === team.id && member.role === "Sales Person").length,
      leads: leads.length, won: won.length, conversion: conversion(won.length, leads.length), revenue: won.reduce((sum, lead) => sum + leadValue(lead), 0), overdue: leads.filter(isOverdue).length };
  });
  const staffRows = data.members.filter((member) => member.role === "Sales Person" && member.teamId && (teamId === "all" || teamId === member.teamId)).map((member) => {
    const leads = matches.filter((lead) => lead.ownerId === member.id);
    const won = leads.filter((lead) => lead.stage === "Won");
    return { id: member.id, name: member.name, team: teamName(data.teams, member.teamId),
      leads: leads.length, followUps: leads.filter((lead) => activeLead(lead) && !!lead.followUp).length, overdue: leads.filter(isOverdue).length,
      quotes: data.quotations.filter((quote) => quote.ownerId === member.id && leads.some((lead) => lead.id === quote.leadId)).length,
      won: won.length, revenue: won.reduce((sum, lead) => sum + leadValue(lead), 0) };
  });
  const fieldRows = data.members.filter((member) => member.role === "Field Executive").map((member) => {
    const visits = data.visits.filter((visit) => visit.executive === member.id && visit.date.startsWith(demoToday));
    return { id: member.id, name: member.name, active: member.id === fieldExecutive ? data.shift.active : member.id === "dinesh",
      km: visits.reduce((sum, visit) => sum + visit.distance, 0), sites: visits.length, leads: visits.filter((visit) => visit.leadId).length };
  });
  const sourcesReport = sources.map((source) => {
    const leads = matches.filter((lead) => lead.source === source);
    return { name: source, count: leads.length, conversion: Number(conversion(leads.filter((lead) => lead.stage === "Won").length, leads.length).toFixed(1)) };
  });
  const funnel = stages.slice(0, 6).map((stage, index) => ({ name: stage === "New" ? "Leads" : stage, value: matches.filter((lead) => index === 0 || (lead.stage !== "Lost" && stages.indexOf(lead.stage) >= index)).length }));
  const lossRows = Array.from(new Set(matches.filter((lead) => lead.stage === "Lost").map((lead) => lead.loss || "Other"))).map((name) =>
    ({ name, value: matches.filter((lead) => lead.stage === "Lost" && (lead.loss || "Other") === name).length }));
  const revenue = wins.reduce((sum, lead) => sum + leadValue(lead), 0);
  const metaLeads = matches.filter((lead) => lead.source === "Meta Ads");
  const spend = 85000;

  return <>
    <Heading title="Sales performance" description="Track conversion, team performance and sample field activity.">
      <NativeSelect aria-label="Reporting period" value={period} onChange={(event) => setPeriod(event.target.value)}>
        <option value="all">All sample dates</option><option value="2026-12">December 2026</option><option value="2026-11">November 2026</option>
      </NativeSelect>
      <NativeSelect aria-label="Team" value={teamId} onChange={(event) => setTeamId(event.target.value)}>
        <option value="all">All teams</option>{data.teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
      </NativeSelect>
      <Button variant="outline" className="h-10" onClick={() => exportCsv([["Team", "Team lead", "Leads", "Won", "Conversion (%)", "Revenue (INR)", "Overdue"], ...teamRows.map((row) => [row.name,row.manager,row.leads,row.won,row.conversion.toFixed(1),row.revenue,row.overdue])])}><Download /> Export</Button>
    </Heading>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
      <Metric name="Leads" value={matches.length} detail={`${open.length} open`} icon={<Inbox />} />
      <Metric name="Converted" value={wins.length} detail={`${matches.filter((lead) => lead.stage === "Lost").length} lost`} tone="green" icon={<CircleCheck />} />
      <Metric name="Conversion" value={`${conversion(wins.length,matches.length).toFixed(1)}%`} detail="Of all leads in scope" tone="violet" icon={<ChartNoAxesCombined />} />
      <Metric name="Revenue won" value={money(revenue)} detail={`${money(open.reduce((sum, lead) => sum + leadValue(lead), 0))} open pipeline`} tone="green" icon={<Wallet />} />
      <Metric name="First call target" value={`≤ ${data.meta.firstCallHours} hrs`} detail="Sample routing target" icon={<Clock3 />} />
      <Metric name="Overdue follow-ups" value={overdue.length} detail="As of 5 Dec in the demo" tone="amber" icon={<CalendarClock />} />
    </div>
    <div className="grid gap-4 xl:grid-cols-3">
      <Breakdown title="Leads by source" label="Leads" rows={sourcesReport.map(({ name, count }) => ({ name, value: count }))} />
      <Breakdown title="Conversion by source" label="Conversion" rows={sourcesReport.map(({ name, conversion: value }) => ({ name, value }))} color="var(--crm-chart-green)" suffix="%" />
      <Breakdown title="Lead funnel" label="Leads" rows={funnel} color="var(--crm-chart-violet)" />
    </div>
    <DataTable title="Team comparison" rows={teamRows} actions={<LinkButton href="/test/admin/teams">Manage teams</LinkButton>} columns={[
      { id:"team",title:"Team",cell:(row)=>row.name,value:(row)=>row.name }, { id:"lead",title:"Team lead",cell:(row)=>row.manager },
      { id:"staff",title:"Sales persons",cell:(row)=>row.staff }, { id:"leads",title:"Leads",cell:(row)=>row.leads,value:(row)=>row.leads },
      { id:"won",title:"Won",cell:(row)=>row.won }, { id:"conversion",title:"Conversion",cell:(row)=>`${row.conversion.toFixed(1)}%`,value:(row)=>row.conversion },
      { id:"revenue",title:"Revenue",cell:(row)=>money(row.revenue),value:(row)=>row.revenue }, { id:"overdue",title:"Overdue",cell:(row)=><Status tone={row.overdue?"amber":"green"}>{row.overdue}</Status> },
    ]} />
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
      <div className="grid min-w-0 gap-4">
        <DataTable title="Sales persons" rows={staffRows} search={(row)=>row.name} columns={[
          {id:"name",title:"Name",cell:(row)=>row.name,value:(row)=>row.name},{id:"team",title:"Team",cell:(row)=>row.team},
          {id:"leads",title:"Leads",cell:(row)=>row.leads,value:(row)=>row.leads},{id:"follow",title:"Follow-ups",cell:(row)=>row.followUps},
          {id:"overdue",title:"Overdue",cell:(row)=>row.overdue,value:(row)=>row.overdue},{id:"quotes",title:"Quotes",cell:(row)=>row.quotes},
          {id:"won",title:"Won",cell:(row)=>row.won},{id:"revenue",title:"Revenue",cell:(row)=>money(row.revenue),value:(row)=>row.revenue},
        ]} />
        <DataTable title="Field executives today" rows={fieldRows} actions={<LinkButton href="/test/admin/field-tracking">View tracking</LinkButton>} columns={[
          {id:"name",title:"Name",cell:(row)=>row.name},{id:"status",title:"Status",cell:(row)=><Status tone={row.active?"green":"neutral"}>{row.active?"On field":"Checked out"}</Status>},
          {id:"km",title:"Distance",cell:(row)=>`${row.km.toFixed(1)} km`},{id:"sites",title:"Sites visited",cell:(row)=>row.sites},{id:"leads",title:"Leads added",cell:(row)=>row.leads},
        ]} />
      </div>
      <div className="grid gap-4">
        <div className="rounded-xl border bg-card p-4">
          <h2 className="font-semibold">Meta Ads in this selection</h2>
          <p className="my-2 text-sm text-muted-foreground">{metaLeads.length} leads · {metaLeads.filter((lead)=>lead.stage==="Won").length} won</p>
          <p className="mb-4 text-sm text-muted-foreground">Sample spend {money(spend)} · {metaLeads.length ? money(spend / metaLeads.length) : "—"} per lead</p>
          <LinkButton href="/test/admin/meta-ads">Open Meta Ads</LinkButton>
        </div>
        <Breakdown title="Why leads were lost" label="Lost leads" rows={lossRows} color="var(--crm-chart-red)" />
      </div>
    </div>
  </>;
}
