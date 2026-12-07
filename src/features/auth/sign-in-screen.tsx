"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Grid2X2, LockKeyhole, Moon, Sun } from "lucide-react";
import DotGrid from "@/components/backgrounds/dot-grid";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import styles from "./sign-in.module.css";

export function SignInScreen() {
  const [dark, setDark] = useState(true);
  return (
    <div className={`${styles.screen} ${dark ? "dark" : ""} relative isolate flex min-h-dvh flex-col overflow-hidden bg-background text-foreground`}>
      <div aria-hidden="true" className={styles.glow} />
      <div aria-hidden="true" className={styles.grid}>
        <DotGrid
          dotSize={2}
          gap={24}
          baseColor={dark ? "#ad8d77" : "#98745c"}
          activeColor={dark ? "#f7c9a4" : "#855438"}
          proximity={132}
          strength={0.42}
          bounce={0.16}
          glow={0.12}
          opacity={dark ? 0.5 : 0.46}
          intro={false}
          clickShock={false}
          dpr={1.5}
        />
      </div>

      <header className={styles.header}>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className={`${styles.mark} grid size-10 place-items-center rounded-[0.7rem] border`}>
            <Grid2X2 aria-hidden="true" className="size-[1.125rem]" strokeWidth={2} />
          </span>
          <span className="text-lg font-semibold tracking-[-0.035em]">
            Ceramica <span className="ml-0.5 text-xs font-medium tracking-[0.09em] text-muted-foreground">CRM</span>
          </span>
        </Link>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className={styles.themeButton}
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          onClick={() => setDark((current) => !current)}
        >
          <Sun aria-hidden="true" strokeWidth={1.7} className={styles.sun} />
          <Moon aria-hidden="true" strokeWidth={1.7} className={styles.moon} />
        </Button>
      </header>

      <main className={styles.layout}>
        <section aria-labelledby="sign-in-headline" className={styles.hero}>
          <h1 id="sign-in-headline" className={styles.headline}>
            <span className="block">CRM for</span>
            <span className={styles.accent}>tile empires.</span>
          </h1>
          <p className={styles.description}>
            From the first site visit to the final delivery. Keep your showroom, sales team, and stock in sync.
          </p>
        </section>

        <Card className={`${styles.card} w-full max-w-[30rem] gap-7 [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(9)]`}>
          <CardHeader className="gap-2">
            <h2 className="text-[1.85rem] leading-tight font-semibold tracking-[-0.045em]">Sign in</h2>
            <CardDescription className="text-[0.9375rem] leading-relaxed">Use your work email to access your workspace.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <fieldset disabled aria-describedby="sign-in-availability" className="min-w-0 space-y-5">
              <legend className="sr-only">Workspace credentials</legend>
              <div className="space-y-2">
                <label htmlFor="work-email" className="text-sm font-medium">Work email</label>
                <Input id="work-email" type="email" autoComplete="username" placeholder="you@company.com" className={styles.field} />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">Password</label>
                <Input id="password" type="password" autoComplete="current-password" placeholder="Your password" className={styles.field} />
              </div>
              <Button type="button" disabled className="mt-1 h-12 w-full justify-center gap-2 disabled:opacity-75">
                Sign in <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Button>
            </fieldset>
            <p id="sign-in-availability" className={styles.availability}>
              <LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.7} />
              Workspace sign-in is being set up.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
