import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid } from "@/components/ProductCard";
import { PaginationControls } from "@/components/PaginationControls";
import { getProductsPage } from "@/lib/shopify";
import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Search finds | ALLFINDS",
  description: "Search the latest everyday finds from ALLFINDS.",
  robots: { index: false, follow: true },
  alternates: siteUrl ? { canonical: new URL("/search", siteUrl).toString() } : undefined,
};

export default function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  return (
    <main className="min-h-screen bg-[#FAFAF7] px-6 py-14 text-[#141414]">
      <div className="mx-auto max-w-[1240px]">
        <p className="text-[10px] font-black tracking-[0.2em]">FIND YOUR NEXT FAVOURITE</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.06em]">Search finds</h1>
        <div className="mt-9"><Suspense fallback={<p className="text-sm text-[#66665F]">Looking for good finds…</p>}><SearchResults searchParams={searchParams} /></Suspense></div>
      </div>
    </main>
  );
}

async function SearchResults({ searchParams }: { searchParams: Promise<{ q?: string | string[]; after?: string | string[]; before?: string | string[] }> }) {
  await connection();
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const after = typeof params.after === "string" ? params.after : undefined;
  const before = typeof params.before === "string" ? params.before : undefined;
  const result = query ? await getProductsPage({ first: 24, query, after, before }) : null;
  const pageHref = (key: "after" | "before", cursor: string) => {
    const search = new URLSearchParams({ q: query, [key]: cursor });
    return `/search?${search.toString()}`;
  };
  return (
    <>
      <form action="/search" className="mb-9 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">Search products</label>
        <input id="q" name="q" type="search" defaultValue={query} placeholder="What are you looking for?" className="min-w-0 flex-1 rounded-lg border border-black/15 bg-white px-4 py-3 text-sm" />
        <button className="bg-[#141414] px-5 py-3 text-sm font-bold text-white">Search</button>
      </form>
      {!query ? <p className="text-sm text-[#66665F]">Search the latest ALLFINDS products.</p> : result?.error ? (
        <p role="alert" className="rounded-xl bg-[#E9E9E1] p-8 text-sm">Search results could not be loaded. <Link href={`/search?q=${encodeURIComponent(query)}`} className="font-bold underline">Try again</Link>.</p>
      ) : (
        <>
          <ProductGrid products={result?.nodes || []} />
          <PaginationControls
            previousHref={result?.pageInfo.hasPreviousPage && result.pageInfo.startCursor ? pageHref("before", result.pageInfo.startCursor) : undefined}
            nextHref={result?.pageInfo.hasNextPage && result.pageInfo.endCursor ? pageHref("after", result.pageInfo.endCursor) : undefined}
          />
        </>
      )}
    </>
  );
}
