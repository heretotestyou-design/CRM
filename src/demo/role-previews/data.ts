import type { Notification } from "./notifications";

export const sources = ["Walk-in", "Phone call", "Meta Ads", "Google Ads", "Referral", "Site visit"] as const;
export const stages = ["New", "Contacted", "Showroom visit", "Quotation sent", "Negotiation", "Won", "Lost"] as const;
export const accessRoles = ["Admin", "Sales Executive", "Sales Person", "Field Executive"] as const;
export const permissions = ["Work own leads", "Assign leads", "See all teams", "Create quotations", "Export data", "Location tracking"] as const;
export const constructionStages = ["Foundation", "Brickwork", "Plastering", "Ready for flooring"] as const;

export type Stage = typeof stages[number];
export type Source = typeof sources[number];
export type AccessRole = typeof accessRoles[number];
export type Position = [number, number];

export type Team = { id: string; name: string; lead: string; areas: string; sources: Source[] };
export type Member = {
  id: string; name: string; phone: string; email: string; role: AccessRole; teamId: string;
  status: "Active" | "Invited" | "Inactive"; permissions: string[]; discount: number;
};
export type Lead = {
  id: string; name: string; phone: string; email: string; source: Source; area: string; teamId: string;
  ownerId: string; stage: Stage; created: string; followUp: string; requirement: string; project: string;
  sqft: number; budget: string; notes: string; merged: number; loss: string;
};
export type Quotation = {
  id: string; leadId: string; ownerId: string; description: string; quantity: number; rate: number; discount: number;
  status: "Needs approval" | "Draft" | "Sent" | "Accepted" | "Expired" | "Approved" | "Rejected";
  date: string; note: string;
};
export type Visit = {
  id: string; site: string; area: string; builder: string; stage: string; notes: string;
  point: Position; distance: number; duration: number; date: string; executive: string; leadId?: string; photo?: string; revisit?: string;
};
export type MetaForm = { id: string; name: string; campaign: string; count: number; route: string; enabled: boolean };
export type SyncEntry = { id: string; time: string; lead: string; form: string; result: string; failed?: boolean };

export type Preview = {
  teams: Team[]; members: Member[]; leads: Lead[]; quotations: Quotation[]; visits: Visit[];
  shift: { active: boolean; start: string; end?: string };
  pendingFieldLeads: Lead[]; notifications: Notification[]; autoAssign: boolean; meta: { connected: boolean; fallbackTeam: string; routeByArea: boolean; firstCallHours: number; welcome: boolean;
    forms: MetaForm[]; mapping: Record<string, string>; log: SyncEntry[] };
};

export const person = (members: Member[], id: string) => members.find((member) => member.id === id)?.name ?? "Unassigned";
export const teamName = (teams: Team[], id: string) => teams.find((team) => team.id === id)?.name ?? "Unassigned";
export const activeLead = (lead: Lead) => lead.stage !== "Won" && lead.stage !== "Lost";
export const phoneKey = (phone: string) => phone.replace(/\D/g, "");
export const previewId = (prefix: string) => `${prefix}-${globalThis.crypto?.randomUUID?.().slice(0, 8) ?? Date.now().toString(36)}`;
export const quoteValue = (quote: Quotation) => Math.round(quote.quantity * quote.rate * (100 - quote.discount)) / 100;
export function leadValue(lead: Lead) {
  const rates = lead.budget.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  return lead.sqft * (rates.length ? Math.max(...rates) : 95);
}
export const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const money = (value: number) => currency.format(value);
export const demoToday = "2026-12-05";
export const shortDate = (date: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(date));
export const time = (date: string) => new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(date));
export const dayKey = (date: string) => date.slice(0, 10);
export const now = () => new Date().toISOString();
export const isOverdue = (lead: Lead) => activeLead(lead) && Boolean(lead.followUp) && lead.followUp < demoToday;

export function suggestedOwner(leads: Lead[], members: Member[], teamId: string, area: string) {
  const candidates = members.filter((member) => member.teamId === teamId && member.role === "Sales Person" && member.status === "Active");
  const inArea = leads.filter((lead) => lead.area.toLowerCase() === area.toLowerCase());
  return candidates.toSorted((a, b) => {
    const areaCount = (id: string) => inArea.filter((lead) => lead.ownerId === id).length;
    const openCount = (id: string) => leads.filter((lead) => lead.ownerId === id && activeLead(lead)).length;
    return areaCount(b.id) - areaCount(a.id) || openCount(a.id) - openCount(b.id);
  })[0]?.id ?? "";
}

export function teamForArea(teams: Team[], area: string, fallback: string) {
  return teams.find((team) => team.areas.split(",").some((value) => value.trim().toLowerCase() === area.trim().toLowerCase()))?.id ?? fallback;
}

export function sampleLead(input: Partial<Lead> & Pick<Lead, "id" | "name" | "phone">): Lead {
  return {
    email: "", source: "Walk-in", area: "Thindal", teamId: "north", ownerId: "", stage: "New",
    created: "2026-12-05T10:42:00+05:30", followUp: demoToday, project: "New house", requirement: "Floor tiles",
    sqft: 1200, budget: "₹70–₹110", notes: "", merged: 0, loss: "", ...input,
  };
}

const member = (id: string, name: string, role: AccessRole, teamId = "", status: Member["status"] = "Active", index = 0): Member =>
  ({ id, name, phone: `+120255501${String(index + 10).padStart(2,"0")}`, email: `${id}@example.com`, role, teamId, status, discount: 5, permissions: role === "Admin" ? [...permissions] : ["Work own leads", "Create quotations"] });
const north: Team = { id: "north", name: "Team North", lead: "sathya", areas: "Perundurai Rd, Nasiyanur, Thindal, Solar", sources: ["Meta Ads", "Walk-in", "Site visit"] };
const south: Team = { id: "south", name: "Team South", lead: "karthik", areas: "Bhavani, Kodumudi, Chithode", sources: ["Meta Ads", "Google Ads", "Referral"] };

const seeds: [string, string, Source, string, string, Stage, number, string?][] = [
  ["Gokul R","", "Meta Ads","Thindal","north","New",2400],
  ["Meena S","", "Meta Ads","Nasiyanur","north","New",900],
  ["Saravanan R","", "Site visit","Thindal","north","New",1800],
  ["Hari P","", "Walk-in","Perundurai Rd","north","New",1200],
  ["Kalaivani M","", "Google Ads","Solar","north","New",1000],
  ["Dharani A","", "Meta Ads","Thindal","north","New",1500],
  ["Madhan J","", "Phone call","Solar","north","New",850],
  ["Lakshmi V","divya","Site visit","Nasiyanur","north","Contacted",3100,"2026-12-03"],
  ["Prakash T","arun","Walk-in","Solar","north","Contacted",1200,"2026-12-07"],
  ["Ramesh K","arun","Walk-in","Brough Rd","north","Showroom visit",2000],
  ["Senthil Kumar","priya","Site visit","Perundurai Rd","north","Quotation sent",4200,"2026-12-04"],
  ["Vignesh P","divya","Walk-in","Thindal","north","Negotiation",1900],
  ["Selvam A","priya","Site visit","Thindal","north","Won",3600],
  ["Murali T","arun","Meta Ads","Thindal","north","Lost",1000],
  ["KPR Builders","priya","Site visit","Perundurai Rd","north","New",1800],
  ["Aravind S","vignesh","Google Ads","Bhavani","north","Contacted",2200,"2026-12-02"],
  ["Arasi Homes","gowtham","Walk-in","Bhavani","south","Won",2900],
  ["Mithun M","nandhini","Meta Ads","Chithode","south","New",1100],
  ["Vani S","gowtham","Referral","Kodumudi","south","Lost",1300],
  ["Malathi P","nandhini","Walk-in","Bhavani","south","Quotation sent",2300,"2026-12-04"],
  ["Sri Projects","vignesh","Referral","Thindal","north","Showroom visit",3200],
  ["Mohan B","priya","Google Ads","Solar","north","Contacted",1100],
];
const leads = seeds.map(([name,ownerId,source,area,teamId,stage,sqft,followUp], index) => sampleLead({
  id: `L-${1063+index}`, name, phone: `+120255501${String(40+index).padStart(2,"0")}`, ownerId, source, area, teamId, stage, sqft,
  email: `customer${index+1}@example.com`, followUp: followUp ?? demoToday,
  created: index < 7 ? `2026-12-05T${["10:42","10:05","09:58","09:30","09:15","09:02","08:45"][index]}:00+05:30` : `2026-11-${12+index-7}T11:30:00+05:30`,
  notes: index === 0 ? "Requested matte finish samples for a villa project." : "", merged: [3,10,17].includes(index) ? 1 : 0,
  loss: index === 13 ? "Price higher" : index === 18 ? "Other showroom" : "",
}));

function sampleQuote(id: string, index: number, status: Quotation["status"], quantity: number, rate: number, discount = 0): Quotation {
  return { id, leadId: leads[index].id, ownerId: leads[index].ownerId, quantity, rate, discount, status,
    description: "Ceramic flooring and skirting", date: "2026-12-03", note: "" };
}
export const fieldExecutive = "murugan";
export const siteStart: Position = [11.329, 77.702];
export const siteVisits: Visit[] = [
  { id: "V-101", executive: fieldExecutive, site: "KPR site", area: "Perundurai Rd", builder: "KPR Builders", stage: "Brickwork", date: "2026-12-05T09:40:00+05:30", point: [11.3301,77.6768], distance: 6.2, duration: 18, notes: "Photo updated. Review samples on the next visit.", leadId: leads[14].id },
  { id: "V-102", executive: fieldExecutive, site: "New house", area: "Thindal", builder: "Saravanan R", stage: "Brickwork", date: "2026-12-05T10:15:00+05:30", point: [11.3309,77.6887], distance: 4.8, duration: 12, notes: "Customer asked about showroom hours.", leadId: leads[2].id },
  { id: "V-103", executive: fieldExecutive, site: "Nasiyanur site", area: "Nasiyanur", builder: "KPR Builders", stage: "Plastering", date: "2026-12-05T10:42:00+05:30", point: [11.341,77.7172], distance: 7.9, duration: 22, notes: "Follow up about flooring measurements.", revisit: "2026-12-19" },
  { id: "V-104", executive: fieldExecutive, site: "KPR Builders", area: "Solar", builder: "KPR Builders", stage: "Ready for flooring", date: "2026-12-04T11:50:00+05:30", point: [11.2947,77.7271], distance: 5.1, duration: 30, notes: "Planned revisit to review flooring.", revisit: demoToday },
  { id: "V-105", executive: fieldExecutive, site: "Villa site", area: "Moolapalayam", builder: "Vishal Homes", stage: "Foundation", date: "2026-12-04T12:55:00+05:30", point: [11.3034,77.7039], distance: 9.6, duration: 15, notes: "New site spotted by Dinesh P.", revisit: demoToday },
  { id: "V-106", executive: "dinesh", site: "Apartment site", area: "Bhavani", builder: "Arasi Homes", stage: "Plastering", date: "2026-12-05T09:09:00+05:30", point: [11.4487,77.6845], distance: 11.2, duration: 24, notes: "Measurements needed." },
  { id: "V-107", executive: "elango", site: "Sample showroom", area: "Chithode", builder: "Karthik V", stage: "Ready for flooring", date: "2026-12-05T10:35:00+05:30", point: [11.4187,77.6705], distance: 10.6, duration: 22, notes: "Sample delivery complete." },
];

export const seed: Preview = {
  teams: [north,south],
  members: [
    member("rajendran","Rajendran S","Admin","", "Active",0), member("sathya","Sathya M","Sales Executive","north","Active",1),
    member("karthik","Karthik V","Sales Executive","south","Active",2), member("priya","Priya K","Sales Person","north","Active",3),
    member("arun","Arun R","Sales Person","north","Active",4), member("divya","Divya S","Sales Person","north","Active",5),
    member("gowtham","Gowtham P","Sales Person","south","Active",6), member("nandhini","Nandhini R","Sales Person","south","Active",7),
    member("vignesh","Vignesh M","Sales Person","north","Active",8), member("kavin","Kavin T","Sales Person","","Invited",9),
    member("murugan","Murugan G","Field Executive","","Active",10), member("dinesh","Dinesh P","Field Executive","","Active",11),
    member("elango","Elango S","Field Executive","","Active",12),
  ],
  leads,
  quotations: [
    sampleQuote("Q-118",10,"Needs approval",4200,120,8), sampleQuote("Q-121",9,"Needs approval",2000,110,7),
    sampleQuote("Q-117",7,"Sent",3100,101,3), sampleQuote("Q-112",12,"Accepted",3600,111,3),
    sampleQuote("Q-109",13,"Expired",1000,98), sampleQuote("Q-125",3,"Draft",1200,95),
  ],
  visits: siteVisits,
  shift: { active: true, start: "2026-12-05T09:12:00+05:30" },
  pendingFieldLeads: [],
  notifications: [],
  autoAssign: false,
  meta: { connected:true, fallbackTeam:"north", routeByArea:true, firstCallHours:2, welcome:true,
    forms: [
      {id:"gvt",name:"Diwali GVT offer",campaign:"Diwali GVT offer – Nov",count:9,route:"area",enabled:true},
      {id:"bath",name:"Bathroom makeover",campaign:"Bathroom makeover reel",count:6,route:"south",enabled:true},
      {id:"elevation",name:"Elevation tiles",campaign:"Elevation carousel",count:3,route:"area",enabled:false},
    ],
    mapping: {full_name:"Customer name",phone_number:"Mobile number",city:"Area","Which room?":"Requirement","When do you need tiles?":"Notes"},
    log: [
      {id:"sync-1",time:"2026-12-05T10:42:00+05:30",lead:"Gokul R",form:"Diwali GVT offer",result:"Created · Team North"},
      {id:"sync-2",time:"2026-12-05T10:05:00+05:30",lead:"Meena S",form:"Bathroom makeover",result:"Created · Team North"},
      {id:"sync-3",time:"2026-12-05T09:31:00+05:30",lead:"Senthil Kumar",form:"Diwali GVT offer",result:"Duplicate merged"},
      {id:"sync-4",time:"2026-12-04T16:23:00+05:30",lead:"—",form:"Elevation tiles",result:"Failed",failed:true},
    ],
  },
};
