import Image from "next/image";
import Link from "next/link";
import { QuickShop } from "./QuickShop";
import type { ShopifyProduct } from "@/lib/shopify";

export function formatPrice(amount: string, currency: string) {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const secondImage = product.previewImages?.nodes.find((image) => image.url !== product.featuredImage?.url);
  return (
    <article className="af-product-card group min-w-0">
      <Link href={`/products/${product.handle}`} className="af-product-photo block outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent">
        {product.featuredImage ? (
          <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw" className="af-primary-photo object-contain" />
        ) : <div className="grid h-full place-items-center text-2xl opacity-60">ALLFINDS.</div>}
        {secondImage && <Image src={secondImage.url} alt="" fill sizes="(max-width: 768px) 50vw, 20vw" className="af-secondary-photo object-contain" />}
        {!product.availableForSale && <span className="af-sold-out">Sold out</span>}
      </Link>
      <div className="af-card-info">
        <Link href={`/products/${product.handle}`} className="af-card-title"><h3>{product.title}</h3></Link>
        <div className="af-card-bottom">
          <p className="af-card-price">{formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}</p>
          <QuickShop product={product} />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: ShopifyProduct[] }) {
  if (products.length === 0) {
    return <div className="rounded-2xl border border-[#E4E1D9] bg-white p-10 text-center"><h2 className="font-serif text-xl">No finds just yet.</h2><p className="mt-2 text-sm text-black/60">Try again soon or explore another collection.</p></div>;
  }
  return <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
