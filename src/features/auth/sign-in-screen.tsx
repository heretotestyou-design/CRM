"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Grid2X2, Moon, Sun } from "lucide-react";
import DotGrid from "@/components/backgrounds/dot-grid";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { salesSampleAccount } from "./sample-account";
import { signInSalesSample } from "./sample-actions";
import styles from "./sign-in.module.css";

export function SignInScreen() {
  const [dark, setDark] = useState(true);
  const [email, setEmail] = useState<string>(salesSampleAccount.email);
  const [password, setPassword] = useState<string>(salesSampleAccount.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, submit, pending] = useActionState(signInSalesSample, null);
  const PasswordIcon = showPassword ? EyeOff : Eye;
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
            <CardDescription className="text-[0.9375rem] leading-relaxed">Try the Sales Person workspace with the sample account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={submit} className="space-y-5" aria-describedby="sample-sign-in">
              <div className="space-y-2">
                <label htmlFor="work-email" className="text-sm font-medium">Sample email</label>
                <Input id="work-email" name="email" type="email" autoComplete="off" required value={email} onChange={(event) => setEmail(event.target.value)} className={styles.field} />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">Sample password</label>
                <div className="relative">
                  <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="off" required value={password} onChange={(event) => setPassword(event.target.value)} className={`${styles.field} pr-12!`} />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 size-12 text-muted-foreground"
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    <PasswordIcon aria-hidden="true" />
                  </Button>
                </div>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={pending} className="h-12 w-full justify-center gap-2">
                {pending ? "Signing in…" : "Sign in"} <ArrowRight aria-hidden="true" data-icon="inline-end" />
              </Button>
              <p id="sample-sign-in" className={styles.availability}>
                <span>
                  Sample account. Use <strong>{salesSampleAccount.email}</strong> and <strong>{salesSampleAccount.password}</strong>.
                </span>
              </p>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
