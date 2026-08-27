import { Section, SectionHeading } from "@/components/ui/section";

const steps = [
  {
    title: "Upload evidence",
    detail:
      "Attach the original file. EviChain computes its SHA-256 fingerprint in the browser and registers the record with an owner and timestamp.",
    output: "EV-2048 registered · fingerprint stored",
  },
  {
    title: "Track custody",
    detail:
      "Every handover, review and integrity check is appended to the custody timeline and the case audit ledger — nothing can be edited or removed.",
    output: "Transferred → Secure review vault",
  },
  {
    title: "Verify anytime",
    detail:
      "Re-hash the file years later. A match confirms integrity; a mismatch instantly flags the record and alerts the case team.",
    output: "SHA-256 match · Verified",
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" className="bg-slate-50">
      <SectionHeading
        eyebrow="How it works"
        title="Three steps from seizure to courtroom"
        description="No specialist training required — the workflow mirrors how evidence already moves between teams."
      />

      <ol className="relative mt-14 grid gap-6 lg:grid-cols-3">
        <span
          aria-hidden
          className="absolute top-14 right-8 left-8 hidden h-px bg-gradient-to-r from-emerald-200 via-emerald-400 to-emerald-200 lg:block"
        />

        {steps.map((step, index) => (
          <li
            key={step.title}
            data-reveal
            className={`reveal reveal-delay-${index} relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm`}
          >
            <span className="grid h-11 w-11 place-items-center rounded-full bg-emerald-600 text-base font-bold text-white">
              {index + 1}
            </span>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              {step.title}
            </h3>
            <p className="mt-2.5 text-sm leading-6 text-slate-600">
              {step.detail}
            </p>
            <p className="mt-5 rounded-lg bg-slate-900 px-3 py-2 font-mono text-[11px] text-emerald-300">
              {step.output}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
