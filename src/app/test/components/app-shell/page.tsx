import type { Metadata } from "next";
import { AppShellPreview } from "@/demo/app-shell/preview";

export const metadata: Metadata = {
  title: "App Shell preview | Ceramica CRM",
  description: "Preview the reusable App Shell and its responsive loading states.",
};

export default function Page() {
  return <AppShellPreview />;
}
