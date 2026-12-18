# Phase 5: Audio - Pattern Map

**Mapped:** 2026-11-13
**Files analyzed:** 17 created/modified (code) + 2 doc artifacts + audio media
**Analogs found:** 13 / 17 code files (4 have no in-repo analog — first-of-kind, Phaser skill docs fill in)

Zero audio code and zero asset loading exist in the repo today (`grep setInteractive|console.warn|localStorage` → no matches). Several phase-5 files are the **first instance** of their kind; the planner should treat their "closest analog" as structural, not literal.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/game/systems/Audio.ts` (name per PLAN.md; layout discretion) | service (sound manager wrapper) | event-driven + request-response (play calls) | `src/game/objects/Light.ts` (LightLayer lifecycle) + Phaser audio skill docs | partial — no audio analog exists |
| `src/game/state/mute.ts` | state module (pure) | pub-sub-ish (localStorage read/write) | `src/game/state/currentRoom.ts` | exact (module-level state + getters) |
| `src/game/state/mute.test.ts` | test | — | `src/game/systems/movement.test.ts`, `lightFlicker.test.ts` | exact |
| `src/game/systems/surfaces.ts` (rug rect registry + lookup) | data + utility (pure) | transform (pos → surface) | `src/game/systems/currentRoom.ts` (`roomAt` point-in-rect) + `src/game/data/rooms.ts` rect tuples | exact |
| `src/game/systems/surfaces.test.ts` | test | — | `src/game/systems/proximity.test.ts` | exact |
| Step-distance counter (e.g. `src/game/systems/footsteps.ts`) | utility (pure) | transform (displacement → step) | `src/game/systems/movement.ts` | exact |
| Seeded creak schedule (e.g. `src/game/systems/creaks.ts`) | utility (pure) | batch/timer (deterministic schedule) | `src/game/systems/lightFlicker.ts` (`hashSeed`/`hash32`/`brightnessAt`) + `src/game/systems/variants.ts` (`variantFor` cycling) | exact |
| Proximity ramp (extend `src/game/systems/proximity.ts` or new `ramp` fn) | utility (pure) | transform (distance → volume) | `src/game/systems/proximity.ts` (`axisGaps`, `nearestInRange`) | exact (same file) |
| `src/game/objects/MuteIcon.ts` | component (canvas UI) | request-response (pointer click) | `src/game/objects/InteractionUI.ts` (badge construction, UI camera) | role-match — but **first `setInteractive` in repo** |
| `src/game/data/interactables.ts` (modified) | data registry | — | itself (existing rows) | exact |
| `src/game/data/interactables.test.ts` (modified) | test | — | itself | exact |
| `src/game/scenes/GateScene.ts` (modified: `preload()` + first-keypress ambient start) | scene | file-I/O (asset load) + event | itself (lines 28–31 keydown-once) | exact hook site; loading is first-of-kind |
| `src/game/main.ts` (modified, if config touched) | config | — | itself | exact |
| `src/game/scenes/LivingRoomScene.ts` (modified: SFX hooks, mute boot, icon, glow-up of update loop) | controller/scene | event-driven | itself (startGlide, startInteraction, handoffToOverlay, update) | exact |
| `src/game/objects/Light.ts` + `src/game/systems/lighting.ts` (modified: lamp on/off fade + bulb darken) | component/system | streaming (per-frame alpha) | itself (`beginFade`/`refillVeil`/`fadeMix`) | exact |
| `src/game/state/currentRoom.ts` (modified?: lamp on/off map lives here) | state module | — | itself | exact |
| `src/game/systems/dialog.ts` (modified?: blip-every-N-chars pure helper) | utility (pure) | transform | itself (`revealCount`) | exact |
| `.planning/phases/05-audio/AUDIO-MANIFEST.md` | doc (asset contract) | — | none | no analog |
| `public/assets/audio/CREDITS.md` | doc (generated at execution) | — | none (`public/assets/` doesn't exist) | no analog |

## Pattern Assignments

### `src/game/state/mute.ts` (state module, pure)

**Analog:** `src/game/state/currentRoom.ts` (whole file, 10 lines) — module-level `let` + named get/set exports, zero deps. UI-SPEC §Interaction Contract names this file explicitly: "`mute.ts` (pure module under `src/game/state/`) is the single source."

```typescript
// src/game/state/currentRoom.ts:1-10
import type { RoomId } from '../systems/currentRoom';

let currentRoom: RoomId = 'living';

export function getCurrentRoom(): RoomId {
  return currentRoom;
}

export function setCurrentRoom(room: RoomId): void {
  currentRoom = room;
}
```

Contract to implement (UI-SPEC lines 160-161): key `darkfolio:muted`, value `"1"`/`"0"`; missing/garbage ⇒ un-muted; `toggleMute()` = flip in-memory + write `localStorage` + call Audio fade + repaint icon — one function, both call sites (click, M key). **This is the repo's first `localStorage` use** — guard nothing else, tests pass a storage stub or run under vitest's jsdom-free pure style (inject/parameterize storage access if the pure test needs it; keep it minimal).

**Test pattern** (`src/game/systems/movement.test.ts:1-13`):

```typescript
import { describe, expect, it } from 'vitest';
import { velocityFromKeys } from './movement';

describe('velocityFromKeys', () => {
  it('is zero when idle', () => {
    expect(velocityFromKeys(none, SPEED)).toEqual({ x: 0, y: 0 });
  });
```

### Step-distance counter (D-17) — e.g. `src/game/systems/footsteps.ts` + co-located test

**Analog:** `src/game/systems/movement.ts` — framework-free pure module, exported type + pure function, co-located `movement.test.ts`. CONTEXT D-17 names this precedent explicitly: "Pure math → framework-free vitest module (movement.ts precedent)."

```typescript
// src/game/systems/movement.ts:1-18
export type KeyState = { left: boolean; right: boolean; up: boolean; down: boolean };

export function velocityFromKeys(keys: KeyState, speed: number): { x: number; y: number } {
  let x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  ...
}
```

Shape: accumulate actual displacement (Δx/Δy from scene `update`, including glide carry — "the counter rides real displacement… no special-casing"), emit a step id every ~48 px. Deterministic, stateless-friendly (pass counter in/out or module-level `let` like variants.ts).

### `src/game/systems/surfaces.ts` (D-18) + test

**Analog for lookup:** `src/game/systems/currentRoom.ts:7-18` (`roomAt` — linear point-in-rect over a data array, first-match semantics):

```typescript
// src/game/systems/currentRoom.ts:7-18
export function roomAt(zones: RoomZone[], p: Vec): RoomId | null {
  for (const zone of zones) {
    if (p.x >= zone.x && p.x < zone.x + zone.w && p.y >= zone.y && p.y < zone.y + zone.h) {
      return zone.id;
    }
  }
  return null;
}
```

**Analog for rect data:** `src/game/data/rooms.ts` — **anchor convention warning applies** (rooms.ts:4-6): "`RoomLayout walls/solids/decor tuples are CENTER-anchored… interactable rects are top-left like every other Rect`". The rug areas live in `decor` tuples (centre-anchored), e.g. living `[88, 8, 48, 16, 0x8b6f5e]` (rooms.ts:51), office `[200, 140, 96, 64, 0x46534a]` (rooms.ts:95), bedroom `[56, 68, 48, 56, 0x31261c]` (rooms.ts:117). `surfaces.ts` must convert to top-left `Rect` the same way `interactables.ts:35-36/73-74` comments document for registry rects. Soft = rug rects, hard = everything else.

### Proximity ramp (D-21/D-22) — extend `src/game/systems/proximity.ts` or new pure fn

**Analog:** `src/game/systems/proximity.ts:4-31` — same `axisGaps` distance the E-badge already uses; the ramp is "a distance extension of it" (CONTEXT §Reusable Assets), so reuse `axisGaps`/`dist` rather than new geometry:

```typescript
// src/game/systems/proximity.ts:6-11
function axisGaps(a: Rect, b: Rect): { x: number; y: number } { ... }
// :13-31 nearestInRange — REACH = 32; dist = Math.hypot(gap.x, gap.y); strict < nearest-wins
```

Ramp contract: 0 at the reach edge → full at ~1 tile (D-21); pure function `distance → volume`, shared TV/phone engine.

### Seeded creak schedule (D-11) — e.g. `src/game/systems/creaks.ts`

**Analog:** `src/game/systems/lightFlicker.ts:7-38` — CONTEXT calls it "lightFlicker precedent — deterministic, no live randomness". Copy the FNV-1a `hashSeed` + `hash32` block-derivation shape, but map hash → inter-creak delay in the 20–45 s band:

```typescript
// src/game/systems/lightFlicker.ts:7-14
export function hashSeed(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
// :16-24 hash32(seed, n) — avalanche mix, used as hash32(seed, blockIndex)
// :26-38 brightnessAt(seed, elapsedMs, kind) — block = floor(elapsed/blockMs), pure function of time
```

**Creak-file rotation analog:** `src/game/systems/variants.ts:17-20` — "1–2 creak files cycle in order (variants.ts precedent)":

```typescript
// src/game/systems/variants.ts:17-20
// Visit N shows pool[(N-1) % pool.length] — deterministic cycle, no randomness (D-16).
export function variantFor(count: number, pool: string[]): string {
  return pool[(count - 1) % pool.length];
}
```

### `src/game/objects/MuteIcon.ts` (component, request-response)

**Analog:** `src/game/objects/InteractionUI.ts:34-53` (badge = Graphics plate + Text letter) and `:98-119` (`showBadge` — redraws Graphics **only when content changes**, matching UI-SPEC "the glyph is redrawn on toggle only (no per-frame Graphics work)"):

```typescript
// src/game/objects/InteractionUI.ts:4-12 — constants to reuse verbatim
const FONT = 'ui-monospace, "Courier New", monospace';
const BADGE_H = 28;      // icon height 28px = badge height (UI-SPEC §Spacing)
const KEY_CAP = 16;       // 16×16 cap at plate-local (6,6)
const PLATE = 0x2a2a2a; const FRAME = 0x4a3729; const PAPER = 0x8b6f5e; const AMBER = 0xffa500;

// :34-52 badge construction
this.badgePlate = scene.add.graphics();
this.badgeLetter = scene.add.text(14, 14, 'E', { fontFamily: FONT, fontSize: '12px', fontStyle: 'bold', color: '#2a2a2a' });
this.badgeLetter.setOrigin(0.5);
this.badge = scene.add.container(0, 0, [this.badgePlate, this.badgeLetter, this.badgeVerb]);
this.badge.setVisible(false);

// :98-110 redraw-only-on-change pattern
showBadge(def: InteractableDef): void {
  if (this.badgeId !== def.id) {
    this.badgePlate.clear();
    this.badgePlate.fillStyle(FRAME, 1); this.badgePlate.fillRect(0, 0, this.badgeWidth, BADGE_H);
    this.badgePlate.fillStyle(PLATE, 1); this.badgePlate.fillRect(2, 2, this.badgeWidth - 4, BADGE_H - 4);
    this.badgePlate.fillStyle(AMBER, 1); this.badgePlate.fillRect(6, 6, KEY_CAP, KEY_CAP);
  }
```

**UI-camera rule** (`InteractionUI.ts:90-96` — comment is normative): icon goes into `this.layer`-style UI container; "Constructed last: the UI camera ignores every child that exists at construction time" → MuteIcon must be added **before** `new InteractionUI(this)` runs its `cameras.add`, or added into InteractionUI's existing layer, or InteractionUI's camera-ignore setup must include it. Simplest: construct after LightLayer but account for the ignore snapshot (LivingRoomScene.ts:99-102). Anchor is fixed screen-space (572, 8), footprint 60×28 — no world→screen conversion (unlike `showBadge` lines 111-117; this one just `setPosition(572, 8)`).

**No in-repo analog for:** `setInteractive()` click handling + `cursor: 'pointer'` (grep: zero hits). First instance — Phaser 4: `container.setInteractive(new Phaser.Geom.Rectangle(0, 0, 60, 28), Phaser.Geom.Rectangle.Contains)` + `.on('pointerdown', () => toggleMute())` + `.setCursor('pointer')`. Hover = cursor change only (UI-SPEC §Geometry 1). Pixel map for the glyph is normative in UI-SPEC lines 124-139 — copy it verbatim into plan actions.

### `src/game/systems/Audio.ts` (service, event-driven) — **no in-repo analog (first audio code)**

Structural analog: `LightLayer` — constructed with `scene` in `LivingRoomScene.create()` (LivingRoomScene.ts:101), driven from `update()` (:141-147), `destroy()` on SHUTDOWN (:130). Same lifecycle wrapper shape; playback API comes from Phaser `this.sound` (skill: `.opencode/skills/audio-and-sound/SKILL.md`):

```js
// SKILL.md:15-30 — dual-format load + persistent loops
this.load.audio('coin', ['assets/coin.ogg', 'assets/coin.mp3']);  // D-01 dual-format
this.music = this.sound.add('bgm', { loop: true, volume: 0.5 });   // retained for pause/resume
```

Decision-mapped API surface (SKILL.md line numbers):
- D-09 start on gesture: `UNLOCKED` event pattern (SKILL.md:373-381 — "`this.sound.once('unlocked', ...)`"; WebAudio context unlocks on keydown automatically, ambient start rides GateScene's first-keypress hook).
- D-27 master fade ~0.2 s, loops pause/resume mid-position: per-instance `sound.pause()`/`sound.resume()` (SKILL.md:69-70, "only works if isPlaying/isPaused") — never `stop()`; manager `volume` + `this.sound.setVolume()` (SKILL.md:101-109) tweened via `scene.tweens` on a proxy `{v}` or per-frame lerp reusing `fadeMix` shape. Rapid-toggle latest-wins: kill in-flight tween, re-target from current volume (UI-SPEC:163).
- D-12 levels: ambient ≈ 0.3, SFX ≈ 0.7 at play time (`this.sound.play(key, { volume: SFX_VOL })`).
- D-04 silent fallback + one `console.warn("audio: missing <path>")` per file: **first `console.warn` in repo** — no error-handling analog exists; hook `this.load.on('loaderror', ...)` in the preload surface. Keep the SoundManager wrapper tolerant of missing keys (NoAudio/missing = no-op, SKILL.md:40).

### `src/game/data/interactables.ts` (modified — D-13/D-14)

**Analog:** the existing living-room lamp row (`interactables.ts:87-98`) — three rows by pattern, one per room, `verb: 'TOGGLE'` (locked literal):

```typescript
// existing row — living lamp stays (dialogPool/speakerTag DELETED per D-14)
{ id: 'lamp', room: 'living', rect: { x: 512, y: 320, w: 16, h: 16 }, verb: 'TOGGLE', ... }
```

New office/bedroom lamp rects derive from `lights.ts:49-56` (`office-lamp` x376 y24) and `:67-74` (`bedroom-lamp` x128 y272) — **centre→top-left conversion** per the registry comment convention (:35-36, :73-74).

**Type impact (planner must schedule this):** `InteractableDef` (:3-12) requires `speakerTag: string` and `dialogPool: string[]`. A toggle row has neither. Minimal change: make both optional (`speakerTag?`, `dialogPool?`) — consumers `showDialog(obj.speakerTag, ...)` and `variantFor(n, obj.dialogPool)` in LivingRoomScene.ts:262-273 must branch on the toggle case (see next section). `interactables.test.ts` gains rows / drops lamp-dialog assertions.

### `src/game/scenes/LivingRoomScene.ts` (modified — all SFX hooks)

Hook sites in existing code (line numbers current as of mapping):

| Hook | Site | Pattern |
|---|---|---|
| M key (D-26) | `create()` :96-97 beside `keyE`/`keyEsc` — `kb.addKey('M')`; read `JustDown` in `update()` **before** the `gliding` gate (:151-154 precedent — "read before the glide gate so a press during a glide is consumed"), so it fires in every mode incl. `overlay`/`typing` | `Phaser.Input.Keyboard.JustDown` edge (D-29 key-repeat rule) |
| Door creak at glide start (D-19) | `startGlide()` :233-240, after `this.gliding = true` | plain `Audio.play('door_creak')` call |
| Footsteps (D-17) | `update()` :179-186 block — displacement delta of `this.player.x/y` each frame (and glide tween carries → also track during `gliding` by measuring position delta before the early-return, per "the door glide's carry produces footsteps too") | step counter module → `surfaceAt(pos)` → `Audio.play('footstep_' + s)` |
| computer_boot at handoff (D-20) | `handoffToOverlay()` :309-320 — fire when the slide-out tween starts (synced to panel slide-up via the CustomEvent dispatch) | one call beside `window.dispatchEvent(new CustomEvent('darkfolio:overlay', ...))` |
| Typewriter blip (D-23) | `update()` typing branch :156-175 — after `this.ui.setReveal(revealCount(...))`, compare new reveal count to previous; soft tick every few chars | pure helper in `dialog.ts` (see below) |
| Lamp toggle branch (D-14) | `update()` prompt branch :208-212 — `if (eDown)` currently always `startInteraction(near)`; branch: `obj.dialogPool === undefined` (or a `kind: 'toggle'` discriminator) → flip lamp + clack + `lighting` fade, **no** `incrementVisit`, no mode change | new private `toggleLamp(obj)` beside `startInteraction` |
| Phone ring at interaction start (D-22) | same press site | `Audio.play('phone_ring')` |
| TV/phone proximity loops (D-21/22) | `update()` — continuous position vs. `INTERACTABLES` rects via extended `proximity.ts` | ramp → `loop.setVolume(...)`; phone burst = `time.addEvent` + variants cycle (precedent: cueTimer loop at :295-300) |
| Creak scheduler (D-11) | `update()` — accumulate `elapsed` like `litElapsed` (:141-142), ask `creaks` module "due?" | seeded schedule, no randomness |
| Mute boot read-back (D-27/SC#4) | `create()` — read `mute.ts` state, apply before/at audio start | single call, state module owns truth |
| SHUTDOWN cleanup | `events.once(SHUTDOWN)` :107-138 — destroy Audio manager + icon like `this.lighting.destroy()` (:130) | existing teardown list pattern |

### `src/game/scenes/GateScene.ts` (modified — preload + first keypress)

**Analog:** itself — the existing hook at :28-30 is exactly where ambient start attaches (D-09):

```typescript
// src/game/scenes/GateScene.ts:28-31 (existing)
this.input.keyboard?.once('keydown', () => {
  this.scene.start('LivingRoomScene');
});
```

Add `preload()` (first in repo) with `[ogg, mp3]` pairs + `loaderror` warn (D-04), and start the ambient bed in the same `once('keydown')` callback before `scene.start` (audio survives scene transition via `this.sound` global manager — no stopOnSceneShutdown handling needed). UI-SPEC:60: no mute icon at the gate; M still live (rides the state module + `sound` manager, not the scene).

### `src/game/objects/Light.ts` / `src/game/systems/lighting.ts` (modified — D-15)

Fade-on-toggle reuses the existing fade math, not a new mechanism:

```typescript
// src/game/systems/lighting.ts:41,56-62
export const FADE_MS = 400;
export function fadeMix(elapsedMs: number): number { return Math.min(Math.max(elapsedMs / FADE_MS, 0), 1); }
export function lerpAlpha(a: number, b: number, t: number): number { return a + (b - a) * t; }

// src/game/objects/Light.ts:256-263 — per-frame tint application (pool fade + bulb darken land here)
for (const entry of this.pools) {
  const brightness = brightnessAt(entry.seed, elapsed, entry.light.kind);
  entry.tint.setAlpha(TINT_ALPHA * brightness);
  this.veil.stamp(entry.key, undefined, entry.light.x, entry.light.y, { blendMode: ERASE, alpha: brightness });
}
```

D-15: off = pool alpha → 0 over ~0.2–0.3 s (a lamp-specific `LAMP_TOGGLE_MS`, not the room `FADE_MS`) + bulb rect darkens (the `decor`/bulb rectangles drawn in buildRoom / layout `decor` tuples — `0xffa500` bulb pixels at rooms.ts:50/:90/:120); gate `brightnessAt` (and the pool stamp) per an in-memory on/off map so muted lamps stop flickering at zero. `beginFade`-style state holder (:192-194) is the template for a `toggleLamp(id)` method on LightLayer.

### `src/game/state/currentRoom.ts` (modified? — lamp on/off map)

If lamp state lives here (CONTEXT:58 "a lamp on/off map may naturally live"): copy the exact module shape — `let lampOn: Record<string, boolean>` defaulting all-on + get/set exports, in-memory only (D-16), same as `currentRoom` variable (state/currentRoom.ts:3-10). `variants.ts:1-14` (module-level counters + `resetVisits()`) is the precedent for a resettable state map.

### `src/game/systems/dialog.ts` (modified? — blip helper)

Pure-helper-in-dialog.ts precedent for D-23 (`dialog.ts:7-9`): `export function blipAt(revealed: number): boolean { return revealed % BLIP_EVERY === 0; }` — "soft tick every few characters (not per-char)". Keep it pure + tested like `revealCount`.

## Shared Patterns

### Path aliases & imports
**Source:** `.planning/PLAN.md:106-112`, AGENTS.md §"Always". New files import via `@/systems/...`, `@/data/...`, `@/game/state/...`, `@/objects/...` (LivingRoomScene.ts:1-41 is the canonical all-alias import block). Older systems files use relative `../data/...` — do not copy that; alias is the rule. `import Phaser from 'phaser'` default-import (all scenes/objects).

### Scene-object lifecycle
**Source:** `LivingRoomScene.ts:99-138`
**Apply to:** `Audio.ts`, `MuteIcon.ts` — constructed in `create()` (respect "constructed last" UI-camera snapshot rule), torn down in the SHUTDOWN handler beside `this.lighting.destroy()`.

### Pure-module + co-located vitest (TDD-lite)
**Source:** `src/game/systems/*.test.ts` (`import { describe, expect, it } from 'vitest'`, relative `./module` import, table-driven expects — movement.test.ts:1-13, lightFlicker.test.ts:19-25)
**Apply to:** every D-17/18/11/21/27 pure module: step counter, surface lookup, proximity ramp, creak schedule (assert determinism like lightFlicker.test.ts:28-33 "is a pure function of seed, time and kind"), mute persistence. Playback/feel stays browser-verified (`pnpm dev`) per AGENTS.md.

### Error/silent fallback convention
**Source:** none in repo — new convention defined by UI-SPEC:189: exactly one `console.warn('audio: missing <path>')` per missing file, no visible error UI, execution never blocked. This is the repo's first `console.warn`.

### Determinism rule
**Source:** `lightFlicker.ts:7-24`, `variants.ts:17-20` — no `Math.random()` anywhere in audio scheduling/variant cycling; everything derivable from `(seed, elapsed)` or a counter.

### Amber accent budget
**Source:** UI-SPEC:92-103 — the mute icon's `M` cap + muted X-slash join the reserved amber element list; everything else in the phase uses existing `#2A2A2A`/`#4A3729`/`#8B6F5E`/`#E8DCC8`. Copy the constant block from `InteractionUI.ts:9-12`.

## No Analog Found

| File | Role | Data Flow | Reason / Fallback source |
|------|------|-----------|--------------------------|
| `src/game/systems/Audio.ts` | service | event-driven | First audio code in repo. Structure ← LightLayer lifecycle; API ← `.opencode/skills/audio-and-sound/SKILL.md` (add/play, pause/resume, setVolume, UNLOCKED) |
| Audio loading (`GateScene.preload`) | middleware/loader | file-I/O | First asset load surface; dual-format `[ogg, mp3]` per SKILL.md:18; `loaderror` warn has no repo precedent |
| `MuteIcon.setInteractive` | component | request-response | Zero pointer-interactive objects exist; UI-SPEC §Geometry is the full spec |
| `localStorage` access (inside `mute.ts`) | state | — | First storage use; pure-module shape still from `state/currentRoom.ts` |
| `AUDIO-MANIFEST.md`, `public/assets/audio/CREDITS.md` | docs | — | New doc surfaces; row format defined by D-02/D-05, not by code |

## Metadata

**Analog search scope:** `src/game/**` (scenes, systems, objects, data, state), `src/components/*.astro`, `.opencode/skills/audio-and-sound/`, `.planning/PLAN.md` §Phase 5 / Path Aliases
**Files scanned:** 39 source files; 15 read in full or targeted ranges (all git-tracked — verified via `git ls-files`)
**Pattern extraction date:** 2026-11-13
