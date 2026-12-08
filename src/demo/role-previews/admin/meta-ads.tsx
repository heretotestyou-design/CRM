"use client";

import { NativeSelect } from "@/components/ui/native-select";
import { Link2, Play, RefreshCw } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { demoToday, now, previewId, sampleLead, suggestedOwner, teamForArea, teamName } from "../data";
import { updatePreview, usePreview } from "../store";
import { CheckField, Field, FormDialog, SubmitRow, formText } from "@/components/workspace/forms";
import { DataTable } from "@/components/workspace/data-table";
import { Heading, LinkButton, Notice, Panel, Status } from "@/components/workspace/presentation";

export function MetaAds() {
  const data=usePreview();
  const {meta}=data;
  const [notice,setNotice]=useState("");
  const [disconnect,setDisconnect]=useState(false);

  function testLead(retry?:string) {
    if(!meta.connected) return;
    const label=retry?"Retried sample lead":"Meta Ads test lead";
    updatePreview((current)=>{
      const retryEntry=current.meta.log.find((entry)=>entry.id===retry);
      const form=current.meta.forms.find((item)=>item.name===retryEntry?.form)??current.meta.forms.find((item)=>item.enabled);
      const area="Thindal";
      const teamId=form&&form.route!=="area"?form.route:current.meta.routeByArea?teamForArea(current.teams,area,current.meta.fallbackTeam):current.meta.fallbackTeam;
      const ownerId=current.autoAssign?suggestedOwner(current.leads,current.members,teamId,area):"";
      const lead=sampleLead({id:previewId("L"),name:label,phone:"",source:"Meta Ads",area,teamId,ownerId,created:now(),followUp:demoToday,notes:"Simulated submission from Meta Ads integration."});
      return {...current,leads:[lead,...current.leads],meta:{...current.meta,
        forms:current.meta.forms.map((item)=>item.id===form?.id?{...item,count:item.count+1}:item),
        log:[{id:previewId("sync"),time:now(),lead:label,form:form?.name??"Sample form",result:`Created · ${teamName(current.teams,teamId)}`},
          ...current.meta.log.map((entry)=>entry.id===retry?{...entry,failed:false,result:"Retried"}:entry)],
      }};
    });
    setNotice("Sample lead received. It is available in the matching team’s sales workspace.");
  }

  function saveRouting(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    updatePreview((current)=>({...current,meta:{...current.meta,fallbackTeam:formText(form,"fallback"),
      routeByArea:formText(form,"route")==="area",firstCallHours:Number(formText(form,"firstCall")),welcome:formText(form,"welcome")==="on",
    }}));
    setNotice("Sample lead routing saved.");
  }
  function saveMappings(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    updatePreview((current)=>({...current,meta:{...current.meta,mapping:Object.fromEntries(Object.keys(current.meta.mapping).map((field)=>[field,formText(form,field)]))}}));
    setNotice("Sample field mapping updated.");
  }

  return <>
    <Heading title="Meta Ads" description="Preview how Facebook and Instagram lead forms route into the CRM.">
      <LinkButton href="/test/sales-executive/lead-inbox">Open Lead inbox</LinkButton>
      <Button className="h-10" disabled={!meta.connected} onClick={()=>testLead()}><Play /> Send test lead</Button>
    </Heading>
    {notice&&<Notice>{notice}</Notice>}
    <div className="grid gap-4 xl:grid-cols-2">
      <Panel title="Connection" actions={<Status tone={meta.connected?"green":"amber"}>{meta.connected?"Connected":"Disconnected"}</Status>}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 text-sm">
          <dt className="text-muted-foreground">Facebook page</dt><dd>Ceramica Tiles Erode</dd>
          <dt className="text-muted-foreground">Ad account</dt><dd>act_xxxx4821</dd>
          <dt className="text-muted-foreground">Connected by</dt><dd>Rajendran S</dd>
          <dt className="text-muted-foreground">Mode</dt><dd>Sample connection</dd>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={()=>{updatePreview((current)=>({...current,meta:{...current.meta,connected:true}}));setNotice("Sample connection refreshed.");}}><Link2 /> Reconnect</Button>
          <Button variant="outline" onClick={()=>setDisconnect(true)} disabled={!meta.connected}>Disconnect</Button>
        </div>
      </Panel>
      <Panel title="Routing rule">
        <form className="grid gap-3 sm:grid-cols-2" key={JSON.stringify([meta.routeByArea,meta.fallbackTeam,meta.firstCallHours,meta.welcome])} onSubmit={saveRouting}>
          <Field label="Send new Meta leads to"><NativeSelect name="route" defaultValue={meta.routeByArea?"area":"fallback"}><option value="area">Team inbox for the area</option><option value="fallback">Fallback team</option></NativeSelect></Field>
          <Field label="If area is unknown"><NativeSelect name="fallback" defaultValue={meta.fallbackTeam}>{data.teams.map((team)=><option key={team.id} value={team.id}>{team.name}</option>)}</NativeSelect></Field>
          <Field label="First call target (hours)"><Input type="number" name="firstCall" min={1} max={48} required defaultValue={meta.firstCallHours} className="h-10" /></Field>
          <Field label="WhatsApp welcome"><NativeSelect name="welcome" defaultValue={meta.welcome?"on":"off"}><option value="on">On · Showroom welcome</option><option value="off">Off</option></NativeSelect></Field>
          <div className="sm:col-span-2"><Button type="submit">Save routing</Button></div>
        </form>
      </Panel>
    </div>
    <DataTable title="Lead forms" rows={meta.forms} columns={[
      {id:"form",title:"Form",cell:(row)=>row.name},{id:"campaign",title:"Campaign",cell:(row)=>row.campaign},
      {id:"leads",title:"Leads",cell:(row)=>row.count,value:(row)=>row.count},
      {id:"route",title:"Assign to",cell:(row)=><NativeSelect aria-label={`Routing for ${row.name}`} value={row.route} onChange={(event)=>{
        const route=event.target.value;updatePreview((current)=>({...current,meta:{...current.meta,forms:current.meta.forms.map((item)=>item.id===row.id?{...item,route}:item)}}));
      }}><option value="area">By area</option>{data.teams.map((team)=><option key={team.id} value={team.id}>{team.name}</option>)}</NativeSelect>},
      {id:"enabled",title:"Status",cell:(row)=><CheckField checked={row.enabled} onChange={(enabled)=>{updatePreview((current)=>({...current,meta:{...current.meta,forms:current.meta.forms.map((item)=>item.id===row.id?{...item,enabled}:item)}}));}}>{row.enabled?"On":"Paused"}</CheckField>},
    ]} />
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(300px,1fr)_minmax(0,1.5fr)]">
      <Panel title="Field mapping">
        <form className="grid gap-3" key={JSON.stringify(meta.mapping)} onSubmit={saveMappings}>
          {Object.entries(meta.mapping).map(([field,value])=><Field key={field} label={field}>
            <NativeSelect name={field} defaultValue={value}>{["Customer name","Mobile number","Area","Requirement","Notes","Ignore"].map((option)=><option key={option}>{option}</option>)}</NativeSelect>
          </Field>)}
          <div><Button type="submit">Save mapping</Button></div>
        </form>
      </Panel>
      <DataTable title="Sync log" rows={meta.log} columns={[
        {id:"time",title:"Time",cell:(row)=>row.time.slice(0,16).replace("T"," "),value:(row)=>row.time},{id:"lead",title:"Lead",cell:(row)=>row.lead},
        {id:"form",title:"Form",cell:(row)=>row.form},{id:"result",title:"Result",cell:(row)=><Status tone={row.failed?"red":"green"}>{row.result}</Status>},
        {id:"action",title:<span className="sr-only">Actions</span>,cell:(row)=>row.failed?<Button variant="outline" size="sm" disabled={!meta.connected} onClick={()=>testLead(row.id)}><RefreshCw /> Retry</Button>:null},
      ]} />
    </div>
    {disconnect&&<FormDialog title="Disconnect Meta Ads?" description="This pauses incoming sample submissions. Existing leads stay in the CRM preview." onClose={()=>setDisconnect(false)}>
      <form onSubmit={(event)=>{event.preventDefault();updatePreview((current)=>({...current,meta:{...current.meta,connected:false}}));setNotice("Sample Meta Ads connection disconnected.");setDisconnect(false);}}>
        <SubmitRow label="Disconnect" onClose={()=>setDisconnect(false)} />
      </form>
    </FormDialog>}
  </>;
}
