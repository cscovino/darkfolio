---
phase: 05-audio
plan: 01
subsystem: audio
tags: [phaser, sound-manager, localstorage, vitest, pixel-art, astro]

requires:
  - phase: 01-core-game-loop
    provides: GateScene boot gate with the once('keydown') handoff, LivingRoomScene update loop and keyboard block
  - phase: 03-interaction
    provides: InteractionUI zoom-1 UI layer + camera-ignore snapshot, window-level key path that M joins
  - phase: 04-lighting
    provides: per-frame update() ownership pattern (litElapsed) and the pure-module + co-located vitest precedent

provides:
  - "audioEngine() module singleton over the game-global SoundManager — the seam Plans 02–04 hang SFX, proximity loops and the lamp clack off"
  - "engine.play(key) mute gate + cache-absence tolerance (every later sound surface inherits it)"
  - "fadeNext() master-bus ramp + MUTE_FADE_MS 200 / AMBIENT_VOL 0.3 / SFX_VOL 0.7"
  - "src/game/state/mute.ts — the repo's only localStorage surface (key darkfolio:muted, value 1/0)"
  - "MuteIcon — the repo's first setInteractive surface, adopted into the zoom-1 UI layer via InteractionUI.addLayerChild"
  - "AUDIO-MANIFEST.md — 12 sound keys as the code↔asset contract, with the user-fillable chosen: column"

affects: [05-02-event-sfx, 05-03-proximity-loops, 05-04-lamp-toggle, 08-polish-deploy]

actuals:
  tokens: 7200
  tasks: 2
  commits: 3
  plan_head_before: 654f0cff0702d4d6923f3005963a2745ff9441eb
  plan_head_after: 784bfe8

tech-stack:
  added: []
  patterns:
    - "type-only Phaser imports in systems modules so the pure helpers load under plain node vitest"
    - "storage injected as a StorageLike parameter at the wiring boundary; the state module never touches a browser global"
    - "per-frame master-bus volume ramp instead of scene tweens (latest-wins re-target falls out of the state-based ramp)"
    - "one toggle path: both controls call the same scene private method, so click and key cannot desync"

key-files:
  created:
    - src/game/state/mute.ts
    - src/game/state/mute.test.ts
    - src/game/systems/Audio.ts
    - src/game/systems/Audio.test.ts
    - src/game/objects/MuteIcon.ts
    - .planning/phases/05-audio/AUDIO-MANIFEST.md
  modified:
    - src/game/scenes/GateScene.ts
    - src/game/scenes/LivingRoomScene.ts
    - src/game/objects/InteractionUI.ts

key-decisions:
  - "Master bus = per-frame SoundManager.volume ramp (no tweens, no per-sound bookkeeping): one write silences ambient, one-shots and every later loop at once"
  - "fadeNext is linear over the bus span, not exponential over the remaining span — the literal reading never reaches 0 inside 200 ms of real 16 ms frames"
  - "While muted, engine.play() returns before touching the manager (structural mute gate for Plans 02–04) instead of playing inaudibly"
  - "Ambient loops are engine-retained and only paused/resumed, never stopped, and are not scene children — so scene.start neither restarts nor kills the bed"
  - "Proof-of-life reuses lamp_clack through engine.play(), fired once when the fade-up lands and disarmed by any re-mute"
  - "The gate reads the stored mute before its first keypress can start the bed (LivingRoomScene's contracted read-back runs a scene-step too late)"

patterns-established:
  - "Audio keys == manifest filenames == preload literals: a mismatch surfaces as one 'audio: missing <url>' console line"
  - "Browser storage API calls live only in src/game/state/*; scenes hand a StorageLike across the boundary"
  - "Zoom-1 UI children are adopted through InteractionUI.addLayerChild(), never added to the layer from outside"

requirements-completed: [AUD-01, AUD-03]

coverage:
  - id: D1
    description: "Mute state module: only the exact string \"1\" reads muted; missing/garbage/throwing storage reads un-muted without throwing; toggle flips + writes exactly \"1\"/\"0\"; the key literal is pinned as an exported constant"
    requirement: AUD-03
    verification:
      - kind: unit
        ref: "src/game/state/mute.test.ts#mutedFromStorage"
        status: pass
      - kind: unit
        ref: "src/game/state/mute.test.ts#toggleMuteState"
        status: pass
      - kind: other
        ref: "grep gate — key literal appears in exactly one non-test src/game file, getItem/setItem confined to mute.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "Master-bus fade math: crosses the bus in one 200 ms window, monotone, clamps exactly on the target, re-targets from wherever the bus sits"
    requirement: AUD-03
    verification:
      - kind: unit
        ref: "src/game/systems/Audio.test.ts#fadeNext"
        status: pass
    human_judgment: false
  - id: D3
    description: "12-key dual-format asset contract with the silent-fallback preload (one 'audio: missing <url>' warn per failed file, boot unaffected)"
    requirement: AUD-01
    verification:
      - kind: other
        ref: "grep gate — exactly 12 load.audio rows, both .ogg' and .mp3' literals, 'audio: missing' handler present"
        status: pass
      - kind: automated_ui
        ref: "dev-server smoke: /darkfolio/ serves the game-root with zero audio files on disk"
        status: pass
    human_judgment: false
  - id: D4
    description: "Ambient bed (house_drone + wind) starts once on the gate's first keypress at 0.3 and survives the scene handoff"
    requirement: AUD-01
    verification:
      - kind: manual_procedural
        ref: "browser backstop — needs the AUDIO-MANIFEST files dropped: audible from the first press, still running behind every dialog/overlay, no doubling after two presses"
        status: unknown
    human_judgment: true
    rationale: "Audibility, loop seam and the ~30 % level against real files are ear judgments; no audio files exist in the repo yet, so nothing can be asserted headlessly."
  - id: D5
    description: "M key and the corner icon silence everything inside ~0.2 s through one code path, live in every scene state including gate and overlay-open"
    requirement: AUD-03
    verification:
      - kind: other
        ref: "grep gate — M registered beside E/Esc, JustDown read above the gliding return, both entries funnel through toggleMuteAndRepaint"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — press M while walking, typing, with the overlay open and mid-glide"
        status: unknown
    human_judgment: true
    rationale: "\"Silence everything instantly\" is a listening judgment across every mode; the shared-path structure is grep-proven but the audible result is not."
  - id: D6
    description: "Un-mute resumes the loops mid-position, fades back, then fires exactly one proof-of-life click"
    requirement: AUD-03
    verification:
      - kind: manual_procedural
        ref: "browser backstop — mute mid-bed, wait 10 s, un-mute: the drone continues where it left off and one clack lands after the fade"
        status: unknown
    human_judgment: true
    rationale: "Position-hold and single-click are audible phenomena; no files, no headless audio."
  - id: D7
    description: "Mute survives reload as darkfolio:muted=\"1\" and a reload comes back to a silent house"
    requirement: AUD-03
    verification:
      - kind: unit
        ref: "src/game/state/mute.test.ts#round-trips through a fresh read of the same storage"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — press M, reload, press any key: silent first frame with the X-slash already painted"
        status: unknown
    human_judgment: true
    rationale: "The state round-trip is unit-proven; 'silent from frame one' is a browser + ear check that also covers the gate read-back fix."
  - id: D8
    description: "MuteIcon: 60×28 plate at (572,8) on the zoom-1 UI layer, two glyph states from the normative pixel maps, pointer cursor, clickable over the open overlay, no icon at the gate"
    requirement: AUD-03
    verification:
      - kind: other
        ref: "grep gate — setInteractive with Rectangle(0,0,60,28), addLayerChild adoption, construction strictly after new InteractionUI"
        status: pass
      - kind: manual_procedural
        ref: "browser backstop — glyph flips on both controls, icon visible and clickable with the overlay open"
        status: unknown
    human_judgment: true
    rationale: "Pixel-art legibility of the two glyph states and the click-through-overlay behavior are visual/interaction judgments the UI-SPEC reserves for the browser."

duration: 25min
completed: 2026-11-17
status: complete
---

# Phase 5: Audio (tracer slice) Summary

**Dual-format ambient bed started by the gate's first keypress and killed by a 200 ms master-bus fade from either the M key or a first-ever `setInteractive` corner icon, with the choice persisted as `darkfolio:muted` and read back before the bed can be heard.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-11-17T09:56:00Z
- **Completed:** 2026-11-17T10:21:00Z
- **Tasks:** 2 (1 tracer + 1 auto)
- **Files modified:** 9 (6 created, 3 modified)

## Accomplishments

- **Asset contract:** `AUDIO-MANIFEST.md` — 12 keys grouped ambient/SFX with duration targets, D-07 character prose, loopable flags, per-file budgets, candidate search URLs restricted to the three approved sites, and an empty `chosen:` column the user fills (also CREDITS.md's source of truth for Plan 04).
- **First asset-loading surface:** `GateScene.preload()` registers 12 dual-format `[ogg, mp3]` rows as static literals plus the `loaderror` → `audio: missing <url>` warn, so a folder with zero files is a playable silent house (D-04).
- **Pure persisted state:** `src/game/state/mute.ts` — exact-match `"1"` parsing that never throws on missing/garbage/private-mode storage, storage injected as `StorageLike`, 14 vitest cases pinning the read, write, flip and round-trip contract.
- **First audio service:** `src/game/systems/Audio.ts` — `audioEngine()` singleton over the game-global SoundManager with idempotent `startAmbient()` (retained, paused/resumed loops — never stopped), `play()` that no-ops while muted or for cache-absent keys, the `fadeNext()` master-bus ramp, and the single proof-of-life clack after un-mute lands.
- **Scene lifecycle wiring:** ambient start inside the existing `once('keydown')` before `scene.start` (D-09 gesture), stored-mute read-back at both boots, `M` registered beside `E`/`Esc` and read above the gliding return so it is live in every mode (D-26), fade ramp driven from the per-frame block that runs in every mode.
- **First interactive surface:** `MuteIcon.ts` — 60×28 plate at (572,8) with amber `M` cap and both normative glyph maps (paper speaker + waves / dim speaker + amber X), adopted into the zoom-1 UI layer through the new `InteractionUI.addLayerChild()`, hit area = full footprint, hover = cursor only, repaint on toggle only.
- Full gate green: `pnpm format` · 148 vitest tests (13 files) · `astro check` 0 errors · `astro build` emits `dist/index.html` · dev server serves `/darkfolio/` with `game-root` while no audio files exist.

## Task Commits

1. **Task 1 (tracer): manifest → preload → ambient on gate gesture → master mute via M → persistence** — `a8fa2f4` (feat)
2. **Task 2: MuteIcon corner control on the zoom-1 UI layer** — `0f208f0` (feat)
3. **Deviation fix: gate-side stored-mute read-back** — `784bfe8` (fix)

**Plan metadata:** committed separately with SUMMARY/STATE/ROADMAP.

## Files Created/Modified

- `.planning/phases/05-audio/AUDIO-MANIFEST.md` - 12-row asset↔code contract (paths, durations, character, loopable, budgets, approved-site candidates, license, empty `chosen:`)
- `src/game/state/mute.ts` - `MUTE_KEY`, `StorageLike`, `isMuted`, `mutedFromStorage`, `applyStoredMute`, `writeMuted`, `toggleMuteState`
- `src/game/state/mute.test.ts` - storage contract: exact `"1"`, garbage/throwing reads, write literals, flip + round-trip
- `src/game/systems/Audio.ts` - `AMBIENT_VOL`/`SFX_VOL`/`MUTE_FADE_MS`, `AMBIENT_KEYS`/`SFX_KEYS`, pure `fadeNext`, `audioEngine()` singleton
- `src/game/systems/Audio.test.ts` - fade math: window, fractions, clamps, monotone landing, latest-wins re-target
- `src/game/objects/MuteIcon.ts` - the corner control: chrome + glyph Graphics, `M` cap, interactive 60×28 hit area, `repaint()`
- `src/game/scenes/GateScene.ts` - `preload()` (12 dual-format rows + loaderror warn), engine construction, stored-mute read-back, `M` key, ambient start on the gate press
- `src/game/scenes/LivingRoomScene.ts` - engine retrieval, boot read-back + `applyMutedNow`, `keyM`, single `toggleMuteAndRepaint()`, per-frame fade, icon construction after InteractionUI
- `src/game/objects/InteractionUI.ts` - new `addLayerChild(container)` (adoption into the zoom-1 layer only)

## Decisions Made

- **Master bus over the SoundManager (`sound.volume`) instead of per-instance control** — the manager volume multiplies with every instance, so one ramp silences ambient, one-shots and all later loops with zero sound bookkeeping; instance levels stay data (0.3 / 0.7, D-12).
- **`fadeNext` is linear across the bus span** (see Deviations 4) — required for "~0.2 s to silence" and for an observable `current === target` landing that the loop-pause and the proof-of-life both hang on.
- **Type-only Phaser imports in `Audio.ts`** — the module loads under plain node vitest with no DOM/WebAudio globals, following the `movement.ts` pure-module precedent.
- **Mute division of labour:** `mute.ts` owns state + storage, `engine.toggleMute()` is the only orchestrator, the scenes own a single `toggleMuteAndRepaint()`, the icon holds zero logic.
- **`engine.play()` gates before the manager** (no play-then-inaudible) — structurally discharges "nothing but the proof-of-life click fires while muted" for Plans 02–04 and keeps the instance pool clean.
- **Icon built after `InteractionUI` and adopted into its layer** rather than pre-constructed, because its first paint must come from the post-read-back `isMuted()`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Stored mute was read back too late to guarantee a silent reload**
- **Found during:** post-fix audit of Task 1
- **Issue:** the plan's only `applyStoredMute()` call sits in `LivingRoomScene.create()`, but the bed starts at the *gate* press — on a reload `isMuted()` was still the `false` default when `startAmbient()` called `applyMutedNow()`, so a stored `"1"` could leak audible frames (truth 3 / SC#5 "before any sound is audible").
- **Fix:** `GateScene.create()` reads the stored value right after constructing the engine, before any keypress can reach `startAmbient()`. `LivingRoomScene`'s contracted read-back stays (idempotent, and it covers a scene restart).
- **Files modified:** `src/game/scenes/GateScene.ts`
- **Verification:** truth-3 path re-read; gate + greps re-run green.
- **Committed in:** `784bfe8`

**2. [Rule 3 - Blocking] `sound.contains(key)` does not exist in Phaser 4.2.1**
- **Found during:** Task 1 (`astro check`)
- **Issue:** the plan's missing-file guard names `BaseSoundManager.contains`, which Phaser 4 removed from the sound managers (no type, no runtime method).
- **Fix:** guard through the audio cache instead — `sound.game.cache.audio.exists(key)` — in both `startAmbient()` and `play()`.
- **Files modified:** `src/game/systems/Audio.ts`
- **Verification:** `astro check` clean; D-04 tolerance still holds (absent key ⇒ no-ops, never throws).
- **Committed in:** `a8fa2f4`

**3. [Rule 3 - Blocking] `setVolume` is not on the `BaseSoundManager` type**
- **Found during:** Task 1 (`astro check`)
- **Issue:** the abstract manager types `volume` but not `setVolume` (only the concrete managers add it).
- **Fix:** assign `sound.volume = v`, which is exactly what each concrete `setVolume` does (`this.volume = value; return this`) and is a real get/set accessor over the master gain node on WebAudio/HTML5, a no-op-safe field on NoAudio.
- **Files modified:** `src/game/systems/Audio.ts`
- **Verification:** `astro check` clean; fade tests green.
- **Committed in:** `a8fa2f4`

**4. [Rule 1 - Bug] Literal "remaining span" fade never reaches silence**
- **Found during:** Task 1, writing the fade test
- **Issue:** `current + (target - current) * (deltaMs / fadeMs)` is exponential — at 16 ms frames over a 200 ms window it sits near 0.37 after 200 ms and never equals 0, breaking SC#3 ("silence in ~0.2 s") and the `current === target` landing that the loop pause and proof-of-life key off.
- **Fix:** linear ramp over the 0–1 bus span with a clamp on the target; still re-targets from the current volume, so latest-wins holds (pinned by the "re-targets" test).
- **Files modified:** `src/game/systems/Audio.ts`, `src/game/systems/Audio.test.ts`
- **Verification:** `Audio.test.ts` — 200 ms window, quarter steps, exact clamps, monotone landing within one frame of the window.
- **Committed in:** `a8fa2f4`

**5. [Rule 3 - Blocking] `container.setCursor('pointer')` is Phaser 3 API**
- **Found during:** Task 2
- **Issue:** Phaser 4.2.1 has no `GameObject.setCursor`; the hover cursor lives on the InteractiveObject and is configured through `setInteractive`.
- **Fix:** one config-object call — `setInteractive({ hitArea: new Phaser.Geom.Rectangle(0, 0, 60, 28), hitAreaCallback: Phaser.Geom.Rectangle.Contains, cursor: 'pointer' })` — which keeps the grep gate's exact footprint literal and the cursor-only hover rule.
- **Files modified:** `src/game/objects/MuteIcon.ts`
- **Verification:** `astro check` clean; Task 2 grep gates pass.
- **Committed in:** `0f208f0`

**6. [Rule 2 - Missing Critical] A rejected storage write must not break the toggle**
- **Found during:** Task 1 (writing `mute.ts`)
- **Issue:** the plan pinned only the throwing-`getItem` case; Safari private mode / quota rejections throw on `setItem` too, which would have propagated out of the M-key handler mid-toggle and left memory and storage disagreeing.
- **Fix:** `writeMuted` swallows the write failure — the in-memory flip still holds for the page, and the next read-back reconciles.
- **Files modified:** `src/game/state/mute.ts`, `src/game/state/mute.test.ts`
- **Verification:** test "keeps flipping in-memory when storage rejects the write".
- **Committed in:** `a8fa2f4`

### Plan-shape simplifications (documented, not bugs)

**7. `audioEngine(sound, storage)` takes required args** — the plan's `sound?, storage?` optionals would have needed a null-guard in every engine method for a state that cannot occur (both call sites pass the live manager and `globalThis.localStorage`); repeat calls still just return the singleton.

**8. `InteractionUI.addLayerChild(child: Container)`** — narrowed from the plan's `Container | GameObject[]` union: exactly one container is ever adopted, and the layer's ignore-snapshot invariant is what the method exists to protect.

**9. Added `src/game/systems/Audio.test.ts`** (not in the frontmatter artifact list) — the tracer action prescribes the `fadeNext` cases ("200 ms total, mid-values, monotone, lands"), so the pure helper is pinned by vitest per AGENTS.md TDD-lite. The engine wrapper itself stays browser-verified, matching the house split (pure logic → vitest, Phaser playback → `pnpm dev`).

**Total deviations:** 6 auto-fixed (3 blocking API corrections, 2 bugs, 1 missing-critical robustness) + 3 documented shape choices.
**Impact on plan:** every deviation is either a Phaser 3→4 API correction, a fade/persistence correctness fix, or a simplification that deletes code. No locked D-xx behavior changed, no scope added; all 9 plan-authored truths and both requirements remain as written.

## Issues Encountered

- Phaser 4.2.1's shipped `.d.ts` and `src/` disagree with the skill docs on two sound-input APIs (`contains`, `setVolume`/`setCursor`) — resolved against the pinned runtime source, not the docs.
- Otherwise none: the plan's hook sites (existing `once('keydown')`, keyboard block, `litElapsed` line, SHUTDOWN sweep, UI-camera snapshot) all matched the code as mapped in `05-PATTERNS.md`, including the line numbers.

## Known Stubs

| Stub | File | Reason | Resolved by |
|------|------|--------|-------------|
| 10 SFX keys preloaded but never triggered | `src/game/scenes/GateScene.ts` (preload rows) | Explicit plan position: "the only later-fillable stubs are the SFX keys this task loads but never triggers". Only `lamp_clack` fires (proof-of-life). | Plans 05-02 / 05-03 / 05-04 |
| `chosen:` column empty on all 12 manifest rows | `.planning/phases/05-audio/AUDIO-MANIFEST.md` | D-02 — the user picks the source; CREDITS.md (Plan 04) compiles from it. | User, before `/gsd-verify-work 05` |
| No audio files on disk (`public/assets/audio/` absent) | `public/assets/audio/` | D-04 silent fallback is the designed dev state; execution was never blocked. Files must exist before phase verification. | User, before `/gsd-verify-work 05` |
| `engine.play(key, extra)` and `AMBIENT_KEYS`/`SFX_KEYS`/`muted()` have no caller yet | `src/game/systems/Audio.ts` | Documented phase API surface (`05-PATTERNS` §Audio.ts map) that Plans 02–04 call first. | Plans 05-02 / 05-03 |

## Threat Surface Notes

Threat register executed as planned: T-5-01 (exact-match storage parse + tests), T-5-03 (budget rows + loaderror tolerance, no retry machinery), T-5-04 (12 static same-origin literals, no runtime-built URLs), T-5-05 (single start site at the gate press, engine-only sound access enforced by the negative grep). No new network endpoint, scene-mode change or storage key appeared beyond the register — no threat flags.

## Next Phase Readiness

- Plan 05-02 (event SFX) can hang footsteps/door/boot/blips/creaks off `engine.play()` — the mute gate and cache tolerance are already inherited, and `play()` accepts an `extra` config for rate/pan.
- Plan 05-03 (proximity loops) needs the engine to retain additional loop instances; `startAmbient`'s retained-`loops` pattern is the template (the plan set names `startLoop`/`stopLoop` additions here).
- Plan 05-04 (lamp toggle) reuses `MuteIcon`'s adoption route (`addLayerChild`) for the badge rows and the `lamp_clack` key already loaded.
- Blocker for phase verification only: the 12 audio files must be dropped per `AUDIO-MANIFEST.md`, otherwise the audible backstops (D4–D8) cannot be judged.

---
*Phase: 05-audio*
*Completed: 2026-11-17*

## Self-Check: PASSED

All 9 artifact files present on disk; all 3 task commits (`a8fa2f4`, `0f208f0`, `784bfe8`) are ancestors of HEAD. No placeholder/TODO markers in the new modules; the four deferred surfaces are listed in Known Stubs with the plan that closes each.
