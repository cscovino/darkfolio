---
phase: 05-audio
plan: 02
subsystem: audio
tags: [phaser, vitest, footsteps, surfaces, creaks, dialog, determinism]

requires:
  - phase: 05-audio
    provides: "plan 01 — audioEngine() singleton with the engine.play(key) mute gate + cache tolerance (the only sound entry point every hook in this plan calls), SFX_VOL 0.7, the 12-key preload registry"
  - phase: 04-lighting
    provides: "lightFlicker hashSeed/hash32 avalanche mix and the litElapsed accumulated-delta clock the creak due-check rides"
  - phase: 03-interaction
    provides: "LivingRoomScene typing/handoff mode machine, dialog.ts revealCount typewriter clock, interactables registry (obj.id === 'computer' gate)"
  - phase: 02-multi-room
    provides: "rooms.ts centre-anchored decor tuples + room origins (the three rug rects) and doorGlide's continuous-world player tween"

provides:
  - "footsteps.ts — module-carry displacement counter, STEP_PX 48, one-step-per-call max (the cadence engine plan 03's loops and plan 04's clack sit beside)"
  - "surfaces.ts — rug registry converted centre→top-left from live rooms.ts tuples by full-tuple identity; surfaceAt(x,y) soft/hard lookup"
  - "creaks.ts — creakDelayMs(seed, index) into the 20–45 s band via the shared hash32 + CREAK_FILES in-order rotation (the seeded-schedule shape plan 03 reuses)"
  - "dialog.ts blipAt(revealed) pure tick rule (BLIP_EVERY 3)"
  - "lightFlicker.hash32 exported — one avalanche mix shared by flicker and creaks"
  - "LivingRoomScene edge hooks: door_creak at glide start, computer_boot at the handoff tween, type_blip on reveal-count changes, footstep_{soft|hard} per 48 px, rotating creak on the litElapsed due-check"

affects: [05-03-proximity-loops, 05-04-lamp-toggle, 08-polish-deploy]

actuals:
  tokens: 4438
  tasks: 3
  commits: 3
  plan_head_before: 094842f49813b66e1b4c06fb0e38f9d802566087
  plan_head_after: 71e4f9120a7202693dd0277c23acd42d075c3a56

tech-stack:
  added: []
  patterns:
    - "edge-trigger discipline: every one-shot SFX sits on a state transition (glide start, handoff tween, due-time crossing), never on a level polled per frame — holding a key or dwelling in a mode cannot re-fire"
    - "displacement-not-ticker cadence: scene measures Math.hypot of the position delta above the gliding early-return, so tween-carried movement counts for free"
    - "data-registry identity by full tuple: surfaces.ts locates each rug by its complete [x,y,w,h,color] decor tuple (colour alone is ambiguous) and throws at module load if the contract breaks"
    - "cumulative due-time walk for seeded schedules: creakIndex/creakDueAt re-arm from creakDelayMs(seed, index) — O(1)/frame, no live randomness, replay-identical"

key-files:
  created:
    - src/game/systems/footsteps.ts
    - src/game/systems/footsteps.test.ts
    - src/game/systems/surfaces.ts
    - src/game/systems/surfaces.test.ts
    - src/game/systems/creaks.ts
    - src/game/systems/creaks.test.ts
  modified:
    - src/game/systems/dialog.ts
    - src/game/systems/dialog.test.ts
    - src/game/systems/lightFlicker.ts
    - src/game/scenes/LivingRoomScene.ts

key-decisions:
  - "Footstep key built as `footstep_${surfaceAt(...)}` through engine.play — the mute gate + SFX level are inherited, no scene-side volume logic"
  - "computer_boot gated on obj.id === 'computer' inside handoffToOverlay: bookshelf/phone handoffs stay silent (restraint per CONTEXT specifics — the boot belongs to the CRT waking)"
  - "typedReveal -1 sentinel reset per interaction run so the reveal-compare owns the no-repeat rule; the skip path was merged into the SAME compare instead of a second setReveal call"
  - "hash32 promoted by export keyword only — creaks and flicker share one mix rather than copying it"
  - "AUD-02 requirement checkbox deliberately NOT marked complete: this plan ships footsteps/door/boot/blip/creaks; phone_ring, tv_static and the lamp clack belong to plans 03/04 which also claim AUD-02"

requirements-completed: []  # AUD-02 is claimed by plans 05-02/03/04; box stays open until 05-04 wires the last trigger

coverage:
  - id: D1
    description: "Footstep cadence: exactly one step per 48 px of measured displacement, at most one step per frame call (burst deltas carry the next interval instead of double-firing), reset clears the carry"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/footsteps.test.ts#emits at most one step per call — a 96 px frame lands one now, one next"
        status: pass
      - kind: unit
        ref: "src/game/systems/footsteps.test.ts#steps exactly once the carry reaches STEP_PX"
        status: pass
    human_judgment: false
  - id: D2
    description: "Rug-aware surfaces: the three centre-anchored rug tuples convert to top-left world rects (384,240,48,16 / 472,108,96,64 / 32,280,48,56) pinned against the live rooms.ts tuples; soft inside, hard 1 px outside and in the yard"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/surfaces.test.ts#equals the conversion computed from the live rooms.ts tuples"
        status: pass
      - kind: unit
        ref: "src/game/systems/surfaces.test.ts#reads hard 1 px outside every rug edge"
        status: pass
    human_judgment: false
  - id: D3
    description: "Glide carry: advanceStep runs in the always-on pre-glide block so a tween-carried player steps with zero special-casing (D-17)"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — advanceStep line number < 'if (this.gliding) return' line number in LivingRoomScene.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "Door hinge creak fires exactly once at glide start, positioned after this.gliding = true; no arrival thud call exists anywhere (D-19)"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — exactly one play('door_creak'), line after 'this.gliding = true'"
        status: pass
    human_judgment: false
  - id: D5
    description: "computer_boot fires at the dialog→overlay handoff tween behind the mode guard, gated to the computer host — skip-proof because the trigger is the handoff itself, not the typing tail (D-20)"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — one `if (obj.id === 'computer') ... play('computer_boot')` at handoffToOverlay top"
        status: pass
    human_judgment: false
  - id: D6
    description: "Typewriter tick every 3rd revealed character via pure blipAt; repeated same-count frames stay silent (typedReveal compare), an E-skip lands at most one tick (D-23)"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/dialog.test.ts#ticks on every BLIP_EVERY-th character only"
        status: pass
      - kind: other
        ref: "grep gate — play('type_blip') + blipAt exported from dialog.ts; typing branch routes skip and normal reveal through one compare"
        status: pass
    human_judgment: false
  - id: D7
    description: "Sparse settling creaks: creakDelayMs(seed, i) ∈ [20 000, 45 000] for 50 events, replay-identical pure function, varied spacing, creak_1→creak_2 in-order rotation; zero Math.random/Date.now across src/game (D-11)"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/creaks.test.ts#stays inside the band for the first 50 events"
        status: pass
      - kind: unit
        ref: "src/game/systems/creaks.test.ts#is a pure function of seed and index across fresh seedings"
        status: pass
      - kind: unit
        ref: "src/game/systems/creaks.test.ts#cycles creak_1 then creak_2 in declaration order"
        status: pass
      - kind: other
        ref: "negative grep gate — `! grep -rqE 'Math.random|Date.now' src/game`"
        status: pass
    human_judgment: false
  - id: D8
    description: "SFX run behind dialog and the open overlay without ducking; levels couple only to mute (D-10) — hooks live in always-running code paths, no volume code added"
    requirement: AUD-02
    verification:
      - kind: manual_procedural
        ref: "browser backstop — footsteps audible mid-typing and with the panel open; needs the AUDIO-MANIFEST files dropped"
        status: unknown
    human_judgment: true
    rationale: "Audibility behind the DOM panel and the no-ducking judgment are ear checks; no audio files exist in the repo yet, so nothing can be asserted headlessly."
  - id: D9
    description: "In-browser feel: ≈2.5 steps/s at full walk, hard/soft flip crossing a rug edge, steps continuing through a door glide, creak on glide departure only, boot landing with the panel rise, tick pulsing while text reveals, a distant creak within a couple of minutes idling (SC#2 statement, verification: backstop)"
    requirement: AUD-02
    verification:
      - kind: manual_procedural
        ref: "browser backstop — pnpm dev with files dropped, walk + interact + idle"
        status: unknown
    human_judgment: true
    rationale: "Cadence, sync and 'sparse' are perception judgments the plan itself designates as the backstop; the structural preconditions (D1–D7) are machine-proven."

duration: 11min
completed: 2026-11-17
status: complete
---

# Phase 5: Audio (event SFX) Summary

**Displacement-driven, rug-aware footsteps (48 px/step, glide-carry included), the three locked one-shot edges — hinge creak at glide start, CRT boot at the overlay handoff, a typewriter tick every third character — and a house that settles on its own seeded 20–45 s creak schedule, every sound still funnelling through plan 01's mute gate.**

## Performance

- **Duration:** ~11 min
- **Started:** 2026-11-17T10:31:04Z
- **Completed:** 2026-11-17T10:42:00Z
- **Tasks:** 3 (all tdd="true", RED confirmed before GREEN each time)
- **Files modified:** 10 (6 created, 4 modified)

## Accomplishments

- **Footsteps engine:** `footsteps.ts` — module-carry counter, `STEP_PX = 48`, at most one step per call so a burst frame carries the next interval instead of double-firing (AUD-02 idempotency edge); 5 vitest cases pin the rule.
- **Surfaces registry:** `surfaces.ts` — the three rugs converted centre→top-left from the live `rooms.ts` decor tuples by FULL-tuple identity (colour alone is ambiguous — 0x8b6f5e repeats), with a module-load throw if the contract breaks; `surfaces.test.ts` pins the arithmetic against the three literals plus soft/hard lookups 1 px across every edge and the yard.
- **Creak scheduler:** `creaks.ts` — `creakDelayMs(seed, index)` maps the shared `hash32` avalanche mix into [20000, 45000] ms; `CREAK_FILES` rotates creak_1→creak_2 in declaration order (variantFor-equivalence tested); the scene due-check rides `litElapsed`, one creak per frame max, re-armed per scene run from the stable `hashSeed('house-creaks')`. `lightFlicker.hash32` promoted to export with zero logic change — one seeding pattern, not two.
- **Five edge hooks in `LivingRoomScene`:** `footstep_{soft|hard}` on measured `Math.hypot` displacement in the pre-glide block (glide-carry falls out for free); `door_creak` immediately after `this.gliding = true` (one file, no arrival thud — grep-proven single call site); `computer_boot` at the `handoffToOverlay` tween behind the mode guard, gated to `obj.id === 'computer'` (E-skip-proof); `type_blip` on reveal-count changes landing on `blipAt` multiples with a per-interaction `typedReveal = -1` reset; rotating creak on the due-check. Every call is `this.audio.play(...)` — the engine-only sound-access grep stays clean (5 call sites, zero direct `this.sound` use beyond the engine construction).
- **Full gate green:** `pnpm format` · 167 vitest tests (16 files, +19) · `astro check` 0 errors · `astro build` emits `dist/index.html` · determinism negative grep (`Math.random|Date.now` across `src/game`) clean · plan 01's mute suite and Phase 4's flicker/lighting suites untouched and green.

## Task Commits

Each task was committed atomically (TDD-lite per AGENTS.md: RED first, single feat commit per task):

1. **Task 1: Footstep pipeline** — `12475a7` (feat)
2. **Task 2: Edge-triggered interaction SFX** — `4a0b41c` (feat)
3. **Task 3: Seeded sparse settling creaks** — `71e4f91` (feat)

**Plan metadata:** committed separately with SUMMARY/STATE/ROADMAP.

RED evidence (before each GREEN): `footsteps.test.ts`/`surfaces.test.ts` failed with plan-404 `Failed to load url ./footsteps|./surfaces` (the shape the plan's `<fails_when>` names); `dialog.test.ts` failed 3 targeted assertions (`blipAt is not a function`, `expected undefined to be 3`) with the pre-existing 11 cases green; `creaks.test.ts` failed `Failed to load url ./creaks`.

## Files Created/Modified

- `src/game/systems/footsteps.ts` - `STEP_PX`, `advanceStep(movedPx)`, `resetFootsteps()` — framework-free displacement counter
- `src/game/systems/footsteps.test.ts` - carry, single-max burst rule, reset
- `src/game/systems/surfaces.ts` - `Surface`, `SURFACE_RECTS` (tuple-identity rug conversion), `surfaceAt`
- `src/game/systems/surfaces.test.ts` - conversion arithmetic vs live tuples + literals, soft/hard probes
- `src/game/systems/creaks.ts` - band constants, `CREAK_FILES`, `creakDelayMs`
- `src/game/systems/creaks.test.ts` - band bounds, determinism, varied sequence, in-order rotation, variantFor equivalence
- `src/game/systems/dialog.ts` - `BLIP_EVERY = 3`, pure `blipAt(revealed)`
- `src/game/systems/dialog.test.ts` - blipAt cases (0 false; multiples of 3 true; others false; constant pinned)
- `src/game/systems/lightFlicker.ts` - `hash32` export promotion (keyword only)
- `src/game/scenes/LivingRoomScene.ts` - prevPx/prevPy delta block above the gliding return; door_creak / computer_boot / type_blip / footstep / creak due-check hooks; typedReveal reset in startInteraction

## Decisions Made

- **Skip and normal typing paths share ONE reveal compare** — merging them (instead of a second blip-check beside the old `setReveal(text.length)`) is what makes "at most one landing tick" and "held frames never re-tick" structural rather than disciplined. Side note: a cancel frame no longer paints one last character — invisible while the box retreats.
- **computer_boot is host-gated** (`obj.id === 'computer'`) even though handoffToOverlay serves every host — D-20 names the CRT, restraint per CONTEXT specifics.
- **`Creak seed id 'house-creaks' is a module constant**, not per-session: the house settles the same way every load, matching flicker's per-light seed determinism (D-11).
- **`requirements-completed: []`** despite the plan frontmatter claiming AUD-02: three of AUD-02's six named triggers (phone, lamp, TV-static) ship in plans 03/04, which declare the same ID. The REQUIREMENTS.md box is deliberately left open until the last trigger lands.

## Deviations from Plan

### Auto-fixed Issues

None — no bugs, missing-critical gaps or blocking errors surfaced during execution; every file compiled and tested green on the first pass.

### Plan-shape simplifications (documented, not bugs)

**1. Scene imports only `advanceStep`** — the plan's parenthetical said "import advanceStep/resetFootsteps from '@/systems/footsteps'", but the scene never calls `resetFootsteps` (it exists for tests, per the plan's own artifact spec); importing it would be dead code an unused-import check rightly rejects.

**2. Typing-branch cancel ordering** — the plan's typedReveal compare required routing both reveal paths through one place; as a consequence the cancel path no longer advances the reveal by one character before sliding out (the old code did, one frame of invisible text). Behavior-neutral for the player, one fewer `setReveal` call site.

**Total deviations:** 0 auto-fixed, 2 documented shape choices. **Impact on plan:** no locked trigger point, cadence rule, seed derivation or mute-gate routing changed; all 8 non-backstop must_have truths hold by test or grep proof.

## Issues Encountered

- None. All hook sites matched the `05-PATTERNS.md` map (the litElapsed/keyboard/glide blocks were where the pattern map said), and — like plan 01 — the line numbers it cites drifted only by the inserts themselves.

## User Setup Required

None — no external service configuration. (Audio files remain the standing pre-verification requirement from plan 01's `AUDIO-MANIFEST.md` drop; without them this plan's backstops D8/D9 are silent-but-correct.)

## Known Stubs

| Stub | File | Reason | Resolved by |
|------|------|--------|-------------|
| `phone_ring`, `tv_static` keys loaded but never triggered | `src/game/scenes/GateScene.ts` (preload rows) | Explicitly plan 03/04's half of AUD-02 (proximity loops, lamp/phone toggle) | Plans 05-03 / 05-04 |

(Plan 01's "10 SFX keys never triggered" stub is now 7/10 wired — footsteps×2, door_creak, computer_boot, type_blip, creak_1, creak_2 fire from this plan.)

## Threat Surface Notes

Register executed as planned: T-5-06 (every hook is O(1)/frame, single-subtract step rule — no burst loops), T-5-07 (conversion pinned against live tuples by full-tuple identity + literal pin, both green), T-5-08 (one shared hash32; determinism pinned across fresh seedings; negative randomness/clock grep green across `src/game`). No new network endpoints, storage keys, event names or schema at trust boundaries — no threat flags.

## Next Phase Readiness

- Plan 05-03 (proximity loops) reuses this plan's edge discipline: the creak due-check shape is the template for the phone's 6 s gap repeat, and `surfaceAt`/`advanceStep` prove the pure-module + grep-gate split the ramp engine should follow.
- Plan 05-04 (lamp toggle) hangs `lamp_clack` off the same `this.audio.play` gate; the `obj.id`-gated handoff hook is the precedent for verb-specific branching.
- Phase verification still blocked on the user dropping the 12 audio files (D-04 silent house otherwise) — unchanged from plan 01.

---
*Phase: 05-audio*
*Completed: 2026-11-17*

## Self-Check: PASSED

All 6 created files present on disk; all 3 task commits (`12475a7`, `4a0b41c`, `71e4f91`) are ancestors of HEAD on `feat/audio`. Ledger: 3 commits between `094842f..71e4f91`.
