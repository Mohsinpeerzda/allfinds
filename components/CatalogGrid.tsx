"use client";
import { useState } from "react";
import { ProductGrid } from "./ProductCard";
import type { ShopifyProduct } from "@/lib/shopify";
export function CatalogGrid({ products }: { products: ShopifyProduct[] }) {
  const [available, setAvailable] = useState(false);
  const [sort, setSort] = useState("default");
  const items = products.filter(p => !available || p.availableForSale);
  if (sort === "low" || sort === "high") items.sort((a, b) => (Number(a.priceRange.minVariantPrice.amount) - Number(b.priceRange.minVariantPrice.amount)) * (sort === "low" ? 1 : -1));
  if (sort === "name") items.sort((a,b) => a.title.localeCompare(b.title));
  return <><div className="af-catalog-toolbar"><label><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} /> Available only</label><label>Sort this page <select value={sort} onChange={e => setSort(e.target.value)}><option value="default">Default</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name A–Z</option></select></label></div><ProductGrid products={items} /></>;
}
