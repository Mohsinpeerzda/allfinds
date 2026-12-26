import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getAllCatalogHandles, getHomepageContent, getPublishedCustomerPageHandles } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  if (!baseUrl) return [];
  await connection();

  const base: MetadataRoute.Sitemap = [
    { url: new URL("/", baseUrl).toString(), changeFrequency: "daily", priority: 1 },
    { url: new URL("/collections", baseUrl).toString(), changeFrequency: "daily", priority: 0.8 },
    { url: new URL("/collections/all", baseUrl).toString(), changeFrequency: "daily", priority: 0.8 },
    { url: new URL("/new-arrivals", baseUrl).toString(), changeFrequency: "daily", priority: 0.8 },
    { url: new URL("/the-edit", baseUrl).toString(), changeFrequency: "weekly", priority: 0.7 },
  ];
  let trendingConfigured = false;
  try {
    trendingConfigured = Boolean((await getHomepageContent()).trendingCollectionHandle);
  } catch (error) {
    console.error("Sitemap Trending selection fetch failed; omitting Trending route.", error);
  }
  if (trendingConfigured) {
    base.push({ url: new URL("/trending", baseUrl).toString(), changeFrequency: "daily", priority: 0.8 });
  }
  let customerPages: MetadataRoute.Sitemap = [];
  try {
    const handles = await getPublishedCustomerPageHandles();
    customerPages = handles.map((handle) => ({
      url: new URL(`/pages/${handle}`, baseUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.4,
    }));
  } catch (error) {
    console.error("Sitemap customer-page fetch failed; omitting customer pages.", error);
  }
  try {
    const { productHandles, collectionHandles } = await getAllCatalogHandles();
    return [
      ...base,
      ...customerPages,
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
    console.error("Sitemap catalogue fetch failed; serving available core and customer routes only.");
    return [...base, ...customerPages];
  }
}
