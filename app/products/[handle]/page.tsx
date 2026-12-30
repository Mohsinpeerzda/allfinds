import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { VariantPurchaseForm } from "@/components/VariantPurchaseForm";
import { getProductByHandle, getProductsPage } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductGrid, formatPrice } from "@/components/ProductCard";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) return { title: "Find not found | ALLFINDS", robots: { index: false, follow: true } };

  const siteUrl = getSiteUrl();
  const title = product.seo?.title?.trim() || product.title;
  const description = product.seo?.description?.trim() || product.description || `Explore ${product.title}, a thoughtful everyday find from ALLFINDS.`;
  const canonicalPath = `/products/${product.handle}`;
  return {
    title: `${title} | ALLFINDS`,
    description: description.slice(0, 160),
    alternates: siteUrl ? { canonical: new URL(canonicalPath, siteUrl).toString() } : undefined,
    openGraph: {
      title: `${title} | ALLFINDS`,
      description: description.slice(0, 160),
      ...(product.featuredImage ? { images: [{ url: product.featuredImage.url, alt: product.featuredImage.altText || product.title }] } : {}),
    },
  };
}

export default function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  return <Suspense fallback={<div className="min-h-[60vh] animate-pulse bg-[#F8F7F3]" />}><ProductContent params={params} /></Suspense>;
}

async function ProductContent({ params }: { params: Promise<{ handle: string }> }) {
  await connection();
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) notFound();

  const variants = product.variants?.nodes || [];
  const availableVariants = variants.filter((variant) => variant.availableForSale);
  const productImages = product.images?.nodes || [];
  const images = productImages.length ? productImages : product.featuredImage ? [product.featuredImage] : [];

  return (
    <main className="af-pdp px-4 py-6 sm:px-8 md:py-12">
      <div className="mx-auto max-w-[1240px]">
        <Link href="/collections/all" className="text-xs font-semibold text-black/55 outline-none hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">← Back to finds</Link>
        <div className="mt-6 grid min-w-0 items-start gap-8 md:grid-cols-2 lg:gap-16">
          <ProductGallery key={product.id} images={images} title={product.title} />
          <div className="af-pdp-info min-w-0 p-2 sm:p-7 lg:p-10">
            <p className="text-[11px] font-semibold tracking-wider text-black/60">WHERE EVERY FIND MATTERS.</p>
            <h1 className="mt-3 break-words text-3xl font-bold leading-tight tracking-[-0.045em] sm:text-5xl">{product.title}</h1>

            {availableVariants.length > 0 ? (
              <VariantPurchaseForm variants={variants} sticky />
            ) : <><p className="mt-5 text-2xl font-bold">{formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}</p><p className="mt-5 rounded-xl bg-[#EDEBE4] p-4 text-sm font-semibold">This find is currently sold out.</p></>}
            <div className="af-product-details">
              {product.description && <details open><summary>Product details</summary>{product.description.split(/\n+|(?=•)/).filter(Boolean).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</details>}
              <details><summary>Shipping & delivery</summary><p>See our <Link href="/pages/shipping-policy">shipping information</Link> for details.</p></details>
              <details><summary>Returns & refunds</summary><p>Read our <Link href="/pages/returns-refunds">returns and refunds information</Link>.</p></details>
            </div>
          </div>
        </div>
        <Suspense fallback={null}><RelatedProducts handle={handle} /></Suspense>
      </div>
    </main>
  );
}

async function RelatedProducts({ handle }: { handle: string }) {
  const result = await getProductsPage({ first: 5 });
  const products = result.nodes.filter(product => product.handle !== handle).slice(0, 4);
  return !result.error && products.length ? <section className="mt-14"><h2 className="mb-6 text-3xl font-bold">More finds to explore</h2><ProductGrid products={products} /></section> : null;
}
