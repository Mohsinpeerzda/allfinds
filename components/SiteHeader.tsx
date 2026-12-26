import { Suspense } from "react";
import { connection } from "next/server";
import HomeHeader from "@/components/HomeHeader";
import { customerPages } from "@/lib/customer-pages";
import { getHomepageContent } from "@/lib/shopify";

export default function SiteHeader() {
  return <Suspense fallback={<HeaderFallback />}><HeaderContent /></Suspense>;
}

async function HeaderContent() {
  await connection();
  const content = await getHomepageContent();
  const categories = content.categories.filter((category, index, allCategories) =>
    category.collectionHandle !== "all" &&
    allCategories.findIndex((item) => item.collectionHandle === category.collectionHandle) === index,
  );
  const customerCareLinks = customerPages
    .filter((page) => page.group === "care")
    .map((page) => ({ label: page.label, href: `/pages/${page.handle}` }));

  return (
    <>
      <div className="flex min-h-9 items-center justify-center gap-2 border-b border-[#E4E1D9] bg-[#EDEBE4] px-4 py-2 text-center text-[9px] font-semibold tracking-[0.2em] sm:text-[10px]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#C8F500]" aria-hidden="true" />
        GOOD FINDS. BETTER EVERYDAY.
      </div>
      <HomeHeader categories={categories} campaign={content.banners[0] || null} customerCareLinks={customerCareLinks} />
    </>
  );
}

function HeaderFallback() {
  return (
    <div aria-hidden="true" className="h-[116px] animate-pulse border-b border-[#E4E1D9] bg-[#F8F7F3]">
      <div className="h-9 bg-[#EDEBE4]" />
      <div className="mx-auto flex h-[79px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <div className="h-6 w-32 bg-[#EDEBE4]" />
        <div className="hidden h-3 w-64 bg-[#EDEBE4] md:block" />
        <div className="h-9 w-20 bg-[#EDEBE4]" />
      </div>
    </div>
  );
}
