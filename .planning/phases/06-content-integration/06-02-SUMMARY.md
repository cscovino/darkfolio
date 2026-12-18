---
phase: 06-content-integration
plan: 02
subsystem: game-interaction
tags: [phaser, interactables, proximity, hit-rects, vitest]

# Dependency graph
requires:
  - phase: 06-content-integration
    provides: 06-01 content collections and contact overlay wiring
  - phase: 05-audio
    provides: bedroom-lamp toggle row and isDialogRow interaction branch
provides:
  - Bedroom phone selectable from the standing spot below the nightstand
  - Bedroom lamp hit rect matched to the visible 8×8 bulb footprint
  - Regression tests pinning phone-vs-lamp selection and the bedroom bulb rect
affects: [06-content-integration]

# Actuals (#2632) — chars/4 over the realized plan diff, never a harness token count.
actuals:
  tokens: 1246
  tasks: 1
  commits: 1
plan_head_before: 1a2eb14
plan_head_after: 9d2ae74

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Hit-rect contracts pinned in colocated vitest specs against LIGHTS/LAMP_BULBS"

key-files:
  created: []
  modified:
    - src/game/data/interactables.ts
    - src/game/data/interactables.test.ts
    - src/game/systems/proximity.test.ts

key-decisions:
  - "Phone rect height extended to 10 (bottom y 277) while keeping x/y/w and badge anchor unchanged"
  - "Bedroom lamp rect is the 8×8 bulb rect (LIGHTS centre − 4, matching LAMP_BULBS); living/office rects untouched"

patterns-established: []

requirements-completed: [CONT-03]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Bedroom phone selected by nearestInRange at the standing spot below the nightstand and bedroom lamp remains selectable below its bulb"
    requirement: "CONT-03"
    verification:
      - kind: unit
        ref: "src/game/systems/proximity.test.ts#bedroom phone vs bedroom lamp selection"
        status: pass
      - kind: unit
        ref: "src/game/data/interactables.test.ts#pins living/office rects and matches the bedroom bulb footprint"
        status: pass
    human_judgment: false
  - id: D2
    description: "In-browser phone interaction (ANSWER badge, dialog, /contact CRT overlay scroll/close/links) and bedroom lamp toggle"
    verification: []
    human_judgment: true
    rationale: "Interactive overlay and lamp toggle need browser UAT; automated gates prove rect selection, contract geometry, and unchanged overlay wiring"

# Metrics
duration: 3 min
completed: 2026-12-18
status: complete
---

# Phase 6 Plan 02: Content Integration Summary

**Bedroom phone hit rect reaches the nightstand front and the bedroom lamp hit rect shrinks to its 8×8 bulb, making the phone selectable again while keeping the lamp toggle**

## Performance

- **Duration:** 3m
- **Started:** 2026-12-18T19:33:00Z
- **Completed:** 2026-12-18T19:37:00Z
- **Tasks:** 1
- **Files modified:** 3

## Accomplishments
- Updated the `phone` hit rect height 6 → 10 (`{92,267,8,10}`) while preserving the 92,267 top-left and (96,·) badge anchor.
- Changed the `bedroom-lamp` hit rect to the visible 8×8 bulb footprint `{124,268,8,8}` (LIGHTS centre − 4, matching `LAMP_BULBS['bedroom-lamp']`); living/office lamp rects unchanged.
- Added RED→GREEN regression tests: `body(80,286)` selects `phone`, `body(112,286)` selects `bedroom-lamp`; lamp contract test now pins the bedroom bulb rect against LIGHTS and LAMP_BULBS.
- Full AGENTS.md gate green: `pnpm format`, `pnpm test` (18 files / 190 tests), `astro check` (0 errors / 0 warnings), `pnpm build`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Restore Bedroom phone selection without losing the lamp toggle** - `9d2ae74` (fix)

## Files Created/Modified
- `src/game/data/interactables.ts` - phone rect height 10; bedroom-lamp rect 8×8 bulb; updated inline rect comments
- `src/game/data/interactables.test.ts` - pins living/office rects and bedroom bulb footprint against LIGHTS/LAMP_BULBS
- `src/game/systems/proximity.test.ts` - bedroom phone vs lamp selection regression tests

## Decisions Made
- Followed plan geometry exactly: phone `{92,267,8,10}`, bedroom-lamp `{124,268,8,8}`.

## Deviations from Plan

None - plan executed exactly as written. The executor subagent could not start (unavailable configured model), so the plan ran inline sequentially.

## Issues Encountered
- None. Ponytail audit on the diff found no simplifications; unrelated working-tree edits were left untouched and unstaged.

## Next Phase Readiness
- G-06-1 automated checks are green; UAT Test 1 browser backstop remains to be re-run.

## Self-Check: PASSED

Task commit `9d2ae74` is an ancestor of HEAD; all modified files exist.
