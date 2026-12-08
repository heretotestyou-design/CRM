"use client";

import { Field, FormDialog, Textarea, formText } from "@/components/workspace/forms";
import { NativeSelect } from "@/components/ui/native-select";
import { FileText, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { activeLead, money, now, person, previewId, quoteValue, shortDate, type Lead, type Quotation } from "../data";
import { updatePreview, usePreview } from "../store";
import { DataTable, FilterTabs } from "@/components/workspace/data-table";
import { Heading, Notice, Status } from "@/components/workspace/presentation";
import { stageTone } from "@/demo/role-previews/status";

const filters = ["All statuses","Needs approval","Draft","Sent","Accepted","Expired","Approved","Rejected"] as const;
type Filter=typeof filters[number];

export function Quotations() {
  const data=usePreview();
  const params=useSearchParams();
  const router=useRouter();
  const [filter,setFilter]=useState<Filter>("All statuses");
  const [owner,setOwner]=useState("");
  const [detail,setDetail]=useState<string>();
  const [newQuote,setNewQuote]=useState(false);
  const [notice,setNotice]=useState("");
  const leads=data.leads.filter((lead)=>lead.teamId==="north");
  const group=data.quotations.filter((quote)=>leads.some((lead)=>lead.id===quote.leadId));
  const selected=group.find((quote)=>quote.id===(detail??params.get("review")));
  const filtered=group.filter((quote)=>(filter==="All statuses"||quote.status===filter)&&(!owner||quote.ownerId===owner));

  function close() {
    setDetail(undefined);setNewQuote(false);
    if(params.has("review"))router.replace("/test/sales-executive/quotations",{scroll:false});
  }
  function update(quote:Quotation, patch:Partial<Quotation>, message:string) {
    updatePreview((current)=>({...current,quotations:current.quotations.map((item)=>item.id===quote.id?{...item,...patch}:item)}));
    setNotice(message);close();
  }

  return <>
    <Heading title="Quotations" description="Review discounts and track Team North’s quotations.">
      <NativeSelect aria-label="Sales person" value={owner} onChange={(event)=>setOwner(event.target.value)}>
        <option value="">All sales persons</option>{data.members.filter((member)=>member.teamId==="north"&&member.role==="Sales Person").map((member)=><option key={member.id} value={member.id}>{member.name}</option>)}
      </NativeSelect>
      <Button className="h-10" onClick={()=>setNewQuote(true)}><Plus /> New quotation</Button>
    </Heading>
    {notice&&<Notice>{notice}</Notice>}
    <FilterTabs label="Quotation statuses" selected={filter} onChange={setFilter} options={filters.map((id)=>({
      id,label:id==="All statuses"?"All statuses":`${id} ${group.filter((quote)=>quote.status===id).length}`,
    }))} />
    <DataTable key={filter} title="Team quotations" rows={filtered} search={(quote)=>[quote.id,leads.find((lead)=>lead.id===quote.leadId)?.name,person(data.members,quote.ownerId)].join(" ")} columns={[
      {id:"quote",title:"Quote",cell:(quote)=><span className="font-medium">{quote.id}</span>,value:(quote)=>quote.id},
      {id:"customer",title:"Customer",cell:(quote)=>leads.find((lead)=>lead.id===quote.leadId)?.name??"—"},
      {id:"by",title:"Sales person",cell:(quote)=>person(data.members,quote.ownerId)},{id:"date",title:"Date",cell:(quote)=>shortDate(quote.date),value:(quote)=>quote.date},
      {id:"amount",title:"Amount",cell:(quote)=>money(quoteValue(quote)),value:quoteValue},{id:"discount",title:"Discount",cell:(quote)=>`${quote.discount}%`,value:(quote)=>quote.discount},
      {id:"status",title:"Status",cell:(quote)=><Status tone={stageTone(quote.status)}>{quote.status}</Status>},
      {id:"actions",title:<span className="sr-only">Actions</span>,cell:(quote)=><Button size="sm" variant="outline" onClick={()=>setDetail(quote.id)}>
        {quote.status==="Needs approval"?"Review":quote.status==="Draft"?"Edit draft":"View"}<span className="sr-only"> {quote.id}</span></Button>},
    ]} />
    {(newQuote||selected?.status==="Draft")&&<QuoteEditor key={newQuote?"new":selected?.id} existing={newQuote?undefined:selected} leads={activeQuoteLeads(leads,newQuote?undefined:selected)} onClose={close} onSave={(quote,publish)=>{
      const limit=data.members.find((member)=>member.id===quote.ownerId)?.discount??5;
      const next={...quote,status:publish?(quote.discount>limit?"Needs approval":"Sent"):"Draft"} satisfies Quotation;
      updatePreview((current)=>({...current,quotations:current.quotations.some((item)=>item.id===quote.id)?current.quotations.map((item)=>item.id===quote.id?next:item):[next,...current.quotations]}));
      setNotice(`${next.id} · ${next.status==="Sent"?"Marked sent in the preview":next.status==="Needs approval"?"Submitted for approval":"Draft saved"}.`);close();
    }} />}
    {selected&&!newQuote&&selected.status!=="Draft"&&<ReviewQuote key={selected.id} quote={selected} customer={leads.find((lead)=>lead.id===selected.leadId)?.name??"Customer"}
      owner={person(data.members,selected.ownerId)} limit={data.members.find((member)=>member.id===selected.ownerId)?.discount??5} onClose={close}
      onSave={(patch,message)=>update(selected,patch,message)} />}
  </>;
}
function activeQuoteLeads(leads:Lead[], existing?:Quotation) {
  return leads.filter((lead)=>activeLead(lead)||lead.id===existing?.leadId);
}

function QuoteEditor({existing,leads,onClose,onSave}:{existing?:Quotation;leads:Lead[];onClose:()=>void;onSave:(quote:Quotation,publish:boolean)=>void}) {
  function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const lead=leads.find((item)=>item.id===formText(form,"lead"));
    if(!lead)return;
    const submitter=(event.nativeEvent as SubmitEvent).submitter;
    const publish=submitter instanceof HTMLButtonElement&&submitter.value==="publish";
    onSave({
      id:existing?.id??previewId("Q"),date:existing?.date??now(),leadId:lead.id,ownerId:lead.ownerId,
      description:formText(form,"description"),quantity:Number(formText(form,"quantity")),rate:Number(formText(form,"rate")),
      discount:Number(formText(form,"discount")),status:"Draft",note:formText(form,"note"),
    },publish);
  }
  return <FormDialog title={existing?"Edit quotation draft":"New quotation"} description="Create a sample quote for a lead. Discounts above the sales person’s limit require approval." onClose={onClose}>
    <form className="grid gap-4" onSubmit={save}>
      <Field label="Customer lead"><NativeSelect name="lead" required defaultValue={existing?.leadId??""}>
        <option value="" disabled>Choose a lead</option>{leads.map((lead)=><option key={lead.id} value={lead.id}>{lead.name} · {lead.id}</option>)}
      </NativeSelect></Field>
      <Field label="Product or description"><Input name="description" required pattern=".*\S.*" defaultValue={existing?.description} className="h-10" /></Field>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label="Quantity (sq.ft)"><Input name="quantity" type="number" min="0.01" step="0.01" required defaultValue={existing?.quantity} className="h-10" /></Field>
        <Field label="Rate (₹)"><Input name="rate" type="number" min="0.01" step="0.01" required defaultValue={existing?.rate} className="h-10" /></Field>
        <Field label="Discount (%)"><Input name="discount" type="number" min={0} max={100} step="0.01" required defaultValue={existing?.discount??0} className="h-10" /></Field>
      </div>
      <Field label="Note"><Textarea name="note" defaultValue={existing?.note} /></Field>
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="outline" value="draft" disabled={!leads.length}>Save draft</Button>
        <Button type="submit" value="publish" disabled={!leads.length}>Submit quotation</Button>
      </div>
    </form>
  </FormDialog>;
}

function ReviewQuote({quote,customer,owner,limit,onClose,onSave}:{quote:Quotation;customer:string;owner:string;limit:number;onClose:()=>void;onSave:(patch:Partial<Quotation>,message:string)=>void}) {
  const [reject,setReject]=useState(false);
  const [error,setError]=useState("");
  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const note=formText(new FormData(event.currentTarget),"note");
    if(reject&&!note){setError("Enter a reason for rejection.");return;}
    const status=reject?"Rejected":"Approved";
    onSave({status,note},`${quote.id} · ${status.toLowerCase()} in the preview.`);
  }
  return <FormDialog title={reject?`Reject ${quote.id}`:quote.status==="Needs approval"?`Review ${quote.id}`:quote.id} description={`${customer} · Prepared by ${owner}`} onClose={onClose}>
    <div className="grid gap-2 rounded-lg border bg-secondary/40 p-3">
      <p className="flex items-center gap-2 font-medium"><FileText className="size-4" />{quote.description}</p>
      <dl className="grid grid-cols-[1fr_auto] gap-2">
        <dt className="text-muted-foreground">Before discount</dt><dd>{money(quote.quantity*quote.rate)}</dd>
        <dt className="text-muted-foreground">Requested discount</dt><dd>{quote.discount}% · limit {limit}%</dd>
        <dt className="font-medium">Quoted amount</dt><dd className="font-semibold">{money(quoteValue(quote))}</dd>
      </dl>
    </div>
    {quote.status==="Needs approval"?<form className="grid gap-4" onSubmit={submit}>
      <Field label={reject?"Reason for rejection":"Note to sales person"}><Textarea name="note" required={reject} defaultValue={quote.note} /></Field>
      {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" type="button" onClick={onClose}>Close</Button>
        <Button variant="outline" type="button" onClick={()=>{setError("");setReject(!reject);}}>{reject?"Back to review":"Reject"}</Button>
        <Button type="submit" variant={reject?"destructive":"default"}>{reject?"Reject quotation":"Approve"}</Button>
      </div>
    </form>:<>
      {quote.note&&<p className="text-muted-foreground">{quote.note}</p>}
      <div className="flex flex-wrap justify-between gap-2"><Status tone={stageTone(quote.status)}>{quote.status}</Status>
        {(quote.status==="Approved"||quote.status==="Expired"||quote.status==="Sent")&&<Button onClick={()=>onSave({status:"Sent"},`${quote.id} marked sent in the sample workspace.`)}>{quote.status==="Sent"?"Re-send sample":"Mark sent"}</Button>}</div>
    </>}
  </FormDialog>;
}
