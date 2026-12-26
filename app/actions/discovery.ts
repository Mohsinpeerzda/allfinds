"use server";

import { getProductsPage } from "@/lib/shopify";

export async function getProductSuggestions(query: string) {
  const normalizedQuery = query.trim().slice(0, 100);
  if (normalizedQuery.length < 2) return { products: [], error: false };

  const result = await getProductsPage({ first: 5, query: normalizedQuery });
  if (result.error) {
    console.error("Shopify product suggestions are temporarily unavailable.");
    return { products: [], error: true };
  }

  return { products: result.nodes, error: false };
}
