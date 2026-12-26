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
      <a href={`/products/${product.handle}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-[#080808] focus-visible:ring-offset-4">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#EFEEE9]">
          {product.featuredImage ? (
            <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-700 ease-out group-hover:scale-[1.035]" />
          ) : (
            <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_50%_36%,#ffffff_0%,#efeee9_58%,#e5e2da_100%)] text-xs font-semibold tracking-[0.22em] text-black/45">ALLFINDS</div>
          )}
          {(!product.availableForSale || onSale) && (
            <span className="absolute left-3 top-3 bg-[#FAF9F6] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.15em]">
              {!product.availableForSale ? "Sold out" : "Sale"}
            </span>
          )}
          <span aria-hidden="true" className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-2 place-items-center bg-[#FAF9F6] text-lg opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">↗</span>
        </div>
        <h2 className="mt-4 line-clamp-2 text-[13px] font-semibold leading-5 transition group-hover:underline group-hover:underline-offset-4">{product.title}</h2>
        <p className="mt-2 flex flex-wrap gap-x-2 text-sm">
          <span>{formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}</span>
          {onSale && <del className="text-black/45">{formatPrice(product.compareAtPriceRange.minVariantPrice.amount, product.compareAtPriceRange.minVariantPrice.currencyCode)}</del>}
        </p>
      </a>
    </article>
  );
}

export function ProductGrid({ products }: { products: ShopifyProduct[] }) {
  if (products.length === 0) {
    return <div className="rounded-xl bg-[#E9E9E1] p-10 text-center"><h2 className="text-xl font-bold">No finds just yet.</h2><p className="mt-2 text-sm text-[#66665F]">Try again soon or explore another collection.</p></div>;
  }
  return <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>;
}
