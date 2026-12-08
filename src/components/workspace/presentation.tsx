import { CheckCircle2, Inbox } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const tones = {
  blue: "border-blue-500/30 bg-blue-500/10 text-[light-dark(#1d4ed8,#93c5fd)]",
  cyan: "border-cyan-500/30 bg-cyan-500/10 text-[light-dark(#0e7490,#67e8f9)]",
  violet: "border-violet-500/30 bg-violet-500/10 text-[light-dark(#6d28d9,#c4b5fd)]",
  amber: "border-amber-500/30 bg-amber-500/10 text-[light-dark(#92400e,#fcd34d)]",
  green: "border-emerald-500/30 bg-emerald-500/10 text-[light-dark(#047857,#6ee7b7)]",
  red: "border-rose-500/30 bg-rose-500/10 text-[light-dark(#be123c,#fda4af)]",
  neutral: "border-border bg-secondary text-muted-foreground",
};
export type Tone = keyof typeof tones;

export function Status({ children, tone = "neutral", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <Badge variant="outline" className={cn("h-6 gap-1.5 rounded-md", tones[tone], className)}><span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{children}</Badge>;
}

export function Heading({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0 space-y-2"><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {description && <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>}</div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>;
}
export function Panel({ title, description, actions, children, className }: { title: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return <Card className={cn("min-w-0 gap-4 ring-border", className)}>
    <CardHeader className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1.5"><CardTitle className="text-base font-semibold">{title}</CardTitle>{description && <CardDescription>{description}</CardDescription>}</div>
      {actions}
    </CardHeader>
    <CardContent className="min-w-0">{children}</CardContent>
  </Card>;
}
export function Metric({ name, value, detail, icon, tone = "blue" }: { name: string; value: string | number; detail?: string; icon?: ReactNode; tone?: Tone }) {
  return <Card className="gap-2 p-4 ring-border">
    <div className="flex min-h-8 items-start justify-between gap-2">
      <p className="text-sm leading-snug font-medium text-muted-foreground">{name}</p>
      {icon && <span className={cn("grid size-7 shrink-0 place-items-center rounded-md border [&_svg]:size-4", tones[tone])}>{icon}</span>}
    </div>
    <p className="text-2xl font-semibold tabular-nums">{value}</p>
    {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
  </Card>;
}
export function Notice({ children }: { children: ReactNode }) {
  return <p role="status" className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm"><CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-[light-dark(#047857,#6ee7b7)]" />{children}</p>;
}
export function Empty({ children = "No records match these filters." }: { children?: ReactNode }) {
  return <div className="grid min-h-28 place-content-center justify-items-center gap-2 p-5 text-center text-sm text-muted-foreground"><Inbox aria-hidden="true" className="size-5" />{children}</div>;
}
export function LinkButton({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) {
  return <Button asChild variant={primary ? "default" : "outline"} className="h-10"><Link href={href}>{children}</Link></Button>;
}
