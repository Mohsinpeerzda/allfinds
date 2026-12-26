import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PaginationControls } from "@/components/PaginationControls";
import { ProductGrid } from "@/components/ProductCard";
import { getCollectionByHandle, getCollectionProductsPage, getProductsPage, type ShopifyCollectionSummary } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";

export default function CollectionPage({ params, searchParams }: { params: Promise<{ handle: string }>; searchParams: Promise<{ after?: string | string[]; before?: string | string[] }> }) {
  return <Suspense fallback={<div className="min-h-[60vh] animate-pulse bg-[#F8F7F3]" />}><CollectionContent params={params} searchParams={searchParams} /></Suspense>;
}

async function CollectionContent({ params, searchParams }: { params: Promise<{ handle: string }>; searchParams: Promise<{ after?: string | string[]; before?: string | string[] }> }) {
  await connection();
  const [{ handle }, pageParams] = await Promise.all([params, searchParams]);
  const after = typeof pageParams.after === "string" ? pageParams.after : undefined;
  const before = typeof pageParams.before === "string" ? pageParams.before : undefined;
  const all = handle === "all";
  let result;
  let collection: ShopifyCollectionSummary | null = null;
  if (all) {
    result = await getProductsPage({ first: 24, after, before });
  } else {
    const response = await getCollectionProductsPage(handle, after, before);
    collection = response.collection;
    result = response.products;
  }
  if (!all && !collection && !result.error) notFound();
  const base = `/collections/${handle}`;
  const previousHref = result.pageInfo.hasPreviousPage && result.pageInfo.startCursor ? `${base}?before=${encodeURIComponent(result.pageInfo.startCursor)}` : undefined;
  const nextHref = result.pageInfo.hasNextPage && result.pageInfo.endCursor ? `${base}?after=${encodeURIComponent(result.pageInfo.endCursor)}` : undefined;
  const title = all ? "All finds" : collection?.title || handle;

  return (
    <main className="bg-[#F8F7F3] px-5 py-14 text-[#171714] sm:px-8 sm:py-20">
      <div className="mx-auto max-w-[1240px]">
        <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">{all ? "THE EVERYDAY EDIT" : "CURATED FOR YOU"}</p>
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-[-0.05em] sm:text-6xl">{title}</h1>
        {!all && collection?.description && <p className="mt-4 max-w-2xl text-sm leading-7 text-black/60">{collection.description}</p>}
        <div className="mt-9">
          {result.error ? (
            <p role="alert" className="border border-[#E4E1D9] bg-[#EDEBE4] p-8 text-sm">Products could not be loaded. <Link className="font-semibold underline underline-offset-4" href={base}>Try again</Link>.</p>
          ) : <ProductGrid products={result.nodes} />}
        </div>
        {!result.error && <PaginationControls previousHref={previousHref} nextHref={nextHref} />}
      </div>
    </main>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  const collection = handle === "all" ? null : await getCollectionByHandle(handle);
  const title = handle === "all" ? "All finds" : collection?.title ?? handle;
  const description = collection?.seo?.description?.trim() || (handle === "all"
    ? "Explore every good find in the ALLFINDS edit."
    : collection?.description || `Explore ${title}, thoughtfully picked by ALLFINDS.`);
  const siteUrl = getSiteUrl();
  return {
    title: `${collection?.seo?.title?.trim() || title} | ALLFINDS`,
    description: description.slice(0, 160),
    alternates: siteUrl ? { canonical: new URL(`/collections/${handle}`, siteUrl).toString() } : undefined,
  };
}
