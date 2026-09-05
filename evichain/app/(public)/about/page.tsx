import type { Metadata } from "next";

import { ButtonLink } from "@/components/ui/button";
import { Container, Section, SectionHeading } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "About",
  description:
    "How EviChain models chain of custody, what the prototype stores, and where the data lives.",
};

const architecture = [
  {
    title: "Fingerprinting",
    detail:
      "Files are hashed with SHA-256 through the Web Crypto API. The digest — never the file — is what the registry stores and compares.",
  },
  {
    title: "Custody timeline",
    detail:
      "Each evidence record owns an ordered list of custody events. Events are prepended, never edited, so the history reads newest-first without losing the original entry.",
  },
  {
    title: "Audit ledger",
    detail:
      "Registry-wide actions are mirrored into a separate ledger that can be exported as JSON for disclosure or court submission.",
  },
  {
    title: "Case packs",
    detail:
      "Cases link evidence by ID. Exporting a case produces the case metadata, its linked records and an integrity summary in one file.",
  },
];

const faqs = [
  {
    id: "privacy",
    question: "Privacy — what does EviChain store?",
    answer:
      "This prototype keeps everything in your browser's local storage: evidence metadata, fingerprints, custody events and cases. No exhibit content is uploaded, and clearing site data removes the workspace entirely.",
  },
  {
    id: "terms",
    question: "Terms — is this production software?",
    answer:
      "No. EviChain is a Smart India Hackathon prototype built to demonstrate a defensible custody workflow. It is provided as-is, without warranty, and should not be relied on as the system of record for live casework.",
  },
  {
    id: "disclosure",
    question: "Responsible disclosure — found a flaw?",
    answer:
      "Integrity bugs matter more than features here. Report anything that could let a record be altered without detection to team@evichain.dev, or open an issue on the GitHub repository.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20">
        <Container>
          <p className="text-xs font-bold tracking-[0.24em] text-emerald-700 uppercase">
            About
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            A custody log that a stranger can check
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            EviChain was built for Smart India Hackathon around a single
            question: if the operator of the evidence system is not trusted, can
            the evidence still be proven intact? Everything below follows from
            answering yes.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/dashboard">Open control center</ButtonLink>
            <ButtonLink href="/verify" variant="secondary">
              Try public verification
            </ButtonLink>
          </div>
        </Container>
      </section>

      <Section>
        <SectionHeading
          eyebrow="Architecture"
          title="How the prototype is put together"
          align="left"
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {architecture.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-7"
            >
              <h3 className="text-base font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-slate-50">
        <SectionHeading
          eyebrow="Good to know"
          title="Privacy, terms and disclosure"
          align="left"
        />

        <div className="mt-10 space-y-6">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              id={faq.id}
              className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-7"
            >
              <h3 className="text-base font-bold text-slate-900">
                {faq.question}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
