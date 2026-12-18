---
gsd_state_version: "1.0"
milestone: v1.0
current_plan: Not started
status: executing
stopped_at: Phase 06 complete, ready to plan Phase 7
last_updated: "2026-12-18T18:56:35.270Z"
state_head: fd1b1e83e3a29ec2d8085234bb62002c63d459b3
progress:
  total_phases: 8
  completed_phases: 6
  total_plans: 20
  completed_plans: 20
  percent: 75
milestone_name: milestone
current_phase: 7
current_phase_name: Custom Assets
---

# State: Darkfolio

*Last updated: 2026-12-18 after Phase 6*

## Project Reference

**Project:** Darkfolio — 16-bit RPG-style portfolio (Astro 7.3.5 + Phaser 4.2.1 + TypeScript ^5)
**Core Value:** The portfolio is the experience — observable behavior (walking, interacting, opening overlays) IS the deliverable, not a decoration around it.
**Repo:** `/home/jetson/github/darkfolio` (see `.planning/PROJECT.md`)
**Mode:** mvp (vertical slices — every phase delivers a runnable, end-to-end capability)
**Granularity:** standard (per `.planning/config.json`)
**Current focus:** Phase 7 — Custom Assets

## Current Position

- **Current phase:** 07

**Current Plan:** Not started
**Total Plans in Phase:** Not planned

- **Status:** Ready to plan Phase 7
- **Active branch:** `feat/content-integration` (Phases 3–5 branches also await PRs — squash per AGENTS.md)
- **Last completed phase:** 6 — Content Integration, 2026-12-18 (UAT resolved, VERIFICATION 19/19 passed, SECURITY 0 open)
- **Next action:** `/gsd-discuss-phase 7` — gather custom-assets context

## Phase Status

| Phase | Branch              | Status               | Plans | Notes |
|-------|---------------------|----------------------|-------|-------|
| 0 — Setup (Foundation)        | `chore-toolchain-foundation`           | ✅ Complete (2026-10-15) | 1/1 | Foundation — no v1 reqs; enables every other phase |
| 00.1 — Agent Team & Skills    | `chore-toolchain-foundation`           | ✅ Complete (2026-10-16) | 4/4 | Meta — no v1 reqs; UAT 1/1, SECURITY 0 open, Nyquist-compliant |
| 1 — Core Game Loop            | `feat/core-game-loop`       | ✅ Complete (2026-10-20) | 3/3 | GAME-01, GAME-02, GAME-03 — UAT 3/3, SECURITY 0 open |
| 2 — Multi-Room                | `feat/multi-room`      | ✅ Complete (2026-10-21) | 2/2 | GAME-04, ROOM-01, ROOM-02 — UAT 3/3, SECURITY 0 open |
| 3 — Interaction               | `feat-interaction`     | ✅ Complete (2026-10-26) | 5/5 | INTR-01..05 — UAT 8/8, SECURITY 0 open, Nyquist-compliant |
| 4 — Lighting                  | `feat-lighting`        | ✅ Complete (2026-11-10) | 4/4 | LITE-01..03 — UAT 5/5, SECURITY 0 open |
| 5 — Audio                     | `feat-audio`           | ✅ Complete (2026-12-18) | 4/4 | AUD-01..03 — UAT 6/6, SECURITY 0 open |
| 6 — Content Integration       | `feat-content-integration`         | ✅ Complete (2026-12-18) | 2/2 | CONT-01..03 — UAT resolved (G-06-1), VERIFICATION 19/19, SECURITY 0 open |
| 7 — Custom Assets             | `feat-custom-assets`          | ⏳ Pending            | 0/? | No v1 reqs — Aseprite sprites, parallel-safe |
| 8 — Polish & Deploy           | `feat-polish-deploy`          | ⏳ Pending            | 0/? | LAND-01..03, DEPL-01..03 — depends on everything |

## Dependency Diagram

```
0 → 1 → 2 ──→ 3 ──→ 6 ──→ 8
            ├──→ 4 ──┤
            ├──→ 5 ──┤
            └──→ 7 ──┘
```

**Critical path:** 0 → 1 → 2 → 3 → 6 → 8
**Parallel after Phase 2:** 3, 4, 5, 7 (per `parallelization: true` in config.json)

## Performance Metrics

| Metric                  | Target              | Current |
|-------------------------|---------------------|---------|
| Phases planned          | 9 (0–8)             | 9 ✅    |
| v1 requirements mapped  | 27 / 27             | 27 ✅   |
| Orphan requirements     | 0                   | 0 ✅    |
| Critical-path phases    | 6 (0, 1, 2, 3, 6, 8) | 6 ✅    |
| Parallel branches       | 4 (3, 4, 5, 7)      | 4 ✅    |
| Success criteria / phase | 4–6 each            | ✅      |
**Per-Plan Metrics:**

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 00 P01 | 9min | 4 tasks | 16 files |
| Phase 00.1 P01 | 13min | 2 tasks | 4 files |
| Phase 00.1 P02 | 10min | 2 tasks | 7 files |
| Phase 00.1 P03 | 20 | 2 tasks | 39 files |
| Phase 00.1 P04 | 15min | 2 tasks | 2 files |
| Phase 01 P01-01 | 40min | 2 tasks | 9 files |
| Phase 01 P02 | ~15min | 2 tasks | 6 files |
| Phase 01 P03 | 20min | 2 tasks | 2 files |
| Phase 02 P01 | 10min | 3 tasks | 10 files |
| Phase 02 P02 | 25min | 2 tasks | 5 files |
| Phase 03-interaction P01 | 52min | 2 tasks | 11 files |
| Phase 03-interaction P02 | 9min | 2 tasks | 5 files |
| Phase 03-interaction P03 | 19min | 2 tasks | 6 files |
| Phase 03-interaction P04 | 6min | 2 tasks | 4 files |
| Phase 03-interaction P05 | 10min | 2 tasks | 3 files |
| Phase 04 P03 | 9min | 3 tasks | 8 files |
| Phase 04 P04 | 9min | 2 tasks | 6 files |
| Phase 05 P01 | 25min | 2 tasks | 9 files |
| Phase 05 P02 | 11min | 3 tasks | 10 files |
| Phase 05 P03 | 18min | 2 tasks | 5 files |
| Phase 05 P04 | 20min | 3 tasks | 8 files |
| Phase 06 P01 | 7min | 3 tasks | 25 files |
| Phase 06 P02 | 3 min | 1 tasks | 3 files |

## Accumulated Context

### Decisions captured for this roadmap

- **GAME-04 → Phase 2** (not Phase 1): the "three rooms exist and are reachable" behavior is observable only after the doors/transition work lands. Phase 1 ships Living-Room-only.
- **LAND-* → Phase 8** (not Phase 1): the game-canvas requirement is technically met earlier, but the title screen + loading bar + mobile-blocking overlay that turn the page into a portfolio are explicitly Phase 8 work per the prior plan.
- **DEPL-* → Phase 8**: deployment config / build pipeline / SEO are the explicit Phase 8 scope, not split out.
- **Phase 0 carries no v1 reqs** — it is foundation; downstream phases inherit its hooks/config.
- **Phase 7 carries no v1 reqs** — internal visual-quality phase; concrete deliverables are Aseprite sprites.

### Pending (will be addressed by downstream agents)

- None — Phase 5 audio sources are chosen, credited, and committed (`public/assets/audio/`, 24 ogg+mp3 files).

### Constraints / blockers

- ✅ [Phase 2] Resolved — Living Room door gaps are now 48px (32px body + 8px slack per side, D-02); the Phase 1 corner-snag blocker no longer applies.
- ✅ [Phase 2] Resolved 2026-11-04 (re-review) — WR-02 fixed by the Phase 3 scene SHUTDOWN teardown; WR-01 narrowed to a one-frame facing skew and deferred to the Phase 8 polish sweep per the Phase 3 rationale; new WR-03 (scene export contract) and IN-05 (seam test) accepted via verification overrides.
- ✅ [Deferred 2026-10-26 → Resolved 2026-11-04] Phase 1/2 verification refresh sweep complete — Phase 01 `human_needed` (manual UAT items pending), Phase 02 `passed` (17/17, 2 accepted overrides).
- ✅ [Phase 4] Resolved 2026-11-10 — lighting UAT 5/5 (`04-UAT.md`); gap closures G-04-1/3/4 and WR-01 verified in the browser; the api-coverage gate is satisfied by a no-external-surface declaration in `04-lighting/COVERAGE.md`.
- ✅ [Phase 5] Resolved 2026-12-18 — audio UAT 6/6 (`05-UAT.md`); G-05-1 closed by latest-wins one-shots, type_blip loop, footstep idle clip (`199d192`), final credited sound pairs (`57bae08`), creak level/band (`ecc0b68`); `05-VERIFICATION.md` regenerated `passed`.
- ✅ [Phase 6] Resolved 2026-12-18 — content UAT test 1 issue (bedroom phone shadowed by bedroom-lamp hit rect) fixed by 06-02 (`9d2ae74`); `06-VERIFICATION.md` regenerated `passed` 19/19; SECURITY 0 open.

### Roadmap Evolution

- Phase 00.1 inserted after Phase 0: Agent Team & Skills — 7 specialist agents with per-role models, Phaser/Astro/pixel-art skills, near-autonomous execution

## Session Continuity

**Last session:** 2026-12-18T18:58:18.000Z
**Stopped at:** Phase 06 complete, ready to plan Phase 7
**Resume file:** None

**Next session resume:**

1. `/gsd-discuss-phase 7` (Custom Assets — no v1 reqs, Aseprite sprites), then `/gsd-plan-phase 7`.
2. Open PRs for `feat/interaction` (triage 7 open findings in `03-REVIEW-DISPOSITION.md`), `feat/lighting`, `feat/audio`, and `feat/content-integration` → trunk (squash per AGENTS.md §"Squash discipline" — review `git log --oneline main..HEAD` first).

**Resume anchor:** this file plus `.planning/ROADMAP.md` are enough to recover the full project state. Branches are named by intent/feature (AGENTS.md §"Branches & PRs") — this table's Branch column is the phase↔branch bookkeeping.

## Decisions

- [Phase 00]: Approved @biomejs/biome build script in pnpm-workspace.yaml allowBuilds — pnpm 12 hard-fails install otherwise
- [Phase 00]: sanity.test.ts imports vitest APIs explicitly — locked vitest.config.ts omits globals:true
- [Phase 00]: Husky commit gate chain proven live: Phase 0 commits themselves passed lint-staged + commitlint; astro check stays in AGENTS.md gate only (D3)
- [Phase 00.1]: OpenCode 2.0.29 does not discover agents nested under subdirs — team agents live flat in .opencode/agents/ (00.1-01 fallback fired; 00.1-02 places the six beside scribe.md)
- [Phase 00.1]: opencode run ignores agent frontmatter model in 2.0.29 (uses session default free model) — CLI dispatch must pass --model explicitly; smoke-team.sh (00.1-04) needs per-agent --model
- [Phase 00.1]: D-11 gitignore shape: gsd-* re-ignore lines instead of the literal !.opencode/skills/phaser*/ glob (phaser* matches zero upstream skill dirs)
- [Phase 00.1]: Full 7-agent roster committed flat (00.1-02) with D-03 models grounded verbatim; AGENTS.md roster+routing section mirrors frontmatter (SC#4)
- [Phase 00.1]: Vendored 28 Phaser skills from pinned snapshot 02d893... + 2 hand-authored skills (astro, pixel-art)
- [Phase 00.1]: qa smoke dispatch substituted qwen3.8-max for locked deepseek-v4-pro (D-13 environment gate)
- [Phase 01]: phaser pinned exactly 4.2.1; Player uses handleInput; zoom 4 on scene camera
- [Phase 01]: Gate listener uses keyboard.once('keydown'); GateScene reads no movement keys and never sets zoom
- [Phase 01]: Player facing notch via four baked directional textures; diagonal facing is vertical-first
- [Phase 02]: Plan 02 complete: west door pair, dense Bedroom, yard dressing; GAME-04/ROOM-01/ROOM-02 delivered
- [Phase 02]: Three rooms share one `buildRoom` builder and one 640x480 L-world; `DOORS` is a data registry so a new door pair is data, not code
- [Phase 03]: Interactable rects stored top-left (computer {510,23,20,14}); plan's {520,30} is the world centre of centre-anchored solids — top-left reproduces UI-SPEC badge anchor (520,15)
- [Phase 03]: Phaser<->DOM bridge = window CustomEvent pair (darkfolio:overlay / darkfolio:overlay-close); scene owns timing, panel self-slides via CSS with a 250ms ready key gate
- [Phase 03]: Zoom-1 UI layer = second transparent camera rendering only the UI container; InteractionUI constructed last in create() so the ignore-list covers all world children
- [Phase 03]: Plan 02: visit counter increments exactly once per E press in startInteraction; the same N picks the dialog variant and the overlay status-line variant (D-18/D-19)
- [Phase 03]: Plan 02: TV/lamp rects stored true top-left {464,256}/{512,320} — plan literals are world centres of centre-anchored solids; top-left reproduces UI-SPEC badge anchors (same correction as the computer rect)
- [Phase 03]: Plan 02: paused has a single exit path (dismissPaused) removing the blink timer + a scene SHUTDOWN sweep (T-3-04); paused branch snaps dialog box to y=0 after killing a short slide-in
- [Phase 03]: Plan 03: bookshelf/phone rects stored true top-left {336,40}/{92,267} — plan literals {344,72}/{96,270} are world centres of centre-anchored solids; top-left reproduces UI-SPEC badge anchors (344,32)/(96,259) (same correction class as computer/TV/lamp)
- [Phase 03]: Plan 03: a missing overlay slot opens the panel with SIGNAL LOST instead of early-returning — the old silent return left the scene stuck in overlay mode with no panel, so E/Esc could never close (INTR-03 error contract)
- [Phase 03]: Plan 03: frame pointerdown refocuses the open panel so E/Esc close from anywhere in the frame; moving the keydown handler to window would have reopened the close-press re-open race (Phaser window listener shares the target, stopPropagation does not stop same-target listeners)
- [Phase 03]: Plan 03: scene SHUTDOWN handler sweeps timers/tweens, removes the window overlay-close listener, resets mode+gliding, re-enables the body guarded (DisplayList destroys the player first) — WR-02 closed; WR-01 deferred to Phase 8 polish sweep with recorded rationale
- [Phase 03]: Plan 04: READ_HOLD_MS = 1500ms mirrors AUTO_DISMISS_MS; the hold lives inside the existing 'handoff' mode so D-27/D-28/D-29 gating is inherited; a skip still gets the full hold per D-02 precedent
- [Phase 03]: Plan 04: typewriter clock starts at -SLIDE_IN_MS so the dialog box finishes sliding in before any character reveals; the deferred start is shared by all interactables including TV/lamp
- [Phase 03]: Plan 04: user pre-approved the two scoped 03-UI-SPEC.md row edits (handoff table row + Host flow bullet) before writing
- [Phase 03]: Plan 05: `box-sizing: border-box` on `.page` is the root fix for the document scrollbar; no `html`/`body` overflow lock that would mask the sizing defect
- [Phase 03]: Plan 05: keyboard scroll ownership is implemented by focusing the `.content` scroller and stopping propagation of the eight scroll keys on `document` before Phaser's window listener can `preventDefault` them
- [Phase 03]: Plan 05: every hide path releases focus before `aria-hidden=true` — `closePanel()` blurs `.content`, and a `MutationObserver` covers the scene's SHUTDOWN sweep
- [Phase 03]: Plan 05: user pre-approved the scoped 03-UI-SPEC.md Focus-row edit before writing
- [Phase 02]: Verification refresh 2026-11-04 — Nyquist E-1..E-4 accepted as manual-only; contract drift accepted via overrides (scene export alias removed in ee6e8ab, setCurrentRoomFrom seam removed in 2d36f4d); report 17/17 `passed`
- [Phase 04]: Plan 01: `wallShadows` measures corner angles from the nearest-point direction — raw atan2 min/max picks the far-face corners for a wall due west of the light and leaks light through it
- [Phase 04]: Plan 01: every shadow quad rides one accumulated Graphics + one `erase` + one `render`; the DynamicTexture buffer stores the Graphics reference, so per-quad erases under a trailing flush replay the last quad only
- [Phase 04]: Plan 01: `LightLayer` is constructed immediately before `InteractionUI`, so the zoom-1 UI camera's construction-time ignore list keeps the UI full-bright (D-17)
- [Phase 04]: wallShadows emits 5-point polygons (bisector apex at dmax+far) so wide-angle walls stop pool light; angular sector unchanged, doorway-gap cases stay green
- [Phase 04]: Radii retuned to torch 40 / lamp 48 / screen 24 with proportional lobe (offset 20 = r/2) per the user-approved 2026-11-08 D-10/D-20 amendment; POOL_RINGS and TORCH_DT_SIZE deliberately unchanged
- [Phase 04]: Historical 4-tile claims left verbatim in ROADMAP's 04-01 plan-list entry, PLAN.md, and phase-history artifacts; only current docs carry 2.5-tile
- [Phase 04]: Seam collapse shipped as data deletion: Living bands own both seams; office/bedroom seam tuples removed, gaps 16px thick / 48px wide, doorGlide untouched
- [Phase 04]: seamStripAlpha Option A: strips ride the min of their two bordering regionAlphas during a fade (midpoint switch, no-jump 0.7->0.825->0.7); idle = current-room level; ROOM_ZONES stays for roomAt
- [Phase 05]: Plan 01: master-bus mute is a per-frame SoundManager.volume ramp (no tweens, no per-sound bookkeeping); fadeNext runs linear over the bus span so silence lands inside 200 ms
- [Phase 05]: Plan 01: engine.play() returns before the manager while muted — the structural mute gate Plans 02-04 inherit
- [Phase 05]: Plan 01: ambient loops are engine-retained and only paused/resumed (never stopped), on the global SoundManager, so a scene start neither restarts nor kills the bed
- [Phase 05]: Plan 01: Phaser 4.2.1 has no SoundManager.contains, no manager setVolume and no GameObject.setCursor — use cache.audio.exists, the volume accessor, and setInteractive({ cursor })
- [Phase 05]: Plan 01: the stored mute is read back in GateScene.create, before the gate keypress starts the bed — LivingRoomScene's read-back alone runs a scene-step too late
- [Phase 05]: Plan 01: browser-storage duty stays inside src/game/state/mute.ts with a StorageLike injected at the scene boundary; exactly one key, darkfolio:muted
- [Phase 05]: Plan 02: footsteps ride measured position delta in the pre-glide block — one step per 48 px, max one per frame (burst carries the next interval), so glide-carry needs zero special-casing (D-17)
- [Phase 05]: Plan 02: surfaces.ts locates each rug by its FULL centre-anchored decor tuple (colour alone is ambiguous) and converts centre→top-left at module load with a loud throw on contract break — pinned against live rooms.ts in tests
- [Phase 05]: Plan 02: creaks reuse lightFlicker's hash32 (promoted to export, zero logic change); creakDelayMs(seed,index) into [20,45] s with a cumulative creakDueAt walk on litElapsed — one seeding pattern, no live randomness anywhere (D-11)
- [Phase 05]: Plan 02: computer_boot is gated to obj.id === 'computer' at the handoff tween top; bookshelf/phone handoffs stay silent (restraint per CONTEXT specifics)
- [Phase 05]: Plan 02: AUD-02 stays unchecked in REQUIREMENTS.md — three of its six triggers (phone, lamp, TV-static) ship in plans 03/04 which declare the same ID
- [Phase 05]: Plan 03: TV/phone proximity audio and the E-badge share ONE ramp engine — REACH/FULL_DIST/gapDistance/proximityVolumeAt exported from proximity.ts, nearestInRange delegates its distance to gapDistance (T-5-11)
- [Phase 05]: Plan 03: engine.startLoop/stopLoop is the retained-loop API — muted or cache-absent returns null, repeat start returns the live handle (no restart click), stopLoop DESTROYS the instance so the manager's pendingRemove sweep drops it (stop-and-drop, never park)
- [Phase 05]: Plan 03: phone attract-ring is a fixed 6 s TimerEvent with the first burst fired on radius-entry; deterministic by construction, the seeded schedule machinery stays reserved for the random-banded creaks (D-22)
- [Phase 05]: Plan 03: shipped 4.2.1 .d.ts types setVolume/volume only on the concrete sound classes — the LoopHandle structural type with one engine-scoped cast keeps scene handle use cast-free (third instance of the Phaser docs-vs-types gap)
- [Phase 05]: Plan 03: AUD-02 stays unchecked after this plan — footsteps/door/boot/blip/creaks/phone/TV-static are wired; lamp_clack's toggle trigger closes it in plan 04
- [Phase 05]: Plan 04: dialog/toggle split via an isDialogRow type predicate — TS cannot narrow an object through a property &&-guard; the DialogDef intersection parameter keeps un-narrowed call sites compile errors (D-14/T-5-12)
- [Phase 05]: Plan 04: lamp on/off keys = LIGHTS ids = interactable ids ('lamp' renamed 'living-lamp') — id unification instead of a mapping table; the toggle branch holds no visit counter, mode write or movement lock (D-13/D-14)
- [Phase 05]: Plan 04: lamp fade = elapsed factor on the existing refillVeil loop (LAMP_TOGGLE_MS 250), re-targeted from the current factor so mid-fade re-toggles are latest-wins; erase skipped below 0.01 — D-12 amended to lit sources only, flicker parks at zero
- [Phase 05]: Plan 04: bulb darkening is three construction-time 10x10 0x2a2a2a rectangles at depth 18 riding 1 − factor — no per-toggle Graphics rebuild, buildRoom decor untouched (Phase 7 sprite swap surface)
- [Phase 05]: Plan 04: CREDITS.md compiled 1:1 from the manifest chosen: column (12 PENDING rows until the file drop, key triangle 12:12:12); AUD-02 complete with the lamp clack — all six named SFX fire (D-05)
- [Phase 06]: Astro 7 content collections live in src/content.config.ts with glob loader and zod schemas; projects/contact require href, skills omit it
- [Phase 06]: Shared sortEntries helper in src/content/list.ts sorts ascending order then title.localeCompare, copies input, strips order, preserves href
- [Phase 06]: entries.ts reduced to Entry type and CONTACT_NOTE; stub arrays removed once all four sinks read collections
- [Phase 06]: CONTENT-MANIFEST.md records copy tone and enumerates all 16 seed entries as replace-before-verify checklist
- [Phase 06]: Plan 02: phone rect height 10 reaches nightstand front; bedroom-lamp rect is the 8x8 bulb (LIGHTS centre - 4) to stop shadowing the phone approach
