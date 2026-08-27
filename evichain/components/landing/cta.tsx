import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

export function CallToAction() {
  return (
    <section className="bg-white pb-20 sm:pb-28">
      <Container>
        <div
          data-reveal
          className="reveal relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-slate-950 px-8 py-14 text-center text-white sm:px-14"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.18),transparent_45%)]"
          />

          <div className="relative">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Put your next exhibit on the record
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-emerald-50">
              Open the control center to register evidence, or check an existing
              fingerprint from the public portal — both run entirely in your
              browser.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink
                href="/dashboard"
                size="lg"
                className="bg-white text-emerald-800 hover:bg-emerald-50"
              >
                Open control center
              </ButtonLink>
              <ButtonLink href="/verify" variant="ghost" size="lg">
                Verify evidence
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
