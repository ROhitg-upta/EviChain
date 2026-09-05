import Link from "next/link";

import { Logo } from "@/components/layout/logo";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/dashboard", label: "Control center" },
      { href: "/cases", label: "Case intelligence" },
    ],
  },
  {
    title: "Trust",
    links: [
      { href: "/#security", label: "Security" },
      { href: "/verify", label: "Public verification" },
      { href: "/about", label: "About the project" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/about#privacy", label: "Privacy" },
      { href: "/about#terms", label: "Terms" },
      { href: "/about#disclosure", label: "Responsible disclosure" },
    ],
  },
];

const social = [
  { href: "https://github.com/ROhitg-upta/EviChain", label: "GitHub" },
  { href: "https://www.sih.gov.in/", label: "Smart India Hackathon" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto w-full max-w-6xl px-6 py-14 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo tone="dark" tagline="Chain of custody, provable" />
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
              EviChain records a tamper-evident chain of custody for digital
              evidence: every file is fingerprinted with SHA-256 and every
              handover is written to an append-only audit ledger.
            </p>
            <p className="mt-4 text-sm text-slate-400">
              <a
                className="hover:text-emerald-400"
                href="mailto:team@evichain.dev"
              >
                team@evichain.dev
              </a>
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-bold tracking-[0.18em] text-white uppercase">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-slate-400 transition hover:text-emerald-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-slate-800 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} EviChain · Smart India Hackathon
            prototype
          </span>

          <div className="flex gap-5">
            {social.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-emerald-400"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
