export const stages = [
  { name: "Captured", label: "Capture & register", color: "bg-teal-600", shade: "bg-teal-50 text-teal-800" },
  { name: "Qualified", label: "Qualify & quote", color: "bg-sky-600", shade: "bg-sky-50 text-sky-800" },
  { name: "Confirmed", label: "Confirm & transact", color: "bg-amber-500", shade: "bg-amber-50 text-amber-900" },
  { name: "Fulfilled", label: "Fulfil & retain", color: "bg-violet-500", shade: "bg-violet-50 text-violet-800" },
] as const;

export type StageName = (typeof stages)[number]["name"];

type DemoLead = {
  id: string;
  customer: string;
  project: string;
  owner: string;
  initials: string;
  nextAction: string;
  stage: StageName;
  amount: string;
};

export const leads: DemoLead[] = [
  { id: "LD-1048", customer: "Aarav Builders", project: "Palm Grove Villas", owner: "Ananya Rao", initials: "AR", nextAction: "Confirm showroom visit", stage: "Captured", amount: "₹85,000" },
  { id: "LD-1047", customer: "Meera Designs", project: "Studio renovation", owner: "Vikram Shah", initials: "VS", nextAction: "Send tile quotation", stage: "Qualified", amount: "₹1,24,500" },
  { id: "LD-1046", customer: "Kaveri Homes", project: "East Wing apartments", owner: "Ananya Rao", initials: "AR", nextAction: "Confirm advance", stage: "Confirmed", amount: "₹2,18,000" },
  { id: "LD-1045", customer: "Oakline Studio", project: "Model flat interiors", owner: "Neha Menon", initials: "NM", nextAction: "Check delivery receipt", stage: "Fulfilled", amount: "₹68,400" },
  { id: "LD-1044", customer: "Sona Constructions", project: "Lakeview residence", owner: "Neha Menon", initials: "NM", nextAction: "Schedule site measurement", stage: "Qualified", amount: "₹1,42,000" },
];

export const departments = [
  { name: "Field activity", description: "Site visits and handoffs", sample: "1 visit to confirm", stage: "Captured" },
  { name: "Showroom sales", description: "Follow-ups and quotations", sample: "2 quotes in progress", stage: "Qualified" },
  { name: "Billing", description: "Invoices and payments", sample: "1 advance to confirm", stage: "Confirmed" },
  { name: "Stock & logistics", description: "Allocation and delivery", sample: "1 delivery to reconcile", stage: "Fulfilled" },
] as const;
