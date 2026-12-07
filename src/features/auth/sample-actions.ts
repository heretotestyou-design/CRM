"use server";

import { redirect } from "next/navigation";
import { salesSampleAccount, salesSampleRoute } from "./sample-account";
import { setSalesSampleSession } from "./sample-session";

export async function signInSalesSample(_previousError: string | null, form: FormData) {
  const email = form.get("email");
  const password = form.get("password");

  if (typeof email !== "string" || email.trim().toLowerCase() !== salesSampleAccount.email || password !== salesSampleAccount.password) {
    return "Use the sample email and password shown below.";
  }

  await setSalesSampleSession(true);
  redirect(salesSampleRoute);
}

export async function signOutSalesSample() {
  await setSalesSampleSession(false);
  redirect("/sign-in");
}
