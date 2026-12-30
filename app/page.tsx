
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import { CampaignHero } from "@/components/CampaignHero";
import { ProductRail } from "@/components/ProductRail";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ProductCard } from "@/components/ProductCard";
import { defaultHomepageContent, getCollectionProductsPage, getFaqItems, getHomepageContent, getProductsPage, type HomepageContent, type ShopifyFaqItem } from "@/lib/shopify";

function ProductGridFallback() {
  return (
    <div className="mt-9" aria-label="Loading ALLFINDS products">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-[4/5] bg-[#EDEBE4]" />
            <div className="mt-4 h-4 w-3/4 bg-[#EDEBE4]" />
            <div className="mt-2 h-4 w-1/3 bg-[#EDEBE4]" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function TrendingProducts({ content }: { content: HomepageContent }) {
  await connection();
  const collectionHandle = content.trendingCollectionHandle;
  if (!collectionHandle) return null;

  const result = await getCollectionProductsPage(collectionHandle, undefined, undefined, content.trendingProductsLimit);
  const unavailable = result.products.error;
  const products = result.products.nodes;
  const companion = products.length === 1 ? await getProductsPage({ first: 5 }) : null;
  const more = companion?.nodes.filter(product => product.id !== products[0]?.id).slice(0, 4) || [];
  if (!result.collection && !unavailable) {
    return (
      <div role="alert" className="border border-[#E4E1D9] bg-[#EDEBE4] p-8 sm:p-10">
        <h3 className="font-serif text-xl">This edit is being refreshed.</h3>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#E4E1D9] pb-5">
        <div>
          {content.trendingEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.trendingEyebrow}</p>}
          <h2 className="mt-3 text-4xl font-bold tracking-[-0.055em] sm:text-5xl">{content.trendingTitle || result.collection?.title}</h2>
          {content.trendingDescription && <p className="mt-3 max-w-2xl text-sm leading-7 text-black/60">{content.trendingDescription}</p>}
        </div>
        {!unavailable && content.trendingViewAllLabel && (
          <Link href={content.trendingViewAllHref} className="inline-flex items-center gap-3 rounded-full border border-[#171714]/20 bg-white px-5 py-3 text-xs font-bold tracking-wide outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
            {content.trendingViewAllLabel} <span aria-hidden="true" className="af-arrow" />
          </Link>
        )}
      </div>

      {unavailable ? (
        <div role="alert" className="mt-8 border border-[#E4E1D9] bg-[#F8F7F3] p-6 sm:p-8">
          <h3 className="font-serif text-xl">This selection is temporarily unavailable.</h3>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 border border-[#E4E1D9] bg-[#F8F7F3] p-8 sm:p-10">
          <h3 className="font-serif text-xl">This selection is being refreshed.</h3>
        </div>
      ) : (
        <div className={more.length ? "af-trending-composition" : ""}>
          <ProductRail label={content.trendingTitle || "Trending"}>{products.map((product) => <ProductCard key={product.id} product={product} />)}</ProductRail>
          {more.length > 0 && <div className="af-trending-companion"><h3>More finds to explore</h3><ProductRail label="More finds to explore">{more.map(product => <ProductCard key={product.id} product={product} />)}</ProductRail></div>}
        </div>
      )}
    </>
  );
}

async function NewArrivalsPreview({ content }: { content: HomepageContent }) {
  await connection();
  const result = await getProductsPage({ first: content.newArrivalsProductsLimit, sortKey: "CREATED_AT", reverse: true });

  return (
    <section aria-labelledby="new-arrivals-heading" className="af-section mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#E4E1D9] pb-5">
        <div>
          {content.newArrivalsEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.newArrivalsEyebrow}</p>}
          <h2 id="new-arrivals-heading" className="mt-3 text-4xl font-bold tracking-[-0.055em] sm:text-5xl">{content.newArrivalsTitle}</h2>
          {content.newArrivalsDescription && <p className="mt-3 max-w-2xl text-sm leading-7 text-black/60">{content.newArrivalsDescription}</p>}
        </div>
        {content.newArrivalsViewAllLabel && (
          <Link href={content.newArrivalsViewAllHref} className="inline-flex items-center gap-3 rounded-full border border-[#171714]/20 bg-white px-5 py-3 text-xs font-bold tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
            {content.newArrivalsViewAllLabel} <span aria-hidden="true" className="af-arrow" />
          </Link>
        )}
      </div>
      {result.error ? (
        <p role="alert" className="mt-8 border border-[#E4E1D9] bg-[#EDEBE4] p-6 text-sm">New arrivals could not be loaded right now.</p>
      ) : result.nodes.length > 0 ? (
        <ProductRail label={content.newArrivalsTitle}>{result.nodes.map((product) => <ProductCard key={product.id} product={product} />)}</ProductRail>
      ) : (
        <p className="mt-8 text-sm text-black/60">There are no new finds to show right now.</p>
      )}
    </section>
  );
}

async function FaqPreview({ content }: { content: HomepageContent }) {
  let items: ShopifyFaqItem[];
  try {
    items = await getFaqItems();
  } catch (error) {
    console.error("Homepage FAQ content unavailable.", error);
    return (
      <section aria-labelledby="faq-heading" className="af-section mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
        <h2 id="faq-heading" className="text-4xl font-bold tracking-[-0.055em] sm:text-5xl">{content.faqTitle}</h2>
        <p role="alert" className="mt-6 text-sm text-black/60">FAQ content is temporarily unavailable.</p>
      </section>
    );
  }
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="faq-heading" className="af-section mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          {content.faqEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.faqEyebrow}</p>}
          <h2 id="faq-heading" className="mt-3 text-4xl font-bold tracking-[-0.055em] sm:text-5xl">{content.faqTitle}</h2>
        </div>
        <Link href={content.faqViewAllHref} className="inline-flex items-center gap-3 rounded-full border border-[#171714]/20 bg-white px-5 py-3 text-xs font-bold tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
          {content.faqViewAllLabel} <span aria-hidden="true" className="af-arrow" />
        </Link>
      </div>
      <div className="mt-8">
        <FaqAccordion items={items.slice(0, 4)} />
      </div>
    </section>
  );
}

export default function Home() {
  return <Suspense fallback={<HomeLoading />}><HomeContent /></Suspense>;
}

function HomeLoading() {
  return (
    <main className="min-h-screen animate-pulse bg-[#F8F7F3] text-[#171714]">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-14">
        <div className="flex flex-col justify-center">
          <div className="h-3 w-36 bg-[#EDEBE4]" />
          <div className="mt-8 h-48 max-w-xl bg-[#EDEBE4]" />
          <div className="mt-7 h-12 w-52 bg-[#EDEBE4]" />
        </div>
        <div className="aspect-[4/3] bg-[#EDEBE4] lg:aspect-auto lg:min-h-[600px]" />
      </div>
    </main>
  );
}

async function HomeContent() {
  await connection();
  let content = defaultHomepageContent;
  try {
    content = await getHomepageContent();
  } catch {
    console.warn("Homepage content unavailable; using ALLFINDS defaults.");
  }
  return (
    <main className="af-home">
      {content.heroVisible && <CampaignHero content={content} />}

      {content.trendingVisible && (
        <section id="trending" className="af-section mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
          <Suspense fallback={<ProductGridFallback />}><TrendingProducts content={content} /></Suspense>
        </section>
      )}

      {content.categoriesVisible && (
      <section id="categories" className="af-section mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            {content.categoriesEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.categoriesEyebrow}</p>}
            <h2 className="mt-3 text-4xl font-bold tracking-[-0.055em] sm:text-5xl">{content.categoriesTitle}</h2>
          </div>
          {content.categoriesViewAllLabel && (
            <Link href={content.categoriesViewAllHref} className="inline-flex items-center gap-3 rounded-full border border-[#171714]/20 bg-white px-5 py-3 text-xs font-bold tracking-wide outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
              {content.categoriesViewAllLabel} <span aria-hidden="true" className="af-arrow" />
            </Link>
          )}
        </div>

        <div className="af-bento mt-6 grid grid-cols-2 gap-3">
          {content.categories.map((category) => {
            const image = category.image;
            return (
            <Link
              href={category.href}
              key={`${category.number}-${category.name}`}
              className="af-category group relative isolate flex min-h-[210px] items-end overflow-hidden rounded-2xl bg-[#373A31] text-white outline-none focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-4 sm:min-h-[285px] lg:min-h-[310px]"
            >
              <div className="absolute inset-0 -z-10 overflow-hidden">
                {image ? <Image src={image.url} alt={image.altText || ""} fill sizes="(max-width: 1023px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" /> : <div className="h-full bg-[radial-gradient(ellipse_at_top_right,#687451,#24291F)]" aria-hidden="true" />}
              </div>
              <div className="af-category-shade absolute inset-0 -z-10" aria-hidden="true" />
              <div className="flex w-full items-end justify-between gap-2 p-4 sm:p-5">
                <h3 className="max-w-[11ch] text-lg font-bold leading-tight tracking-tight sm:text-2xl">{category.name}</h3>
                <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[#171714] transition group-hover:bg-[#C6FF00] sm:h-11 sm:w-11"><span className="af-arrow" /></span>
              </div>
            </Link>
          );
          })}
        </div>
      </section>
      )}

      {content.newArrivalsVisible && (
        <Suspense fallback={<ProductGridFallback />}>
          <NewArrivalsPreview content={content} />
        </Suspense>
      )}

      {content.promotionsVisible && content.banners.length > 0 && (
        <section aria-label="Shopify promotions" className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
          <div className="space-y-5">
            {content.banners.map((banner, index) => {
              const dark = Boolean(banner.image) || index % 2 === 0;
              return (
                <article
                  key={`${banner.title}-${index}`}
                  className={`group relative isolate overflow-hidden rounded-3xl ${banner.image ? "grid md:grid-cols-[0.9fr_1.1fr]" : "af-campaign"} ${dark ? "bg-[#171714] text-white" : "bg-[#EDEBE4] text-[#171714]"}`}
                >
                  <div className={`relative z-10 flex flex-col justify-center ${banner.image ? "min-h-[300px] p-7 sm:p-10 lg:p-14" : "min-h-[245px] p-7 sm:p-12 lg:p-14"}`}>
                    <p className={`text-[9px] font-semibold tracking-[0.22em] ${dark ? "text-[#C6FF00]" : "text-black/50"}`}>THE ALLFINDS EDIT</p>
                    <h2 className="mt-5 max-w-[16ch] text-[clamp(2.6rem,5.4vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.045em]">{banner.title}</h2>
                    {banner.body && <p className={`mt-5 max-w-xl text-sm leading-7 ${dark ? "text-white/65" : "text-black/60"}`}>{banner.body}</p>}
                    {banner.label && (
                      <Link
                        href={banner.href}
                        className={`mt-8 inline-flex w-fit items-center gap-8 rounded-full px-6 py-3 text-sm font-bold outline-none focus-visible:ring-2 ${dark ? "bg-[#C6FF00] text-[#171714] focus-visible:ring-white" : "bg-[#171714] text-white focus-visible:ring-[#171714]"}`}
                      >
                        {banner.label}<span aria-hidden="true" className="af-arrow" />
                      </Link>
                    )}
                  </div>
                  {banner.image && (
                    <div className="relative min-h-[260px] overflow-hidden bg-[#EDEBE4] md:min-h-[420px]">
                      <Image
                        src={banner.image.url}
                        alt={banner.image.altText || banner.title}
                        fill
                        sizes="(max-width: 767px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {content.brandStoryVisible && (
        <section id="about" className="border-y border-[#E4E1D9] bg-[#EDEBE4]">
          <div className={`mx-auto grid max-w-[1440px] ${content.brandStoryImage ? "md:grid-cols-[1.05fr_0.95fr]" : ""}`}>
            <div className="px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
              <h2 className="mt-3 max-w-[18ch] text-4xl font-bold tracking-[-0.055em] sm:text-5xl">{content.brandStoryHeading}</h2>
              <p className="mt-5 max-w-3xl text-sm leading-7 text-black/65">{content.brandStoryDescription}</p>
              {content.brandStoryButtonLabel && (
                <Link href={content.brandStoryButtonHref} className="mt-7 inline-flex items-center gap-3 rounded-full border border-[#171714]/20 bg-white px-5 py-3 text-xs font-bold tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                  {content.brandStoryButtonLabel} <span aria-hidden="true" className="af-arrow" />
                </Link>
              )}
            </div>
            {content.brandStoryImage && (
              <div className="relative min-h-[280px] bg-[#E4E1D9] md:min-h-full">
                <Image src={content.brandStoryImage.url} alt={content.brandStoryImage.altText || content.brandStoryHeading} fill sizes="(max-width: 767px) 100vw, 50vw" className="object-cover" />
              </div>
            )}
          </div>
        </section>
      )}

      {content.promisesVisible && content.promises.length > 0 && (
        <section className="af-section mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            {content.promisesEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.promisesEyebrow}</p>}
            {content.promisesTitle && <h2 className="mt-3 text-4xl font-bold tracking-[-0.055em] sm:text-5xl">{content.promisesTitle}</h2>}
            {content.promisesDescription && <p className="mt-4 text-sm leading-7 text-black/65">{content.promisesDescription}</p>}
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3 md:gap-8">
            {content.promises.map((promise, index) => (
              <article key={`${promise.title}-${index}`} className="rounded-2xl border border-[#E4E1D9] bg-white p-6">
                {promise.icon && <span aria-hidden="true" className="text-xl text-black/50">{promise.icon}</span>}
                <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.02em]">{promise.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-black/60">{promise.description}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="af-care-strip" aria-label="Customer care">
        <Link href="/pages/shipping-policy"><span aria-hidden="true" className="af-arrow" /><strong>Shipping & delivery</strong><small>Explore our shipping information</small></Link>
        <Link href="/pages/returns-refunds"><span aria-hidden="true" className="af-care-icon">↺</span><strong>Returns & refunds</strong><small>Read our return information</small></Link>
        <Link href="/pages/contact"><span aria-hidden="true" className="af-care-icon">?</span><strong>Here to help</strong><small>Contact our customer care team</small></Link>
      </section>
      {content.faqPreviewVisible && <Suspense fallback={null}><FaqPreview content={content} /></Suspense>}
    </main>
  );
}
