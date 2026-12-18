# Phase 5 — UI Review

**Audited:** 2026-11-17
**Baseline:** `05-UI-SPEC.md` (approved 2026-11-13, 7/7 PASS) — audit performed against the contract, not abstract standards
**Screenshots:** not captured
**Interaction captures:** off (workflow.ui_interaction_capture is false)

**Degraded mode — read this before trusting any score.** No browser engine exists in this environment, so no pillar was judged from rendered pixels:

- Port scan of 3000/5173/8080 → all `000`. The dev server **is** running on `:4321` (`http://localhost:4321/darkfolio/` → HTTP 200), but `npx playwright` has no browsers installed (`~/.cache/ms-playwright` absent) and no Chrome/Chromium binary resolves (`google-chrome`, `chromium`, `chrome` all missing; `CHROME_BIN` unset). All three static captures and every interaction capture therefore failed to start; nothing was written to `.planning/ui-reviews/`.
- A static capture would not have audited this phase anyway: first paint is `GateScene`, which renders **no** mute icon by contract (UI-SPEC:60). The phase's only new surface requires a keypress to appear — i.e. the interaction driver that is switched off.
- Mitigation used: the normative pixel maps were rendered **deterministically from the source constants** and the palette ratios computed (see §Verification performed instead of screenshots). The interaction state machine was traced through the pinned Phaser 4.2.1 runtime source rather than assumed. Scores below are code-derived. Findings that only a browser can settle are marked `needs_human_review`.

**Standing constraint:** the 12 audio files are not on disk (`public/assets/audio/` contains only `CREDITS.md`). The audible half of the contract — the 0.2 s fade feel, mid-position resume, proof-of-life click, lamp switch-clack — is unverifiable here by definition, visual audit only. See BLOCKER B1.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Every declared copy element present and exact; the error-signal contract's `console.warn` handler is not filtered to audio, so it will mislabel future non-audio load failures |
| 2. Visuals | 3/4 | Geometry matches the normative pixel maps block-for-block; the spec's stated layer order is inverted in the implementation (zero pixel impact today) |
| 3. Color | 3/4 | Zero new hexes, amber reservation honored exactly; the muted-state body ink sits at 3.10:1 against the plate — 0.10 above the non-text floor |
| 4. Typography | 3/4 | One typographic addition, byte-identical to the badge `E` recipe; geometric centering of `M` in a 16px cap is not optical centering, and only a browser can say whether it reads right |
| 5. Spacing | 3/4 | Every value on the declared scale, verified arithmetically; the badge scale values are duplicated by copy instead of shared, so they can drift |
| 6. Experience Design | 3/4 | The full mute state machine verifies in code, including click-through-overlay and camera-correct hit testing; proximity loops are not paused on mute, and the control has no accessible name |

**Overall: 18/24**

No pillar scored 1. **No UI BLOCKERs** — every user-facing task in the contract (mute by click, mute by key, persistence across reload, repaint in both states, click while the overlay owns focus) is implemented and structurally correct. One phase-gate BLOCKER exists that is not a UI defect (B1).

---

## Top 3 Priority Fixes

1. **`loaderror` handler labels every future load failure as `audio: missing …`** (`src/game/scenes/GateScene.ts:18-20`) — UI-SPEC §Copywriting makes the string `audio: missing <path>` the executor's debug signal that a manifest⇄preload filename mismatch exists, and "exactly one console.warn per missing file" is a contracted guarantee. The handler is bound to the whole loader, so the moment the loading-bar surface puts images or tilesets into this same `preload()` they will print an audio lie and the signal becomes untrustworthy. Fix: `this.load.on('loaderror', (file) => { if (file.type === 'audio') console.warn(\`audio: missing ${file.url}\`); });` — one clause, no new code path.
2. **Mute does not pause the proximity loops, only the ambient bed** (`src/game/systems/Audio.ts:144-152` and `:162-164` iterate `loops` only; the `LoopHandle` type at `:39-47` does not even expose `pause`/`resume`) — UI-SPEC:157 states unqualified that on mute "playing loops **pause in place** (never restart, D-27)". Standing at the TV, muting, waiting, then un-muting leaves the old instance having advanced silently through the zero-gain window while `startLoop` returned `null` when muted, so the scene re-creates it from `t = 0`. Fix: add `pause()`/`resume()` to `LoopHandle` and iterate `proximityLoops.values()` in `applyMutedNow()` and the un-mute branch of `toggleMute()` — or amend the contract line to scope pause-in-place to the ambient bed and record the exemption.
3. **The declared layer order is inverted** (UI-SPEC §Surface Inventory: "mute icon → dialog box → prompt badge" bottom→top; `src/game/objects/InteractionUI.ts:100-102` does `this.layer.add(child)` and `MuteIcon` is adopted last, so the icon paints **above** the dialog and badge) — pixel impact today is provably zero (icon x 572–632 / y 8–36 vs dialog x 96–448+96=544 / y 344–464, from `InteractionUI.ts:57` and `MuteIcon.ts:64`), and the spec itself calls z-order "nominal", but one of the two artifacts now misstates the invariant and Phase 7's sprite swap will trust whichever it reads. Fix: `this.layer.addAt(child, 0)` in `addLayerChild`, or correct the spec sentence to state that the icon is the topmost UI child.

---

## Findings that only a browser can settle (`needs_human_review`)

- **Does the un-muted glyph read as a speaker at 1×?** The shape is a cone flaring left→right (4px neck growing to 16px) with two stepped arcs at x 40 and x 46 — orientation and construction are correct, but the spec's own permission ("Executor may nudge block positions to make the X read at 1×") exists because this is an eyeball call. No nudge was applied; the maps are literal.
- **Is the `M` optically centred in the amber cap?** See Pillar 4.
- **Is the icon legible when the plate blends into a dark room?** See Pillar 2, F2-2.
- **Does the 0.2 s fade feel instant enough to satisfy SC#3, and does the bed resume mid-position (D-27)?** B1.
- **Mute press at the boot gate has no visual feedback at all** (no icon by contract, no text). The state writes correctly and the icon shows it from the first `LivingRoomScene` frame. Contract-sanctioned (UI-SPEC:60); confirm a human is unbothered.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Contract-vs-actual, every declared element:

| Contract copy | Actual | Where | Verdict |
|---|---|---|---|
| Primary CTA — "None added this phase" | no CTA added; `[E] <VERB>` badge untouched | `InteractionUI.ts:104-125` | ✅ |
| Icon label text — key-cap letter `M` only | `'M'`, the icon's entire label | `MuteIcon.ts:55` | ✅ |
| Lamp badge verb — locked `[E] TOGGLE` | `verb: 'TOGGLE'` ×3 | `interactables.ts:97,103,109` | ✅ |
| `[LAMP]` speaker tag + 3 lamp dialogs retired (D-14) | zero `[LAMP]` hits in `src/`; lamp rows carry no `speakerTag`/`dialogPool` | `interactables.ts:93-110` | ✅ |
| No visible error UI | none anywhere; missing file ⇒ silent | `Audio.ts:89-91,106,116` | ✅ |
| Error format `audio: missing <path>`, one warn per file | `` `audio: missing ${file.url}` `` | `GateScene.ts:19` | ⚠ F1-1, F1-2 |
| Destructive confirmation — none | none added | — | ✅ |
| Credits surface — none in-game (D-05) | no in-game surface; `CREDITS.md` repo-side | `public/assets/audio/CREDITS.md` | ✅ (F1-3 note) |

Generic-label sweep over the seven touched files — `Submit|Click here|No data|No results|went wrong|try again|error occurred|TODO|FIXME|placeholder`: **0 hits**. The only new user-visible string in the phase is one character.

**F1-1 (WARNING).** `GateScene.ts:18-20` registers the warn on the loader globally, not per audio file, so the message asserts "audio" about whatever fails next. Fix is in Top 3 #1.

**F1-2 (WARNING).** A file that exists but cannot be decoded produces a second, uncontracted console line — Phaser's own `console.error('Error decoding audio: <key> - …')` (`node_modules/phaser/src/loader/filetypes/AudioFile.js`, `onProcess`). The contract designates the warn as the pre-UAT signal; a zero-byte or wrong-format drop prints an *error* the contract does not mention. Add one line to the manifest/CREDITS note so the file-drop step recognises both signals.

**F1-3 (observation).** `CREDITS.md` sits under `public/`, which Astro copies verbatim into `dist/`, so attribution is fetchable at a URL. D-05 forbids a *visible in-game* credits surface, which this honors; flag only if "repo-only" is meant strictly, in which case move it beside the manifest. Content itself is honest — all 12 rows `PENDING`, nothing invented, correct given no `chosen:` entries.

### Pillar 2: Visuals (3/4)

Geometry audited arithmetically against §UI Geometry Contract 1 rather than by eye — see §Verification. Result: **frame, plate, cap, letter position, glyph box, footprint, both pixel maps and the 4px cap→glyph gap all match the contract**, and the construction is genuinely the badge kit re-used (identical `fillRect(6,6,16,16)` cap and `setOrigin(0.5)` letter at (14,14) as `InteractionUI.ts:35-41,115`). `pixelArt: true` (`src/game/main.ts:12`) means no antialiasing on the 2px blocks, as the spec requires.

**F2-1 (WARNING).** Inverted layer order — Top 3 #3.

**F2-2 (WARNING).** The frame's `#4A3729` against the plate's `#2A2A2A` measures **1.28:1**, so the icon's own boundary is effectively invisible; in a dark room (the veil can drop the surroundings near black while the UI camera stays full-bright by design) the footprint reads as a floating amber square plus a glyph rather than a bounded control. Locating the affordance is carried entirely by the amber cap (7.27:1). Inherited verbatim from the Phase 3 badge, so not a contract deviation — it is a real characteristic of what shipped, and Phase 7's custom speaker sprite is the documented seam to fix it. No change recommended inside this contract.

**F2-3 (pass, stated for the record).** Hierarchy and labelling: the icon's focal point is the amber cap, the only bright element, and the icon is the sole amber object in the top-right region — there is no competing prompt. An icon-only control with no text label would be a finding; here the control is self-labelling via the key-cap letter, which is the better of the two options and mirrors the badge's `[E]` logic.

### Pillar 3: Color (3/4)

Exhaustive hex sweep of all touched files returns **five distinct values**: `0x2a2a2a`/`#2a2a2a`, `0x4a3729`, `0x8b6f5e`, `0xffa500`/`#ffa500`, `0xe8dcc8`/`#e8dcc8` — the locked Darkwood palette + paper ink. **Zero new hexes, zero `rgb()`, zero off-palette values**, satisfying the spec's "adds no new hexes" claim exactly. No Tailwind/CSS-variable system applies (hand-authored canvas UI, `Tool: none`).

Accent reservation honored: amber appears as a *draw* in `MuteIcon.ts` exactly twice — cap fill (`:53`) and the muted X (`:89`) — the two licensed elements. `LivingRoomScene.ts`, `Audio.ts`, `mute.ts`, `interactables.ts` contain **0** amber references. Un-muted glyph is paper ink, muted body is `#8B6F5E`, per the reservation's "the state that needs attention carries amber". The one deliberate near-miss is correctly handled: `MuteIcon.ts:9-12` defines `PAPER_INK`/`DIM` locally instead of re-using `InteractionUI`'s `PAPER` (which is `0x8b6f5e`, the dim dialog ink) — the comment explains why, and re-using it would have rendered the un-muted speaker in the muted colour.

Measured contrast on the new surface (WCAG 2.1; non-text UI needs 3:1):

| Pair | Ratio | Note |
|---|---|---|
| paper-ink speaker `#E8DCC8` on plate `#2A2A2A` | **10.60** | un-muted state, ample |
| amber (cap fill / X) on plate `#2A2A2A` | **7.27** | state + locator |
| cap letter `#2A2A2A` on amber | **7.27** | label legible |
| muted body `#8B6F5E` on plate `#2A2A2A` | **3.10** | ⚠ F3-1 |
| frame `#4A3729` on plate `#2A2A2A` | **1.28** | → F2-2 |

**F3-1 (WARNING).** The muted body clears the 3:1 non-text floor by 0.10 — inside palette lock the only lighter approved value is paper ink, and using it would erase the dim/un-dim distinction the spec wants. The state does not depend on it (the amber X plus the removed waves carry it), so this is a thin-margin note for Phase 7 rather than a defect. Do not "fix" by inventing a hex.

**F3-2 (context, not a finding).** Amber occupies ≈17.6% of the icon's 1680px² footprint (cap 256 + X ≈40). A literal 60/30/10 area reading would call that overuse; the spec's 60/30/10 assigns *palette roles* and explicitly declares the 16×16 amber cap for this surface, and the badge has the same proportion. Scored against the reservation table, which passes.

### Pillar 4: Typography (3/4)

The contract adds exactly one type role: Label 12px / 700 / `#2A2A2A` on amber for the `M`.

`MuteIcon.ts:5-6,55-61`: `fontFamily: ui-monospace, "Courier New", monospace` (one stack, unchanged), `fontSize: '12px'`, `fontStyle: 'bold'` (=700), `color: '#2a2a2a'`, `setOrigin(0.5)` at the cap centre (14,14). This is a character-level match to the badge `E` at `InteractionUI.ts:35-41`.

Size/weight census across the touched files: `12px` ×5, `16px` ×2, `32px` ×1; `bold` ×4. The 16px (dialog body, `InteractionUI.ts:68-73,74-78`) and 32px (gate title, `GateScene.ts:82-89`) entries are pre-existing Phase 1/3 surfaces, not this phase — confirming "No other text is added this phase". Distinct sizes and weights in *new* code: **1 each**. Compliant.

**F4-1 (WARNING, needs_human_review).** The spec asks for the letter to be **optically** centred; the code centres the text *box* geometrically. A Phaser 12px monospace `Text` measures taller than 12px (its box includes descender space, typically ~14-18px), and `M` has no descender, so the ink will sit slightly high inside the 16px cap. The badge ships the identical recipe and passed Phase 3 verification, so the house has already accepted this treatment — verify `M` on the first browser pass and, if it reads high, the smallest honest fix is `letter.setY(15)` (a 1px nudge) or `lineHeight: 16` on the style object; do not re-tune the badge in the same change unless it needs it too.
**F4-2 (non-issue, recorded).** The contract's line-height 1.5 is inexpressible for a single centred glyph; Phaser's default box height governs and no visual consequence exists.

### Pillar 5: Spacing (3/4)

Declared scale: xs 4 / sm 8 / md 16, with licensed exceptions at 2px (frame + glyph grid) and 6px (cap inset, badge precedent). Every spacing value in new code, checked arithmetically:

| Value | Where | Scale |
|---|---|---|
| 8px corner margin | `MuteIcon.ts:64` container at (572, 8) → 640−(572+60)=8 from the right edge | `sm` ✅ |
| 2px frame ring / inset | `:49-51` `60×28` → `inset 2` → `56×24` | licensed ✅ |
| 6px cap inset | `:53` `fillRect(6,6,16,16)` | licensed ✅ |
| 16px cap | `:53` size; letter at 6+8=14 → `md` | `md` ✅ |
| 4px cap→glyph gap | computed and verified: glyph min x 26 − cap right edge 22 = 4 | `xs` ✅ |
| 2px glyph grid | every block coord and dimension even, all three maps | licensed ✅ |
| 28px icon height | `:49` = `BADGE_H` (`InteractionUI.ts:5`) | badge height ✅ |
| 60px width | `:49` = 36 + 24 per the declared formula | ✅ |

No arbitrary/sub-token values, no `[12px]`-style escapes, no off-grid odd numbers, no touch-target exception claimed (desktop-only per contract).

**F5-1 (WARNING).** The scale is re-expressed rather than shared: `MuteIcon.ts:46-53` hardcodes `60, 28, 2, 6, 16` inline, and re-declares `PLATE`/`FRAME`/`AMBER` (`:6-8`) that already exist at `InteractionUI.ts:9-12`; the badge's own `BADGE_H`/`KEY_CAP` constants (`:5-6`) are not exported. Nothing drifts today (the numbers agree), but the "built from the badge kit" relationship is a comment and not a dependency: a Phase 7 change to badge height will not propagate to the icon and nothing will fail. Cheapest honest fix: export `BADGE_H`/`KEY_CAP` from `InteractionUI` and use them for the plate/cap rects (the amber/paper *colours* stay local on purpose — see F3 rationale).
**F5-2 (WARNING, contract-sanctioned).** At the narrowest frame the layout allows (`(375−40)=335` CSS px wide, `src/components/GameCanvas.astro:20`, `Scale.FIT`), the 60×28 footprint renders at ≈**31×15 CSS px** — under WCAG 2.2 2.5.8's 24×24 minimum, and on a phone the icon is the *only* mute control since there is no `M` key. The spec explicitly declines a touch-target exception (desktop-only, Phase 3 precedent) and hands mobile to Phase 8, so this is inherited and by-decision, not a deviation — recorded here so Phase 8 inherits it as a known measurement instead of a discovery.

### Pillar 6: Experience Design (3/4)

Traced line-by-line against §Interaction Contract. Verified correct:

- **One path, one truth.** `toggleMuteAndRepaint()` (`LivingRoomScene.ts:524-527`) is the only toggle body; the icon's `pointerdown` (`:174-176`) and `JustDown(this.keyM)` (`:294`) both call it. `MuteIcon` holds zero mute logic — its `repaint()` only *reads* `isMuted()` (`MuteIcon.ts:82`). Click/key desync is structurally impossible, as contracted.
- **`M` live in every mode.** Read at `:293`, above `if (this.gliding) return;` (`:296`) and outside every mode branch; `audio.update(delta)` at `:223` sits ahead of every `return`, so a fade begun while an overlay owns the keyboard still lands (`:219-228`). Gate coverage: `GateScene.ts:108-110`. It never touches `mode`, movement locks, or typing.
- **Does not join the overlay's stop-propagation set.** `GameOverlay.astro:35-44` (scroll keys) and `:87` (`e`/`E`/`Escape`) — no `m`. `M` bubbles past to Phaser's window listener. ✅
- **Click while the overlay is open works and does not close it.** The panel covers only the bottom 43.333% (`GameOverlay.astro:131-135`) — the icon at y 8–36 is never under it — and the frame-level `pointerdown` handler (`:96-100`) *refocuses* the panel rather than closing it. Closed panel is `translateY(100%)` inside `overflow:hidden` (`GameCanvas.astro:17`), so it intercepts nothing. ✅
- **Hit testing under the second camera — verified against the pinned runtime, not assumed.** This was the phase's highest structural risk (adopting a container into the zoom-1 layer *after* the camera's ignore snapshot). `BaseCamera.ignore` sets a per-object `cameraFilter` bit (`node_modules/phaser/src/cameras/2d/BaseCamera.js:950`), `GameObject.willRender` consults it (`GameObject.js:707-712`), and `InputPlugin.hitTestPointer` hit-tests the interactive list against **every** camera below the pointer, returning the first with hits (`InputPlugin.js:967-1004`). The world camera skips the ignored `layer` wholesale so the icon cannot double-render at zoom 4 (`InteractionUI.ts:94`), and the UI camera never received it in its ignore snapshot (`:95`, taken before `MuteIcon` exists) so it is both rendered and hit-tested at zoom 1. ✅
- **Persistence both directions.** `applyStoredMute` before the bed can start at the gate (`GateScene.ts:73-77`) *and* at room boot plus fade-free `applyMutedNow()` (`LivingRoomScene.ts:162-166`) — the `784bfe8` fix closed the "stored mute read too late" hole. Parse is exact-match `"1"` and swallows throwing storage in both directions (`mute.ts:17-23,30-36`), so private mode cannot break the control.
- **Rapid toggles latest-wins, no double proof-of-life.** `toggleMute()` clears `proofOfLife` on the mute branch (`Audio.ts:157`); `update()` re-ramps from `sound.volume` (`:170`), pinned by `Audio.test.ts:109`.
- **Ambient loops pause/resume, never stop** (`Audio.ts:148-151,162-164,174-178`) — position-preserving per D-27.
- **Repaint on toggle only.** `repaint()` is called from the constructor and from `toggleMuteAndRepaint()`; `MuteIcon` has no `update` hook and no per-frame Graphics work. ✅ Contract honored.
- **Hover = cursor only.** `cursor: 'pointer'` inside `setInteractive` (`MuteIcon.ts:71-75`); no glow, scale, or colour shift anywhere in the class. ✅
- **Missing files never block the UI.** `loaded()` guards both play paths (`Audio.ts:89-91,106,116`) so the icon and the house stay fully usable with zero audio present. ✅
- **No destructive action, nothing to confirm** — matches the contract.
- **State coverage:** 19 vitest cases across `mute.test.ts` (9: exact-match read, garbage/throwing reads, write literals, flip, round-trip, rejected-write) and `Audio.test.ts` (10: fade window/clamp/monotone/re-target, loop start/idempotence/null/cache-absent/muted-armed).

Gaps keeping this off a 4:

**F6-1 (WARNING).** Proximity loops are outside the pause-in-place path — Top 3 #2.
**F6-2 (WARNING).** No accessible name or state announcement for the control. It is a canvas `Container` with `setInteractive`; `#game-root` is not focusable and no ARIA counterpart exists, so a screen-reader visitor cannot perceive that muting exists, what the shortcut is, or which state is active. Keyboard operation itself is covered (the `M` key is a true equivalent, and the cap letter publishes it). Cheapest fix inside the no-new-deps lock: one visually-hidden sentence in `GameCanvas.astro` — e.g. "Speaker control: press M to mute or unmute the house; the amber M square in the top-right is the same button." Nothing in the phase contract claims an a11y surface, so this is a quality gap, not a deviation.
**F6-3 (minor).** No disabled or pending affordance is expressed anywhere on the icon, and none is needed by contract — but during the fade window (≤200 ms) the glyph has already flipped while the bus is still audible, so the icon briefly overstates the audio. The contract *mandates* this ("the icon flips instantly with the state"; the audio fade is the feedback), so the behaviour is correct; noted only because a fast double-press will show a glyph/audio disagreement for ~0.2 s.
**F6-4 (minor).** `engine.play(key, extra)`, `AMBIENT_KEYS`/`SFX_KEYS` and `muted()` remain partly uncalled by design (`05-01-SUMMARY` Known Stubs); not a UI state and not a defect.

---

## BLOCKER (phase gate, not a UI defect)

**B1 — no audio files on disk.** `public/assets/audio/` contains only `CREDITS.md`; all 12 manifest `chosen:` columns are empty. Today the only observable audio surface is the `audio: missing …` warn path. Consequences for completion: coverage rows D4-D8 in `05-01-SUMMARY.md` are `status: unknown` / `human_judgment: true`, and SC#1/#3's audible halves plus the pause-mid-position and proof-of-life contract lines cannot be judged. `/gsd-verify-work 5` must not be marked pass on the fade or resume claims until the files land. Two drop-time traps worth pre-empting, both verified against Phaser's loader source: `AudioFile.getAudioURL` selects a URL by *browser support order*, never by existence — so dropping only one format per key means the browser picks the other extension, 404s, and the key stays permanently silent even though a playable file is sitting next to it; and a decodable-but-corrupt file yields F1-2's `console.error` instead of the contracted warn.

---

## Verification performed instead of screenshots

1. **Glyph maps re-rendered from source.** Parsed `SPEAKER` / `WAVES` / `CROSS` out of `src/game/objects/MuteIcon.ts` and painted the 60×28 footprint at 1 char = 2px. Result: `spec-match body=true waves=true cross=true` — all three match §Geometry 1's normative block lists exactly (compared after the spec's declared glyph-box offset (26,6)). Extents: body x26 y6 10×16; waves x40 y8 10×12; X x40 y8 10×12 — all inside the plate (2..58 × 2..26), all on the 2px grid, cap→glyph gap 4.

   ```
   UN-MUTED                      MUTED
   ##############################  ##############################
   #..@@@@@@@@......S...........#  #..@@@@@@@@......d...........#
   #..@@@@@@@@.....SS.....S.....#  #..@@@@@@@@.....dd..A........#
   #..@@@@@@@@....SSS..S...S....#  #..@@@@@@@@....ddd...A..A....#
   #..@@@@@@@@..SSSSS...S..S....#  #..@@@@@@@@..ddddd....AA.....#
   #..@@@@@@@@..SSSSS...S..S....#  #..@@@@@@@@..ddddd....AA.....#
   #..@@@@@@@@....SSS..S...S....#  #..@@@@@@@@....ddd...A..A....#
   #..@@@@@@@@.....SS.....S.....#  #..@@@@@@@@.....dd..A........#
   #..@@@@@@@@......S...........#  #..@@@@@@@@......d...........#
   (@ = amber cap · S = paper ink · d = dim body · A = amber X · # = frame · 1 char = 2px)
   ```
   The X resolves as two crossing 2px staircases in the wave zone; the cone reads wide-side-right with the arcs beyond it. Both states are internally consistent and distinguishable at 1 char/2px, which is the strongest claim available without a browser.
2. **Contrast table** computed with the WCAG relative-luminance formula (Pillar 3).
3. **Loader/camera/input behaviour** read from the pinned `node_modules/phaser@4.2.1` source (`BaseCamera.js:927-955`, `GameObject.js:707-712`, `InputPlugin.js:967-1004`, `loader/filetypes/AudioFile.js`) — deliberately checked in runtime source because `05-01-SUMMARY` records that Phaser 4.2.1's shipped `.d.ts` and the skill docs disagree on three sound APIs (`contains`, `setVolume`, `setCursor`), and all three were worked around; the icon's `cursor` in the `setInteractive` config object is the corrected v4 form.
4. **Registry audit: skipped, no section emitted** — `components.json` absent (`NO_SHADCN`), and UI-SPEC §Registry Safety lists zero third-party blocks (`shadcn_initialized: false`, `Tool: none`, no new dependency permitted). The audit's registry step does not apply, matching the spec's own N/A row. Audio media enter as opaque files under `public/assets/audio/` via 12 static same-origin literals (`GateScene.ts:22-69`), never as code — checked: no runtime-built URLs.

---

## Files Audited

- `.planning/phases/05-audio/05-UI-SPEC.md` — audit baseline (approved 2026-11-13)
- `.planning/phases/05-audio/05-01-PLAN.md`, `05-01-SUMMARY.md`, `05-04-SUMMARY.md`
- `src/game/objects/MuteIcon.ts` (new surface, 99 lines)
- `src/game/objects/InteractionUI.ts` (`addLayerChild`, badge kit, camera snapshot)
- `src/game/scenes/LivingRoomScene.ts` (mute wiring, key order, fade tick, SHUTDOWN sweep)
- `src/game/scenes/GateScene.ts` (preload + warn format, gate `M`, stored-mute read-back, no icon)
- `src/game/state/mute.ts` + `src/game/state/mute.test.ts`
- `src/game/systems/Audio.ts` + `src/game/systems/Audio.test.ts`
- `src/game/data/interactables.ts` (lamp TOGGLE rows, retired dialog data)
- `src/components/GameOverlay.astro`, `src/components/GameCanvas.astro`, `src/game/main.ts` (overlay occlusion, pointer-events, scale/pixelArt)
- `public/assets/audio/CREDITS.md`
- `node_modules/phaser@4.2.1` internals cited above

Commits reviewed: `a8fa2f4..738f76b` on `feat/audio` (17 commits; the mute-icon surface is `a8fa2f4`, `0f208f0`, `784bfe8`).
