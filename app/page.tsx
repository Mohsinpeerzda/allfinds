
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import HomeHeader from "@/components/HomeHeader";
import { ProductGrid } from "@/components/ProductCard";
import { defaultHomepageContent, getHomepageContent, getProducts, type ShopifyProduct } from "@/lib/shopify";

function ProductGridFallback() {
  return (
    <div className="mt-9" aria-label="Loading ALLFINDS products">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-[4/5] bg-[#EFEEE9]" />
            <div className="mt-4 h-4 w-3/4 bg-[#EFEEE9]" />
            <div className="mt-2 h-4 w-1/3 bg-[#EFEEE9]" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function TrendingProducts() {
  await connection();
  let products: ShopifyProduct[] = [];
  let unavailable = false;
  try {
    products = await getProducts(12);
  } catch (error) {
    console.error("Homepage products unavailable.", error);
    unavailable = true;
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-black/10 pb-5">
        <div>
          <p className="text-[10px] font-bold tracking-[0.22em] text-black/55">THE CURRENT EDIT</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">Worth a closer look</h2>
        </div>
        {!unavailable && products.length > 0 && (
          <Link href="/collections/all" className="text-xs font-semibold tracking-[0.08em] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#080808]">
            SHOP ALL FINDS
          </Link>
        )}
      </div>

      {unavailable ? (
        <div role="alert" className="mt-8 border border-black/15 bg-white p-6 sm:p-8">
          <h3 className="text-lg font-semibold">Trending finds are temporarily unavailable.</h3>
          <p className="mt-2 text-sm text-black/60">Please try again shortly.</p>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 border border-black/10 bg-white p-8 sm:p-10">
          <h3 className="text-lg font-semibold">No finds are available right now.</h3>
          <p className="mt-2 text-sm text-black/60">Explore all finds to check what is currently in the shop.</p>
          <Link href="/collections/all" className="mt-5 inline-block text-xs font-semibold tracking-[0.08em] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#080808]">EXPLORE ALL FINDS</Link>
        </div>
      ) : (
        <div className="mt-8">
          <ProductGrid products={products} />
        </div>
      )}
    </>
  );
}

export default function Home() {
  return <Suspense fallback={<HomeLoading />}><HomeContent /></Suspense>;
}

function HomeLoading() {
  return (
    <main className="min-h-screen animate-pulse bg-[#FAF9F6] text-[#10100F]">
      <div className="h-9 bg-[#EFEEE9]" />
      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-14">
        <div className="flex flex-col justify-center">
          <div className="h-3 w-36 bg-[#EFEEE9]" />
          <div className="mt-8 h-48 max-w-xl bg-[#EFEEE9]" />
          <div className="mt-7 h-12 w-52 bg-[#EFEEE9]" />
        </div>
        <div className="aspect-[4/3] bg-[#EFEEE9] lg:aspect-auto lg:min-h-[600px]" />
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
    <main className="min-h-screen bg-[#FAF9F6] text-[#10100F]">
      <div className="flex items-center justify-center gap-2 bg-[#EFEEE9] px-4 py-2.5 text-center text-[9px] font-semibold tracking-[0.2em] sm:text-[10px]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C8F500]" aria-hidden="true" />
        GOOD FINDS. BETTER EVERYDAY.
      </div>

      <HomeHeader navigation={content.navigation} />

      <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1fr_1fr] lg:gap-8 lg:px-12 lg:py-14">
        <div className="flex min-w-0 flex-col justify-center py-6 lg:py-12">
          <p className="mb-7 flex items-center gap-3 text-[10px] font-bold tracking-[0.2em] text-black/55">
            <span className="h-px w-8 bg-[#C8F500]" aria-hidden="true" />
            {content.heroEyebrow}
          </p>

          <h1 className="max-w-[13ch] whitespace-pre-line text-balance break-normal text-[clamp(3.25rem,5.5vw,6rem)] font-semibold leading-[0.9] tracking-[-0.065em]">
            {content.heroTitle}
          </h1>

          <p className="mt-7 max-w-[35rem] text-base leading-7 text-black/65 sm:text-lg sm:leading-8">
            {content.heroDescription}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link
              href={content.heroButtonHref}
              className="inline-flex min-h-14 w-full items-center justify-between gap-12 bg-[#10100F] px-6 text-xs font-bold tracking-[0.12em] text-white outline-none transition-colors hover:bg-[#C8F500] hover:text-[#10100F] focus-visible:ring-2 focus-visible:ring-[#10100F] focus-visible:ring-offset-4 sm:w-auto"
            >
              <span>{content.heroButtonLabel}</span>
              <span aria-hidden="true" className="text-base">↗</span>
            </Link>
            <span className="text-[10px] font-semibold tracking-[0.14em] text-black/45">A GOOD FIND, EVERY DAY.</span>
          </div>
        </div>

        <div className="relative isolate aspect-[4/3] overflow-hidden bg-[#EFEEE9] sm:min-h-[400px] lg:aspect-auto lg:min-h-[620px]">
          {content.heroImage ? (
            <Image
              src={content.heroImage.url}
              alt={content.heroImage.altText || "ALLFINDS featured collection"}
              fill
              sizes="(max-width: 768px) 100vw, 58vw"
              preload
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,#ffffff_0%,#f2f0ea_44%,#e5e2da_100%)]" aria-hidden="true">
              <div className="absolute left-[12%] top-[15%] h-[68%] aspect-square rounded-full border border-black/10" />
              <div className="absolute left-[24%] top-[26%] h-[46%] aspect-square rounded-full border-[18px] border-[#C8F500]/70 sm:border-[26px]" />
              <div className="absolute right-[10%] top-[12%] font-serif text-[clamp(5rem,15vw,12rem)] font-semibold leading-none tracking-[-0.12em] text-black/5">AF.</div>
            </div>
          )}
          {content.heroImage && <div className="absolute inset-0 bg-gradient-to-t from-[#10100F]/60 via-transparent to-transparent" aria-hidden="true" />}
          <div className={`absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-6 sm:p-8 lg:p-10 ${content.heroImage ? "text-white" : "text-[#10100F]"}`}>
            <p className="max-w-[18rem] text-[clamp(1.5rem,3vw,2.5rem)] font-semibold uppercase leading-[0.95] tracking-[-0.05em]">
              {content.heroCardTitle.split("\n").map((line, index) => (
                <span key={`${line}-${index}`} className="block">{line}</span>
              ))}
            </p>
            <span className="text-4xl font-semibold tracking-[-0.1em] text-[#C8F500] sm:text-5xl">AF.</span>
          </div>
        </div>
      </section>

      {content.banners.length > 0 && (
        <section aria-label="Shopify promotions" className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
          <div className="grid gap-3 md:grid-cols-2">
            {content.banners.map((banner, index) => (
              <article key={`${banner.title}-${index}`} className={`flex min-h-56 flex-col justify-between gap-8 p-6 sm:p-8 ${index === 0 ? "bg-[#10100F] text-white" : "bg-[#EFEEE9] text-[#10100F]"}`}>
                <div>
                  <p className={`text-[9px] font-bold tracking-[0.2em] ${index === 0 ? "text-[#C8F500]" : "text-black/45"}`}>THE ALLFINDS EDIT</p>
                  <h2 className="mt-4 max-w-[22ch] font-serif text-3xl leading-tight tracking-[-0.035em] sm:text-4xl">{banner.title}</h2>
                  {banner.body && <p className={`mt-3 max-w-xl text-sm leading-6 ${index === 0 ? "text-white/65" : "text-black/60"}`}>{banner.body}</p>}
                </div>
                {banner.label && (
                  <Link href={banner.href} className={`inline-flex w-fit items-center gap-8 border-b pb-2 text-[10px] font-bold tracking-[0.14em] outline-none focus-visible:ring-2 ${index === 0 ? "border-[#C8F500] text-[#C8F500] focus-visible:ring-[#C8F500]" : "border-black/30 text-[#10100F] focus-visible:ring-[#10100F]"}`}>
                    {banner.label}<span aria-hidden="true">↗</span>
                  </Link>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      <section id="categories" className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[9px] font-bold tracking-[0.22em] text-black/50">A FEW PLACES TO START</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">Find your kind of good.</h2>
          </div>
          <Link href="/collections" className="text-xs font-semibold tracking-[0.08em] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#10100F]">
            EXPLORE ALL
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {content.categories.map((category) => (
            <Link
              href={`/collections/${category.collectionHandle}`}
              key={`${category.number}-${category.name}`}
              className="group relative flex aspect-[4/5] items-end overflow-hidden bg-[#EFEEE9] outline-none focus-visible:ring-2 focus-visible:ring-[#10100F] focus-visible:ring-offset-4 sm:min-h-[300px] lg:min-h-[360px]"
            >
              {category.image ? (
                <Image
                  src={category.image.url}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,#ffffff_0%,#f0eee8_52%,#e3e0d8_100%)]" aria-hidden="true">
                  <span className="absolute right-4 top-3 font-serif text-7xl font-semibold tracking-[-0.1em] text-black/10 sm:right-6 sm:top-5 sm:text-8xl">{category.number}</span>
                  <span className="absolute left-[18%] top-[22%] h-[56%] aspect-square rounded-full border border-black/10" />
                  <span className="absolute left-[31%] top-[34%] h-[32%] aspect-square rounded-full border-[12px] border-[#C8F500]/60 sm:border-[18px]" />
                </div>
              )}
              {category.image && <div className="absolute inset-0 bg-gradient-to-t from-[#10100F]/75 via-[#10100F]/5 to-transparent" aria-hidden="true" />}
              <div className={`relative z-10 flex w-full items-end justify-between gap-3 p-4 sm:p-6 ${category.image ? "text-white" : "text-[#10100F]"}`}>
                <h3 className="max-w-[14ch] text-base font-semibold leading-tight sm:text-xl">{category.name}</h3>
                <span aria-hidden="true" className="text-xl transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="trending" className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <Suspense fallback={<ProductGridFallback />}>
          <TrendingProducts />
        </Suspense>
      </section>

      {content.promises.length > 0 && (
        <section id="about" className="bg-[#EFEEE9]">
          <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
            <p className="text-[9px] font-bold tracking-[0.22em] text-black/50">GOOD THINGS, WELL CONSIDERED</p>
            <div className="mt-7 grid gap-6 md:grid-cols-3 md:gap-8">
              {content.promises.map((promise, index) => (
                <article key={`${promise.title}-${index}`} className="border-t border-black/15 pt-5">
                  <span aria-hidden="true" className="text-xl text-black/50">{promise.icon}</span>
                  <h2 className="mt-4 text-lg font-semibold tracking-[-0.02em]">{promise.title}</h2>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-black/60">{promise.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <footer className="bg-[#10100F] px-5 py-12 text-white sm:px-8 sm:py-14 lg:px-12">
        <div className="mx-auto grid max-w-[1440px] gap-10 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="text-3xl font-semibold tracking-[-0.075em]">ALLFINDS<span className="text-[#C8F500]">.</span></p>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/60">{content.footerText}</p>
          </div>
          {content.navigation.length > 0 && (
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3">
              {content.navigation.map((item) => (
                <Link key={`${item.label}-${item.href}`} href={item.href} className="text-xs font-medium text-white/70 outline-none transition hover:text-white focus-visible:ring-2 focus-visible:ring-[#C8F500]">
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
          <p className="border-t border-white/15 pt-5 text-[10px] tracking-[0.08em] text-white/40 sm:col-span-2">
            © {new Date().getFullYear()} ALLFINDS. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
