import { activeLead, demoToday, person, teamName, type Lead, type Preview } from "./data";
import { roleRoutes, type PreviewRole } from "./routes";

export type Notification = {
  id: string;
  kind: "lead" | "quote" | "field" | "access";
  title: string;
  detail: string;
  created: string;
  links: Partial<Record<PreviewRole, string>>;
  readBy: PreviewRole[];
};

const inbox = "/test/sales-executive/lead-inbox";
const pipeline = "/test/sales-executive/pipeline";
const tracking = "/test/admin/field-tracking";
const field = "/test/field-executive";
const quoteLink = (id: string) => `/test/sales-executive/quotations?review=${encodeURIComponent(id)}`;
const salesLink = (lead: Lead) => lead.ownerId ? `${pipeline}?owner=${encodeURIComponent(lead.ownerId)}` : inbox;

export function restoreNotificationLinks(notification: Notification): Notification {
  const links = { ...notification.links };
  for (const role of Object.keys(roleRoutes) as PreviewRole[]) {
    const href = links[role];
    const base = roleRoutes[role].base.slice("/test".length);
    if (href === base || href?.startsWith(base + "/") || href?.startsWith(base + "?")) {
      links[role] = "/test" + href;
    }
  }
  return { ...notification, links };
}

export function initialNotifications(data: Preview): Notification[] {
  const created = `${demoToday}T10:42:00+05:30`;
  const waiting = data.leads.filter((lead) => lead.teamId === "north" && !lead.ownerId && activeLead(lead)).length;
  const initial: Notification[] = [];
  if (waiting) initial.push({
    id: "initial-inbox", kind: "lead", title: "Leads waiting for assignment",
    detail: `${waiting} open ${waiting === 1 ? "lead" : "leads"} in Team North’s inbox.`, created, links: { sales: inbox }, readBy: [],
  });
  const northLeads = new Set(data.leads.filter((lead) => lead.teamId === "north").map((lead) => lead.id));
  for (const quote of data.quotations) {
    if (quote.status !== "Needs approval" || !northLeads.has(quote.leadId)) continue;
    initial.push({
      id: `initial-review-${quote.id}`, kind: "quote", title: `${quote.id} needs approval`,
      detail: `Requested discount: ${quote.discount}%.`, created: quote.date, links: { sales: quoteLink(quote.id) }, readBy: [],
    });
  }
  if (data.shift.active) initial.push({
    id: "initial-shift", kind: "field", title: "Murugan G checked in",
    detail: "The sample field shift is active.", created: data.shift.start, links: { admin: tracking }, readBy: [],
  });
  const failed = data.meta.log.find((entry) => entry.failed);
  if (failed) initial.push({
    id: `initial-sync-${failed.id}`, kind: "lead", title: "Meta Ads sync needs attention",
    detail: `${failed.form} has a failed sample submission.`, created: failed.time, links: { admin: "/test/admin/meta-ads" }, readBy: [],
  });
  const revisits = data.visits.filter((visit) => visit.revisit && visit.revisit <= demoToday).length;
  if (revisits) initial.push({
    id: "initial-revisits", kind: "field", title: "Site revisits due",
    detail: `${revisits} planned ${revisits === 1 ? "revisit" : "revisits"} on the site map.`, created, links: { field: `${field}/map` }, readBy: [],
  });
  return initial.toSorted((left, right) => Date.parse(right.created) - Date.parse(left.created));
}

export function appendWorkflowNotifications(previous: Preview, next: Preview): Preview {
  const created = new Date().toISOString();
  const events: Notification[] = [];
  function add(key: string, kind: Notification["kind"], title: string, detail: string, links: Notification["links"]) {
    events.push({ id: `${key}-${created}-${previous.notifications.length + events.length}`, kind, title, detail, links, created, readBy: [] });
  }

  if (previous.leads !== next.leads) {
    const before = new Map(previous.leads.map((lead) => [lead.id, lead]));
    const pending = new Set(previous.pendingFieldLeads.map((lead) => lead.id));
    for (const lead of next.leads) {
      const old = before.get(lead.id);
      const team = teamName(next.teams, lead.teamId);
      const sales = lead.teamId === "north" ? salesLink(lead) : undefined;
      if (!old) {
        const visit = lead.source === "Site visit" ? next.visits.find((item) => item.leadId === lead.id) : undefined;
        if (visit) {
          const href = `${field}/map?site=${encodeURIComponent(visit.id)}`;
          add(lead.id, "field", pending.has(lead.id) ? "Site lead synced" : "Site lead sent",
            `${lead.name} was routed to ${team}.`, { field: href });
        }
        if (sales || lead.source === "Meta Ads") {
          add(lead.id, "lead", visit ? "New field lead" : lead.source === "Meta Ads" ? "New Meta Ads lead" : "New lead",
            `${lead.name} · ${lead.area} · ${lead.ownerId ? person(next.members, lead.ownerId) : team}`,
            { sales, admin: lead.source === "Meta Ads" ? "/test/admin/meta-ads" : undefined });
        }
      } else if (sales && lead.ownerId !== old.ownerId) {
        add(lead.id, "lead", lead.ownerId ? "Lead assigned" : "Lead returned to inbox",
          lead.ownerId ? `${lead.name} was assigned to ${person(next.members, lead.ownerId)}.` : `${lead.name} is ready to assign again.`, { sales });
      } else if (sales && lead.merged > old.merged) {
        add(lead.id, "lead", "Enquiry merged", `A new enquiry was added to ${lead.name}.`, { sales });
      }
    }
  }

  if (previous.pendingFieldLeads !== next.pendingFieldLeads && next.pendingFieldLeads.length) {
    const queued = new Set(previous.pendingFieldLeads.map((lead) => lead.id));
    for (const lead of next.pendingFieldLeads) {
      if (!queued.has(lead.id)) add(lead.id, "field", "Site lead queued", `${lead.name} will sync when you’re back online.`, { field: `${field}/new-lead` });
    }
  }

  if (previous.quotations !== next.quotations) {
    const before = new Map(previous.quotations.map((quote) => [quote.id, quote.status]));
    for (const quote of next.quotations) {
      if (before.get(quote.id) === quote.status || !["Needs approval", "Approved", "Rejected"].includes(quote.status)) continue;
      const lead = next.leads.find((item) => item.id === quote.leadId);
      if (lead?.teamId !== "north") continue;
      const title = quote.status === "Needs approval" ? `${quote.id} needs approval` : `${quote.id} ${quote.status.toLowerCase()}`;
      add(quote.id, "quote", title, `${lead.name} · ${quote.discount}% discount.`, { sales: quoteLink(quote.id) });
    }
  }

  if (previous.shift.active !== next.shift.active) {
    add("shift", "field", next.shift.active ? "Murugan G checked in" : "Murugan G checked out",
      next.shift.active ? "Sample field tracking is active." : "The sample field shift has ended.", { admin: tracking, field });
  }

  if (previous.members !== next.members) {
    const before = new Set(previous.members.map((member) => member.id));
    for (const member of next.members) {
      if (member.status === "Invited" && !before.has(member.id)) {
        add(member.id, "access", "Demo invitation created", `${member.name} · ${member.role}`, { admin: "/test/admin/users" });
      }
    }
  }

  return events.length ? { ...next, notifications: [...events, ...next.notifications] } : next;
}
