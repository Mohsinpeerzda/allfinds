import Link from "next/link";

export function PaginationControls({ previousHref, nextHref }: { previousHref?: string; nextHref?: string }) {
  if (!previousHref && !nextHref) return null;
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-between gap-4 border-t border-black/10 pt-5">
      {previousHref ? <Link href={previousHref} rel="prev" className="bg-white px-5 py-3 text-sm font-bold">← Previous</Link> : <span />}
      {nextHref ? <Link href={nextHref} rel="next" className="bg-[#141414] px-5 py-3 text-sm font-bold text-white">Next page →</Link> : <span />}
    </nav>
  );
}
