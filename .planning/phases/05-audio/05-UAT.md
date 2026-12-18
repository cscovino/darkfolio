---
status: complete
phase: 05-audio
source: [05-VERIFICATION.md]
started: 2026-11-17T12:30:00Z
updated: 2026-12-18T13:42:04.063Z
---

## Current Test

[testing complete]

## Tests

### 1. Files-dropped audio walkthrough
prereq: Drop the 12 ogg/mp3 pairs per `.planning/phases/05-audio/AUDIO-MANIFEST.md` into `public/assets/audio/` — dropped 2026-11-27 (mp3 pairs still missing)
expected: Boot, press any key, walk, open/close a dialog, let an overlay open and idle beside the TV and the phone — ambient bed audible from the first keypress in every room, never ducking; every SFX (footstep/creak/boot/blip/ring/static) fires on its trigger at sensible levels.
result: pass
reported: "The step audio seems too long — after the player is idle the sound continues for some seconds. The type blip overlaps too much, probably just play the sound in a normal loop. The phone overlaps if the player is near the phone then goes away and comes back. The creaks are weird — they play always when the player stops for a while and then moves."
severity: major
resolved: "199d192 (latest-wins play, blip loop, footstep idle clip) + 57bae08 (final sound pairs) + ecc0b68 (creak level/band); retested pass 2026-12-18"

### 2. Mute state machine at the ear
expected: Press M mid-playback → silence in ~0.2 s → re-press → drone resumes mid-position with exactly one proof-of-life click; rapid toggles stay latest-wins.
result: pass

### 3. No-files silent fallback (runnable today, before any asset drop)
expected: With NO audio files dropped: boot, play through gate → rooms → dialog → overlay, toggle M and the corner icon — everything works silently; dev console shows exactly one `audio: missing …` line per file (≤24 total) and nothing else errors; no icon renders at the gate.
result: pass
note: "12 own `audio: missing` warnings (one per key) as designed; the 12 red 404 network lines are the browser's own log for those missing URLs and cannot be suppressed; favicon.ico 404 is unrelated. Silent play-through, toggles and no gate icon all confirmed during the parked-files run."

### 4. Mute icon corner occlusion + click-through
expected: 60×28 plate at (572,8) stays fully visible outside the CRT scanline area and the dialog box from anywhere; pointer-clickable while the overlay is open; click mutes/un-mutes and repaints the glyphs (paper speaker + waves / dim body + amber X-slash).
result: pass

### 5. Mute persistence across reload
expected: Press M during playback, reload the page, press any key at the gate, walk to the TV corner — house silent from the first Living Room frame; X-slash icon painted on frame one; TV/phone loops stay silent while re-entering radii.
result: pass

### 6. MVP story walk-through
expected: Explore the three rooms as a visitor: ambient from boot, contextual SFX on every interaction (door glide, computer dialog, TV, phone answer, lamp toggle), M or the icon silences it, reload keeps the choice.
result: pass

## Summary

total: 6
passed: 6
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

```yaml
- gap_id: G-05-1
  truth: "Every SFX fires on its trigger at sensible levels without stacked tails (Test 1)"
  status: resolved
  resolved_by: [199d192, 57bae08, ecc0b68]
  resolved_at: 2026-12-18
  reason: "User reported (2026-11-27): footstep tail outlasts the walk; type_blip stacks per char; phone ring overlaps on radius re-entry; creaks perceived at stop-to-move"
  severity: major
  test: 1
  artifacts:
    - src/game/systems/Audio.ts
    - src/game/scenes/LivingRoomScene.ts
    - public/assets/audio/sfx/footstep_soft.ogg
    - public/assets/audio/sfx/footstep_hard.ogg
    - public/assets/audio/sfx/phone_ring.ogg
    - public/assets/audio/sfx/type_blip.ogg
  missing:
    - "code: one-shot play stacked duplicate instances — fixed 199d192 (latest-wins per key, stopKey, blip as retained loop, footstep idle clip)"
    - "asset: footstep_soft.ogg is 89479s (corrupt), footstep_hard 2.36s, phone_ring 8.5s, type_blip 8.4s — AUDIO-MANIFEST.md contracts 1.5s/1.5s/2-3s/1.5s; re-pick or trim"
    - "asset: creak timing is pure house-clock in code; the stop-to-move perception traces to the long first-step file — re-confirm after asset swaps"
    - "bookkeeping: mp3 pairs not dropped; manifest chosen: rows empty; CREDITS.md still 12 PENDING"
```

*(Tests 2-6 remain human_verification backstops per the D-04/WINDOWS #10 standing constraint)*
