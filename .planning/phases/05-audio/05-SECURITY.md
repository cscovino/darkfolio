---
phase: "05"
slug: "audio"
status: verified
threats_open: 0
asvs_level: 1
created: "2026-11-17"
---

# Phase 05 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> L1 grep-depth short-circuit: register authored at plan time, all mitigations evidenced in
> SUMMARY threat-flag sweeps ("no threat flags" across 05-01..05-04).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| `localStorage['darkfolio:muted']` | Reader's own tab, single-bit preference | Visitor-controlled; hostile value can at most silence/un-silence own tab |
| User-dropped media → asset tree | Files arrive at fixed `public/assets/audio/` paths per AUDIO-MANIFEST.md | Opaque media, data not code, never eval/URL-built |
| Preload URL construction | 12 static same-origin string literals in GateScene.ts | No parameter/event/stored value reaches a loader URL |
| Autoplay policy | Single start site = gate `once('keydown')` callback (D-09) | Gesture → audio engine only; negative grep forbids direct SoundManager calls |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-5-01 | Tampering | mutedFromStorage / boot read-back | low | mitigate | Exact-match parse ("1" only); null/garbage/throwing getItem → un-muted, no throw; `mute.test.ts` pins every case | closed |
| T-5-02 | Information Disclosure | `darkfolio:muted` storage write | low | accept | Single-bit preference, visitor's own browser, no PII/game state (D-16 confinement + grep gate) | closed |
| T-5-03 | Denial of Service | GateScene.preload of 24 audio files | medium | mitigate | D-01 budgets per manifest row (~4 MB set); D-04 silent fallback + loaderror warn; no retry machinery | closed |
| T-5-04 | Tampering | preload URL construction | low | mitigate | Static literals only, same-origin; negative grep gate green (05-01 SUMMARY) | closed |
| T-5-05 | Elevation of Privilege | autoplay-policy circumvention | low | mitigate | Single pre-gesture-absent start site; engine-only sound access enforced by negative grep | closed |
| T-5-06 | Denial of Service | per-frame audio math | low | mitigate | O(1)/frame hooks, zero allocation beyond play(); step counter single-subtract (05-02 SUMMARY) | closed |
| T-5-07 | Tampering | rug-rect coordinate conversion drift | low | mitigate | `surfaces.test.ts` asserts converted rects against live rooms.ts tuples — silent flip fails CI | closed |
| T-5-08 | Repudiation | unseeded audio scheduling divergence | low | mitigate | One shared hash32 mix; `creaks.test.ts` pins seed→sequence; negative randomness/clock grep green across src/game | closed |
| T-5-09 | Denial of Service | retained-loop / burst-timer leak | medium | mitigate | startLoop idempotence unit-tested; handle null + destroy() on radius exit (deviation 1 verified against pinned Phaser source); SHUTDOWN timer sweep; call-site cap grep | closed |
| T-5-10 | Elevation of Privilege | WebAudio autoplay violation from loops | low | mitigate | Proximity audio only inside post-gesture LivingRoomScene; cache-absent → null, never throws | closed |
| T-5-11 | Tampering | badge-reach vs audio-reach drift | low | mitigate | Both read the SAME exported REACH + gapDistance off the same INTERACTABLES rows; `proximity.test.ts` pins | closed |
| T-5-12 | Tampering | optional-field ripple on dialog-bearing objects | medium | mitigate | Intersection-narrowed startInteraction param → un-narrowed call is a compile error; co-presence invariant test-pinned (type-predicate adaptation per 05-04 deviation 1) | closed |
| T-5-13 | Denial of Service | per-toggle pool fade + bulb overlays | low | mitigate | Fade rides existing per-frame loop as a multiply; overlays created once at construction; destroy() reaps | closed |
| T-5-14 | Repudiation | CC-BY attribution obligations on media | medium | mitigate | CREDITS.md compiled 1:1 from manifest chosen: column; 12⇄12⇄12 key-consistency gate green; three-site source restriction (D-03) | closed |
| T-5-15 | Spoofing | stale 'lamp' id references after rename | low | mitigate | id unification; stale-'lamp' grep sweep clean; incrementVisit('lamp') unreachable by construction | closed |
| T-5-SC | Tampering | dependency installs | high | accept | Zero package installs in the phase (phaser 4.2.1 pinned, AGENTS.md tech-stack lock); user-dropped media enters only under public/assets/audio/ | closed |

*Status: open · closed · open — below high threshold (non-blocking)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| A-05-1 | T-5-02 | Persisted surface is one visitor-owned single-bit preference; nothing sensitive to leak | Plan frontmatter (05-01 threat register) | 2026-11-17 |
| A-05-2 | T-5-SC | No installs this phase; media files are reviewed human inputs, not code | Plan convention rows (all 4 plans) | 2026-11-17 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-17 | 16 | 16 | 0 | orchestrator (L1 short-circuit; auditor skipped per asvs_level 1 rule) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-17
