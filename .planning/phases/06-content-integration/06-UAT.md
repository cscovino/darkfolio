---
status: complete
phase: 06-content-integration
source: [06-VERIFICATION.md]
started: 2026-12-18T18:58:00Z
updated: 2026-12-18T18:45:09.577Z
---

## Current Test

[testing complete]

## Tests

### 1. Browser walkthrough and live Markdown edit reload
expected: All three standalone routes render their collection entries; each overlay slot shows the same entries as its standalone route with working vertical keyboard scroll, E/Esc close, and external link targets; a Markdown edit appears in both the standalone route and overlay after reload.
result: issue
reported: "the phone has no action only sound"
severity: major

## Summary

total: 1
passed: 0
issues: 1
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-06-1
  truth: "Each overlay slot shows the same entries as its standalone route with working vertical keyboard scroll, E/Esc close, and external link targets"
  status: resolved
  resolved_by: 06-02-PLAN.md
  resolved_at: 2026-12-18
  reason: "User reported: the phone has no action only sound"
  severity: major
  test: 1
  root_cause: "The bedroom-lamp interactable rect {120,264,16,16} added in Phase 5 shadows the phone row {92,267,8,6} in nearestInRange because bedroom solids force every reachable player spot within phone REACH below/right of the phone, where the lamp gap is strictly smaller; E invokes toggleLampPress instead of startInteraction(phone), while the independent attract ring still plays phone_ring."
  artifacts:
    - path: "src/game/data/interactables.ts"
      issue: "bedroom-lamp interactable rect shadows the phone in nearestInRange"
    - path: "src/game/data/rooms.ts"
      issue: "bedroom solids constrain player approach to the phone"
    - path: "src/game/systems/proximity.ts"
      issue: "nearestInRange strict-gap selection has no dialog/overlay priority"
    - path: "src/game/scenes/LivingRoomScene.ts"
      issue: "E branch toggles bedroom-lamp instead of starting the phone interaction"
  missing:
    - "Make the phone selectable again near its Bedroom spot (reposition/shrink bedroom-lamp hit rect or adjust phone/lamp rect or nearest selection) while keeping the lamp toggle usable"
    - "Update interactables.test.ts contract for the bedroom-lamp rect if the rect changes"
  debug_session: .planning/debug/phone-no-action-only-sound.md
