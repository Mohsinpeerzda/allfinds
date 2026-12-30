import { connection } from "next/server";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { changeCartQuantity, clearInvalidBag, removeFromBag } from "@/app/actions/cart";
import { formatPrice } from "@/components/ProductCard";
import { getCart } from "@/lib/shopify";
import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import Image from "next/image";

const cartCookie = "allfinds-cart-id";
const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: "Your bag | ALLFINDS",
  description: "Review your ALLFINDS finds and continue to Shopify checkout.",
  robots: { index: false, follow: false },
  alternates: siteUrl ? { canonical: new URL("/cart", siteUrl).toString() } : undefined,
};

export default function CartPage() {
  return (
    <main className="bg-[#F8F7F3] px-5 py-14 text-[#171714] sm:px-8 sm:py-20">
      <div className="mx-auto max-w-[900px]">
        <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">YOUR EVERYDAY FINDS</p>
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-[-0.05em] sm:text-6xl">Your bag</h1>
        <Suspense fallback={<p className="mt-9 border-y border-[#E4E1D9] py-8 text-sm">Opening your bag…</p>}><CartContent /></Suspense>
      </div>
    </main>
  );
}

async function CartContent() {
  await connection();
  const cartId = (await cookies()).get(cartCookie)?.value;
  let cart = null;
  let unavailable = false;
  if (cartId) {
    try {
      cart = await getCart(cartId);
    } catch (error) {
      console.error("Unable to load Shopify cart:", error);
      unavailable = true;
    }
  }

  return (
    <>
        {unavailable ? (
          <div className="mt-9 rounded-2xl border border-[#E4E1D9] bg-white p-8 text-sm">
            <p>Your saved bag is unavailable. Start a fresh bag to keep shopping.</p>
            <form action={clearInvalidBag}><button className="mt-5 bg-[#171714] px-5 py-3 text-xs font-semibold text-white outline-none transition-colors hover:bg-[#C6FF00] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2">Start a fresh bag</button></form>
          </div>
        ) : !cart || cart.lines.nodes.length === 0 ? (
          <div className="mt-9 rounded-2xl border border-[#E4E1D9] bg-white p-8 text-center sm:p-10">
            <h2 className="font-serif text-2xl">Your bag is waiting for a good find.</h2>
            <Link href="/collections/all" className="mt-6 inline-flex min-h-14 items-center rounded-full bg-[#171714] px-6 text-[10px] font-semibold tracking-[0.14em] text-white outline-none transition-colors hover:bg-[#C6FF00] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2">Shop all finds</Link>
          </div>
        ) : (
          <>
            <div className="mt-9 divide-y divide-black/10 border-y border-black/10">
              {cart.lines.nodes.map((line) => (
                <article key={line.id} className="grid grid-cols-[84px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[100px_minmax(0,1fr)_auto] sm:items-center">
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-[#EDEBE4]">
                    {line.merchandise.image && <Image src={line.merchandise.image.url} alt={line.merchandise.image.altText || line.merchandise.product.title} fill sizes="100px" className="object-contain" />}
                  </div>
                  <div className="min-w-0">
                    <a href={`/products/${line.merchandise.product.handle}`} className="font-serif text-lg outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">{line.merchandise.product.title}</a>
                    {line.merchandise.title !== "Default Title" && <p className="mt-1 text-sm text-black/55">{line.merchandise.title}</p>}
                    <p className="mt-2 text-sm">{formatPrice(line.cost.totalAmount.amount, line.cost.totalAmount.currencyCode)}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <form action={changeCartQuantity} className="flex items-center gap-2">
                        <input type="hidden" name="lineId" value={line.id} />
                        <label htmlFor={`quantity-${line.id}`} className="text-xs font-semibold">Qty</label>
                        <input id={`quantity-${line.id}`} name="quantity" type="number" min="1" max="99" defaultValue={line.quantity} className="w-16 border border-[#E4E1D9] bg-white px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#171714]" />
                        <button className="text-xs font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">Update</button>
                      </form>
                      <form action={removeFromBag}><input type="hidden" name="lineId" value={line.id} /><button className="text-xs text-black/55 underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">Remove</button></form>
                    </div>
                  </div>
                  <p className="col-start-2 font-bold sm:col-start-auto">{formatPrice(line.cost.totalAmount.amount, line.cost.totalAmount.currencyCode)}</p>
                </article>
              ))}
            </div>
            <div className="mt-7 ml-auto max-w-sm rounded-2xl border border-[#E4E1D9] bg-white p-5">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-bold">{formatPrice(cart.cost.subtotalAmount.amount, cart.cost.subtotalAmount.currencyCode)}</span></div>
              <p className="mt-2 text-xs text-black/55">Shipping and taxes are calculated by Shopify at checkout.</p>
              <a href={cart.checkoutUrl} className="mt-6 block rounded-full bg-[#C6FF00] px-6 py-4 text-center text-sm font-bold text-[#171714] outline-none transition-colors hover:bg-[#171714] hover:text-white focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2">Continue to checkout ↗</a>
            </div>
          </>
        )}
    </>
  );
}
