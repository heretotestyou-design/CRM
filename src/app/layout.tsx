import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ceramica | Owner Control Center",
  description: "CRM workspace for tile companies",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
