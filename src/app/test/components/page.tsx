import type { Metadata } from "next";
import { WorkspaceComponentsPreview } from "@/demo/workspace-components/preview";

export const metadata: Metadata = { title: "Workspace components | Ceramica CRM" };

export default function ComponentsPage() {
  return <WorkspaceComponentsPreview />;
}
