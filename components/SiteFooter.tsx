import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { customerPages, supportEmail } from "@/lib/customer-pages";
import { getHomepageContent } from "@/lib/shopify";

export default async function SiteFooter() {
  await connection();
  const content = await getHomepageContent();
  const carePages = customerPages.filter((page) => page.group === "care");

  return (
    <footer className="bg-[#171714] px-5 py-12 text-white sm:px-8 sm:py-16 lg:px-12">
      <div className="mx-auto grid max-w-[1440px] gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-x-12">
        <div>
          <Link
            href="/"
            className="inline-flex bg-white p-1 outline-none focus-visible:ring-2 focus-visible:ring-[#C8F500]"
          >
            <span className="relative block h-[34px] w-[138px] overflow-hidden">
              <Image
                src="/allfinds-logo.jpg"
                alt="ALLFINDS — Good Finds. Better Everyday."
                fill
                sizes="138px"
                className="object-cover"
                style={{ objectPosition: "center 46%" }}
              />
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">GOOD FINDS. BETTER EVERYDAY.</p>
          <a
            href={`mailto:${supportEmail}`}
            className="mt-5 inline-block text-sm text-white/80 underline decoration-white/30 underline-offset-4 outline-none transition hover:text-[#C8F500] focus-visible:ring-2 focus-visible:ring-[#C8F500]"
          >
            {supportEmail}
          </a>
        </div>

        <nav aria-label="Shop collections">
          <h2 className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">Discover</h2>
          <ul className="mt-5 space-y-3">
            <li><Link className="footer-link" href="/collections/all">All finds</Link></li>
            {content.categories.map((category) => (
              <li key={`${category.name}-${category.collectionHandle}`}>
                <Link className="footer-link" href={`/collections/${category.collectionHandle}`}>{category.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Customer care">
          <h2 className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">Customer care</h2>
          <ul className="mt-5 space-y-3">
            {carePages.map((page) => (
              <li key={page.handle}><Link className="footer-link" href={`/pages/${page.handle}`}>{page.label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label="About and legal">
          <h2 className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">About & legal</h2>
          <ul className="mt-5 space-y-3">
            {customerPages.filter((page) => page.group === "about" || page.group === "legal").map((page) => (
              <li key={page.handle}><Link className="footer-link" href={`/pages/${page.handle}`}>{page.label}</Link></li>
            ))}
          </ul>
        </nav>

        <p className="border-t border-white/15 pt-5 text-[10px] tracking-[0.08em] text-white/40 sm:col-span-2 lg:col-span-4">
          © {new Date().getFullYear()} ALLFINDS. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
