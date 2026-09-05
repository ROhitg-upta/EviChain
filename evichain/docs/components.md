# Components

## UI primitives (`components/ui`)

### `Section`, `Container`, `Eyebrow`, `SectionHeading`

Layout primitives for the landing page. `Section` applies the vertical rhythm
(8px scale) and optional `id` for in-page anchors; `Container` caps width and
applies gutters. `SectionHeading` pairs an `Eyebrow` label with a title and
optional description.

```tsx
<Section id="features">
  <SectionHeading eyebrow="CAPABILITIES" title="Built for evidence" />
</Section>
```

### `ButtonLink` / `Button`

Shared call-to-action styling. Variants: `primary`, `secondary`, `ghost`.
Sizes: `md`, `lg`. `ButtonLink` wraps `next/link`; `Button` is a `<button>`.

```tsx
<ButtonLink href="/dashboard" size="lg">Get started</ButtonLink>
<ButtonLink href="/verify" variant="secondary">Verify evidence</ButtonLink>
```

### `RevealScript`

Client-only component that mounts the `useReveal` hook. Add `data-reveal` to
any element inside a `(public)` page to have it fade/slide in on scroll;
`prefers-reduced-motion` disables the effect and reveals content immediately.

## Layout (`components/layout`)

| Component          | Notes                                                                  |
| ------------------ | ---------------------------------------------------------------------- |
| `Logo`             | Wordmark + optional tagline, `tone="light" \| "dark"`, configurable href |
| `SiteHeader`       | Public nav with a mobile menu and both CTAs                             |
| `SiteFooter`       | Product / trust / legal columns, contact, external links                |
| `DashboardSidebar` | Dashboard nav, current operator, sign-out; collapses on mobile          |
| `Breadcrumbs`      | `items: Crumb[]` where `Crumb = { href?: string; label: string }`       |

## Landing sections (`components/landing`)

Composed in order by `app/(public)/page.tsx`:

`Hero` → `Features` → `HowItWorks` → `Stats` → `UseCases` → `Security` →
`CallToAction`.

`HashDemo` is the hero visual: it streams a sample SHA-256 digest character by
character, then reveals a three-step custody timeline. It is the only animated
component and it respects `prefers-reduced-motion` (the final state renders
immediately).

The `Stats` and `UseCases` figures/quotes are labelled as illustrative pilot
data — they are not production metrics or real customer statements.

## Hooks (`hooks/`)

- `useReveal()` — observes `[data-reveal]` elements and adds `is-revealed`.
- `useHydrationEffect(run)` — runs a browser-only loader once after hydration,
  on an animation frame, so persisted state can be restored without a cascading
  render.

## Utilities (`lib/utils.ts`)

`cn`, `currentTime`, `formatDate`, `shortHash`, `isSha256`, `fileType`,
`formatFileSize`, `calculateSha256(file, onProgress?)`, `downloadJson`.
