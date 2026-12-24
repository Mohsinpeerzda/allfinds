import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { VariantPurchaseForm } from "@/components/VariantPurchaseForm";
import { getProductByHandle } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";
import Image from "next/image";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) return { title: "Find not found | ALLFINDS", robots: { index: false, follow: true } };

  const siteUrl = getSiteUrl();
  const description = product.description || `Explore ${product.title}, a thoughtful everyday find from ALLFINDS.`;
  const canonicalPath = `/products/${product.handle}`;
  return {
    title: `${product.title} | ALLFINDS`,
    description: description.slice(0, 160),
    alternates: siteUrl ? { canonical: new URL(canonicalPath, siteUrl).toString() } : undefined,
    openGraph: {
      title: `${product.title} | ALLFINDS`,
      description: description.slice(0, 160),
      ...(product.featuredImage ? { images: [{ url: product.featuredImage.url, alt: product.featuredImage.altText || product.title }] } : {}),
    },
  };
}

export default function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  return <Suspense fallback={<div className="min-h-[70vh] animate-pulse bg-[#FAFAF7]" />}><ProductContent params={params} /></Suspense>;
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
    <main className="min-h-screen bg-[#FAFAF7] px-6 py-10 text-[#141414] md:py-16">
      <div className="mx-auto max-w-[1100px]">
        <Link href="/collections/all" className="text-sm font-semibold text-[#66665F]">← Back to finds</Link>
        <div className="mt-8 grid min-w-0 gap-10 md:grid-cols-2 md:gap-14">
          <div className="grid min-w-0 grid-cols-2 gap-3">
            {images.map((image, index) => (
              <div key={`${image.url}-${index}`} className={`relative aspect-[4/5] overflow-hidden rounded-xl bg-[#E9E9E1] ${index === 0 && images.length > 1 ? "col-span-2" : ""}`}>
                <Image src={image.url} alt={image.altText || product.title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              </div>
            ))}
            {images.length === 0 && <div className="col-span-2 flex aspect-[4/5] items-center justify-center rounded-xl bg-[#E9E9E1]">ALLFINDS</div>}
          </div>
          <div className="min-w-0 py-2">
            <p className="text-[10px] font-black tracking-[0.2em]">GOOD FINDS. BETTER EVERYDAY.</p>
            <h1 className="mt-4 break-words text-4xl font-black leading-tight tracking-[-0.06em] md:text-5xl">{product.title}</h1>
            <p className={`mt-3 text-sm font-semibold ${product.availableForSale ? "text-green-700" : "text-[#777]"}`}>{product.availableForSale ? "Available" : "Sold out"}</p>
            <p className="mt-6 whitespace-pre-line text-sm leading-7 text-[#66665F]">{product.description || "A thoughtful find for everyday life."}</p>

            {availableVariants.length > 0 ? (
              <VariantPurchaseForm variants={variants} />
            ) : <p className="mt-8 rounded-lg bg-[#E9E9E1] p-4 text-sm font-semibold">This find is currently sold out.</p>}
          </div>
        </div>
      </div>
    </main>
  );
}
