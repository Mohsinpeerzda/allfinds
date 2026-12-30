"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAccessibleDialog } from "./useAccessibleDialog";

export function ProductGallery({ images, title }: { images: { url: string; altText?: string | null }[]; title: string }) {
  const [selected, setSelected] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [full, setFull] = useState(false);
  const touch = useRef(0);
  const dlg = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const image = images[selected] || images[0];
  const move = (delta: number) => { setSelected(i => (i + delta + images.length) % images.length); setZoom(false); };
  useAccessibleDialog(full, dlg, close, () => setFull(false));
  return <div className="min-w-0">
    <div className="af-gallery" onTouchStart={e => { touch.current = e.touches[0].clientX; }} onTouchEnd={e => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 45 && images.length > 1) move(dx < 0 ? 1 : -1); }}>
      {image ? <button type="button" className="af-gallery-image" aria-label="View full screen photo" onClick={() => { setFull(true); setZoom(false); }}><Image src={image.url} alt={image.altText || title} fill sizes="(max-width: 767px) 100vw, 50vw" className="object-contain p-3 sm:p-6" /></button> : <div className="grid h-full place-items-center text-3xl">ALLFINDS.</div>}
      {images.length > 1 && <><button type="button" aria-label="Previous image" className="af-gallery-prev" onClick={() => move(-1)}>‹</button><button type="button" aria-label="Next image" className="af-gallery-next" onClick={() => move(1)}>›</button></>}
      {image && <span className="af-gallery-count">{selected + 1} / {images.length}</span>}
    </div>
    {images.length > 1 && <div aria-label="Product photos" className="mt-3 flex gap-2 overflow-x-auto py-2">{images.map((photo, i) => <button key={i} type="button" aria-label={`View photo ${i+1}`} aria-pressed={selected === i} onClick={() => setSelected(i)} className="af-thumb"><Image src={photo.url} alt="" fill sizes="80px" className="object-contain p-1" /></button>)}</div>}
    {full && image && createPortal(<div className="af-modal-backdrop" onClick={() => setFull(false)}><div ref={dlg} role="dialog" aria-modal="true" aria-label="Product photo viewer" className="af-full-gallery" tabIndex={-1} onClick={e => e.stopPropagation()}>
      <button ref={close} className="af-modal-close" aria-label="Close image viewer" onClick={() => setFull(false)}>×</button>
      <button type="button" aria-label={zoom ? "Zoom out" : "Zoom in"} className="af-full-photo" onClick={() => setZoom(z => !z)}><Image src={image.url} alt={image.altText || title} fill sizes="100vw" className={`object-contain transition-transform ${zoom ? "scale-150" : ""}`} /></button>
      {images.length > 1 && <><button type="button" aria-label="Previous image" className="af-gallery-prev" onClick={() => move(-1)}>‹</button><button type="button" aria-label="Next image" className="af-gallery-next" onClick={() => move(1)}>›</button></>}
    </div></div>, document.body)}
  </div>;
}
