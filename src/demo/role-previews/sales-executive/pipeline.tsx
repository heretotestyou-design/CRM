"use client";

import { Field, FormDialog, SubmitRow, Textarea, WorkspaceDatePicker, formText } from "@/components/workspace/forms";
import { NativeSelect } from "@/components/ui/native-select";
import { GripVertical, LayoutGrid, List } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { activeLead, demoToday, isOverdue, leadValue, money, person, shortDate, sources, stages, type Lead, type Stage } from "../data";
import { updatePreview, usePreview } from "../store";
import { DataTable } from "@/components/workspace/data-table";
import { Empty, Heading, Notice, Status } from "@/components/workspace/presentation";
import { stageTone } from "@/demo/role-previews/status";

export function Pipeline() {
  const data=usePreview();
  const params=useSearchParams();
  const initial=params.get("owner")??"";
  const [owner,setOwner]=useState(initial);
  const [source,setSource]=useState("");
  const [view,setView]=useState<"board"|"list">("board");
  const [edit,setEdit]=useState<{lead:Lead; stage:Stage}>();
  const [dragging,setDragging]=useState("");
  const [notice,setNotice]=useState("");
  const staff=data.members.filter((member)=>member.teamId==="north"&&member.role==="Sales Person");
  const records=data.leads.filter((lead)=>lead.teamId==="north"&&(!owner||lead.ownerId===owner)&&(!source||lead.source===source));
  const open=records.filter(activeLead);

  function save(id:string,patch:Partial<Lead>) {
    updatePreview((current)=>({...current,leads:current.leads.map((lead)=>lead.id===id?{...lead,...patch}:lead)}));
    setNotice(patch.stage?`Lead updated · ${patch.stage}.`:"Lead updated.");
    setEdit(undefined);
  }
  function drop(stage:Stage) {
    const lead=records.find((item)=>item.id===dragging);
    setDragging("");
    if(!lead||lead.stage===stage)return;
    if(stage==="Lost"){setEdit({lead,stage});return;}
    save(lead.id,{stage,loss:""});
  }
  return <>
    <Heading title={owner?`${person(data.members,owner)} · Pipeline`:"Team North pipeline"} description={`${open.length} open leads worth ${money(open.reduce((sum,lead)=>sum+leadValue(lead),0))}. Drag a card or open a lead to change its stage.`}>
      <NativeSelect aria-label="Sales person" value={owner} onChange={(event)=>setOwner(event.target.value)}><option value="">All sales persons</option>{staff.map((member)=><option key={member.id} value={member.id}>{member.name}</option>)}</NativeSelect>
      <NativeSelect aria-label="Lead source" value={source} onChange={(event)=>setSource(event.target.value)}><option value="">All sources</option>{sources.map((item)=><option key={item}>{item}</option>)}</NativeSelect>
      <div className="flex gap-1 rounded-lg border p-1">
        <Button variant={view==="board"?"secondary":"ghost"} aria-pressed={view==="board"} onClick={()=>setView("board")}><LayoutGrid /> Board</Button>
        <Button variant={view==="list"?"secondary":"ghost"} aria-pressed={view==="list"} onClick={()=>setView("list")}><List /> List</Button>
      </div>
    </Heading>
    {notice&&<Notice>{notice}</Notice>}
    {view==="board"?<div className="min-w-0 overflow-x-auto pb-3" tabIndex={0} aria-label="Pipeline stages" role="region">
      <div className="grid min-w-[1140px] grid-cols-7 gap-2">
        {stages.map((stage)=>{
          const leads=records.filter((lead)=>lead.stage===stage);
          return <section key={stage} aria-label={stage} onDragOver={(event)=>{if(dragging)event.preventDefault();}} onDrop={(event)=>{event.preventDefault();drop(stage);}}
            className="min-h-84 rounded-xl border bg-secondary/50 p-2">
            <div className="mb-2 grid gap-1.5"><Status tone={stageTone(stage)}>{stage}</Status><p className="text-xs tabular-nums text-muted-foreground">{leads.length} · {money(leads.reduce((sum,lead)=>sum+leadValue(lead),0))}</p></div>
            <div className="grid gap-2">{leads.map((lead)=><button type="button" key={lead.id} draggable onDragStart={(event)=>{setDragging(lead.id);event.dataTransfer.setData("text/plain",lead.id);event.dataTransfer.effectAllowed="move";}} onDragEnd={()=>setDragging("")} onClick={()=>setEdit({lead,stage:lead.stage})}
              className="grid min-w-0 gap-2 rounded-lg border bg-card p-2.5 text-left hover:border-ring focus-visible:outline-ring">
              <span className="flex items-start justify-between gap-1 text-sm font-semibold">{lead.name}<GripVertical aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" /></span>
              <span className="text-xs text-muted-foreground">{lead.area} · {lead.source}</span>
              <span className="text-xs text-muted-foreground">{person(data.members,lead.ownerId)}</span>
              <span className="text-sm font-medium tabular-nums">{money(leadValue(lead))}</span>
              {activeLead(lead)&&lead.followUp&&<Status tone={isOverdue(lead)?"red":"cyan"}>{isOverdue(lead)?"Overdue":shortDate(lead.followUp)}</Status>}
            </button>)}</div>
            {!leads.length&&<Empty>No leads</Empty>}
          </section>;
        })}
      </div>
    </div>:<DataTable title="Pipeline leads" rows={records} search={(lead)=>[lead.name,lead.area,lead.source].join(" ")} columns={[
      {id:"lead",title:"Lead",cell:(lead)=><button type="button" className="font-medium hover:underline" onClick={()=>setEdit({lead,stage:lead.stage})}>{lead.name}</button>,value:(lead)=>lead.name},
      {id:"owner",title:"Sales person",cell:(lead)=>person(data.members,lead.ownerId)},{id:"area",title:"Area",cell:(lead)=>lead.area},
      {id:"stage",title:"Stage",cell:(lead)=><Status tone={stageTone(lead.stage)}>{lead.stage}</Status>,value:(lead)=>stages.indexOf(lead.stage)},
      {id:"value",title:"Value",cell:(lead)=>money(leadValue(lead)),value:leadValue},
      {id:"due",title:"Follow-up",cell:(lead)=>lead.followUp?shortDate(lead.followUp):"—",value:(lead)=>lead.followUp},
    ]} />}
    {edit&&<LeadDetails key={edit.lead.id} lead={edit.lead} initial={edit.stage} onClose={()=>setEdit(undefined)} onSave={(patch)=>save(edit.lead.id,patch)} />}
  </>;
}

function LeadDetails({lead,initial,onClose,onSave}:{lead:Lead;initial:Stage;onClose:()=>void;onSave:(patch:Partial<Lead>)=>void}) {
  const [stage,setStage]=useState(initial);
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();const form=new FormData(event.currentTarget);
    onSave({stage,followUp:formText(form,"followUp"),notes:formText(form,"notes"),loss:stage==="Lost"?formText(form,"loss"):""});
  }
  return <FormDialog title={lead.name} description={`${lead.id} · ${lead.area} · ${lead.source}`} onClose={onClose}>
    <form className="grid gap-4" onSubmit={submit}>
      <Field label="Stage"><NativeSelect value={stage} onChange={(event)=>setStage(event.target.value as Stage)}>{stages.map((item)=><option key={item}>{item}</option>)}</NativeSelect></Field>
      <Field label="Next follow-up"><WorkspaceDatePicker name="followUp" defaultValue={lead.followUp} today={demoToday} /></Field>
      {stage==="Lost"&&<Field label="Reason lost"><Input name="loss" required pattern=".*\S.*" defaultValue={lead.loss} className="h-10" /></Field>}
      <Field label="Notes"><Textarea name="notes" defaultValue={lead.notes} /></Field>
      <SubmitRow label="Save changes" onClose={onClose} />
    </form>
  </FormDialog>;
}
