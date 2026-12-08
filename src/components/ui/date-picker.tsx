"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Popover } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

function fromDateValue(value: string) {
  return value ? new Date(`${value}T12:00:00`) : undefined;
}

function toDateValue(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const displayDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function DatePicker({
  id, name, defaultValue = "", value: controlledValue, onChange, today, min, max,
  container, calendarLabel = "Choose a date", className,
}: {
  id?: string;
  name?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  today: string;
  min?: string;
  max?: string;
  container?: HTMLElement | null;
  calendarLabel?: string;
  className?: string;
}) {
  const [inputValue, setInputValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const value = controlledValue ?? inputValue;
  const selected = fromDateValue(value);
  const currentDay = fromDateValue(today);
  const minimum = fromDateValue(min ?? "");
  const maximum = fromDateValue(max ?? "");
  const todayDisabled = Boolean((min && today < min) || (max && today > max));

  function choose(date: Date | undefined) {
    const next = date ? toDateValue(date) : "";
    if (controlledValue === undefined) setInputValue(next);
    onChange?.(next);
    setOpen(false);
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      {name && <input type="hidden" name={name} value={value} />}
      <Popover.Trigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          className={cn("h-10 w-full justify-between gap-2 rounded-md bg-background px-3 text-base font-normal md:text-sm", className)}
        >
          <span className={selected ? undefined : "text-muted-foreground"}>
            {selected ? displayDate.format(selected) : "Pick a date"}
          </span>
          <CalendarDays aria-hidden="true" className="text-muted-foreground" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal container={container}>
        <Popover.Content
          aria-label={calendarLabel}
          data-slot="popover-content"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-[60] max-h-(--radix-popover-content-available-height) max-w-[calc(100vw-1.5rem)] overflow-auto overscroll-contain rounded-xl border bg-popover p-2 text-popover-foreground shadow-xl outline-none"
        >
          <Calendar
            mode="single"
            selected={selected}
            today={currentDay}
            defaultMonth={selected ?? (max && today > max ? maximum : min && today < min ? minimum : currentDay)}
            disabled={[...(minimum ? [{ before: minimum }] : []), ...(maximum ? [{ after: maximum }] : [])]}
            onSelect={choose}
            autoFocus
            showOutsideDays={false}
            className="p-1 [--cell-size:--spacing(9)]"
          />
          <div className="mt-1 flex items-center justify-between gap-2 border-t px-1 pt-2">
            <Button type="button" variant="ghost" className="h-9 text-muted-foreground" disabled={!selected} onClick={() => choose(undefined)}>Clear</Button>
            <Button type="button" variant="secondary" className="h-9" disabled={todayDisabled} onClick={() => choose(currentDay)}>Today</Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
