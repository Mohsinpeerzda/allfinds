"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { getProductSuggestions } from "@/app/actions/discovery";
import { formatPrice } from "@/components/ProductCard";
import type { ShopifyProduct } from "@/lib/shopify";
import { useAccessibleDialog } from "@/components/useAccessibleDialog";

type SearchOverlayProps = { open: boolean; onClose: () => void };

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<{ query: string; products: ShopifyProduct[]; error: boolean } | null>(null);
  const [isPending, startTransition] = useTransition();

  useAccessibleDialog(open, dialogRef, inputRef, onClose);

  useEffect(() => {
    const normalizedQuery = query.trim().slice(0, 100);
    const currentRequest = ++requestId.current;
    if (!open || normalizedQuery.length < 2) return;

    const timer = window.setTimeout(() => {
      startTransition(async () => {
        const response = await getProductSuggestions(normalizedQuery);
        if (currentRequest === requestId.current) {
          setResult({ query: normalizedQuery, products: response.products, error: response.error });
        }
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [open, query]);

  const normalizedQuery = query.trim().slice(0, 100);
  const currentResult = result?.query === normalizedQuery ? result : null;

  return (
    <div
      id="search-overlay"
      hidden={!open}
      inert={!open}
      aria-hidden={!open}
      className="fixed inset-0 z-[70] bg-[#171714]/40 p-3 sm:p-6"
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
        aria-labelledby="search-dialog-title"
        tabIndex={-1}
        className="relative mx-auto mt-3 flex max-h-[min(88vh,760px)] w-full max-w-[800px] flex-col overflow-hidden border border-[#E4E1D9] bg-[#F8F7F3] shadow-2xl sm:mt-12"
      >
        <div className="flex items-center justify-between border-b border-[#E4E1D9] px-5 py-4 sm:px-7">
          <div>
            <p className="text-[9px] font-semibold tracking-[0.2em] text-black/50">ALLFINDS / SEARCH</p>
            <h2 id="search-dialog-title" className="sr-only">Search products</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid h-10 w-10 place-items-center text-2xl outline-none transition-colors hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714]"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <form action="/search" method="get" onSubmit={onClose} className="flex items-center gap-3 border-b border-[#E4E1D9] px-5 py-4 sm:px-7">
          <label htmlFor="header-product-search" className="sr-only">Search ALLFINDS products</label>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-black/55">
            <circle cx="10.8" cy="10.8" r="6.4" stroke="currentColor" strokeWidth="1.5" />
            <path d="m15.5 15.5 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
          </svg>
          <input
            ref={inputRef}
            id="header-product-search"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="What are you looking for?"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-black/40 focus-visible:ring-2 focus-visible:ring-[#171714]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="text-[9px] font-semibold uppercase tracking-[0.14em] outline-none hover:text-black/60 focus-visible:ring-2 focus-visible:ring-[#171714]"
            >
              Clear
            </button>
          )}
        </form>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6" aria-live="polite">
          {normalizedQuery.length < 2 ? (
            <p className="text-sm text-black/55">Type at least two characters to see product suggestions.</p>
          ) : !currentResult || isPending ? (
            <p role="status" className="text-sm text-black/55">Searching Shopify products…</p>
          ) : currentResult.error ? (
            <p role="alert" className="text-sm text-black/65">Product suggestions are temporarily unavailable. You can still submit your search.</p>
          ) : currentResult.products.length === 0 ? (
            <p className="text-sm text-black/55">No matching products found.</p>
          ) : (
            <>
              <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-black/50">Product suggestions</p>
              <ul className="divide-y divide-[#E4E1D9] border-y border-[#E4E1D9]">
                {currentResult.products.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/products/${product.handle}`}
                      onClick={onClose}
                      className="flex items-center gap-4 py-3 outline-none transition-colors hover:bg-[#EDEBE4]/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#171714]"
                    >
                      <span className="relative h-16 w-14 shrink-0 overflow-hidden bg-[#EDEBE4]">
                        {product.featuredImage && (
                          <Image
                            src={product.featuredImage.url}
                            alt={product.featuredImage.altText || ""}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block line-clamp-2 font-serif text-base leading-snug">{product.title}</span>
                        <span className="mt-1 block text-xs text-black/60">
                          {formatPrice(product.priceRange.minVariantPrice.amount, product.priceRange.minVariantPrice.currencyCode)}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-lg text-black/45">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {normalizedQuery.length >= 2 && (
          <Link
            href={`/search?q=${encodeURIComponent(normalizedQuery)}`}
            onClick={onClose}
            className="border-t border-[#E4E1D9] px-5 py-4 text-center text-[9px] font-semibold uppercase tracking-[0.16em] outline-none transition-colors hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#171714] sm:px-7"
          >
            View all search results <span aria-hidden="true">↗</span>
          </Link>
        )}
      </section>
    </div>
  );
}
