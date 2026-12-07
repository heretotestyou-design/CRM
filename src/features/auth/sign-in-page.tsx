import type { Metadata } from "next";
import { SignInScreen } from "./sign-in-screen";

export const metadata: Metadata = {
  title: "Ceramica CRM | Sign in",
  description: "The CRM workspace for tile businesses.",
  alternates: { canonical: "/" },
};

export default function SignInPage() {
  return <SignInScreen />;
}
