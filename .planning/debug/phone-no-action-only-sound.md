---
status: diagnosed
trigger: "Investigate issue: phone-no-action-only-sound — In the browser, the Phone interactable in the Bedroom plays only a sound and performs no action (it should open the CRT contact overlay / contact view like the Computer and Bookshelf do)."
created: 2026-12-18T18:30:00Z
updated: 2026-12-18T18:42:00Z
---

## Current Focus
<!-- OVERWRITE on each update - reflects NOW -->

hypothesis: "The Phone interactable is never selected by nearestInRange because the bedroom-lamp toggle row (added in Phase 5) is strictly closer to every physically reachable player position within Phone reach; pressing E therefore runs toggleLampPress on bedroom-lamp (lamp_clack) instead of startInteraction(phone), while the phone attract-ring still plays phone_ring on proximity."
test: "Exhaustive geometry scan over all non-colliding 32x32 player positions in the bedroom using the exact settled solids/walls, interactable rects, and the production nearestInRange gap math."
expecting: "0 positions where phone is nearest or tied-nearest; all positions within phone REACH have bedroom-lamp at a strictly smaller gap."
next_action: "Diagnosis complete — return root cause (diagnose-only mode, no fix applied)."

reasoning_checkpoint:
  hypothesis: "bedroom-lamp interactable rect {120,264,16,16} shadows phone rect {92,267,8,6}: the bed solid (x 32..80), top wall (y 240..256), nightstand solid (x 86..106, y 266..286) and bedroom-lamp's own solid (x 123..133, y 275..285) force every standable spot near the phone to be below or to its right, where the 16x16 lamp rect's gapDistance is strictly smaller than the phone's; nearestInRange picks the lamp, so E invokes toggleLampPress (lamp_clack, no dialog/overlay) and the independent attract-ring block still plays phone_ring within REACH."
  confirming_evidence:
    - "Exhaustive scan of 36,118 non-colliding player positions in the bedroom: 848 are within REACH=32 of the phone; phone is nearest at 0 of them, bedroom-lamp is nearest at all 848."
    - "LivingRoomScene.update lines 369-377: single `near = nearestInRange(...)` drives badge and E; if isDialogRow false (bedroom-lamp has no dialog fields) it calls toggleLampPress, which plays lamp_clack and toggles light, never startInteraction(phone)."
    - "LivingRoomScene.update lines 285-297: phone attract ring starts on phoneDist <= REACH independent of nearestInRange, so phone_ring sounds while player stands by the phone — matching 'only sound'."
    - "interactables.ts: phone rect {92,267,8,6} vs bedroom-lamp rect {120,264,16,16}; proximity.ts nearestInRange skips only gap > REACH and picks strictly smallest hypot(gap.x, gap.y), no priority/tie win for phone."
  falsification_test: "If any reachable non-colliding player position within 32px of the phone had phone gapDistance strictly less than bedroom-lamp's, phone would be selectable and this hypothesis would be false; the scan found 0 such positions."
  fix_rationale: "Fixing the bedroom-lamp hit rect/placement (or nearest selection) restores a selectable phone; changing phone/overlay wiring is unnecessary because those paths are intact."
  blind_spots: "Static geometry + code trace, not live browser run; also did not check whether any pending camera/input quirk changes standing positions, but the collision map is deterministic."
  candidate_causes:
    - "code/data: bedroom-lamp interactable rect {120,264,16,16} added in interactables.ts (Phase 5) overlaps phone's only accessible approach lanes under nearestInRange's strict gap math"
    - "environment/gameplay: surrounding bedroom solids (bed, top wall, nightstand, lamp solid) constrain player standing positions so lamp always has smaller axis gaps than the phone"
  and_gate: "yes — both the lamp rect addition and the bedroom obstacle geometry are required: lamp alone on open floor could be avoided; obstacles alone without lamp would let phone be nearest from below."

## Symptoms
<!-- Written during gathering, then IMMUTABLE -->

expected: Walking to the Phone in the Bedroom and pressing E opens the CRT overlay showing the contact collection entries (same as /contact), with E/Esc close and scrolling working.
actual: "the phone has no action only sound"
errors: None reported
reproduction: Test 1 in UAT — run pnpm dev, enter the game, walk to the Phone in the Bedroom, press E.
started: Discovered during UAT

## Eliminated
<!-- APPEND only - prevents re-investigating -->

- hypothesis: "Phone interactable row is missing dialogPool/overlay or maps to the wrong overlay slot"
  evidence: "interactables.ts:57-73 has speakerTag '[PHONE]', overlay '/contact', dialogPool and statusPool; interactables.test.ts pins phone -> '/contact'; GameOverlay.astro has data-page='contact' slot. The phone row is fully wired for dialog + overlay."
  timestamp: 2026-12-18T18:40:00Z

- hypothesis: "GameOverlay.astro fails to open the contact slot / script broken by Phase 6 content changes"
  evidence: "GameOverlay.astro script untouched by Phase 6 (frontmatter only changed), contact slot and getCollection('contact') present; no phone-specific difference from computer/bookshelf in the overlay script or event path."
  timestamp: 2026-12-18T18:40:00Z

- hypothesis: "Phone dialog/typing/handoff state machine fails only for phone"
  evidence: "startInteraction/handoffToOverlay have no phone-specific branch except an extra phone_ring play at line 440; stateAfterTyping(obj.overlay !== undefined) yields 'handoff' for phone just like computer/bookshelf. Phone is simply never passed to startInteraction."
  timestamp: 2026-12-18T18:41:00Z

- hypothesis: "Phone is out of reach due to wrong rect/solid coordinates"
  evidence: "Phone rect {92,267,8,6} exactly matches the phone solid [96,30,8,6] with BEDROOM_ORIGIN (0,240) (centre -> top-left), and 848 valid standing positions are within REACH; reach works."
  timestamp: 2026-12-18T18:41:00Z

## Evidence
<!-- APPEND only - facts discovered -->

- timestamp: 2026-12-18T18:38:00Z
  checked: src/game/data/interactables.ts, src/game/scenes/LivingRoomScene.ts, src/game/systems/dialog.ts, src/game/systems/proximity.ts
  found: "Phone row is complete (overlay '/contact', dialog/status pools); startInteraction plays phone_ring for phone then shows dialog; finishTyping -> handoff -> overlay event uses obj.overlay '/contact'. No obvious phone-specific defect in the interaction chain."
  implication: "Defect likely in which interactable is selected near the phone, or in reachability/geometry."

- timestamp: 2026-12-18T18:39:00Z
  checked: BEDROOM_LAYOUT walls/solids (origin y=240) vs INTERACTABLES phone/bedroom-lamp rects
  found: "Bedroom solids: bed x32..80 y256..336; nightstand x86..106 y266..286; phone solid x92..100 y267..273; lamp base solid x123..133 y275..285; top wall y240..256. Phone rect {92,267,8,6}; bedroom-lamp rect {120,264,16,16} sits 20px to the right."
  implication: "Player (32x32 body) can only stand below or right of the nightstand/phone; those spots are also within lamp's closer/larger rect."

- timestamp: 2026-12-18T18:40:00Z
  checked: exhaustive scan of all non-colliding player body positions in bedroom (px 16..304, py 256..464) vs nearestInRange gap math
  found: "36,118 valid positions; 848 within REACH=32 of phone; phone strictly nearest in 0; bedroom-lamp nearest in all 848."
  implication: "Causes nearestInRange to always return bedroom-lamp when standing at the phone, so E calls toggleLampPress (lamp_clack) instead of startInteraction(phone)."

- timestamp: 2026-12-18T18:40:00Z
  checked: LivingRoomScene.update lines 285-297 (attract ring) and 369-377 (E branch)
  found: "Attract ring uses gapDistance(phoneDef.rect, audioBody) <= REACH independently of nearest and queues phone_ring; the E branch uses nearestInRange and if !isDialogRow -> toggleLampPress (bedroom-lamp has no dialog fields)."
  implication: "While standing at the phone the player hears phone_ring from attract/proximity and E produces only lamp_clack/toggle — matching 'no action only sound'; the CRT contact overlay is never triggered."

## Resolution
<!-- OVERWRITE as understanding evolves -->

root_cause: "The bedroom-lamp interactable row ({x:120,y:264,w:16,h:16}, added in Phase 5 alongside the other lamp toggles) shadows the Phone row ({x:92,y:267,w:8,h:6}) in nearestInRange. The phone is boxed in by bedroom solids — bed (x 32..80), top wall (y 240..256), nightstand (x 86..106, y 266..286) — and the lamp base solid, so every non-colliding player position within REACH=32 of the phone is on its right or below it, where the larger lamp rect has a strictly smaller gapDistance. Exhaustive scan: 848 valid in-reach positions, phone nearest 0 times, bedroom-lamp nearest 848 times. Pressing E therefore hits the non-dialog toggle branch -> toggleLampPress('bedroom-lamp') (lamp_clack, no dialog/overlay), while the independent proximity attract ring at LivingRoomScene.ts:285-297 still plays phone_ring — so the phone 'has no action, only sound'."
fix: "Not applied — diagnose-only mode. Fix direction: make the phone selectable again — e.g. shrink/reposition the bedroom-lamp interactable rect away from the phone approach lanes (note interactables.test.ts pins bedroom-lamp rect to LIGHTS centre −8, so update that test contract too), give the phone a reachable nearest position (adjust phone/lamp hit rects), or add nearest-selection behavior that prefers the dialog/overlay object when the player is within phone reach; keep GameOverlay/interactable data wiring untouched."
verification: "Static geometry proof + productive nearestInRange arithmetic scan; no live browser reproduction this session."
files_changed: []
