"use client";

import { Field, Textarea, WorkspaceDatePicker, formText } from "@/components/workspace/forms";
import { NativeSelect } from "@/components/ui/native-select";
import { TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { demoToday, now, phoneKey, previewId, sampleLead, sources, suggestedOwner, teamName, type Source } from "../data";
import { updatePreview, usePreview } from "../store";
import { FilterTabs } from "@/components/workspace/data-table";
import { Heading, LinkButton, Notice, Panel } from "@/components/workspace/presentation";

export function AddLead() {
  const data=usePreview();
  const router=useRouter();
  const [source,setSource]=useState<Source>("Walk-in");
  const [phone,setPhone]=useState("");
  const [area,setArea]=useState("");
  const [teamId,setTeamId]=useState("north");
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const staff=data.members.filter((member)=>member.teamId===teamId&&member.role==="Sales Person"&&member.status==="Active");
  const suggested=suggestedOwner(data.leads,data.members,teamId,area);
  const duplicate=data.leads.find((lead)=>lead.phone.length>0&&phoneKey(phone)===phoneKey(lead.phone));

  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement=event.currentTarget;
    const form=new FormData(formElement);
    const submitter=(event.nativeEvent as SubmitEvent).submitter;
    const repeat=submitter instanceof HTMLButtonElement&&submitter.value==="again";
    if(phoneKey(phone).length<7){setError("Enter a valid mobile number.");return;}
    if(duplicate&&duplicate.teamId!==teamId){
      setError("This mobile belongs to an existing lead in a different team. Choose that team to add an enquiry.");
      return;
    }
    const details=formText(form,"notes");
    const lead=sampleLead({
      id:previewId("L"),name:formText(form,"name"),phone,
      email:formText(form,"email"),source,area,teamId,ownerId:formText(form,"owner")||suggested,
      created:now(),followUp:formText(form,"followUp"),project:formText(form,"project"),
      requirement:formText(form,"requirement"),sqft:Number(formText(form,"sqft")),budget:formText(form,"budget"),notes:details,
    });
    updatePreview((current)=>({...current,leads:duplicate?current.leads.map((item)=>item.id===duplicate.id?{
      ...item,ownerId:lead.ownerId||item.ownerId,followUp:lead.followUp||item.followUp,merged:item.merged+1,
      notes:[item.notes,`New ${source.toLowerCase()} enquiry: ${lead.requirement || lead.project}`,details].filter(Boolean).join("\n"),
    }:item):[lead,...current.leads]}));
    setError("");
    if(repeat){
      setNotice(duplicate?`Enquiry added to ${duplicate.name}.`:`${lead.name} saved to ${teamName(data.teams,teamId)}.`);
      formElement.reset();setPhone("");setArea("");setSource("Walk-in");
    }else router.push("/test/sales-executive/lead-inbox");
  }
  return <>
    <Heading title="Add a lead" description="Capture a showroom or phone enquiry and set the first follow-up."><LinkButton href="/test/sales-executive/lead-inbox">Lead inbox</LinkButton></Heading>
    {notice&&<Notice>{notice}</Notice>}
    {error&&<p role="alert" className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">{error}</p>}
    <form className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(330px,1fr)]" onSubmit={submit}>
      <Panel title="Lead details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><p className="text-sm font-medium">Source</p><FilterTabs<Source> label="Lead source" selected={source} onChange={setSource} options={sources.map((id)=>({id,label:id}))} /></div>
          <Field label="Customer name"><Input name="name" required pattern=".*\S.*" className="h-10" /></Field>
          <Field label="Mobile number"><Input name="phone" type="tel" required value={phone} onChange={(event)=>setPhone(event.target.value)} className="h-10" /></Field>
          {duplicate&&<div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 sm:col-span-2">
            <TriangleAlert className="size-4 shrink-0 text-[light-dark(#92400e,#fcd34d)]" /><p className="text-sm">Already in CRM · {duplicate.name} ({duplicate.id}). Saving adds this enquiry to the existing lead.</p>
          </div>}
          <Field label="Email"><Input name="email" type="email" className="h-10" /></Field>
          <Field label="Area"><Input name="area" required pattern=".*\S.*" value={area} onChange={(event)=>setArea(event.target.value)} className="h-10" /></Field>
          <Field label="Project type"><NativeSelect name="project"><option>New house</option><option>Renovation</option><option>Commercial</option><option>Apartment</option></NativeSelect></Field>
          <Field label="Requirement"><Input name="requirement" placeholder="Full house flooring" className="h-10" /></Field>
          <Field label="Approx. area (sq.ft)"><Input type="number" min={0} name="sqft" className="h-10" /></Field>
          <Field label="Budget per sq.ft"><Input name="budget" placeholder="₹70–₹110" className="h-10" /></Field>
        </div>
      </Panel>
      <Panel title="Assign">
        <div className="grid gap-4">
          <Field label="Team"><NativeSelect name="team" value={teamId} onChange={(event)=>setTeamId(event.target.value)}>{data.teams.map((team)=><option key={team.id} value={team.id}>{team.name}</option>)}</NativeSelect></Field>
          <Field label="Sales person"><NativeSelect key={teamId} name="owner" defaultValue="">
            <option value="">{suggested?`Suggested · ${staff.find((member)=>member.id===suggested)?.name}`:"Unassigned"}</option>
            {staff.map((member)=><option key={member.id} value={member.id}>{member.name}</option>)}
          </NativeSelect></Field>
          <Field label="First follow-up"><WorkspaceDatePicker name="followUp" defaultValue={demoToday} today={demoToday} /></Field>
          <Field label="Notes"><Textarea name="notes" placeholder="Add preferences and next steps" /></Field>
          <Button className="h-10" type="submit">Save lead</Button>
          <Button className="h-10" type="submit" value="again" variant="outline">Save and add another</Button>
        </div>
      </Panel>
    </form>
  </>;
}
