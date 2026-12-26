import type { ShopifyFaqItem } from "@/lib/shopify";

const categoryOrder = [
  "Orders & Payments",
  "Shipping & Delivery",
  "Returns & Refunds",
  "Products & Shopping",
  "Customer Support",
];

export function FaqAccordion({ items }: { items: ShopifyFaqItem[] }) {
  const grouped = new Map<string, ShopifyFaqItem[]>();
  for (const item of items) {
    const category = item.category?.trim() || "Other questions";
    grouped.set(category, [...(grouped.get(category) || []), item]);
  }

  const categories = [...grouped.keys()].sort((left, right) => {
    const leftOrder = categoryOrder.indexOf(left);
    const rightOrder = categoryOrder.indexOf(right);
    if (leftOrder === -1 && rightOrder === -1) return left.localeCompare(right);
    if (leftOrder === -1) return 1;
    if (rightOrder === -1) return -1;
    return leftOrder - rightOrder;
  });

  const categoryId = (category: string) =>
    `faq-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

  return (
    <div>
      <nav aria-label="FAQ categories" className="mb-8">
        <ul className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <li key={category}>
              <a
                href={`#${categoryId(category)}`}
                className="inline-flex min-h-10 items-center border border-[#E4E1D9] px-4 text-xs font-semibold outline-none transition-colors hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714]"
              >
                {category}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-10">
        {categories.map((category) => (
          <section key={category} id={categoryId(category)} aria-labelledby={`${categoryId(category)}-heading`}>
            <h2 id={`${categoryId(category)}-heading`} className="mb-4 font-serif text-2xl tracking-[-0.035em]">
              {category}
            </h2>
            <div className="divide-y divide-[#E4E1D9] border-y border-[#E4E1D9]">
              {grouped.get(category)?.map((item) => (
                <details key={item.id} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-serif text-xl outline-none marker:hidden focus-visible:ring-2 focus-visible:ring-[#171714] sm:text-2xl">
                    <span>{item.question}</span>
                    <span aria-hidden="true" className="shrink-0 font-sans text-lg transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-3xl whitespace-pre-line pt-4 pr-8 text-sm leading-7 text-black/65">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
