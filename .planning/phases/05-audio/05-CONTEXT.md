# Phase 5: Audio - Context

**Gathered:** 2026-11-13
**Status:** Ready for planning

<domain>
## Phase Boundary

The house gets sound: a global eerie ambient bed (drone + wind) starts the instant the boot gate's first keypress lands, event SFX fire on their triggers (footsteps with rug-aware surfaces, door creak, computer boot, phone ring, lamp toggle, TV static), plus a persistent-but-minimal atmosphere layer — seeded sparse creaks and a proximity attract-ring on the phone. A corner mute button + M key silence everything instantly and the choice survives reloads via `localStorage`. Inherited from Phase 4's D-13: lamp on/off toggling itself ships here (all three floor lamps), because it is the natural home of AUD-02's lamp-toggle SFX trigger. (AUD-01, AUD-02, AUD-03; SC#1–5 in ROADMAP §Phase 5.)

**Not in scope:** per-room ambient mixes (deferred), settings UI or volume sliders (Out of Scope), persisting lamp/visit state (PERS-01, v2), custom audio re-creation in Phase 7 (files here are final unless replaced), spatial/panned audio, music tracks.

</domain>

<decisions>
## Implementation Decisions

### Sound sources & asset contract
- **D-01:** Real downloaded audio files, OGG **with mp3 fallback** — every sound loads as `[x.ogg, x.mp3]` so Safari/macOS gets sound too. Folders: `public/assets/audio/ambient/` and `public/assets/audio/sfx/`. Budget: ~4 MB total, ambient loops ≤1.5 MB each, SFX ≤150 KB each — well inside the <10 MB / <5 s load locks. — **Reversibility:** costly — every manifest row, user pick, and load call carries the dual-format contract; dropping it means re-sourcing and re-wiring the whole set.
- **D-02:** **Agent lists, user picks.** The first plan's task 1 authors `.planning/phases/05-audio/AUDIO-MANIFEST.md` — one row per sound: exact file path, duration, character description, loopable?, candidate URLs, license, plus a `chosen:` note column the user fills when dropping files. Filenames are the code↔asset contract.
- **D-03:** Candidate URLs restricted to PLAN.md's three sources: freesound.org, opengameart.org, tabletaopaudio.com.
- **D-04:** Missing file = **silent fallback** — game runs, one console warning per missing sound. Execution is never blocked on the user's file drop; files must exist before `/gsd-verify-work`.
- **D-05:** Licensing: CC-BY allowed. User notes source+license in the manifest `chosen:` column; an execution task mechanically compiles `public/assets/audio/CREDITS.md`. No visible in-game credits surface.
- **D-06:** Ambient beds must be seamless/loopable; if a loved file has a seam, the executor masks it with a short crossfade tail.
- **D-07:** Vibe = **eerie house**: low sub-bass house drone, wind with faint distant settling texture — Darkwood horror-ambient, not neutral empty-room air.

### Ambient design
- **D-08:** **One global bed, two layers** — `house_drone` + `wind` loop simultaneously at fixed relative levels; identical in every room. No per-room layers, no crossfades on room change.
- **D-09:** Ambient starts **instantly at full level on the boot gate's first keypress** — that press is the user gesture browser autoplay policy requires; SC#1's "the moment the game boots" reads as "the moment the visitor enters".
- **D-10:** **No ducking** — ambient level never couples to dialog/overlay state (same no-coupling stance as Phase 3 D-28 / Phase 4 D-18).
- **D-11:** **Sparse settling creaks**: a seeded-timer schedule (lightFlicker precedent — deterministic, no live randomness) fires a distant creak one-shot every ~20–45 s; 1–2 creak files cycle in order (variants.ts precedent).
- **D-12:** Starting levels per PLAN.md: ambient ~30 %, SFX ~70 %; exact numbers tuned in-browser during UAT.

### Lamp toggle (inherited from Phase 4 D-13)
- **D-13:** **All three floor lamps** (Living/Office/Bedroom) become E-interactables with the "Toggle" verb — added as data rows to the interactables registry, following the existing registry pattern.
- **D-14:** **Instant flip, no dialog, no visit counting.** The lamp's Phase 3 dialog copy + variant pool entries are **deleted** from the data (retired, not left dead). TV dialog-only and the three overlay hosts unchanged. — **Reversibility:** costly — removes delivered Phase 3 content and changes the established E-press flow for this object class; re-adding dialog re-tests the interaction matrix.
- **D-15:** One switch-clack file for both directions; light pool fades out/in ~0.2–0.3 s; off = pool gone + bulb rect darkens. **Amendment to Phase 4 D-12:** "source stays full-bright" now scopes to **lit** sources only. No hum loop while on.
- **D-16:** Lamp on/off state is **in-memory only** — reload returns all-on. Persistence of interaction state is v2 (PERS-01); Phase 5's localStorage duty is mute only (Phase 3 D-20 boundary).

### Footsteps
- **D-17:** Distance-triggered, not per-frame or time-ticker: one step per **~48 px of actual displacement** (~2.5 steps/s at 120 px/s; exact px tuned in-browser). Because the counter rides real displacement, the **door glide's carry produces footsteps too** — no special-casing. Pure math → framework-free vitest module (movement.ts precedent).
- **D-18:** **Rug-aware surfaces, 2 files**: `footstep_hard` + `footstep_soft`; a `surfaces.ts` rect registry maps the rug areas in the room layouts to soft, everything else hard. Satisfies PLAN.md's "different surfaces" manual-test line.

### Event SFX map
- **D-19:** Door: hinge creak fires at **glide start** (one file; no arrival thud).
- **D-20:** Computer: `computer_boot` fires at the **dialog→overlay handoff** — the CRT waking is synced to the panel sliding up; skip-proof (no tail clipped by E-skip).
- **D-21:** TV static: **proximity loop** — plays while the player is inside the TV's existing ~2-tile interact radius with volume **ramping smoothly with distance** (0 at the edge → full at ~1 tile). The ramp engine is shared with the phone (D-22).
- **D-22:** Phone: **attract-rings** on the same proximity hook — a 2–3 s ring burst, ~6 s gap, repeat while in radius; `phone_ring` also fires on interaction start. (User picked this atmospheric addition deliberately.)
- **D-23:** Dialog typewriter blip: a **soft tick every few characters** (not per-char) while typing. Not in AUD-02's literal list but in PLAN.md's agent instructions; user approved inclusion as an interaction-SFX detail, not a new capability.
- **D-24:** Lamp toggle: the single clack (D-15). The proof-of-life un-mute click (D-27) may reuse this file or a dedicated small tick — agent's discretion.

### Mute (AUD-03)
- **D-25:** **In-canvas corner icon** — a small Darkwood-framed speaker rendered on the existing zoom-1 UI camera, pinned to a screen corner, pointer-clickable, showing an X-slash while muted. Not a DOM element.
- **D-26:** **M key is live everywhere** — gate, walking, dialog typing, overlay open. While the overlay panel holds focus, M must ride the same window-keydown path Phase 3 built for E/Esc (do not add it to the overlay's stop-propagation key set).
- **D-27:** Mute = master fade to silence ~0.2 s (un-mute fades back); playing loops **pause/resume mid-position**, never restart. Un-mute plays a brief proof-of-life click — the single sanctioned exception to "mute silences all audio", since it fires only when sound is returning. Mute state persists via `localStorage`, read back on boot (SC#4/#5: mute-on + reload = silent house).

### The agent's Discretion
- Exact filenames within the ambient//sfx/ contract layout, channel counts and overlap policy for colliding one-shots, ramp curve math for proximity loops, crossfade tail lengths, the creak scheduler's seeded pattern tables, master-bus mechanism (SoundManager vs per-sound control), Audio manager file layout (PLAN.md suggests `src/game/systems/Audio.ts` — planner's call), which corner the mute icon sits in, footstep px fine-tuning within ~48.
- TDD-lite split: step-distance counter, surface lookup, proximity ramp, seeded creak schedule, mute-state persistence are pure logic → framework-free vitest modules; playback/feel browser-verified in `pnpm dev`.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project canon
- `.planning/ROADMAP.md` §"Phase 5: Audio" — goal + 5 success criteria (ambient from boot, SFX triggers, corner button + M, localStorage persistence, mute-survives-reload)
- `.planning/PLAN.md` §"Phase 5: Audio" — file suggestions (`src/game/systems/Audio.ts`), the three approved sound sources (D-03), ambient 30/SFX 70 (D-12), footstep-by-distance (D-17), surfaces manual test (D-18); its OGG-only implication is amended by D-01's mp3 fallback, its "dialog blip" is adopted per D-23
- `.planning/PROJECT.md` §Constraints — <10 MB assets / <5 s load / 60 fps, no new deps, ponytail discipline
- `.planning/REQUIREMENTS.md` — AUD-01/02/03 (this phase); PERS-01 (v2 — why lamps don't persist); Out of Scope (no volume slider, no settings UI)
- `AGENTS.md` — pre-commit gate, TDD-lite rule, commit format, path aliases

### Prior phase context (contracts this phase must honor/amend)
- `.planning/phases/04-lighting/04-CONTEXT.md` — **D-13** (lamp toggling deferred here = this phase's inheritance), **D-12** (full-bright sources — amended by D-15 above to lit-only), D-09 (screens always on — untouched; only lamps toggle), seeded flicker (D-14 pattern reused by D-11 creaks)
- `.planning/phases/03-interaction/03-CONTEXT.md` — **D-20** (Phase 5 owns localStorage; lamps stay in-memory), **D-28** (scene renders behind overlay → audio runs behind UI too), D-01/D-02 dialog→handoff sequence (boot SFX hook per D-20-above), D-03 five-interactable roster (amended: +3 lamp toggles, lamp dialog retired per D-14)
- `.planning/phases/02-multi-room/02-CONTEXT.md` — D-11 `currentRoom`, D-09 continuous world (one ambient bed needs no room-change handling — confirm), D-17 rug rects exist in room layouts (D-18 surfaces registry reads them)

### Asset contract (created during execution)
- `.planning/phases/05-audio/AUDIO-MANIFEST.md` — wish-list manifest, first plan task 1 (D-02); the user's `chosen:` notes are the CREDITS.md source of truth
- `public/assets/audio/` — does not exist yet; ambient/ + sfx/ subfolders per D-01

### Existing code (the attachment surface)
- `src/game/data/interactables.ts` — registry gaining three lamp toggle rows + verb copy (D-13); lamp dialog entries removed (D-14)
- `src/game/data/lights.ts` + `src/game/systems/lighting.ts` / `lightFlicker.ts` — pool fade + bulb-darkening on toggle (D-15); seeded-pattern precedent (D-11)
- `src/game/systems/proximity.ts` — the ~2-tile radius math TV/phone loops reuse (D-21/D-22)
- `src/game/systems/movement.ts` + `doorGlide.ts` — displacement source for the step counter (D-17); glide-start hook for the creak (D-19)
- `src/game/systems/dialog.ts` — typewriter clock for the sparse blip (D-23)
- `src/game/scenes/GateScene.ts` — first-keypress hook that starts ambient (D-09)
- `src/game/scenes/LivingRoomScene.ts` — zoom-1 UI camera hosts the mute icon (D-25); scene chain `main.ts` (Preload gains audio loading, silent fallback per D-04)
- `src/game/state/currentRoom.ts` — room registry where a lamp on/off map may naturally live (in-memory per D-16)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Interactables + lights data registries** — lamp toggle rows and the surfaces registry are data additions with existing precedent; no new plumbing patterns needed.
- **`proximity.ts` radius checks** — the TV/phone proximity loops read the same in-range answers the E-badge already uses; the ramp is a distance extension of it.
- **Seeded `lightFlicker.ts` pattern + `variants.ts` cycling** — direct templates for the deterministic creak schedule and creak-file rotation.
- **Zoom-1 UI camera + ignore-list (Phase 3/4)** — the mute icon rides the established UI layer, full-bright by construction.
- **Window keydown path (Phase 3 overlay wiring)** — M-always-works hooks in beside E/Esc, respecting the existing stop-propagation set.

### Established Patterns
- Zero audio code exists; `public/assets/` doesn't exist either — this phase creates the first asset-loading surface (Preload or runtime load with error fallback).
- TDD-lite: every decision above that's pure math gets a co-located `*.test.ts` (movement/doorGlide/lighting precedents).
- Silent-fallback loading matches the project's "no error handling for impossible scenarios" rule inverted: missing files ARE an expected dev-mode scenario until UAT drop.

### Integration Points
- GateScene first keypress → Audio manager start (browser gesture).
- movement/glide displacement → step counter → surfaces lookup → play step.
- doorGlide start / overlay handoff / E-at-lamp / interaction-at-phone → SFX hooks.
- `localStorage` key for mute (single small state module in `src/game/state/`).
- CREDITS.md + AUDIO-MANIFEST.md `chosen:` column close the sourcing loop.

</code_context>

<specifics>
## Specific Ideas

- "Eerie house at rest" — the visitor hears the building before they see anything move; the drone is felt more than noticed.
- The user twice overrode the minimal recommendation **toward atmosphere**: rug-aware footsteps over one file, the phone attract-ringing over interact-only, plus proof-of-life un-mute and the typewriter blip — when sound sells the house, the user buys. Restraint still holds where it was chosen: global bed (no per-room mixes), no lamp hum, no UI ducking, creaks sparse.
- The lamp flip is deliberately mechanical — instant, silent-in-the-UI sense: clack, fade, dark. The retired dialog keeps "the house speaks" for story objects only; switches are switches.
- Doorway sightline promise extends to sound: stand near the TV corner and you hear it before the static visually reads.

</specifics>

<deferred>
## Deferred Ideas

- **Per-room ambient layers / wind-level mix per room** — considered, declined for v1 (D-08 keeps one bed); revisit only if UAT says the house feels flat.
- **Lamp hum loop** — considered, declined (D-15); fits a future audio-polish pass, not v1.
- **Persisting lamp states / broader save state** — belongs to v2 PERS-01, deliberately not folded into mute-only persistence (D-16).
- **Spatial/panned audio** (creaks toward a room, TV directionality) — no requirement asks it; WebAudio positioning is a future-capability conversation of its own.
- **Dying-bulb flicker-out theatrics on toggle** — considered (offered), declined for quick fade (D-15); revisit only if the flip feels too clean during UAT.
- **Visible audio credits line in the Contact overlay** — declined (D-05); repo-only attribution.

</deferred>

---

*Phase: 5-audio*
*Context gathered: 2026-11-13*
