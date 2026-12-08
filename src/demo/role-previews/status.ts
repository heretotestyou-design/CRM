import type { Tone } from "@/components/workspace/presentation";

export function stageTone(stage: string): Tone {
  switch (stage) {
    case "Won": case "Approved": case "Accepted": case "Active": return "green";
    case "Lost": case "Expired": case "Rejected": case "Inactive": return "red";
    case "Needs approval": case "Invited": case "Negotiation": return "amber";
    case "Showroom visit": case "Quotation sent": return "violet";
    case "Contacted": case "Sent": return "cyan";
    case "New": return "blue";
    default: return "neutral";
  }
}
