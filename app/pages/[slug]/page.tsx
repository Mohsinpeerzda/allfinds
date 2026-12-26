import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContactForm } from "@/components/ContactForm";
import { CustomerPageBody } from "@/components/CustomerPageBody";
import { FaqAccordion } from "@/components/FaqAccordion";
import { getCustomerPageDefinition, isCustomerPageReady, removeCustomerPageReadyMarker } from "@/lib/customer-pages";
import { getCustomerPages, getFaqItems, getSiteSettings, type ShopifyFaqItem } from "@/lib/shopify";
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
  const title = ready
    ? removeCustomerPageReadyMarker(page?.seo?.title?.trim() || page?.title || definition.title) || definition.title
    : definition.title;
  const description = removeCustomerPageReadyMarker(
    ready
      ? page?.seo?.description?.trim() || page?.bodySummary?.trim() || `${definition.title} information from ALLFINDS.`
      : `${definition.title} | WHERE EVERY FIND MATTERS.`,
  ).replace(/<[^>]*>/g, " ").trim();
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

  const [result, siteSettings] = await Promise.all([getCustomerPages(), getSiteSettings()]);
  const supportEmail = siteSettings.supportEmail;
  const page = result.pages.find((item) => item.handle === slug);
  const faq = slug === "faq" ? await loadFaqItems() : { items: [], error: false };
  const pageReady = !result.error && isCustomerPageReady(page?.body);
  const title = pageReady
    ? removeCustomerPageReadyMarker(page?.title || definition.title) || definition.title
    : definition.title;
  const body = page?.body || "";

  return (
    <main className="mx-auto w-full max-w-[1000px] px-5 py-14 text-[#171714] sm:px-8 sm:py-20">
      <p className="text-[9px] font-semibold tracking-[0.22em] text-black/50">ALLFINDS / CUSTOMER CARE</p>
      <h1 className="mt-4 max-w-[18ch] font-serif text-5xl leading-[0.98] tracking-[-0.05em] sm:text-6xl">{title}</h1>

      {result.error && (
        <p role="alert" className="mt-8 border-y border-[#E4E1D9] py-6 text-sm leading-7 text-black/65">
          We could not load this information just now. For assistance, contact{" "}
          <a className="font-semibold underline underline-offset-4" href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      )}

      {pageReady && body.trim() && (
        <div className="mt-10">
          <CustomerPageBody body={body} />
        </div>
      )}

      {slug === "contact" && (
        <>
          {!pageReady && (
            <p className="mt-8 max-w-3xl text-sm leading-7 text-black/65">
              At ALLFINDS, every customer matters. Whether you have a question about a product, need help with an order or simply want to know more about us, we&apos;re always happy to hear from you.
            </p>
          )}
          <ContactForm supportEmail={supportEmail} />
        </>
      )}

      {slug === "track-order" && !pageReady && <TrackingGuidance supportEmail={supportEmail} />}

      {slug === "faq" && (
        <section aria-label="Frequently asked questions" className="mt-12">
          {faq.error ? (
            <p role="alert" className="border-y border-[#E4E1D9] py-6 text-sm leading-7 text-black/65">
              We could not load the FAQ list just now. For help, email{" "}
              <a className="font-semibold underline underline-offset-4" href={`mailto:${supportEmail}`}>{supportEmail}</a>.
            </p>
          ) : faq.items.length > 0 ? (
            <FaqAccordion items={faq.items} />
          ) : (
            <p className="border-y border-[#E4E1D9] py-6 text-sm leading-7 text-black/65">
              For an answer to a question about your order or a product, contact{" "}
              <a className="font-semibold underline underline-offset-4" href={`mailto:${supportEmail}`}>{supportEmail}</a>.
            </p>
          )}
        </section>
      )}

      {!result.error && !pageReady && slug !== "contact" && slug !== "track-order" && slug !== "faq" && (
        <p className="mt-8 border-y border-[#E4E1D9] py-6 text-sm leading-7 text-black/65">
          For assistance with {definition.label.toLowerCase()}, contact{" "}
          <a className="font-semibold underline underline-offset-4" href={`mailto:${supportEmail}`}>{supportEmail}</a>.
        </p>
      )}

      <Link href="/collections" className="mt-12 inline-flex items-center gap-3 border-b border-[#171714]/40 pb-2 text-[9px] font-semibold tracking-[0.16em] outline-none hover:border-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714]">
        CONTINUE DISCOVERING <span aria-hidden="true">↗</span>
      </Link>
    </main>
  );
}

function TrackingGuidance({ supportEmail }: { supportEmail: string }) {
  return (
    <section aria-labelledby="tracking-guidance-heading" className="mt-10 border-y border-[#E4E1D9] py-8">
      <p className="text-[9px] font-semibold tracking-[0.2em] text-black/50">ORDER UPDATES</p>
      <h2 id="tracking-guidance-heading" className="mt-3 font-serif text-3xl tracking-[-0.035em]">
        Keep an eye on your inbox.
      </h2>
      <ol className="mt-5 max-w-3xl list-decimal space-y-3 pl-5 text-sm leading-7 text-black/65">
        <li>Find your order confirmation email for your order details.</li>
        <li>When dispatch and tracking details are available, they are shared by the fulfilment partner.</li>
        <li>If you need help or your update has not arrived, email us with your order number and checkout email address.</li>
      </ol>
      <a className="mt-6 inline-flex font-semibold underline underline-offset-4 focus-visible:outline-2" href={`mailto:${supportEmail}`}>
        Contact {supportEmail}
      </a>
    </section>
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
