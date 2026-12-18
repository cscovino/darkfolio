---
schema_version: 1
open_count: 10
waived_count: 0
fixed_count: 2
total_count: 12
last_updated: 2026-11-17T11:33:02.446Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 03 | deviation | src/game/data/interactables.ts |  | Plan's literal computer rect {520,30} is the centre of centre-anchored solids[1]; stored true top-left {510,23} to reproduce UI-SPEC badge anchor (520,15) and 15px desk gap | open |  | 2026-10-23T08:48:26.001Z |  |
| 2 | 03 | deviation | src/game/systems/dialog.test.ts |  | Plan-authored task1/task2 overlap: dialog behavior tests + E/Esc skip shipped in task 1; task 2 delivered setReveal guard + mode-form gate; stateAfterTyping(false)/paused wired by plan 02 | open |  | 2026-10-23T08:48:26.629Z |  |
| 3 | 03 | deviation | .planning/phases/03-interaction/03-01-SUMMARY.md |  | Executor model substituted (environment gate); init declares anthropic/claude-sonnet-5, sanctioned swap recorded in SUMMARY | open |  | 2026-10-23T08:48:27.254Z |  |
| 4 | 03 | stub | src/game/data/interactables.ts |  | lamp TOGGLE verb is placeholder wording — no lamp toggling built this phase (anticipates Phase 5) | fixed |  | 2026-10-23T09:05:58.542Z | 2026-11-17T11:33:02.446Z |
| 5 | 03 | stub | src/pages/contact.astro | 42 | placeholder contact handles hello@example.com / github.com/example / linkedin.com/in/example pending real URLs | open |  | 2026-10-23T09:37:48.259Z |  |
| 6 | 03 | stub | src/components/GameOverlay.astro | 128 | overlay contact slot ships same placeholder handles as src/pages/contact.astro | open |  | 2026-10-23T09:37:48.909Z |  |
| 7 | 03 | deviation | src/game/scenes/GameScene.ts |  | WR-01 deferred to Phase 8: GameScene window keydown listeners not disposed on scene shutdown (dormant until a second input-owning scene exists) | open |  | 2026-10-23T09:37:49.538Z |  |
| 8 | 05 | unrun-verify | src/game/scenes/GateScene.ts |  | 05-01 audible backstops unrun: no audio files on disk, so bed/fade/mid-position/silent-reload need a human browser pass after the AUDIO-MANIFEST drop | open |  | 2026-11-17T10:24:46.188Z |  |
| 9 | 05 | stub | .planning/phases/05-audio/AUDIO-MANIFEST.md |  | chosen: column empty on all 12 rows (D-02: the user picks source + license; CREDITS.md in 05-04 compiles from it) | open |  | 2026-11-17T10:24:46.871Z |  |
| 10 | 05 | unrun-verify | src/game/scenes/LivingRoomScene.ts |  | 05-02 audible backstops (D8/D9) unrun: no audio files on disk — step cadence, rug flip, glide steps, creak-on-departure, boot sync, tick pulse and idle creaks need the browser pass after the AUDIO-MANIFEST drop | open |  | 2026-11-17T10:42:20.037Z |  |
| 11 | 05 | stub | src/game/systems/Audio.ts |  | lamp_clack toggle trigger not wired yet — AUD-02's last SFX hook, delivered by plan 05-04 | fixed |  | 2026-11-17T11:08:38.952Z | 2026-11-17T11:33:01.768Z |
| 12 | 05 | unrun-verify | src/game/scenes/LivingRoomScene.ts |  | proximity loops browser backstop (static ramp, ring cadence) needs AUDIO-MANIFEST files dropped | open |  | 2026-11-17T11:08:39.603Z |  |

````json
[
  {
    "id": 1,
    "kind": "deviation",
    "phase": "03",
    "file": "src/game/data/interactables.ts",
    "line": null,
    "description": "Plan's literal computer rect {520,30} is the centre of centre-anchored solids[1]; stored true top-left {510,23} to reproduce UI-SPEC badge anchor (520,15) and 15px desk gap",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-23T08:48:26.001Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 2,
    "kind": "deviation",
    "phase": "03",
    "file": "src/game/systems/dialog.test.ts",
    "line": null,
    "description": "Plan-authored task1/task2 overlap: dialog behavior tests + E/Esc skip shipped in task 1; task 2 delivered setReveal guard + mode-form gate; stateAfterTyping(false)/paused wired by plan 02",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-23T08:48:26.629Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 3,
    "kind": "deviation",
    "phase": "03",
    "file": ".planning/phases/03-interaction/03-01-SUMMARY.md",
    "line": null,
    "description": "Executor model substituted (environment gate); init declares anthropic/claude-sonnet-5, sanctioned swap recorded in SUMMARY",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-23T08:48:27.254Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 4,
    "kind": "stub",
    "phase": "03",
    "file": "src/game/data/interactables.ts",
    "line": null,
    "description": "lamp TOGGLE verb is placeholder wording — no lamp toggling built this phase (anticipates Phase 5)",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-10-23T09:05:58.542Z",
    "resolved_at": "2026-11-17T11:33:02.446Z",
    "milestone": "v1.0"
  },
  {
    "id": 5,
    "kind": "stub",
    "phase": "03",
    "file": "src/pages/contact.astro",
    "line": 42,
    "description": "placeholder contact handles hello@example.com / github.com/example / linkedin.com/in/example pending real URLs",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-23T09:37:48.259Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 6,
    "kind": "stub",
    "phase": "03",
    "file": "src/components/GameOverlay.astro",
    "line": 128,
    "description": "overlay contact slot ships same placeholder handles as src/pages/contact.astro",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-23T09:37:48.909Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 7,
    "kind": "deviation",
    "phase": "03",
    "file": "src/game/scenes/GameScene.ts",
    "line": null,
    "description": "WR-01 deferred to Phase 8: GameScene window keydown listeners not disposed on scene shutdown (dormant until a second input-owning scene exists)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-23T09:37:49.538Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 8,
    "kind": "unrun-verify",
    "phase": "05",
    "file": "src/game/scenes/GateScene.ts",
    "line": null,
    "description": "05-01 audible backstops unrun: no audio files on disk, so bed/fade/mid-position/silent-reload need a human browser pass after the AUDIO-MANIFEST drop",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-17T10:24:46.188Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 9,
    "kind": "stub",
    "phase": "05",
    "file": ".planning/phases/05-audio/AUDIO-MANIFEST.md",
    "line": null,
    "description": "chosen: column empty on all 12 rows (D-02: the user picks source + license; CREDITS.md in 05-04 compiles from it)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-17T10:24:46.871Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 10,
    "kind": "unrun-verify",
    "phase": "05",
    "file": "src/game/scenes/LivingRoomScene.ts",
    "line": null,
    "description": "05-02 audible backstops (D8/D9) unrun: no audio files on disk — step cadence, rug flip, glide steps, creak-on-departure, boot sync, tick pulse and idle creaks need the browser pass after the AUDIO-MANIFEST drop",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-17T10:42:20.037Z",
    "resolved_at": null,
    "milestone": "v1.0"
  },
  {
    "id": 11,
    "kind": "stub",
    "phase": "05",
    "file": "src/game/systems/Audio.ts",
    "line": null,
    "description": "lamp_clack toggle trigger not wired yet — AUD-02's last SFX hook, delivered by plan 05-04",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-11-17T11:08:38.952Z",
    "resolved_at": "2026-11-17T11:33:01.768Z",
    "milestone": "v1.0"
  },
  {
    "id": 12,
    "kind": "unrun-verify",
    "phase": "05",
    "file": "src/game/scenes/LivingRoomScene.ts",
    "line": null,
    "description": "proximity loops browser backstop (static ramp, ring cadence) needs AUDIO-MANIFEST files dropped",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-11-17T11:08:39.603Z",
    "resolved_at": null,
    "milestone": "v1.0"
  }
]
````
