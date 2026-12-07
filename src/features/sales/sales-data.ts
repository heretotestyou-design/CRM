export const salesStages = ["New", "Contacted", "Qualified", "Quoted", "Won", "Lost"] as const;
export type Stage = (typeof salesStages)[number];

export type Lead = {
  id: string;
  name: string;
  project: string;
  source: string;
  stage: Stage;
  phone: string;
  email: string;
  followUp: string;
  nextAction: string;
  notes: string;
  lostReason?: string;
};

export type QuoteItem = { description: string; quantity: number; rate: number };
export type Quote = { id: string; leadId: string; items: QuoteItem[]; discount: number; date: string };

export function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dateLabel(value: string) {
  return value ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(`${value}T12:00:00`)) : "—";
}

export function money(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount);
}

export function subtotal(items: QuoteItem[]) {
  return items.reduce((total, item) => total + item.quantity * item.rate, 0);
}

export function quoteTotal(quote: Quote) {
  return Math.round(subtotal(quote.items) * (100 - quote.discount)) / 100;
}

export function createSampleData(today: string) {
  const date = (days: number) => {
    const result = new Date(`${today}T12:00:00`);
    result.setDate(result.getDate() + days);
    return dateKey(result);
  };

  const leads: Lead[] = [
    { id: "LD-1048", name: "Aarav Builders", project: "Palm Grove Villas", source: "Site visit", stage: "New", followUp: date(0), nextAction: "Confirm showroom visit", notes: "Looking for large-format floor tiles for a villa project.", phone: "+12025550101", email: "aarav@example.com" },
    { id: "LD-1047", name: "Meera Designs", project: "Studio renovation", source: "Meta Ads", stage: "New", followUp: date(0), nextAction: "Call about tile samples", notes: "Interested in muted stone finishes and a sample set.", phone: "+12025550102", email: "meera@example.com" },
    { id: "LD-1046", name: "Kaveri Homes", project: "East Wing apartments", source: "Walk-in", stage: "Quoted", followUp: date(0), nextAction: "Review floor tile quotation", notes: "Quotation covers living and dining areas for the first unit.", phone: "+12025550103", email: "kaveri@example.com" },
    { id: "LD-1045", name: "Oakline Studio", project: "Model flat interiors", source: "Referral", stage: "Qualified", followUp: date(1), nextAction: "Confirm site measurements", notes: "Discussed a matte floor tile and contrasting skirting.", phone: "+12025550104", email: "oakline@example.com" },
    { id: "LD-1044", name: "Sona Constructions", project: "Lakeview residence", source: "Google Ads", stage: "Contacted", followUp: date(2), nextAction: "Share outdoor tile options", notes: "Needs slip-resistant tiles for an outdoor area.", phone: "+12025550105", email: "sona@example.com" },
    { id: "LD-1043", name: "Devika Nair", project: "Kitchen refurbishment", source: "Walk-in", stage: "Won", followUp: "", nextAction: "", notes: "Approved the showroom selection.", phone: "+12025550106", email: "devika@example.com" },
  ];
  const quotes: Quote[] = [
    { id: "QT-1001", leadId: "LD-1046", date: date(-1), discount: 3, items: [{ description: "Stone finish floor tiles", quantity: 140, rate: 680 }] },
  ];
  return { leads, quotes };
}
