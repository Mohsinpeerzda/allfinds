import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { getHomepageContent } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "The Edit | ALLFINDS",
  description: "Explore current ALLFINDS campaigns and curated collections.",
  alternates: siteUrl ? { canonical: new URL("/the-edit", siteUrl).toString() } : undefined,
};

export default async function TheEditPage() {
  await connection();
  const content = await getHomepageContent();
  const categories = content.categories.filter((category, index, allCategories) =>
    category.collectionHandle !== "all" &&
    allCategories.findIndex((item) => item.collectionHandle === category.collectionHandle) === index,
  );

  return (
    <main className="bg-[#F8F7F3] text-[#171714]">
      <header className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
        <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">ALLFINDS / DISCOVERY</p>
        <h1 className="mt-4 font-serif text-6xl tracking-[-0.055em] sm:text-7xl">The Edit</h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-black/60">Campaigns and collections, selected from the ALLFINDS shop.</p>
      </header>

      {content.banners.length > 0 ? (
        <section aria-label="Shopify campaigns" className="mx-auto max-w-[1440px] space-y-5 px-5 pb-12 sm:px-8 sm:pb-16 lg:px-12">
          {content.banners.map((banner, index) => (
            <article key={`${banner.title}-${index}`} className="grid overflow-hidden border border-[#E4E1D9] bg-[#EDEBE4] md:grid-cols-[0.9fr_1.1fr]">
              <div className="flex min-h-[300px] flex-col justify-center p-7 sm:p-10 lg:p-14">
                <p className="text-[9px] font-semibold tracking-[0.2em] text-black/45">THE ALLFINDS EDIT</p>
                <h2 className="mt-5 max-w-[16ch] font-serif text-[clamp(2.6rem,5.4vw,4.6rem)] leading-[0.98] tracking-[-0.045em]">{banner.title}</h2>
                {banner.body && <p className="mt-5 max-w-xl text-sm leading-7 text-black/60">{banner.body}</p>}
                {banner.label && (
                  <Link href={banner.href} className="mt-8 inline-flex w-fit items-center gap-4 border-b border-black/35 pb-2 text-[9px] font-semibold uppercase tracking-[0.15em] outline-none hover:border-black focus-visible:ring-2 focus-visible:ring-[#171714]">
                    {banner.label} <span aria-hidden="true">↗</span>
                  </Link>
                )}
              </div>
              <div className="relative min-h-[260px] bg-[#E4E1D9] md:min-h-[420px]">
                {banner.image && <Image src={banner.image.url} alt={banner.image.altText || banner.title} fill sizes="(max-width: 767px) 100vw, 55vw" className="object-cover" />}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <p className="mx-auto max-w-[1440px] px-5 pb-12 text-sm text-black/55 sm:px-8 lg:px-12">There are no published campaigns right now.</p>
      )}

      <section aria-labelledby="edit-collections-title" className="border-y border-[#E4E1D9] bg-[#EDEBE4]">
        <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">SHOP THE COLLECTIONS</p>
              <h2 id="edit-collections-title" className="mt-3 font-serif text-4xl tracking-[-0.045em] sm:text-5xl">Curated for everyday</h2>
            </div>
            <Link href="/collections/all" className="border-b border-black/35 pb-2 text-[9px] font-semibold uppercase tracking-[0.15em] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
              View all products <span aria-hidden="true">↗</span>
            </Link>
          </div>
          {categories.length ? (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {categories.map((category) => (
                <Link key={`${category.collectionHandle}-${category.name}`} href={`/collections/${category.collectionHandle}`} className="group relative flex aspect-[4/5] items-end overflow-hidden bg-[#E4E1D9] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                  {category.image && <Image src={category.image.url} alt="" fill sizes="(max-width: 1023px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />}
                  {category.image && <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#171714]/75 to-transparent" />}
                  <span className={`relative z-10 flex w-full items-end justify-between gap-3 p-4 font-serif text-base sm:p-6 sm:text-xl ${category.image ? "text-white" : "text-[#171714]"}`}>
                    {category.name}<span aria-hidden="true" className="font-sans text-lg text-[#C8F500]">↗</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-8 border-t border-[#171714]/15 pt-6 text-sm text-black/55">Curated collections have not been published yet.</p>
          )}
        </div>
      </section>
    </main>
  );
}
