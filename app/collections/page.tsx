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
  return <Suspense fallback={<main className="min-h-screen animate-pulse bg-[#FAFAF7]" />}><CollectionsContent searchParams={searchParams} /></Suspense>;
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
    <main className="min-h-screen bg-[#FAFAF7] px-6 py-14 text-[#141414]">
      <div className="mx-auto max-w-[1240px]">
        <p className="text-[10px] font-black tracking-[0.2em]">SHOP YOUR MOOD</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] md:text-5xl">Curated for you</h1>
        {result.error ? (
          <p role="alert" className="mt-9 rounded-xl bg-[#E9E9E1] p-8 text-sm">Collections could not be loaded. <Link className="font-bold underline" href="/collections">Try again</Link>.</p>
        ) : (
          <>
            <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Link href="/collections/all" className="flex min-h-52 items-end justify-between rounded-xl bg-[#D8F36A] p-5 font-bold">All finds <span>↗</span></Link>
              {result.nodes.map((collection) => (
                <Link href={`/collections/${collection.handle}`} key={collection.id} className="relative flex min-h-52 items-end justify-between overflow-hidden rounded-xl bg-[#E9E9E1] p-5 font-bold transition hover:bg-[#D8F36A]">
                  {collection.image && <Image src={collection.image.url} alt={collection.image.altText || ""} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover opacity-40" />}
                  <span className="relative">{collection.title}</span><span className="relative">↗</span>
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
