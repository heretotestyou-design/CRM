"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Field, FormDialogContent, Textarea, WorkspaceDatePicker } from "@/components/workspace/forms";
import { dateLabel, money, quoteTotal, salesStages, subtotal, type Lead, type Quote, type QuoteItem, type Stage } from "./sales-data";

export const primaryButton = "h-10 px-4 font-semibold";
export const fieldClass = "h-10 rounded-md border-input bg-background px-3";

export function LeadForm({ lead, today, onSave }: { lead?: Lead; today: string; onSave: (lead: Omit<Lead, "id">) => void }) {
  const [stage, setStage] = useState<Stage>(lead?.stage ?? "New");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    onSave({
      name: value("name"), project: value("project"), phone: value("phone"), email: value("email"),
      source: value("source"), stage, followUp: value("followUp"), nextAction: value("nextAction"), notes: value("notes"),
      lostReason: stage === "Lost" ? value("lostReason") : lead?.lostReason,
    });
  }

  return (
    <FormDialogContent
      title={lead ? lead.name : "Add lead"}
      description={lead ? `${lead.id} · ${lead.project}` : "Add an enquiry to your personal lead list."}
    >
      {lead && (
        <div className="flex flex-wrap gap-2">
          {lead.phone && <Button asChild variant="outline"><a href={`tel:${lead.phone.replace(/[^+\d]/g, "")}`}>Call</a></Button>}
          {lead.email && <Button asChild variant="outline"><a href={`mailto:${lead.email}`}>Email</a></Button>}
          {lead.phone && <Button asChild variant="outline"><a href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></Button>}
        </div>
      )}
      <form className="grid gap-4" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 font-medium">Customer name<Input className={fieldClass} name="name" defaultValue={lead?.name} required pattern=".*\S.*" /></label>
          <label className="grid gap-1.5 font-medium">Project<Input className={fieldClass} name="project" defaultValue={lead?.project} required pattern=".*\S.*" /></label>
          <label className="grid gap-1.5 font-medium">Phone<Input className={fieldClass} type="tel" name="phone" minLength={7} maxLength={24} pattern="\+?[0-9 ]{7,23}" defaultValue={lead?.phone} /></label>
          <label className="grid gap-1.5 font-medium">Email<Input className={fieldClass} type="email" name="email" defaultValue={lead?.email} /></label>
          <label className="grid gap-1.5 font-medium">Source
            <NativeSelect name="source" defaultValue={lead?.source ?? "Walk-in"}>
              {["Walk-in", "Meta Ads", "Google Ads", "Site visit", "Referral"].map((source) => <option key={source}>{source}</option>)}
            </NativeSelect>
          </label>
          <label className="grid gap-1.5 font-medium">Stage
            <NativeSelect value={stage} onChange={(event) => setStage(event.target.value as Stage)}>
              {salesStages.map((option) => <option key={option}>{option}</option>)}
            </NativeSelect>
          </label>
          <Field label="Follow-up date">
            <WorkspaceDatePicker name="followUp" defaultValue={lead?.followUp ?? today} today={today} calendarLabel="Follow-up calendar" />
          </Field>
          <label className="grid gap-1.5 font-medium">Next action<Input className={fieldClass} name="nextAction" defaultValue={lead?.nextAction} /></label>
        </div>
        <div className="grid gap-1.5 font-medium">
          <label htmlFor="lead-notes">Notes</label>
          <Textarea id="lead-notes" name="notes" defaultValue={lead?.notes} />
        </div>
        {stage === "Lost" && (
          <div className="grid gap-1.5 font-medium">
            <label htmlFor="lead-reason-lost">Reason lost</label>
            <Textarea
              id="lead-reason-lost"
              name="lostReason"
              defaultValue={lead?.lostReason}
              required
              onChange={(event) => {
                const field = event.currentTarget;
                field.setCustomValidity(field.value.trim() ? "" : "Enter a reason for losing the lead.");
              }}
            />
          </div>
        )}
        <Button type="submit" className={`${primaryButton} justify-self-end`}>{lead ? "Save changes" : "Add lead"}</Button>
      </form>
    </FormDialogContent>
  );
}

type DraftItem = QuoteItem & { key: number };

export function QuoteForm({ leads, onSave }: { leads: Lead[]; onSave: (quote: Omit<Quote, "id" | "date">) => void }) {
  const [items, setItems] = useState<DraftItem[]>([{ key: 0, description: "", quantity: 1, rate: 0 }]);
  const [nextKey, setNextKey] = useState(1);
  const [discount, setDiscount] = useState(0);

  function updateItem(key: number, values: Partial<QuoteItem>) {
    setItems((current) => current.map((item) => item.key === key ? { ...item, ...values } : item));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const leadId = String(new FormData(event.currentTarget).get("lead") ?? "");
    onSave({
      leadId,
      items: items.map(({ description, quantity, rate }) => ({ description: description.trim(), quantity, rate })),
      discount,
    });
  }

  return (
    <FormDialogContent title="New quotation" description="Build a quotation for one of your leads. Sales Persons can apply up to 5% off." className="sm:max-w-2xl">
      <form onSubmit={submit} className="grid gap-4">
        <div className="grid gap-1.5 font-medium">
          <label htmlFor="quotation-lead">Lead</label>
          <NativeSelect id="quotation-lead" name="lead" required defaultValue="">
            <option value="" disabled>Select an active lead</option>
            {leads.map((lead) => <option value={lead.id} key={lead.id}>{lead.name} · {lead.project}</option>)}
          </NativeSelect>
        </div>
        {items.map((item, index) => (
          <fieldset className="grid min-w-0 grid-cols-2 gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_84px_110px_auto]" key={item.key}>
            <legend className="px-1 text-xs font-medium text-muted-foreground">Item {index + 1}</legend>
            <label className="col-span-2 grid min-w-0 gap-1.5 font-medium sm:col-span-1">Description
              <Input className={fieldClass} placeholder="Tile or service" value={item.description} onChange={(event) => updateItem(item.key, { description: event.target.value })} required pattern=".*\S.*" />
            </label>
            <label className="grid min-w-0 gap-1.5 font-medium">Quantity
              <Input className={fieldClass} type="number" min="1" max="100000" value={item.quantity || ""} onChange={(event) => updateItem(item.key, { quantity: Number(event.target.value) })} required />
            </label>
            <label className="grid min-w-0 gap-1.5 font-medium">Rate (₹)
              <Input className={fieldClass} type="number" min="0.01" max="10000000" step="0.01" value={item.rate || ""} onChange={(event) => updateItem(item.key, { rate: Number(event.target.value) })} required />
            </label>
            {items.length > 1 && <Button type="button" variant="ghost" size="icon" className="self-end" aria-label={`Remove item ${index + 1}`} onClick={() => setItems((current) => current.filter((entry) => entry.key !== item.key))}><Trash2 /></Button>}
          </fieldset>
        ))}
        <Button type="button" variant="outline" className="justify-self-start" onClick={() => {
          setItems((current) => [...current, { key: nextKey, description: "", quantity: 1, rate: 0 }]);
          setNextKey(nextKey + 1);
        }}><Plus /> Add item</Button>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t pt-4">
          <label className="grid w-32 gap-1.5 font-medium">Discount (%)
            <Input className={fieldClass} type="number" min="0" max="5" step="0.01" value={discount} onChange={(event) => setDiscount(Number(event.target.value))} required />
          </label>
          <div className="text-right">
            <p className="text-muted-foreground">Subtotal {money(subtotal(items))}</p>
            <p className="text-lg font-semibold">Total {money(subtotal(items) * (1 - discount / 100))}</p>
          </div>
        </div>
        <Button type="submit" className={`${primaryButton} justify-self-end`}>Save quotation</Button>
      </form>
    </FormDialogContent>
  );
}

export function QuoteDocument({ quote, lead }: { quote: Quote; lead: Lead }) {
  return (
    <article className="hidden p-8 text-black print:block">
      <header className="mb-8 border-b pb-4">
        <p className="text-sm font-medium">Ceramica CRM</p>
        <h1 className="text-2xl font-semibold">Quotation {quote.id}</h1>
        <p>{lead.name} · {lead.project} · {dateLabel(quote.date)}</p>
      </header>
      <table className="mb-6 w-full text-left">
        <thead><tr><th>Description</th><th>Quantity</th><th>Rate</th><th>Amount</th></tr></thead>
        <tbody>{quote.items.map((item, index) => (
          <tr key={index} className="border-b"><td>{item.description}</td><td>{item.quantity}</td><td>{money(item.rate)}</td><td>{money(item.quantity * item.rate)}</td></tr>
        ))}</tbody>
      </table>
      <p>Discount {quote.discount}%</p>
      <p className="text-lg font-semibold">Total {money(quoteTotal(quote))}</p>
      <p className="mt-6 text-sm">Sample quotation</p>
    </article>
  );
}
