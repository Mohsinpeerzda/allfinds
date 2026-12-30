"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BagDrawer } from "@/components/BagDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { useAccessibleDialog } from "@/components/useAccessibleDialog";
import type { HomepageCategory, HomepageLink, HomepagePromo, ShopifySiteSettings } from "@/lib/shopify";

type HeaderLink = { label: string; href: string };
type HeaderPanel = "shop" | "mobile" | "search" | "bag" | null;

export default function HomeHeader({
  categories,
  campaign,
  navigation,
  customerCareLinks,
  siteSettings,
}: {
  categories: HomepageCategory[];
  campaign: HomepagePromo | null;
  navigation: HomepageLink[];
  customerCareLinks: HeaderLink[];
  siteSettings: ShopifySiteSettings;
}) {
  const [activePanel, setActivePanel] = useState<HeaderPanel>(null);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const shopButtonRef = useRef<HTMLButtonElement>(null);
  const shopPanelRef = useRef<HTMLDivElement>(null);
  const mobileDialogRef = useRef<HTMLElement>(null);
  const mobileInitialFocusRef = useRef<HTMLButtonElement>(null);

  useAccessibleDialog(
    activePanel === "mobile" && siteSettings.headerNavigationVisible,
    mobileDialogRef,
    mobileInitialFocusRef,
    () => setActivePanel(null),
  );

  useEffect(() => {
    if (activePanel !== "shop") return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActivePanel(null);
        shopButtonRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (
        target instanceof Node &&
        !shopPanelRef.current?.contains(target) &&
        !shopButtonRef.current?.contains(target)
      ) {
        setActivePanel(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [activePanel]);

  useEffect(() => {
    const closeOnDesktop = window.matchMedia("(min-width: 1024px)");
    const closeOnMobile = window.matchMedia("(max-width: 1023px)");

    function handleDesktopChange(event: MediaQueryListEvent) {
      if (event.matches && activePanel === "mobile") setActivePanel(null);
    }

    function handleMobileChange(event: MediaQueryListEvent) {
      if (event.matches && activePanel === "shop") setActivePanel(null);
    }

    closeOnDesktop.addEventListener("change", handleDesktopChange);
    closeOnMobile.addEventListener("change", handleMobileChange);
    return () => {
      closeOnDesktop.removeEventListener("change", handleDesktopChange);
      closeOnMobile.removeEventListener("change", handleMobileChange);
    };
  }, [activePanel]);

  useEffect(() => {
    if (siteSettings.headerNavigationVisible) return;
    const timeout = window.setTimeout(() => {
      setActivePanel((panel) => panel === "shop" || panel === "mobile" ? null : panel);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [siteSettings.headerNavigationVisible]);

  const closeAll = () => setActivePanel(null);
  const featuredCategory = categories.find((category) => category.image) || null;
  const featureImage = campaign?.image || featuredCategory?.image || null;
  const featureTitle = campaign?.title || featuredCategory?.name || "";
  const featureHref = campaign?.href || featuredCategory?.href || "/collections";
  const featureLabel = campaign?.label || (featuredCategory ? "Explore category" : "");

  return (
    <header className="sticky top-0 z-50 border-b border-[#E4E1D9] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label="ALLFINDS home"
          onClick={closeAll}
          className="flex shrink-0 flex-col items-start outline-none focus-visible:ring-2 focus-visible:ring-[#171714]"
        >
          {siteSettings.logo ? (
            <>
              <span className="relative block h-[30px] overflow-hidden sm:hidden" style={{ width: `${siteSettings.mobileLogoWidth}px` }}>
                <Image src={siteSettings.logo.url} alt={siteSettings.logo.altText || "ALLFINDS — WHERE EVERY FIND MATTERS."} fill sizes="150px" preload className="object-contain" />
              </span>
              <span className="relative hidden h-[36px] overflow-hidden sm:block" style={{ width: `${siteSettings.desktopLogoWidth}px` }}>
                <Image src={siteSettings.logo.url} alt="" aria-hidden="true" fill sizes="200px" preload className="object-contain" />
              </span>
            </>
          ) : (
            <span className="relative block h-[30px] w-[122px] overflow-hidden sm:h-[36px] sm:w-[144px]">
              <Image
                src="/allfinds-logo.jpg"
                alt="ALLFINDS — WHERE EVERY FIND MATTERS."
                fill
                sizes="(max-width: 639px) 122px, 144px"
                preload
                className="mix-blend-multiply object-cover"
                style={{ objectPosition: "center 46%" }}
              />
            </span>
          )}
          <span className="mt-0.5 hidden text-[9px] font-medium uppercase tracking-[0.08em] text-black/60 lg:block">
            {siteSettings.footerTagline}
          </span>
        </Link>

        <nav aria-label="Primary navigation" className={`${siteSettings.headerNavigationVisible ? "hidden lg:flex" : "hidden"} h-full items-center gap-4 lg:gap-7`}>
          <button
            type="button"
            ref={shopButtonRef}
            aria-expanded={activePanel === "shop"}
            aria-controls="shop-mega-menu"
            onClick={() => setActivePanel((panel) => panel === "shop" ? null : "shop")}
            className="inline-flex h-full items-center gap-2 text-xs font-semibold tracking-wide outline-none hover:text-black/60 focus-visible:ring-2 focus-visible:ring-[#171714] lg:text-sm"
          >
            Shop <span aria-hidden="true" className={`text-[10px] transition-transform ${activePanel === "shop" ? "rotate-180" : ""}`}>⌄</span>
          </button>
          {navigation.map((item) => (
            <Link
              href={item.href}
              key={item.href}
              onClick={closeAll}
              target={item.openInNewTab ? "_blank" : undefined}
              rel={item.openInNewTab ? "noreferrer" : undefined}
              className="af-nav-link py-2 text-xs font-semibold tracking-wide outline-none transition-colors hover:text-black/80 focus-visible:ring-2 focus-visible:ring-[#171714] lg:text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 lg:ml-0">
          <button
            type="button"
            aria-label="Search products"
            aria-expanded={activePanel === "search"}
            aria-controls="search-overlay"
            onClick={() => setActivePanel((panel) => panel === "search" ? null : "search")}
            className="grid h-11 w-11 place-items-center rounded-full border border-[#E4E1D9] outline-none transition-colors hover:border-[#C8F500] hover:bg-[#C8F500] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px]">
              <circle cx="10.8" cy="10.8" r="6.4" stroke="currentColor" strokeWidth="1.5" />
              <path d="m15.5 15.5 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Open shopping bag"
            aria-expanded={activePanel === "bag"}
            aria-controls="shopping-bag-drawer"
            onClick={() => setActivePanel((panel) => panel === "bag" ? null : "bag")}
            className="grid h-11 w-11 place-items-center rounded-full border border-[#E4E1D9] outline-none transition-colors hover:border-[#C8F500] hover:bg-[#C8F500] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px]">
              <path d="M5.5 8.5h13l-1 12h-11l-1-12Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
              <path d="M9 8.5V6a3 3 0 0 1 6 0v2.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </button>

          {siteSettings.headerNavigationVisible && (
            <button
              type="button"
              aria-label={activePanel === "mobile" ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={activePanel === "mobile"}
              aria-controls="mobile-navigation"
              onClick={() => setActivePanel((panel) => panel === "mobile" ? null : "mobile")}
              className="grid h-11 w-11 place-items-center rounded-full outline-none transition-colors hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2 lg:hidden"
            >
              <span aria-hidden="true" className="flex w-5 flex-col gap-1.5">
                <span className={`h-px w-full bg-[#171714] transition ${activePanel === "mobile" ? "translate-y-[4px] rotate-45" : ""}`} />
                <span className={`h-px w-full bg-[#171714] transition ${activePanel === "mobile" ? "-translate-y-[4px] -rotate-45" : ""}`} />
              </span>
            </button>
          )}
        </div>
      </div>

      <div
        id="shop-mega-menu"
        ref={shopPanelRef}
        hidden={activePanel !== "shop" || !siteSettings.headerNavigationVisible}
        inert={activePanel !== "shop" || !siteSettings.headerNavigationVisible}
        aria-hidden={activePanel !== "shop" || !siteSettings.headerNavigationVisible}
        className="absolute inset-x-0 top-full z-20 border-b border-[#E4E1D9] bg-[#F8F7F3] shadow-xl"
      >
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-8 sm:px-8 md:grid-cols-[1fr_1.15fr] lg:gap-14 lg:px-12 lg:py-10">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/45">Shop by category</p>
            {categories.length ? (
              <ul className="mt-4 divide-y divide-[#E4E1D9] border-y border-[#E4E1D9]">
                {categories.map((category) => (
                  <li key={`${category.collectionHandle}-${category.name}`}>
                    <Link
                      href={category.href}
                      onClick={closeAll}
                      className="group flex items-center gap-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]"
                    >
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden bg-[#EDEBE4]">
                        {category.image && <Image src={category.image.url} alt="" fill sizes="48px" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                      </span>
                      <span className="flex-1 font-serif text-lg">{category.name}</span>
                      <span className="text-[9px] font-semibold tracking-[0.14em] text-black/40">{category.number}</span>
                      <span aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1">↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 border-y border-[#E4E1D9] py-5 text-sm text-black/55">Shop collections are being prepared.</p>
            )}
            <Link href="/collections/all" onClick={closeAll} className="mt-5 inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-xs font-semibold tracking-wide outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
              View all products <span aria-hidden="true">↗</span>
            </Link>
          </div>

          {(campaign || featuredCategory) && (
            <article className="grid min-h-[230px] overflow-hidden bg-[#EDEBE4] sm:grid-cols-[1fr_0.9fr]">
              <div className="flex flex-col justify-center p-5 sm:p-7 lg:p-9">
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-black/45">{campaign ? "Featured campaign" : "Featured category"}</p>
                <h2 className="mt-3 max-w-[16ch] font-serif text-2xl leading-tight tracking-[-0.035em] lg:text-3xl">{featureTitle}</h2>
                {campaign?.body && <p className="mt-3 line-clamp-3 text-xs leading-5 text-black/60">{campaign.body}</p>}
                {featureLabel && (
                  <Link href={featureHref} onClick={closeAll} className="mt-5 inline-flex w-fit items-center gap-3 border-b border-black/35 pb-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                    {featureLabel} <span aria-hidden="true">↗</span>
                  </Link>
                )}
              </div>
              <div className="relative min-h-40 bg-[#E4E1D9]">
                {featureImage && (
                  <Image
                    src={featureImage.url}
                    alt={campaign?.image ? campaign.image.altText || featureTitle : featuredCategory?.image?.altText || featureTitle}
                    fill
                    sizes="(max-width: 1023px) 100vw, 35vw"
                    className="object-cover"
                  />
                )}
              </div>
            </article>
          )}
        </div>
      </div>

      {siteSettings.headerNavigationVisible && (
        <div
          id="mobile-navigation"
          hidden={activePanel !== "mobile"}
          inert={activePanel !== "mobile"}
          aria-hidden={activePanel !== "mobile"}
          className="fixed inset-0 z-[60] bg-[#F8F7F3] lg:hidden"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={closeAll}
            className="absolute inset-0 h-full w-full cursor-default"
          />
          <nav
            ref={mobileDialogRef}
            role="dialog"
            aria-modal={activePanel === "mobile" || undefined}
            aria-labelledby="mobile-navigation-title"
            tabIndex={-1}
            className="relative flex h-full flex-col overflow-y-auto bg-[#F8F7F3] px-6 pb-6 pt-5 text-[#171714] sm:mx-auto sm:max-w-lg sm:px-8"
          >
            <div className="flex items-center justify-between border-b border-[#E4E1D9] pb-5">
              <div>
                <p className="text-[9px] font-semibold tracking-[0.2em] text-black/45">ALLFINDS / DISCOVER</p>
                <h2 id="mobile-navigation-title" className="sr-only">Mobile navigation</h2>
              </div>
              <button type="button" onClick={closeAll} aria-label="Close navigation menu" className="grid h-11 w-11 place-items-center text-2xl outline-none hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714]">
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <div className="divide-y divide-[#E4E1D9]">
              <div>
                <button
                  ref={mobileInitialFocusRef}
                  type="button"
                  aria-expanded={mobileShopOpen}
                  aria-controls="mobile-shop-links"
                  onClick={() => setMobileShopOpen((open) => !open)}
                  className="flex w-full items-center justify-between py-4 text-left font-serif text-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#171714]"
                >
                  Shop <span aria-hidden="true" className={`text-base transition-transform ${mobileShopOpen ? "rotate-180" : ""}`}>⌄</span>
                </button>
                <div id="mobile-shop-links" hidden={!mobileShopOpen} inert={!mobileShopOpen} className="pb-4 pl-4">
                  <ul className="space-y-3 border-l border-[#E4E1D9] pl-4">
                    {categories.map((category) => (
                      <li key={`${category.collectionHandle}-${category.name}`}>
                        <Link href={category.href} onClick={closeAll} className="block py-1 text-sm outline-none focus-visible:underline focus-visible:underline-offset-4">
                          {category.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href="/collections/all" onClick={closeAll} className="mt-4 inline-block text-[9px] font-semibold uppercase tracking-[0.14em] underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                    View all products
                  </Link>
                </div>
              </div>
              {navigation.map((item) => (
                <Link href={item.href} key={item.href} onClick={closeAll} target={item.openInNewTab ? "_blank" : undefined} rel={item.openInNewTab ? "noreferrer" : undefined} className="flex items-center justify-between py-4 font-serif text-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                  {item.label} <span aria-hidden="true" className="font-sans text-lg text-black/40">↗</span>
                </Link>
              ))}
              <button type="button" onClick={() => setActivePanel("search")} className="flex w-full items-center justify-between py-4 text-left font-serif text-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
                Search <span aria-hidden="true" className="font-sans text-lg text-black/40">⌕</span>
              </button>
            </div>

            <div className="mt-7 border-t border-[#E4E1D9] pt-5">
              <h3 className="text-[9px] font-semibold uppercase tracking-[0.18em] text-black/45">Customer care</h3>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                {customerCareLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={closeAll} className="text-xs text-black/70 underline decoration-black/20 underline-offset-4 outline-none hover:text-black focus-visible:ring-2 focus-visible:ring-[#171714]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <Link href="/pages/contact" onClick={closeAll} className="mt-auto border-t border-[#E4E1D9] pt-5 text-xs font-semibold tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-[#171714]">
              Need a hand? Contact ALLFINDS <span aria-hidden="true">↗</span>
            </Link>
          </nav>
        </div>
      )}

      <SearchOverlay open={activePanel === "search"} onClose={closeAll} />
      <BagDrawer open={activePanel === "bag"} onClose={closeAll} />
    </header>
  );
}
