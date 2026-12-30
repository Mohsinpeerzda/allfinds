import Link from "next/link";

export function PaginationControls({ previousHref, nextHref }: { previousHref?: string; nextHref?: string }) {
  if (!previousHref && !nextHref) return null;
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-between gap-4 border-t border-[#E4E1D9] pt-5">
      {previousHref ? <Link href={previousHref} rel="prev" className="inline-flex min-h-12 items-center border border-[#E4E1D9] px-5 text-[10px] font-semibold uppercase tracking-[0.12em] outline-none transition-colors hover:bg-[#EDEBE4] focus-visible:ring-2 focus-visible:ring-[#171714]">← Previous</Link> : <span />}
      {nextHref ? <Link href={nextHref} rel="next" className="inline-flex min-h-12 items-center bg-[#171714] px-5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white outline-none transition-colors hover:bg-[#C6FF00] hover:text-[#171714] focus-visible:ring-2 focus-visible:ring-[#171714] focus-visible:ring-offset-2">Next page →</Link> : <span />}
    </nav>
  );
}
