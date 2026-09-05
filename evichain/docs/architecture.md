# Architecture

## Runtime shape

EviChain is currently a single Next.js 16 (App Router) application rendered
statically. There is no server component that touches a database and no API
routes — every page is prerendered, and all mutable state is created in the
browser after hydration.

```
Browser
├── React client pages
│   ├── (public)   landing / verify / about
│   └── (dashboard) control center / cases
├── WebCrypto  crypto.subtle.digest("SHA-256", …)
└── Web Storage
    ├── localStorage   evichain-prototype-v1   evidence + audit ledger
    ├── localStorage   evichain-cases-v1       cases
    └── sessionStorage evichain-session-v1     signed-in operator
```

## Route groups

- `app/(public)/layout.tsx` renders `SiteHeader`, the page, `SiteFooter`, and
  mounts `RevealScript` (scroll-reveal `IntersectionObserver`).
- `app/(dashboard)/layout.tsx` renders `DashboardSidebar` next to the page.
- `app/layout.tsx` owns metadata, fonts, and `AuthProvider`.

Route groups keep the two experiences visually distinct without adding URL
segments.

## State and persistence

`lib/storage.ts` is the only module that touches Web Storage. It parses
defensively (a corrupted value is treated as absent) and exposes:

```ts
readRegistry(): Partial<RegistryState> | null
readEvidence(): Evidence[]
writeRegistry(state: RegistryState): void
readCases(): CaseRecord[] | null
writeCases(cases: CaseRecord[]): void
```

Pages seed from `lib/constants.ts` on first render, then rehydrate persisted
state after mount via `useHydrationEffect`, which defers the state update to an
animation frame so restoring storage never cascades renders inside the commit
phase.

`lib/session-store.ts` wraps the session key in a `useSyncExternalStore`
compatible store, so `AuthProvider` subscribes to it rather than copying
storage into state in an effect. Cross-tab `storage` events are picked up for
free.

## Integrity model

1. **Register.** The operator picks a file; `calculateSha256` reads it and
   digests it with WebCrypto. Only the digest, filename, size, and owner are
   stored.
2. **Custody.** Every mutation appends a `CustodyEvent` to the evidence record
   and an `AuditEvent` to the ledger. Nothing is ever mutated in place, so the
   history is append-only.
3. **Verify.** Re-hashing the file and comparing digests either confirms the
   bytes are byte-identical (`Verified`) or proves tampering (`Flagged`). The
   public route at `/verify` performs the same comparison without any
   privileged access.

Limits: hashing buffers the file in memory, so uploads above 2 GB are rejected
in the UI. Progress reporting is coarse (read → digest → done) for the same
reason; a streaming `ReadableStream` + incremental digest would be needed for
true byte-level progress.

## Roles

`lib/auth-context.tsx` models three roles — Administrator, Investigator,
Auditor — and derives `canEdit` (`role !== "Auditor"`). Dashboard mutations are
gated on `canEdit`. This is a UI-level guard only; real enforcement belongs on
a server that does not exist yet.

## Security headers

`next.config.ts` sets `X-Content-Type-Options`, `X-Frame-Options`,
`Referrer-Policy`, `Permissions-Policy`, and a CSP restricted to same-origin
`connect-src` (the app never calls out). Static image assets are served with a
one-year immutable cache.
