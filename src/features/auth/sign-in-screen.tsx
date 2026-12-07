"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Grid2X2, Info, Moon, Sun } from "lucide-react";
import DotGrid from "@/components/backgrounds/dot-grid";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import styles from "./sign-in.module.css";

export function SignInScreen() {
  const [dark, setDark] = useState(true);
  const ThemeIcon = dark ? Sun : Moon;

  return (
    <div className={`${styles.screen} ${dark ? "dark" : ""} relative isolate flex min-h-dvh flex-col overflow-hidden bg-background text-foreground`}>
      <div aria-hidden="true" className={styles.glow} />
      <div aria-hidden="true" className={styles.grid}>
        <DotGrid
          dotSize={2}
          gap={21}
          baseColor={dark ? "#b68c79" : "#845646"}
          activeColor={dark ? "#ffc5a5" : "#973f24"}
          proximity={125}
          strength={0.55}
          bounce={0.28}
          glow={0.2}
          opacity={dark ? 0.5 : 0.38}
          intro={false}
          clickShock={false}
          dpr={1.5}
        />
      </div>

      <header className="mx-auto flex w-full max-w-[92rem] items-center justify-between px-6 pt-7 sm:px-10 sm:pt-10 lg:px-16">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className={`${styles.mark} grid size-10 place-items-center rounded-[0.72rem] border`}>
            <Grid2X2 aria-hidden="true" className="size-[1.15rem]" strokeWidth={2.25} />
          </span>
          <span className="text-lg font-semibold tracking-tight">Ceramica <span className="font-normal text-muted-foreground">CRM</span></span>
        </Link>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-11 rounded-xl bg-card/75 transition-none"
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          onClick={() => setDark(!dark)}
        >
          <ThemeIcon aria-hidden="true" />
        </Button>
      </header>

      <main className="mx-auto grid w-full max-w-[92rem] flex-1 content-center items-center gap-9 px-6 pt-13 pb-12 sm:gap-12 sm:px-10 sm:pt-16 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(21rem,27rem)] lg:gap-14 lg:px-16 lg:pb-24 xl:gap-24">
        <section aria-labelledby="sign-in-headline" className="max-w-2xl">
          <h1 id="sign-in-headline" className="text-[clamp(2.75rem,6.1vw,6rem)] leading-[0.98] font-semibold tracking-[-0.065em] text-balance">
            <span className="block">CRM for</span>
            <span className={styles.accent}>tile empires.</span>
          </h1>
          <p className="mt-5 max-w-[30rem] text-base leading-relaxed text-muted-foreground sm:mt-7 sm:text-lg lg:text-xl">
            From the first site visit to the final delivery. Keep your showroom, sales team, and stock in sync.
          </p>
        </section>

        <Card className={`${styles.card} w-full max-w-[32rem] gap-7 rounded-[1.4rem] [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)] lg:justify-self-end`}>
          <CardHeader className="gap-2">
            <h2 className="text-[1.7rem] leading-tight font-semibold tracking-[-0.035em]">Sign in</h2>
            <CardDescription className="text-[0.9375rem] leading-relaxed">Use your work email to access your workspace.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <fieldset disabled aria-describedby="sign-in-availability" className="space-y-5">
              <legend className="sr-only">Workspace credentials</legend>
              <div className="space-y-2">
                <label htmlFor="work-email" className="text-sm font-medium">Work email</label>
                <Input id="work-email" type="email" autoComplete="username" placeholder="you@company.com" className={styles.field} />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">Password</label>
                <Input id="password" type="password" autoComplete="current-password" placeholder="Your password" className={styles.field} />
              </div>
              <Button type="button" disabled className="h-11 w-full justify-center gap-2 transition-none disabled:opacity-70">
                Sign in <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Button>
            </fieldset>
            <p id="sign-in-availability" className="flex items-start gap-2.5 border-t pt-4 text-sm leading-relaxed text-muted-foreground">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              Workspace sign-in is being set up.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
