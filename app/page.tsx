
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { Suspense } from "react";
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
                  {Number(product.priceRange.compareAtPriceRange.minVariantPrice.amount) > Number(product.priceRange.minVariantPrice.amount) && <del>{formatPrice(product.priceRange.compareAtPriceRange.minVariantPrice.amount, product.priceRange.compareAtPriceRange.minVariantPrice.currencyCode)}</del>}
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
  return <main className="min-h-screen animate-pulse bg-[#FAFAF7] text-[#141414]"><div className="bg-[#D8F36A] py-3 text-center text-[10px] font-black">GOOD FINDS. BETTER EVERYDAY.</div><div className="mx-auto max-w-[1240px] px-6 py-16"><div className="h-8 w-48 rounded bg-[#E9E9E1]" /><div className="mt-7 h-24 max-w-xl rounded bg-[#E9E9E1]" /><div className="mt-12 aspect-[2/1] rounded-xl bg-[#E9E9E1]" /></div></main>;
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
    <main className="min-h-screen bg-[#FAFAF7] text-[#141414]">
      <div className="bg-[#D8F36A] py-3 text-center text-[10px] font-black tracking-[0.18em]">
        GOOD FINDS. BETTER EVERYDAY.
      </div>

      {content.banners.map((banner, index) => (
        <div key={`${banner.title}-${index}`} className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-[#141414] px-6 py-2 text-center text-xs text-white">
          <span className="font-bold">{banner.title}</span>
          {banner.body && <span className="text-white/70">{banner.body}</span>}
          {banner.label && <Link href={banner.href} className="font-bold underline">{banner.label}</Link>}
        </div>
      ))}

      <header className="border-b border-black/10">
        <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between px-6">
          <Link href="/" className="text-3xl font-black tracking-[-0.08em]">
            ALLFINDS<span className="text-[#A4C63C]">.</span>
          </Link>

          <nav className="hidden gap-8 text-sm font-semibold md:flex">
            {content.navigation.map((item) => <Link href={item.href} key={`${item.label}-${item.href}`}>{item.label}</Link>)}
          </nav>

          <div className="flex items-center gap-5 text-sm font-semibold">
            <a href="/search" aria-label="Search">⌕</a>
            <a href="/cart">Bag</a>
          </div>
        </div>
      </header>

      <section className="mx-auto grid grid-cols-1 max-w-[1240px] items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
        <div className="min-w-0">
          <p className="mb-6 text-[11px] font-black tracking-[0.2em]">
            {content.heroEyebrow}
          </p>

          <h1 className="max-w-[650px] break-words text-5xl font-black leading-[0.96] tracking-[-0.075em] md:text-7xl">
            {content.heroTitle}
          </h1>

          <p className="mt-7 max-w-md text-base leading-7 text-[#66665F]">
            {content.heroDescription}
          </p>

          <a
            href={content.heroButtonHref}
            className="mt-8 inline-flex items-center gap-8 bg-[#141414] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#333]"
          >
            {content.heroButtonLabel} <span>↗</span>
          </a>
        </div>

        <div className="relative flex min-w-0 min-h-[340px] items-center justify-center overflow-hidden rounded-2xl bg-[#D8F36A] p-8 md:min-h-[430px]">
          {content.heroImage && <Image src={content.heroImage.url} alt={content.heroImage.altText || ""} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover opacity-25" />}
          <div className="relative z-10 flex w-full items-center justify-between gap-3">
            <p className="text-4xl font-black uppercase leading-[0.95] tracking-[-0.07em] md:text-5xl">
              {content.heroCardTitle.split("\n").map((line, index) => <span key={`${line}-${index}`} className="block">{line}</span>)}
            </p>
            <span className="text-7xl font-black tracking-[-0.1em] md:text-9xl">AF.</span>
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
