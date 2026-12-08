"use client";

import { NativeSelect } from "@/components/ui/native-select";
import { UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accessRoles, activeLead, permissions, phoneKey, previewId, teamName, type AccessRole, type Member } from "../data";
import { updatePreview, usePreview } from "../store";
import { CheckField, Field, FormDialog, SubmitRow, formText } from "@/components/workspace/forms";
import { DataTable, FilterTabs } from "@/components/workspace/data-table";
import { Heading, Notice, Status } from "@/components/workspace/presentation";
import { stageTone } from "@/demo/role-previews/status";

const presets: Record<AccessRole,string[]> = {
  Admin: [...permissions],
  "Sales Executive": ["Work own leads","Assign leads","Create quotations"],
  "Sales Person": ["Work own leads","Create quotations"],
  "Field Executive": ["Work own leads","Location tracking"],
};

export function Users() {
  const data = usePreview();
  const [filter,setFilter] = useState("All");
  const [edit,setEdit] = useState<Member | "invite">();
  const [notice,setNotice] = useState("");
  const rows = data.members.filter((member)=>filter==="All" || (filter==="Inactive" ? member.status===filter : member.role===filter));
  return <>
    <Heading title="Users and roles" description="Review workspace access and sample role permissions.">
      <Button className="h-10" onClick={()=>setEdit("invite")}><UserPlus /> Invite user</Button>
    </Heading>
    {notice&&<Notice>{notice}</Notice>}
    <FilterTabs label="Role filters" selected={filter} onChange={setFilter} options={["All",...accessRoles,"Inactive"].map((id)=>({
      id,label:`${id} ${data.members.filter((member)=>id==="All" || (id==="Inactive"?member.status===id:member.role===id)).length}`,
    }))} />
    <DataTable title="Workspace members" rows={rows} search={(member)=>[member.name,member.email,member.phone,member.role].join(" ")} columns={[
      {id:"name",title:"Name",cell:(member)=><span className="font-medium">{member.name}</span>,value:(member)=>member.name},
      {id:"phone",title:"Mobile",cell:(member)=>member.phone},{id:"email",title:"Email",cell:(member)=>member.email || "—"},
      {id:"role",title:"Role",cell:(member)=>member.role,value:(member)=>member.role},{id:"team",title:"Team",cell:(member)=>teamName(data.teams,member.teamId)},
      {id:"status",title:"Status",cell:(member)=><Status tone={stageTone(member.status)}>{member.status}</Status>},
      {id:"actions",title:<span className="sr-only">Actions</span>,cell:(member)=><div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={()=>setEdit(member)}>Edit<span className="sr-only"> {member.name}</span></Button>
        {member.status==="Invited"&&<Button size="sm" variant="ghost" onClick={()=>setNotice(`Demo invitation renewed for ${member.name}.`)}>Resend</Button>}
      </div>},
    ]} />
    {edit&&<MemberForm member={edit==="invite"?undefined:edit} onClose={()=>setEdit(undefined)} onSave={(message)=>{setNotice(message);setEdit(undefined);}} />}
  </>;
}

function MemberForm({ member, onClose, onSave }: { member?: Member; onClose:()=>void; onSave:(message:string)=>void }) {
  const data=usePreview();
  const [role,setRole]=useState<AccessRole>(member?.role ?? "Sales Person");
  const [allowed,setAllowed]=useState(member?.permissions ?? presets["Sales Person"]);
  const [error,setError]=useState("");
  function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const phone=formText(form,"phone"),email=formText(form,"email");
    if(data.members.some((other)=>other.id!==member?.id&&(phoneKey(other.phone)===phoneKey(phone)||(email&&email.toLowerCase()===other.email.toLowerCase())))){
      setError("A user with this mobile number or email already exists.");return;
    }
    const next:Member={
      id:member?.id??previewId("user"),name:formText(form,"name"),phone,email,role,
      teamId:formText(form,"team"),status:member?(formText(form,"status") as Member["status"]):"Invited",
      permissions:allowed,discount:Number(formText(form,"discount")),
    };
    updatePreview((current)=>{
      if(!member)return {...current,members:[...current.members,next]};
      const canKeepLeads=next.status==="Active"&&next.role==="Sales Person"&&next.teamId===member.teamId;
      const canManage=next.status==="Active"&&next.role==="Sales Executive";
      return {...current,
        members:current.members.map((item)=>item.id===member.id?next:item),
        leads:canKeepLeads?current.leads:current.leads.map((lead)=>lead.ownerId===member.id&&activeLead(lead)?{...lead,ownerId:""}:lead),
        teams:canManage?current.teams:current.teams.map((team)=>team.lead===member.id?{...team,lead:""}:team),
      };
    });
    onSave(member?`${next.name}’s preview access was updated.`:`Demo invitation created for ${next.name}.`);
  }
  return <FormDialog title={member?"Edit user":"Invite user"} description="Set the role, team and permissions for this sample workspace." onClose={onClose}>
    <form className="grid gap-4" onSubmit={save}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name"><Input name="name" required pattern=".*\S.*" defaultValue={member?.name} className="h-10" /></Field>
        <Field label="Mobile number"><Input name="phone" type="tel" pattern="\+?[0-9 ]{7,23}" required defaultValue={member?.phone} className="h-10" /></Field>
        <Field label="Email" className="sm:col-span-2"><Input name="email" type="email" defaultValue={member?.email} className="h-10" /></Field>
        <Field label="Role"><NativeSelect value={role} onChange={(event)=>{const next=event.target.value as AccessRole;setRole(next);setAllowed(presets[next]);}}>{accessRoles.map((item)=><option key={item}>{item}</option>)}</NativeSelect></Field>
        <Field label="Team"><NativeSelect name="team" defaultValue={member?.teamId??""}><option value="">Unassigned</option>{data.teams.map((team)=><option key={team.id} value={team.id}>{team.name}</option>)}</NativeSelect></Field>
      </div>
      <fieldset className="grid gap-2 sm:grid-cols-2"><legend className="mb-2 text-sm font-medium">Permissions</legend>
        {permissions.map((permission)=><CheckField key={permission} checked={allowed.includes(permission)} onChange={(checked)=>setAllowed((current)=>checked?[...current,permission]:current.filter((item)=>item!==permission))}>{permission}</CheckField>)}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Max discount (%)"><Input name="discount" type="number" min={0} max={100} defaultValue={member?.discount??5} required className="h-10" /></Field>
        {member&&<Field label="Status"><NativeSelect name="status" defaultValue={member.status}><option>Active</option><option>Invited</option><option>Inactive</option></NativeSelect></Field>}
      </div>
      {error&&<p role="alert" className="text-destructive">{error}</p>}
      <SubmitRow label={member?"Save changes":"Create demo invitation"} onClose={onClose} />
    </form>
  </FormDialog>;
}
