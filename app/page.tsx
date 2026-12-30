
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ProductGrid, formatPrice } from "@/components/ProductCard";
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
          <h2 className="mt-3 font-serif text-4xl font-normal tracking-[-0.045em] sm:text-5xl">{content.trendingTitle || result.collection?.title}</h2>
          {content.trendingDescription && <p className="mt-3 max-w-2xl text-sm leading-7 text-black/60">{content.trendingDescription}</p>}
        </div>
        {!unavailable && content.trendingViewAllLabel && (
          <Link href={content.trendingViewAllHref} className="inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-xs font-semibold tracking-[0.04em] outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
            {content.trendingViewAllLabel} <span aria-hidden="true">↗</span>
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
      ) : products.length === 1 ? (
        <Link href={`/products/${products[0].handle}`} className="group mt-7 grid overflow-hidden rounded-2xl border border-[#E4E1D9] bg-white outline-none focus-visible:ring-2 focus-visible:ring-[#171714] sm:grid-cols-2">
          <div className="relative aspect-[5/4] bg-[#EDEBE4] sm:max-h-[380px]">
            {products[0].featuredImage ? <Image src={products[0].featuredImage.url} alt={products[0].featuredImage.altText || products[0].title} fill sizes="(max-width: 639px) 100vw, 50vw" className="object-contain p-5 transition duration-500 group-hover:scale-[1.03]" /> : <div className="grid h-full place-items-center font-serif text-3xl">ALLFINDS.</div>}
          </div>
          <div className="flex min-w-0 flex-col justify-center p-6 sm:p-10 lg:p-14">
            <h3 className="font-serif text-2xl leading-tight tracking-tight sm:text-4xl">{products[0].title}</h3>
            <p className="mt-4 text-xl font-semibold">{formatPrice(products[0].priceRange.minVariantPrice.amount, products[0].priceRange.minVariantPrice.currencyCode)}</p>
            {!products[0].availableForSale && <p className="mt-2 text-sm text-black/60">Sold out</p>}
            <span className="mt-6 inline-flex w-fit items-center gap-8 rounded-full bg-[#C8F500] px-6 py-3 text-sm font-bold">View product <span aria-hidden="true">↗</span></span>
          </div>
        </Link>
      ) : (
        <div className="mt-8">
          <ProductGrid products={products} />
        </div>
      )}
    </>
  );
}

async function NewArrivalsPreview({ content }: { content: HomepageContent }) {
  await connection();
  const result = await getProductsPage({ first: content.newArrivalsProductsLimit, sortKey: "CREATED_AT", reverse: true });

  return (
    <section aria-labelledby="new-arrivals-heading" className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#E4E1D9] pb-5">
        <div>
          {content.newArrivalsEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.newArrivalsEyebrow}</p>}
          <h2 id="new-arrivals-heading" className="mt-3 font-serif text-4xl font-normal tracking-[-0.045em] sm:text-5xl">{content.newArrivalsTitle}</h2>
          {content.newArrivalsDescription && <p className="mt-3 max-w-2xl text-sm leading-7 text-black/60">{content.newArrivalsDescription}</p>}
        </div>
        {content.newArrivalsViewAllLabel && (
          <Link href={content.newArrivalsViewAllHref} className="inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-xs font-semibold tracking-[0.04em] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
            {content.newArrivalsViewAllLabel} <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
      {result.error ? (
        <p role="alert" className="mt-8 border border-[#E4E1D9] bg-[#EDEBE4] p-6 text-sm">New arrivals could not be loaded right now.</p>
      ) : result.nodes.length > 0 ? (
        <div className="mt-8"><ProductGrid products={result.nodes} /></div>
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
      <section aria-labelledby="faq-heading" className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        <h2 id="faq-heading" className="font-serif text-4xl tracking-[-0.045em] sm:text-5xl">{content.faqTitle}</h2>
        <p role="alert" className="mt-6 text-sm text-black/60">FAQ content is temporarily unavailable.</p>
      </section>
    );
  }
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="faq-heading" className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          {content.faqEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.faqEyebrow}</p>}
          <h2 id="faq-heading" className="mt-3 font-serif text-4xl tracking-[-0.045em] sm:text-5xl">{content.faqTitle}</h2>
        </div>
        <Link href={content.faqViewAllHref} className="inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-xs font-semibold tracking-[0.04em] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
          {content.faqViewAllLabel} <span aria-hidden="true">↗</span>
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
    <main className="bg-[#F8F7F3] text-[#171714]">
      {content.heroVisible && (
        <section className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-8 sm:pt-7 lg:px-12">
          <div className="grid overflow-hidden rounded-[1.5rem] bg-[#EDEBE4] lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex min-w-0 flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:px-12 xl:px-16">
            {content.heroEyebrow && <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.heroEyebrow}</p>}
            <h1 className="max-w-[15ch] whitespace-pre-line text-balance break-words font-serif text-[clamp(2.8rem,5.5vw,5.8rem)] font-normal leading-[0.94] tracking-[-0.055em]">
              {content.heroTitle}
            </h1>

            {content.heroDescription && (
              <p className="mt-6 max-w-[32rem] text-[14px] leading-7 text-black/65 sm:mt-8 sm:text-base sm:leading-8">
                {content.heroDescription}
              </p>
            )}

            {content.heroButtonLabel && (
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link
                  href={content.heroButtonHref}
                  className="inline-flex min-h-14 w-full items-center justify-between gap-10 rounded-full bg-[#171714] px-7 text-sm font-semibold text-white outline-none transition-colors hover:bg-[#C8F500] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-4 sm:w-auto"
                >
                  <span>{content.heroButtonLabel}</span>
                  <span aria-hidden="true" className="text-base">↗</span>
                </Link>
                {content.heroButtonHref !== "/collections/all" && <Link href="/collections/all" className="text-sm font-semibold underline decoration-black/30 underline-offset-4 hover:decoration-black focus-visible:ring-2 focus-visible:ring-[#171714]">Explore all finds</Link>}
              </div>
            )}
          </div>

          <div className="relative isolate aspect-[5/4] overflow-hidden bg-[#EDEBE4] lg:aspect-auto lg:min-h-[490px] xl:min-h-[530px]">
            {content.heroImage ? (
              <Image
                src={content.heroImage.url}
                alt={content.heroImage.altText || "ALLFINDS featured collection"}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 90vw, 58vw"
                preload
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-[#E8E5DC]" aria-hidden="true" />
            )}
            {(content.heroCardTitle || content.heroCardImage) && (
              <div className="absolute bottom-4 left-4 flex max-w-[min(22rem,calc(100%-2rem))] items-center gap-4 rounded-xl bg-white/95 p-3 shadow-sm sm:bottom-6 sm:left-6 sm:p-4">
                {content.heroCardImage && (
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden bg-[#EDEBE4] sm:h-16 sm:w-16">
                    <Image src={content.heroCardImage.url} alt={content.heroCardImage.altText || ""} fill sizes="64px" className="object-cover" />
                  </span>
                )}
                {content.heroCardTitle && <p className="whitespace-pre-line font-serif text-lg leading-tight sm:text-xl">{content.heroCardTitle}</p>}
              </div>
            )}
          </div>
          </div>
        </section>
      )}

      {content.categoriesVisible && (
      <section id="categories" className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            {content.categoriesEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.categoriesEyebrow}</p>}
            <h2 className="mt-3 font-serif text-4xl font-normal tracking-[-0.045em] sm:text-5xl">{content.categoriesTitle}</h2>
          </div>
          {content.categoriesViewAllLabel && (
            <Link href={content.categoriesViewAllHref} className="inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-xs font-semibold tracking-[0.04em] outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
              {content.categoriesViewAllLabel} <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {content.categories.map((category) => {
            const image = category.image;
            return (
            <Link
              href={category.href}
              key={`${category.number}-${category.name}`}
              className="group overflow-hidden rounded-2xl border border-[#E4E1D9] bg-white outline-none transition hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-4"
            >
              <div className="relative aspect-[5/4] overflow-hidden bg-[#EDEBE4]">
                {image ? <Image src={image.url} alt={image.altText || ""} fill sizes="(max-width: 1023px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" /> : <div className="grid h-full place-items-center font-serif text-3xl text-black/35">AF.</div>}
              </div>
              <div className="flex min-h-[72px] items-center justify-between gap-2 p-3 sm:p-4">
                <h3 className="text-sm font-semibold leading-tight sm:text-base">{category.name}</h3>
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EDEBE4] transition group-hover:bg-[#C8F500]">↗</span>
              </div>
            </Link>
          );
          })}
        </div>
      </section>
      )}

      {content.trendingVisible && (
      <section id="trending" className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        <Suspense fallback={<ProductGridFallback />}>
          <TrendingProducts content={content} />
        </Suspense>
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
                  className={`group overflow-hidden rounded-3xl ${banner.image ? "grid md:grid-cols-[0.9fr_1.1fr]" : ""} ${dark ? "bg-[#171714] text-white" : "bg-[#EDEBE4] text-[#171714]"}`}
                >
                  <div className={`flex flex-col justify-center ${banner.image ? "min-h-[300px] p-7 sm:p-10 lg:p-14" : "min-h-[245px] p-7 sm:p-12 lg:p-14"}`}>
                    <p className={`text-[9px] font-semibold tracking-[0.22em] ${dark ? "text-[#C8F500]" : "text-black/50"}`}>THE ALLFINDS EDIT</p>
                    <h2 className="mt-5 max-w-[16ch] font-serif text-[clamp(2.6rem,5.4vw,4.6rem)] font-normal leading-[0.98] tracking-[-0.045em]">{banner.title}</h2>
                    {banner.body && <p className={`mt-5 max-w-xl text-sm leading-7 ${dark ? "text-white/65" : "text-black/60"}`}>{banner.body}</p>}
                    {banner.label && (
                      <Link
                        href={banner.href}
                        className={`mt-8 inline-flex w-fit items-center gap-8 border-b pb-2 text-xs font-semibold tracking-[0.04em] outline-none focus-visible:ring-2 ${dark ? "border-[#C8F500] text-[#C8F500] focus-visible:ring-[#C8F500]" : "border-black/30 text-[#171714] focus-visible:ring-[#171714]"}`}
                      >
                        {banner.label}<span aria-hidden="true">↗</span>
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
              <h2 className="mt-3 max-w-[18ch] font-serif text-4xl tracking-[-0.045em] sm:text-5xl">{content.brandStoryHeading}</h2>
              <p className="mt-5 max-w-3xl text-sm leading-7 text-black/65">{content.brandStoryDescription}</p>
              {content.brandStoryButtonLabel && (
                <Link href={content.brandStoryButtonHref} className="mt-7 inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-xs font-semibold tracking-[0.04em] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                  {content.brandStoryButtonLabel} <span aria-hidden="true">↗</span>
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
        <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
          <div className="max-w-2xl">
            {content.promisesEyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-black/60">{content.promisesEyebrow}</p>}
            {content.promisesTitle && <h2 className="mt-3 font-serif text-4xl tracking-[-0.045em] sm:text-5xl">{content.promisesTitle}</h2>}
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

      {content.faqPreviewVisible && <Suspense fallback={null}><FaqPreview content={content} /></Suspense>}
    </main>
  );
}
