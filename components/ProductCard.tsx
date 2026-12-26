import Image from "next/image";
import type { ShopifyProduct } from "@/lib/shopify";

export function formatPrice(amount: string, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const price = Number(product.priceRange.minVariantPrice.amount);
  const compareAtPrice = Number(product.compareAtPriceRange.minVariantPrice.amount);
  const onSale = Number.isFinite(price) && Number.isFinite(compareAtPrice) && compareAtPrice > price;

  return (
    <article className="group min-w-0">
      <a href={`/products/${product.handle}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-4">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#EDEBE4]">
          {product.featuredImage ? (
            <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-700 ease-out group-hover:scale-[1.035]" />
          ) : (
            <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_50%_36%,#ffffff_0%,#edebe4_58%,#e4e1d9_100%)] text-[10px] font-semibold tracking-[0.22em] text-black/45">ALLFINDS</div>
          )}
          {(!product.availableForSale || onSale) && (
            <span className="absolute left-3 top-3 bg-[#F8F7F3] px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.15em]">
              {!product.availableForSale ? "Sold out" : "Sale"}
            </span>
          )}
          <span aria-hidden="true" className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-[#F8F7F3] text-base opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">↗</span>
        </div>
        <h2 className="mt-4 line-clamp-2 text-[13px] font-medium leading-5 transition group-hover:underline group-hover:underline-offset-4">{product.title}</h2>
        <p className="mt-2 flex flex-wrap gap-x-2 text-[13px]">
          <span>{formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}</span>
          {onSale && <del className="text-black/45">{formatPrice(product.compareAtPriceRange.minVariantPrice.amount, product.compareAtPriceRange.minVariantPrice.currencyCode)}</del>}
        </p>
      </a>
    </article>
  );
}

export function ProductGrid({ products }: { products: ShopifyProduct[] }) {
  if (products.length === 0) {
    return <div className="border border-[#E4E1D9] bg-[#EDEBE4] p-10 text-center"><h2 className="font-serif text-xl">No finds just yet.</h2><p className="mt-2 text-sm text-black/60">Try again soon or explore another collection.</p></div>;
  }
  return <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
