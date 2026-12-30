import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaginationControls } from "@/components/PaginationControls";
import { getCollectionsPage } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();
export const metadata: Metadata = {
  title: "Collections | ALLFINDS",
  description: "Shop thoughtfully picked collections for everyday life.",
  alternates: siteUrl ? { canonical: new URL("/collections", siteUrl).toString() } : undefined,
};

type Params = { after?: string | string[]; before?: string | string[] };

export default function CollectionsPage({ searchParams }: { searchParams: Promise<Params> }) {
  return <Suspense fallback={<main className="min-h-[60vh] animate-pulse bg-[#F8F7F3]" />}><CollectionsContent searchParams={searchParams} /></Suspense>;
}

async function CollectionsContent({ searchParams }: { searchParams: Promise<Params> }) {
  await connection();
  const params = await searchParams;
  const after = typeof params.after === "string" ? params.after : undefined;
  const before = typeof params.before === "string" ? params.before : undefined;
  const result = await getCollectionsPage(after, before);
  const previousHref = result.pageInfo.hasPreviousPage && result.pageInfo.startCursor
    ? `/collections?before=${encodeURIComponent(result.pageInfo.startCursor)}` : undefined;
  const nextHref = result.pageInfo.hasNextPage && result.pageInfo.endCursor
    ? `/collections?after=${encodeURIComponent(result.pageInfo.endCursor)}` : undefined;

  return (
    <main className="bg-[#F8F7F3] px-5 py-14 text-[#171714] sm:px-8 sm:py-20">
      <div className="mx-auto max-w-[1240px]">
        <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">SHOP YOUR MOOD</p>
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-[-0.05em] sm:text-6xl">Curated for you</h1>
        {result.error ? (
          <p role="alert" className="mt-9 border border-[#E4E1D9] bg-[#EDEBE4] p-8 text-sm">Collections could not be loaded. <Link className="font-semibold underline underline-offset-4" href="/collections">Try again</Link>.</p>
        ) : (
          <>
            <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Link href="/collections/all" className="group flex min-h-64 items-end justify-between rounded-2xl bg-[#171714] p-5 font-serif text-2xl text-white outline-none transition-colors hover:bg-[#C6FF00] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2">All finds <span aria-hidden="true" className="font-sans text-base">↗</span></Link>
              {result.nodes.map((collection) => (
                <Link href={`/collections/${collection.handle}`} key={collection.id} className="group relative flex min-h-64 items-end justify-between overflow-hidden rounded-2xl bg-[#EDEBE4] p-5 outline-none focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2">
                  {collection.image && <Image src={collection.image.url} alt={collection.image.altText || ""} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />}
                  {collection.image && <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#171714]/75 via-[#171714]/10 to-transparent" />}
                  <span className={`relative z-10 max-w-[16ch] font-serif text-2xl leading-tight ${collection.image ? "text-white" : "text-[#171714]"}`}>{collection.title}</span><span aria-hidden="true" className="relative z-10 text-xl text-[#C6FF00]">↗</span>
                </Link>
              ))}
            </div>
            {result.nodes.length === 0 && <p className="mt-8 text-sm text-[#66665F]">No collections are available right now.</p>}
            <PaginationControls previousHref={previousHref} nextHref={nextHref} />
          </>
        )}
      </div>
    </main>
  );
}
