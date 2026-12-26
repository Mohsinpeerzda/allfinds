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
    <header className="sticky top-0 z-40 border-b border-[#E4E1D9] bg-[#F8F7F3]/95">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label="ALLFINDS home"
          className="group relative text-[1.45rem] font-semibold tracking-[-0.085em] outline-none after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-[#C8F500] after:transition-[width] hover:after:w-full focus-visible:after:w-full sm:text-[1.65rem]"
        >
          ALLFINDS<span className="text-[#C8F500]">.</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex lg:gap-10">
          {navigation.map((item) => (
            <Link
              href={item.href}
              key={`${item.label}-${item.href}`}
              className="relative py-2 text-[10px] font-semibold uppercase tracking-[0.13em] outline-none transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#171714] after:transition-[width] hover:text-black/65 hover:after:w-full focus-visible:after:w-full focus-visible:after:bg-[#C8F500] lg:text-[11px]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/search"
            aria-label="Search products"
            className="grid h-11 w-11 place-items-center rounded-full outline-none transition-colors hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px]">
              <circle cx="10.8" cy="10.8" r="6.4" stroke="currentColor" strokeWidth="1.5" />
              <path d="m15.5 15.5 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping bag"
            className="grid h-11 w-11 place-items-center rounded-full outline-none transition-colors hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px]">
              <path d="M5.5 8.5h13l-1 12h-11l-1-12Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
              <path d="M9 8.5V6a3 3 0 0 1 6 0v2.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </Link>

          <button
            type="button"
            ref={menuButtonRef}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-11 w-11 place-items-center rounded-full outline-none transition hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2 md:hidden"
          >
            <span aria-hidden="true" className="flex w-5 flex-col gap-1.5">
              <span className={`h-px w-full bg-[#171714] transition ${menuOpen ? "translate-y-[4px] rotate-45" : ""}`} />
              <span className={`h-px w-full bg-[#171714] transition ${menuOpen ? "-translate-y-[4px] -rotate-45" : ""}`} />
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
          className="absolute inset-0 bg-[#171714]/35"
        />
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="relative ml-auto flex h-full w-[min(88vw,380px)] flex-col overflow-y-auto bg-[#171714] px-6 py-8 text-white sm:px-8">
          <p className="text-[9px] font-semibold tracking-[0.22em] text-[#C8F500]">EXPLORE ALLFINDS</p>
          <div className="mt-6 flex flex-col">
            {navigation.map((item, index) => (
              <Link
                href={item.href}
                key={`${item.label}-${item.href}`}
                onClick={() => {
                  setMenuOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="flex items-center justify-between border-b border-white/15 py-5 font-serif text-[1.65rem] outline-none transition hover:text-[#C8F500] focus-visible:text-[#C8F500] focus-visible:ring-2 focus-visible:ring-[#C8F500]"
              >
                <span>{item.label}</span>
                <span aria-hidden="true" className="font-sans text-[9px] tracking-[0.16em] text-white/45">{String(index + 1).padStart(2, "0")}</span>
              </Link>
            ))}
          </div>
          <Link
            href="/search"
            onClick={() => {
              setMenuOpen(false);
              menuButtonRef.current?.focus();
            }}
            className="mt-auto flex h-14 items-center justify-center border border-white/20 text-[10px] font-semibold uppercase tracking-[0.16em] text-white outline-none transition-colors hover:border-[#C8F500] hover:text-[#C8F500] focus-visible:ring-2 focus-visible:ring-[#C8F500] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171714]"
          >
            Search ALLFINDS
          </Link>
        </nav>
      </div>
    </header>
  );
}
