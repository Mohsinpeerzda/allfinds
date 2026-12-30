"use client";

import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";

export function ProductRail({ children, label }: { children: ReactNode; label: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  const id = useId();
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const node = viewport.current;
    if (!node) return;
    const sync = () => setEdges({ start: node.scrollLeft < 2, end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2 });
    node.addEventListener("scroll", sync, { passive: true });
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    sync();
    return () => {
      node.removeEventListener("scroll", sync);
      observer.disconnect();
    };
  }, []);

  const move = (direction: number) => {
    const node = viewport.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: direction * node.clientWidth * 0.75, behavior: reduce ? "instant" : "smooth" });
  };

  return (
    <div className="mt-7">
      <div ref={viewport} id={id} role="region" aria-label={label} data-count={Math.min(5, Children.count(children))} className="af-product-rail">{children}</div>
      {!(edges.start && edges.end) && <div className="mt-3 flex items-center justify-end gap-2">
        <button type="button" aria-label="Previous products" aria-controls={id} disabled={edges.start} onClick={() => move(-1)} className="af-rail-arrow">←</button>
        <button type="button" aria-label="Next products" aria-controls={id} disabled={edges.end} onClick={() => move(1)} className="af-rail-arrow">→</button>
      </div>}
    </div>
  );
}
