"use client";

import { useActionState, useState, useId } from "react";
import { addToBag } from "@/app/actions/cart";
import type { ShopifyVariant } from "@/lib/shopify";

function formatPrice(amount: string, currency: string) {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function VariantPurchaseForm({ variants, sticky = false }: { variants: ShopifyVariant[]; sticky?: boolean }) {
  const fieldId = useId();
  const [quantity, setQuantity] = useState(1);
  const [variantId, setVariantId] = useState(variants.find((variant) => variant.availableForSale)?.id ?? variants[0]?.id ?? "");
  const [state, action, pending] = useActionState(addToBag, { error: null });
  const selected = variants.find((variant) => variant.id === variantId) ?? variants[0];
  const available = Boolean(selected?.availableForSale);

  if (!selected) return null;

  return (
    <form action={action} id={fieldId} className="af-purchase mt-5 space-y-4 border-t border-[#E4E1D9] pt-5">
      <div className="flex flex-wrap items-baseline gap-3">
        <p className="text-3xl font-bold tabular-nums">{formatPrice(selected.price.amount, selected.price.currencyCode)}</p>
        {selected.compareAtPrice && Number(selected.compareAtPrice.amount) > Number(selected.price.amount) && <p className="text-sm text-[#66665F]"><span className="sr-only">Regular price </span><del>{formatPrice(selected.compareAtPrice.amount, selected.compareAtPrice.currencyCode)}</del></p>}
      </div>
      {variants.length === 1 ? (
        <input type="hidden" name="variantId" value={selected.id} />
      ) : (
        <div>
          <label className="mb-2 block text-sm font-semibold" htmlFor={fieldId + "-variant"}>Choose an option</label>
          <select id={fieldId + "-variant"} name="variantId" value={variantId} onChange={(event) => setVariantId(event.target.value)} className="w-full rounded-xl border border-[#E4E1D9] bg-white px-4 py-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
            {variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.title}{variant.availableForSale ? "" : " · Sold out"}</option>)}
          </select>
        </div>
      )}
      <p className={`text-sm font-semibold ${available ? "text-green-700" : "text-[#777]"}`}>
        {available ? "Available" : "Sold out"}
      </p>
      <label className="block text-sm font-semibold" htmlFor={fieldId + "-quantity"}>Quantity</label>
      <div className="af-quantity">
        <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(n => n - 1)}>−</button>
        <input id={fieldId + "-quantity"} name="quantity" type="number" min="1" max="99" value={quantity} onChange={e => setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} />
        <button type="button" aria-label="Increase quantity" disabled={quantity >= 99} onClick={() => setQuantity(n => n + 1)}>+</button>
      </div>
      {state.error && <p role="alert" className="text-sm font-semibold text-red-700">{state.error}</p>}
      <button type="submit" disabled={!available || pending} className="af-buy-button block min-h-14 w-full rounded-full bg-[#C6FF00] px-6 py-4 text-sm font-semibold text-[#171714] outline-none transition-colors hover:bg-[#171714] hover:text-white focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#999] disabled:text-white">
        {pending ? "Adding…" : available ? "Add to Bag" : "Sold out"} <span aria-hidden="true" className="af-arrow" />
      </button>
      {sticky && <div className="af-mobile-buy"><span>{formatPrice(selected.price.amount, selected.price.currencyCode)}</span><button type="submit" disabled={!available || pending} className="af-cta">{pending ? "Adding…" : available ? "Add to Bag" : "Sold out"}</button></div>}
    </form>
  );
}
