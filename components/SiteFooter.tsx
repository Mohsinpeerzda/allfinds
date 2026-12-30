import { connection } from "next/server";
import Link from "next/link";
import { customerPages, isCustomerPageReady } from "@/lib/customer-pages";
import { getCustomerPages, getHomepageContent, getSiteSettings, type HomepageLink } from "@/lib/shopify";

export default async function SiteFooter() {
  await connection();
  const [content, settings, pageResult] = await Promise.all([getHomepageContent(), getSiteSettings(), getCustomerPages()]);
  if (!settings.footerVisible) return null;

  const readyLegalHandles = new Set(
    pageResult.pages
      .filter((page) => isCustomerPageReady(page.body))
      .map((page) => page.handle),
  );
  const visibleAboutLinks = settings.footerAboutLinks.filter((item) => {
    const handle = new URL(item.href, "https://allfinds.local").pathname.match(/^\/pages\/([^/?#]+)/)?.[1];
    const definition = customerPages.find((page) => page.handle === handle);
    return !definition || definition.group !== "legal" || readyLegalHandles.has(definition.handle);
  });
  const fallbackCareLinks = customerPages
    .filter((page) => page.group === "care")
    .map((page, displayOrder) => ({ label: page.label, href: `/pages/${page.handle}`, displayOrder, openInNewTab: false }));
  const fallbackAboutLinks = customerPages
    .filter((page) => page.group === "about" || (page.group === "legal" && readyLegalHandles.has(page.handle)))
    .map((page, displayOrder) => ({ label: page.label, href: `/pages/${page.handle}`, displayOrder, openInNewTab: false }));
  const shopLinks = settings.footerShopLinks.length
    ? settings.footerShopLinks
    : [
        { label: "All finds", href: "/collections/all", displayOrder: 0, openInNewTab: false },
        ...content.categories.map((category, displayOrder) => ({
          label: category.name,
          href: category.href,
          displayOrder: displayOrder + 1,
          openInNewTab: false,
        })),
      ];
  const careLinks = settings.footerCareLinks.length ? settings.footerCareLinks : fallbackCareLinks;
  const aboutLinks = settings.footerAboutLinks.length ? visibleAboutLinks : fallbackAboutLinks;
  const year = new Date().getFullYear();

  return (
    <footer className="af-footer bg-[#0A0A0A] px-5 py-12 text-white sm:px-8 sm:py-14 lg:px-12">
      <div className="mx-auto grid max-w-[1440px] gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-x-12">
        <div>
          <Link href="/" className="af-wordmark af-footer-wordmark" aria-label="ALLFINDS home">ALLFINDS<span>.</span></Link>
          {settings.footerBrandDescription && (
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">{settings.footerBrandDescription}</p>
          )}
          <p className="mt-4 max-w-sm text-xs font-semibold tracking-wide text-[#C6FF00]">{settings.footerTagline}</p>
          <a
            href={`mailto:${settings.supportEmail}`}
            className="mt-5 inline-block text-sm text-white/80 underline decoration-white/30 underline-offset-4 outline-none transition hover:text-[#C6FF00] focus-visible:ring-2 focus-visible:ring-[#C6FF00]"
          >
            {settings.supportEmail}
          </a>
        </div>

        <FooterNavigation label="Discover" links={shopLinks} />
        <FooterNavigation label="Customer care" links={careLinks} />
        <FooterNavigation label="About & legal" links={aboutLinks} />

        {settings.footerSocialLinks.length > 0 && (
          <nav aria-label="Social media" className="sm:col-span-2 lg:col-span-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.1em] text-white/80">Follow ALLFINDS</h2>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
              {settings.footerSocialLinks.map((item) => (
                <li key={`${item.label}-${item.href}`}>
                  <FooterLink item={item} />
                </li>
              ))}
            </ul>
          </nav>
        )}

        <p className="border-t border-white/15 pt-5 text-[10px] tracking-[0.08em] text-white/40 sm:col-span-2 lg:col-span-4">
          {settings.copyrightText || `© ${year} ALLFINDS. All rights reserved.`}
        </p>
      </div>
    </footer>
  );
}

function FooterNavigation({ label, links }: { label: string; links: HomepageLink[] }) {
  if (links.length === 0) return null;

  return (
    <nav aria-label={label}>
      <h2 className="text-xs font-bold uppercase tracking-[0.1em] text-white/80">{label}</h2>
      <ul className="mt-5 space-y-3">
        {links.map((item) => (
          <li key={`${item.label}-${item.href}`}>
            <FooterLink item={item} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterLink({ item }: { item: HomepageLink }) {
  const className = "footer-link";
  if (/^https:\/\//i.test(item.href) || item.openInNewTab) {
    return (
      <a href={item.href} target={item.openInNewTab ? "_blank" : undefined} rel={item.openInNewTab ? "noreferrer" : undefined} className={className}>
        {item.label}
      </a>
    );
  }
  return <Link className={className} href={item.href}>{item.label}</Link>;
}
