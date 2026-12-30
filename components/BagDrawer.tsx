"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { getDrawerCart, removeDrawerLine, updateDrawerLine } from "@/app/actions/cart";
import { formatPrice } from "@/components/ProductCard";
import type { ShopifyCart } from "@/lib/shopify";
import { useAccessibleDialog } from "@/components/useAccessibleDialog";

type DrawerCart = Omit<ShopifyCart, "id">;
type BagDrawerProps = { open: boolean; onClose: () => void };

export function BagDrawer({ open, onClose }: BagDrawerProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const requestId = useRef(0);
  const [cart, setCart] = useState<DrawerCart | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useAccessibleDialog(open, dialogRef, closeButtonRef, onClose);

  useEffect(() => {
    if (!open) return;
    const currentRequest = ++requestId.current;

    startTransition(async () => {
      const response = await getDrawerCart();
      if (currentRequest === requestId.current) {
        setActionError(null);
        setCart(response.cart);
        setLoadError(response.error);
      }
    });

    return () => {
      requestId.current += 1;
    };
  }, [open, startTransition]);

  function retryLoading() {
    const currentRequest = ++requestId.current;
    startTransition(async () => {
      const response = await getDrawerCart();
      if (currentRequest === requestId.current) {
        setCart(response.cart);
        setLoadError(response.error);
      }
    });
  }

  function handleQuantityUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const lineId = String(formData.get("lineId") || "");
    const quantity = Number(formData.get("quantity"));

    startTransition(async () => {
      const response = await updateDrawerLine(lineId, quantity);
      setActionError(response.error);
      if (response.cart) setCart(response.cart);
    });
  }

  function handleRemove(lineId: string) {
    startTransition(async () => {
      const response = await removeDrawerLine(lineId);
      setActionError(response.error);
      if (response.cart) setCart(response.cart);
    });
  }

  return (
    <div
      id="shopping-bag-drawer"
      hidden={!open}
      inert={!open}
      aria-hidden={!open}
      className="fixed inset-0 z-[70] bg-[#171714]/40"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
      />
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal={open || undefined}
        aria-labelledby="bag-drawer-title"
        tabIndex={-1}
        className="af-bag-panel absolute inset-y-0 right-0 flex h-full w-full max-w-[480px] flex-col border-l border-[#E4E1D9] bg-[#F8F7F3] text-[#171714] shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-[#E4E1D9] px-5 py-5 sm:px-7">
          <div>
            <p className="text-[9px] font-semibold tracking-[0.2em] text-black/50">ALLFINDS / YOUR ORDER</p>
            <h2 id="bag-drawer-title" className="mt-1 font-serif text-2xl tracking-[-0.035em]">Your bag</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="grid h-10 w-10 place-items-center text-2xl outline-none transition-colors hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714]"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-7">
          {loadError ? (
            <div className="py-8">
              <p role="alert" className="text-sm leading-6 text-black/65">Your bag could not be loaded right now.</p>
              <button type="button" onClick={retryLoading} className="mt-4 text-xs font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                Try again
              </button>
            </div>
          ) : isPending && !cart ? (
            <p role="status" className="py-8 text-sm text-black/55">Opening your bag…</p>
          ) : !cart || cart.lines.nodes.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-serif text-xl">Your bag is waiting for a good find.</p>
              <Link href="/collections/all" onClick={onClose} className="mt-6 inline-flex min-h-12 items-center bg-[#171714] px-5 text-[9px] font-semibold uppercase tracking-[0.15em] text-white outline-none transition-colors hover:bg-[#C6FF00] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
                Explore all finds
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E1D9]">
              {cart.lines.nodes.map((line) => (
                <li key={line.id} className="grid grid-cols-[76px_minmax(0,1fr)] gap-4 py-5">
                  <Link href={`/products/${line.merchandise.product.handle}`} onClick={onClose} aria-label={line.merchandise.product.title} className="relative aspect-[4/5] overflow-hidden bg-[#EDEBE4] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                    {line.merchandise.image && (
                      <Image
                        src={line.merchandise.image.url}
                        alt={line.merchandise.image.altText || ""}
                        fill
                        sizes="76px"
                        className="object-cover"
                      />
                    )}
                  </Link>
                  <div className="min-w-0">
                    <Link href={`/products/${line.merchandise.product.handle}`} onClick={onClose} className="line-clamp-2 font-serif text-base leading-snug outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                      {line.merchandise.product.title}
                    </Link>
                    {line.merchandise.title !== "Default Title" && <p className="mt-1 text-xs text-black/55">{line.merchandise.title}</p>}
                    <p className="mt-2 text-xs font-medium">{formatPrice(line.cost.totalAmount.amount, line.cost.totalAmount.currencyCode)}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <form onSubmit={handleQuantityUpdate} className="flex items-center gap-2">
                        <input type="hidden" name="lineId" value={line.id} />
                        <label htmlFor={`drawer-quantity-${line.id}`} className="sr-only">Quantity for {line.merchandise.product.title}</label>
                        <input
                          id={`drawer-quantity-${line.id}`}
                          name="quantity"
                          type="number"
                          min="1"
                          max="99"
                          defaultValue={line.quantity}
                          className="h-9 w-14 border border-[#E4E1D9] bg-white px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#171714]"
                        />
                        <button type="submit" disabled={isPending} className="text-[9px] font-semibold uppercase tracking-[0.12em] underline underline-offset-4 outline-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#171714]">
                          Update
                        </button>
                      </form>
                      <button type="button" disabled={isPending} onClick={() => handleRemove(line.id)} className="text-[9px] font-semibold uppercase tracking-[0.12em] text-black/55 underline underline-offset-4 outline-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[#171714]">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {actionError && <p role="alert" className="border-t border-[#E4E1D9] py-4 text-sm text-black/65">{actionError}</p>}
        </div>

        {cart && cart.lines.nodes.length > 0 && (
          <footer className="border-t border-[#E4E1D9] bg-[#EDEBE4] px-5 py-5 sm:px-7">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span className="font-semibold">{formatPrice(cart.cost.subtotalAmount.amount, cart.cost.subtotalAmount.currencyCode)}</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-black/55">Shipping and taxes are calculated by Shopify at checkout.</p>
            <a href={cart.checkoutUrl} className="mt-5 flex min-h-14 items-center justify-between bg-[#171714] px-5 text-[9px] font-semibold uppercase tracking-[0.15em] text-white outline-none transition-colors hover:bg-[#C6FF00] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2">
              Continue to Shopify checkout <span aria-hidden="true">↗</span>
            </a>
            <Link href="/cart" onClick={onClose} className="mt-4 block text-center text-[9px] font-semibold uppercase tracking-[0.14em] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
              View full bag
            </Link>
          </footer>
        )}
      </section>
    </div>
  );
}
