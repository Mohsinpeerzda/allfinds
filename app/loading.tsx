export default function Loading() {
  return (
    <main className="min-h-[60vh] animate-pulse bg-[#FAFAF7] px-6 py-14 text-[#141414]" aria-label="Loading ALLFINDS">
      <div className="mx-auto max-w-[1240px]">
        <div className="h-7 w-48 rounded bg-[#E9E9E1]" />
        <div className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => <div key={index} className="aspect-[4/5] rounded-xl bg-[#E9E9E1]" />)}
        </div>
      </div>
    </main>
  );
}
