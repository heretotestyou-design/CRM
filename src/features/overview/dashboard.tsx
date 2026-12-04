"use client";

import {
  Boxes, ChartNoAxesCombined, CircleDollarSign, ClipboardList,
  Layers3, LayoutGrid, MapPin, Search, Users,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { departments, leads, stages, type StageName } from "./demo-data";

const departmentIcons = [MapPin, ClipboardList, CircleDollarSign, Boxes];

export function Dashboard() {
  const [stage, setStage] = useState<StageName | "All">("All");
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const visibleLeads = leads.filter((lead) =>
    (stage === "All" || lead.stage === stage) &&
    [lead.customer, lead.project, lead.id, lead.owner].some((value) => value.toLowerCase().includes(search)),
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[242px_1fr]">
      <aside className="bg-[#142a40] px-5 py-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:px-5 lg:py-8">
        <a href="#overview" className="flex w-fit items-center gap-3 rounded-lg">
          <span className="grid size-10 place-items-center rounded-xl bg-[#d6f6ee] text-[#124b48]">
            <Layers3 aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-semibold tracking-tight">Ceramica</span>
        </a>

        <nav aria-label="Workspace" className="mt-5 flex flex-wrap gap-1.5 text-sm lg:mt-12 lg:flex-col">
          <a className="flex items-center gap-2.5 rounded-lg bg-white/12 px-3 py-2.5 font-medium text-white" href="#overview">
            <LayoutGrid aria-hidden="true" size={17} /> Overview
          </a>
          <a className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-slate-200 hover:bg-white/10" href="#lead-register">
            <Users aria-hidden="true" size={17} /> Lead register
          </a>
          <a className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-slate-200 hover:bg-white/10" href="#department-queues">
            <ChartNoAxesCombined aria-hidden="true" size={17} /> Departments
          </a>
        </nav>

        <div className="mt-auto hidden items-center gap-3 border-t border-white/15 pt-5 lg:flex">
          <span className="grid size-9 place-items-center rounded-lg bg-white/12 text-sm font-medium">ST</span>
          <div>
            <div className="text-sm font-medium">Studio Tiles</div>
            <div className="text-xs text-slate-300">Demo workspace</div>
          </div>
        </div>
      </aside>

      <main id="overview" className="min-w-0">
        <header className="flex min-h-16 items-center justify-between gap-4 border-b bg-white px-6 sm:px-9">
          <div className="text-sm font-medium text-muted-foreground">Studio Tiles <span aria-hidden="true" className="px-2 text-slate-400">/</span> Overview</div>
          <Badge variant="outline" className="shrink-0 border-teal-200 bg-teal-50 px-2.5 py-1 text-teal-900">Demo data</Badge>
        </header>

        <div className="mx-auto max-w-[1450px] space-y-8 px-5 py-7 sm:px-9 sm:py-9">
          <section aria-labelledby="overview-title" className="overflow-hidden rounded-2xl bg-[#1b394f] px-6 py-7 text-white sm:px-8 sm:py-9 [background-image:linear-gradient(115deg,#183247_22%,#20545e)]">
            <p className="mb-2 text-sm font-medium text-[#b7e9dd]">Workspace overview</p>
            <h1 id="overview-title" className="text-3xl font-semibold tracking-tight sm:text-[2.65rem]">Owner Control Center</h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-100 sm:text-base">Track enquiries, quotations, payments and deliveries across your tile business.</p>
          </section>

          <section aria-labelledby="pipeline-title">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="pipeline-title" className="text-xl font-semibold tracking-tight">Business lifecycle</h2>
              <Button variant="outline" size="sm" aria-pressed={stage === "All"} onClick={() => setStage("All")}>All stages</Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {stages.map((item) => {
                const count = leads.filter((lead) => lead.stage === item.name).length;
                return (
                  <button
                    type="button"
                    key={item.name}
                    aria-pressed={stage === item.name}
                    onClick={() => setStage(item.name)}
                    className={cn("rounded-xl border bg-card px-4 py-4 text-left shadow-xs hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700", stage === item.name && "border-teal-700 ring-1 ring-teal-700")}
                  >
                    <span className={cn("mb-3 block h-1 w-9 rounded-full", item.color)} aria-hidden="true" />
                    <span className="block text-sm font-medium text-muted-foreground">{item.label}</span>
                    <span className="mt-2 block text-2xl font-semibold tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <Card id="lead-register" className="scroll-mt-5">
            <CardHeader className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl">Lead register</CardTitle>
                <p aria-live="polite" className="mt-1 text-sm text-muted-foreground">
                  {visibleLeads.length} {visibleLeads.length === 1 ? "lead" : "leads"} · {stage === "All" ? "All stages" : stage}
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input type="search" aria-label="Search leads" placeholder="Search leads" value={query} onChange={(event) => setQuery(event.target.value)} className="h-9 pl-9" />
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/60">
                    <TableHead>Customer / project</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Next action</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleLeads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell className="py-3.5">
                        <div className="font-semibold">{lead.customer}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">{lead.project} · {lead.id}</div>
                      </TableCell>
                      <TableCell>
                        <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-slate-100 text-[0.6875rem] font-semibold text-slate-700" aria-hidden="true">{lead.initials}</span>
                        {lead.owner}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("border-transparent", stages.find((item) => item.name === lead.stage)?.shade)}>{lead.stage}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{lead.nextAction}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{lead.amount}</TableCell>
                    </TableRow>
                  ))}
                  {visibleLeads.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No leads match your search and stage.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <section id="department-queues" aria-labelledby="departments-title" className="scroll-mt-5">
            <h2 id="departments-title" className="mb-4 text-xl font-semibold tracking-tight">Department queues</h2>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {departments.map((department, index) => {
                const Icon = departmentIcons[index];
                return (
                  <a
                    key={department.name}
                    href="#lead-register"
                    onClick={() => { setQuery(""); setStage(department.stage); }}
                    className="rounded-xl border bg-card p-4 shadow-xs hover:border-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  >
                    <Icon aria-hidden="true" className="mb-3 size-5 text-teal-700" />
                    <h3 className="text-sm font-semibold">{department.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{department.description}</p>
                    <p className="mt-3 text-sm font-medium text-teal-800">{department.sample}</p>
                  </a>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
