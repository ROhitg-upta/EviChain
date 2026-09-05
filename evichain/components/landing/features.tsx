import { Section, SectionHeading } from "@/components/ui/section";

const features = [
  {
    icon: "◈",
    title: "Evidence integrity",
    description:
      "Every file is fingerprinted with SHA-256 at registration. Re-hash it any time to prove a single byte has not changed.",
  },
  {
    icon: "≡",
    title: "Complete audit trail",
    description:
      "Registrations, transfers, verifications and flags are appended to an immutable ledger with actor and timestamp.",
  },
  {
    icon: "⚿",
    title: "Role-based access",
    description:
      "Administrators, investigators and auditors see the same record — but only the right people can change it.",
  },
  {
    icon: "◎",
    title: "Public verification",
    description:
      "Defence, press or courts can confirm a fingerprint themselves. Hashing runs locally; the file never leaves the device.",
  },
  {
    icon: "▤",
    title: "Court-ready exports",
    description:
      "Generate a signed JSON evidence pack for a case: linked records, integrity summary and the full custody history.",
  },
  {
    icon: "◷",
    title: "Real-time tracking",
    description:
      "Live status across the registry — verified, awaiting review, or flagged the moment a hash mismatch is detected.",
  },
];

export function Features() {
  return (
    <Section id="features" className="bg-white">
      <SectionHeading
        eyebrow="Capabilities"
        title="Everything a custody log has to prove"
        description="EviChain covers the full lifecycle of a digital exhibit, from the moment it is seized to the moment it is challenged."
      />

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
          <article
            key={feature.title}
            data-reveal
            className={`reveal reveal-delay-${index % 3} group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-900/5`}
          >
            <span
              aria-hidden
              className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-xl text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white"
            >
              {feature.icon}
            </span>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              {feature.title}
            </h3>
            <p className="mt-2.5 text-sm leading-6 text-slate-600">
              {feature.description}
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}
