"use client";

import { Boxes, LayoutPanelLeft, ListChecks, Plus, TrendingUp } from "lucide-react";
import { useState, type FormEvent } from "react";
import { AppShell } from "@/components/app-shell/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { DataTable, FilterTabs } from "@/components/workspace/data-table";
import { Field, FormDialog, SubmitRow, WorkspaceDatePicker, formText } from "@/components/workspace/forms";
import { Heading, LinkButton, Metric, Notice, Panel, Status, type Tone } from "@/components/workspace/presentation";

const stages = [
  { id: "New", tone: "blue" },
  { id: "Contacted", tone: "cyan" },
  { id: "Qualified", tone: "violet" },
  { id: "Quoted", tone: "amber" },
  { id: "Won", tone: "green" },
  { id: "Lost", tone: "red" },
] as const satisfies readonly { id: string; tone: Tone }[];

type Stage = (typeof stages)[number]["id"];
type PreviewRecord = { id: string; name: string; stage: Stage; followUp: string };

const sampleDate = "2026-12-05";
const sampleRecords: PreviewRecord[] = [
  { id: "lead-1", name: "Aarav Builders", stage: "New", followUp: sampleDate },
  { id: "lead-2", name: "Meera Designs", stage: "Quoted", followUp: "2026-12-08" },
  { id: "lead-3", name: "Devika Nair", stage: "Won", followUp: "" },
];

export function WorkspaceComponentsPreview() {
  const [rows, setRows] = useState(sampleRecords);
  const [filter, setFilter] = useState<"All" | Stage>("All");
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const shown = filter === "All" ? rows : rows.filter((row) => row.stage === filter);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = formText(form, "name");
    const stage = stages.find(({ id }) => id === formText(form, "stage"));
    if (!name || !stage) return;

    setRows((current) => [...current, { id: `lead-${current.length + 1}`, name, stage: stage.id, followUp: formText(form, "followUp") }]);
    setFilter("All");
    setNotice(`${name} added to the component preview.`);
    setOpen(false);
  }

  return (
    <AppShell
      brand={{ name: "Ceramica CRM", workspace: "Component previews", href: "/test/workspaces" }}
      title="Workspace components"
      navigation={[
        { id: "components", label: "Workspace components", href: "/test/components", icon: <Boxes /> },
        { id: "shell", label: "App Shell", href: "/test/components/app-shell", icon: <LayoutPanelLeft /> },
      ]}
      activeItem="components"
    >
      <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <Heading title="Workspace components" description="Preview the shared controls used in the four CRM workspaces.">
          <LinkButton href="/test/workspaces">Role previews</LinkButton>
        </Heading>
        <div className="grid gap-3 sm:grid-cols-2">
          <Metric name="Leads" value={rows.length} icon={<ListChecks aria-hidden="true" />} />
          <Metric name="Won" value={rows.filter((row) => row.stage === "Won").length} icon={<TrendingUp aria-hidden="true" />} tone="green" />
        </div>
        <Panel title="Lead statuses">
          <div className="flex flex-wrap gap-2">
            {stages.map(({ id, tone }) => <Status key={id} tone={tone}>{id}</Status>)}
            <Status tone="amber">Due today</Status>
          </div>
        </Panel>
        {notice && <Notice>{notice}</Notice>}
        <FilterTabs label="Filter sample leads" selected={filter} options={["All" as const, ...stages.map(({ id }) => id)].map((id) => ({ id, label: id }))} onChange={setFilter} />
        <DataTable
          title="Sample leads"
          rows={shown}
          search={(row) => row.name}
          columns={[
            { id: "name", title: "Lead", value: (row) => row.name, cell: (row) => row.name },
            { id: "stage", title: "Stage", cell: (row) => <Status tone={stages.find(({ id }) => id === row.stage)?.tone}>{row.stage}</Status> },
            { id: "followUp", title: "Follow-up", value: (row) => row.followUp, cell: (row) => row.followUp || "—" },
          ]}
          actions={<Button type="button" onClick={() => { setNotice(""); setOpen(true); }}><Plus aria-hidden="true" /> Add sample lead</Button>}
        />
        {open && (
          <FormDialog title="Add sample lead" description="Try the shared fields, date picker, and dialog actions." onClose={() => setOpen(false)}>
            <form className="grid gap-4" onSubmit={save}>
              <Field label="Lead name"><Input name="name" required pattern=".*\S.*" className="h-10" /></Field>
              <Field label="Stage"><NativeSelect name="stage">{stages.map(({ id }) => <option key={id}>{id}</option>)}</NativeSelect></Field>
              <Field label="Follow-up date"><WorkspaceDatePicker name="followUp" today={sampleDate} /></Field>
              <SubmitRow label="Add sample lead" onClose={() => setOpen(false)} />
            </form>
          </FormDialog>
        )}
      </div>
    </AppShell>
  );
}
