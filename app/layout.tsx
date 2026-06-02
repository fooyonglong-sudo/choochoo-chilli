import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.choochoochilli.com"),
  title: {
    default: "ChooChoo Chilli | Homemade Chilli Jars, Bento Sets & Catering",
    template: "%s | ChooChoo Chilli",
  },
  description:
    "Homemade chilli jars, bento sets, and catering in Singapore. Order ChooChoo Chilli online for family meals, gatherings, and small-batch chilli.",
  applicationName: "ChooChoo Chilli",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.svg", type: "image/svg+xml", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    url: "https://www.choochoochilli.com",
    siteName: "ChooChoo Chilli",
    title: "ChooChoo Chilli | Homemade Chilli Jars, Bento Sets & Catering",
    description:
      "Homemade chilli jars, bento sets, and catering in Singapore for family meals, gatherings, and celebrations.",
    images: [
      {
        url: "/menu/gallery/52_Nasi_Lemak_Bento.jpeg",
        width: 1200,
        height: 900,
        alt: "ChooChoo Chilli homemade bento set",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ChooChoo Chilli | Homemade Chilli Jars, Bento Sets & Catering",
    description: "Homemade chilli jars, bento sets, and catering in Singapore.",
    images: ["/menu/gallery/52_Nasi_Lemak_Bento.jpeg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "FoodEstablishment",
  name: "ChooChoo Chilli",
  url: "https://www.choochoochilli.com",
  logo: "https://www.choochoochilli.com/icon.svg",
  image: "https://www.choochoochilli.com/menu/gallery/52_Nasi_Lemak_Bento.jpeg",
  description:
    "Homemade chilli jars, bento sets, and catering in Singapore for family meals, gatherings, and celebrations.",
  servesCuisine: ["Singaporean", "Home-cooked food", "Chilli jars", "Bento sets"],
  areaServed: "Singapore",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+65-9657-0688",
    contactType: "customer service",
    areaServed: "SG",
    availableLanguage: ["English", "Chinese"],
  },
  sameAs: ["https://www.facebook.com/choochoochilli/", "https://www.instagram.com/choochoochilli/"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }}
        />
        <SiteShell>{children}</SiteShell>
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
      </body>
    </html>
  );
}
