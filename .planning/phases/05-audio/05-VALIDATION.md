---
phase: "05"
slug: "audio"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-17"
---

# Phase 05 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Reconstructed post-execution from PLAN verify blocks + SUMMARY evidence (State B).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (^5.x, co-located `*.test.ts`) |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `pnpm exec vitest run src/game/systems/<module>.test.ts` (per-task targeted) |
| **Full suite command** | `pnpm exec vitest run` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** targeted `vitest run` of the task's test files (every task carries an `<automated>` verify)
- **After every plan wave:** full suite (`pnpm exec vitest run`) + `pnpm build`
- **Before `/gsd-verify-work`:** full suite must be green
- **Max feedback latency:** ~10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 1 | AUD-01, AUD-03 | T-5-01..05 | storage confined to mute.ts; no runtime-built URLs | unit + grep gates | `pnpm test` + gate greps (SUMMARY: 12/12 green) | ✅ | ✅ green |
| 05-01-02 | 01 | 1 | AUD-03 | T-5-01..05 | single interactive surface on zoom-1 layer | unit + grep gates | `vitest run src/game/state/mute.test.ts` + gates | ✅ | ✅ green |
| 05-02-01 | 02 | 2 | AUD-02 | T-5-06..08 | deterministic steps (no Math.random/Date.now) | unit (TDD RED→GREEN) | `vitest run src/game/systems/footsteps.test.ts src/game/systems/surfaces.test.ts` | ✅ | ✅ green |
| 05-02-02 | 02 | 2 | AUD-02 | T-5-06..08 | single door_creak per glide; engine-only sound access | unit (TDD) | `vitest run src/game/systems/dialog.test.ts` + edge greps | ✅ | ✅ green |
| 05-02-03 | 02 | 2 | AUD-02 | T-5-06..08 | seeded sparse creaks, deterministic | unit (TDD) | `vitest run src/game/systems/creaks.test.ts src/game/systems/lightFlicker.test.ts` | ✅ | ✅ green |
| 05-03-01 | 03 | 3 | AUD-02 | T-5-07, T-5-09..11 | loop leak closed via destroy() on stopLoop | unit (TDD) | `vitest run src/game/systems/proximity.test.ts` | ✅ | ✅ green |
| 05-03-02 | 03 | 3 | AUD-02 | T-5-07, T-5-09..11 | timer sweep on SHUTDOWN | grep gates + unit | phone-ring cadence gates + `pnpm test` | ✅ | ✅ green |
| 05-04-01 | 04 | 4 | AUD-02 | T-5-04, T-5-12..15 | lamps state in-memory, no storage | unit (TDD) | `vitest run src/game/state/lamps.test.ts src/game/data/interactables.test.ts` | ✅ | ✅ green |
| 05-04-02 | 04 | 4 | AUD-02 | T-5-04, T-5-12..15 | fade window-elapsed clear | unit + grep gates | `vitest run src/game/systems/lighting.test.ts src/game/data/rooms.test.ts` | ✅ | ✅ green |
| 05-04-03 | 04 | 4 | AUD-02 | T-5-04, T-5-12..15 | credits compiled 1:1 from manifest | manifest triangle grep (12⇄12⇄12) | key⇄manifest⇄preload cross-check | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Phase-wide final run: 185 tests / 16+ files green, `astro check` 0 errors, `astro build` clean (2026-11-17, post-wave-4 orchestrator gate).

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements — vitest already configured; every plan authored its own test files alongside implementation.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Audible half of every audio behavior (bed at first press, ~0.2 s fade to silence, footstep cadence, TV ramp smoothness, phone ring rhythm, lamp clack) | AUD-01/02/03 | Requires the 12 `.ogg`/`.mp3` pairs from `AUDIO-MANIFEST.md` dropped into `public/assets/audio/` — code ships silent-but-correct fallback until then (WINDOWS #10) | `pnpm dev` → drop files → confirm each sound by ear + icon legibility/click-through at zoom 4 |
| Gate-press + `M` keydown listener ordering | AUD-01, AUD-03 | Phaser window listener sequence is browser-only proof | At the gate, press the boot key then M quickly; ambient must start and mute in any order |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify commands
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none)
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-17 (reconstructed post-execution; audible manual items tracked in WINDOWS #10)
