"use client";

import { Field, Textarea, formText } from "@/components/workspace/forms";
import { NativeSelect } from "@/components/ui/native-select";
import { Camera, LocateFixed, Radio, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { constructionStages, demoToday, fieldExecutive, now, previewId, sampleLead, siteStart, suggestedOwner, teamForArea, type Lead, type Visit } from "../data";
import { updatePreview, usePreview } from "../store";
import { FilterTabs } from "@/components/workspace/data-table";
import { Heading, LinkButton, Notice, Panel, Status } from "@/components/workspace/presentation";

function subscribeOnline(listener:()=>void) {
  window.addEventListener("online",listener);
  window.addEventListener("offline",listener);
  return ()=>{window.removeEventListener("online",listener);window.removeEventListener("offline",listener);};
}

function flushPending() {
  updatePreview((current)=>{
    if(!navigator.onLine||!current.pendingFieldLeads.length)return current;
    const result=[...current.leads];
    for(const lead of current.pendingFieldLeads){
      const ownerId=current.autoAssign?suggestedOwner(result,current.members,lead.teamId,lead.area):"";
      result.unshift({...lead,ownerId});
    }
    return {...current,leads:result,pendingFieldLeads:[]};
  });
}

export function SyncFieldLeads() {
  useEffect(()=>{
    flushPending();
    window.addEventListener("online",flushPending);
    return ()=>window.removeEventListener("online",flushPending);
  },[]);
  return null;
}

async function readPhoto(file:File) {
  if(!file.type.startsWith("image/"))throw new Error("Choose an image.");
  const image=await createImageBitmap(file);
  try {
    const scale=Math.min(1,900/Math.max(image.width,image.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(image.width*scale));
    canvas.height=Math.max(1,Math.round(image.height*scale));
    const context=canvas.getContext("2d");
    if(!context)throw new Error("Photo preview isn’t available on this device.");
    context.drawImage(image,0,0,canvas.width,canvas.height);
    return canvas.toDataURL("image/jpeg",0.74);
  } finally {
    image.close();
  }
}

export function NewFieldLead() {
  const data=usePreview();
  const params=useSearchParams();
  const selected=data.visits.find((visit)=>visit.id===params.get("site"));
  const online=useSyncExternalStore(subscribeOnline,()=>navigator.onLine,()=>true);
  const [photo,setPhoto]=useState("");
  const [processing,setProcessing]=useState(false);
  const [stage,setStage]=useState<(typeof constructionStages)[number]>(()=>
    constructionStages.find((value)=>value===selected?.stage)??"Plastering");
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const picker=useRef<HTMLInputElement>(null);

  async function attach(file:File|undefined) {
    if(!file)return;
    setProcessing(true);setError("");
    try{setPhoto(await readPhoto(file));}
    catch{setError("This photo could not be opened. Try capturing or selecting a JPEG or PNG.");}
    finally{setProcessing(false);}
  }

  function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(processing)return;
    const form=new FormData(event.currentTarget);
    const area=formText(form,"area");
    const created=now();
    const id=previewId("L");
    const point=selected?.point??siteStart;
    const ready=navigator.onLine;
    const name=formText(form,"name");
    const visit:Visit={
      id:previewId("V"),site:formText(form,"site"),area,builder:formText(form,"builder")||name,stage,
      point,distance:0,duration:0,date:created,executive:fieldExecutive,leadId:id,notes:formText(form,"notes"),photo:photo||undefined,
    };
    updatePreview((current)=>{
      const teamId=teamForArea(current.teams,area,"north");
      const ownerId=ready&&current.autoAssign?suggestedOwner(current.leads,current.members,teamId,area):"";
      const lead:Lead=sampleLead({
        id,name,phone:formText(form,"phone"),source:"Site visit",stage:"New",area,teamId,ownerId,created,
        project:formText(form,"project"),requirement:stage,sqft:Number(formText(form,"sqft")),notes:visit.notes,followUp:demoToday,
      });
      return {...current,visits:[visit,...current.visits],leads:ready?[lead,...current.leads]:current.leads,
        pendingFieldLeads:ready?current.pendingFieldLeads:[...current.pendingFieldLeads,lead]};
    });
    setNotice(ready?`${name} saved. The lead is available in the sales workspace for this area.`:`${name} saved on this device. Open a field workspace when back online to sync the lead.`);
    setError("");setPhoto("");event.currentTarget.reset();
  }

  return <>
    <Heading title="New site lead" description="Capture a construction enquiry and route it to the sales team for that area.">
      <Status tone={online?"blue":"amber"}>{online?"Offline ready":"Offline"}</Status>
    </Heading>
    {notice&&<Notice>{notice}</Notice>}
    {data.pendingFieldLeads.length>0&&<p className="flex items-center gap-2 rounded-lg border bg-secondary p-3 text-sm"><Radio className="size-4" />{data.pendingFieldLeads.length} {data.pendingFieldLeads.length===1?"lead":"leads"} waiting to sync.</p>}
    <form onSubmit={save} className="grid gap-4 lg:grid-cols-[minmax(250px,0.85fr)_minmax(0,1.2fr)]">
      <div className="grid content-start gap-4">
        <Panel title="Site photo" description="Capture or attach a photo for the sample visit.">
          <input ref={picker} type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Site photo file" onChange={(event)=>{void attach(event.target.files?.[0]);}} />
          {photo?<div role="img" aria-label="Attached site photo" className="mb-3 h-40 rounded-lg border bg-contain bg-center bg-no-repeat" style={{backgroundImage:`url("${photo}")`}} />:
            <div className="mb-3 grid h-28 place-content-center justify-items-center gap-1.5 rounded-lg border border-dashed bg-secondary/50 text-muted-foreground"><Camera className="size-6" /><span className="text-xs">No photo attached</span></div>}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={processing} type="button" onClick={()=>picker.current?.click()}><Camera /> {processing?"Preparing photo…":photo?"Retake photo":"Take photo"}</Button>
            {photo&&<Button type="button" variant="ghost" onClick={()=>{setPhoto("");if(picker.current)picker.current.value="";}}><X /> Remove</Button>}
          </div>
          {error&&<p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
        </Panel>
        <Panel title="Location" description="Sample GPS coordinates">
          <p className="flex gap-2 text-sm"><LocateFixed className="size-4 text-[light-dark(#1d4ed8,#93c5fd)]" />{(selected?.point??siteStart)[0].toFixed(4)}° N, {(selected?.point??siteStart)[1].toFixed(4)}° E</p>
        </Panel>
      </div>
      <Panel title="Site and customer">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Site name"><Input name="site" required pattern=".*\S.*" defaultValue={selected?.site} className="h-10" /></Field>
          <Field label="Area"><Input name="area" required pattern=".*\S.*" defaultValue={selected?.area??"Thindal"} className="h-10" /></Field>
          <Field label="Owner or customer name"><Input name="name" required pattern=".*\S.*" className="h-10" /></Field>
          <Field label="Mobile number"><Input type="tel" name="phone" required pattern="\+?[0-9 ]{7,23}" minLength={7} maxLength={24} className="h-10" /></Field>
          <Field label="Builder or contractor" className="sm:col-span-2"><Input name="builder" defaultValue={selected?.builder} className="h-10" /></Field>
          <div className="space-y-2 sm:col-span-2"><p className="text-sm font-medium">Construction stage</p>
            <FilterTabs label="Construction stage" selected={stage} onChange={setStage} options={constructionStages.map((id)=>({id,label:id}))} />
          </div>
          <Field label="Project type"><NativeSelect name="project"><option>New house</option><option>Apartment</option><option>Renovation</option><option>Commercial</option></NativeSelect></Field>
          <Field label="Approx. area (sq.ft)"><Input name="sqft" type="number" min={0} className="h-10" /></Field>
          <Field className="sm:col-span-2" label="Notes"><Textarea name="notes" placeholder="Add site details and a next step" /></Field>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="submit" className="h-10" disabled={processing}>Save site lead</Button>
            <LinkButton href="/test/field-executive">Back to Today</LinkButton>
          </div>
        </div>
      </Panel>
    </form>
  </>;
}
