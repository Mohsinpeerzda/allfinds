import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { VariantPurchaseForm } from "@/components/VariantPurchaseForm";
import { getProductByHandle } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";
import { ProductGallery } from "@/components/ProductGallery";
import { formatPrice } from "@/components/ProductCard";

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
    <main className="bg-[#F8F7F3] px-5 py-10 text-[#171714] sm:px-8 md:py-16">
      <div className="mx-auto max-w-[1240px]">
        <Link href="/collections/all" className="text-xs font-semibold text-black/55 outline-none hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">← Back to finds</Link>
        <div className="mt-6 grid min-w-0 items-start gap-8 md:grid-cols-2 lg:gap-16">
          <ProductGallery key={product.id} images={images} title={product.title} />
          <div className="min-w-0 rounded-3xl border border-[#E4E1D9] bg-white p-5 sm:p-8 lg:p-10">
            <p className="text-[11px] font-semibold tracking-wider text-black/60">WHERE EVERY FIND MATTERS.</p>
            <h1 className="mt-4 break-words font-serif text-4xl font-normal leading-tight tracking-[-0.045em] sm:text-5xl">{product.title}</h1>

            {availableVariants.length > 0 ? (
              <VariantPurchaseForm variants={variants} />
            ) : <><p className="mt-5 text-2xl font-bold">{formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}</p><p className="mt-5 rounded-xl bg-[#EDEBE4] p-4 text-sm font-semibold">This find is currently sold out.</p></>}
            {product.description && <div className="mt-8 border-t border-[#E4E1D9] pt-6"><h2 className="text-lg font-semibold">Product details</h2><p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-black/70">{product.description}</p></div>}
          </div>
        </div>
      </div>
    </main>
  );
}
