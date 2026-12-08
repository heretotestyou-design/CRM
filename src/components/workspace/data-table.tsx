"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Empty } from "./presentation";

export function SearchField({ label, placeholder, value, onChange, className }: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={cn("relative block w-full sm:w-52", className)}>
      <span className="sr-only">{label}</span>
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input type="search" placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} className="h-9 pl-9" />
    </label>
  );
}

export type Column<T> = { id: string; title: ReactNode; cell: (row: T) => ReactNode; value?: (row: T) => string | number; className?: string };
export function DataTable<T extends { id: string }>({ title, rows, columns, search, actions, empty, pageSize = 8 }: {
  title: string; rows: readonly T[]; columns: readonly Column<T>[]; search?: (row: T) => string; actions?: ReactNode; empty?: string; pageSize?: number;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ id: string; descending: boolean }>();
  const values = sort ? columns.find((column) => column.id === sort.id)?.value : undefined;
  const matches = search && query.trim() ? rows.filter((row) => search(row).toLowerCase().includes(query.trim().toLowerCase())) : rows;
  const ordered = values ? matches.toSorted((a, b) => {
    const left = values(a), right = values(b);
    const comparison = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right), undefined, { numeric: true });
    return sort?.descending ? -comparison : comparison;
  }) : matches;
  const count = Math.max(1, Math.ceil(ordered.length / pageSize));
  const current = Math.min(page, count);
  const visible = ordered.slice((current - 1) * pageSize, current * pageSize);
  return <Card className="min-w-0 gap-0 overflow-hidden py-0 ring-border">
    <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4">
      <CardTitle className="text-base font-semibold">{title}</CardTitle>
      <div className="flex flex-wrap items-center gap-2">
        {search && <SearchField label={`Search ${title.toLowerCase()}`} placeholder="Search records" value={query} onChange={(value) => { setQuery(value); setPage(1); }} />}
        {actions}
      </div>
    </CardHeader>
    {visible.length ? <Table aria-label={title}>
      <TableHeader className="bg-secondary/70">
        <TableRow>{columns.map((column) => {
          const active = sort?.id === column.id;
          const Icon = active ? sort.descending ? ArrowDown : ArrowUp : ArrowUpDown;
          return <TableHead key={column.id} scope="col" aria-sort={column.value ? active ? sort.descending ? "descending" : "ascending" : "none" : undefined} className={cn("px-3", column.className)}>
            {column.value ? <Button type="button" size="sm" variant="ghost" className="-ml-2" onClick={() => { setSort({ id: column.id, descending: active && !sort.descending }); setPage(1); }}>
              {column.title}<Icon aria-hidden="true" className="size-3 text-muted-foreground" />
            </Button> : column.title}
          </TableHead>;
        })}</TableRow>
      </TableHeader>
      <TableBody>{visible.map((row) => <TableRow key={row.id}>{columns.map((column) =>
        <TableCell key={column.id} className={cn("px-3 py-2.5", column.className)}>{column.cell(row)}</TableCell>
      )}</TableRow>)}</TableBody>
    </Table> : <Empty>{empty}</Empty>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs text-muted-foreground">
      <span aria-live="polite">{ordered.length} {ordered.length === 1 ? "record" : "records"}{count > 1 && ` · Page ${current} of ${count}`}</span>
      {count > 1 && <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</Button>
        <Button type="button" size="sm" variant="outline" disabled={current === count} onClick={() => setPage(current + 1)}>Next</Button>
      </div>}
    </div>
  </Card>;
}

export function FilterTabs<T extends string>({ label, selected, options, onChange }: {
  label: string; selected: T; options: readonly { id: T; label: string }[]; onChange: (id: T) => void;
}) {
  return <div className="flex flex-wrap gap-2" role="group" aria-label={label}>{options.map((option) =>
    <Button type="button" key={option.id} variant={selected === option.id ? "secondary" : "outline"} aria-pressed={selected === option.id} onClick={() => onChange(option.id)}>{option.label}</Button>
  )}</div>;
}
