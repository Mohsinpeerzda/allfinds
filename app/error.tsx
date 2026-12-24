"use client";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  console.error("ALLFINDS page error", error.digest);
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FAFAF7] px-6 text-center text-[#141414]">
      <p className="text-xs font-black tracking-[0.2em]">A QUICK PAUSE</p>
      <h1 className="mt-3 text-4xl font-black tracking-[-0.06em]">We couldn’t load that just now.</h1>
      <p className="mt-3 text-sm text-[#66665F]">Please try again in a moment.</p>
      <button type="button" onClick={retry} className="mt-7 bg-[#141414] px-6 py-4 text-sm font-bold text-white">Try again</button>
    </main>
  );
}
