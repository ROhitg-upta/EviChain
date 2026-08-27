import { ButtonLink } from "@/components/ui/button";
import { Eyebrow, Section } from "@/components/ui/section";

const controls = [
  {
    title: "Cryptographic integrity",
    detail:
      "SHA-256 digests computed with the Web Crypto API. Fingerprints are stored alongside the record and never recomputed silently.",
  },
  {
    title: "Append-only audit logging",
    detail:
      "Custody and ledger entries are written, never mutated. Each entry carries actor, action, detail and an ISO-8601 timestamp.",
  },
  {
    title: "Least-privilege roles",
    detail:
      "Auditors get read-only access to the same ledger investigators write to, so review cannot alter the evidence it reviews.",
  },
  {
    title: "Data minimisation",
    detail:
      "Public verification hashes files locally in the browser. No exhibit content is transmitted to run a check.",
  },
];

const standards = [
  "SHA-256 (FIPS 180-4)",
  "ISO/IEC 27037 custody principles",
  "Section 65B evidence records",
  "OWASP ASVS-aligned review",
];

export function Security() {
  return (
    <Section id="security" className="bg-slate-50">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div data-reveal className="reveal">
          <Eyebrow>Security &amp; compliance</Eyebrow>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Evidence handling that survives cross-examination
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Integrity is not a feature toggle — it is the product. Every design
            decision favours a record that can be independently re-checked by
            someone who does not trust the operator.
          </p>

          <ul className="mt-8 flex flex-wrap gap-2">
            {standards.map((standard) => (
              <li
                key={standard}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800"
              >
                {standard}
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <ButtonLink href="/about" variant="secondary">
              Read the architecture notes
            </ButtonLink>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {controls.map((control, index) => (
            <div
              key={control.title}
              data-reveal
              className={`reveal reveal-delay-${index % 3} rounded-2xl border border-slate-200 bg-white p-6`}
            >
              <h3 className="text-base font-bold text-slate-900">
                {control.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {control.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
