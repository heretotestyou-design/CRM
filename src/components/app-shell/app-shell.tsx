"use client";

import Link from "next/link";
import { ChevronRight, Layers3, Menu, Monitor, Moon, PanelLeft, PanelLeftOpen, Sun, SunMoon } from "lucide-react";
import {
  createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import "./app-shell.css";

type ShellTheme = "light" | "dark" | "system";
type SidebarMode = "auto" | "expanded" | "rail";

export type AppShellLink = {
  id: string;
  label: string;
  icon?: ReactNode;
  href?: string;
  trailing?: ReactNode;
};

type AppShellGroup = {
  id: string;
  label: string;
  icon: ReactNode;
  items: readonly AppShellLink[];
  defaultOpen?: boolean;
};

export type AppShellNavigation = readonly (AppShellLink | AppShellGroup)[];

export type AppShellProps = {
  brand: { name: string; workspace?: string; href?: string; logo?: ReactNode };
  section?: { label: string; href?: string };
  title: string;
  navigation: AppShellNavigation;
  activeItem?: string;
  onNavigate?: (id: string) => void;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
};

const ThemePortal = createContext<HTMLElement | null>(null);
const themeKey = "ceramica:app-shell-theme";
const themeEvent = "ceramica:app-shell-theme-change";
const wideViewport = "(min-width: 80rem)";
const desktopViewport = "(min-width: 48rem)";

export function useAppShellPortal() {
  return useContext(ThemePortal);
}

function isTheme(value: unknown): value is ShellTheme {
  return value === "light" || value === "dark" || value === "system";
}

let currentTheme: ShellTheme | undefined;

function getTheme(): ShellTheme {
  if (currentTheme) return currentTheme;
  try {
    const stored = localStorage.getItem(themeKey);
    return isTheme(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function subscribeTheme(update: () => void) {
  function sync(event: StorageEvent) {
    if (event.key !== themeKey && event.key !== null) return;
    currentTheme = undefined;
    update();
  }
  window.addEventListener("storage", sync);
  window.addEventListener(themeEvent, update);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener(themeEvent, update);
  };
}

function setTheme(value: string) {
  if (!isTheme(value)) return;
  currentTheme = value;
  try {
    localStorage.setItem(themeKey, value);
  } catch {
    // Keep the preference in memory when browser storage is unavailable.
  }
  window.dispatchEvent(new Event(themeEvent));
}

function subscribeWide(update: () => void) {
  const media = window.matchMedia(wideViewport);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

const iconButton = "size-10 shrink-0 bg-background [&_svg]:size-[18px]";

function ThemeMenu({ theme, container }: { theme: ShellTheme; container: HTMLElement | null }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="icon" aria-label="Appearance" className={iconButton}>
          <SunMoon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent container={container} align="end" sideOffset={8} className="min-w-36">
        <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
          <DropdownMenuRadioItem value="light"><Sun aria-hidden="true" /> Light</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark"><Moon aria-hidden="true" /> Dark</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system"><Monitor aria-hidden="true" /> System</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NavigationRow({
  item, active, onActivate,
}: { item: AppShellLink; active: boolean; onActivate: (item: AppShellLink) => void }) {
  const content = (
    <>
      <span className="grid size-5 shrink-0 place-items-center [&_svg]:size-[17px]" aria-hidden="true">{item.icon}</span>
      <span className="truncate" data-shell-label>{item.label}</span>
      {item.trailing && <span className="ml-auto shrink-0" data-shell-label>{item.trailing}</span>}
    </>
  );
  const props = {
    "data-shell-item": "",
    "aria-current": active ? "page" as const : undefined,
    "aria-label": item.label,
    title: item.label,
    className: cn("h-10 w-full justify-start gap-2.5 px-2.5 text-sm", active && "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"),
    variant: "ghost" as const,
  };
  return item.href
    ? <Button {...props} asChild><Link href={item.href} onNavigate={() => onActivate(item)}>{content}</Link></Button>
    : <Button {...props} type="button" onClick={() => onActivate(item)}>{content}</Button>;
}

function NavigationGroup({
  group, activeItem, open, toggle, onActivate,
}: { group: AppShellGroup; activeItem?: string; open: boolean; toggle: () => void; onActivate: (item: AppShellLink) => void }) {
  const id = useId();
  const containsActive = group.items.some((item) => item.id === activeItem);
  return (
    <li>
      <Button
        type="button"
        variant="ghost"
        data-shell-item
        className={cn("h-10 w-full justify-start gap-2.5 px-2.5", !open && containsActive && "bg-sidebar-accent font-semibold")}
        aria-label={group.label}
        title={group.label}
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
      >
        <span className="grid size-5 shrink-0 place-items-center [&_svg]:size-[17px]" aria-hidden="true">{group.icon}</span>
        <span className="truncate" data-shell-label>{group.label}</span>
        <ChevronRight data-shell-label aria-hidden="true" className={cn("ml-auto text-muted-foreground", open && "rotate-90")} />
      </Button>
      <ul id={id} hidden={!open} data-shell-nested className="my-1 ml-5 space-y-0.5 border-l border-sidebar-border pl-2">
        {group.items.map((item) => <li key={item.id}><NavigationRow item={item} active={item.id === activeItem} onActivate={onActivate} /></li>)}
      </ul>
    </li>
  );
}

function Sidebar({
  brand, navigation, activeItem, footer, openGroups, onGroupChange, onActivate,
}: Pick<AppShellProps, "brand" | "navigation" | "activeItem" | "footer"> & {
  openGroups: Record<string, boolean>;
  onGroupChange: (id: string, open: boolean) => void;
  onActivate: (item: AppShellLink) => void;
}) {
  const identity = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground [&_svg]:size-[18px]" aria-hidden="true">
        {brand.logo ?? <Layers3 />}
      </span>
      <span data-shell-label className="min-w-0">
        <span className="block truncate text-sm font-semibold leading-tight">{brand.name}</span>{" "}
        {brand.workspace && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{brand.workspace}</span>}
      </span>
    </>
  );
  const identityClass = "flex min-h-12 w-full items-center gap-2.5 rounded-lg px-2.5 text-left";
  return (
    <div className="flex h-full min-h-0 flex-col gap-4 bg-sidebar text-sidebar-foreground">
      <div className="shrink-0 px-3 pt-3">
        {brand.href
          ? <Link data-shell-identity href={brand.href} aria-label={[brand.name, brand.workspace].filter(Boolean).join(" ")} title={brand.name} className={identityClass}>{identity}</Link>
          : <div data-shell-identity className={identityClass}>{identity}</div>}
      </div>
      <nav aria-label="Workspace navigation" className="min-h-0 flex-1 overflow-y-auto px-3 pb-2">
        <ul className="space-y-1">
          {navigation.map((item) => {
            if (!("items" in item)) {
              return <li key={item.id}><NavigationRow item={item} active={item.id === activeItem} onActivate={onActivate} /></li>;
            }
            const open = openGroups[item.id] ?? (item.defaultOpen || item.items.some((child) => child.id === activeItem));
            return <NavigationGroup key={item.id} group={item} activeItem={activeItem} open={open} toggle={() => onGroupChange(item.id, !open)} onActivate={onActivate} />;
          })}
        </ul>
      </nav>
      {footer && <div className="mt-auto shrink-0 border-t border-sidebar-border p-3">{footer}</div>}
    </div>
  );
}

export function AppShell({ brand, section, title, navigation, activeItem, onNavigate, actions, footer, children, className }: AppShellProps) {
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>("auto");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "system" as const);
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(wideViewport).matches, () => true);
  const expanded = sidebarMode === "expanded" || (sidebarMode === "auto" && wide);
  const sidebarId = useId();
  const mainId = useId();
  const shellRef = useRef<HTMLDivElement>(null);

  // Cached routes can keep a hidden shell mounted after navigation.
  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    shell.dataset.shellActive = "";
    return () => { delete shell.dataset.shellActive; };
  }, []);

  useEffect(() => {
    const media = window.matchMedia(desktopViewport);
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setMobileOpen(false);
    }
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  const sidebar = {
    brand, navigation, activeItem, footer, openGroups,
    onGroupChange: (id: string, open: boolean) => setOpenGroups((current) => ({ ...current, [id]: open })),
    onActivate: (item: AppShellLink) => {
      setMobileOpen(false);
      onNavigate?.(item.id);
    },
  };

  return (
    <ThemePortal.Provider value={portal}>
      <div ref={shellRef} data-shell-theme={theme} data-shell-sidebar-mode={sidebarMode} className={cn("app-shell flex h-dvh overflow-hidden bg-background text-foreground print:block print:h-auto print:overflow-visible", className)}>
        <a href={`#${mainId}`} className="sr-only z-40 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 print:hidden">Skip to content</a>
        <aside id={sidebarId} data-shell-sidebar className="hidden h-full shrink-0 border-r border-sidebar-border md:block print:hidden">
          <Sidebar {...sidebar} />
        </aside>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col print:block">
          <header className="relative z-20 flex h-16 min-w-0 shrink-0 items-center gap-2 border-b bg-background px-4 sm:gap-3 sm:px-6 print:hidden">
            <Button type="button" variant="outline" size="icon" onClick={() => setSidebarMode(expanded ? "rail" : "expanded")}
              aria-expanded={expanded} aria-controls={sidebarId} aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"} className={cn(iconButton, "hidden md:inline-flex")}>
              {expanded ? <PanelLeft aria-hidden="true" /> : <PanelLeftOpen aria-hidden="true" />}
            </Button>
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button type="button" variant="outline" size="icon" aria-label="Open navigation" className={cn(iconButton, "md:hidden")}>
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" container={portal} aria-describedby={undefined}
                className="data-[side=left]:w-[min(19rem,calc(100vw-2rem))] gap-0 bg-sidebar data-open:fade-in-100 data-closed:fade-out-100 data-[side=left]:data-open:slide-in-from-left-full data-[side=left]:data-closed:slide-out-to-left-full">
                <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
                <Sidebar {...sidebar} />
              </SheetContent>
            </Sheet>
            <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-2.5 text-sm">
              {section && <>
                {section.href
                  ? <Link className="hidden truncate text-muted-foreground hover:text-foreground sm:block" href={section.href}>{section.label}</Link>
                  : <span className="hidden truncate text-muted-foreground sm:block">{section.label}</span>}
                <ChevronRight aria-hidden="true" className="hidden size-3.5 shrink-0 text-muted-foreground sm:block" />
              </>}
              <span aria-current="page" className="truncate font-semibold">{title}</span>
            </nav>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
            <ThemeMenu theme={theme} container={portal} />
          </header>
          <main id={mainId} tabIndex={-1} className="min-h-0 min-w-0 flex-1 overflow-auto overscroll-none outline-none print:overflow-visible">{children}</main>
        </div>
        <div ref={setPortal} className="print:hidden" data-shell-portal />
      </div>
    </ThemePortal.Provider>
  );
}
