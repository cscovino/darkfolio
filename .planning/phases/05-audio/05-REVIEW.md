---
phase: 05-audio
reviewed: 2026-11-17T12:12:24Z
depth: standard
files_reviewed: 26
files_reviewed_list:
  - src/game/data/interactables.test.ts
  - src/game/data/interactables.ts
  - src/game/data/lights.ts
  - src/game/objects/InteractionUI.ts
  - src/game/objects/Light.ts
  - src/game/objects/MuteIcon.ts
  - src/game/scenes/GateScene.ts
  - src/game/scenes/LivingRoomScene.ts
  - src/game/state/lamps.test.ts
  - src/game/state/lamps.ts
  - src/game/state/mute.test.ts
  - src/game/state/mute.ts
  - src/game/systems/Audio.test.ts
  - src/game/systems/Audio.ts
  - src/game/systems/creaks.test.ts
  - src/game/systems/creaks.ts
  - src/game/systems/dialog.test.ts
  - src/game/systems/dialog.ts
  - src/game/systems/footsteps.test.ts
  - src/game/systems/footsteps.ts
  - src/game/systems/lightFlicker.ts
  - src/game/systems/proximity.test.ts
  - src/game/systems/proximity.ts
  - src/game/systems/surfaces.test.ts
  - src/game/systems/surfaces.ts
  - public/assets/audio/CREDITS.md
findings:
  critical: 0
  warning: 6
  info: 2
  total: 8
  necessity: 2
status: issues_found
---

# Phase 5: Code Review Report

**Reviewed:** 2026-11-17T12:12:24Z
**Depth:** standard
**Files Reviewed:** 26
**Status:** issues_found

## Summary

Reviewed the audio phase's engine (`Audio.ts`), state modules (`mute.ts`, `lamps.ts`), pure systems (`creaks`, `dialog`, `footsteps`, `proximity`, `surfaces`, `lightFlicker`), objects (`InteractionUI`, `Light`, `MuteIcon`), scenes (`GateScene`, `LivingRoomScene`), their tests, and the audio credits doc. No Critical findings: no security holes (storage input is exact-compared, no injection surface), no crash paths found — `addDynamicTexture` correctly returns `null` (verified against the shipped Phaser 4.2.1 `.d.ts`), and the `audioEngine` singleton's premise that `this.sound` is the game-global manager (ambient loops surviving the gate→room transition) holds: Phaser 4.2.1 constructs the SoundManager on `Game` and injects it per scene via `InjectionMap` (`node_modules/phaser/dist/phaser.esm.js:17818, 215831`), so scene transitions cannot orphan loops. The contracted silent fallback for the 12 absent media files is correctly guarded at every call site (`loaded()`).

Six new/confirmed Warnings: one new behavioral inconsistency between the badge gate (Chebyshev square) and the proximity-loop gate (Euclidean circle) that falsifies the parity comment both files assert; one latent state-leak in the SHUTDOWN sweep (`phoneBurstTimer` left dangling); the three carried UI-audit recommendations, all independently re-verified as still present; and one provably-dead defensive branch (necessity).

The phase's own open recommendations were verified against the current source, not trusted: **all three still apply** (see WR-04..WR-06).

## Critical Issues

None found.

## Warnings

### WR-01: Badge gate and proximity-loop gate use different reach norms — parity comment is false in the diagonal band

**File:** `src/game/systems/proximity.ts:42-43`, `src/game/scenes/LivingRoomScene.ts:262,276`
**Category:** bug
**Issue:** `nearestInRange` admits an object when `gap.x <= REACH && gap.y <= REACH` (per-axis / Chebyshev square, corners up to `√(32²+32²) ≈ 45.25` px), while the TV and phone audio gates test `dist <= REACH` on the hypot (Euclidean circle, 32 px). `gapDistance`'s docstring (`proximity.ts:16-19`) and the scene comment (`LivingRoomScene.ts:112-113, 251-254`) claim "the audible promise matches the visible affordance because both read this one arithmetic path" — both do call `gapDistance`, but they threshold it differently. Consequence: standing diagonally ~34–45 px from the TV, the `[E] WATCH` badge shows and E works (dialog SFX play — `play()` ignores distance), yet the static loop never starts; the audible affordance silently contradicts the visible one the tests only verify on-axis (`proximity.test.ts:31-38` checks a vertical 33-px gap only).
**Fix:** make the loop gates use the same norm the badge already uses, or add the missing final gate in `nearestInRange` so both paths agree:
```ts
// proximity.ts — make nearestInRange Euclidean, matching the audio gate:
const dist = gapDistance(obj.rect, playerRect);
if (dist > REACH) continue;
if (dist < bestDist) { best = obj; bestDist = dist; }
```
(the per-axis pre-filter then stays as a cheap reject), and add a diagonal-corner test pinning the chosen shape.

### WR-02: SHUTDOWN sweep nulls `tvLoop` but leaves `phoneBurstTimer` dangling — attract ring can never re-arm after a shutdown/restart

**File:** `src/game/scenes/LivingRoomScene.ts:181-216` (esp. 186-188), `:276-287`
**Category:** bug
**Issue:** The shutdown handler's stated contract (lines 178-180) is that a shutdown "must not leave a stuck mode, a running timer/tween or a disabled body behind". It explicitly reaps the TV loop (`stopLoop` + `this.tvLoop = null`, 186-187) and sweeps all timer events (`this.time.removeAllEvents()`, 188) — but it never clears `this.phoneBurstTimer`. Scene field initializers (`:117`) run only in the constructor, not in `create()`, so after any shutdown→restart on the same scene instance, `this.phoneBurstTimer` still holds a removed `TimerEvent`. The radius-entry check `if (phoneDist <= REACH && !this.phoneBurstTimer)` (`:276`) is then false forever: the phone attract-ring never starts again, with no error. Today no restart path reaches it, but the handler is written for exactly this scenario (its own comment lists mid-glide/mid-dialog shutdowns) and the asymmetry with the `tvLoop` line proves it is an omission, not a decision.
**Fix:** add one line beside the sweep:
```ts
this.time.removeAllEvents();
this.phoneBurstTimer = null;
```

### WR-03: `startLoop`'s `pendingRemove` guard defends a state no production call path can create (necessity: impossible-state guard)

**File:** `src/game/systems/Audio.ts:117-118` (`if (live && !live.pendingRemove) return live;`)
**Category:** necessity
**Issue:** The only way a handle reaches `destroy()` — the only thing that sets `pendingRemove = true` (verified in `node_modules/phaser/dist/phaser.esm.js:221423`, `BaseSound#destroy`; nothing else writes it) — is `stopLoop` (`Audio.ts:128-136`), and `stopLoop` deletes the map entry **before** destroying. Repo call-site evidence: `handle.destroy()` appears exactly once (Audio.ts:135); the scene never destroys handles directly (`grep` over `src/` shows `stopLoop` as the sole release path). So `proximityLoops` can never contain a `pendingRemove`-true entry, and the branch's false side is unreachable in production. The test asserting `pendingRemove` after `stopLoop` (`Audio.test.ts:142`) verifies the fake's fidelity to Phaser, not the guard.
**Fix:** scope decision for a human. Either drop the branch (`const live = proximityLoops.get(key); if (live) return live;` — and the `pendingRemove` field from `LoopHandle`), or keep it and document the future external-destroy path it is reserving for, so the invariant is stated instead of assumed.

### WR-04 (confirmed open recommendation): mute does not pause proximity loops — violates the D-27 state-machine line

**File:** `src/game/systems/Audio.ts:144-152, 162-164, 174-178`; `LoopHandle` `:39-47`
**Category:** bug (contract deviation)
**Issue:** Independently re-verified against the current source and still open. UI-SPEC's mute state machine ("playing loops **pause in place** (never restart, D-27)") is implemented for the ambient bed only: `applyMutedNow`, the un-mute resume, and the landed-fade pause all iterate the `loops` array; `proximityLoops` is never touched, and `LoopHandle` does not even expose `pause`/`resume`/`isPaused` (they exist on `BaseSound` — `.d.ts:130736-130744` — so the cast boundary could carry them). Muted at the TV, the static loop keeps advancing silently behind the zero-gain master; on un-mute it surfaces mid-position from having played through the mute window instead of from where muting happened.
**Fix:** add `pause(): boolean; resume(): boolean; readonly isPaused: boolean;` to `LoopHandle` and iterate `proximityLoops.values()` alongside `loops` in the three sites, or amend the spec line to scope pause-in-place to the ambient bed and record the exemption.

### WR-05 (confirmed open recommendation): `loaderror` handler mislabels every future non-audio load failure as `audio: missing …`

**File:** `src/game/scenes/GateScene.ts:18-20`
**Category:** code quality (debug-signal integrity)
**Issue:** Independently re-verified and still open. The handler is bound to the whole loader with no type check, so the contracted guarantee "exactly one console line per missing audio file" becomes a lie the moment images/tilesets join this `preload()` — a texture failure will print `audio: missing <url>` and send debugging toward the audio manifest.
**Fix:**
```ts
this.load.on('loaderror', (file: Phaser.Loader.File) => {
  if (file.type === 'audio') console.warn(`audio: missing ${file.url}`);
});
```

### WR-06 (confirmed open recommendation): declared UI layer order is inverted — mute icon adopted on top of dialog and badge

**File:** `src/game/objects/InteractionUI.ts:100-102`
**Category:** code quality (spec-vs-implementation drift)
**Issue:** Independently re-verified and still open. UI-SPEC declares the bottom→top order mute icon → dialog box → prompt badge, but `addLayerChild` does `this.layer.add(child)`, which appends — and `MuteIcon` is the only adoptee, built last (`LivingRoomScene.ts:174`). The icon therefore paints above dialog and badge. Pixel impact today is provably zero (disjoint rects), but one of the two artifacts misstates the invariant and a later phase that overlaps them inherits the wrong assumption.
**Fix:** `this.layer.addAt(child, 0)` in `addLayerChild`, or correct the spec sentence to declare the icon topmost.

## Info

### IN-01: `creakDelayMs` can never produce the band's upper bound; the test asserting `≤ CREAK_MAX_MS` is vacuous at the edge

**File:** `src/game/systems/creaks.ts:10-11`, `src/game/systems/creaks.test.ts:22`
**Issue:** `hash32(...) % (CREAK_MAX_MS - CREAK_MIN_MS)` yields 0…24999, so delays span 20000…44999 ms. The docstring and test both say the "20–45 s band", but exactly 45 s is unreachable (and the `toBeLessThanOrEqual(CREAK_MAX_MS)` assertion can never fail at the edge). Cosmetic, but the band description is a contract for "the house settles the same way every load".
**Fix:** `Creak_MIN_MS + (hash32(seed, index) % (CREAK_MAX_MS - CREAK_MIN_MS + 1))`, or state the band as 20–44.999 s.

### IN-02: `AudioManager.isLoopPlaying`/`muted` and `LoopHandle.stop` are production-dead API surface (necessity: generality without instantiation)

**File:** `src/game/systems/Audio.ts:28, 32, 44, 138-140, 195`
**Category:** necessity
**Issue:** Grep across `src/` (excluding tests): `isLoopPlaying` is called only in `Audio.test.ts:127,143` — the scene decides loop liveness from `this.tvLoop != null` (`LivingRoomScene.ts:262-269`) and never queries it; `muted()` (an alias for `isMuted`) has no caller anywhere; `LoopHandle.stop()` is never invoked (`destroy` stops internally, `phaser.esm.js:221421`). Each is one instantiation (the engine) exposing a method its only consumer (unit tests) does not need for behavior. Judgment-based rather than provable — the scene *could* start using them — hence Info.
**Fix:** drop `isLoopPlaying`, `muted`, and `LoopHandle.stop` from the interfaces and the engine (tests can read `handle?.isPlaying` directly), or wire the scene's `tvLoop` check through `isLoopPlaying` to make it the single liveness truth.

---

_Reviewed: 2026-11-17T12:12:24Z_
_Reviewer: the agent (gsd-code-reviewer)_
_Depth: standard_
