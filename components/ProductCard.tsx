import Image from "next/image";
import type { ShopifyProduct } from "@/lib/shopify";

export function formatPrice(amount: string, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function ProductCard({ product }: { product: ShopifyProduct }) {
  return (
    <article className="group min-w-0">
      <a href={`/products/${product.handle}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#E9E9E1]">
          {product.featuredImage ? (
            <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} fill sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[#777]">ALLFINDS</div>
          )}
          {!product.availableForSale && <span className="absolute left-3 top-3 bg-white px-3 py-1 text-[10px] font-bold uppercase">Sold out</span>}
        </div>
        <h2 className="mt-4 line-clamp-2 text-sm font-bold">{product.title}</h2>
        <p className="mt-2 flex gap-2 text-sm text-[#66665F]">
          <span>{formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}</span>
          {Number(product.priceRange.compareAtPriceRange.minVariantPrice.amount) > Number(product.priceRange.minVariantPrice.amount) && <del>{formatPrice(product.priceRange.compareAtPriceRange.minVariantPrice.amount, product.priceRange.compareAtPriceRange.minVariantPrice.currencyCode)}</del>}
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
