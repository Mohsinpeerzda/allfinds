import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "ALLFINDS | Good finds. Better everyday.",
  description: "Trending discoveries and everyday essentials, thoughtfully found.",
  metadataBase: siteUrl ?? undefined,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
