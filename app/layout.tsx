import type { Metadata } from "next";
import { Suspense } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "ALLFINDS | Good finds. Better everyday.",
  description: "Thoughtfully selected products that make everyday living more convenient, stylish and enjoyable.",
  metadataBase: siteUrl ?? undefined,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <a
          href="#main-content"
          className="sr-only z-50 bg-[#C8F500] px-4 py-3 text-sm font-semibold text-[#171714] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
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
