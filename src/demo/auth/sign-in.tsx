"use client";

import Link from "next/link";
import { Layers3 } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type SignInMode = "password" | "otp" | "reset";

const copy = {
  password: { title: "Sign in", submit: "Sign in" },
  otp: { title: "Sign in with OTP", submit: "Send code" },
  reset: { title: "Reset password", submit: "Request reset" },
};

const inputClass = "h-11 rounded-md border-[#cececa] bg-white px-3 text-base placeholder:text-[#62625e]";

export function SignIn() {
  const [mode, setMode] = useState<SignInMode>("password");
  const [identifier, setIdentifier] = useState("");
  const [identifierError, setIdentifierError] = useState("");
  const [feedback, setFeedback] = useState("");
  const identifierInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);
  const { title, submit } = copy[mode];

  function changeMode(nextMode: SignInMode) {
    setMode(nextMode);
    setIdentifierError("");
    setFeedback("");
    identifierInput.current?.focus();
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const account = identifier.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account);
    const isPhone = /^\+?[\d ().-]+$/.test(account) && /^\d{7,15}$/.test(account.replace(/\D/g, ""));
    if (!isEmail && !isPhone) {
      setIdentifierError("Enter a valid mobile number or email address.");
      setFeedback("");
      identifierInput.current?.focus();
      return;
    }

    setIdentifierError("");
    const messages = {
      password: "The sign-in form passed validation. Account authentication is unavailable in this preview.",
      otp: "The sign-in code request passed validation. Code delivery is unavailable in this preview.",
      reset: "The password reset request passed validation. Reset delivery is unavailable in this preview.",
    };
    setFeedback(messages[mode]);
    if (passwordInput.current) passwordInput.current.value = "";
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-[#efefec] px-4 py-8 text-[#2b2b2b]">
      <Card className="w-full max-w-[420px] gap-4 rounded-lg border border-[#d5d5d0] py-6 text-inherit shadow-sm ring-0 sm:py-8">
        <CardHeader className="gap-4 px-6 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg bg-[#d9d9d4]" aria-hidden="true">
              <Layers3 className="size-5" />
            </span>
            <span className="text-lg font-bold">Ceramica CRM</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {mode === "otp" && <p className="text-sm text-[#62625e]">Enter your mobile number or email to request a one-time code.</p>}
          {mode === "reset" && <p className="text-sm text-[#62625e]">Enter the mobile number or email on your account.</p>}
        </CardHeader>
        <CardContent className="px-6 sm:px-8">
          <form onSubmit={submitForm} className="grid gap-4">
            <div className="grid gap-1.5">
              <label htmlFor="sign-in-identifier" className="text-sm font-medium">Mobile number or email</label>
              <Input
                ref={identifierInput}
                id="sign-in-identifier"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="98427 xxxxx"
                required
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setIdentifierError("");
                  setFeedback("");
                }}
                aria-invalid={Boolean(identifierError)}
                aria-describedby={identifierError ? "sign-in-identifier-error" : undefined}
                className={inputClass}
              />
              {identifierError && <p id="sign-in-identifier-error" role="alert" className="text-sm text-red-800">{identifierError}</p>}
            </div>
            {mode === "password" && (
              <>
                <div className="grid gap-1.5">
                  <label htmlFor="sign-in-password" className="text-sm font-medium">Password</label>
                  <Input ref={passwordInput} id="sign-in-password" type="password" autoComplete="current-password" placeholder="••••••••" required className={inputClass} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <Button type="button" variant="link" className="h-auto min-h-8 px-0" onClick={() => changeMode("reset")}>Forgot password?</Button>
                  <Button type="button" variant="link" className="h-auto min-h-8 px-0" onClick={() => changeMode("otp")}>Sign in with OTP instead</Button>
                </div>
              </>
            )}
            <Button type="submit" className="h-11 w-full rounded-md bg-[#2b2b2b] font-semibold hover:bg-[#40403d]">{submit}</Button>
            {mode !== "password" && (
              <Button type="button" variant="link" className="mx-auto h-auto min-h-8 px-0" onClick={() => changeMode("password")}>Back to sign in</Button>
            )}
            {feedback && <p role="status" className="rounded-md bg-[#efefec] p-3 text-sm">{feedback}</p>}
            <p className="text-sm text-[#62625e]">Design preview. Use sample details.</p>
            <Button asChild variant="outline" className="h-10 w-full rounded-md">
              <Link href="/test/sales">Open Sales Person preview</Link>
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
