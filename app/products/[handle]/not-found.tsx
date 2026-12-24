import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FAFAF7] px-6 text-center text-[#141414]">
      <p className="text-xs font-black tracking-[0.2em]">NOT FOUND</p>
      <h1 className="mt-3 text-4xl font-black tracking-[-0.06em]">This find has moved on.</h1>
      <p className="mt-3 text-sm text-[#66665F]">Try browsing the latest finds instead.</p>
      <Link href="/collections/all" className="mt-7 bg-[#141414] px-6 py-4 text-sm font-bold text-white">Shop all finds</Link>
    </main>
  );
}
