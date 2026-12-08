"use client";

import { cloneElement, useId, useRef, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { useAppShellPortal } from "@/components/app-shell/app-shell";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function WorkspaceDatePicker(props: Omit<ComponentProps<typeof DatePicker>, "container">) {
  const container = useAppShellPortal();
  return <DatePicker {...props} container={container} />;
}

export function Field({ label, children, className }: { label: string; children: ReactElement<{ id?: string }>; className?: string }) {
  const generated = useId();
  const id = children.props.id ?? generated;
  return <div className={cn("grid min-w-0 gap-1.5 text-sm font-medium", className)}>
    <label htmlFor={id}>{label}</label>{cloneElement(children, { id })}
  </div>;
}
type FormDialogContentProps = {
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
};

export function FormDialogContent({ title, description, children, className }: FormDialogContentProps) {
  const portal = useAppShellPortal();
  const focused = useRef<HTMLElement | null>(null);

  return (
    <DialogContent container={portal} className={cn("max-h-[90dvh] overflow-y-auto p-6 sm:max-w-xl", className)}
      onOpenAutoFocus={() => {
        if (document.activeElement instanceof HTMLElement) focused.current = document.activeElement;
      }}
      onCloseAutoFocus={(event) => {
        if (focused.current?.isConnected) {
          event.preventDefault();
          focused.current.focus({ preventScroll: true });
        }
      }}
    >
      <DialogHeader>
        <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {children}
    </DialogContent>
  );
}

export function FormDialog({ onClose, ...content }: FormDialogContentProps & { onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <FormDialogContent {...content} />
    </Dialog>
  );
}

export function SubmitRow({ onClose, label, disabled }: { onClose: () => void; label: string; disabled?: boolean }) {
  return <div className="flex flex-wrap justify-end gap-2">
    <Button type="button" onClick={onClose} variant="outline" className="h-10">Cancel</Button>
    <Button type="submit" className="h-10" disabled={disabled}>{label}</Button>
  </div>;
}

export function CheckField({ name, value, checked, onChange, children }: {
  name?: string; value?: string; checked: boolean; onChange: (checked: boolean) => void; children: ReactNode;
}) {
  const id = useId();
  return <label htmlFor={id} className="flex items-center gap-2 text-sm">
    <input id={id} type="checkbox" name={name} value={value} checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-4 accent-[var(--primary)]" />
    {children}
  </label>;
}
export const formText = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn("min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50", className)}
      {...props}
    />
  );
}
