import type { ShopifyFaqItem } from "@/lib/shopify";

export function FaqAccordion({ items }: { items: ShopifyFaqItem[] }) {
  return (
    <div className="divide-y divide-[#E4E1D9] border-y border-[#E4E1D9]">
      {items.map((item) => (
        <details key={item.id} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-serif text-xl outline-none marker:hidden focus-visible:ring-2 focus-visible:ring-[#171714] sm:text-2xl">
            <span>{item.question}</span>
            <span aria-hidden="true" className="shrink-0 font-sans text-lg transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="max-w-3xl whitespace-pre-line pt-4 pr-8 text-sm leading-7 text-black/65">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
