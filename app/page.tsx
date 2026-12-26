
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ProductGrid } from "@/components/ProductCard";
import { defaultHomepageContent, getCollectionProductsPage, getFaqItems, getHomepageContent, type ShopifyFaqItem } from "@/lib/shopify";
import { supportEmail } from "@/lib/customer-pages";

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

async function TrendingProducts({ collectionHandle }: { collectionHandle: string | null }) {
  await connection();
  if (!collectionHandle) {
    return (
      <div className="border border-[#E4E1D9] bg-[#EDEBE4] p-8 sm:p-10">
        <h3 className="font-serif text-xl">A considered selection is on its way.</h3>
        <p className="mt-2 text-sm text-black/60">The Trending collection has not been selected in Shopify yet.</p>
      </div>
    );
  }

  const result = await getCollectionProductsPage(collectionHandle);
  const unavailable = result.products.error;
  const products = result.products.nodes;
  if (!result.collection && !unavailable) {
    return (
      <div role="alert" className="border border-[#E4E1D9] bg-[#EDEBE4] p-8 sm:p-10">
        <h3 className="font-serif text-xl">The selected Trending collection is unavailable.</h3>
        <p className="mt-2 text-sm text-black/60">Please review the collection reference in the homepage Shopify content.</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[#E4E1D9] pb-5">
        <div>
          <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">SHOPIFY-CURATED SELECTION</p>
          <h2 className="mt-3 font-serif text-4xl font-normal tracking-[-0.045em] sm:text-5xl">{result.collection?.title || "Trending finds"}</h2>
        </div>
        {!unavailable && products.length > 0 && (
          <Link href="/trending" className="inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-[9px] font-semibold tracking-[0.16em] outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
            VIEW THE SELECTION <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>

      {unavailable ? (
        <div role="alert" className="mt-8 border border-[#E4E1D9] bg-[#F8F7F3] p-6 sm:p-8">
          <h3 className="font-serif text-xl">This selection is temporarily unavailable.</h3>
          <p className="mt-2 text-sm text-black/60">Please try again shortly.</p>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 border border-[#E4E1D9] bg-[#F8F7F3] p-8 sm:p-10">
          <h3 className="font-serif text-xl">No products are in this selection right now.</h3>
          <p className="mt-2 text-sm text-black/60">Explore all finds to see the full collection.</p>
          <Link href="/collections/all" className="mt-5 inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-[9px] font-semibold tracking-[0.16em] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">EXPLORE ALL FINDS <span aria-hidden="true">↗</span></Link>
        </div>
      ) : (
        <div className="mt-8">
          <ProductGrid products={products} />
        </div>
      )}
    </>
  );
}

async function FaqPreview() {
  let items: ShopifyFaqItem[];
  try {
    items = await getFaqItems();
  } catch (error) {
    console.error("Homepage FAQ content unavailable.", error);
    return (
      <section aria-labelledby="faq-heading" className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <h2 id="faq-heading" className="font-serif text-4xl tracking-[-0.045em] sm:text-5xl">Frequently asked questions</h2>
        <p role="alert" className="mt-6 text-sm text-black/60">FAQ content is temporarily unavailable.</p>
      </section>
    );
  }
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="faq-heading" className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">A LITTLE MORE TO KNOW</p>
          <h2 id="faq-heading" className="mt-3 font-serif text-4xl tracking-[-0.045em] sm:text-5xl">Frequently asked questions</h2>
        </div>
        <Link href="/pages/faq" className="inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-[9px] font-semibold tracking-[0.16em] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
          VISIT THE HELP CENTRE <span aria-hidden="true">↗</span>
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
      <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:px-12 lg:py-10">
        <div className="flex min-w-0 flex-col justify-center py-6 lg:py-12">
          <p className="mb-6 flex items-center gap-3 text-[9px] font-semibold tracking-[0.22em] text-black/55 sm:mb-8">
            <span className="h-px w-8 bg-[#C8F500]" aria-hidden="true" />
            {content.heroEyebrow}
          </p>

          <h1 className="max-w-[11ch] whitespace-pre-line text-balance break-normal font-serif text-[clamp(3.4rem,6.4vw,6.75rem)] font-normal leading-[0.94] tracking-[-0.055em]">
            {content.heroTitle}
          </h1>

          <p className="mt-6 max-w-[32rem] text-[14px] leading-7 text-black/65 sm:mt-8 sm:text-base sm:leading-8">
            {content.heroDescription}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href={content.heroButtonHref}
              className="inline-flex min-h-14 w-full items-center justify-between gap-12 bg-[#171714] px-6 text-[10px] font-semibold tracking-[0.14em] text-white outline-none transition-colors hover:bg-[#C8F500] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-4 sm:w-auto"
            >
              <span>{content.heroButtonLabel}</span>
              <span aria-hidden="true" className="text-base">↗</span>
            </Link>
          </div>
        </div>

        <div className="relative isolate aspect-[4/3] overflow-hidden bg-[#EDEBE4] sm:aspect-[5/4] lg:aspect-auto lg:min-h-[600px] xl:min-h-[660px]">
          {content.heroImage ? (
            <Image
              src={content.heroImage.url}
              alt={content.heroImage.altText || "ALLFINDS featured collection"}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 90vw, 58vw"
              preload
              className="hero-image-reveal object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,#ffffff_0%,#edebe4_44%,#e4e1d9_100%)]" aria-hidden="true">
              <div className="absolute left-[12%] top-[15%] h-[68%] aspect-square rounded-full border border-black/10" />
              <div className="absolute left-[24%] top-[26%] h-[46%] aspect-square rounded-full border-[18px] border-[#C8F500]/70 sm:border-[26px]" />
              <div className="absolute right-[10%] top-[12%] font-serif text-[clamp(5rem,15vw,12rem)] font-semibold leading-none tracking-[-0.12em] text-black/5">AF.</div>
            </div>
          )}
          {content.heroImage && <div className="absolute inset-0 bg-gradient-to-t from-[#171714]/60 via-transparent to-transparent" aria-hidden="true" />}
          <div className={`absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-6 sm:p-8 lg:p-10 ${content.heroImage ? "text-white" : "text-[#171714]"}`}>
            <p className="max-w-[18rem] font-serif text-[clamp(1.5rem,3vw,2.5rem)] leading-[0.98] tracking-[-0.035em]">
              {content.heroCardTitle.split("\n").map((line, index) => (
                <span key={`${line}-${index}`} className="block">{line}</span>
              ))}
            </p>
            <span className="text-4xl font-semibold tracking-[-0.1em] text-[#C8F500] sm:text-5xl">AF.</span>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">A FEW PLACES TO START</p>
            <h2 className="mt-3 font-serif text-4xl font-normal tracking-[-0.045em] sm:text-5xl">Find your kind of good.</h2>
          </div>
          <Link href="/collections" className="inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-[9px] font-semibold tracking-[0.16em] outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
            EXPLORE ALL <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {content.categories.map((category) => (
            <Link
              href={`/collections/${category.collectionHandle}`}
              key={`${category.number}-${category.name}`}
              className="group relative flex aspect-[4/5] items-end overflow-hidden bg-[#EDEBE4] outline-none focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-4 sm:min-h-[300px] lg:min-h-[360px]"
            >
              {category.image ? (
                <Image
                  src={category.image.url}
                  alt=""
                  fill
                  sizes="(max-width: 1279px) 50vw, 25vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,#ffffff_0%,#edebe4_52%,#e4e1d9_100%)]" aria-hidden="true">
                  <span className="absolute left-[18%] top-[22%] h-[56%] aspect-square rounded-full border border-black/10" />
                  <span className="absolute left-[31%] top-[34%] h-[32%] aspect-square rounded-full border-[12px] border-[#C8F500]/60 sm:border-[18px]" />
                </div>
              )}
              {category.image && <div className="absolute inset-0 bg-gradient-to-t from-[#171714]/80 via-[#171714]/5 to-[#171714]/10" aria-hidden="true" />}
              <span className={`absolute left-4 top-4 z-10 text-[9px] font-semibold tracking-[0.16em] sm:left-6 sm:top-6 ${category.image ? "text-white/80" : "text-black/55"}`}>{category.number}</span>
              <div className={`relative z-10 flex w-full items-end justify-between gap-3 p-4 sm:p-6 ${category.image ? "text-white" : "text-[#171714]"}`}>
                <h3 className="max-w-[14ch] font-serif text-base leading-tight sm:text-xl">{category.name}</h3>
                <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="trending" className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <Suspense fallback={<ProductGridFallback />}>
          <TrendingProducts collectionHandle={content.trendingCollectionHandle} />
        </Suspense>
      </section>

      {content.banners.length > 0 && (
        <section aria-label="Shopify promotions" className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
          <div className="space-y-5">
            {content.banners.map((banner, index) => {
              const dark = Boolean(banner.image) || index % 2 === 0;
              return (
                <article
                  key={`${banner.title}-${index}`}
                  className={`group overflow-hidden ${banner.image ? "grid md:grid-cols-[0.9fr_1.1fr]" : ""} ${dark ? "bg-[#171714] text-white" : "bg-[#EDEBE4] text-[#171714]"}`}
                >
                  <div className={`flex flex-col justify-center ${banner.image ? "min-h-[300px] p-7 sm:p-10 lg:p-14" : "min-h-[320px] p-7 sm:min-h-[360px] sm:p-12 lg:min-h-[400px] lg:p-16"}`}>
                    <p className={`text-[9px] font-semibold tracking-[0.22em] ${dark ? "text-[#C8F500]" : "text-black/50"}`}>THE ALLFINDS EDIT</p>
                    <h2 className="mt-5 max-w-[16ch] font-serif text-[clamp(2.6rem,5.4vw,4.6rem)] font-normal leading-[0.98] tracking-[-0.045em]">{banner.title}</h2>
                    {banner.body && <p className={`mt-5 max-w-xl text-sm leading-7 ${dark ? "text-white/65" : "text-black/60"}`}>{banner.body}</p>}
                    {banner.label && (
                      <Link
                        href={banner.href}
                        className={`mt-8 inline-flex w-fit items-center gap-8 border-b pb-2 text-[9px] font-semibold tracking-[0.16em] outline-none focus-visible:ring-2 ${dark ? "border-[#C8F500] text-[#C8F500] focus-visible:ring-[#C8F500]" : "border-black/30 text-[#171714] focus-visible:ring-[#171714]"}`}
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

      {content.promises.length > 0 && (
        <section id="about" className="border-y border-[#E4E1D9] bg-[#EDEBE4]">
          <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
            <p className="font-serif text-3xl tracking-[-0.035em] sm:text-4xl">Good things, well considered.</p>
            <div className="mt-7 grid gap-6 md:grid-cols-3 md:gap-8">
              {content.promises.map((promise, index) => (
                <article key={`${promise.title}-${index}`} className="border-t border-[#171714]/15 pt-5">
                  <span aria-hidden="true" className="text-xl text-black/50">{promise.icon}</span>
                  <h2 className="mt-4 text-[15px] font-semibold tracking-[-0.02em]">{promise.title}</h2>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-black/60">{promise.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="assurance-heading" className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">HERE WHEN YOU NEED US</p>
          <h2 id="assurance-heading" className="mt-3 font-serif text-4xl tracking-[-0.045em] sm:text-5xl">Good service, clearly explained.</h2>
        </div>
        <div className="mt-8 grid gap-0 border-y border-[#E4E1D9] sm:grid-cols-2 lg:grid-cols-4">
          <article className="border-b border-[#E4E1D9] py-6 sm:border-r sm:pr-6 lg:border-b-0">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">Shopify checkout</h3>
            <p className="mt-3 text-sm leading-6 text-black/60">Checkout is completed through Shopify. Shipping charges and taxes are shown for your order at checkout.</p>
          </article>
          <article className="border-b border-[#E4E1D9] py-6 sm:pl-6 lg:border-b-0 lg:border-r lg:pr-6">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">Order updates</h3>
            <p className="mt-3 text-sm leading-6 text-black/60">Dispatch and tracking details are shared by the fulfilment partner when available.</p>
          </article>
          <article className="border-b border-[#E4E1D9] py-6 sm:border-r sm:pr-6 lg:border-b-0 lg:pl-6">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">Returns & refunds</h3>
            <p className="mt-3 text-sm leading-6 text-black/60">Read the returns and refunds page for the latest information before placing an order.</p>
            <Link href="/pages/returns-refunds" className="mt-3 inline-flex text-xs font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">Read return information</Link>
          </article>
          <article className="py-6 sm:pl-6">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">Personal support</h3>
            <p className="mt-3 text-sm leading-6 text-black/60">Need help with an order or a question?</p>
            <a href={`mailto:${supportEmail}`} className="mt-3 inline-flex text-xs font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">{supportEmail}</a>
          </article>
        </div>
      </section>

      <Suspense fallback={null}><FaqPreview /></Suspense>
    </main>
  );
}
