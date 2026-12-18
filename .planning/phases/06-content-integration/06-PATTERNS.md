# Phase 6: Content Integration - Pattern Map

**Mapped:** 2026-12-18
**Files analyzed:** 12 code/content files (3 new Markdown directories + config + helper/test if chosen + 6 modified/unchanged existing files) + 1 doc artifact
**Analogs found:** 9 / 12 code/content files (1 first-of-kind content config; Markdown entries are format-first-of-kind with data/copy analogs in `entries.ts`)
**Tracked-source check:** every analog path below was verified with `git ls-files` (all tracked; no gitignored mirrors).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/content.config.ts` (new) | config (content collections + loader + schema) | batch / build-time load + validation | none in repo (Astro 7.3.8 content-layer conventions; `astro.config.mjs` is the only other Astro config) | no analog |
| `src/content/projects/*.md` (new, 3 seed entries) | content data (frontmatter-only Markdown) | batch / build-time query | `src/content/entries.ts:4-17` (field + copy source) | partial (format new, data exact) |
| `src/content/skills/*.md` (new, 10 seed entries) | content data (frontmatter-only Markdown) | batch / build-time query | `src/content/entries.ts:19-30` | partial (format new, data exact) |
| `src/content/contact/*.md` (new, 3 seed entries: email, GitHub, LinkedIn) | content data (frontmatter-only Markdown) | batch / build-time query | `src/content/entries.ts:32-48` | partial (format new, data exact) |
| `src/content/entries.ts` (modified) | data module (shared type + note constant) | — | itself | exact |
| `src/components/ContentList.astro` (unchanged if `Entry` stays exported from `entries.ts`) | component (shared list renderer) | request-response (render) | itself | exact |
| `src/components/GameOverlay.astro` (modified frontmatter only) | component (overlay panel + client script) | build-time query → render; client event-driven | itself (`frontmatter` lines 1-4, slots 9-17) | exact hook site; collection read is first-of-kind |
| `src/pages/projects.astro` (modified frontmatter) | page / route | build-time query → static render | itself + `skills.astro` / `contact.astro` | exact (all three identical shape) |
| `src/pages/skills.astro` (modified frontmatter) | page / route | build-time query → static render | itself + `projects.astro` | exact |
| `src/pages/contact.astro` (modified frontmatter) | page / route | build-time query → static render | itself + `projects.astro` | exact |
| Shared collection helper, if planner chooses one (e.g. `src/content/list.ts`) + co-located `.test.ts` | utility (pure transform/sort) + test | transform (collection entries → `Entry[]`) | `src/game/systems/variants.ts` + `variants.test.ts` (pure module + co-located test) | role-match (framework-free pure helper precedent) |
| `.planning/phases/06-content-integration/CONTENT-MANIFEST.md` (new) | doc (user checklist / fill-before-verify) | — | `.planning/phases/05-audio/AUDIO-MANIFEST.md` | role-match |

> Discretion note (06-CONTEXT): collection loading/sorting may live in a shared helper or inline `getCollection` calls in both sinks. Either way **both** divisors (`pages/*.astro` and `GameOverlay.astro`) must call the same sort logic so ordering and parity match by construction.

## Pattern Assignments

### `src/content.config.ts` (config, build-time)

**Analog:** none — first content config in the repo. CONTEXT explicitly supersedes PLAN.md's legacy `src/content/config.ts`: installed Astro is **7.3.8**, which uses the content-layer API (`src/content.config.ts` at project root, `glob` loader from `astro/loaders`, `defineCollection` + `z` from `astro:content`). Verified against `node_modules/astro/package.json` (`./loaders`, `./zod` exports) and `node_modules/astro/templates/content/module.mjs:14-16` (`defineCollection`, `z` exported from `astro:content`).

Concrete shape (schemas match D-03/D-07 exactly; required fields make build/query fail when missing or when `order` is non-numeric):

```typescript
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    href: z.string(),
    order: z.number(),
  }),
});

const skills = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/skills' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number(),
  }),
});

const contact = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/contact' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    href: z.string(),
    order: z.number(),
  }),
});

export const collections = { projects, skills, contact };
```

Notes:
- `base` is relative to the project root; `pattern` is relative to `base` (per `node_modules/astro/dist/content/loaders/glob.d.ts` `GlobOptions`).
- No extra schema features (tags/images/categories/proficiency) — D-03 declines them.
- Contact `href` is required (D-03) and carries `mailto:` / GitHub / LinkedIn URLs; no phone entry (D-04).
- Entries stay frontmatter-only (D-08); Markdown body is ignored/unrendered, so no `render()` calls anywhere.

---

### `src/content/projects/*.md`, `src/content/skills/*.md`, `src/content/contact/*.md` (content data, build-time)

**Analog for values/copy:** `src/content/entries.ts` — the existing stand-ins carry over verbatim as seeds (D-02), plus `order` (D-07) and required `href` for projects (D-03; existing projects had no links, so each seed project needs a realistic placeholder URL, e.g. `https://github.com/example/<slug>`). Skills omit `href`; contact keeps `mailto:` + GitHub + LinkedIn (D-04).

Existing fields/copy (`src/content/entries.ts:4-48`, read in full):

```typescript
// src/content/entries.ts:4-17
export const projects: Entry[] = [
  {
    title: 'Darkfolio',
    description: 'This house. You are inside the portfolio.',
  },
  {
    title: 'CRT Terminal Kit',
    description: 'A fake terminal that boots faster than most real ones.',
  },
  {
    title: 'Pixel Weather',
    description: '16-bit forecasts for cities that may not exist.',
  },
];

// src/content/entries.ts:19-30
export const skills: Entry[] = [
  { title: 'Phaser', description: 'arcade physics, tweens, scenes' },
  { title: 'TypeScript', description: 'strict types, no any' },
  { title: 'Astro', description: 'static sites, content collections' },
  { title: 'Game Design', description: 'loops, doors, pacing' },
  { title: 'Pixel Art', description: '16-bit sprites, 32x32 heroes' },
  { title: 'UI Contracts', description: 'tokens, spacing, copy' },
  { title: 'CSS', description: 'dark themes, no frameworks' },
  { title: 'Accessibility', description: 'keyboard first, contrast checked' },
  { title: 'Writing', description: 'docs that survive humans' },
  { title: 'Git', description: 'small commits, no force-pushes' },
];

// src/content/entries.ts:32-48
export const contacts: Entry[] = [
  {
    title: 'Email',
    description: 'hello@example.com',
    href: 'mailto:hello@example.com',
  },
  {
    title: 'GitHub',
    description: 'github.com/example',
    href: 'https://github.com/example',
  },
  {
    title: 'LinkedIn',
    description: 'linkedin.com/in/example',
    href: 'https://linkedin.com/in/example',
  },
];
```

Frontmatter shape (project; skills drop `href`; contact uses `href: mailto:...` / GitHub / LinkedIn — YAML quote `mailto:` strings if needed, e.g. `href: 'mailto:hello@example.com'`; `order` values are seed discretion per D-07, e.g. 1..N, ties broken by title):

```markdown
---
title: Darkfolio
description: This house. You are inside the portfolio.
href: https://github.com/example/darkfolio
order: 1
---
```

File layout: one Markdown file per entry under the three directories; filename is the entry id (glob loader slug default). No body content (D-08).

Copy tone (D-09): keep the deadpan meta fourth-wall house voice ("the CRT is the house's terminal"); `CONTACT_NOTE` stays `"No newsletter. No blog. No tracker. Just these three."` (D-02/D-09).

---

### `src/content/entries.ts` (modified data module)

**Analog:** itself. Current file (read in full, 51 lines) exports `Entry` + three arrays + `CONTACT_NOTE`; the comment on line 1 ("Single source for the CRT overlay slots and the standalone stub pages.") becomes stale once sinks read collections.

Minimal diff per discretion: delete `projects`, `skills`, `contacts`; keep the `Entry` type and `CONTACT_NOTE` so `ContentList.astro:2` and the contact/overlay imports keep working unchanged:

```typescript
// Single entry shape shared by collection reads and ContentList props.
export type Entry = { title: string; description: string; href?: string };

export const CONTACT_NOTE =
  'No newsletter. No blog. No tracker. Just these three.';
```

If the planner instead deletes the file, update `src/components/ContentList.astro:2` (`import type { Entry } ...`) and the `CONTACT_NOTE` imports in `GameOverlay.astro` / `contact.astro` accordingly — the minimal kept-file option is preferred.

---

### `src/components/ContentList.astro` (unchanged component)

**Analog:** itself. D-05 locks layout; keep untouched. Its props contract is the shape collection reads must map to — `Entry[]` with optional `href` (`src/components/ContentList.astro:1-7`):

```astro
---
import type { Entry } from '@/content/entries';

type Props = { entries: Entry[]; note?: string };

const { entries, note } = Astro.props;
---
```

Rendering behavior to preserve by mapping to `Entry[]` (`ContentList.astro:14-34`): title — description; wraps `<a target="_blank" rel="noopener noreferrer">` only when `entry.href` is truthy (so skills without `href` render plain text); empty state `NOTHING HERE YET` when `entries.length === 0` (keep empty-state behavior); optional `note` paragraph. No edits to markup or scoped CSS.

---

### `src/components/GameOverlay.astro` (modified frontmatter only)

**Analog:** itself. Current frontmatter imports stub arrays (`GameOverlay.astro:1-4`; also read lines 1-249 — do not touch the `<script>` or `<style>` blocks):

```astro
---
import { CONTACT_NOTE, contacts, projects, skills } from '@/content/entries';
import ContentList from './ContentList.astro';
---
```

Slots to keep byte-identical (`GameOverlay.astro:9-17`):

```astro
    <div data-page="projects" hidden>
      <ContentList entries={projects} />
    </div>
    <div data-page="skills" hidden>
      <ContentList entries={skills} />
    </div>
    <div data-page="contact" hidden>
      <ContentList entries={contacts} note={CONTACT_NOTE} />
    </div>
```

Replacement frontmatter (build-time top-level await; Astro static build; same sort helper as the pages). If a shared helper `sortEntries` lives in e.g. `src/content/list.ts`:

```astro
---
import { getCollection } from 'astro:content';
import { CONTACT_NOTE } from '@/content/entries';
import { sortEntries } from '@/content/list';
import ContentList from './ContentList.astro';

const projects = sortEntries(await getCollection('projects'));
const skills = sortEntries(await getCollection('skills'));
const contacts = sortEntries(await getCollection('contact'));
---
```

If the planner opts for inline sorting, duplicate the same comparator in all four sinks (overlay + 3 pages) — shared helper is the smaller total diff and guarantees parity. Leave the client event wiring (`darkfolio:overlay` listener, `data-page` switching, scroll keys, focus handling) and all CSS untouched (D-05, Phase 3 D-11).

---

### `src/pages/projects.astro`, `src/pages/skills.astro`, `src/pages/contact.astro` (modified frontmatter)

**Analog:** themselves — all three are 8-line files with identical structure (read in full). Current `projects.astro:1-8`:

```astro
---
import ContentList from '@/components/ContentList.astro';
import { projects } from '@/content/entries';
import Page from '@/layouts/Page.astro';
---
<Page title="Projects — Darkfolio" heading="Projects">
  <ContentList entries={projects} />
</Page>
```

`skills.astro` differs only in title/heading/imported array; `contact.astro` additionally imports `CONTACT_NOTE` and passes `note={CONTACT_NOTE}`.

Target shape for each: swap the array import for `getCollection` + the shared sort helper (top-level await in frontmatter), pass the mapped `Entry[]`; `contact.astro` keeps `note={CONTACT_NOTE}`. `Page.astro` stays untouched. Titles/headings remain identical (`Projects — Darkfolio`/`Projects`, `Skills — Darkfolio`/`Skills`, `Contact — Darkfolio`/`Contact`).

Example (`projects.astro`):

```astro
---
import { getCollection } from 'astro:content';
import ContentList from '@/components/ContentList.astro';
import { sortEntries } from '@/content/list';
import Page from '@/layouts/Page.astro';

const entries = sortEntries(await getCollection('projects'));
---
<Page title="Projects — Darkfolio" heading="Projects">
  <ContentList entries={entries} />
</Page>
```

---

### Shared collection helper + test (optional per discretion; recommended)

**Analog for pure module:** `src/game/systems/variants.ts` (20 lines, framework-free, exported functions) and its co-located spec `variants.test.ts` (Vitest, plain imports, no framework harness). Vitest include is `src/**/*.test.ts` (`vitest.config.ts:4-6`), so co-locate the spec next to the helper.

Pure helper pattern (sorts ascending by `order`, ties by `title`, maps to `Entry[]`; must not import `astro:content` so Vitest can run it without Astro build context):

```typescript
// e.g. src/content/list.ts
import type { Entry } from '@/content/entries';

type OrderedEntry = Entry & { order: number };

export function sortEntries(
  items: { data: OrderedEntry }[],
): Entry[] {
  return items
    .toSorted(
      (a, b) =>
        a.data.order - b.data.order ||
        a.data.title.localeCompare(b.data.title),
    )
    .map(({ data: { title, description, href } }) => ({
      title,
      description,
      href,
    }));
}
```

(If skills frontmatter schemas produce data without `href`, the destructured `href` is `undefined`; `ContentList`'s `entry.href ?` check handles it identically to today.)

Test pattern (from `src/game/systems/variants.test.ts:1-24`):

```typescript
import { beforeEach, describe, expect, it } from 'vitest';
import {
  incrementVisit,
  resetVisits,
  variantFor,
  visitCount,
} from './variants';

const POOL = ['A', 'B', 'C'];

describe('variantFor', () => {
  it('maps visit 1 to the first pool entry', () => {
    expect(variantFor(1, POOL)).toBe('A');
  });
  ...
```

Mirror that style for `sortEntries`: synthetic `{ data: { title, description, href?, order } }` fixtures; cover ascending `order`, tie-break by `title`, empty array, and `href`-less skill entries preserved. No `astro:content` imports in the test (build-time schema validation happens through `pnpm exec astro check` / `pnpm build`, not Vitest).

---

### `.planning/phases/06-content-integration/CONTENT-MANIFEST.md` (doc checklist)

**Analog:** `.planning/phases/05-audio/AUDIO-MANIFEST.md` — the fill-before-verify precedent named by D-01 (Phase 5 D-02/D-04). Copy its document style: heading naming the phase asset contract, a short "how to fill" paragraph stating file is the source of truth, and a per-item table with a **replace/fill column** the user edits directly (no apply script; execution never blocked). Existing excerpt (`AUDIO-MANIFEST.md:1-26`):

```markdown
# AUDIO-MANIFEST — Phase 5 asset contract

The code↔asset contract: the **sound key is the filename** ... Nothing else names an audio file.
...
**How to fill:** drop the `.ogg` + `.mp3` pair at the exact `file` path, then write
`chosen: <url> — <license>` on that row. ...
...
| file | target duration | character | loopable | budget | candidate sources | license | chosen |
|------|-----------------|-----------|----------|--------|-------------------|---------|--------|
| `ambient/house_drone.[ogg,mp3]` | ≥ 20 s | ... | yes | ≤ 1.5 MB | ... | CC-BY ok | https://... |
```

Content equivalent: intro explaining the Markdown files are the source of truth (user edits entries directly before `/gsd-verify-work`; this manifest is the checklist), a **Copy tone** paragraph recording D-09 (deadpan meta fourth-wall house voice; contact note stays `"No newsletter. No blog. No tracker. Just these three."`), then three tables (Projects: 3 rows; Skills: 10 rows; Contact: 3 rows) enumerating every entry and field (`file` path, `title`, `description`, `href` where applicable, `order`, plus a notes/status column for the user to track replacements). Explicitly note the three contact entries only (email/GitHub/LinkedIn; no phone) and that project `href` is required.

## Shared Patterns

### Ordering (D-07)
**Source:** new shared sort helper (e.g. `src/content/list.ts`) or identical inline comparator at each `getCollection` site.
**Apply to:** `GameOverlay.astro`, `pages/projects.astro`, `pages/skills.astro`, `pages/contact.astro`.
Sort ascending by numeric `order`, ties broken by `title`. Do not rely on filesystem/glob order; every sink must use the same comparator.

### Entry shape / renderer props (D-03, D-05)
**Source:** `src/content/entries.ts:2` + `src/components/ContentList.astro:1-7`.
**Apply to:** every collection read fed into `<ContentList entries={...} />`.
Map collection entries to `Entry` (`{ title, description, href? }`). Keep `ContentList.astro`, `Page.astro`, and all overlay markup/CSS unchanged. `href` required in project/contact schemas, absent in skills; optional in `Entry`.

### Build-time static reads
**Source:** `astro.config.mjs:4-6` + `.opencode/skills/astro/SKILL.md:8-9,26-30`.
**Apply to:** all four sinks.
Static output only — `getCollection` runs at build time in `.astro` frontmatter; no client fetch, no API routes, no new dependencies. Markdown entries live under `src/content/` per the skill convention.

### Path aliases
**Source:** `tsconfig.json:3-13`.
**Apply to:** all new TS/Astro imports.
Use `@/...` (`@/content/...`, `@/components/...`, `@/layouts/...`); relative imports only for sibling files (existing `ContentList.astro` uses `./ContentList.astro`, `variants.test.ts` uses `./variants`). `@/content/*` resolves via the `@/*` alias; there is no `@/content/*`-specific alias entry.

### Empty state & contact note (preserved)
**Source:** `ContentList.astro:8-12,34` and `entries.ts:50-51`.
**Apply to:** `contact.astro` and overlay contact slot.
Keep `note={CONTACT_NOTE}` on contact surfaces only; leave the `NOTHING HERE YET` empty state in `ContentList.astro` intact.

## No Analog Found

Files with no close match in the codebase (planner should use Astro 7.3.8 content-layer conventions / CONTEXT decisions):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/content.config.ts` | config | build-time load/validation | First content collection config in repo; PLAN.md's `src/content/config.ts` path is legacy for installed Astro 7.3.8. Use `defineCollection` + `z` from `astro:content`, `glob` from `astro/loaders` at project root. |

(Seed Markdown entries are format-first-of-kind too — no `.md` content entries exist yet — but field names, seed values, and copy come directly from `src/content/entries.ts`, so they are mapped as partial analogs rather than "no analog".)

## Metadata

**Analog search scope:** `src/` (content, components, pages, layouts, game systems/data), `.planning/phases/05-audio/`, `.opencode/skills/astro/`, root configs (`astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `package.json`), plus installed `node_modules/astro` type/export checks for Astro 7.3.8 content-layer API.
**Files scanned:** 17 (12 read in full, plus configs/type declarations and Phase 6 PLAN/UI-SPEC excerpts)
**Tracked-source verification:** `git ls-files` confirmed all existing analog paths are tracked (`src/content/entries.ts`, `ContentList.astro`, `GameOverlay.astro`, `projects.astro`, `AUDIO-MANIFEST.md`, `.opencode/skills/astro/SKILL.md`); new destination paths do not exist yet.
**Pattern extraction date:** 2026-12-18
