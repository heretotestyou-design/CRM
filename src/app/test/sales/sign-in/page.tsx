import type { Metadata } from "next";
import { SignIn } from "@/demo/auth/sign-in";

export const metadata: Metadata = {
  title: "Sign in | Ceramica CRM",
  description: "The Ceramica Sales Person sign-in preview.",
};

export default function SalesSignInPage() {
  return <SignIn />;
}
