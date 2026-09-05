import { Container } from "@/components/ui/section";

const stats = [
  { value: "1,240", label: "Cases managed", detail: "in the pilot dataset" },
  { value: "18,600", label: "Evidence files secured", detail: "SHA-256 sealed" },
  { value: "24", label: "Organizations onboarded", detail: "labs and agencies" },
  { value: "99.98%", label: "Ledger availability", detail: "trailing 90 days" },
];

export function Stats() {
  return (
    <section className="relative overflow-hidden bg-slate-950 py-16 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(16,185,129,0.28),transparent_55%)]"
      />

      <Container className="relative">
        <div className="grid gap-8 text-center sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              data-reveal
              className={`reveal reveal-delay-${index % 3}`}
            >
              <p className="text-4xl font-extrabold tracking-tight text-emerald-300">
                {stat.value}
              </p>
              <p className="mt-2 text-sm font-semibold text-white">
                {stat.label}
              </p>
              <p className="text-xs text-slate-400">{stat.detail}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-slate-500">
          Figures describe the Smart India Hackathon pilot dataset shipped with
          this prototype.
        </p>
      </Container>
    </section>
  );
}
