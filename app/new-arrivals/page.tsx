import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaginationControls } from "@/components/PaginationControls";
import { ProductGrid } from "@/components/ProductCard";
import { getProductsPage } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "New Arrivals | ALLFINDS",
  description: "Discover the latest products added to ALLFINDS.",
  alternates: siteUrl ? { canonical: new URL("/new-arrivals", siteUrl).toString() } : undefined,
};

type Params = { after?: string | string[]; before?: string | string[] };

export default function NewArrivalsPage({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <Suspense fallback={<main className="min-h-[60vh] animate-pulse bg-[#F8F7F3]" />}>
      <NewArrivalsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewArrivalsContent({ searchParams }: { searchParams: Promise<Params> }) {
  await connection();
  const params = await searchParams;
  const after = typeof params.after === "string" ? params.after : undefined;
  const before = typeof params.before === "string" ? params.before : undefined;
  const result = await getProductsPage({ first: 24, after, before, sortKey: "CREATED_AT", reverse: true });
  const pageHref = (direction: "after" | "before", cursor: string) =>
    `/new-arrivals?${direction}=${encodeURIComponent(cursor)}`;

  return (
    <main className="bg-[#F8F7F3] px-5 py-14 text-[#171714] sm:px-8 sm:py-20">
      <div className="mx-auto max-w-[1240px]">
        <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">JUST ADDED</p>
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-[-0.05em] sm:text-6xl">New Arrivals</h1>
        <p className="mt-4 max-w-xl text-sm leading-7 text-black/60">The latest additions to the ALLFINDS collection, newest first.</p>
        <div className="mt-9">
          {result.error ? (
            <p role="alert" className="border border-[#E4E1D9] bg-[#EDEBE4] p-8 text-sm">
              New arrivals could not be loaded. <Link className="font-semibold underline underline-offset-4" href="/new-arrivals">Try again</Link>.
            </p>
          ) : (
            <ProductGrid products={result.nodes} />
          )}
        </div>
        {!result.error && (
          <PaginationControls
            previousHref={result.pageInfo.hasPreviousPage && result.pageInfo.startCursor ? pageHref("before", result.pageInfo.startCursor) : undefined}
            nextHref={result.pageInfo.hasNextPage && result.pageInfo.endCursor ? pageHref("after", result.pageInfo.endCursor) : undefined}
          />
        )}
      </div>
    </main>
  );
}
