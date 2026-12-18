# Phase 5: Audio - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-13
**Phase:** 5-audio
**Areas discussed:** Sound sources, Lamp toggle, Ambient design, Footsteps & SFX map, Proximity loop behavior, Mute mechanics, Manifest shape

---

## Sound sources

| Option | Description | Selected |
|--------|-------------|----------|
| Download real OGGs | Agent sources CC0/CC-BY OGGs into public/assets/audio/, final unless Phase 7 replaces | ✓ |
| Synthesized placeholders | Web Audio procedural tones, zero files | |
| Hybrid | Real loops + synthesized SFX | |

| Option | Description | Selected |
|--------|-------------|----------|
| Agent downloads all | Downstream agents fetch direct-link files themselves | |
| Agent lists, you pick | Manifest wish-list (paths, durations, character, candidate URLs); user drops chosen files; filenames = contract | ✓ |
| Agent picks, you swap later | Defaults downloaded, user swaps after | |

| Option | Description | Selected |
|--------|-------------|----------|
| Silent fallback | Missing file = silent + one console warning; execution unblocked pre-drop | ✓ |
| Hard failure | Fails loudly until every manifest file exists | |

| Option | Description | Selected |
|--------|-------------|----------|
| Repo credits file | public/assets/audio/CREDITS.md, CC-BY allowed, no UI surface | ✓ |
| CC0 only | No attribution needed, smaller pool | |
| Repo + visible line | Also a line inside the Contact overlay | |

| Option | Description | Selected |
|--------|-------------|----------|
| OGG + mp3 fallback | Load [x.ogg, x.mp3]; Phaser picks first supported; Safari keeps sound | ✓ |
| OGG only | PLAN-literal; desktop Safari silent | |
| mp3 only | Universal, one file, overrides PLAN's OGG intent | |

| Option | Description | Selected |
|--------|-------------|----------|
| Seamless + crossfade mask | Manifest asks loopable beds; seams masked with short crossfade tail | ✓ |
| Restart seams OK | Faint bump acceptable | |

| Option | Description | Selected |
|--------|-------------|----------|
| ~4 MB cap | Ambient ≤1.5 MB, SFX ≤150 KB each | ✓ |
| ~2 MB cap | Tighter, more artifacting on drones | |

| Option | Description | Selected |
|--------|-------------|----------|
| ambient/ + sfx/ folders | Manifest rows are these paths | ✓ |
| Flat folder | Prefixes instead | |

| Option | Description | Selected |
|--------|-------------|----------|
| Before UAT | Files land anytime before verification; no pipeline stalls | ✓ |
| Before execution | Every task testable with real sound from commit one | |

| Option | Description | Selected |
|--------|-------------|----------|
| Eerie house | Sub-bass drone, distant settling wind texture, horror-ambient | ✓ |
| Neutral ambience | Portfolio-safe empty-house air | |
| Reference TBD by you | User nominates a soundscape reference at audition time | |

| Option | Description | Selected |
|--------|-------------|----------|
| The three listed | freesound.org, opengameart.org, tabletaopaudio.com (PLAN.md pool) | ✓ |
| Open pool | Any CC0/CC-BY direct-link source | |

**Notes:** User took every recommended option in this area.

---

## Lamp toggle

| Option | Description | Selected |
|--------|-------------|----------|
| Living Room lamp only | Match Phase 3's five-object roster exactly | |
| All 3 floor lamps | Register all lamps via the interactables data registry, own pool + clack each | ✓ |
| Lamps + TV on/off | Overlaps Phase 4's screens-always-on decision | |

| Option | Description | Selected |
|--------|-------------|----------|
| Instant flip, no dialog | E → clack + pool fade, no visit counting | ✓ |
| Dialog then flip | Inherits the dialog→handoff sequence | |
| First-time dialog, then flip | Teaching variant | |

| Option | Description | Selected |
|--------|-------------|----------|
| In-memory, reset on reload | Persistence is v2 PERS-01; Phase 5 localStorage is mute only | ✓ |
| Persist lamps too | Pre-empts PERS-01 scope | |

| Option | Description | Selected |
|--------|-------------|----------|
| Quick fade | ~0.2-0.3 s pool fade with the click; bulb darkens (Phase 4 D-12 amended to lit sources) | ✓ |
| Instant snap | Retro harshness | |
| Dying-bulb theatrics | Flicker-stutter fade-out using seeded flicker machinery | |

| Option | Description | Selected |
|--------|-------------|----------|
| Click only | No hum loop | ✓ |
| Click + hum loop | Energized lamp hums while on | |

| Option | Description | Selected |
|--------|-------------|----------|
| Retire lamp dialog | Delete the Phase 3 lamp copy + variant entries | ✓ |
| Keep pool, some trigger | Invent another trigger path | |
| Leave dead data | Unused strings in interactables.ts | |

| Option | Description | Selected |
|--------|-------------|----------|
| One clack | Same file for on and off | ✓ |
| Distinct on/off | Pop + thunk | |

---

## Ambient design

| Option | Description | Selected |
|--------|-------------|----------|
| Global bed | One drone+wind bed identical everywhere | ✓ |
| Bed + per-room wind level | Wind level shifts by currentRoom with crossfade | |
| Per-room beds | Full per-room loop mix | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, sparse creaks | Seeded-timer distant creak every ~20-45 s | ✓ |
| No punctuation | Drone + wind only | |

| Option | Description | Selected |
|--------|-------------|----------|
| No ducking | Ambient level never couples to UI state | ✓ |
| Duck under UI | Half level behind dialog/overlay | |

| Option | Description | Selected |
|--------|-------------|----------|
| Instant on gate press | First keypress starts ambient at full (autoplay gesture) | ✓ |
| 2 s swell | Gentle rise | |

| Option | Description | Selected |
|--------|-------------|----------|
| Two layers | drone + wind as separate loop files | ✓ |
| One combined bed | Pre-mixed file | |

| Option | Description | Selected |
|--------|-------------|----------|
| 1-2 files cycling | variants.ts precedent on the seeded schedule | ✓ |
| 4-6 variant pool | Richer, bigger manifest | |
| Revisit: no creaks | Reverse the creak decision | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep PLAN's 30/70 | Ambient ~30 % / SFX ~70 % base, UAT-tuned | ✓ |
| Quieter ambient | ~15-20 % | |
| You decide | Agent picks from first principles | |

---

## Footsteps & SFX map

| Option | Description | Selected |
|--------|-------------|----------|
| ~48 px walked | Distance-triggered step counter on real displacement | ✓ |
| Time-based ticker | Timer while movement key held (steps into walls) | |
| Animation-synced | Hooked to player frame timing | |

| Option | Description | Selected |
|--------|-------------|----------|
| One step sound | Overrides PLAN's surfaces test line | |
| Per-room tone shift | playbackRate per currentRoom | |
| Rug-aware surfaces | surfaces.ts rect registry: rug→soft, else→hard | ✓ (over recommendation) |

| Option | Description | Selected |
|--------|-------------|----------|
| Proximity loop | Static while within TV radius | ✓ |
| On-interact only | One-shot burst on Watch | |
| Always-on loop | Constant low static in the living room | |

| Option | Description | Selected |
|--------|-------------|----------|
| Out | Blip not in AUD-02's list | |
| In, sparse tick | Soft tick every few characters (PLAN agent-instruction item) | ✓ (over recommendation) |

| Option | Description | Selected |
|--------|-------------|----------|
| Glide steps too | Displacement counter naturally produces glide footsteps | ✓ |
| Silent glide | Creak is the crossing's only sound | |

| Option | Description | Selected |
|--------|-------------|----------|
| Creak on start | One hinge creak at glide start | ✓ |
| Creak + thud | Arrival thud too | |

| Option | Description | Selected |
|--------|-------------|----------|
| In-canvas corner icon | Speaker icon on the zoom-1 UI camera, clickable, X-slash muted | ✓ |
| DOM button over frame | Second UI language outside Phaser | |

| Option | Description | Selected |
|--------|-------------|----------|
| Everywhere | M live in gate/walking/dialog/overlay (window-keydown path) | ✓ |
| Gameplay only | M dropped while UI holds input | |

| Option | Description | Selected |
|--------|-------------|----------|
| 2: hard + soft | footstep_hard + footstep_soft | ✓ |
| 1 file, rate-shifted | Muffle via playbackRate | |

| Option | Description | Selected |
|--------|-------------|----------|
| At overlay handoff | Boot synced to panel slide; skip-proof | ✓ |
| At dialog start | Warms up under typing (tail clipped on skip) | |
| Beep + boot | Two files, two moments | |

| Option | Description | Selected |
|--------|-------------|----------|
| On interact only | Ring when answering | |
| Also attract-rings nearby | Rings in short bursts while player is in radius | ✓ (over recommendation) |

---

## Proximity loop behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Smooth ramp | Volume ramps with distance, 0 at edge → full at ~1 tile, shared engine | ✓ |
| Binary + edge fade | On at radius entry, off at exit | |

| Option | Description | Selected |
|--------|-------------|----------|
| Rings + gaps | 2-3 s ring burst, ~6 s gap while near the phone | ✓ |
| Continuous buzz | Loop nonstop in radius | |

---

## Mute mechanics

| Option | Description | Selected |
|--------|-------------|----------|
| Fade + resume | ~0.2 s master fade; loops pause/resume mid-position | ✓ |
| Instant + restart | Hard stop/start from zero | |
| Instant + resume | Hard stop but positional resume | |

| Option | Description | Selected |
|--------|-------------|----------|
| Silent toggle | No sound on un-mute press | |
| Proof-of-life click | Un-mute plays a brief click — sanctioned exception | ✓ (over recommendation) |

---

## Manifest shape

| Option | Description | Selected |
|--------|-------------|----------|
| First plan task 1 | AUDIO-MANIFEST.md authored as the first executable task; audition window opens at execution start | ✓ |
| Research phase | Researcher drafts candidates into RESEARCH.md | |

| Option | Description | Selected |
|--------|-------------|----------|
| You note, agent compiles | User fills manifest `chosen:` notes; an execution task writes CREDITS.md from them | ✓ |
| Agent pre-fills | License lines from candidate research, user corrects | |

---

## the agent's Discretion

Exact filenames within the contract layout, channel/overlap policy, ramp curve math, crossfade lengths, creak scheduler tables, master-bus mechanism, Audio manager file layout, mute icon corner, footstep px fine-tuning, proof-of-life click file reuse vs dedicated tick.

## Deferred Ideas

- Per-room ambient layers — declined for v1
- Lamp hum loop — declined
- Persisting lamp states — v2 PERS-01
- Spatial/panned audio — no requirement asks it
- Dying-bulb flicker-out on toggle — offered, declined
- Visible audio-credits line in Contact overlay — declined

## Pattern observed

User took the recommended (minimal) option everywhere except three atmosphere calls — rug-aware footsteps, phone attract-ringing, proof-of-life un-mute — plus the dialog blip. Signal: when a sound sells the house, the user buys; when it's just more plumbing, they decline.
