---
phase: 06-content-integration
reviewed: 2026-12-18T17:53:28Z
depth: standard
files_reviewed: 24
files_reviewed_list:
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
  - src/pages/projects.astro
  - src/pages/skills.astro
  - src/pages/contact.astro
  - src/components/GameOverlay.astro
  - src/content/entries.ts
findings:
  critical: 0
  warning: 4
  info: 1
  total: 5
  necessity: 0
status: issues_found
---

# Phase 6: Code Review Report

**Reviewed:** 2026-12-18T17:53:28Z
**Depth:** standard
**Files Reviewed:** 24
**Status:** issues_found

## Summary

Reviewed all 24 phase files: the three Astro content collections and their 16 Markdown entries, the shared `sortEntries` helper and its spec, the reduced `entries.ts`, the standalone `/projects`, `/skills`, `/contact` pages, and `GameOverlay.astro`. I also inspected `ContentList.astro`, `Page.astro`, `LivingRoomScene.ts`, and Phaser's keyboard target (window) to verify cross-file behavior; those reads did not find a regression in data flow or event propagation. `pnpm test` (188 tests) and `pnpm exec astro check` (0 errors, 0 warnings, 15 hints) pass.

No `<structural_findings>` block was provided. I read the necessity rubric; no necessity findings were identified.

Key concerns: the collection schemas accept blank required strings and arbitrary URL schemes, the `z` import is deprecated in Astro 7.3.8, and the closed overlay retains keyboard-focusable links inside an `aria-hidden` panel once a slot has been opened. Existing tests cover the sorter but not schema validation or the overlay's focus behavior.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: Required string fields accept empty/whitespace values, bypassing build-time partial-entry validation

**File:** `src/content.config.ts:7-10, 17-19, 26-29`
**Issue:** Every required field is declared as bare `z.string()`. Blank strings pass schema validation, so `title: ""` renders an empty list row and `href: ""` passes for projects/contact; `ContentList.astro:17` then treats the blank `href` as falsy and silently renders a plain-text row instead of failing the build. This contradicts the phase UI contract that required frontmatter blocks partial entries at build time and weakens the `T-6-01` validation claim.
**Fix:** Validate non-empty trimmed strings in the schema, e.g.:
```ts
const text = z.string().trim().min(1);
const href = z
  .string()
  .trim()
  .min(1)
  .refine((v) => /^(https?:|mailto:)/i.test(v), {
    message: 'href must be an http(s) or mailto URL',
  });
```
Use `text` for `title`/`description` in all three collections and `href` for projects/contact.

### WR-02: `href` schema allows unsafe URL schemes such as `javascript:`

**File:** `src/content.config.ts:9, 28`
**Issue:** `href: z.string()` accepts any string, including `javascript:`, `data:`, or `#`. Astro auto-escapes attribute values but does not sanitize URL protocols, so a future content edit to a `javascript:` URL would produce an executable link in both the standalone pages and the in-game overlay (Astro's own dev-toolbar a11y rule flags this). Because entries are repo-authored at build time the exploitable trust boundary is limited, hence Warning rather than Critical, but the schema is the right place to enforce the allowlist.
**Fix:** Apply the protocol-restricting `href` refinement shown in WR-01 so schema validation rejects anything that is not `http(s):` or `mailto:`.

### WR-03: `z` is imported from the deprecated `astro:content` re-export

**File:** `src/content.config.ts:1`
**Issue:** `import { defineCollection, z } from 'astro:content'` triggers 15 `ts(6385)` deprecation hints from `astro check`; Astro 7.3.8 marks `z` as deprecated and states it will be removed in Astro 8 (`node_modules/astro/types/content.d.ts:12-18`).
**Fix:**
```ts
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
```

### WR-04: Closed overlay leaves anchors focusable inside an `aria-hidden` offscreen panel

**File:** `src/components/GameOverlay.astro:11, 56-61, 128-130, 152-161`
**Issue:** After an overlay slot has been opened once, its `hidden` attribute is removed (`el.hidden = false` at lines 120-123) and is never restored on close. `closePanel()` only removes `.open` and sets `aria-hidden="true"`; the panel is moved offscreen with `transform: translateY(100%)` but remains in the tab order (the Frame's `overflow: hidden` only clips it visually). `aria-hidden` does not remove descendants from keyboard focus, and the `MutationObserver` only blurs focus at the instant `aria-hidden` flips true, not on later Tab presses. Pressing Tab after closing the overlay therefore focuses invisible offscreen links. This is pre-existing overlay script behavior, but Phase 6 newly turns all three project entries into anchors, increasing the number of hidden focus targets.
**Fix:** Mark the closed panel inert and toggle it with the open state:
```html
<div id="game-overlay" class="panel" tabindex="-1" aria-hidden="true" inert>
```
```ts
// on open
panel.inert = false;

// in closePanel()
panel.inert = true;

// in MutationObserver, covers the scene SHUTDOWN hide path too
panel.inert = panel.getAttribute('aria-hidden') === 'true';
```

## Info

### IN-01: Focusable overlay scroller has no visible focus indicator

**File:** `src/components/GameOverlay.astro:154, 211`
**Issue:** `.content` is `tabindex="0"` and receives focus on open, but both `.panel` and `.content` set `outline: none` with no `:focus-visible` replacement, so keyboard users get no visual cue for the focused scroll region. This is pre-existing Phase 3 CSS already recorded in the phase UI review and deferred to the Phase 8 polish pass under D-05; it is noted here for completeness only.
**Fix:** Defer to the Phase 8 polish pass (do not change the UAT-verified overlay CSS in this phase): add a scoped `.content:focus-visible` treatment such as an inset accent/border change.

---

_Reviewed: 2026-12-18T17:53:28Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
