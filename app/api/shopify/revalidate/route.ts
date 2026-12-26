import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { shopifyCacheTags } from "@/lib/shopify";

const maxBodyBytes = 5 * 1024 * 1024;

const tagsByTopic: Record<string, readonly string[]> = {
  "products/create": [shopifyCacheTags.products, shopifyCacheTags.collections],
  "products/update": [shopifyCacheTags.products, shopifyCacheTags.collections],
  "products/delete": [shopifyCacheTags.products, shopifyCacheTags.collections],
  "collections/create": [shopifyCacheTags.collections, shopifyCacheTags.homepage],
  "collections/update": [shopifyCacheTags.collections, shopifyCacheTags.homepage],
  "collections/delete": [shopifyCacheTags.collections, shopifyCacheTags.homepage],
  "pages/create": [shopifyCacheTags.pages, shopifyCacheTags.homepage, shopifyCacheTags.siteSettings],
  "pages/update": [shopifyCacheTags.pages, shopifyCacheTags.homepage, shopifyCacheTags.siteSettings],
  "pages/delete": [shopifyCacheTags.pages, shopifyCacheTags.homepage, shopifyCacheTags.siteSettings],
  "metaobjects/create": [shopifyCacheTags.homepage, shopifyCacheTags.siteSettings, shopifyCacheTags.faq],
  "metaobjects/update": [shopifyCacheTags.homepage, shopifyCacheTags.siteSettings, shopifyCacheTags.faq],
  "metaobjects/delete": [shopifyCacheTags.homepage, shopifyCacheTags.siteSettings, shopifyCacheTags.faq],
  "files/create": [shopifyCacheTags.homepage, shopifyCacheTags.siteSettings],
  "files/update": [shopifyCacheTags.homepage, shopifyCacheTags.siteSettings],
  "files/delete": [shopifyCacheTags.homepage, shopifyCacheTags.siteSettings],
};

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return Buffer.alloc(0);

  const chunks: Buffer[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = Buffer.from(value);
    size += chunk.byteLength;
    if (size > maxBodyBytes) {
      await reader.cancel();
      throw new Error("Webhook body exceeds the allowed size.");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

function validSignature(body: Buffer, signature: string, secret: string) {
  if (!/^[A-Za-z0-9+/]{43}=$/.test(signature)) return false;
  const provided = Buffer.from(signature, "base64");
  const expected = createHmac("sha256", secret).update(body).digest();
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function POST(request: Request) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET?.trim();
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN
    ?.replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "")
    .toLowerCase();
  if (!secret || !storeDomain) {
    console.error("Shopify webhook verification is not configured.");
    return Response.json({ error: "Webhook verification is unavailable." }, { status: 503 });
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > maxBodyBytes) {
    return Response.json({ error: "Webhook payload is too large." }, { status: 413 });
  }

  let body: Buffer;
  try {
    body = await readBody(request);
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === "Webhook body exceeds the allowed size.";
    if (!tooLarge) throw error;
    return Response.json({ error: "Webhook payload is too large." }, { status: 413 });
  }

  const signature = request.headers.get("x-shopify-hmac-sha256") || "";
  const shopDomain = request.headers.get("x-shopify-shop-domain")?.toLowerCase();
  if (shopDomain !== storeDomain || !validSignature(body, signature, secret)) {
    return Response.json({ error: "Webhook signature is invalid." }, { status: 401 });
  }

  const topic = request.headers.get("x-shopify-topic")?.toLowerCase();
  if (!topic) return Response.json({ error: "Webhook topic is missing." }, { status: 400 });

  const tags = tagsByTopic[topic];
  if (!tags) {
    console.warn("Ignoring unsupported Shopify webhook topic.", { topic });
    return Response.json({ revalidated: false, reason: "unsupported_topic" });
  }

  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true });
}
