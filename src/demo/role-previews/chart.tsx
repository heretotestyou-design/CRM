"use client";

import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Empty, Panel } from "@/components/workspace/presentation";

export function Breakdown({ title, label, rows, color = "var(--crm-chart-blue)", suffix = "" }: {
  title: string; label: string; rows: { name: string; value: number }[]; color?: string; suffix?: string;
}) {
  const data = rows.filter((row) => row.value > 0);
  return <Panel title={title}>
    {data.length ? <ChartContainer
      aria-label={title}
      config={{ value: { label, color } }}
      className="aspect-auto min-h-32 w-full"
      style={{ height: Math.max(132, data.length * 31) }}
    >
      <BarChart accessibilityLayer data={data} layout="vertical" margin={{ left: 1, right: 41, top: 3, bottom: 3 }}>
        <CartesianGrid horizontal={false} strokeDasharray="3 4" />
        <XAxis type="number" hide domain={[0, "dataMax"]} />
        <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={103} interval={0} tickMargin={6}
          tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent formatter={(value) => <span>{label} · {String(value)}{suffix}</span>} />} />
        <Bar dataKey="value" radius={4} fill="var(--color-value)" maxBarSize={11} isAnimationActive={false}>
          <LabelList position="right" offset={6} formatter={(value) => `${value}${suffix}`} className="fill-muted-foreground text-[11px] tabular-nums" />
        </Bar>
      </BarChart>
    </ChartContainer> : <Empty>No data for this selection.</Empty>}
  </Panel>;
}
