---
phase: 05-audio
plan: 04
subsystem: audio
tags: [phaser, lamp-toggle, interactables-registry, lighting, credits, vitest, determinism]

requires:
  - phase: 05-audio
    provides: "plan 01 — engine.play() mute gate + cache tolerance (the clack inherits it), the lamp_clack preload key + proof-of-life pairing, the storage-confinement greps"
  - phase: 05-audio
    provides: "plan 03 — the always-run pre-glide block discipline and defById contract-throw shape this plan's branch reuses; AUD-02 stays open pending exactly this clack"
  - phase: 04-lighting
    provides: "LightLayer pools loop + fadeMix/lerpAlpha elapsed-fade vocabulary, the D-12 full-bright rule this plan amends to lit sources only, lighting.test's LIGHTS↔decor pin"
  - phase: 03-interaction
    provides: "startInteraction's mode machine (the branch it now sits behind), the lamp rect {512,320,16,16} stored literal, badge/reach checks that need zero change for new rows"

provides:
  - "three TOGGLE lamp registry rows with interactable id == LIGHTS id == lamps.ts key — AUD-02's last named SFX trigger closes the requirement"
  - "src/game/state/lamps.ts — in-memory-only on/off map, absent-key-reads-on default, resetLamps; the phase-wide storage confinement stays mute-only"
  - "LightLayer elapsed-factor fade — pool tint + veil erase multiply by entry.factor, erase skipped below 0.01, latest-wins re-target from the current factor, LAMP_TOGGLE_MS 250"
  - "bulb darkening as three construction-time 10×10 overlays riding 1 − factor; flicker clock parks at zero, never restarts"
  - "public/assets/audio/CREDITS.md — 12 key sections mechanically compiled from the AUDIO-MANIFEST chosen: column (all rows PENDING until the user's file drop); no in-game credits surface"
  - "phase-wide integration sweep: preload 12 ⇄ CREDITS 12 ⇄ manifest keys, storage confined to mute.ts, determinism negative grep, engine-only sound access, retired lamp dialog deleted"

affects: [07-custom-assets, 08-polish-deploy]

actuals:
  tokens: 5413
  tasks: 3
  commits: 3
  plan_head_before: 7cd735abd5c8e86540bd686fb7577cb10b7a37b5
  plan_head_after: 44207b44a113ecf85c734ee16648ed398393d628

tech-stack:
  added: []
  patterns:
    - "type-predicate narrowing (isDialogRow) where a property &&-guard cannot narrow the object to an intersection parameter type"
    - "elapsed-factor state on the existing per-frame loop instead of a tween system — latest-wins re-target falls out of recomputing from the stored current factor"
    - "construction-time overlay images alpha-driven per frame rather than per-toggle Graphics rebuilds or decor re-draws"
    - "id unification across registries (interactable == LIGHTS == state key) so no mapping table exists to drift"

key-files:
  created:
    - src/game/state/lamps.ts
    - src/game/state/lamps.test.ts
    - public/assets/audio/CREDITS.md
  modified:
    - src/game/data/interactables.ts
    - src/game/data/interactables.test.ts
    - src/game/data/lights.ts
    - src/game/objects/Light.ts
    - src/game/scenes/LivingRoomScene.ts

key-decisions:
  - "Living interactable renamed 'lamp' → 'living-lamp' so the three ids equal their LIGHTS ids; the visit counter keyed 'lamp' dies with the dialog"
  - "Lamp fade = elapsed-factor multiply inside refillVeil's existing pools loop (no tweens); toggleLamp re-targets fadeFrom from the CURRENT factor, so mid-fade re-toggles reverse latest-wins for free"
  - "The plan's literal `near.dialogPool && near.speakerTag` guard does not type-narrow the object — replaced with an isDialogRow type predicate keeping the intersection parameter and its compile-error guarantee intact"
  - "Fade record clears at t >= 1 (window elapsed) rather than the plan's factor >= 0.999 — the 0.999 condition can never fire on a fade-OUT"
  - "Bulb darkening is a 10×10 0x2a2a2a Rectangle per lamp at depth 18 on the world camera, alpha 1 − factor; buildRoom's amber decor hint stays untouched (Phase 7 replaces it)"
  - "Off lamps skip the veil erase below factor 0.01 — no hole, no tint, brightness × 0 parks the flicker; screens/torch keep literal factor 1 (bit-identical paths)"
  - "CREDITS rows carry the manifest's chosen: note verbatim — all twelve are PENDING placeholders plus the recorded CC-BY allowance; nothing invented, no in-game surface (D-05)"

requirements-completed: [AUD-02]

coverage:
  - id: D1
    description: "Three TOGGLE registry rows keyed to LIGHTS ids; living rect pinned to the Phase-3 literal, office/bedroom derived from LIGHTS centres −8 in-test; speakerTag/dialogPool optional and co-present by contract"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/data/interactables.test.ts#lamp toggle rows (membership == LIGHTS lamp ids, rects, no dialog data)"
        status: pass
      - kind: unit
        ref: "src/game/data/interactables.test.ts#keeps speakerTag and dialogPool co-present + #dialog-only set == ['tv']"
        status: pass
    human_judgment: false
  - id: D2
    description: "E-press branches at isDialogRow: lamps never reach startInteraction (no incrementVisit, no mode write, no body disable); the toggle branch is flip → clack → light re-target, three statements, immediately re-taggable"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — `if (isDialogRow(near)) this.startInteraction(near); else this.toggleLampPress(near);` at the prompt branch; toggleLampPress body contains no incrementVisit/mode/velocity statements"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — [E] TOGGLE at all three lamps, press-reverses-press, no dialog box, no visit count"
        status: unknown
    human_judgment: true
    rationale: "The branch's reachability is source-proven; badge visibility and the instant-flip feel are the plan's own backstop line."
  - id: D3
    description: "lamps.ts defaults every id on (absent-key rule), flips purely in memory, resetLamps restores; zero browser-storage surface in the module"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/state/lamps.test.ts (4 cases: all-on default vs LIGHTS ids, flip+read, reset, unknown-id default)"
        status: pass
      - kind: other
        ref: "grep gate — no getItem|setItem|darkfolio: in lamps.ts; phase-wide: storage API lines exist only in mute.ts, key literal count 1"
        status: pass
    human_judgment: false
  - id: D4
    description: "Pool fade + bulb darken: factor steps over LAMP_TOGGLE_MS 250, multiplies tint alpha and erase alpha, erase skipped < 0.01, bulb rides 1 − factor with the setVisible rule; fade record re-targets from the current factor (latest-wins)"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — LAMP_TOGGLE_MS = 250 + LAMP_BULBS in lights.ts; 6 entry.factor touches in Light.ts incl. setVisible(entry.factor < 0.999); destroy() reaps entry.bulb"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — warm pool visibly fades to nothing over ~0.25 s, bulb goes dark, reverse on re-press; off lamp lights no wall pool"
        status: unknown
    human_judgment: true
    rationale: "The ~0.25 s read and the darkened-bulb look are eye judgments the plan designates as backstop; every application point is grep-proven."
  - id: D5
    description: "Phase-4 D-12 amendment scoped to lamps only — screens keep literal factor 1 through the shared loop; torch untouched; lighting/rooms suites pass unmodified"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/lighting.test.ts + src/game/data/rooms.test.ts — 66 cases green with zero edits to either file"
        status: pass
    human_judgment: false
  - id: D6
    description: "Muted flip is fully silent because the clack rides engine.play's pre-manager mute gate; the visual still lands (audio never gates the mechanic)"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "05-01's play()-gates-before-manager case (inherited unchanged) + grep — the scene emits exactly one engine call in the toggle branch"
        status: pass
    human_judgment: false
  - id: D7
    description: "Retired dialog deleted, not commented: [LAMP] tag and the three-line pool (incl. the 'hum' line) are absent from the registry"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — no '\\[LAMP\\]' and no 'hum' in interactables.ts; exactly 3 verb: 'TOGGLE' lines and no 4th"
        status: pass
    human_judgment: false
  - id: D8
    description: "CREDITS.md compiles 1:1 from the manifest: exactly 12 '^## ' key sections, none invented; key-name triangle manifest ⇄ GateScene preload ⇄ CREDITS matches 12⇄12⇄12; no in-game credits surface"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — section count pinned via sed 12p-present/13p-absent; KEYS-12-CONSISTENT loop green; zero credits strings added under src/"
        status: pass
    human_judgment: false
  - id: D9
    description: "Phase-wide integration: full suite 185 green, dev smoke serves game-root on the silent fallback, determinism + engine-only + preload-12 guards all pass across the four-plan stack"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: ".verify/05-04-registry.log + .verify/05-04-light.log — 17 files/185 tests; dev-smoke RC=0"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — audible SFX judgments remain with /gsd-verify-work after the user drops the files (D-04)"
        status: unknown
    human_judgment: true
    rationale: "Every ear/eye judgment in the phase needs the real audio files; the structural sweep proves the stack composes without them."

duration: 20min
completed: 2026-11-17
status: complete
---

# Phase 5: Audio (lamp toggle + credits) Summary: lamp toggles, clack, pool fade, bulb dark, CREDITS compile

**All three floor lamps became mechanical E-toggles — one `lamp_clack` file both directions, a 250 ms elapsed-factor fade of the pool's erase+tint, a darkening bulb overlay, in-memory-only state — with the retired Phase-3 dialog deleted from the registry, the optional-field type ripple closed in the same plan that added the rows, and CREDITS.md compiled 1:1 from the manifest to close AUD-02.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-11-17T11:15:20Z
- **Completed:** 2026-11-17T11:38:00Z
- **Tasks:** 3 (task 1 tdd="true", RED confirmed before GREEN)
- **Files modified:** 8 (3 created, 5 modified)

## Accomplishments

- **Registry (D-13/D-14):** `interactables.ts` — `speakerTag`/`dialogPool` became optional with a co-presence contract; the living lamp renamed `lamp` → `living-lamp` (its Phase-3 rect `{512,320,16,16}` stays untouched), its `[LAMP]` tag + three-line dialog pool DELETED, and `office-lamp` {368,16,16,16} / `bedroom-lamp` {120,264,16,16} appended with centre→top-left derivation comments. Interactable ids now equal LIGHTS ids for lamps — no mapping table exists to drift.
- **State (D-16):** `src/game/state/lamps.ts` — `isLampOn` (absent ⇒ on, so the all-on default costs no init loop), `toggleLamp` (flip + return), `resetLamps`; pure in-memory module, storage greps clean; 4 vitest cases including the documented unknown-id default.
- **Branch (T-5-12):** `LivingRoomScene` — the prompt branch splits on the `isDialogRow` type predicate; `startInteraction` takes the `DialogDef` intersection so `variantFor`/`showDialog` stay total and an un-narrowed call site is a compile error; `toggleLampPress` is three statements — flip, `lamp_clack` through the engine gate, `lighting.toggleLamp`. No visit count, no mode, no movement lock, immediate re-toggle.
- **Light response (D-15):** `lights.ts` gains `LAMP_TOGGLE_MS = 250` + `LAMP_BULBS` (three world rects derived from the rooms.ts amber 8×8 bulb tuples, riding lighting.test's existing LIGHTS↔decor pin). `LightLayer` pools entries carry `{factor, fadeFrom, fadeTo, fadeStart, bulb}`; the existing refillVeil loop multiplies tint alpha and erase alpha by `factor`, skips the erase below 0.01, and drives a construction-time 10×10 `0x2a2a2a` bulb overlay at `1 − factor`. Toggling re-targets from the current factor (latest-wins); the flicker clock parks at `brightness × 0` and resumes mid-fade. Screens and the torch are behaviour-identical (factor literal 1). `destroy()` reaps the overlays.
- **Credits (D-05):** `public/assets/audio/CREDITS.md` — 12 `## key` sections compiled from the manifest, files/source/license/author per row, all twelve PENDING placeholders verbatim from the plan's rule plus the recorded CC-BY allowance; zero invented attribution; no in-game surface.
- **Phase sweep:** preload rows 12 ⇄ CREDITS 12 ⇄ manifest KEYS-12-CONSISTENT; storage confined to `mute.ts` (key literal appears once); no `Math.random`/`Date.now` in `src/game`; no direct `sound.play/add` outside the engine; 3 TOGGLE rows, retired dialog copy absent; 17 files / 185 tests green; `astro check` 0 errors; build emits `dist/index.html`; dev smoke serves `/darkfolio/` `game-root` on the silent fallback.
- AUD-02 marked complete — all six named SFX now fire on their locked triggers (footsteps×2, door, boot, phone, TV static, lamp clack).

## Task Commits

1. **Task 1 (tdd): lamp toggle registry + state + scene branch** — `940bb1a` (feat)
2. **Task 2: pool fade, bulb darken, flicker parked at zero** — `d613e31` (feat)
3. **Task 3: CREDITS.md compile + phase-wide sweep** — `44207b4` (docs)

**Plan metadata:** committed separately with SUMMARY/STATE/ROADMAP/REQUIREMENTS.

RED evidence (Task 1, before GREEN): `lamps.test.ts` failed at `Failed to load url ./lamps`; `interactables.test.ts` failed 3 targeted assertions (`'living-lamp' row missing`, dialog-only set `['lamp','tv']` ≠ `['tv']`, TOGGLE membership) with the route-map case green.

## Files Created/Modified

- `src/game/state/lamps.ts` - in-memory on/off map: `isLampOn`/`toggleLamp`/`resetLamps`
- `src/game/state/lamps.test.ts` - all-on default, flip + read, reset, unknown-id default
- `src/game/data/interactables.ts` - optional dialog fields; living lamp renamed + dialog deleted; two new TOGGLE rows
- `src/game/data/interactables.test.ts` - dialog-only filter moved to dialog-bearing objects (exactly ['tv']); co-presence invariant; TOGGLE membership ↔ LIGHTS; rect pins (literal + centre−8 derivation)
- `src/game/data/lights.ts` - `LAMP_TOGGLE_MS = 250`, `LAMP_BULBS: Record<string, Rect>` with decor-derivation comments
- `src/game/objects/Light.ts` - pool-entry fade state + bulb overlays; `toggleLamp(id)` re-target; factor applied at tint/erase/bulb; `lastElapsed`; destroy reaps overlays
- `src/game/scenes/LivingRoomScene.ts` - `DialogDef` + `isDialogRow`; prompt-press branch; narrowed `startInteraction`; `toggleLampPress`
- `public/assets/audio/CREDITS.md` - 12-key attribution skeleton compiled from the manifest `chosen:` column (all PENDING)

## Decisions Made

- **Predicate over literal guard** — the plan's `near.dialogPool && near.speakerTag` narrows property reads but never the object type, so `astro check` rejected passing `near` to the intersection parameter; the predicate keeps the plan's guarantees (total call sites, compile-error on drift) with one small module-level function.
- **`t >= 1` fade-record clear** — the plan's "factor ≥ 0.999" can only fire on fade-OUT completion… it can never fire at all during a fade toward 0; window-elapsed completion clears in both directions and pins factor exactly.
- **`toggleLamp(obj.id)` without the plan's `const on =` binding** — the boolean's consumer is `isLampOn` inside `LightLayer.toggleLamp`; a bound-but-unused value fails `noUnusedVariables`.
- **Erase skip at 0.01, not a hard 0 check** — sub-1% stamping would punch a visible micro-hole with no perceptible light; the threshold matches the bulb's 0.999 visibility rule as its mirror.
- **Bulb overlay reuses LAMP_BULBS centre, not the interactable rect** — the overlay must cover the drawn decor hint (centre 520,324), not the stored hit-area literal (centre 520,328) — the 4 px design difference the plan's key_links call out.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's literal narrowing does not compile**
- **Found during:** Task 1 (`astro check`)
- **Issue:** key_links prescribe `if (near.dialogPool && near.speakerTag) this.startInteraction(near)` with the intersection parameter staying total — but TypeScript narrows property READS through a `&&` guard, never the object's own type; passing `near: InteractableDef` to `InteractableDef & {speakerTag; dialogPool}` is `TS2345` even inside the branch.
- **Fix:** `type DialogDef = InteractableDef & { speakerTag: string; dialogPool: string[] }` + `function isDialogRow(obj): obj is DialogDef` guarding the same two fields; the branch and the intersection parameter keep every property the plan and T-5-12 wanted.
- **Files modified:** `src/game/scenes/LivingRoomScene.ts`
- **Verification:** `astro check` 0 errors; the adapted branch grep `if (isDialogRow(near)) this.startInteraction(near);` replaces the plan's literal pin (the literal text is now a compiler error, so it cannot be satisfied as written).
- **Committed in:** `940bb1a`

**2. [Rule 3 - Blocking] `const on =` would be an unused variable**
- **Found during:** Task 1 (biome pre-commit)
- **Issue:** the plan's three-statement body binds `const on = toggleLamp(obj.id)` but nothing consumes it (`LightLayer.toggleLamp` re-reads via `isLampOn`); `noUnusedVariables` rejects the binding.
- **Fix:** bare `toggleLamp(obj.id);` — same flip, same order, one fewer symbol.
- **Files modified:** `src/game/scenes/LivingRoomScene.ts`
- **Committed in:** `940bb1a`

**3. [Rule 1 - Bug] Fade record never cleared on fade-OUT**
- **Found during:** Task 2 (implementing the plan's "clear at factor ≥ 0.999")
- **Issue:** toward 0 the factor never reaches 0.999, so the rule leaves off lamps recomputing an expired fade every frame forever.
- **Fix:** clear at `t >= 1` (the clamped window has elapsed) and pin `entry.factor = entry.fadeTo` at landing; identical behaviour mid-fade, both directions terminate.
- **Files modified:** `src/game/objects/Light.ts`
- **Verification:** lighting/rooms 66 cases green; greps show all three application points.
- **Committed in:** `d613e31`

### Plan-sanctioned mechanics (documented, not bugs)

**4. Temporary no-op `LightLayer.toggleLamp` in Task 1** — the plan's parenthetical explicitly prescribes the stub so Task 1 is astro-check-green with the call site in place; Task 2 filled it in the same method slot. No stub survives this plan.

**5. No dedicated bulb-consistency test** — `lighting.test.ts` already pins every LIGHTS position to its 0xffa500 decor tuple, and `LAMP_BULBS` are those centres minus half the 8×8 (comment-documented); a second pin would re-assert the same edge. The pattern map's hint was already satisfied by Phase 4's shipped test.

**Total deviations:** 3 auto-fixed (1 plan-prescribed non-compiling narrowing, 1 lint-blocked binding, 1 fade-clear bug) + 2 documented mechanics. **Impact on plan:** no locked D-xx behavior changed; every must_have truth ships as written and the two type-greps were mechanically adapted, never dropped.

## Issues Encountered

- None beyond the deviations above; the pattern map's hook sites (branch line, pools loop, beginFade template, destroy list) matched the shipped code exactly.

## User Setup Required

- Standing phase requirement, unchanged: the user drops the 12 chosen audio pairs at the `AUDIO-MANIFEST.md` paths and fills its `chosen:` column; CREDITS.md is then REGENERATED from the manifest (do not hand-edit). `/gsd-verify-work 05` must run after that drop (D-04).

## Known Stubs

None introduced. The windows-ledger entries this plan closed: Phase-3 "TOGGLE verb placeholder — no lamp toggling built" (id 4) and Phase-5 "lamp_clack toggle trigger not wired" (id 11) — both marked fixed. The remaining phase-level pending surface is the user's file drop (tracked in the manifest, not a code stub).

## Threat Surface Notes

Register executed as planned: T-5-12 (intersection parameter + predicate narrowing, suite-pinned co-presence, branch grep — mechanism adapted per deviation 1, guarantee intact); T-5-13 (fade is a multiply inside the existing loop, overlays created once, destroy() reaps them — no per-toggle allocation); T-5-14 (CREDITS transcribed 1:1, 12⇄12⇄12 gate green); T-5-15 (id unification, stale-`'lamp'` grep clean, `incrementVisit('lamp')` unreachable by construction). No new network endpoint, storage key, or trust boundary appeared — no threat flags.

## Next Phase Readiness

- Phase 5 is code-complete end to end (18/18 plans' worth of its four plans shipped); verification awaits the user's file drop for the audible/visual backstops.
- Phase 7 replaces the amber bulb decor hints — the `LAMP_BULBS` overlay recipe plus its derivation comment is the swap surface; the factor plumbing does not change.
- `requirements-completed: [AUD-02]` checked; 05-02/03's deliberate AUD-02 holdover is discharged.

---
*Phase: 05-audio*
*Completed: 2026-11-17*

## Self-Check: PASSED

All 8 plan artifact files plus this SUMMARY present on disk; all 3 task commits (`940bb1a`, `d613e31`, `44207b4`) are ancestors of HEAD on `feat/audio`. Ledger: 3 commits between `7cd735a..44207b4` — matches `actuals.commits`. No stubs survive the plan (the Task-1 LightLayer no-op was filled in place by Task 2); the two windows-ledger lamp entries were marked fixed.
