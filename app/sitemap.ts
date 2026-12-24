import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getAllCatalogHandles } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  if (!baseUrl) return [];
  await connection();

  const base: MetadataRoute.Sitemap = [
    { url: new URL("/", baseUrl).toString(), changeFrequency: "daily", priority: 1 },
    { url: new URL("/collections", baseUrl).toString(), changeFrequency: "daily", priority: 0.8 },
    { url: new URL("/collections/all", baseUrl).toString(), changeFrequency: "daily", priority: 0.8 },
  ];
  try {
    const { productHandles, collectionHandles } = await getAllCatalogHandles();
    return [
      ...base,
      ...collectionHandles.map((handle) => ({
      url: new URL(`/collections/${handle}`, baseUrl).toString(),
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...productHandles.map((handle) => ({
      url: new URL(`/products/${handle}`, baseUrl).toString(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ];
  } catch {
    console.error("Sitemap catalogue fetch failed; serving core routes only.");
    return base;
  }
}
