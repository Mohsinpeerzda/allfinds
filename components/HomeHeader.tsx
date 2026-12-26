"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HomepageLink } from "@/lib/shopify";

export default function HomeHeader({ navigation }: { navigation: HomepageLink[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnDesktop = window.matchMedia("(min-width: 768px)");

    function handleKeyDown(event: KeyboardEvent) {
      if (!menuOpen) return;

      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab") {
        const focusable = menuRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]):not([tabindex="-1"])',
        );
        if (!focusable?.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !menuRef.current?.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !menuRef.current?.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    function handleDesktopChange(event: MediaQueryListEvent) {
      if (event.matches) setMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    closeOnDesktop.addEventListener("change", handleDesktopChange);
    if (menuOpen) {
      menuRef.current?.querySelector<HTMLElement>(
        'a[href], button:not([disabled]):not([tabindex="-1"])',
      )?.focus();
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      closeOnDesktop.removeEventListener("change", handleDesktopChange);
    };
  }, [menuOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#FAF9F6]/95">
      <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between px-5 sm:px-6">
        <Link
          href="/"
          aria-label="ALLFINDS home"
          className="text-[1.55rem] font-black tracking-[-0.075em] outline-none transition focus-visible:ring-2 focus-visible:ring-[#080808] focus-visible:ring-offset-4 sm:text-[1.7rem]"
        >
          ALLFINDS<span className="text-[#C8F500]">.</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex lg:gap-9">
          {navigation.map((item) => (
            <Link
              href={item.href}
              key={`${item.label}-${item.href}`}
              className="relative py-2 text-[12px] font-semibold tracking-[0.04em] outline-none transition after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#080808] after:transition-[width] hover:after:w-full focus-visible:ring-2 focus-visible:ring-[#080808] focus-visible:ring-offset-4 lg:text-[13px]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/search"
            aria-label="Search products"
            className="grid h-11 w-11 place-items-center text-sm font-bold outline-none transition hover:bg-[#F2F2EC] focus-visible:ring-2 focus-visible:ring-[#080808] focus-visible:ring-offset-2"
          >
            <span aria-hidden="true" className="relative h-4 w-4 rounded-full border-2 border-[#080808]">
              <span className="absolute -bottom-1 -right-1 h-2 w-0.5 origin-top rotate-[-45deg] bg-[#080808]" />
            </span>
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping bag"
            className="grid h-11 items-center px-3 text-[13px] font-bold outline-none transition hover:bg-[#F2F2EC] focus-visible:ring-2 focus-visible:ring-[#080808] focus-visible:ring-offset-2"
          >
            Bag
          </Link>

          <button
            type="button"
            ref={menuButtonRef}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-11 w-11 place-items-center outline-none transition hover:bg-[#F2F2EC] focus-visible:ring-2 focus-visible:ring-[#080808] focus-visible:ring-offset-2 md:hidden"
          >
            <span aria-hidden="true" className="flex w-5 flex-col gap-1.5">
              <span className={`h-0.5 w-full bg-[#080808] transition ${menuOpen ? "translate-y-[4px] rotate-45" : ""}`} />
              <span className={`h-0.5 w-full bg-[#080808] transition ${menuOpen ? "-translate-y-[4px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>

      <div
        ref={menuRef}
        hidden={!menuOpen}
        inert={!menuOpen}
        aria-hidden={!menuOpen}
        className="fixed inset-0 top-20 z-50 md:hidden"
        role="dialog"
        aria-modal={menuOpen || undefined}
        aria-label="Mobile navigation"
      >
        <button
          type="button"
          aria-label="Close navigation menu"
          tabIndex={-1}
          onClick={() => {
            setMenuOpen(false);
            menuButtonRef.current?.focus();
          }}
          className="absolute inset-0 bg-[#080808]/35"
        />
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="relative ml-auto flex h-full w-[min(88vw,360px)] flex-col overflow-y-auto bg-[#080808] px-6 py-8 text-white">
          <p className="text-[10px] font-black tracking-[0.18em] text-[#C8F500]">EXPLORE ALLFINDS</p>
          <div className="mt-6 flex flex-col">
            {navigation.map((item, index) => (
              <Link
                href={item.href}
                key={`${item.label}-${item.href}`}
                onClick={() => {
                  setMenuOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="flex items-center justify-between border-b border-white/15 py-5 text-2xl font-black outline-none transition hover:text-[#C8F500] focus-visible:text-[#C8F500] focus-visible:ring-2 focus-visible:ring-[#C8F500]"
              >
                <span>{item.label}</span>
                <span aria-hidden="true" className="text-base">{String(index + 1).padStart(2, "0")}</span>
              </Link>
            ))}
          </div>
          <Link
            href="/search"
            onClick={() => {
              setMenuOpen(false);
              menuButtonRef.current?.focus();
            }}
            className="mt-auto flex h-14 items-center justify-center bg-[#C8F500] text-sm font-black text-[#080808] outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
          >
            Search ALLFINDS
          </Link>
        </nav>
      </div>
    </header>
  );
}
