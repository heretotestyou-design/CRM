"use client";

import { CalendarDays, Camera, CircleCheck, Clock3, Footprints, LocateFixed, MapPin, Navigation, Plus, Radio, Route, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { dayKey, demoToday, fieldExecutive, now, shortDate, time, type Visit } from "../data";
import { SiteMap } from "../map";
import { updatePreview, usePreview } from "../store";
import { DataTable, FilterTabs } from "@/components/workspace/data-table";
import { Empty, Heading, LinkButton, Metric, Notice, Panel, Status } from "@/components/workspace/presentation";
import { WorkspaceDatePicker, Field, FormDialog, SubmitRow } from "@/components/workspace/forms";

export function FieldToday() {
  const data=usePreview();
  const [confirm,setConfirm]=useState(false);
  const [notice,setNotice]=useState("");
  const visits=data.visits.filter((visit)=>visit.executive===fieldExecutive&&(dayKey(visit.date)===demoToday||dayKey(visit.date)===dayKey(now())));
  const newest=visits.toSorted((a,b)=>b.date.localeCompare(a.date));
  const planned=data.visits.filter((visit)=>visit.executive===fieldExecutive&&!!visit.revisit&&visit.revisit<=demoToday&&dayKey(visit.date)!==demoToday);
  const km=visits.reduce((sum,visit)=>sum+visit.distance,0);

  return <>
    <Heading title="Today" description="Murugan G · Field Executive · Sample Erode route">
      <LinkButton href="/test/field-executive/new-lead" primary><Plus /> New site lead</LinkButton>
    </Heading>
    {notice&&<Notice>{notice}</Notice>}
    <Panel title={data.shift.active?`Checked in at ${time(data.shift.start)}`:"Checked out"} description={data.shift.active?"Sample route tracking is active for this shift.":"Start a shift to record sample activity."}
      actions={<Status tone={data.shift.active?"green":"neutral"}>{data.shift.active?"Tracking on":"Tracking off"}</Status>}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Radio className="size-4" />Location sharing is represented between check-in and check-out only.</p>
        {data.shift.active?<Button variant="outline" className="h-10" onClick={()=>setConfirm(true)}><Clock3 /> Check out</Button>:<Button className="h-10" onClick={()=>{
          updatePreview((current)=>({...current,shift:{active:true,start:now()}}));setNotice("Sample shift started.");
        }}><CircleCheck /> Check in</Button>}
      </div>
    </Panel>
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      <Metric name="Travelled" value={`${km.toFixed(1)} km`} icon={<Route />} />
      <Metric name="Sites visited" value={visits.length} icon={<MapPin />} tone="violet" />
      <Metric name="Leads added" value={visits.filter((visit)=>visit.leadId).length} icon={<Footprints />} tone="green" />
    </div>
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Panel title="Planned visits" actions={<LinkButton href="/test/field-executive/map"><LocateFixed /> Open map</LinkButton>}>
        {planned.map((site)=><VisitRow key={site.id} site={site} href={`/test/field-executive/map?site=${site.id}`} detail={`Revisit · ${site.stage}`} />)}
        {!planned.length&&<Empty>No planned visits for this demo day.</Empty>}
      </Panel>
      <Panel title="Visited today" actions={<LinkButton href="/test/field-executive/visits">All visits</LinkButton>}>
        {newest.map((visit)=><VisitRow key={visit.id} site={visit} href={`/test/field-executive/map?site=${visit.id}`} detail={`${time(visit.date)} · ${visit.stage}`} />)}
        {!newest.length&&<Empty>No visits recorded yet.</Empty>}
      </Panel>
    </div>
    {confirm&&<FormDialog title="Check out?" description="The sample visits stay in your log, and sample tracking stops." onClose={()=>setConfirm(false)}>
      <form className="grid gap-4" onSubmit={(event)=>{
        event.preventDefault();
        updatePreview((current)=>({...current,shift:{...current.shift,active:false,end:now()}}));
        setNotice("Checked out. Sample tracking is off.");setConfirm(false);
      }}>
        <p className="rounded-lg border bg-secondary p-3 font-medium">{km.toFixed(1)} km · {visits.length} sites · {visits.filter((visit)=>visit.leadId).length} leads</p>
        <SubmitRow label="Check out" onClose={()=>setConfirm(false)} />
      </form>
    </FormDialog>}
  </>;
}

export function VisitRow({site,href,detail}:{site:Visit;href:string;detail:string}) {
  return <Link href={href} className="mb-2 flex items-center justify-between gap-3 rounded-lg border p-3 text-sm last:mb-0 hover:bg-secondary">
    <div className="flex min-w-0 gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary"><MapPin className="size-4" /></span>
      <span className="min-w-0"><span className="block truncate font-medium">{site.site} · {site.area}</span><span className="block text-xs text-muted-foreground">{detail}</span></span>
    </div><Navigation aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
  </Link>;
}

const periods=["This week","This month","Custom"] as const;
type Period=typeof periods[number];

export function FieldVisits() {
  const data=usePreview();
  const [mode,setMode]=useState<Period>("This week");
  const [from,setFrom]=useState("2026-12-04");
  const [to,setTo]=useState(demoToday);
  const [day,setDay]=useState<string>();
  const [detail,setDetail]=useState<Visit>();
  const all=data.visits.filter((visit)=>visit.executive===fieldExecutive).toSorted((a,b)=>b.date.localeCompare(a.date));
  const filtered=all.filter((visit)=>{
    const date=dayKey(visit.date);
    if(mode==="Custom")return (!from||date>=from)&&(!to||date<=to);
    return mode==="This month"?date.startsWith(demoToday.slice(0,7)):date>="2026-11-30"&&date<=demoToday;
  });
  const grouped=[...new Set(filtered.map((visit)=>dayKey(visit.date)))].map((date)=>({id:date,rows:filtered.filter((visit)=>dayKey(visit.date)===date)}));
  const open=grouped.find((item)=>item.id===(day??grouped[0]?.id));
  const total=filtered.reduce((sum,visit)=>sum+visit.distance,0);

  return <>
    <Heading title="My visits and distance" description="Review site visits, travel and leads sent to the sales team." />
    <FilterTabs label="Visit period" selected={mode} onChange={(value)=>{setMode(value);setDay(undefined);}} options={periods.map((id)=>({id,label:id}))} />
    {mode==="Custom"&&<div className="flex flex-wrap gap-3">
      <Field label="From"><WorkspaceDatePicker today={demoToday} value={from} max={to} className="min-w-36" onChange={(value)=>{setFrom(value);setDay(undefined);}} /></Field>
      <Field label="To"><WorkspaceDatePicker today={demoToday} value={to} min={from} className="min-w-36" onChange={(value)=>{setTo(value);setDay(undefined);}} /></Field>
    </div>}
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      <Metric name="Distance" value={`${total.toFixed(1)} km`} icon={<Route />} />
      <Metric name="Sites" value={filtered.length} icon={<MapPin />} tone="violet" />
      <Metric name="Leads" value={filtered.filter((visit)=>visit.leadId).length} icon={<Footprints />} tone="green" />
    </div>
    <Panel title="Day by day" description="Monthly distance is available for review in the Admin preview.">
      {grouped.length?<div className="grid gap-2">{grouped.map((group)=><button key={group.id} type="button" aria-pressed={open?.id===group.id} onClick={()=>setDay(group.id)}
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-left hover:bg-secondary aria-pressed:border-ring aria-pressed:bg-secondary">
        <span className="flex items-center gap-2 font-medium"><CalendarDays className="size-4" />{shortDate(group.id)}</span>
        <Status tone="blue">{group.rows.reduce((sum,visit)=>sum+visit.distance,0).toFixed(1)} km · {group.rows.length} sites</Status>
      </button>)}</div>:<Empty>No visits for this period.</Empty>}
    </Panel>
    {open&&<div className="grid gap-4">
      <SiteMap sites={open.rows} selected={detail?.id} onSelect={setDetail} />
      <DataTable title={`Visits on ${shortDate(open.id)}`} rows={open.rows} columns={[
        {id:"time",title:"Time",cell:(visit)=>time(visit.date),value:(visit)=>visit.date},
        {id:"site",title:"Site",cell:(visit)=><button type="button" className="font-medium hover:underline" onClick={()=>setDetail(visit)}>{visit.site} · {visit.area}</button>},
        {id:"distance",title:"Distance",cell:(visit)=>`${visit.distance.toFixed(1)} km`,value:(visit)=>visit.distance},
        {id:"timeOnSite",title:"Time on site",cell:(visit)=>`${visit.duration} min`},
        {id:"photo",title:"Details",cell:(visit)=><Button variant="outline" size="sm" onClick={()=>setDetail(visit)}><Camera /> View</Button>},
      ]} />
    </div>}
    {detail&&<VisitDetails detail={detail} onClose={()=>setDetail(undefined)} />}
  </>;
}
export function VisitDetails({detail,onClose}:{detail:Visit;onClose:()=>void}) {
  return <FormDialog title={detail.site} description={`${detail.area} · ${detail.stage} · ${time(detail.date)}`} onClose={onClose}>
    {detail.photo&&<div role="img" aria-label="Site photo" className="h-48 rounded-lg border bg-contain bg-center bg-no-repeat" style={{backgroundImage:`url("${detail.photo}")`}} />}
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
      <dt className="text-muted-foreground">Builder</dt><dd>{detail.builder}</dd>
      <dt className="text-muted-foreground">Location</dt><dd>{detail.point[0].toFixed(4)}° N, {detail.point[1].toFixed(4)}° E</dd>
      <dt className="text-muted-foreground">Stage</dt><dd>{detail.stage}</dd>
      <dt className="text-muted-foreground">Notes</dt><dd>{detail.notes||"—"}</dd>
    </dl>
  </FormDialog>;
}

export function FieldProfile() {
  const data=usePreview();
  return <>
    <Heading title="My profile" description="Field Executive workspace" />
    <Panel title="Murugan G" description="Field Executive · Erode" actions={<Status tone={data.shift.active?"green":"neutral"}>{data.shift.active?"On field":"Checked out"}</Status>}>
      <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground"><UserRound className="size-4" />Sample field account</p>
      <div className="flex flex-wrap gap-2"><LinkButton href="/test/field-executive">Today’s shift</LinkButton><LinkButton href="/test/field-executive/visits">Visits and distance</LinkButton><LinkButton href="/test/workspaces">Switch workspace</LinkButton></div>
    </Panel>
  </>;
}
