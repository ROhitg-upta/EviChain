import { Section, SectionHeading } from "@/components/ui/section";

const useCases = [
  {
    quote:
      "A seized phone image is registered at the scene. By the time it reaches the lab, every handover is already on the record — no paper log to reconcile.",
    role: "Law enforcement · District cyber cell",
    focus: "Field seizure to lab intake",
  },
  {
    quote:
      "Examiners re-hash an exhibit before each analysis run. If the fingerprint drifts, the record is flagged before a report is ever written on bad data.",
    role: "Forensic laboratory · Digital examination unit",
    focus: "Pre-analysis integrity gate",
  },
  {
    quote:
      "Defence counsel can verify the exhibit independently from the public portal instead of taking the custody log on trust.",
    role: "Legal · Prosecution support",
    focus: "Independent courtroom verification",
  },
];

export function UseCases() {
  return (
    <Section className="bg-white">
      <SectionHeading
        eyebrow="Use cases"
        title="Designed with the people who handle exhibits"
        description="Illustrative scenarios from the workflows EviChain was modelled on."
      />

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {useCases.map((item, index) => (
          <figure
            key={item.role}
            data-reveal
            className={`reveal reveal-delay-${index} flex h-full flex-col rounded-2xl border border-slate-200 bg-slate-50 p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-white hover:shadow-xl hover:shadow-emerald-900/5`}
          >
            <span aria-hidden className="text-3xl leading-none text-emerald-500">
              “
            </span>
            <blockquote className="mt-3 flex-1 text-sm leading-6 text-slate-700">
              {item.quote}
            </blockquote>
            <figcaption className="mt-6 border-t border-slate-200 pt-4">
              <p className="text-sm font-bold text-slate-900">{item.focus}</p>
              <p className="text-xs text-slate-500">{item.role}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
