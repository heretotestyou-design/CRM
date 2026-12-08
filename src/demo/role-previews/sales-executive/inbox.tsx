"use client";

import { NativeSelect } from "@/components/ui/native-select";
import { Plus, UserCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Breakdown } from "../chart";
import { activeLead, person, shortDate, suggestedOwner, time, type Lead } from "../data";
import { updatePreview, usePreview } from "../store";
import { CheckField, Field, FormDialog, SubmitRow, formText } from "@/components/workspace/forms";
import { DataTable, FilterTabs } from "@/components/workspace/data-table";
import { Heading, LinkButton, Notice, Panel, Status } from "@/components/workspace/presentation";
import { stageTone } from "@/demo/role-previews/status";

const filterNames = ["Unassigned","Meta Ads","All leads","Duplicates merged"] as const;
type Filter = typeof filterNames[number];

export function LeadInbox() {
  const data=usePreview();
  const [filter,setFilter]=useState<Filter>("Unassigned");
  const [selected,setSelected]=useState<string[]>([]);
  const [review,setReview]=useState<string[]>([]);
  const [notice,setNotice]=useState("");
  const team=data.leads.filter((lead)=>lead.teamId==="north");
  const unassigned=team.filter((lead)=>!lead.ownerId&&activeLead(lead));
  const staff=data.members.filter((member)=>member.teamId==="north"&&member.role==="Sales Person"&&member.status==="Active");
  const groups={Unassigned:unassigned,"Meta Ads":team.filter((lead)=>lead.source==="Meta Ads"),"All leads":team,"Duplicates merged":team.filter((lead)=>lead.merged>0)};
  const chosen=selected.filter((id)=>unassigned.some((lead)=>lead.id===id));
  const reviewLeads=team.filter((lead)=>review.includes(lead.id));
  const suggested=(lead:Lead)=>suggestedOwner(data.leads,data.members,lead.teamId,lead.area);

  function assign(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const owner=formText(form,"owner");
    const assignments=new Map(reviewLeads.map((lead)=>[lead.id,owner||suggested(lead)]));
    updatePreview((current)=>({...current,leads:current.leads.map((lead)=>assignments.get(lead.id)?{...lead,ownerId:assignments.get(lead.id)!}:lead)}));
    setNotice(`${assignments.size} ${assignments.size===1?"lead":"leads"} assigned in Team North.`);
    setSelected((current)=>current.filter((id)=>!review.includes(id)));
    setReview([]);
  }

  return <>
    <Heading title="Lead inbox" description="Assign new leads from every source to sales persons in Team North.">
      <LinkButton href="/test/sales-executive/add-lead" primary><Plus /> Add lead</LinkButton>
    </Heading>
    {notice&&<Notice>{notice}</Notice>}
    <FilterTabs label="Lead inbox filters" selected={filter} onChange={(value)=>{setFilter(value);setSelected([]);}} options={filterNames.map((id)=>({id,label:`${id} ${groups[id].length}`}))} />
    {chosen.length>0&&<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
      <p className="text-sm font-medium">{chosen.length} selected</p>
      <div className="flex gap-2"><Button variant="outline" onClick={()=>setSelected([])}>Clear selection</Button><Button onClick={()=>setReview(chosen)}><UserCheck /> Assign {chosen.length} {chosen.length===1?"lead":"leads"}</Button></div>
    </div>}
    <DataTable key={filter} title="Incoming leads" rows={groups[filter]} search={(lead)=>[lead.name,lead.phone,lead.source,lead.area,lead.id].join(" ")}
      empty={filter==="Unassigned"?"You’re caught up. No leads are waiting to be assigned.":undefined} columns={[
      {id:"select",title:<span className="sr-only">Select leads</span>,cell:(lead)=>!lead.ownerId&&activeLead(lead)?<CheckField checked={chosen.includes(lead.id)} onChange={(checked)=>setSelected((current)=>checked?[...current,lead.id]:current.filter((id)=>id!==lead.id))}><span className="sr-only">Select {lead.name}</span></CheckField>:null},
      {id:"lead",title:"Lead",cell:(lead)=><div><p className="font-medium">{lead.name}</p><p className="text-xs text-muted-foreground">{lead.phone||lead.id}</p></div>,value:(lead)=>lead.name},
      {id:"source",title:"Source",cell:(lead)=>lead.source,value:(lead)=>lead.source},{id:"area",title:"Area",cell:(lead)=>lead.area},
      {id:"received",title:"Received",cell:(lead)=>`${shortDate(lead.created)} · ${time(lead.created)}`,value:(lead)=>Date.parse(lead.created)},
      {id:"stage",title:"Stage",cell:(lead)=><Status tone={stageTone(lead.stage)}>{lead.stage}</Status>},
      {id:"suggested",title:"Suggested",cell:(lead)=>lead.ownerId?"—":person(data.members,suggested(lead))},
      {id:"assign",title:"Assigned to",cell:(lead)=><Button size="sm" variant="outline" disabled={!staff.length||!activeLead(lead)} onClick={()=>setReview([lead.id])}>{lead.ownerId?person(data.members,lead.ownerId):"Assign"}<span className="sr-only"> {lead.name}</span></Button>},
    ]} />
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Breakdown title="Team workload" label="Open leads" rows={staff.map((member)=>({name:member.name,value:team.filter((lead)=>lead.ownerId===member.id&&activeLead(lead)).length}))} />
      <Panel title="Auto-assign" actions={<Status tone={data.autoAssign?"green":"neutral"}>{data.autoAssign?"On":"Off"}</Status>} description="Automatically assign new sample leads by area, then by fewest open leads.">
        <CheckField checked={data.autoAssign} onChange={(enabled)=>{updatePreview((current)=>({...current,autoAssign:enabled}));setNotice(enabled?"Auto-assign enabled for new leads.":"Auto-assign turned off.");}}>Auto-assign new leads</CheckField>
      </Panel>
    </div>
    {!!reviewLeads.length&&<FormDialog title={reviewLeads.length===1?`Assign ${reviewLeads[0].name}`:`Assign ${reviewLeads.length} leads`} description="Choose a sales person or use the suggested assignment." onClose={()=>setReview([])}>
      <form className="grid gap-4" onSubmit={assign}>
        <Field label="Assign to"><NativeSelect name="owner"><option value="">Suggested sales person</option>{staff.map((member)=><option key={member.id} value={member.id}>{member.name}</option>)}</NativeSelect></Field>
        <ul className="grid gap-2">{reviewLeads.map((lead)=><li key={lead.id} className="flex flex-wrap justify-between gap-2 rounded-lg border p-3"><span className="font-medium">{lead.name}</span><span className="text-muted-foreground">Suggested · {person(data.members,suggested(lead))}</span></li>)}</ul>
        <SubmitRow label={reviewLeads.length===1?"Assign lead":"Assign leads"} onClose={()=>setReview([])} disabled={!staff.length} />
      </form>
    </FormDialog>}
  </>;
}
