"use client";
import { useActionState, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { addToBag } from "@/app/actions/cart";
import { getQuickProduct } from "@/app/actions/discovery";
import { useAccessibleDialog } from "./useAccessibleDialog";
import { VariantPurchaseForm } from "./VariantPurchaseForm";
import type { ShopifyProduct } from "@/lib/shopify";

export function QuickShop({ product }: { product: ShopifyProduct }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<ShopifyProduct | null>(null);
  const [loading, startTransition] = useTransition();
  const [state, action, pending] = useActionState(addToBag, { error: null });
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const variants = product.previewVariants?.nodes || [];
  const single = variants.length === 1 && variants[0].availableForSale;
  useAccessibleDialog(open, ref, closeRef, () => setOpen(false));
  function show() {
    setOpen(true);
    if (!detail) startTransition(async () => { setDetail(await getQuickProduct(product.handle)); });
  }
  return <div className="af-quick-shop">
    {single && product.availableForSale ? <form action={action}>
      <input type="hidden" name="variantId" value={variants[0].id} /><input type="hidden" name="quantity" value="1" />
      <button className="af-quick-button" type="submit" disabled={pending} aria-label={`Add ${product.title} to bag`}>{pending ? "…" : "+"}</button>
      {state.error && <p role="alert" className="af-quick-error">{state.error}</p>}
    </form> : <button className="af-quick-button" type="button" aria-label={`Quick view ${product.title}`} onClick={show}><span className="af-arrow" aria-hidden="true" /></button>}
    {single && product.availableForSale && <button className="af-quick-view" type="button" onClick={show} aria-label={`Quick view ${product.title}`}>View</button>}
    {open && createPortal(<div className="af-modal-backdrop" onClick={() => setOpen(false)}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={`Quick view: ${product.title}`} tabIndex={-1} className="af-quick-modal" onClick={e => e.stopPropagation()}>
        <button ref={closeRef} className="af-modal-close" onClick={() => setOpen(false)} aria-label="Close quick view">×</button>
        <div className="af-modal-photo">{product.featuredImage && <Image src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} fill sizes="(max-width: 640px) 90vw, 400px" className="object-contain" />}</div>
        <div className="af-modal-info"><h2>{product.title}</h2>
          {loading ? <p role="status">Loading product options…</p> : detail?.variants?.nodes.length ? <VariantPurchaseForm variants={detail.variants.nodes} /> : <p>View the product for details and availability.</p>}
          <Link href={`/products/${product.handle}`} onClick={() => setOpen(false)} className="mt-4 inline-block underline">View full details ↗</Link>
        </div>
      </div>
    </div>, document.body)}
  </div>;
}
