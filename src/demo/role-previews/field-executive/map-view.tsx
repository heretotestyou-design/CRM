"use client";

import { Camera, MapPin, Navigation, Phone, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { demoToday, fieldExecutive, shortDate, siteStart, time, type Visit } from "../data";
import { SiteMap } from "../map";
import { usePreview } from "../store";
import { Empty, Heading, LinkButton, Panel, Status } from "@/components/workspace/presentation";
import { FilterTabs } from "@/components/workspace/data-table";
import { FormDialog } from "@/components/workspace/forms";
import { VisitDetails } from "./activity";

const filters=["All sites","Revisit due","My leads"] as const;
type Filter=typeof filters[number];

export function FieldMap() {
  const data=usePreview();
  const params=useSearchParams();
  const [filter,setFilter]=useState<Filter>("All sites");
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState(params.get("site")??"V-103");
  const [detail,setDetail]=useState<Visit>();
  const [contact,setContact]=useState<Visit>();
  const groups={
    "All sites":data.visits,
    "Revisit due":data.visits.filter((visit)=>visit.revisit&&visit.revisit<=demoToday),
    "My leads":data.visits.filter((visit)=>visit.executive===fieldExecutive&&visit.leadId),
  };
  const sites=groups[filter].filter((site)=>[site.site,site.area,site.builder].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  const current=sites.find((site)=>site.id===selected)??sites[0];
  const lead=data.leads.find((item)=>item.id===current?.leadId);
  return <>
    <Heading title="Site map" description="Explore construction sites and planned revisits across Erode.">
      <LinkButton href="/test/field-executive/new-lead" primary>New site lead</LinkButton>
    </Heading>
    <label className="relative">
      <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input aria-label="Search area" type="search" className="h-10 pl-9" placeholder="Search area or site" value={search} onChange={(event)=>{setSearch(event.target.value);setSelected("");}} />
    </label>
    <FilterTabs label="Map filters" selected={filter} onChange={(value)=>{setFilter(value);setSelected("");}} options={filters.map((id)=>({id,label:`${id} ${groups[id].length}`}))} />
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(285px,1fr)]">
      {sites.length?<SiteMap sites={sites} selected={selected} onSelect={(visit)=>setSelected(visit.id)} route={filter!=="All sites"} />:<div className="rounded-xl border"><Empty>No sites match your search.</Empty></div>}
      {current&&<Panel title={current.site} description={`${current.builder} · ${current.stage}`} actions={<Status tone={current.revisit&&current.revisit<=demoToday?"amber":"blue"}>{current.revisit&&current.revisit<=demoToday?"Revisit due":"Sample site"}</Status>}>
        <div className="grid gap-3">
          <p className="flex gap-2 text-sm text-muted-foreground"><MapPin className="size-4" />{current.area} · {current.point[0].toFixed(4)}° N, {current.point[1].toFixed(4)}° E</p>
          <p className="text-sm text-muted-foreground">Last visit {shortDate(current.date)} at {time(current.date)}</p>
          {current.revisit&&<Status tone="amber">Revisit {shortDate(current.revisit)}</Status>}
          <div className="flex flex-wrap gap-2">
            <Button asChild><a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${encodeURIComponent(siteStart.join(",")+";"+current.point.join(","))}`}><Navigation /> Navigate</a></Button>
            <Button variant="outline" onClick={()=>setContact(current)}><Phone /> Site contact</Button>
            <Button variant="outline" onClick={()=>setDetail(current)}><Camera /> Visit details</Button>
            <LinkButton href={`/test/field-executive/new-lead?site=${current.id}`}><Camera /> New photo</LinkButton>
          </div>
        </div>
      </Panel>}
    </div>
    <Panel title="Sites in view">
      {sites.length?<div className="grid gap-2 sm:grid-cols-2">{sites.map((visit)=><button type="button" key={visit.id} aria-pressed={visit.id===current?.id} onClick={()=>setSelected(visit.id)}
        className="flex items-center gap-3 rounded-lg border p-3 text-left hover:bg-secondary aria-pressed:border-ring aria-pressed:bg-secondary">
        <MapPin aria-hidden="true" className="size-4 shrink-0" /><span><span className="block font-medium">{visit.site}</span><span className="text-xs text-muted-foreground">{visit.area} · {visit.stage}</span></span>
      </button>)}</div>:<Empty>No sites in this view.</Empty>}
    </Panel>
    {detail&&<VisitDetails detail={detail} onClose={()=>setDetail(undefined)} />}
    {contact&&<FormDialog title="Site contact" description={`${contact.site} · ${contact.area}`} onClose={()=>setContact(undefined)}>
      <p className="font-medium">{contact.builder}</p>
      <p className="text-muted-foreground">{data.leads.find((item)=>item.id===contact.leadId)?.phone||lead?.phone||"No sample phone number for this site."}</p>
    </FormDialog>}
  </>;
}
