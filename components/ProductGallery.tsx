"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images, title }: { images: { url: string; altText?: string | null }[]; title: string }) {
  const [selected, setSelected] = useState(0);
  const image = images[selected] || images[0];
  return (
    <div className="min-w-0">
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#E4E1D9] bg-white">
        {image ? <Image src={image.url} alt={image.altText || title} fill sizes="(max-width: 767px) 100vw, 50vw" className="object-contain p-4 sm:p-8" /> : <div className="grid h-full place-items-center font-serif text-3xl">ALLFINDS.</div>}
      </div>
      {images.length > 1 && (
        <div aria-label="Product photos" className="mt-3 flex gap-2 overflow-x-auto py-2">
          {images.map((photo, index) => (
            <button type="button" key={`${photo.url}-${index}`} aria-label={`View photo ${index + 1}`} aria-pressed={selected === index} onClick={() => setSelected(index)} className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 ${selected === index ? "border-[#171714]" : "border-[#E4E1D9]"}`}>
              <Image src={photo.url} alt="" fill sizes="80px" className="object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
