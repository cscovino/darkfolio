---
phase: 06-content-integration
plan: 01
subsystem: content
tags: [astro, content-collections, markdown, zod, typescript, vitest]

# Dependency graph
requires:
  - phase: 03-interaction
    provides: CRT overlay slots (projects/skills/contact), ContentList renderer, Page shell
provides:
  - Three Astro content collections (projects, skills, contact) with build-time zod validation
  - Shared sortEntries helper and co-located vitest spec
  - 16 frontmatter-only Markdown seed entries and CONTENT-MANIFEST checklist
  - Standalone routes and CRT overlay slots reading collections through the shared sorter
affects: [06-content-integration, 08-polish-deploy]

# Actuals (#2632) — chars/4 over the realized plan diff, never a harness token count.
actuals:
  tokens: 4132
  tasks: 3
  commits: 3
plan_head_before: c27bdc6048d929dbf1a78528e7805131a9c6f26b
plan_head_after: 8383fd25cf27bfe921a9c17a9912f72bbab70736

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Astro 7 content-layer collections: src/content.config.ts + glob loader + zod schema"
    - "Shared pure sortEntries helper consumed by all four content sinks"

key-files:
  created:
    - .planning/phases/06-content-integration/CONTENT-MANIFEST.md
    - src/content.config.ts
    - src/content/list.ts
    - src/content/list.test.ts
    - src/content/projects/darkfolio.md
    - src/content/projects/crt-terminal-kit.md
    - src/content/projects/pixel-weather.md
    - src/content/skills/phaser.md
    - src/content/skills/typescript.md
    - src/content/skills/astro.md
    - src/content/skills/game-design.md
    - src/content/skills/pixel-art.md
    - src/content/skills/ui-contracts.md
    - src/content/skills/css.md
    - src/content/skills/accessibility.md
    - src/content/skills/writing.md
    - src/content/skills/git.md
    - src/content/contact/email.md
    - src/content/contact/github.md
    - src/content/contact/linkedin.md
  modified:
    - src/pages/projects.astro
    - src/pages/skills.astro
    - src/pages/contact.astro
    - src/components/GameOverlay.astro
    - src/content/entries.ts

key-decisions:
  - "Astro 7 content-layer config lives at src/content.config.ts with glob loader; projects/contact require href, skills omit it"
  - "Entries sort ascending by numeric order then title.localeCompare via one shared sortEntries helper"
  - "sortEntries copies with [...items].sort (no toSorted reliance), strips order, and preserves href"
  - "entries.ts reduced to Entry type and CONTACT_NOTE; stub arrays removed once all four sinks read collections"

patterns-established:
  - "Content collections: one frontmatter-only Markdown file per entry under src/content/<collection>/; schema validates at build time"
  - "Sink parity: standalone pages and GameOverlay slots both call getCollection + sortEntries"

requirements-completed: [CONT-01, CONT-02, CONT-03]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Projects collection (3 Markdown entries) feeds /projects and the Computer overlay slot through the shared sorter"
    requirement: "CONT-01"
    verification:
      - kind: unit
        ref: "src/content/list.test.ts"
        status: pass
      - kind: integration
        ref: "pnpm test && pnpm exec astro check && pnpm build; dist/projects/index.html and dist/index.html contain project entries and https://github.com/example/darkfolio"
        status: pass
    human_judgment: false
  - id: D2
    description: "Skills collection (10 Markdown entries) feeds /skills and the Bookshelf overlay slot through the shared sorter"
    requirement: "CONT-02"
    verification:
      - kind: unit
        ref: "src/content/list.test.ts"
        status: pass
      - kind: integration
        ref: "pnpm test && pnpm exec astro check && pnpm build; dist/skills/index.html and dist/index.html contain skill entries"
        status: pass
    human_judgment: false
  - id: D3
    description: "Contact collection (3 Markdown entries) feeds /contact and the Phone overlay slot through the shared sorter with retained note; stub exports removed"
    requirement: "CONT-03"
    verification:
      - kind: integration
        ref: "pnpm test && pnpm exec astro check && pnpm build; dist/contact/index.html and dist/index.html contain mailto/GitHub/LinkedIn links and contact note; grep confirms entries.ts exports only Entry + CONTACT_NOTE"
        status: pass
    human_judgment: false
  - id: D4
    description: "CONTENT-MANIFEST.md checklist enumerates all three collections, copy tone, rules, and preserved contact note"
    requirement: "CONT-01"
    verification:
      - kind: other
        ref: "grep checks on .planning/phases/06-content-integration/CONTENT-MANIFEST.md (projects/skills/contact row paths + contact note)"
        status: pass
    human_judgment: false
  - id: D5
    description: "In-browser overlay parity (open/close, scroll, link target) and live Markdown edit/reload for /projects /skills /contact"
    verification: []
    human_judgment: true
    rationale: "Visual/interactive overlay behavior and live edit-reload need browser UAT; automated gates prove built HTML parity and unchanged Phase 3 overlay markup/script only"

# Metrics
duration: 7 min
completed: 2026-12-18
status: complete
---

# Phase 6 Plan 01: Content Integration Summary

**Astro content collections (projects, skills, contact) with build-time zod validation and one shared sortEntries helper render identical entries on standalone routes and CRT overlay slots**

## Performance

- **Duration:** 7m 29s (449s)
- **Started:** 2026-12-18T17:28:07Z
- **Completed:** 2026-12-18T17:35:36Z
- **Tasks:** 3
- **Files modified:** 25 (20 created, 5 modified)

## Accomplishments
- Defined the `projects`, `skills`, and `contact` Astro 7 content collections in `src/content.config.ts` (`glob` loader + zod schema); projects/contact require `href`, skills omit it, and `order` is required numeric.
- Seeded 16 frontmatter-only Markdown entries (3 projects, 10 skills, 3 contact) with empty bodies and `order` 1..N; added TDD-lite tests first (red) for `sortEntries`.
- Wired `/projects`, `/skills`, `/contact`, and all three `GameOverlay.astro` slots to `getCollection(...)` through `src/content/list.ts` `sortEntries` (ascending `order`, ties by `title`, `order` stripped); overlay markup/CSS/script and `ContentList.astro`/`Page.astro`/`GameCanvas.astro` remain untouched.
- Reduced `src/content/entries.ts` to the `Entry` type and `CONTACT_NOTE`; `CONTENT-MANIFEST.md` created as the user's replace-before-verify checklist.
- Tracer feedback gate (interactive, end-of-phase, automated-only) re-ran the tracer verify and passed before expanding; full gate (`pnpm format`, `pnpm test`, `astro check`, `pnpm build`) green across all tasks.
- Ponytail audit run on the plan diff: no over-engineering to remove; changed files kept minimal.

## Task Commits

Each task was committed atomically:

1. **Task 1: Tracer — projects collection, shared sorter, /projects + Computer slot, manifest** - `e9536b8` (feat)
2. **Task 2: Skills collection — 10 entries, /skills + Bookshelf slot** - `7f30aa2` (feat)
3. **Task 3: Contact collection — 3 entries, /contact + Phone slot, stub cleanup** - `8383fd2` (feat)

_Note: plan-level loop (`pnpm format && pnpm test && pnpm exec astro check && pnpm build`) was re-run and green at every task; `list.test.ts` is green with 5 tests._

## Files Created/Modified
- `src/content.config.ts` - content collections (`projects`, `skills`, `contact`) with glob loader and zod schemas
- `src/content/list.ts` - pure `sortEntries` helper mapping collection entries to `Entry[]`
- `src/content/list.test.ts` - vitest spec for ordering, tie-break, order stripping, href-less entries, empty input, non-mutation
- `src/content/projects/{darkfolio,crt-terminal-kit,pixel-weather}.md` - 3 project entries (order 1–3)
- `src/content/skills/{phaser,typescript,astro,game-design,pixel-art,ui-contracts,css,accessibility,writing,git}.md` - 10 skill entries (order 1–10)
- `src/content/contact/{email,github,linkedin}.md` - 3 contact entries (order 1–3)
- `src/pages/projects.astro`, `src/pages/skills.astro`, `src/pages/contact.astro` - frontmatter reads collection + `sortEntries`; props/markup untouched
- `src/components/GameOverlay.astro` - frontmatter reads collections + `sortEntries`; markup/CSS/script untouched
- `src/content/entries.ts` - reduced to `Entry` type and `CONTACT_NOTE`
- `.planning/phases/06-content-integration/CONTENT-MANIFEST.md` - checklist for all 16 entries, copy tone, rules, preserved contact note

## Decisions Made
- Followed planner's documented decisions (D-01…D-09): `src/content.config.ts` with per-collection schemas; shared `src/content/list.ts` sorter; project/contact `href` required, skills omit; `entries.ts` kept as minimal `Entry` + `CONTACT_NOTE`; overlay variable names (`projects`, `skills`, `contacts`) preserved.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- None blocking. `astro check` reports 0 errors / 0 warnings; its informational hints note the `z` re-export from `astro:content` is deprecated in Astro 7.3.8 (schema import shape follows the plan/PATTERNS-prescribed form).

## User Setup Required

None - no external service configuration required. Content replacement is the manual handoff tracked in `CONTENT-MANIFEST.md` (edit Markdown entries directly before `/gsd-verify-work`).

## Next Phase Readiness
- Single-plan phase complete; all three requirements (CONT-01, CONT-02, CONT-03) delivered and verified by unit/build/HTML-parity checks.
- Remaining human check: browser backstop truth (overlay open/close/scroll/link parity, live Markdown edit reload) and replacing seed values in `src/content/{projects,skills,contact}/*.md` per `CONTENT-MANIFEST.md`.

## Self-Check: PASSED

All 20 created artifacts exist on disk and task commits `e9536b8`, `7f30aa2`, `8383fd2` are ancestors of HEAD.
