
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
import HomeHeader from "@/components/HomeHeader";
import { defaultHomepageContent, getHomepageContent, getProducts, type ShopifyProduct } from "@/lib/shopify";

function formatPrice(amount: string, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

function ProductGridFallback() {
  return (
    <div className="mt-9" aria-label="Loading ALLFINDS products">
      <p className="mb-4 text-xs font-bold tracking-[0.16em] text-[#66665F]">GOOD FINDS ARE ON THEIR WAY</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="animate-pulse">
            <div className="aspect-[4/5] rounded-xl bg-[#E9E9E1]" />
            <div className="mt-4 h-4 w-3/4 rounded bg-[#E9E9E1]" />
            <div className="mt-2 h-4 w-1/3 rounded bg-[#E9E9E1]" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function TrendingProducts() {
  await connection();
  let products: ShopifyProduct[] = [];
  try {
    products = await getProducts(12);
  } catch {
    console.warn("Homepage products unavailable.");
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-black tracking-[0.2em]">WHAT&apos;S HOT</p>
          <h2 className="mt-3 text-4xl font-black tracking-[-0.06em]">Trending right now</h2>
        </div>
        <span className="text-sm text-[#66665F]">{products.length} products</span>
      </div>

      {products.length === 0 ? (
        <div className="mt-9 rounded-xl bg-[#E9E9E1] p-10 text-center">
          <h3 className="text-xl font-bold">New finds coming soon.</h3>
          <p className="mt-2 text-sm text-[#66665F]">Check back for our latest discoveries.</p>
        </div>
      ) : (
        <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <article key={product.id} className="group min-w-0">
              <a href={`/products/${product.handle}`} className="block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#E9E9E1]">
                  {product.featuredImage ? (
                    <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[#777]">ALLFINDS</div>
                  )}
                  {!product.availableForSale && <span className="absolute left-3 top-3 bg-white px-3 py-1 text-[10px] font-bold uppercase">Sold out</span>}
                </div>
                <h3 className="mt-4 line-clamp-2 text-sm font-bold">{product.title}</h3>
                <p className="mt-2 flex gap-2 text-sm text-[#66665F]">
                  <span>{formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}</span>
                  {Number(product.compareAtPriceRange.minVariantPrice.amount) > Number(product.priceRange.minVariantPrice.amount) && <del>{formatPrice(product.compareAtPriceRange.minVariantPrice.amount, product.compareAtPriceRange.minVariantPrice.currencyCode)}</del>}
                </p>
              </a>
            </article>
          ))}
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
    <main className="min-h-screen animate-pulse bg-[#FFFFFF] text-[#080808]">
      <div className="bg-[#C8F500] py-3 text-center text-[10px] font-black tracking-[0.18em]">GOOD FINDS. BETTER EVERYDAY.</div>
      <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-12 sm:px-6 md:grid-cols-2 md:py-20">
        <div>
          <div className="h-4 w-32 rounded bg-[#E9E9E1]" />
          <div className="mt-7 h-32 max-w-xl rounded bg-[#E9E9E1]" />
          <div className="mt-7 h-12 w-44 rounded bg-[#E9E9E1]" />
        </div>
        <div className="aspect-[4/5] rounded-none bg-[#E9E9E1] md:aspect-auto md:min-h-[520px]" />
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
    <main className="min-h-screen bg-[#FFFFFF] text-[#080808]">
      <div className="bg-[#C8F500] py-3 text-center text-[10px] font-black tracking-[0.18em]">
        GOOD FINDS. BETTER EVERYDAY.
      </div>

      {content.banners.map((banner, index) => (
        <div key={`${banner.title}-${index}`} className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-[#080808] px-5 py-2.5 text-center text-xs text-white sm:px-6">
          <span className="font-bold">{banner.title}</span>
          {banner.body && <span className="text-white/65">{banner.body}</span>}
          {banner.label && <Link href={banner.href} className="font-bold text-[#C8F500] outline-none underline decoration-[#C8F500] underline-offset-4 focus-visible:ring-2 focus-visible:ring-[#C8F500] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]">{banner.label}</Link>}
        </div>
      ))}

      <HomeHeader navigation={content.navigation} />

      <section className="mx-auto grid max-w-[1240px] grid-cols-1 items-stretch px-5 sm:px-6 md:min-h-[620px] md:grid-cols-[0.82fr_1.18fr] lg:min-h-[680px]">
        <div className="flex min-w-0 flex-col justify-center py-14 md:py-20 md:pr-10 lg:pr-16">
          <p className="mb-6 flex items-center gap-3 text-[10px] font-black tracking-[0.2em]">
            <span className="h-2 w-2 bg-[#C8F500]" aria-hidden="true" />
            {content.heroEyebrow}
          </p>

          <h1 className="max-w-[640px] break-words text-[3.25rem] font-black leading-[0.84] tracking-[-0.065em] sm:text-[4.25rem] md:text-[5.25rem] lg:text-[6.5rem]">
            {content.heroTitle}
          </h1>

          <p className="mt-7 max-w-md text-base leading-7 text-[#5F5F58] md:text-lg">
            {content.heroDescription}
          </p>

          <Link
            href={content.heroButtonHref}
            className="mt-8 inline-flex h-14 w-full items-center justify-between bg-[#080808] px-6 text-sm font-black text-white outline-none transition hover:bg-[#C8F500] hover:text-[#080808] focus-visible:ring-2 focus-visible:ring-[#080808] focus-visible:ring-offset-4 sm:w-[280px]"
          >
            <span>{content.heroButtonLabel}</span>
            <span aria-hidden="true" className="text-lg">+</span>
          </Link>
        </div>

        <div className="relative min-h-[420px] overflow-hidden bg-[#C8F500] md:min-h-[620px] lg:min-h-[680px]">
          {content.heroImage ? (
            <Image
              src={content.heroImage.url}
              alt={content.heroImage.altText || "ALLFINDS featured collection"}
              fill
              sizes="(max-width: 768px) 100vw, 59vw"
              priority
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-[linear-gradient(135deg,#C8F500_0%,#C8F500_68%,#A6C900_100%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/55 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-6 text-white sm:p-8 md:p-10">
            <p className="max-w-[360px] text-3xl font-black uppercase leading-[0.92] tracking-[-0.055em] sm:text-4xl">
              {content.heroCardTitle.split("\n").map((line, index) => (
                <span key={`${line}-${index}`} className="block">{line}</span>
              ))}
            </p>
            <span className="text-5xl font-black tracking-[-0.08em] text-[#C8F500] sm:text-6xl">AF.</span>
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-[1240px] px-6 py-16">
        <p className="text-[10px] font-black tracking-[0.2em]">
          SHOP YOUR MOOD
        </p>
        <h2 className="mt-3 text-4xl font-black tracking-[-0.06em]">
          Curated for you
        </h2>

        <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {content.categories.map((category) => (
            <Link
              href={`/collections/${category.collectionHandle}`}
              key={`${category.number}-${category.name}`}
              className="relative flex min-h-52 items-end justify-between overflow-hidden rounded-xl bg-[#E9E9E1] p-5 transition hover:bg-[#D8F36A]"
            >
              {category.image && <Image src={category.image.url} alt={category.image.altText || ""} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover opacity-40" />}
              <span className="relative z-10 text-lg font-bold">{category.name}</span>
              <span className="relative z-10">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="trending" className="mx-auto max-w-[1240px] px-6 py-16">
        <Suspense fallback={<ProductGridFallback />}>
          <TrendingProducts />
        </Suspense>
      </section>

      <section id="about" className="mx-auto grid max-w-[1240px] gap-8 px-6 py-14 md:grid-cols-3">
        {content.promises.map((promise, index) => (
          <div key={`${promise.title}-${index}`} className="border-t border-black/15 py-6">
            <span className="text-2xl">{promise.icon}</span>
            <h3 className="mt-4 font-bold">{promise.title}</h3>
            <p className="mt-2 text-sm text-[#66665F]">{promise.description}</p>
          </div>
        ))}
      </section>

      <footer className="bg-[#141414] px-6 py-12 text-white">
        <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-6 md:flex-row">
          <div>
            <p className="text-3xl font-black tracking-[-0.08em]">
              ALLFINDS.
            </p>
            <p className="mt-3 text-sm text-white/60">
              {content.footerText}
            </p>
          </div>
          <p className="text-xs text-white/50">
            © 2026 ALLFINDS. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
