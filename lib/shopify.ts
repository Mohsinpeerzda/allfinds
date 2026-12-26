import "server-only";

import { cacheLife } from "next/cache";
import { customerPages, isCustomerPageReady } from "@/lib/customer-pages";

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
const version = process.env.SHOPIFY_API_VERSION || "2026-10";

export type ShopifyImage = { url: string; altText: string | null; width?: number; height?: number };
export type ShopifyMoney = { amount: string; currencyCode: string };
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
  priceRange: { minVariantPrice: ShopifyMoney };
  compareAtPriceRange: { minVariantPrice: ShopifyMoney };
  variants?: { nodes: ShopifyVariant[] };
};
export type ShopifyCollection = {
  id: string;
  title: string;
  handle: string;
  description: string;
  image: ShopifyImage | null;
  products: { nodes: ShopifyProduct[] };
};
export type ShopifyCollectionSummary = Omit<ShopifyCollection, "products">;

export type HomepageCategory = {
  name: string;
  number: string;
  collectionHandle: string;
  image: ShopifyImage | null;
};
export type HomepageLink = { label: string; href: string };
export type HomepagePromo = { title: string; body: string; label: string; href: string; image: ShopifyImage | null };
export type HomepagePromise = { icon: string; title: string; description: string };
export type HomepageContent = {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroButtonLabel: string;
  heroButtonHref: string;
  heroCardTitle: string;
  heroImage: ShopifyImage | null;
  banners: HomepagePromo[];
  categories: HomepageCategory[];
  promises: HomepagePromise[];
  navigation: HomepageLink[];
  trendingCollectionHandle: string | null;
  footerText: string;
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
  priceRange { minVariantPrice { amount currencyCode } }
  compareAtPriceRange { minVariantPrice { amount currencyCode } }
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
  const data = await shopifyFetch<{ collections: { nodes: ShopifyCollectionSummary[] } }>(
    `query Collections { collections(first: 50) { nodes { id title handle description image { url altText width height } } } }`,
  );
  return data.collections.nodes;
}

export async function getCollectionsPage(after?: string, before?: string): Promise<ShopifyPage<ShopifyCollectionSummary>> {
  "use cache";
  cacheLife("minutes");
  if ((after && !validCursor(after)) || (before && !validCursor(before))) {
    return { nodes: [], pageInfo: { startCursor: null, endCursor: null, hasPreviousPage: false, hasNextPage: false }, error: true };
  }
  try {
    const data = await shopifyFetch<{ collections: { nodes: ShopifyCollectionSummary[]; pageInfo: ShopifyPageInfo } }>(
      `query CollectionsPage($first: Int, $last: Int, $after: String, $before: String) { collections(first: $first, last: $last, after: $after, before: $before) { nodes { id title handle description image { url altText width height } } pageInfo { startCursor endCursor hasPreviousPage hasNextPage } } }`,
      { first: before ? null : 24, last: before ? 24 : null, after: after || null, before: before || null },
    );
    return { ...data.collections, error: false };
  } catch {
    return { nodes: [], pageInfo: { startCursor: null, endCursor: null, hasPreviousPage: false, hasNextPage: false }, error: true };
  }
}

export async function getCollectionProductsPage(handle: string, after?: string, before?: string): Promise<{
  collection: ShopifyCollectionSummary | null;
  products: ShopifyPage<ShopifyProduct>;
}> {
  "use cache";
  cacheLife("minutes");
  const empty: ShopifyPage<ShopifyProduct> = {
    nodes: [], pageInfo: { startCursor: null, endCursor: null, hasPreviousPage: false, hasNextPage: false }, error: false,
  };
  if ((after && !validCursor(after)) || (before && !validCursor(before))) return { collection: null, products: { ...empty, error: true } };
  try {
    const data = await shopifyFetch<{ collection: (ShopifyCollectionSummary & { products: { nodes: ShopifyProduct[]; pageInfo: ShopifyPageInfo } }) | null }>(
      `query CollectionProductsPage($handle: String!, $first: Int, $last: Int, $after: String, $before: String) { collection(handle: $handle) { id title handle description image { url altText width height } products(first: $first, last: $last, after: $after, before: $before) { nodes { ${productSummaryFields} } pageInfo { startCursor endCursor hasPreviousPage hasNextPage } } } }`,
      { handle, first: before ? null : 24, last: before ? 24 : null, after: after || null, before: before || null },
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
  const data = await shopifyFetch<{ collection: ShopifyCollectionSummary | null }>(
    `query CollectionByHandle($handle: String!) { collection(handle: $handle) { id title handle description image { url altText width height } } }`,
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
  heroEyebrow: "THE EVERYDAY EDIT",
  heroTitle: "Find your next favourite thing.",
  heroDescription: "Trending discoveries. Everyday essentials. Unexpected favourites.",
  heroButtonLabel: "Shop now",
  heroButtonHref: "#trending",
  heroCardTitle: "The\nEveryday\nEdit",
  heroImage: null,
  banners: [],
  categories: [
    { name: "Home & Kitchen", number: "01", collectionHandle: "all", image: null },
    { name: "Tech & Accessories", number: "02", collectionHandle: "all", image: null },
    { name: "Home & Organization", number: "03", collectionHandle: "all", image: null },
    { name: "Lifestyle & Travel", number: "04", collectionHandle: "all", image: null },
  ],
  promises: [
    { icon: "✳", title: "Thoughtfully picked", description: "Useful finds for everyday life" },
    { icon: "↗", title: "Fresh discoveries", description: "New favourites worth finding" },
    { icon: "♡", title: "Made for everyday", description: "Style meets everyday function" },
  ],
  navigation: [
    { label: "Discover", href: "/collections" },
    { label: "Trending", href: "/#trending" },
    { label: "About", href: "/#about" },
  ],
  trendingCollectionHandle: null,
  footerText: "Where every find matters.",
};

function fieldMap(fields: CmsField[] = []) {
  return new Map(fields.map((field) => [field.key, field]));
}

function textField(fields: Map<string, CmsField>, key: string, fallback: string) {
  const value = fields.get(key)?.value?.trim();
  return value || fallback;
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

function referenceImage(reference?: CmsReference | null): ShopifyImage | null {
  if (reference?.__typename !== "MediaImage" || !reference.image?.url) return null;
  return reference.image;
}

export async function getHomepageContent(): Promise<HomepageContent> {
  "use cache";
  cacheLife("minutes");
  const fallback = defaultHomepageContent;
  const metaobjectReference = `... on Metaobject { id handle type fields { key value type reference { __typename ... on MediaImage { image { url altText width height } } ... on Collection { id title handle } } } }`;
  const referenceQuery = `__typename ... on MediaImage { image { url altText width height } } ... on Collection { id title handle } ${metaobjectReference}`;
  try {
    const data = await shopifyFetch<{ metaobjects: { nodes: CmsMetaobject[] } }>(
      `query AllfindsHomepage { metaobjects(type: "allfinds_homepage", first: 1) { nodes { fields { key value type reference { ${referenceQuery} } references(first: 50) { nodes { ${referenceQuery} } } } } } }`,
    );
    const root = data.metaobjects.nodes[0];
    if (!root) return fallback;
    const fields = fieldMap(root.fields);
    const referencedMetaobjects = (key: string) => (fields.get(key)?.references?.nodes || []).filter((ref) => ref.__typename === "Metaobject");
    const categories = referencedMetaobjects("categories").map((reference, index) => {
      const values = fieldMap(reference.fields);
      const selectedCollection = values.get("collection")?.reference;
      const handle = selectedCollection?.__typename === "Collection" ? selectedCollection.handle : values.get("collection_handle")?.value;
      return {
        name: textField(values, "name", `Category ${index + 1}`),
        number: textField(values, "number", String(index + 1).padStart(2, "0")),
        collectionHandle: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle || "") ? handle! : "all",
        image: referenceImage(values.get("image")?.reference),
      };
    });
    const promises = referencedMetaobjects("brand_promises").map((reference) => {
      const values = fieldMap(reference.fields);
      return { icon: textField(values, "icon", "✳"), title: textField(values, "title", "A good find"), description: textField(values, "description", "Thoughtfully picked for everyday life") };
    });
    const navigation = referencedMetaobjects("navigation_links").map((reference) => {
      const values = fieldMap(reference.fields);
      const label = textField(values, "label", "Discover");
      return { label, href: safeContentHref(values.get("url")?.value, "/collections") };
    });
    const trendingCollection = fields.get("trending_collection")?.reference;
    const trendingCollectionHandle =
      trendingCollection?.__typename === "Collection" &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trendingCollection.handle || "")
        ? trendingCollection.handle!
        : null;
    const banners = referencedMetaobjects("promotional_banners").map((reference) => {
      const values = fieldMap(reference.fields);
      return {
        title: textField(values, "title", "A better kind of everyday."),
        body: textField(values, "body", ""),
        label: textField(values, "button_label", "Shop now"),
        href: safeContentHref(values.get("button_url")?.value, "/collections/all"),
        image: referenceImage(values.get("image")?.reference),
      };
    });
    return {
      heroEyebrow: textField(fields, "hero_eyebrow", fallback.heroEyebrow),
      heroTitle: textField(fields, "hero_title", fallback.heroTitle),
      heroDescription: textField(fields, "hero_description", fallback.heroDescription),
      heroButtonLabel: textField(fields, "hero_button_label", fallback.heroButtonLabel),
      heroButtonHref: safeContentHref(fields.get("hero_button_url")?.value, fallback.heroButtonHref),
      heroCardTitle: textField(fields, "hero_card_title", fallback.heroCardTitle),
      heroImage: referenceImage(fields.get("hero_image")?.reference),
      banners,
      categories: categories.length ? categories : fallback.categories,
      promises: promises.length ? promises : fallback.promises,
      navigation: navigation.length ? navigation : fallback.navigation,
      trendingCollectionHandle,
      footerText: textField(fields, "footer_text", fallback.footerText),
    };
  } catch {
    console.warn("Homepage Metaobjects unavailable; using ALLFINDS defaults.");
    return fallback;
  }
}

export async function getCustomerPages(): Promise<{ pages: ShopifyContentPage[]; error: boolean }> {
  "use cache";
  cacheLife("minutes");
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
  const data = await shopifyFetch<{ metaobjects: { nodes: CmsMetaobject[] } }>(
    `query AllfindsFaq { metaobjects(type: "allfinds_faq_item", first: 50) { nodes { id handle fields { key value } } } }`,
  );
  return data.metaobjects.nodes
    .map((item, index) => {
      const fields = fieldMap(item.fields);
      const parsedOrder = Number(fields.get("sort_order")?.value);
      return {
        id: item.id || item.handle || `faq-${index}`,
        question: fields.get("question")?.value?.trim() || "",
        answer: fields.get("answer")?.value?.trim() || "",
        category: fields.get("category")?.value?.trim() || null,
        order: Number.isFinite(parsedOrder) ? parsedOrder : index,
      };
    })
    .filter((item) => item.question && item.answer)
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
