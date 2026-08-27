import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-6 text-center text-white">
      <div>
        <p className="text-xs font-bold tracking-[0.24em] text-emerald-400 uppercase">
          404 · Record not found
        </p>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          This page is not in the registry
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-400">
          The link may be outdated. The control center and the public
          verification portal are both a click away.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/verify" variant="ghost">
            Verify evidence
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
