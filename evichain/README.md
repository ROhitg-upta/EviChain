# EviChain

Chain of custody for digital evidence. Every file registered in EviChain gets a
SHA-256 fingerprint, an append-only custody timeline, and a public verification
route that anyone can use to confirm the file has not changed.

Built for Smart India Hackathon.

> **Prototype scope:** this repository contains the Next.js frontend only. All
> state (evidence registry, cases, session) is persisted in the browser via
> `localStorage`/`sessionStorage`, and hashing runs locally with the WebCrypto
> API — no file ever leaves the machine. There is no backend, database, or real
> authentication yet; see [Roadmap](#roadmap).

## Quick start

```bash
cd evichain
npm install
npm run dev      # http://localhost:3000
```

Other scripts:

| Script          | Purpose                                  |
| --------------- | ---------------------------------------- |
| `npm run dev`   | Dev server (Turbopack)                   |
| `npm run build` | Production build                         |
| `npm start`     | Serve the production build               |
| `npm run lint`  | ESLint (`eslint-config-next`)            |

Requirements: Node.js 20+ and npm 10+.

## Routes

| Route        | Group         | Description                                                     |
| ------------ | ------------- | --------------------------------------------------------------- |
| `/`          | `(public)`    | Marketing landing page (hero, features, how it works, security)  |
| `/verify`    | `(public)`    | Public verification — paste a hash or hash a file in-browser     |
| `/about`     | `(public)`    | Architecture, privacy, terms, responsible disclosure             |
| `/dashboard` | `(dashboard)` | Control center: registry, custody transfer, audit ledger, demo   |
| `/cases`     | `(dashboard)` | Case intelligence: link evidence to cases, export evidence packs |

`/case` permanently redirects to `/cases`.

## Project structure

```
evichain/
├── app/
│   ├── (public)/          # Landing, verify, about (site header + footer)
│   ├── (dashboard)/       # Control center + cases (sidebar layout)
│   ├── layout.tsx         # Root layout, metadata, AuthProvider
│   ├── error.tsx          # Global error boundary
│   ├── loading.tsx        # Route-level loading state
│   ├── not-found.tsx      # 404
│   └── globals.css        # Tokens + prototype UI styles
├── components/
│   ├── landing/           # Hero, features, how-it-works, stats, security, CTA
│   ├── layout/            # Header, footer, sidebar, breadcrumbs, logo
│   └── ui/                # Button, section primitives, reveal script
├── hooks/                 # useReveal, useHydrationEffect
├── lib/                   # constants, storage, utils, auth-context, session-store
└── types/                 # Shared domain types
```

## Domain model

Types live in [`types/evidence.ts`](types/evidence.ts).

- `Evidence` — id, name, owner, `hash` (SHA-256 hex), `status`
  (`Verified | Pending | Flagged`), and a `custody: CustodyEvent[]` timeline.
- `CustodyEvent` — an append-only entry: `Registered`, `Transferred`,
  `Verified`, or `Flagged`, with actor, timestamp, and note.
- `AuditEvent` — ledger row mirroring every registry mutation.
- `CaseRecord` — case metadata plus the evidence IDs linked to it.

Storage keys (see [`lib/constants.ts`](lib/constants.ts)):
`evichain-prototype-v1` (registry), `evichain-cases-v1` (cases),
`evichain-session-v1` (session).

## How verification works

1. A file selected in the browser is read and hashed with
   `crypto.subtle.digest("SHA-256", …)` — see `calculateSha256` in
   [`lib/utils.ts`](lib/utils.ts).
2. Registration stores the digest, never the file.
3. `/verify` recomputes the digest of a candidate file (or takes a pasted
   64-character hex hash) and matches it against the registry. A match proves
   the bytes are identical to what was registered; a mismatch means the file
   was altered or was never registered.

Files larger than 2 GB are rejected client-side, since hashing buffers the file
in memory.

## Documentation

- [Architecture](docs/architecture.md)
- [Components](docs/components.md)
- [Deployment](docs/deployment.md)

## Roadmap

The hackathon brief targets an Express + Prisma + PostgreSQL backend with JWT
auth. That service does not exist in this repository yet. Landing the backend
means: server-side registry persistence, real login/register flows, signed
audit entries, role enforcement on the server, and streamed uploads (so hashing
no longer has to buffer the whole file in the browser).
