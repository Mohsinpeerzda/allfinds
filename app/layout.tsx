import type { Metadata } from "next";
import { Suspense } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getSiteSettings } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/manrope";
import "./globals.css";

const siteUrl = getSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: settings.metadataTitle,
    description: settings.metadataDescription,
    metadataBase: siteUrl ?? undefined,
    alternates: siteUrl ? { canonical: siteUrl } : undefined,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <a
          href="#main-content"
          className="sr-only z-50 bg-[#C6FF00] px-4 py-3 text-sm font-semibold text-[#171714] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div id="main-content" tabIndex={-1} className="flex-1 outline-none">{children}</div>
        <Suspense fallback={null}><SiteFooter /></Suspense>
      </body>
    </html>
  );
}
