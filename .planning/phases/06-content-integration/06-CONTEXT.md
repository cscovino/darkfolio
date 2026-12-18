# Phase 6: Content Integration - Context

**Gathered:** 2026-12-18
**Status:** Ready for planning

<domain>
## Phase Boundary

The Projects, Skills, and Contact pages become real Astro content collections — Markdown entries under `src/content/` — rendered identically by the standalone `/projects`, `/skills`, `/contact` routes and the existing in-game CRT overlay slots (Computer, Bookshelf, Phone). CONT-01 requires 3+ project entries with title + description + link; CONT-02 requires 10+ skill entries; CONT-03 requires email, GitHub, and LinkedIn on Contact. The Phase 3 overlay wiring and list layout stay untouched; only the data source changes. (CONT-01, CONT-02, CONT-03; SC#1–6 in ROADMAP §Phase 6.)

**Not in scope:** richer project/skill presentation (tech tags, images, categories, proficiency levels, cards/tables), Markdown entry bodies, phone number on Contact, backend/data fetching, content search/filtering, real social links beyond the three contact items, and any game-system changes.

</domain>

<decisions>
## Implementation Decisions

### Content source & handoff
- **D-01:** Collections ship seeded with realistic stand-in entries plus a `.planning/phases/06-content-integration/CONTENT-MANIFEST.md` listing every entry and field to replace. The user edits the Markdown entries directly before `/gsd-verify-work` and uses the manifest as a checklist — no manifest→Markdown apply step, and execution is never blocked on real details (Phase 5 audio-manifest precedent).
- **D-02:** The existing realistic stand-ins carry over into the seed entries: 3 fictional projects, 10 skill lines, 3 contact entries + the contact note. They read like a real portfolio during development/UAT until the user replaces values (Phase 3 D-13).

### Entry schema & layout
- **D-03:** Minimal list schema matching the current `Entry` shape and `ContentList.astro` rendering: projects `{ title, description, href }` with `href` required (SC#1's link); skills `{ title, description }` (no link); contact `{ title, description, href }` with `href` required (`mailto:`, GitHub URL, LinkedIn URL); all collections add the required `order` field (D-07). No tech tags, images, categories, or proficiency levels.
- **D-04:** Contact contains only email, GitHub, and LinkedIn entries — no phone field/entry (CONT-03 exact; PLAN.md's phone discuss prompt declined).
- **D-05:** No layout change: standalone `/projects`, `/skills`, `/contact` pages and the in-game CRT overlay slots both keep rendering `ContentList.astro`'s single-column list (title — description, optional external link). No card grid or table. One component + one collection keeps SC#4–6 parity by construction. — **Reversibility:** costly — the overlay list rendering and internal scroll behavior were UAT-verified in Phase 3; changing it re-opens that verification and risks diverging the standalone and overlay render paths.

### Collection shape & ordering
- **D-06:** Three Astro content collections, one Markdown file per entry: `src/content/projects/*.md`, `src/content/skills/*.md`, `src/content/contact/*.md` (three contact files: email, GitHub, LinkedIn). All share the same frontmatter shape so `ContentList.astro` renders them unchanged.
- **D-07:** Ordering is an explicit, required numeric `order` frontmatter field on every entry; each collection sorts ascending by `order`, ties broken by title.
- **D-08:** Entries are frontmatter-only — Markdown body left empty and unrendered; `description` is the single display string.

### Copy tone
- **D-09:** Descriptions keep the existing playful/meta fourth-wall house voice (the CRT is the house's terminal talking about the work); the manifest records this tone so the user's real entries match. The existing Contact note ("No newsletter. No blog. No tracker. Just these three.") stays.

### the agent's Discretion
- Exact `order` values for the seed entries; structure of `CONTENT-MANIFEST.md` (must enumerate every entry/field to replace and note the copy tone; manifest-as-checklist per D-01).
- Astro 7 content-layer mechanics: PLAN.md's `src/content/config.ts` path is legacy — follow installed Astro 7.3.8 conventions (`src/content.config.ts` + `glob` loader + schema validation) so required fields and numeric `order` are enforced at build/query time.
- Where collection loading/sorting lives (shared helper vs inline `getCollection` calls) and whether the sorting/mapping logic gets a small framework-free vitest spec (TDD-lite, movement/variants precedent).
- Fate of `src/content/entries.ts`: stub arrays are removed once both sinks read collections; `CONTACT_NOTE` may stay a module constant or move with content data; keep the shape compatible with `ContentList.astro`'s props.
- Existing empty-state behavior in `ContentList.astro` ("NOTHING HERE YET") is preserved.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project canon
- `.planning/ROADMAP.md` §"Phase 6: Content Integration" — goal + 6 success criteria (3+ projects with title/description/link, 10+ skills, contact email/GitHub/LinkedIn, overlay parity with `/projects`, `/skills`, `/contact`)
- `.planning/REQUIREMENTS.md` — CONT-01, CONT-02, CONT-03 (this phase); Out of Scope table (no backend/API, no search/filters, no social/blog)
- `.planning/PROJECT.md` §"What This Is" + §Context + §Constraints — dialog tone humorous/meta fourth wall, Darkwood palette, tech-stack lock, static-only constraint
- `.planning/PLAN.md` §"Phase 6: Content Integration" — prescribed file suggestions and discuss prompts; its legacy `src/content/config.ts` path is superseded by Astro 7 content-layer conventions, and its discuss items (cards/tables, phone, proficiency levels, project images/tags) are resolved by D-03…D-08
- `.planning/PLAN.md` §"Path Aliases" — `@/*` → `src/*` (plus `@/components/*`, `@/game/*`, etc.)
- `AGENTS.md` — pre-commit gate (format/test/astro check/build), TDD-lite rule, commit format, ponytail discipline, path aliases

### Prior phase context (contracts this phase must honor)
- `.planning/phases/03-interaction/03-CONTEXT.md` — **D-11** (overlay renders the actual Astro pages; Phase 6 swaps stub content for collections without touching overlay wiring), **D-12** (one object = one page, no in-overlay navigation), **D-13** (stand-ins ~3 projects / ~10 skill lines / contact links; Phase 6 replaces the data source, not the layout), **D-17** (overlay variant copy rotates; layout stays constant), **D-22** (agent drafts copy in humorous/meta fourth-wall tone)
- `.planning/phases/05-audio/05-CONTEXT.md` — **D-02** / **D-04** (manifest + fill-before-verify precedent; execution never blocked; files/elements required before `/gsd-verify-work`)
- `.planning/phases/04-lighting/04-CONTEXT.md` — **D-17** / **D-18** (overlay UI untouched by world systems, renders full-bright)
- `.opencode/skills/astro/SKILL.md` — Astro 7.3 static-site conventions: base `/darkfolio/`, Markdown entries under `src/content/`, self-contained CRT dual-rendering

### Existing code (the attachment surface)
- `src/content/entries.ts` — hard-coded stub arrays (`projects`, `skills`, `contacts`) + `CONTACT_NOTE` + `Entry` type; single source for both overlay and standalone pages today
- `src/components/ContentList.astro` — shared list renderer (title — description, optional `<a target="_blank" rel="noopener noreferrer">`, empty state, optional `.note`)
- `src/components/GameOverlay.astro` — overlay panel with three `data-page` slots (`projects`, `skills`, `contact`) fed by `entries.ts`; CRT styling and existing overlay behavior
- `src/pages/projects.astro`, `src/pages/skills.astro`, `src/pages/contact.astro` — standalone routes using `Page.astro` + `ContentList`, importing stub arrays from `@/content/entries`
- `src/layouts/Page.astro` — standalone page shell (title/heading, back link to base, max-width 640 monospace)
- `src/components/GameCanvas.astro` — hosts the game canvas + `<GameOverlay />` overlay mount

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/ContentList.astro` — handles list rendering, external links, empty state, and the contact note; reuse unchanged for both sinks (SC#4–6 parity).
- `src/content/entries.ts` — its `Entry` shape and `CONTACT_NOTE` map directly onto collection frontmatter; keeping the same props shape minimizes component edits.
- `src/layouts/Page.astro` — standalone shell stays untouched; no layout work needed.
- `.planning/phases/05-audio/AUDIO-MANIFEST.md` — precedent for `CONTENT-MANIFEST.md` (enumerate items to fill before verification).

### Established Patterns
- Data-registry pattern (`DOORS`, interactables, lights) — content collections are the Astro-native data layer; one shared source read by both sinks.
- Astro 7.3.8 installed with content-layer API (`src/content.config.ts` + `glob` loader + schema) — no legacy `src/content/config.ts`.
- TDD-lite: any pure collection-mapping/sorting helper gets a co-located `.test.ts` (movement/variants precedent); page/overlay rendering verified in the browser.
- Static output only with `base: '/darkfolio/'`; all content is build-time — no client fetch, no API routes.

### Integration Points
- `src/content/` — currently holds only `entries.ts`; add `src/content.config.ts` and `projects/`, `skills/`, `contact/` Markdown directories.
- `src/components/GameOverlay.astro` frontmatter — replace `entries.ts` imports with sorted `getCollection` reads feeding the three `data-page` slots; keep `CONTACT_NOTE`.
- `src/pages/projects.astro`, `skills.astro`, `contact.astro` frontmatter — replace `entries.ts` imports with the same collection reads sorted by `order`.
- `src/content/entries.ts` stub arrays — removed/replaced once both sinks read collections (keep `Entry` compatibility for `ContentList.astro`).
- `.planning/phases/06-content-integration/CONTENT-MANIFEST.md` — created by the first plan task (D-01); user's checklist before `/gsd-verify-work`.

</code_context>

<specifics>
## Specific Ideas

- "The CRT is the house's terminal" — overlay content stays in the same deadpan meta house voice as the existing stub entries; contact note tone preserved.
- Real portfolio details arrive by the user editing Markdown directly against the manifest checklist before verification; placeholders stay realistic so dev/UAT reads like a real portfolio (Phase 3 D-13).
- SC#4–6 "same content" is structural: one collection + one renderer feeding both the standalone routes and the overlay slots — no duplicated content copy.

</specifics>

<deferred>
## Deferred Ideas

- **Phone number on Contact** — PLAN.md's discuss prompt raised it; declined, CONT-03 names email/GitHub/LinkedIn only.
- **Richer project fields (tech tags, images, multiple links) and skill categories/proficiency levels** — PLAN.md's discuss prompts declined in favor of the minimal list schema; revisit only if a future content/design phase wants richer pages.
- **Card/table page layouts** — standalone pages and overlay kept the existing list; cards/tables declined.
- **Rendered Markdown bodies / longer entries** — entries stay frontmatter-only.

None — discussion stayed within phase scope (0 todos matched this phase).

</deferred>

---

*Phase: 6-content-integration*
*Context gathered: 2026-12-18*
