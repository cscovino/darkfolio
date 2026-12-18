---
phase: 05-audio
plan: 03
subsystem: audio
tags: [phaser, proximity, loops, timer, vitest, determinism]

requires:
  - phase: 05-audio
    provides: "plan 01 — audioEngine() singleton over the game-global SoundManager: the play() mute gate + cache tolerance every sound surface inherits, SFX_VOL 0.7, the tv_static/phone_ring preload keys"
  - phase: 05-audio
    provides: "plan 02 — the always-run pre-glide block in LivingRoomScene.update() the proximity block joins, and the edge/cadence discipline the burst timer copies"
  - phase: 03-interaction
    provides: "nearestInRange + axisGaps (the badge's reach math, factored here), the cueTimer add/remove + SHUTDOWN time.removeAllEvents() sweep the burst timer inherits teardown from, startInteraction's mode machine"
  - phase: 01-core-game-loop
    provides: "the 32×32 player body rect convention at the badge check site"

provides:
  - "proximity.ts shared ramp engine — REACH, FULL_DIST, gapDistance(objRect, playerRect), proximityVolumeAt(dist, fullDist): the badge and the audio now read ONE distance path (D-21/D-22)"
  - "Audio.ts retained-loop API — engine.startLoop(key, volume) / stopLoop(handle) / isLoopPlaying(handle) with LoopHandle: mute-safe, cache-absent-tolerant, idempotent per live key; plan 04's lamp fade and any later loop surface reuse it"
  - "LivingRoomScene proximity-audio block — TV static ramped per frame inside the badge reach, phone attract-ring burst (entry + fixed 6 s TimerEvent), phone ring at interaction start"

affects: [05-04-lamp-toggle, 08-polish-deploy]

actuals:
  tokens: 3454
  tasks: 2
  commits: 2
  plan_head_before: 04c2095fcab137667a5295eacf3f06881d97d766
  plan_head_after: 4b0f913d74f09f3077648c42101bfc854260b893

tech-stack:
  added: []
  patterns:
    - "structural handle type + one engine-scoped cast bridges the shipped .d.ts gap (concrete sounds carry setVolume/volume, BaseSound does not) so scene consumers stay cast-free"
    - "engine-side Map<key, LoopHandle> with the pendingRemove liveness check: repeat start returns the live instance, radius exit stop-and-drops via destroy() (the manager's update() reaps pendingRemove)"
    - "registry rows located by id through a module helper that throws loudly on a missing row — the surfaces.ts contract pattern reused for tv/phone"
    - "radius-entry timers follow the cueTimer create-once/destroy-on-exit discipline; the existing SHUTDOWN removeAllEvents() sweep stays the single backstop"

key-files:
  created: []
  modified:
    - src/game/systems/proximity.ts
    - src/game/systems/proximity.test.ts
    - src/game/systems/Audio.ts
    - src/game/systems/Audio.test.ts
    - src/game/scenes/LivingRoomScene.ts

key-decisions:
  - "Linear clamped ramp 1 → 0 between FULL_DIST=16 and REACH=32, exported as the one ramp engine (the plan's discretion call; no easing machinery)"
  - "TV loop stops OUTSIDE radius instead of parking at volume 0 — destroy drops the instance (skill remove/destroy semantics), re-approach is a fresh listen, static has no mid-position promise"
  - "Phone burst period is fixed (6 s), not seeded — constant-interval TimerEvent is already deterministic; the seeded path stays reserved for the random-banded creaks"
  - "First ring burst fires on radius-entry (waiting a gap after arrival reads as a bug); the timer owns every later burst"
  - "startLoop returns null while muted and the scene's per-frame check retries — one null-compare buys 'nothing audible while muted' without resume bookkeeping (ambient keeps its pause/resume semantics)"
  - "Instance volume multiplies under the master bus, so the fade-to-mute always wins over the distance ramp (D-27 boundary)"

requirements-completed: []  # AUD-02 stays open: plan 05-04's lamp-toggle trigger is its last named SFX

coverage:
  - id: D1
    description: "Shared ramp engine arithmetic: gapDistance is 0 for touching rects, the clear gap for a 32 px right offset, the hypot at a corner, and equals the badge's exact-32 gate fixture; proximityVolumeAt pins 1/1/0.5/0/0 at 0/16/24/32/40; REACH=32 and FULL_DIST=16 exported"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/proximity.test.ts#gapDistance + #proximity ramp constants + #proximityVolumeAt"
        status: pass
      - kind: unit
        ref: "src/game/systems/proximity.test.ts#nearestInRange (pre-existing suite unmodified, behaviour-preserving refactor)"
        status: pass
      - kind: other
        ref: "grep gate — gapDistance/proximityVolumeAt exported from proximity.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "Retained-loop lifecycle: startLoop plays one looping instance and returns the SAME live handle on repeat calls (no doubling, no restart); null for cache-absent keys; null while muted and freshly startable after un-mute; stopLoop drops (pendingRemove) so the next start is a fresh listen and tolerates a null handle"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/Audio.test.ts#proximity loop lifecycle (5 cases over an injected fake SoundManager)"
        status: pass
    human_judgment: false
  - id: D3
    description: "TV block starts the loop exactly on radius-entry (instance-absence guard), sets volume from the ramp every frame, stops exactly on exit, and sits above the gliding return so it runs in every mode; a single tv_static line keeps restart-churn structurally impossible"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — exactly one 'tv_static' line in LivingRoomScene.ts; zero direct sound.play/sound.add in scenes+objects; block placed pre-glide-return"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — static fades in smoothly as the player nears the TV corner and out on backing off, never a restart click; audible before the badge reads"
        status: unknown
    human_judgment: true
    rationale: "\"Smooth, click-free, audible-before-the-badge\" against real files is an ear judgment; the structural preconditions are grep/unit-proven."
  - id: D4
    description: "Phone attract-rings: immediate first burst on entry, then a fixed 6 s looping TimerEvent; created exactly once per entry, removed on exit with the single-exit discipline; the existing SHUTDOWN time.removeAllEvents() sweep reaps it (unchanged)"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — phoneBurstTimer + PHONE_BURST_GAP_MS = 6000 present; exactly two play('phone_ring') lines (burst path + interaction start); time.removeAllEvents still in the sweep"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — loiter by the nightstand: ring on arrival, repeats ~6 s, stops within the gap on walking away"
        status: unknown
    human_judgment: true
    rationale: "Cadence perception (burst length from the file, ~6 s spacing) needs the dropped AUDIO-MANIFEST files."
  - id: D5
    description: "phone_ring also fires at interaction start: pressing E at the phone rings through the engine gate as the dialog begins (D-22's second hook)"
    requirement: AUD-02
    verification:
      - kind: other
        ref: "grep gate — obj.id === 'phone' ring line atop startInteraction, before the mode flip"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — E at the phone rings immediately with the dialog"
        status: unknown
    human_judgment: true
    rationale: "The sync with the dialog slide is an audible judgment."
  - id: D6
    description: "Proximity surfaces are acoustically transparent to interaction mode: overlay-open, typing, paused and glide states neither duck nor pause them (the block runs above every mode gate); nothing starts audibly while muted and a running loop is silenced by the master fade like everything else"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/Audio.test.ts#starts nothing audible while muted and re-arms after un-mute"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — plan 01's master-bus mechanism + this block's placement; no volume/duck code exists to couple to modes"
        status: unknown
    human_judgment: true
    rationale: "'None of it ducks when an overlay opens' is a listening check; the mute half is unit-pinned and the no-ducking structure is the block's placement."
  - id: D7
    description: "Leak hygiene (T-5-09): double-start idempotence unit-pinned; radius-exit stop nulls the handle; the burst timer follows the cueTimer discipline with the SHUTDOWN sweep; the tvLoop is additionally dropped in the SHUTDOWN handler since the engine outlives the scene"
    requirement: AUD-02
    verification:
      - kind: unit
        ref: "src/game/systems/Audio.test.ts#starts one retained instance and returns it without replaying + #stopLoop drops the instance"
        status: pass
      - kind: other
        ref: "grep gate — phone_ring call-site cap; SHUTDOWN sweep contains the tvLoop drop"
        status: pass
    human_judgment: false

duration: 18min
completed: 2026-11-17
status: complete
---

# Phase 5: Audio (proximity loops) Summary

**Distance-ramped `tv_static` and the 6 s phone attract-ring now share the badge's own `gapDistance` gate and one engine-retained loop API — `startLoop`/`stopLoop` with mute-safe, idempotent, drop-on-exit lifecycle that plan 04's lamp fade inherits.**

## Performance

- **Duration:** ~18 min
- **Started:** 2026-11-17T10:50:01Z
- **Completed:** 2026-11-17T11:08:00Z
- **Tasks:** 2 (task 1 tdd="true", RED confirmed before GREEN)
- **Files modified:** 5 (0 created, 5 modified)

## Accomplishments

- **One ramp/radius engine:** `proximity.ts` exports `REACH`, `FULL_DIST = 16`, `gapDistance(objRect, playerRect)` (factored out of `nearestInRange`'s axisGaps/hypot body — the badge suite passed unmodified) and `proximityVolumeAt(dist, fullDist)` (linear, provably clamped). The audible promise and the visible affordance read the SAME rects through the SAME arithmetic (T-5-11).
- **One retained-loop API:** `Audio.ts` gains `startLoop(key, volume)` / `stopLoop(handle)` / `isLoopPlaying(handle)` over an engine-side map — muted → null (re-armed by the next unmuted frame), cache-absent → null, double-start returns the live instance, and stop DESTROYS the instance so the manager's `pendingRemove` sweep drops it. The ambient bed keeps its untouched pause/resume path.
- **TV static (D-21):** per-frame block in the always-run pre-glide section — start on entry, ramp `proximityVolumeAt(d, FULL_DIST) * SFX_VOL` every frame, stop on exit; exactly one `tv_static` line exists in the scene.
- **Phone (D-22):** attract-rings with an immediate burst on entry then a fixed-period 6 s looping `TimerEvent`; create-once/destroy-on-exit per the cueTimer precedent, reaped by the untouched SHUTDOWN `removeAllEvents()` sweep. `phone_ring` also fires atop `startInteraction` so the ANSWER press rings with the dialog. Exactly two `play('phone_ring')` lines, both behind the engine's mute gate.
- **Full gate green:** `pnpm format` · 178 vitest tests (16 files, +11) · `astro check` 0 errors · `astro build` emits `dist/index.html` · determinism negative grep (`Math.random|Date.now`) and the engine-only sound-access grep clean across `src/game`.

## Task Commits

1. **Task 1 (tdd): shared ramp engine + TV static proximity loop** — `9dc2aae` (feat)
2. **Task 2: phone attract-rings + interaction-start ring** — `4b0f913` (feat)

**Plan metadata:** committed separately with SUMMARY/STATE/ROADMAP.

RED evidence (Task 1, before GREEN): `proximity.test.ts` failed with `gapDistance is not a function` / `proximityVolumeAt is not a function` / `REACH` undefined (11 failed), `Audio.test.ts` failed `fake.engine.startLoop is not a function`; the 13 pre-existing cases stayed green.

## Files Created/Modified

- `src/game/systems/proximity.ts` - `REACH`/`FULL_DIST` exports, `gapDistance`, `proximityVolumeAt`; `nearestInRange` delegates its distance to `gapDistance`
- `src/game/systems/proximity.test.ts` - +6 cases: touching/32 px/corner distances, the badge-fixture equality, constant pins, the five ramp values
- `src/game/systems/Audio.ts` - `LoopHandle` type + engine `startLoop`/`stopLoop`/`isLoopPlaying` over a retained-instance map
- `src/game/systems/Audio.test.ts` - 5 loop-lifecycle cases over an injected fake SoundManager (framework-free)
- `src/game/scenes/LivingRoomScene.ts` - `defById` contract lookup, `tvDef`/`tvLoop`/`phoneDef`/`phoneBurstTimer` fields, `PHONE_BURST_GAP_MS`, the proximity block (TV ramp + phone burst) above the gliding return, the interaction-start ring, the SHUTDOWN tvLoop drop

## Decisions Made

- **Linear clamp for the ramp** (plan discretion): `1 → 0` between 16 and 32 px, branches already bound the result to [0, 1] so no extra clamp wrapper.
- **Drop, don't park:** `stopLoop` calls `destroy()` (stop + mark-for-manager-removal) rather than leaving silent instances in the manager's array — the skill's remove/destroy semantics and T-5-09's instance-pool face.
- **`LoopHandle` structural type with ONE engine-scoped cast:** the shipped 4.2.1 `.d.ts` types `setVolume`/`volume` on the concrete sound classes only (same gap class as plan 01's `contains`/manager `setVolume` findings); the destroy flag is `pendingRemove`, not the plan's prose `isDestroyed`. Scenes stay cast-free.
- **Def lookups are data, not geometry:** `tvDef`/`phoneDef` resolved once via `defById()` with a loud contract throw (surfaces.ts pattern) — the registry remains the single geometry source, no new rects, no per-frame `find`.
- **Fixed burst period, entry-time first ring, per-frame null-retry under mute** — all three straight from the plan's documented discretion.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] `stopLoop` drops instead of only stopping**
- **Found during:** Task 1 (Audio.ts design, reading pinned Phaser source)
- **Issue:** the plan's `handle.stop()` leaves the stopped instance in the manager's `sounds` array forever (only `destroy()` sets the `pendingRemove` flag the manager sweeps) — every radius re-entry would add one, the exact accumulation class T-5-09 guards.
- **Fix:** `stopLoop` calls `handle.destroy()` (BaseSound.destroy stops first, and is a no-op when already destroyed). The plan's own read_first note ("stop+drop beats parking a silent instance") names this outcome.
- **Files modified:** `src/game/systems/Audio.ts`
- **Verification:** Audio.test.ts drop/re-fresh-listen case; manager sweep confirmed in `BaseSoundManager.js:681-683`.
- **Committed in:** `9dc2aae`

**2. [Rule 2 - Missing Critical] The retained tvLoop needs SHUTDOWN teardown too**
- **Found during:** Task 1 (scene wiring)
- **Issue:** the engine (and its loop map) outlives the scene by design; a scene restart while the player stands in the TV radius would leave static playing with no scene handle to stop it. The plan's "zero changes to the SHUTDOWN sweep" scoped to the burst TIMER (already reaped by `removeAllEvents`); the loop instance is reaped by nothing.
- **Fix:** two lines in the existing sweep — `this.audio.stopLoop(this.tvLoop); this.tvLoop = null;` — mirroring the cueTimer teardown posture already there.
- **Files modified:** `src/game/scenes/LivingRoomScene.ts`
- **Verification:** sweep read-back; full gate green.
- **Committed in:** `9dc2aae`

**3. [Rule 3 - Blocking] `!` non-null assertions are rejected by the pre-commit lint**
- **Found during:** Task 1 (first commit attempt; husky → biome `noNonNullAssertion`)
- **Issue:** `INTERACTABLES.find(...)!` for `tvDef` failed the hook.
- **Fix:** `defById(id)` module helper with the surfaces.ts-style loud contract throw; typed, assertion-free, and fails visibly if a row is ever renamed.
- **Files modified:** `src/game/scenes/LivingRoomScene.ts`
- **Committed in:** `9dc2aae`

### Plan-shape corrections (documented, not bugs)

**4. `LoopHandle` + one `as unknown as` cast in `startLoop`** — the plan named a `WebAudioSound` handle, but `sound.add()` types as `BaseSound`, which lacks `setVolume`/`volume` in the shipped d.ts (all three concrete classes have them — verified in types and source). The engine absorbs the gap so the scene's `this.tvLoop?.setVolume(...)` reads exactly as planned. Same class as plan 01's deviations 2/3.

**5. `Audio.test.ts` extended** (not in the frontmatter artifact list) — the task's behavior note demands the fake-manager unit cases; precedent: plan 01's deviation 9.

**6. Burst path shares one `ring` closure** — entry burst calls it, the TimerEvent callback is it; this keeps the plan's grep gate honest (exactly two `play('phone_ring')` lines = burst path + interaction start) while still ringing immediately on arrival.

**7. `isLoopPlaying` uses `handle?.isPlaying ?? false`** — biome's `useOptionalChain` fired on the literal `!== null &&` reading.

**Total deviations:** 3 auto-fixed (2 missing-critical lifecycle closes, 1 lint-blocked pattern) + 4 documented shape choices. **Impact on plan:** no locked D-21/D-22 behavior changed; every must_have truth ships as written; the additions only close lifecycle holes the threat register itself names.

## Issues Encountered

- The third instance of the pinned Phaser docs-vs-types gap (`setVolume` on sound instances this time) — resolved against shipped `.d.ts` + `src/sound/` as in plan 01.
- No other friction: the pattern map's hook sites (cueTimer, sweep, startInteraction, badge body rect) matched the code exactly.

## Known Stubs

| Stub | File | Reason | Resolved by |
|------|------|--------|-------------|
| `lamp_clack` fires only as the proof-of-life click, not as the toggle SFX | `src/game/scenes/LivingRoomScene.ts` (via `src/game/systems/Audio.ts` key list) | AUD-02's last named trigger is the lamp-toggle hook, explicitly plan 04's scope | Plan 05-04 |

(The plan 02 stub "phone_ring, tv_static loaded but never triggered" is CLOSED by this plan.)

## Threat Surface Notes

Register executed as planned: T-5-09 (idempotence unit-test + drop-on-exit + timer sweep + the two new lifecycle closes in deviations 1–2), T-5-10 (proximity audio runs only inside the post-gesture scene; cache-absent → null, never throws), T-5-11 (badge and audio share REACH/gapDistance off the same registry rows; gapDistance pinned against the badge fixture). No new network endpoint, storage key or trust boundary appeared — no threat flags.

## Next Phase Readiness

- Plan 05-04 (lamp toggle) reuses `engine.startLoop/stopLoop` + `proximityVolumeAt` unchanged if the fade wants audio tail; `lamp_clack` through `engine.play` closes AUD-02, after which the requirement can be checked off.
- Phase verification remains blocked on the user dropping the 12 `AUDIO-MANIFEST.md` files — the TV ramp, ring cadence and mute transparency backstops (D3–D6) are silent-but-correct without them.

---
*Phase: 05-audio*
*Completed: 2026-11-17*

## Self-Check: PASSED

All 5 modified artifacts plus this SUMMARY present on disk; both task commits (`9dc2aae`, `4b0f913`) are ancestors of HEAD on `feat/audio`. Ledger: 2 commits between `04c2095..4b0f913` — matches `actuals.commits`. No stub/TODO markers introduced; the one open stub (lamp_clack toggle trigger) is listed above and in WINDOWS.md.
