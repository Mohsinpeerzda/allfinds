import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { customerPages, isCustomerPageReady, supportEmail as defaultSupportEmail } from "@/lib/customer-pages";

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
const version = process.env.SHOPIFY_API_VERSION || "2026-10";

export const shopifyCacheTags = {
  products: "shopify-products",
  collections: "shopify-collections",
  homepage: "shopify-homepage",
  siteSettings: "shopify-site-settings",
  pages: "shopify-pages",
  faq: "shopify-faq",
} as const;

export type ShopifyImage = { url: string; altText: string | null; width?: number; height?: number };
export type ShopifyMoney = { amount: string; currencyCode: string };
export type ShopifySEO = { title: string | null; description: string | null };
export type ShopifyPageInfo = {
  startCursor: string | null;
  endCursor: string | null;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
};
export type ShopifyPage<T> = { nodes: T[]; pageInfo: ShopifyPageInfo; error: boolean };
export type ShopifyVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: ShopifyMoney;
  compareAtPrice: ShopifyMoney | null;
  image: ShopifyImage | null;
};
export type ShopifyVariantWithProduct = ShopifyVariant & {
  product: Pick<ShopifyProduct, "id" | "title" | "handle">;
};
export type ShopifyProduct = {
  id: string;
  title: string;
  handle: string;
  description: string;
  availableForSale: boolean;
  featuredImage: ShopifyImage | null;
  images?: { nodes: ShopifyImage[] };
  previewImages?: { nodes: ShopifyImage[] };
  previewVariants?: { nodes: ShopifyVariant[] };
  priceRange: { minVariantPrice: ShopifyMoney };
  compareAtPriceRange: { minVariantPrice: ShopifyMoney };
  seo?: ShopifySEO | null;
  variants?: { nodes: ShopifyVariant[] };
};
export type ShopifyCollection = {
  id: string;
  title: string;
  handle: string;
  description: string;
  image: ShopifyImage | null;
  seo?: ShopifySEO | null;
  products: { nodes: ShopifyProduct[] };
};
export type ShopifyCollectionSummary = Omit<ShopifyCollection, "products">;

export type HomepageCategory = {
  name: string;
  number: string;
  collectionHandle: string | null;
  href: string;
  image: ShopifyImage | null;
  displayOrder: number;
};
export type HomepageLink = { label: string; href: string; displayOrder: number; openInNewTab: boolean };
export type HomepagePromo = { title: string; body: string; label: string; href: string; image: ShopifyImage | null; displayOrder: number };
export type HomepagePromise = { icon: string; title: string; description: string; displayOrder: number };
export type HomepageContent = {
  heroVisible: boolean;
  campaignTitle?: string;
  campaignDescription?: string;
  campaignButtonLabel?: string;
  campaignButtonHref?: string;
  campaignImage?: ShopifyImage | null;
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroButtonLabel: string;
  heroButtonHref: string;
  heroCardTitle: string;
  heroImage: ShopifyImage | null;
  heroCardImage: ShopifyImage | null;
  categoriesVisible: boolean;
  categoriesEyebrow: string;
  categoriesTitle: string;
  categoriesViewAllLabel: string;
  categoriesViewAllHref: string;
  promisesEyebrow: string;
  promisesTitle: string;
  promisesDescription: string;
  banners: HomepagePromo[];
  promotionsVisible: boolean;
  categories: HomepageCategory[];
  promises: HomepagePromise[];
  promisesVisible: boolean;
  navigation: HomepageLink[];
  trendingVisible: boolean;
  trendingEyebrow: string;
  trendingTitle: string;
  trendingDescription: string;
  trendingCollectionHandle: string | null;
  trendingProductsLimit: number;
  trendingViewAllLabel: string;
  trendingViewAllHref: string;
  newArrivalsVisible: boolean;
  newArrivalsEyebrow: string;
  newArrivalsTitle: string;
  newArrivalsDescription: string;
  newArrivalsProductsLimit: number;
  newArrivalsViewAllLabel: string;
  newArrivalsViewAllHref: string;
  brandStoryVisible: boolean;
  brandStoryHeading: string;
  brandStoryDescription: string;
  brandStoryImage: ShopifyImage | null;
  brandStoryButtonLabel: string;
  brandStoryButtonHref: string;
  faqPreviewVisible: boolean;
  faqEyebrow: string;
  faqTitle: string;
  faqViewAllLabel: string;
  faqViewAllHref: string;
  footerText: string;
};
export type ShopifySiteSettings = {
  announcementEnabled: boolean;
  announcementText: string;
  announcementBackgroundColor: string;
  announcementTextColor: string;
  announcementHref: string | null;
  headerNavigationVisible: boolean;
  logo: ShopifyImage | null;
  desktopLogoWidth: number;
  mobileLogoWidth: number;
  footerVisible: boolean;
  footerBrandDescription: string;
  footerTagline: string;
  supportEmail: string;
  copyrightText: string;
  footerShopLinks: HomepageLink[];
  footerCareLinks: HomepageLink[];
  footerAboutLinks: HomepageLink[];
  footerSocialLinks: HomepageLink[];
  metadataTitle: string;
  metadataDescription: string;
};
export type ShopifyContentPage = {
  handle: string;
  title: string;
  body: string;
  bodySummary: string;
  seo: { title: string | null; description: string | null } | null;
};
export type ShopifyFaqItem = { id: string; question: string; answer: string; category: string | null };
export type ShopifyCartLine = {
  id: string;
  quantity: number;
  merchandise: ShopifyVariant & { product: Pick<ShopifyProduct, "title" | "handle"> };
  cost: { totalAmount: ShopifyMoney };
};
export type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: ShopifyMoney; totalAmount: ShopifyMoney };
  lines: { nodes: ShopifyCartLine[] };
};

export async function shopifyFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  if (!domain || !token) {
    const missingConfig = [!domain && "SHOPIFY_STORE_DOMAIN", !token && "SHOPIFY_STOREFRONT_PRIVATE_TOKEN"].filter(Boolean);
    console.error("Shopify Storefront configuration is incomplete.", { missing: missingConfig });
    throw new Error("Shopify environment variables are missing.");
  }

  let response: Response;
  try {
    response = await fetch(`https://${domain}/api/${version}/graphql.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Shopify-Storefront-Private-Token": token,
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch (error) {
    console.error("Shopify Storefront network request failed.", {
      error: error instanceof Error ? error.message : "Unknown network error",
    });
    throw new Error("Shopify Storefront request failed.");
  }

  const responseBody = await response.text();
  let result: { data?: T; errors?: { message?: string }[] };
  try {
    result = JSON.parse(responseBody) as { data?: T; errors?: { message?: string }[] };
  } catch {
    console.error("Shopify Storefront returned a non-JSON response.", {
      status: response.status,
      contentType: response.headers.get("content-type"),
    });
    throw new Error("Shopify Storefront returned an invalid response.");
  }

  if (!response.ok || result.errors?.length) {
    const messages = result.errors?.map((error) => error.message || "Unknown GraphQL error") || [];
    console.error("Shopify Storefront API error.", { status: response.status, graphQLErrors: messages });
    throw new Error(`Shopify API returned HTTP ${response.status}`);
  }
  if (!result.data) {
    console.error("Shopify Storefront response did not include data.", { status: response.status });
    throw new Error("Shopify Storefront returned an empty response.");
  }
  return result.data;
}

const productSummaryFields = `
  id title handle description availableForSale
  featuredImage { url altText width height }
  previewImages: images(first: 2) { nodes { url altText width height } }
  previewVariants: variants(first: 2) { nodes { id title availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode } image { url altText width height } } }
  priceRange { minVariantPrice { amount currencyCode } }
  compareAtPriceRange { minVariantPrice { amount currencyCode } }
  seo { title description }
`;

const productDetailFields = `${productSummaryFields}
  images(first: 10) { nodes { url altText width height } }
  variants(first: 250) {
    nodes { id title availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode } image { url altText width height } }
  }
`;

function validateCheckoutUrl(cart: ShopifyCart): ShopifyCart {
  let url: URL;
  try {
    url = new URL(cart.checkoutUrl);
  } catch {
    throw new Error("Shopify returned an invalid checkout URL.");
  }
  const allowedHosts = new Set(
    [domain, process.env.SHOPIFY_CHECKOUT_HOST]
      .filter((host): host is string => Boolean(host))
      .map((host) => host.toLowerCase()),
  );
  if (url.protocol !== "https:" || !allowedHosts.has(url.hostname.toLowerCase())) {
    throw new Error("Shopify returned an invalid checkout URL.");
  }
  return cart;
}

export async function getProductVariantById(id: string): Promise<ShopifyVariantWithProduct | null> {
  const data = await shopifyFetch<{ node: ShopifyVariantWithProduct | null }>(
    `query ProductVariantById($id: ID!) { node(id: $id) { ... on ProductVariant { id title availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode } image { url altText width height } product { id title handle } } } }`,
    { id },
  );
  return data.node;
}

export async function getProductByHandle(handle: string): Promise<ShopifyProduct | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(shopifyCacheTags.products);
  const data = await shopifyFetch<{ product: ShopifyProduct | null }>(
    `query ProductByHandle($handle: String!) { product(handle: $handle) { ${productDetailFields} } }`,
    { handle },
  );
  return data.product;
}

function validCursor(cursor?: string): cursor is string {
  return Boolean(cursor && cursor.length <= 512 && /^[A-Za-z0-9_+/=:-]+$/.test(cursor));
}

export async function getProductsPage({
  first = 24,
  after,
  before,
  query,
  sortKey,
  reverse,
}: { first?: number; after?: string; before?: string; query?: string; sortKey?: "CREATED_AT"; reverse?: boolean }): Promise<ShopifyPage<ShopifyProduct>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(shopifyCacheTags.products);
  const pageSize = Number.isInteger(first) ? Math.min(Math.max(first, 1), 50) : 24;
  if ((after && !validCursor(after)) || (before && !validCursor(before))) {
    return { nodes: [], pageInfo: { startCursor: null, endCursor: null, hasPreviousPage: false, hasNextPage: false }, error: true };
  }
  try {
    const data = await shopifyFetch<{ products: { nodes: ShopifyProduct[]; pageInfo: ShopifyPageInfo } }>(
      `query ProductsPage($first: Int, $last: Int, $after: String, $before: String, $query: String, $sortKey: ProductSortKeys, $reverse: Boolean) { products(first: $first, last: $last, after: $after, before: $before, query: $query, sortKey: $sortKey, reverse: $reverse) { nodes { ${productSummaryFields} } pageInfo { startCursor endCursor hasPreviousPage hasNextPage } } }`,
      {
        first: before ? null : pageSize,
        last: before ? pageSize : null,
        after: after || null,
        before: before || null,
        query: query || null,
        sortKey: sortKey || null,
        reverse: reverse ?? null,
      },
    );
    return { ...data.products, error: false };
  } catch {
    return { nodes: [], pageInfo: { startCursor: null, endCursor: null, hasPreviousPage: false, hasNextPage: false }, error: true };
  }
}

export async function getProducts(first = 24, query?: string): Promise<ShopifyProduct[]> {
  const page = await getProductsPage({ first, query });
  if (page.error) throw new Error("Shopify products are temporarily unavailable.");
  return page.nodes;
}

export async function getCollections(): Promise<ShopifyCollectionSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(shopifyCacheTags.collections);
  const data = await shopifyFetch<{ collections: { nodes: ShopifyCollectionSummary[] } }>(
    `query Collections { collections(first: 50) { nodes { id title handle description image { url altText width height } seo { title description } } } }`,
  );
  return data.collections.nodes;
}

export async function getCollectionsPage(after?: string, before?: string): Promise<ShopifyPage<ShopifyCollectionSummary>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(shopifyCacheTags.collections);
  if ((after && !validCursor(after)) || (before && !validCursor(before))) {
    return { nodes: [], pageInfo: { startCursor: null, endCursor: null, hasPreviousPage: false, hasNextPage: false }, error: true };
  }
  try {
    const data = await shopifyFetch<{ collections: { nodes: ShopifyCollectionSummary[]; pageInfo: ShopifyPageInfo } }>(
      `query CollectionsPage($first: Int, $last: Int, $after: String, $before: String) { collections(first: $first, last: $last, after: $after, before: $before) { nodes { id title handle description image { url altText width height } seo { title description } } pageInfo { startCursor endCursor hasPreviousPage hasNextPage } } }`,
      { first: before ? null : 24, last: before ? 24 : null, after: after || null, before: before || null },
    );
    return { ...data.collections, error: false };
  } catch {
    return { nodes: [], pageInfo: { startCursor: null, endCursor: null, hasPreviousPage: false, hasNextPage: false }, error: true };
  }
}

export async function getCollectionProductsPage(handle: string, after?: string, before?: string, first = 24): Promise<{
  collection: ShopifyCollectionSummary | null;
  products: ShopifyPage<ShopifyProduct>;
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag(shopifyCacheTags.products, shopifyCacheTags.collections);
  const empty: ShopifyPage<ShopifyProduct> = {
    nodes: [], pageInfo: { startCursor: null, endCursor: null, hasPreviousPage: false, hasNextPage: false }, error: false,
  };
  if ((after && !validCursor(after)) || (before && !validCursor(before))) return { collection: null, products: { ...empty, error: true } };
  const pageSize = Number.isInteger(first) ? Math.min(Math.max(first, 1), 50) : 24;
  try {
    const data = await shopifyFetch<{ collection: (ShopifyCollectionSummary & { products: { nodes: ShopifyProduct[]; pageInfo: ShopifyPageInfo } }) | null }>(
      `query CollectionProductsPage($handle: String!, $first: Int, $last: Int, $after: String, $before: String) { collection(handle: $handle) { id title handle description image { url altText width height } seo { title description } products(first: $first, last: $last, after: $after, before: $before) { nodes { ${productSummaryFields} } pageInfo { startCursor endCursor hasPreviousPage hasNextPage } } } }`,
      { handle, first: before ? null : pageSize, last: before ? pageSize : null, after: after || null, before: before || null },
    );
    if (!data.collection) return { collection: null, products: empty };
    const { products, ...collection } = data.collection;
    return { collection, products: { ...products, error: false } };
  } catch {
    return { collection: null, products: { ...empty, error: true } };
  }
}

export async function getCollectionByHandle(handle: string): Promise<ShopifyCollectionSummary | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(shopifyCacheTags.collections);
  const data = await shopifyFetch<{ collection: ShopifyCollectionSummary | null }>(
    `query CollectionByHandle($handle: String!) { collection(handle: $handle) { id title handle description image { url altText width height } seo { title description } } }`,
    { handle },
  );
  return data.collection;
}

async function collectAllHandles(kind: "products" | "collections"): Promise<string[]> {
  type HandlePage = { nodes: { handle: string }[]; pageInfo: { endCursor: string | null; hasNextPage: boolean } };
  const handles: string[] = [];
  const cursors = new Set<string>();
  let after: string | null = null;
  while (true) {
    if (after && cursors.has(after)) throw new Error("Shopify returned a repeated catalogue cursor.");
    if (after) cursors.add(after);
    const query = kind === "products"
      ? `query ProductHandles($after: String) { products(first: 250, after: $after) { nodes { handle } pageInfo { endCursor hasNextPage } } }`
      : `query CollectionHandles($after: String) { collections(first: 250, after: $after) { nodes { handle } pageInfo { endCursor hasNextPage } } }`;
    if (kind === "products") {
      const productData: { products: HandlePage } = await shopifyFetch(query, { after });
      handles.push(...productData.products.nodes.map((node: { handle: string }) => node.handle));
      if (!productData.products.pageInfo.hasNextPage) return handles;
      if (!validCursor(productData.products.pageInfo.endCursor || undefined)) throw new Error("Shopify returned an invalid product cursor.");
      after = productData.products.pageInfo.endCursor;
    } else {
      const collectionData: { collections: HandlePage } = await shopifyFetch(query, { after });
      handles.push(...collectionData.collections.nodes.map((node: { handle: string }) => node.handle));
      if (!collectionData.collections.pageInfo.hasNextPage) return handles;
      if (!validCursor(collectionData.collections.pageInfo.endCursor || undefined)) throw new Error("Shopify returned an invalid collection cursor.");
      after = collectionData.collections.pageInfo.endCursor;
    }
    if (handles.length > 50_000) throw new Error("The catalogue exceeds a single sitemap’s URL limit.");
  }
}

export async function getAllCatalogHandles(): Promise<{ productHandles: string[]; collectionHandles: string[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag(shopifyCacheTags.products, shopifyCacheTags.collections);
  const [productHandles, collectionHandles] = await Promise.all([
    collectAllHandles("products"),
    collectAllHandles("collections"),
  ]);
  return { productHandles, collectionHandles };
}

type CmsReference = {
  __typename?: string;
  handle?: string | null;
  title?: string | null;
  image?: ShopifyImage | null;
  fields?: CmsField[];
};
type CmsField = {
  key: string;
  value: string | null;
  reference?: CmsReference | null;
  references?: { nodes: CmsReference[] } | null;
};
type CmsMetaobject = { id?: string; handle?: string; fields: CmsField[] };

export const defaultHomepageContent: HomepageContent = {
  heroVisible: true,
  heroEyebrow: "THE EVERYDAY EDIT",
  heroTitle: "Find your next favourite thing.",
  heroDescription: "Trending discoveries. Everyday essentials. Unexpected favourites.",
  heroButtonLabel: "EXPLORE THE COLLECTION",
  heroButtonHref: "/collections/all",
  heroCardTitle: "",
  heroImage: null,
  heroCardImage: null,
  categoriesVisible: false,
  categoriesEyebrow: "A FEW PLACES TO START",
  categoriesTitle: "Find your kind of good.",
  categoriesViewAllLabel: "EXPLORE ALL",
  categoriesViewAllHref: "/collections",
  promisesEyebrow: "GOOD FINDS, BETTER EVERYDAY",
  promisesTitle: "",
  promisesDescription: "",
  banners: [],
  promotionsVisible: false,
  categories: [],
  promises: [],
  promisesVisible: false,
  navigation: [
    { label: "New Arrivals", href: "/new-arrivals", displayOrder: 1, openInNewTab: false },
    { label: "Trending", href: "/trending", displayOrder: 2, openInNewTab: false },
    { label: "The Edit", href: "/the-edit", displayOrder: 3, openInNewTab: false },
    { label: "About", href: "/pages/about", displayOrder: 4, openInNewTab: false },
  ],
  trendingVisible: false,
  trendingEyebrow: "SHOPIFY-CURATED SELECTION",
  trendingTitle: "Trending finds",
  trendingDescription: "",
  trendingCollectionHandle: null,
  trendingProductsLimit: 4,
  trendingViewAllLabel: "VIEW THE SELECTION",
  trendingViewAllHref: "/trending",
  newArrivalsVisible: true,
  newArrivalsEyebrow: "JUST ADDED",
  newArrivalsTitle: "New Arrivals",
  newArrivalsDescription: "The latest additions to the ALLFINDS collection, newest first.",
  newArrivalsProductsLimit: 4,
  newArrivalsViewAllLabel: "VIEW NEW ARRIVALS",
  newArrivalsViewAllHref: "/new-arrivals",
  brandStoryVisible: false,
  brandStoryHeading: "",
  brandStoryDescription: "",
  brandStoryImage: null,
  brandStoryButtonLabel: "",
  brandStoryButtonHref: "/pages/about",
  faqPreviewVisible: true,
  faqEyebrow: "A LITTLE MORE TO KNOW",
  faqTitle: "Frequently asked questions",
  faqViewAllLabel: "VISIT THE HELP CENTRE",
  faqViewAllHref: "/pages/faq",
  footerText: "",
};

export const defaultSiteSettings: ShopifySiteSettings = {
  announcementEnabled: false,
  announcementText: "",
  announcementBackgroundColor: "#EDEBE4",
  announcementTextColor: "#171714",
  announcementHref: null,
  headerNavigationVisible: true,
  logo: null,
  desktopLogoWidth: 144,
  mobileLogoWidth: 122,
  footerVisible: true,
  footerBrandDescription: "",
  footerTagline: "WHERE EVERY FIND MATTERS.",
  supportEmail: defaultSupportEmail,
  copyrightText: "",
  footerShopLinks: [],
  footerCareLinks: [],
  footerAboutLinks: [],
  footerSocialLinks: [],
  metadataTitle: "ALLFINDS | Where Every Find Matters.",
  metadataDescription: "Thoughtfully selected products that make everyday living more convenient, stylish and enjoyable.",
};

function fieldMap(fields: CmsField[] = []) {
  return new Map(fields.map((field) => [field.key, field]));
}

function textField(fields: Map<string, CmsField>, key: string, fallback = "") {
  const value = fields.get(key)?.value?.trim();
  return value || fallback;
}

function booleanField(fields: Map<string, CmsField>, key: string, fallback: boolean) {
  const value = fields.get(key)?.value?.trim().toLowerCase();
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

function numberField(fields: Map<string, CmsField>, key: string, fallback: number, min: number, max: number) {
  const value = Number(fields.get(key)?.value);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(Math.max(Math.trunc(value), min), max);
}

function displayOrder(fields: Map<string, CmsField>, fallback: number) {
  const value = fields.get("display_order")?.value ?? fields.get("sort_order")?.value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function safeContentHref(value: string | null | undefined, fallback: string) {
  const href = value?.trim();
  if (!href) return fallback;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  try {
    const url = new URL(href);
    return url.protocol === "https:" ? url.toString() : fallback;
  } catch {
    return fallback;
  }
}

function safeHexColor(value: string | null | undefined, fallback: string) {
  const color = value?.trim();
  return color && /^#[0-9a-f]{6}$/i.test(color) ? color : fallback;
}

function safeEmail(value: string | null | undefined, fallback: string) {
  const email = value?.trim();
  return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : fallback;
}

function orderedMetaobjects(references: CmsReference[]) {
  return references
    .filter((reference) => reference.__typename === "Metaobject")
    .map((reference, index) => ({ reference, values: fieldMap(reference.fields), index }))
    .filter(({ values }) => booleanField(values, "active", true))
    .sort((left, right) =>
      displayOrder(left.values, left.index) - displayOrder(right.values, right.index) ||
      left.index - right.index,
    );
}

function referenceImage(reference?: CmsReference | null): ShopifyImage | null {
  if (reference?.__typename !== "MediaImage" || !reference.image?.url) return null;
  return reference.image;
}

function metaobjectLink(values: Map<string, CmsField>, index: number): HomepageLink | null {
  const label = textField(values, "label");
  const page = values.get("page")?.reference;
  const pageHref = page?.__typename === "Page" && page.handle ? `/pages/${page.handle}` : null;
  const rawHref = pageHref || values.get("url")?.value;
  const href = safeContentHref(rawHref, "");
  if (!label || !href) return null;
  return {
    label,
    href,
    displayOrder: displayOrder(values, index),
    openInNewTab: booleanField(values, "open_in_new_tab", false),
  };
}

function referenceLinks(references: CmsReference[]) {
  return orderedMetaobjects(references)
    .map(({ values, index }) => metaobjectLink(values, index))
    .filter((link): link is HomepageLink => Boolean(link));
}

function metaobjectReferenceSelection() {
  return `... on Metaobject { id handle type fields { key value type reference { __typename ... on MediaImage { image { url altText width height } } ... on Collection { id title handle } ... on Page { handle title } } } }`;
}

function cmsReferenceSelection() {
  return `__typename ... on MediaImage { image { url altText width height } } ... on Collection { id title handle } ... on Page { handle title } ${metaobjectReferenceSelection()}`;
}

export async function getHomepageContent(): Promise<HomepageContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag(shopifyCacheTags.homepage, shopifyCacheTags.siteSettings);
  const fallback = defaultHomepageContent;
  try {
    const data = await shopifyFetch<{
      homepage: { nodes: CmsMetaobject[] };
      siteSettings: { nodes: CmsMetaobject[] };
    }>(
      `query AllfindsHomepage { homepage: metaobjects(type: "allfinds_homepage", first: 1) { nodes { fields { key value type reference { ${cmsReferenceSelection()} } references(first: 50) { nodes { ${cmsReferenceSelection()} } } } } } siteSettings: metaobjects(type: "allfinds_site_settings", first: 1) { nodes { fields { key value type reference { ${cmsReferenceSelection()} } references(first: 50) { nodes { ${cmsReferenceSelection()} } } } } } }`,
    );
    const root = data.homepage.nodes[0];
    if (!root) return fallback;
    const fields = fieldMap([...(data.siteSettings.nodes[0]?.fields || []), ...root.fields]);
    const references = (key: string) => fields.get(key)?.references?.nodes || [];
    const categories = orderedMetaobjects(references("categories")).map(({ values, index }) => {
      const selectedCollection = values.get("collection")?.reference;
      const handle = selectedCollection?.__typename === "Collection"
        ? selectedCollection.handle
        : values.get("collection_handle")?.value;
      const collectionHandle = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle || "") ? handle! : null;
      const destination = safeContentHref(values.get("destination_url")?.value, "");
      return {
        name: textField(values, "name"),
        number: textField(values, "number", String(index + 1).padStart(2, "0")),
        collectionHandle,
        href: destination || (collectionHandle ? `/collections/${collectionHandle}` : ""),
        image: referenceImage(values.get("image")?.reference),
        displayOrder: displayOrder(values, index),
      };
    }).filter((category) => category.name && category.href);
    const promises = orderedMetaobjects(references("brand_promises")).map(({ values, index }) => ({
      icon: textField(values, "icon"),
      title: textField(values, "title"),
      description: textField(values, "description"),
      displayOrder: displayOrder(values, index),
    })).filter((promise) => promise.title && promise.description);
    const navigation = referenceLinks(references("navigation_links"));
    const trendingCollection = fields.get("trending_collection")?.reference;
    const trendingCollectionHandle =
      trendingCollection?.__typename === "Collection" &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trendingCollection.handle || "")
        ? trendingCollection.handle!
        : null;
    const banners = orderedMetaobjects(references("promotional_banners")).map(({ values, index }) => {
      const buttonLabel = textField(values, "button_label");
      return {
        title: textField(values, "title"),
        body: textField(values, "body"),
        label: buttonLabel,
        href: safeContentHref(values.get("button_url")?.value, ""),
        image: referenceImage(values.get("image")?.reference),
        displayOrder: displayOrder(values, index),
      };
    }).filter((banner) => banner.title && banner.body && banner.label && banner.href);
    const brandStoryHeading = textField(fields, "brand_story_heading");
    const brandStoryDescription = textField(fields, "brand_story_description");
    const heroTitle = textField(fields, "hero_title", fallback.heroTitle);
    const heroImage = referenceImage(fields.get("hero_image")?.reference);
    const categoriesVisible = booleanField(fields, "show_categories", categories.some((category) => category.image)) &&
      categories.some((category) => category.image);
    const promotionsVisible = booleanField(fields, "show_promotions", banners.length > 0) && banners.length > 0;
    const promisesVisible = booleanField(fields, "show_promises", promises.length > 0) && promises.length > 0;
    const brandStoryVisible = booleanField(
      fields,
      "show_brand_story",
      Boolean(brandStoryHeading && brandStoryDescription),
    ) && Boolean(brandStoryHeading && brandStoryDescription);
    return {
      heroVisible: booleanField(fields, "show_hero", Boolean(heroTitle || heroImage)),
      campaignTitle: textField(fields, "campaign_title"),
      campaignDescription: textField(fields, "campaign_description"),
      campaignButtonLabel: textField(fields, "campaign_button_label"),
      campaignButtonHref: safeContentHref(fields.get("campaign_button_url")?.value, "/collections/all"),
      campaignImage: referenceImage(fields.get("campaign_image")?.reference),
      heroEyebrow: textField(fields, "hero_eyebrow", fallback.heroEyebrow),
      heroTitle,
      heroDescription: textField(fields, "hero_description", fallback.heroDescription),
      heroButtonLabel: textField(fields, "hero_button_label", fallback.heroButtonLabel),
      heroButtonHref: safeContentHref(fields.get("hero_button_url")?.value, fallback.heroButtonHref),
      heroCardTitle: textField(fields, "hero_card_title"),
      heroImage,
      heroCardImage: referenceImage(fields.get("hero_card_image")?.reference),
      banners,
      categoriesVisible,
      categoriesEyebrow: textField(fields, "categories_eyebrow", fallback.categoriesEyebrow),
      categoriesTitle: textField(fields, "categories_title", fallback.categoriesTitle),
      categoriesViewAllLabel: textField(fields, "categories_view_all_label", fallback.categoriesViewAllLabel),
      categoriesViewAllHref: safeContentHref(fields.get("categories_view_all_url")?.value, fallback.categoriesViewAllHref),
      promisesEyebrow: textField(fields, "promises_eyebrow", fallback.promisesEyebrow),
      promisesTitle: textField(fields, "promises_title"),
      promisesDescription: textField(fields, "promises_description"),
      promotionsVisible,
      categories,
      promises,
      promisesVisible,
      navigation: navigation.length ? navigation : fallback.navigation,
      trendingVisible: booleanField(fields, "show_trending", Boolean(trendingCollectionHandle)) && Boolean(trendingCollectionHandle),
      trendingEyebrow: textField(fields, "trending_eyebrow", fallback.trendingEyebrow),
      trendingTitle: textField(fields, "trending_title", fallback.trendingTitle),
      trendingDescription: textField(fields, "trending_description"),
      trendingCollectionHandle,
      trendingProductsLimit: numberField(fields, "trending_products_limit", fallback.trendingProductsLimit, 1, 12),
      trendingViewAllLabel: textField(fields, "trending_view_all_label", fallback.trendingViewAllLabel),
      trendingViewAllHref: safeContentHref(fields.get("trending_view_all_url")?.value, fallback.trendingViewAllHref),
      newArrivalsVisible: booleanField(fields, "show_new_arrivals", fallback.newArrivalsVisible),
      newArrivalsEyebrow: textField(fields, "new_arrivals_eyebrow", fallback.newArrivalsEyebrow),
      newArrivalsTitle: textField(fields, "new_arrivals_title", fallback.newArrivalsTitle),
      newArrivalsDescription: textField(fields, "new_arrivals_description", fallback.newArrivalsDescription),
      newArrivalsProductsLimit: numberField(fields, "new_arrivals_products_limit", fallback.newArrivalsProductsLimit, 1, 12),
      newArrivalsViewAllLabel: textField(fields, "new_arrivals_view_all_label", fallback.newArrivalsViewAllLabel),
      newArrivalsViewAllHref: safeContentHref(fields.get("new_arrivals_view_all_url")?.value, fallback.newArrivalsViewAllHref),
      brandStoryVisible,
      brandStoryHeading,
      brandStoryDescription,
      brandStoryImage: referenceImage(fields.get("brand_story_image")?.reference),
      brandStoryButtonLabel: textField(fields, "brand_story_button_label"),
      brandStoryButtonHref: safeContentHref(fields.get("brand_story_button_url")?.value, "/pages/about"),
      faqPreviewVisible: booleanField(fields, "show_faq_preview", fallback.faqPreviewVisible),
      faqEyebrow: textField(fields, "faq_eyebrow", fallback.faqEyebrow),
      faqTitle: textField(fields, "faq_title", fallback.faqTitle),
      faqViewAllLabel: textField(fields, "faq_view_all_label", fallback.faqViewAllLabel),
      faqViewAllHref: safeContentHref(fields.get("faq_view_all_url")?.value, fallback.faqViewAllHref),
      footerText: textField(fields, "footer_text", fallback.footerText),
    };
  } catch (error) {
    console.error("Homepage Metaobjects unavailable; using ALLFINDS defaults.", error);
    return fallback;
  }
}

export async function getSiteSettings(): Promise<ShopifySiteSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag(shopifyCacheTags.siteSettings);
  const fallback = defaultSiteSettings;
  try {
    const data = await shopifyFetch<{ metaobjects: { nodes: CmsMetaobject[] } }>(
      `query AllfindsSiteSettings { metaobjects(type: "allfinds_site_settings", first: 1) { nodes { fields { key value type reference { ${cmsReferenceSelection()} } references(first: 50) { nodes { ${cmsReferenceSelection()} } } } } } }`,
    );
    const entry = data.metaobjects.nodes[0];
    if (!entry) return fallback;
    const fields = fieldMap(entry.fields);
    return {
      announcementEnabled: booleanField(fields, "announcement_enabled", fallback.announcementEnabled),
      announcementText: textField(fields, "announcement_text"),
      announcementBackgroundColor: safeHexColor(fields.get("announcement_background_color")?.value, fallback.announcementBackgroundColor),
      announcementTextColor: safeHexColor(fields.get("announcement_text_color")?.value, fallback.announcementTextColor),
      announcementHref: fields.get("announcement_url")?.value
        ? safeContentHref(fields.get("announcement_url")?.value, "")
        : null,
      headerNavigationVisible: booleanField(fields, "show_header_navigation", fallback.headerNavigationVisible),
      logo: referenceImage(fields.get("header_logo")?.reference),
      desktopLogoWidth: numberField(fields, "logo_width_desktop", fallback.desktopLogoWidth, 100, 200),
      mobileLogoWidth: numberField(fields, "logo_width_mobile", fallback.mobileLogoWidth, 80, 150),
      footerVisible: booleanField(fields, "show_footer", fallback.footerVisible),
      footerBrandDescription: textField(fields, "footer_brand_description"),
      footerTagline: textField(fields, "footer_tagline", fallback.footerTagline),
      supportEmail: safeEmail(fields.get("support_email")?.value, fallback.supportEmail),
      copyrightText: textField(fields, "copyright_text"),
      footerShopLinks: referenceLinks(fields.get("footer_shop_links")?.references?.nodes || []),
      footerCareLinks: referenceLinks(fields.get("footer_care_links")?.references?.nodes || []),
      footerAboutLinks: referenceLinks(fields.get("footer_about_links")?.references?.nodes || []),
      footerSocialLinks: referenceLinks(fields.get("footer_social_links")?.references?.nodes || []),
      metadataTitle: textField(fields, "metadata_title", fallback.metadataTitle),
      metadataDescription: textField(fields, "metadata_description", fallback.metadataDescription),
    };
  } catch (error) {
    console.error("Shopify site settings unavailable; using safe defaults.", error);
    return fallback;
  }
}

export async function getCustomerPages(): Promise<{ pages: ShopifyContentPage[]; error: boolean }> {
  "use cache";
  cacheLife("minutes");
  cacheTag(shopifyCacheTags.pages);
  try {
    const selections = customerPages.map(({ handle }) => {
      const alias = `customer_${handle.replace(/-/g, "_")}`;
      return `${alias}: page(handle: "${handle}") { handle title body bodySummary seo { title description } }`;
    });
    const data = await shopifyFetch<Record<string, ShopifyContentPage | null>>(
      `query AllfindsCustomerPages { ${selections.join(" ")} }`,
    );
    return {
      pages: customerPages.flatMap(({ handle }) => {
        const page = data[`customer_${handle.replace(/-/g, "_")}`];
        return page ? [page] : [];
      }),
      error: false,
    };
  } catch (error) {
    console.error("Shopify customer pages unavailable.", error);
    return { pages: [], error: true };
  }
}

export async function getPublishedCustomerPageHandles(): Promise<string[]> {
  const result = await getCustomerPages();
  if (result.error) return [];
  const readyPages = result.pages.filter((page) => isCustomerPageReady(page.body));
  if (!readyPages.some((page) => page.handle === "faq")) return readyPages.map((page) => page.handle);

  let hasFaqContent = false;
  try {
    hasFaqContent = (await getFaqItems()).length > 0;
  } catch (error) {
    console.error("FAQ content unavailable while generating the sitemap.", error);
  }
  return readyPages
    .filter((page) => page.handle !== "faq" || hasFaqContent)
    .map((page) => page.handle);
}

export async function getFaqItems(): Promise<ShopifyFaqItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(shopifyCacheTags.faq);
  const data = await shopifyFetch<{ metaobjects: { nodes: CmsMetaobject[] } }>(
    `query AllfindsFaq { metaobjects(type: "allfinds_faq_item", first: 50) { nodes { id handle fields { key value type } } } }`,
  );
  return data.metaobjects.nodes
    .map((item, index) => {
      const fields = fieldMap(item.fields);
      const parsedOrder = displayOrder(fields, index);
      return {
        id: item.id || item.handle || `faq-${index}`,
        question: fields.get("question")?.value?.trim() || "",
        answer: fields.get("answer")?.value?.trim() || "",
        category: fields.get("category")?.value?.trim() || null,
        order: parsedOrder,
        active: booleanField(fields, "active", false),
      };
    })
    .filter((item) => item.active && item.question && item.answer)
    .sort((left, right) => left.order - right.order)
    .map(({ id, question, answer, category }) => ({ id, question, answer, category }));
}

const cartFields = `
  id checkoutUrl totalQuantity
  cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
  lines(first: 100) {
    nodes {
      id quantity
      cost { totalAmount { amount currencyCode } }
      merchandise {
        ... on ProductVariant {
          id title availableForSale price { amount currencyCode } compareAtPrice { amount currencyCode }
          image { url altText width height }
          product { title handle }
        }
      }
    }
  }
`;

export async function getCart(id: string): Promise<ShopifyCart | null> {
  const data = await shopifyFetch<{ cart: ShopifyCart | null }>(
    `query Cart($id: ID!) { cart(id: $id) { ${cartFields} } }`,
    { id },
  );
  return data.cart ? validateCheckoutUrl(data.cart) : null;
}

export async function createCart(variantId: string, quantity: number): Promise<ShopifyCart> {
  const data = await shopifyFetch<{ cartCreate: { cart: ShopifyCart | null; userErrors: { message: string }[] } }>(
    `mutation CartCreate($lines: [CartLineInput!]) { cartCreate(input: { lines: $lines }) { cart { ${cartFields} } userErrors { message } } }`,
    { lines: [{ merchandiseId: variantId, quantity }] },
  );
  const result = data.cartCreate;
  if (result.userErrors.length || !result.cart) throw new Error("Shopify could not create the cart.");
  return validateCheckoutUrl(result.cart);
}

export async function addCartLine(cartId: string, variantId: string, quantity: number): Promise<ShopifyCart> {
  const data = await shopifyFetch<{ cartLinesAdd: { cart: ShopifyCart | null; userErrors: { message: string }[] } }>(
    `mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${cartFields} } userErrors { message } } }`,
    { cartId, lines: [{ merchandiseId: variantId, quantity }] },
  );
  const result = data.cartLinesAdd;
  if (result.userErrors.length || !result.cart) throw new Error("Shopify could not add this item to the cart.");
  return validateCheckoutUrl(result.cart);
}

export async function updateCartLine(cartId: string, lineId: string, quantity: number): Promise<ShopifyCart> {
  const data = await shopifyFetch<{ cartLinesUpdate: { cart: ShopifyCart | null; userErrors: { message: string }[] } }>(
    `mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${cartFields} } userErrors { message } } }`,
    { cartId, lines: [{ id: lineId, quantity }] },
  );
  const result = data.cartLinesUpdate;
  if (result.userErrors.length || !result.cart) throw new Error("Shopify could not update the cart.");
  return validateCheckoutUrl(result.cart);
}

export async function removeCartLine(cartId: string, lineId: string): Promise<ShopifyCart> {
  const data = await shopifyFetch<{ cartLinesRemove: { cart: ShopifyCart | null; userErrors: { message: string }[] } }>(
    `mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) { cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${cartFields} } userErrors { message } } }`,
    { cartId, lineIds: [lineId] },
  );
  const result = data.cartLinesRemove;
  if (result.userErrors.length || !result.cart) throw new Error("Shopify could not remove this item from the cart.");
  return validateCheckoutUrl(result.cart);
}
