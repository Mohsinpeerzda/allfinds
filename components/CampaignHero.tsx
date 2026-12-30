"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { HomepageContent } from "@/lib/shopify";

export function CampaignHero({ content }: { content: HomepageContent }) {
  const [edit, setEdit] = useState(false);
  const title = edit ? content.heroTitle : content.campaignTitle || "Discover the Extraordinary.";
  const split = title.lastIndexOf(" ");
  const image = edit ? content.heroImage?.url : content.campaignImage?.url || "/allfinds-campaign.webp";
  return <section className="af-campaign-hero" aria-label="Featured campaign">
    {image && <Image key={image} src={image} alt={edit ? content.heroImage?.altText || "" : ""} fill sizes="100vw" preload={!edit} className={edit ? "af-edit-image" : "af-campaign-image"} />}
    <div className="af-campaign-shade" />
    <div className="af-campaign-copy" key={String(edit)}>
      <p className="af-eyebrow">{edit ? content.heroEyebrow : "WHERE EVERY FIND MATTERS"}</p>
      <h1>{edit || split < 0 ? title : <>{title.slice(0, split)} <span>{title.slice(split + 1)}</span></>}</h1>
      <p className="af-campaign-description">{edit ? content.heroDescription : content.campaignDescription || "Unexpected finds. Everyday upgrades."}</p>
      <Link className="af-cta" href={edit ? content.heroButtonHref : content.campaignButtonHref || "/collections/all"}>{edit ? content.heroButtonLabel || "Explore the collection" : content.campaignButtonLabel || "Explore the collection"} <span aria-hidden="true" className="af-arrow" /></Link>
      <div className="af-hero-care"><Link href="/pages/shipping-policy">Shipping information</Link><Link href="/pages/returns-refunds">Returns & refunds</Link><Link href="/pages/contact">Customer care</Link></div>
    </div>
    {edit && (content.heroCardTitle || content.heroCardImage) && <div className="af-cms-hero-card">{content.heroCardImage && <Image src={content.heroCardImage.url} alt={content.heroCardImage.altText || ""} width={64} height={64} className="rounded object-cover" />}{content.heroCardTitle && <span>{content.heroCardTitle}</span>}</div>}
    <div className="af-hero-controls" aria-label="Campaign slides">
      <button type="button" aria-label="Discover campaign" aria-pressed={!edit} onClick={() => setEdit(false)} />
      <button type="button" aria-label="Store featured campaign" aria-pressed={edit} onClick={() => setEdit(true)} />
    </div>
  </section>;
}
