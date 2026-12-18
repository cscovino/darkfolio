# Phase 6 — UI Review

**Audited:** 2026-12-18
**Baseline:** `.planning/phases/06-content-integration/06-UI-SPEC.md` (status: approved)
**Screenshots:** not captured — dev server was reachable on `http://localhost:4321` with `/darkfolio`, `/darkfolio/projects/`, `/darkfolio/skills/`, `/darkfolio/contact/` returning 200, but every Playwright capture failed: `chromium_headless_shell-1260` binary is not installed (0/12 captures). Audit is code + live HTTP HTML inspection.
**Interaction captures:** off (workflow.ui_interaction_capture is false)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | All fixed chrome, empty/error copy, contact note, and 16 seed entries match the UI-SPEC copy tables verbatim; no generic labels. |
| 2. Visuals | 3/4 | Hierarchy matches contract, but the overlay's focusable scroll region suppresses its outline with no replacement focus cue (pre-existing, locked by D-05). |
| 3. Color | 4/4 | Accent `#FFA500` appears exactly once (`#overlay-status`); all hex/rgba values match the declared palette; no new color introduced. |
| 4. Typography | 4/4 | Exactly 3 sizes (12/16/20 px equivalents) and 2 weights (400/700) across the scoped surfaces; one monospace stack. |
| 5. Spacing | 4/4 | Every value sits on the declared 4px scale or a listed fixed exception; no arbitrary values in any Phase 6 surface. |
| 6. Experience Design | 3/4 | Empty/error/populated/partial/overflow states are implemented, but schema `z.string()` lets blank title/description/href pass build validation, weakening the "partial entries blocked at build" contract. |

**Overall: 22/24**

---

## Top 3 Priority Fixes

1. **Schema accepts empty-string fields (`src/content.config.ts:7-10, 17-19, 26-29`)** — a project/contact entry with `href: ""` or a blank `title`/`description` builds cleanly and silently renders a plain-text row with no link (`ContentList.astro:17` uses truthiness), instead of failing `astro check`/build as the UI-SPEC partial-row and T-6-01 require. — Concrete fix: use `z.string().trim().min(1)` for `title`/`description` and, for project/contact `href`, `z.string().trim().min(1)` (optionally `.refine`/`.url()` allowing `mailto:`).
2. **No visible focus indicator on the overlay content scroller (`src/components/GameOverlay.astro:154, 211`)** — `.content` has `tabindex="0"` and is focused on overlay open (lines 104, 130), but both `.panel` and `.content` set `outline: none`; keyboard users cannot see where focus is for arrow-key scrolling. Pre-existing Phase 3 CSS and locked by D-05, so do **not** change inside Phase 6 — carry into the Phase 8 polish pass as a scoped focus-visible treatment (e.g. inset titlebar/panel accent or border change on `.content:focus-visible`).
3. **Seed placeholder values in shipped content (`src/content/{projects,skills,contact}/*.md`)** — `example` GitHub/LinkedIn/mailto links and 10 technical skills are intentional D-02 stand-ins, but the UI will ship with dead/placeholder links and non-personal skill lines until the `CONTENT-MANIFEST.md` checklist is completed before verification. — Concrete fix: complete the manifest checklist (replace frontmatter in the 16 Markdown files; no code change) before `/gsd-verify-work`.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
No deviations found against the Copywriting Contract.

- Empty state matches verbatim: `NOTHING HERE YET` and `No entries. Either the work is hiding or it was never done.` (`src/components/ContentList.astro:10-11`).
- Error state matches verbatim: `SIGNAL LOST` / `This screen failed to load. Press E to close the overlay and try again.` (`src/components/GameOverlay.astro:24-27`).
- Fixed chrome copy present verbatim: `← back to the house` (`src/layouts/Page.astro:18`), `[E] or [ESC] to close` (`GameOverlay.astro:29`), document titles and `<h1>` headings (`src/pages/projects.astro:10-12`, `skills.astro:10-12`, `contact.astro:10-12`).
- Contact note preserved exactly: `No newsletter. No blog. No tracker. Just these three.` (`src/content/entries.ts:3-4`), rendered only on `/contact` and the overlay contact slot (`src/pages/contact.astro:12`, `GameOverlay.astro:22`); built HTML confirms one occurrence per sink.
- All 16 seed entries match the UI-SPEC seed tables exactly (3 projects with descriptions/hrefs, 10 skills with no `href`, 3 contacts with mailto/GitHub/LinkedIn hrefs). Verified against `src/content/projects/*.md`, `src/content/skills/*.md`, `src/content/contact/*.md`.
- No generic labels (`Submit`, `OK`, `Cancel`, `Save`, `Click Here`) anywhere under `src/`; no `No data`/`No results` generic empty copy; no generic error strings.
- Minor observation (not a defect): the `←` glyph in the back link is read by some screen readers as "leftwards arrow"; wrapping it in `aria-hidden="true"` would be cleaner, but Page.astro is frozen by D-05.
- Minor observation (not a defect): the placeholder `example` links are expected seed content per D-02, tracked in `CONTENT-MANIFEST.md`.

### Pillar 2: Visuals (3/4)
Contract structure and hierarchy are met; one real visual/accessibility gap remains on the audited surfaces.

- **WARNING (pre-existing, contract-locked):** The overlay's focusable scroller loses its focus affordance. `.content` carries `tabindex="0"` (`GameOverlay.astro:14`) and receives focus on open (`GameOverlay.astro:104, 130`), but `.content { outline: none; }` (`GameOverlay.astro:211`) and `.panel { outline: none; }` (`GameOverlay.astro:154`). The CRT frame border is static, so it does not indicate focus state. Screen-reader/keyboard users get no visible confirmation of the focused scroll region. Locked by D-05 (Phase 3 UAT-verified CSS) — schedule for Phase 8 polish rather than changing it here.
- Focal point: standalone routes lead with the 20px/700 `<h1>` (`Page.astro:48-53`); the overlay leads with the 3.125cqw/700 `.title` (`GameOverlay.astro:184-188`). Clear hierarchy.
- Entry emphasis: `<strong>{title}</strong> — {description}` renders title bold within a 16px-equivalent line (`ContentList.astro:16-29`, `:48-50`); href entries wrap the whole line in an underlined anchor (`:52-55`), matching the contract.
- No icon-only buttons exist; the only glyphs are the text `←` and `—` in the monospace stack. No tooltips needed.
- No broken/overflowing layout signals in served HTML; markup is a single `<ul>` per list.

### Pillar 3: Color (4/4)
Exact match to the declared palette; no new color introduced.

- Accent `#FFA500` occurs exactly once in scoped styles: `.status` color (`GameOverlay.astro:197`). No amber on titles, entry links, back link, or footer, per the "Accent reserved for" rule.
- Full palette audit of `src/**/*.astro` matches the UI-SPEC values verbatim: `#2A2A2A` background/panel (`Page.astro:29`, `GameOverlay.astro:144`), `#4A3729` panel/frame/scrollbar thumb (`GameOverlay.astro:143, 210, 219`, `GameCanvas.astro:23`), `#8B6F5E` back link (`Page.astro:44`), `#E8DCC8` ink (`ContentList.astro:41, 59, 63`, `GameOverlay.astro:187, 208, 223, 245`, `Page.astro:51`), green wash `rgba(74,90,74,0.22)` (`GameOverlay.astro:146-147`), scanlines `rgba(0,0,0,0.15)` (`GameOverlay.astro:170`), separators `rgba(0,0,0,0.4)` (`GameOverlay.astro:181, 246`).
- Entry links correctly render in inherited paper ink with underline, not amber (`ContentList.astro:52-55`), matching the explicit "Implemented link styling" note.
- Hardcoded hex values are expected here: UI-SPEC states tokens are not centralized and D-05 forbids altering them; no new color was added by Phase 6.
- 60/30/10 distribution: dominant charcoal fills page and panel, secondary brown frames and back link, accent restricted to one status line. No destructive color role needed.

### Pillar 4: Typography (4/4)
3 sizes, 2 weights, one stack — exactly as contracted.

- Declared font sizes across scoped surfaces: `16px` body (`Page.astro:37, 43`), `20px` heading (`Page.astro:49`); overlay `1.875cqw` = 12px (`GameOverlay.astro:194, 244`), `2.5cqw` = 16px (`GameOverlay.astro:207`), `3.125cqw` = 20px (`GameOverlay.astro:185`). No arbitrary or intermediate sizes.
- Declared font weights: only `700` is explicitly declared (`ContentList.astro:49, 75`, `Page.astro:50`, `GameOverlay.astro:186, 195, 235`); body text inherits `400`. Exactly the two contracted weights.
- One font stack: `ui-monospace, 'Courier New', monospace` on standalone `.page` (`Page.astro:36`) and overlay `.panel` (`GameOverlay.astro:151`). No web font or CDN request.
- Entry format keeps inline emphasis `<strong>{title}</strong> — {description}` at the same 16px size (`ContentList.astro:23, 27`).
- Line height `1.5` inherited on standalone (`Page.astro:38`), fixed title/status bar heights in overlay per contract.

### Pillar 5: Spacing (4/4)
All spacing values match the declared 4px scale or listed fixed exceptions.

- ContentList: list item gap `4px` (`ContentList.astro:45`), note top margin `4px` (`:58`), empty-state paragraph gap `4px` (`:71`) — all `xs` token.
- GameOverlay: titlebar/status left padding `8px` (`GameOverlay.astro:180, 193`), content padding `8px` (`:206`), error paragraph gap `4px` (`:231`) — `xs`/`sm` tokens. Fixed exceptions match contract: titlebar `24px` (`:177`), status `20px` (`:192`, `:196`), footer `18px` (`:241`), scrollbar `6px` (`:215`), panel border `2px` (`:143`), separator `1px` (`:181, 246`).
- Page: `padding: 32px 20px` (`Page.astro:35`, `xl` token plus documented fixed `20px` exception), `h1` margin `16px 0` (`:52`, `md` token), max-width `640px` (`:33`).
- GameCanvas frame border `4px` (`GameCanvas.astro:23`) matches the documented exception.
- No arbitrary `[Npx]`/`[Nrem]` values or off-scale Tailwind-style values in any scoped surface; Phase 6 changed no spacing rule.
- `src/pages/index.astro:31` uses `padding: 16px` (md token) on the home page shell — on-scale and outside the Phase 6 surfaces.

### Pillar 6: Experience Design (3/4)
All seven covered UI-consideration states exist and behave per contract, with one validation gap and the usual static-build caveats.

- **WARNING (Phase 6 gap):** Required-field enforcement is weaker than the contract states. Schemas use plain `z.string()` for `title`, `description`, and `href` (`src/content.config.ts:7-10, 17-19, 26-29`), so an entry with `title: ""`, `description: ""`, or `href: ""` validates and renders. Because `ContentList.astro:17` branches on truthiness (`entry.href ?`), a blank project/contact `href` silently becomes a plain-text line with no anchor — a partial entry at runtime rather than a build failure, contrary to the UI-SPEC partial row ("Required frontmatter ... blocks partial entries at build time") and T-6-01's mitigation. Fix: `.trim().min(1)` on all strings, plus optional URL/`mailto:` refinement for `href`. Also note a mistyped URL scheme would build successfully and yield a dead link.
- **Covered states present:**
  - empty: `sortEntries([])` returns `[]` (`list.test.ts`, tested) and `ContentList.astro:8-12` renders the documented empty state in both sinks.
  - loading: correctly dismissed (static build-time rendering; no runtime fetch).
  - error: `#overlay-error` renders `SIGNAL LOST` copy when no matching `[data-page]` slot exists (`GameOverlay.astro:24-27, 120-127`); E/Esc close still available.
  - populated: 3 projects / 10 skills / 3 contacts rendered on both standalone routes and overlay slots from the same collection + `sortEntries` (`projects.astro:7`, `skills.astro:7`, `contact.astro:7-8`, `GameOverlay.astro:7-9`); built HTML parity confirmed (`dist/index.html`, `dist/projects/index.html`, `dist/skills/index.html`, `dist/contact/index.html`).
  - partial: absent optional `href` on skills renders plain text with no anchor; built `dist/skills/index.html` contains zero entry anchors (only the back link). Required-field gap noted above.
  - overflow: overlay `.content` is `overflow-y: auto` with `tabindex="0"` and scroll keys forwarded (`GameOverlay.astro:14, 86-89, 205`); standalone page scrolls normally.
  - zero-one-many: same single-column `<ul>` with 4px gaps regardless of count.
  - long-text: no `nowrap`/truncation on list items; only `.status` has `nowrap` + `text-overflow: ellipsis` (`GameOverlay.astro:198-200`).
- Ordering: `sortEntries` sorts ascending by `order`, ties by `title.localeCompare`, strips `order`, preserves `href`, and does not mutate input (`src/content/list.ts`); 5 tests pass (`pnpm exec vitest run src/content/list.test.ts` → 5/5). `order` is not rendered in any built HTML.
- Links: entry anchors use `target="_blank" rel="noopener noreferrer"` (`ContentList.astro:20-21`) in both sinks; `mailto:` also carries `target="_blank"` — per contract/ContentList unchanged, but some browsers open an empty tab on mailto click; worth revisiting in Phase 8 polish.
- No destructive actions, disabled states, or new controls in this phase (correctly absent).
- No automated test exercises ContentList's empty-state branch itself (covered only indirectly via `sortEntries([])`); low risk, but worth a render test if the project adds one.
- Browser interaction parity (overlay open/close/scroll, link target, live Markdown edit reload) remains human-judgment coverage per the summary's D5; interaction capture was off and Playwright binaries were unavailable, so these could not be empirically verified in this audit.

---

## Files Audited
- `.planning/phases/06-content-integration/06-UI-SPEC.md`
- `.planning/phases/06-content-integration/06-CONTEXT.md`
- `.planning/phases/06-content-integration/06-01-PLAN.md`
- `.planning/phases/06-content-integration/06-01-SUMMARY.md`
- `.planning/phases/06-content-integration/CONTENT-MANIFEST.md`
- `src/content.config.ts`
- `src/content/list.ts`
- `src/content/list.test.ts`
- `src/content/entries.ts`
- `src/content/projects/darkfolio.md`
- `src/content/projects/crt-terminal-kit.md`
- `src/content/projects/pixel-weather.md`
- `src/content/skills/*.md` (10 files)
- `src/content/contact/email.md`, `github.md`, `linkedin.md`
- `src/components/ContentList.astro`
- `src/components/GameOverlay.astro`
- `src/components/GameCanvas.astro`
- `src/layouts/Page.astro`
- `src/pages/projects.astro`, `skills.astro`, `contact.astro`, `index.astro`
- Served dev HTML for `/darkfolio/projects/`, `/darkfolio/skills/`, `/darkfolio/contact/`
- Built HTML: `dist/index.html`, `dist/projects/index.html`, `dist/skills/index.html`, `dist/contact/index.html`
