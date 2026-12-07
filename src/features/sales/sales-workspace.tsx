"use client";

import {
  CalendarClock, CalendarDays, CircleCheck, FileText, Inbox,
  ListFilter, Plus, Search, UsersRound,
} from "lucide-react";
import { useState } from "react";
import { flushSync } from "react-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { createSampleData, dateLabel, money, quoteTotal, salesStages, type Lead, type Quote, type Stage } from "./sales-data";
import { LeadForm, primaryButton, QuoteDocument, QuoteForm } from "./sales-forms";

import { salesViews, useSalesView, type SalesView } from "./sales-shell";

type Filter = "All leads" | "New" | "In progress" | "Quoted";
type Window = { kind: "lead"; id?: string } | { kind: "quote" };

const filters: Filter[] = ["All leads", "New", "In progress", "Quoted"];

const stageColors: Record<Stage, string> = {
  New: "text-[light-dark(#1d4ed8,#93c5fd)] bg-[light-dark(#eff6ff,#172534)] border-[light-dark(#bfdbfe,#2b4668)]",
  Contacted: "text-[light-dark(#0e7490,#67e8f9)] bg-[light-dark(#ecfeff,#132a30)] border-[light-dark(#a5f3fc,#254b55)]",
  Qualified: "text-[light-dark(#6d28d9,#c4b5fd)] bg-[light-dark(#f5f3ff,#251e33)] border-[light-dark(#ddd6fe,#49376b)]",
  Quoted: "text-[light-dark(#92400e,#fbbf24)] bg-[light-dark(#fffbeb,#2c2415)] border-[light-dark(#fde68a,#544421)]",
  Won: "text-[light-dark(#047857,#34d399)] bg-[light-dark(#ecfdf5,#152c24)] border-[light-dark(#a7f3d0,#285342)]",
  Lost: "text-[light-dark(#be123c,#fda4af)] bg-[light-dark(#fff1f2,#2c1b23)] border-[light-dark(#fecdd3,#5b3144)]",
};

function StageBadge({ stage }: { stage: Stage }) {
  return <Badge variant="outline" className={cn("gap-1.5 rounded-md", stageColors[stage])}><span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{stage}</Badge>;
}

function isActive(lead: Lead) {
  return lead.stage !== "Won" && lead.stage !== "Lost";
}

function matchesFilter(lead: Lead, filter: Filter) {
  if (filter === "All leads") return true;
  if (filter === "In progress") return lead.stage === "Contacted" || lead.stage === "Qualified";
  return lead.stage === filter;
}

function LeadTable({ leads, today, onOpen }: { leads: Lead[]; today: string; onOpen: (id: string) => void }) {
  return (
    <Table className="sm:min-w-[590px]">
      <TableHeader>
        <TableRow className="bg-muted/60 hover:bg-muted/60">
          <TableHead className="pl-3 font-medium text-muted-foreground sm:pl-5">Lead / project</TableHead>
          <TableHead className="hidden font-medium text-muted-foreground sm:table-cell">Source</TableHead>
          <TableHead className="font-medium text-muted-foreground">Stage</TableHead>
          <TableHead className="pr-3 font-medium text-muted-foreground sm:pr-5">Follow-up</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leads.map((lead) => (
          <TableRow key={lead.id}>
            <TableCell className="py-1 pl-3 sm:pl-5">
              <button type="button" onClick={() => onOpen(lead.id)} aria-label={lead.name} className="block min-h-11 rounded-sm py-2 text-left whitespace-normal hover:text-primary sm:py-2.5">
                <span className="block font-semibold">{lead.name}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{lead.project} · {lead.id}</span>
              </button>
            </TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">{lead.source}</TableCell>
            <TableCell><StageBadge stage={lead.stage} /></TableCell>
            <TableCell className="pr-3 text-muted-foreground sm:pr-5">
              {isActive(lead) && lead.followUp === today ? <span className="font-medium text-primary">Today</span> : dateLabel(lead.followUp)}
            </TableCell>
          </TableRow>
        ))}
        {!leads.length && <TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">No matching leads.</TableCell></TableRow>}
      </TableBody>
    </Table>
  );
}

export function SalesWorkspace({ today }: { today: string }) {
  const [data, setData] = useState(() => createSampleData(today));
  const { view, selectView } = useSalesView();
  const [filter, setFilter] = useState<Filter>("All leads");
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<Window>();
  const [notice, setNotice] = useState<{ view: SalesView; message: string }>();
  const [printing, setPrinting] = useState<Quote>();

  const { leads, quotes } = data;
  const activeLeads = leads.filter(isActive);
  const assigned = leads.filter((lead) => lead.stage === "New");
  const followUps = activeLeads.filter((lead) => lead.followUp).sort((first, second) => first.followUp.localeCompare(second.followUp));
  const due = followUps.filter((lead) => lead.followUp <= today);
  const customers = leads.filter((lead) => lead.stage === "Won");
  const normalizedSearch = search.trim().toLowerCase();
  const visibleLeads = leads.filter((lead) =>
    matchesFilter(lead, filter) && [lead.name, lead.project, lead.id, lead.source].some((value) => value.toLowerCase().includes(normalizedSearch)),
  ).sort((first, second) => Number(second.stage === "New") - Number(first.stage === "New"));
  const selectedLead = dialog?.kind === "lead" ? leads.find((lead) => lead.id === dialog.id) : undefined;
  const printedLead = printing ? leads.find((lead) => lead.id === printing.leadId) : undefined;
  const currentView = salesViews.find((item) => item.name === view)!;

  function openLead(id: string) {
    setDialog({ kind: "lead", id });
  }

  function saveLead(values: Omit<Lead, "id">) {
    if (!values.name || !values.project || (values.stage === "Lost" && !values.lostReason)) return;
    const previous = selectedLead;
    setData((current) => ({
      ...current,
      leads: previous
        ? current.leads.map((lead) => lead.id === previous.id ? { ...values, id: previous.id } : lead)
        : [{ ...values, id: `LD-${1049 + current.leads.length - 6}` }, ...current.leads],
    }));
    if (!previous) {
      setFilter("All leads");
      setSearch("");
      selectView("My leads");
    }
    setDialog(undefined);
    setNotice(previous ? { view, message: "Lead updated." } : { view: "My leads", message: "Lead added to My leads." });
  }

  function saveQuote(values: Omit<Quote, "id" | "date">) {
    if (values.discount < 0 || values.discount > 5 || values.items.some((item) => !item.description || item.quantity < 1 || item.rate <= 0)) return;
    setData((current) => ({
      quotes: [{ ...values, id: `QT-${1001 + current.quotes.length}`, date: today }, ...current.quotes],
      leads: current.leads.map((lead) => lead.id === values.leadId && isActive(lead) ? { ...lead, stage: "Quoted" } : lead),
    }));
    setDialog(undefined);
    selectView("Quotations");
    setNotice({ view: "Quotations", message: "Quotation saved." });
  }

  function printQuote(quote: Quote) {
    flushSync(() => setPrinting(quote));
    window.print();
  }

  const metrics = [
    { label: "Assigned leads", value: leads.length, icon: UsersRound, theme: "bg-secondary text-primary" },
    { label: "New assignments", value: assigned.length, icon: Inbox, theme: "bg-sky-500/10 text-foreground" },
    { label: "Follow-ups due", value: due.length, icon: CalendarClock, theme: "bg-amber-500/15 text-foreground" },
    { label: "Open quotations", value: leads.filter((lead) => lead.stage === "Quoted").length, icon: FileText, theme: "bg-violet-500/10 text-foreground" },
  ];

  return (
    <>
      <div className="mx-auto grid max-w-[1470px] gap-6 px-4 py-6 sm:px-6 sm:py-8 print:hidden">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{view}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{currentView.description}</p>
          </div>
          {view === "Quotations"
            ? <Button className={primaryButton} onClick={() => setDialog({ kind: "quote" })}><Plus /> New quotation</Button>
            : <Button className={primaryButton} onClick={() => setDialog({ kind: "lead" })}><Plus /> Add lead</Button>}
        </div>

        {notice?.view === view && <p role="status" className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-foreground"><CircleCheck aria-hidden="true" className="size-4" />{notice.message}</p>}

        {view === "My leads" && (
          <>
            <section aria-label="Lead overview" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {metrics.map((metric) => (
                <Card key={metric.label} className="gap-0 p-4 ring-border">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                      <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{metric.value}</p>
                    </div>
                    <span className={`hidden size-10 shrink-0 place-items-center rounded-lg sm:grid ${metric.theme}`}><metric.icon aria-hidden="true" className="size-[18px]" /></span>
                  </div>
                </Card>
              ))}
            </section>

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_265px]">
              <Card className="min-w-0 gap-0 py-0 ring-border">
                <CardHeader className="gap-4 px-5 pt-5 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <CardTitle className="text-lg font-semibold">Assigned to me</CardTitle>
                    <label className="relative w-full sm:w-52">
                      <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input type="search" aria-label="Search my leads" placeholder="Search leads" className="h-9 pl-9" value={search} onChange={(event) => setSearch(event.target.value)} />
                    </label>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter leads">
                    <ListFilter aria-hidden="true" className="mr-1 size-4 text-muted-foreground" />
                    {filters.map((item) => (
                      <Button type="button" key={item} variant="ghost" size="sm" aria-pressed={filter === item} onClick={() => setFilter(item)}
                        className={cn("h-8 px-2.5 text-muted-foreground", filter === item && "bg-secondary font-semibold text-primary hover:bg-accent")}>{item}</Button>
                    ))}
                  </div>
                </CardHeader>
                <LeadTable leads={visibleLeads} today={today} onOpen={openLead} />
                <p aria-live="polite" className="border-t px-5 py-3 text-xs font-medium text-muted-foreground">{visibleLeads.length} of {leads.length} leads</p>
              </Card>
              <Card className="gap-3 py-5 ring-border">
                <CardHeader className="flex items-center gap-2 px-4">
                  <CalendarDays aria-hidden="true" className="size-4 text-primary" />
                  <CardTitle className="font-semibold">Follow-ups due</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2 px-4">
                  {due.length === 0 && <p className="text-sm text-muted-foreground">You’re caught up.</p>}
                  {due.slice(0, 3).map((lead) => (
                    <button type="button" key={lead.id} onClick={() => openLead(lead.id)} className="rounded-md bg-muted/60 p-3 text-left hover:bg-accent">
                      <span className="block font-semibold">{lead.name}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{lead.nextAction || "Follow up with customer"}</span>
                    </button>
                  ))}
                  <Button type="button" variant="link" className="justify-self-start px-0 text-primary" onClick={() => selectView("Follow-ups")}>All follow-ups</Button>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {view === "Follow-ups" && (
          <Card className="gap-0 py-0 ring-border">
            <CardHeader className="px-5 py-4"><CardTitle className="font-semibold">Scheduled follow-ups</CardTitle></CardHeader>
            <CardContent className="divide-y px-5">
              {followUps.map((lead) => (
                <div className="flex flex-wrap items-center justify-between gap-3 py-4" key={lead.id}>
                  <div><p className="font-semibold">{lead.name}</p><p className="mt-1 text-muted-foreground">{lead.nextAction || "Follow up with customer"}</p></div>
                  <div className="flex items-center gap-3"><Badge variant="outline">{lead.followUp === today ? "Today" : dateLabel(lead.followUp)}</Badge><Button variant="outline" onClick={() => openLead(lead.id)}>Open lead</Button></div>
                </div>
              ))}
              {!followUps.length && <p className="py-5 text-muted-foreground">No follow-ups scheduled.</p>}
            </CardContent>
          </Card>
        )}

        {view === "Pipeline" && (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            {salesStages.map((stage) => {
              const stageLeads = leads.filter((lead) => lead.stage === stage);
              return (
                <Card key={stage} className="gap-3 bg-muted/50 py-4 ring-border">
                  <CardHeader className="flex items-center justify-between px-4"><StageBadge stage={stage} /><span className="font-semibold">{stageLeads.length}</span></CardHeader>
                  <CardContent className="grid gap-2 px-4">
                    {stageLeads.map((lead) => (
                      <button key={lead.id} type="button" onClick={() => openLead(lead.id)} className="rounded-md border bg-card p-3 text-left hover:border-ring">
                        <span className="block font-semibold">{lead.name}</span><span className="mt-1 block text-xs text-muted-foreground">{lead.project}</span>
                      </button>
                    ))}
                    {!stageLeads.length && <p className="py-1 text-xs text-muted-foreground">No leads in this stage.</p>}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {view === "Quotations" && (
          <Card className="min-w-0 gap-0 py-0 ring-border">
            <CardHeader className="px-5 py-4"><CardTitle className="font-semibold">My quotations</CardTitle></CardHeader>
            <Table className="min-w-[620px]">
              <TableHeader><TableRow className="bg-muted/60"><TableHead className="pl-5">Quotation</TableHead><TableHead>Customer</TableHead><TableHead>Date</TableHead><TableHead>Total</TableHead><TableHead className="pr-5 text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>{quotes.map((quote) => {
                const lead = leads.find((entry) => entry.id === quote.leadId);
                return (
                  <TableRow key={quote.id}>
                    <TableCell className="py-4 pl-5 font-semibold">{quote.id}</TableCell><TableCell>{lead?.name}</TableCell><TableCell>{dateLabel(quote.date)}</TableCell><TableCell>{money(quoteTotal(quote))}</TableCell>
                    <TableCell className="pr-5 text-right"><Button variant="outline" onClick={() => printQuote(quote)}>Save PDF</Button>{lead?.email && (
                      <Button asChild variant="ghost" className="ml-1"><a href={`mailto:${lead.email}?subject=${encodeURIComponent(`Ceramica quotation ${quote.id}`)}&body=${encodeURIComponent(`Hello ${lead.name},\n\nYour quotation total is ${money(quoteTotal(quote))}.\n\n[Attach the saved quotation PDF before sending.]`)}`}>Draft email</a></Button>
                    )}</TableCell>
                  </TableRow>
                );
              })}</TableBody>
            </Table>
          </Card>
        )}

        {view === "Customers" && (
          <Card className="gap-0 py-0 ring-border">
            <CardHeader className="px-5 py-4"><CardTitle className="font-semibold">My customers</CardTitle></CardHeader>
            <CardContent className="divide-y px-5">
              {customers.map((lead) => (
                <div key={lead.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div><p className="font-semibold">{lead.name}</p><p className="mt-1 text-muted-foreground">{lead.project}</p></div>
                  <Button variant="outline" onClick={() => openLead(lead.id)}>View customer</Button>
                </div>
              ))}
              {!customers.length && <p className="py-5 text-muted-foreground">Won leads appear here as customers.</p>}
            </CardContent>
          </Card>
        )}
        <Dialog open={Boolean(dialog)} onOpenChange={(open) => { if (!open) setDialog(undefined); }}>
          {dialog?.kind === "lead" && <LeadForm key={selectedLead?.id ?? "new"} lead={selectedLead} today={today} onSave={saveLead} />}
          {dialog?.kind === "quote" && <QuoteForm leads={activeLeads} onSave={saveQuote} />}
        </Dialog>
      </div>
      {printing && printedLead && <QuoteDocument quote={printing} lead={printedLead} />}
    </>
  );
}
