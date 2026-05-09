import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChooChoo Chilli",
  description: "Heritage chilli jars and catering, built as a scalable ecommerce POC.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SiteShell>{children}</SiteShell>
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
      </body>
    </html>
  );
}
