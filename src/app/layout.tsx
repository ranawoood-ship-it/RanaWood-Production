import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import Script from "next/script";
import { getSiteSettings } from "@/lib/db";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    ),
    title: settings.seo_title || `${settings.company_name} | ${settings.tagline}`,
    description: settings.seo_description,
    icons: {
      icon: settings.favicon_url || settings.logo_url || "/media/brand/logo.jpg",
      apple: settings.logo_url || "/media/brand/logo.jpg",
    },
    openGraph: {
      title: settings.seo_title || settings.company_name,
      description: settings.seo_description,
      images: [settings.logo_url || "/media/brand/logo.jpg"],
      type: "website",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSiteSettings();
  const gaId = settings.ga_measurement_id?.trim();

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0B0B0B] text-[#F5F2EA] antialiased">
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}
        {children}
      </body>
    </html>
  );
}
