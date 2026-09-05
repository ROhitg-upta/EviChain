export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-24 lg:px-8">
      <div className="h-3 w-28 animate-pulse rounded-full bg-slate-200" />
      <div className="mt-6 h-10 w-3/4 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-4 h-4 w-1/2 animate-pulse rounded bg-slate-200" />

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((key) => (
          <div
            key={key}
            className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    </div>
  );
}
