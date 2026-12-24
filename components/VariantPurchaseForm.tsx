"use client";

import { useActionState, useState } from "react";
import { addToBag } from "@/app/actions/cart";
import type { ShopifyVariant } from "@/lib/shopify";

function formatPrice(amount: string, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function VariantPurchaseForm({ variants }: { variants: ShopifyVariant[] }) {
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [state, action, pending] = useActionState(addToBag, { error: null });
  const selected = variants.find((variant) => variant.id === variantId) ?? variants[0];
  const available = Boolean(selected?.availableForSale);

  if (!selected) return null;

  return (
    <form action={action} className="mt-8 space-y-4">
      <label className="block text-sm font-bold" htmlFor="variantId">Choose an option</label>
      <select
        id="variantId"
        name="variantId"
        value={variantId}
        onChange={(event) => setVariantId(event.target.value)}
        className="w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-sm"
      >
        {variants.map((variant) => (
          <option key={variant.id} value={variant.id}>
            {variant.title}{variant.availableForSale ? "" : " · Sold out"}
          </option>
        ))}
      </select>
      <p className="text-xl font-semibold">{formatPrice(selected.price.amount, selected.price.currencyCode)}</p>
      {selected.compareAtPrice && Number(selected.compareAtPrice.amount) > Number(selected.price.amount) && <p className="text-sm text-[#66665F]"><span className="sr-only">Regular price </span><del>{formatPrice(selected.compareAtPrice.amount, selected.compareAtPrice.currencyCode)}</del></p>}
      <p className={`text-sm font-semibold ${available ? "text-green-700" : "text-[#777]"}`}>
        {available ? "Available" : "Sold out"}
      </p>
      <label className="block text-sm font-bold" htmlFor="quantity">Quantity</label>
      <input id="quantity" name="quantity" type="number" min="1" max="99" defaultValue="1" className="w-24 rounded-lg border border-black/15 bg-white px-3 py-2" />
      {state.error && <p role="alert" className="text-sm font-semibold text-red-700">{state.error}</p>}
      <button type="submit" disabled={!available || pending} className="block w-full bg-[#141414] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#333] disabled:cursor-not-allowed disabled:bg-[#999]">
        {pending ? "Adding…" : available ? "Add to Bag" : "Sold out"} <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
