import Image from "next/image";
import Link from "next/link";
import type { ShopifyProduct } from "@/lib/shopify";

export function formatPrice(amount: string, currency: string) {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function ProductCard({ product }: { product: ShopifyProduct }) {
  return (
    <article className="af-product-card group min-w-0 overflow-hidden rounded-2xl bg-white transition-shadow hover:shadow-lg">
      <Link href={`/products/${product.handle}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#171714]">
        <div className="relative aspect-[4/4.3] overflow-hidden bg-white">
          {product.featuredImage ? (
            <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-contain transition duration-500 ease-out group-hover:scale-[1.045]" />
          ) : (
            <div className="grid h-full place-items-center font-serif text-2xl text-black/45">ALLFINDS.</div>
          )}
          {!product.availableForSale && <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold">Sold out</span>}
        </div>
        <div className="flex min-h-[145px] flex-col border-t border-[#EDEBE4] p-3 sm:p-4">
          <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 group-hover:underline group-hover:underline-offset-4">{product.title}</h3>
          <p className="mt-2 text-lg font-bold tracking-tight tabular-nums">{formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}</p>
          <span className="mt-4 flex min-h-10 items-center justify-between gap-2 rounded-full bg-[#F3F3EF] px-3 text-xs font-bold transition group-hover:bg-[#C8F500]">
            {product.availableForSale ? "Shop now" : "View details"} <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white transition group-hover:bg-[#171714] group-hover:text-white">↗</span>
          </span>
        </div>
      </Link>
    </article>
  );
}

export function ProductGrid({ products }: { products: ShopifyProduct[] }) {
  if (products.length === 0) {
    return <div className="rounded-2xl border border-[#E4E1D9] bg-white p-10 text-center"><h2 className="font-serif text-xl">No finds just yet.</h2><p className="mt-2 text-sm text-black/60">Try again soon or explore another collection.</p></div>;
  }
  return <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
