import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaginationControls } from "@/components/PaginationControls";
import { ProductGrid } from "@/components/ProductCard";
import { getCollectionProductsPage, getHomepageContent } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export async function generateMetadata(): Promise<Metadata> {
  const homepage = await getHomepageContent();
  return {
    title: `${homepage.trendingTitle || "Trending"} | ALLFINDS`,
    description: homepage.trendingDescription || "Explore the products selected for the ALLFINDS Trending edit.",
    robots: { index: Boolean(homepage.trendingCollectionHandle), follow: true },
    alternates: siteUrl ? { canonical: new URL("/trending", siteUrl).toString() } : undefined,
  };
}

type Params = { after?: string | string[]; before?: string | string[] };

export default function TrendingPage({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <Suspense fallback={<main className="min-h-[60vh] animate-pulse bg-[#F8F7F3]" />}>
      <TrendingContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TrendingContent({ searchParams }: { searchParams: Promise<Params> }) {
  await connection();
  const [{ after: rawAfter, before: rawBefore }, homepage] = await Promise.all([searchParams, getHomepageContent()]);
  const after = typeof rawAfter === "string" ? rawAfter : undefined;
  const before = typeof rawBefore === "string" ? rawBefore : undefined;
  const handle = homepage.trendingCollectionHandle;
  const result = handle ? await getCollectionProductsPage(handle, after, before) : null;

  return (
    <main className="bg-[#F8F7F3] px-5 py-14 text-[#171714] sm:px-8 sm:py-20">
      <div className="mx-auto max-w-[1240px]">
        {homepage.trendingEyebrow && <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">{homepage.trendingEyebrow}</p>}
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-[-0.05em] sm:text-6xl">{homepage.trendingTitle || result?.collection?.title || "Trending"}</h1>
        {homepage.trendingDescription && <p className="mt-4 max-w-2xl text-sm leading-7 text-black/60">{homepage.trendingDescription}</p>}
        {!handle ? (
          <p className="mt-8 border border-[#E4E1D9] bg-[#EDEBE4] p-8 text-sm leading-6 text-black/65">
            Our curated selection is being refreshed. Explore <Link href="/collections" className="font-semibold underline underline-offset-4">all collections</Link> in the meantime.
          </p>
        ) : result?.products.error ? (
          <p role="alert" className="mt-8 border border-[#E4E1D9] bg-[#EDEBE4] p-8 text-sm">
            This selection could not be loaded. <Link href="/trending" className="font-semibold underline underline-offset-4">Try again</Link>.
          </p>
        ) : !result?.collection ? (
          <p role="alert" className="mt-8 border border-[#E4E1D9] bg-[#EDEBE4] p-8 text-sm">
            The selected Shopify collection is unavailable. Please review the `trending_collection` reference in the homepage content.
          </p>
        ) : (
          <>
            {!homepage.trendingDescription && result.collection.description && <p className="mt-4 max-w-2xl text-sm leading-7 text-black/60">{result.collection.description}</p>}
            <div className="mt-9"><ProductGrid products={result.products.nodes} /></div>
            {!result.products.error && (
              <PaginationControls
                previousHref={result.products.pageInfo.hasPreviousPage && result.products.pageInfo.startCursor ? `/trending?before=${encodeURIComponent(result.products.pageInfo.startCursor)}` : undefined}
                nextHref={result.products.pageInfo.hasNextPage && result.products.pageInfo.endCursor ? `/trending?after=${encodeURIComponent(result.products.pageInfo.endCursor)}` : undefined}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
