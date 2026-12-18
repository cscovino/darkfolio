---
phase: 05
review: 05-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "Badge gate and proximity-loop gate use different reach norms — parity comment is false in the diagonal band"
  - id: WR-02
    severity: warning
    disposition: open
    title: "SHUTDOWN sweep nulls `tvLoop` but leaves `phoneBurstTimer` dangling — attract ring can never re-arm after a shutdown/restart"
  - id: WR-03
    severity: warning
    disposition: open
    title: "`startLoop`'s `pendingRemove` guard defends a state no production call path can create (necessity: impossible-state guard)"
  - id: IN-01
    severity: info
    disposition: open
    title: "`creakDelayMs` can never produce the band's upper bound; the test asserting `≤ CREAK_MAX_MS` is vacuous at the edge"
  - id: IN-02
    severity: info
    disposition: open
    title: "`AudioManager.isLoopPlaying`/`muted` and `LoopHandle.stop` are production-dead API surface (necessity: generality without instantiation)"
open: 5
total: 5
unparsed: 3
recorded: 2026-11-17T12:14:09.768Z
---

# Phase 05: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
