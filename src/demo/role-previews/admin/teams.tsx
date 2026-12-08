"use client";

import { NativeSelect } from "@/components/ui/native-select";
import { ArrowRightLeft, GripVertical, Plus, UsersRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { activeLead, person, previewId, sources, teamName, type Member, type Source } from "../data";
import { updatePreview, usePreview } from "../store";
import { Empty, Heading, Notice, Panel, Status } from "@/components/workspace/presentation";
import { Field, FormDialog, SubmitRow, formText } from "@/components/workspace/forms";

type Move = { memberId: string; destination: string; keep: boolean };
type Modal = { kind: "create" } | { kind: "move"; memberId: string; destination: string } | { kind: "shuffle" };

export function Teams() {
  const data = usePreview();
  const [modal, setModal] = useState<Modal>();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState("");
  const [plans, setPlans] = useState<Move[]>([]);
  const [shuffleStep, setShuffleStep] = useState(0);
  const sales = data.members.filter((member) => member.role === "Sales Person");
  const managers = data.members.filter((member) => member.role === "Sales Executive" && member.status === "Active");
  const moving = modal?.kind === "move" ? data.members.find((member) => member.id === modal.memberId) : undefined;
  const groups = [...data.teams, { id: "", name: "Not in a team", lead: "", areas: "", sources: [] }];
  const close = () => { setModal(undefined); setError(""); };

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = formText(form,"name");
    if (data.teams.some((team) => team.name.toLowerCase() === name.toLowerCase())) {
      setError("A team with this name already exists.");
      return;
    }
    const id = previewId("team");
    const members = form.getAll("members").map(String);
    updatePreview((current) => ({
      ...current,
      teams: [...current.teams, { id, name, lead: formText(form,"manager"), areas: formText(form,"areas"), sources: form.getAll("sources").map(String) as Source[] }],
      members: current.members.map((member) => members.includes(member.id) && !member.teamId ? { ...member, teamId:id } : member),
      leads: current.leads.map((lead) => members.includes(lead.ownerId) && activeLead(lead) ? { ...lead, teamId:id } : lead),
    }));
    setNotice(`${name} created.`); close();
  }

  function apply(moves: Move[]) {
    updatePreview((current) => {
      const byMember = new Map(moves.map((move) => [move.memberId, move]));
      return {
        ...current,
        members: current.members.map((member) => {
          const move = byMember.get(member.id);
          return move ? { ...member, teamId: move.destination } : member;
        }),
        leads: current.leads.map((lead) => {
          const move = byMember.get(lead.ownerId);
          if (!move || !activeLead(lead)) return lead;
          return move.keep && move.destination ? { ...lead, teamId:move.destination } : { ...lead, ownerId:"" };
        }),
      };
    });
    close();
  }

  function submitMove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!moving) return;
    const form = new FormData(event.currentTarget);
    const destination = formText(form,"destination");
    if (destination === moving.teamId) { setError("Choose a different team."); return; }
    apply([{ memberId: moving.id, destination, keep: formText(form,"leads")==="keep" }]);
    setNotice(`${moving.name} moved to ${teamName(data.teams,destination)}.`);
  }

  function startShuffle() {
    const [a,b] = data.teams;
    const first = sales.find((member)=>member.teamId===a?.id);
    const second = sales.find((member)=>member.teamId===b?.id);
    if (!a || !b || !first || !second) {
      setNotice("Shuffle needs two teams with at least one member each.");
      return;
    }
    setPlans([{memberId:first.id,destination:b.id,keep:true},{memberId:second.id,destination:a.id,keep:true}]);
    setShuffleStep(0);
    setModal({kind:"shuffle"});
  }
  const plan = plans[shuffleStep];

  function confirmPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keep = formText(new FormData(event.currentTarget),"leads") === "keep";
    const updated = plans.map((move,index)=>index===shuffleStep ? {...move,keep} : move);
    if (shuffleStep < plans.length - 1) {
      setPlans(updated); setShuffleStep(shuffleStep+1);
    } else {
      apply(updated); setNotice(`${updated.length} sales persons moved. The team rosters and open leads are updated.`);
    }
  }
  function beginMove(member: Member, destination?: string) {
    setError("");
    setModal({ kind:"move", memberId:member.id, destination:destination ?? data.teams.find((team)=>team.id!==member.teamId)?.id ?? "" });
  }

  return <>
    <Heading title="Teams" description="Group sales persons by team lead, area and source. Drag a member between teams or use Move.">
      <Button variant="outline" onClick={startShuffle} className="h-10"><ArrowRightLeft /> Shuffle teams</Button>
      <Button className="h-10" onClick={()=>{setError("");setModal({kind:"create"});}}><Plus /> Create team</Button>
    </Heading>
    {notice && <Notice>{notice}</Notice>}
    <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
      {groups.map((team)=> {
        const members = sales.filter((member)=>member.teamId===team.id);
        return <div key={team.id} onDragOver={(event)=>{if(dragging)event.preventDefault();}} onDrop={(event)=>{
          event.preventDefault();
          const dropped = sales.find((member)=>member.id===dragging);
          if(dropped && dropped.teamId!==team.id) beginMove(dropped,team.id);
          setDragging("");
        }} className={dragging ? "rounded-xl outline-1 outline-dashed outline-ring" : ""}>
          <Panel title={team.name} description={team.id?`${person(data.members,team.lead)} · ${team.areas || "No areas set"}`:"Sales persons without a team"} actions={<Status>{members.length} members</Status>} className="h-full">
            <ul className="grid gap-2">
              {members.map((member)=><li key={member.id} draggable onDragStart={(event)=>{setDragging(member.id);event.dataTransfer.setData("text/plain",member.id);event.dataTransfer.effectAllowed="move";}} onDragEnd={()=>setDragging("")}
                className="flex items-center justify-between gap-2 rounded-lg border bg-background p-3">
                <div className="flex min-w-0 items-center gap-2"><GripVertical className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0"><p className="truncate font-medium">{member.name}</p><p className="text-xs text-muted-foreground">{data.leads.filter((lead)=>lead.ownerId===member.id&&activeLead(lead)).length} open leads</p></div></div>
                <Button variant="outline" size="sm" onClick={()=>beginMove(member)}>Move<span className="sr-only"> {member.name}</span></Button>
              </li>)}
            </ul>
            {!members.length && <Empty>No members in this team.</Empty>}
            {team.id&&sales.some((member)=>!member.teamId)&&<Button variant="ghost" className="mt-3" onClick={()=>{const member=sales.find((item)=>!item.teamId);if(member)beginMove(member,team.id);}}><UsersRound /> Add member</Button>}
          </Panel>
        </div>;
      })}
    </div>
    {modal?.kind==="create"&&<FormDialog title="Create team" description="Choose a sales executive, members and the lead sources they receive." onClose={close}>
      <form className="grid gap-4" onSubmit={create}>
        <Field label="Team name"><Input className="h-10" name="name" required maxLength={60} pattern=".*\S.*" /></Field>
        <Field label="Team lead"><NativeSelect required name="manager" defaultValue=""><option value="" disabled>Choose a sales executive</option>{managers.map((member)=><option key={member.id} value={member.id}>{member.name}</option>)}</NativeSelect></Field>
        <Field label="Areas covered"><Input className="h-10" name="areas" placeholder="Thindal, Nasiyanur" /></Field>
        <fieldset className="space-y-2"><legend className="mb-1 text-sm font-medium">Unassigned sales persons</legend>
          {sales.filter((member)=>!member.teamId).map((member)=><label key={member.id} className="flex gap-2 text-sm"><input type="checkbox" name="members" value={member.id} />{member.name}</label>)}
        </fieldset>
        <fieldset className="grid grid-cols-2 gap-2"><legend className="mb-2 text-sm font-medium">Lead sources</legend>
          {sources.map((source)=><label key={source} className="flex gap-2 text-sm"><input type="checkbox" name="sources" value={source} defaultChecked />{source}</label>)}
        </fieldset>
        {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
        <SubmitRow onClose={close} label="Create team" />
      </form>
    </FormDialog>}
    {modal?.kind==="move" && moving && <FormDialog title={`Move ${moving.name}`} description={`Review the destination and what happens to ${moving.name}’s open leads.`} onClose={close}>
      <form className="grid gap-4" onSubmit={submitMove}>
        <Field label="Destination team"><NativeSelect name="destination" defaultValue={modal.destination}>
          {groups.filter((team)=>team.id!==moving.teamId).map((team)=><option key={team.id} value={team.id}>{team.name}</option>)}
        </NativeSelect></Field>
        <LeadHandoff owner={moving.name} />
        {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
        <SubmitRow onClose={close} label="Move member" />
      </form>
    </FormDialog>}
    {modal?.kind==="shuffle" && plan && <FormDialog title={`Shuffle teams · ${shuffleStep+1} of ${plans.length}`} description={`Move ${person(data.members,plan.memberId)} to ${teamName(data.teams,plan.destination)}.`} onClose={close}>
      <form key={shuffleStep} className="grid gap-4" onSubmit={confirmPlan}><LeadHandoff owner={person(data.members,plan.memberId)} />
        <SubmitRow onClose={close} label={shuffleStep===plans.length-1?"Apply shuffle":"Review next move"} />
      </form>
    </FormDialog>}
  </>;
}

function LeadHandoff({ owner }: { owner:string }) {
  return <fieldset className="grid gap-2"><legend className="mb-2 text-sm font-medium">Open leads</legend>
    <label className="flex gap-2 rounded-lg border p-3 text-sm"><input type="radio" name="leads" value="keep" defaultChecked />Keep with {owner} if the destination has a team</label>
    <label className="flex gap-2 rounded-lg border p-3 text-sm"><input type="radio" name="leads" value="handoff" />Return to the previous team inbox for reassignment</label>
  </fieldset>;
}
