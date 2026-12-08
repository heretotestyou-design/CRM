"use client";

import { NativeSelect } from "@/components/ui/native-select";
import { Camera, MapPin } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { dayKey, demoToday, fieldExecutive, person, time, type Visit } from "../data";
import { SiteMap } from "../map";
import { usePreview } from "../store";
import { DataTable } from "@/components/workspace/data-table";
import { Empty, Heading, Panel, Status } from "@/components/workspace/presentation";
import { FormDialog } from "@/components/workspace/forms";

export function FieldTracking() {
  const data=usePreview();
  const [executive,setExecutive]=useState(fieldExecutive);
  const [day,setDay]=useState("today");
  const [selected,setSelected]=useState("");
  const [detail,setDetail]=useState<Visit>();
  const roster=data.members.filter((member)=>member.role==="Field Executive");
  const visits=data.visits.filter((visit)=>visit.executive===executive && (day==="all"||dayKey(visit.date)===demoToday)).toSorted((a,b)=>a.date.localeCompare(b.date));
  const active=executive===fieldExecutive?data.shift.active:executive==="dinesh";
  const site=visits.find((visit)=>visit.id===selected);
  const km=visits.reduce((sum,visit)=>sum+visit.distance,0);

  return <>
    <Heading title="Field tracking" description="Review sample routes and site visits. Location sharing is represented only during a checked-in shift.">
      <NativeSelect value={day} onChange={(event)=>{setDay(event.target.value);setSelected("");}} aria-label="Visit dates"><option value="today">Sample day · 5 Dec</option><option value="all">All sample visits</option></NativeSelect>
    </Heading>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(240px,1fr)_minmax(0,2.6fr)]">
      <Panel title="Field executives">
        <div className="grid gap-2">{roster.map((member)=>{
          const isActive=member.id===fieldExecutive?data.shift.active:member.id==="dinesh";
          const today=data.visits.filter((visit)=>visit.executive===member.id && dayKey(visit.date)===demoToday);
          return <button key={member.id} type="button" aria-pressed={member.id===executive} onClick={()=>{setExecutive(member.id);setSelected("");}}
            className="grid gap-2 rounded-lg border p-3 text-left hover:bg-secondary aria-pressed:border-ring aria-pressed:bg-secondary">
            <span className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{member.name}</span><Status tone={isActive?"green":"neutral"}>{isActive?"On field":"Checked out"}</Status></span>
            <span className="text-xs text-muted-foreground">{today.reduce((sum,visit)=>sum+visit.distance,0).toFixed(1)} km · {today.length} sites</span>
          </button>;
        })}</div>
      </Panel>
      <Panel title={`${person(data.members,executive)} · Route`} actions={<Status tone={active?"green":"neutral"}>{active?"Sample shift active":"Shift ended"}</Status>}>
        {visits.length?<SiteMap sites={visits} selected={selected} onSelect={(visit)=>setSelected(visit.id)} />:<Empty>No visits in this range.</Empty>}
        {site&&<div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"><div><p className="font-medium">{site.site}</p><p className="text-xs text-muted-foreground">{site.area} · {site.stage}</p></div><Button variant="outline" onClick={()=>setDetail(site)}><Camera /> Site details</Button></div>}
      </Panel>
    </div>
    <DataTable title={`Visits · ${km.toFixed(1)} km`} rows={visits} columns={[
      {id:"time",title:"Time",cell:(visit)=>time(visit.date),value:(visit)=>visit.date},
      {id:"site",title:"Site",cell:(visit)=><button type="button" className="inline-flex items-center gap-2 font-medium underline-offset-3 hover:underline" onClick={()=>setSelected(visit.id)}><MapPin className="size-4" />{visit.site}</button>},
      {id:"area",title:"Area",cell:(visit)=>visit.area},{id:"distance",title:"Distance",cell:(visit)=>`${visit.distance.toFixed(1)} km`},
      {id:"duration",title:"Time on site",cell:(visit)=>`${visit.duration} min`},{id:"lead",title:"Lead",cell:(visit)=>visit.leadId??"—"},
      {id:"photo",title:"Details",cell:(visit)=><Button size="sm" variant="outline" onClick={()=>setDetail(visit)}>Open visit</Button>},
    ]} />
    {detail&&<FormDialog title={detail.site} description={`${detail.area} · ${detail.stage} · ${time(detail.date)}`} onClose={()=>setDetail(undefined)}>
      {detail.photo?<div role="img" aria-label="Site photo" className="h-48 rounded-lg border bg-contain bg-center bg-no-repeat" style={{backgroundImage:`url("${detail.photo}")`}} />:<div className="grid h-28 place-items-center rounded-lg border bg-secondary text-muted-foreground"><Camera aria-label="No photo attached" /></div>}
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="text-muted-foreground">Builder</dt><dd>{detail.builder}</dd>
        <dt className="text-muted-foreground">Coordinates</dt><dd>{detail.point[0].toFixed(4)}° N, {detail.point[1].toFixed(4)}° E</dd>
        <dt className="text-muted-foreground">Notes</dt><dd>{detail.notes || "—"}</dd>
      </dl>
    </FormDialog>}
  </>;
}
