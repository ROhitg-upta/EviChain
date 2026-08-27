import { HashDemo } from "@/components/landing/hash-demo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

const badges = [
  "Smart India Hackathon 2026",
  "SHA-256 integrity",
  "Append-only audit ledger",
  "Zero-upload verification",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-slate-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_-10%,rgba(16,185,129,0.35),transparent_45%),radial-gradient(circle_at_85%_10%,rgba(59,130,246,0.28),transparent_45%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(circle_at_50%_0%,black,transparent_70%)]"
      />

      <Container className="relative py-20 sm:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div data-reveal className="reveal">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Built for Smart India Hackathon
            </span>

            <h1 className="mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Secure chain of custody for{" "}
              <span className="bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">
                digital evidence
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Register a file once and EviChain fingerprints it with SHA-256,
              records every transfer and review in an append-only ledger, and
              lets anyone re-verify the original in seconds — so evidence holds
              up in court, not just in storage.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/dashboard" size="lg">
                Get started
              </ButtonLink>
              <ButtonLink href="/verify" variant="ghost" size="lg">
                Verify evidence
              </ButtonLink>
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-400">
              {badges.map((badge) => (
                <li key={badge} className="flex items-center gap-2">
                  <span className="text-emerald-400" aria-hidden>
                    ✓
                  </span>
                  {badge}
                </li>
              ))}
            </ul>
          </div>

          <div data-reveal className="reveal reveal-delay-1">
            <HashDemo />
          </div>
        </div>
      </Container>
    </section>
  );
}
