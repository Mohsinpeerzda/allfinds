import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CustomerPageBody } from "@/components/CustomerPageBody";
import { FaqAccordion } from "@/components/FaqAccordion";
import { getCustomerPageDefinition, isCustomerPageReady, supportEmail } from "@/lib/customer-pages";
import { getCustomerPages, getFaqItems, type ShopifyFaqItem } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site-url";

type CustomerPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: CustomerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const definition = getCustomerPageDefinition(slug);
  if (!definition) notFound();

  const result = await getCustomerPages();
  const page = result.pages.find((item) => item.handle === slug);
  let faqReady = slug !== "faq";
  if (slug === "faq" && !result.error) {
    try {
      faqReady = (await getFaqItems()).length > 0;
    } catch (error) {
      console.error("FAQ content unavailable while generating metadata.", error);
    }
  }

  const ready = !result.error && isCustomerPageReady(page?.body) && faqReady;
  const title = page?.seo?.title?.trim() || page?.title || definition.title;
  const description = page?.seo?.description?.trim() || page?.bodySummary?.trim() || `${definition.title} information from ALLFINDS.`;
  const siteUrl = getSiteUrl();

  return {
    title: `${title} | ALLFINDS`,
    description: description.slice(0, 160),
    robots: { index: ready, follow: true },
    alternates: siteUrl ? { canonical: new URL(`/pages/${slug}`, siteUrl).toString() } : undefined,
  };
}

export default function CustomerPage({ params }: CustomerPageProps) {
  return (
    <Suspense fallback={<CustomerPageFallback />}>
      <CustomerPageContent params={params} />
    </Suspense>
  );
}

async function CustomerPageContent({ params }: CustomerPageProps) {
  await connection();
  const { slug } = await params;
  const definition = getCustomerPageDefinition(slug);
  if (!definition) notFound();

  const result = await getCustomerPages();
  if (result.error) {
    return (
      <main className="mx-auto w-full max-w-[1000px] px-5 py-16 text-[#171714] sm:px-8 sm:py-24">
        <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">CUSTOMER CARE</p>
        <h1 className="mt-4 font-serif text-5xl tracking-[-0.05em] sm:text-6xl">{definition.title}</h1>
        <p role="alert" className="mt-8 border-y border-[#E4E1D9] py-6 text-sm leading-7 text-black/65">
          This page is temporarily unavailable. Please contact <a className="underline underline-offset-4" href={`mailto:${supportEmail}`}>{supportEmail}</a> for assistance.
        </p>
      </main>
    );
  }

  const page = result.pages.find((item) => item.handle === slug);
  const faq = slug === "faq" ? await loadFaqItems() : { items: [], error: false };
  const ready = isCustomerPageReady(page?.body) && (slug !== "faq" || faq.items.length > 0);
  const title = page?.title || definition.title;
  const body = page?.body || "";
  const hasBody = Boolean(body.trim());

  return (
    <main className="mx-auto w-full max-w-[1000px] px-5 py-14 text-[#171714] sm:px-8 sm:py-20">
      <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">ALLFINDS / CUSTOMER CARE</p>
      <h1 className="mt-4 max-w-[18ch] font-serif text-5xl leading-[0.98] tracking-[-0.05em] sm:text-6xl">{title}</h1>

      {!ready && (
        <aside className="mt-8 border-l-2 border-[#C8F500] bg-[#EDEBE4] px-5 py-4 text-sm leading-6 text-black/70" role="note">
          This information is being finalized and is not yet confirmed as complete. Please contact{" "}
          <a className="font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-[#171714]" href={`mailto:${supportEmail}`}>{supportEmail}</a>{" "}
          if you need help.
        </aside>
      )}

      {hasBody ? (
        <div className="mt-10">
          <CustomerPageBody body={body} />
        </div>
      ) : (
        <p className="mt-8 text-sm leading-7 text-black/60">
          Content for this page is being prepared. For assistance, email{" "}
          <a className="underline underline-offset-4" href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      )}

      {slug === "faq" && (
        <section aria-label="Frequently asked questions" className="mt-12">
          {faq.error ? (
            <p role="alert" className="border-y border-[#E4E1D9] py-6 text-sm text-black/60">FAQ content is temporarily unavailable.</p>
          ) : faq.items.length > 0 ? (
            <FaqAccordion items={faq.items} />
          ) : (
            <p className="border-y border-[#E4E1D9] py-6 text-sm text-black/60">FAQs have not been published yet.</p>
          )}
        </section>
      )}

      <Link href="/collections" className="mt-12 inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-[9px] font-semibold tracking-[0.16em] outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
        CONTINUE DISCOVERING <span aria-hidden="true">↗</span>
      </Link>
    </main>
  );
}

async function loadFaqItems(): Promise<{ items: ShopifyFaqItem[]; error: boolean }> {
  try {
    return { items: await getFaqItems(), error: false };
  } catch (error) {
    console.error("Customer FAQ content unavailable.", error);
    return { items: [], error: true };
  }
}

function CustomerPageFallback() {
  return (
    <main aria-label="Loading customer information" className="mx-auto min-h-[60vh] w-full max-w-[1000px] animate-pulse px-5 py-16 sm:px-8">
      <div className="h-3 w-36 bg-[#EDEBE4]" />
      <div className="mt-6 h-14 max-w-xl bg-[#EDEBE4]" />
      <div className="mt-10 h-48 bg-[#EDEBE4]" />
    </main>
  );
}
