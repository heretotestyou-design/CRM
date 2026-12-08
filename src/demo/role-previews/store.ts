"use client";

import { useSyncExternalStore } from "react";
import { seed, type Preview } from "./data";
import { appendWorkflowNotifications, initialNotifications, restoreNotificationLinks } from "./notifications";
import type { PreviewRole } from "./routes";

const key = "ceramica:role-previews:v1";
const initial = { ...seed, notifications: initialNotifications(seed) };
const listeners = new Set<() => void>();
let cached: Preview = initial;
let saved: string | null | undefined;

function snapshot() {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== saved) {
      saved = raw;
      const parsed = raw ? JSON.parse(raw) as Preview : null;
      cached = parsed
        ? { ...parsed, notifications: parsed.notifications?.map(restoreNotificationLinks) ?? initialNotifications(parsed) }
        : initial;
    }
  } catch {
    // Keep the current preview usable when storage is unavailable.
  }
  return cached;
}

function subscribe(listener: () => void) {
  function changed(event: StorageEvent) {
    if (event.key === key || event.key === null) listener();
  }
  listeners.add(listener);
  window.addEventListener("storage", changed);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", changed);
  };
}

export function updatePreview(update: (data: Preview) => Preview) {
  const before = snapshot();
  const after = update(before);
  if (after === before) return;
  cached = appendWorkflowNotifications(before, after);
  try {
    const serialized = JSON.stringify(cached);
    localStorage.setItem(key, serialized);
    saved = serialized;
  } catch {
    // Keep an edited session usable if the device cannot save more preview data.
  }
  listeners.forEach((listener) => listener());
}

export function setNotificationRead(role: PreviewRole, read: boolean, id?: string) {
  updatePreview((data) => ({
    ...data,
    notifications: data.notifications.map((item) => {
      if (!item.links[role] || (id && item.id !== id) || item.readBy.includes(role) === read) return item;
      const readBy = read ? [...item.readBy, role] : item.readBy.filter((reader) => reader !== role);
      return { ...item, readBy };
    }),
  }));
}

export function usePreview() {
  return useSyncExternalStore(subscribe, snapshot, () => initial);
}
