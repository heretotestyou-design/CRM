"use client";

import { Bell, CheckCheck, ChevronRight, Circle, FileText, Inbox, MapPin, Shield } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAppShellPortal } from "@/components/app-shell/app-shell";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { shortDate, time } from "./data";
import type { PreviewRole } from "./routes";
import { setNotificationRead, usePreview } from "./store";

const icons = { lead: Inbox, quote: FileText, field: MapPin, access: Shield };

export function NotificationCenter({ role }: { role: PreviewRole }) {
  const { notifications } = usePreview();
  const portal = useAppShellPortal();
  const [open, setOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const items = notifications.filter((item) => item.links[role]);
  const unread = items.filter((item) => !item.readBy.includes(role));
  const visible = unreadOnly ? unread : items;

  return <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger asChild>
      <Button type="button" variant="outline" size="icon" className="relative size-10"
        aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ""}`}>
        <Bell aria-hidden="true" />
        {unread.length > 0 && <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-blue-700 px-0.5 text-[9px] font-semibold text-white ring-2 ring-background">
          {unread.length > 99 ? "99+" : unread.length}
        </span>}
      </Button>
    </SheetTrigger>
    <SheetContent container={portal} side="right" className="w-[min(100vw,26rem)] gap-0 sm:max-w-[26rem]">
      <div className="space-y-4 border-b p-4 sm:p-5">
        <div className="space-y-1 pr-8">
          <SheetTitle className="text-xl font-semibold">Notifications</SheetTitle>
          <SheetDescription>{unread.length ? `${unread.length} unread` : "You’re caught up"}</SheetDescription>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 rounded-lg border p-0.5" role="group" aria-label="Notification filter">
            <Button type="button" size="sm" variant={unreadOnly ? "ghost" : "secondary"} aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)}>All</Button>
            <Button type="button" size="sm" variant={unreadOnly ? "secondary" : "ghost"} aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}>Unread</Button>
          </div>
          <Button type="button" size="sm" variant="ghost" disabled={!unread.length} onClick={() => setNotificationRead(role, true)}>
            <CheckCheck aria-hidden="true" /> Mark all as read
          </Button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:px-4">
        {visible.length ? <ul aria-label="Notification history" className="grid gap-2">
          {visible.map((item) => {
            const Icon = icons[item.kind];
            const isRead = item.readBy.includes(role);
            return <li key={item.id} className={cn("flex items-start gap-1 rounded-lg border p-1", !isRead && "border-blue-500/25 bg-blue-500/5")}>
              <Link href={item.links[role]!} onClick={() => { setNotificationRead(role, true, item.id); setOpen(false); }}
                className="flex min-w-0 flex-1 gap-3 rounded-md p-2 hover:bg-secondary focus-visible:outline-ring">
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-muted-foreground"><Icon aria-hidden="true" className="size-4" /></span>
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-semibold break-words">{item.title}</span>
                    <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                  </span>
                  <span className="text-xs break-words text-muted-foreground">{item.detail}</span>
                  <time dateTime={item.created} className="text-[11px] text-muted-foreground">{shortDate(item.created)} · {time(item.created)}</time>
                </span>
              </Link>
              <Button type="button" size="icon-sm" variant="ghost" className="mt-1 shrink-0" title={isRead ? "Mark unread" : "Mark as read"}
                aria-label={`Mark ${item.title} as ${isRead ? "unread" : "read"}`}
                onClick={() => setNotificationRead(role, !isRead, item.id)}>
                {isRead ? <Circle aria-hidden="true" className="size-2.5 text-muted-foreground" /> : <span aria-hidden="true" className="size-2.5 rounded-full bg-blue-500" />}
              </Button>
            </li>;
          })}
        </ul> : <div className="grid justify-items-center gap-2 px-4 py-16 text-center">
          <Bell aria-hidden="true" className="size-6 text-muted-foreground" />
          <p className="font-medium">{unreadOnly ? "No unread notifications" : "No notifications yet"}</p>
        </div>}
      </div>
    </SheetContent>
  </Sheet>;
}
