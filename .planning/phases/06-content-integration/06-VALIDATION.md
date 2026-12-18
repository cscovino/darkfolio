---
phase: "06"
slug: "content-integration"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-18"
---

# Phase 06 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Reconstructed post-execution from PLAN verify blocks + SUMMARY evidence (State B).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (co-located `*.test.ts`) |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `pnpm exec vitest run src/content/list.test.ts` |
| **Full suite command** | `pnpm exec vitest run` |
| **Estimated runtime** | ~8 seconds |

---

## Sampling Rate

- **After every task commit:** targeted `vitest run` + plan grep gates + `pnpm format && pnpm exec astro check && pnpm build`
- **After every plan wave:** full suite (`pnpm test`) + `pnpm build`
- **Before `/gsd-verify-work`:** full suite must be green
- **Max feedback latency:** ~10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 06-01-01 | 01 | 1 | CONT-01 | T-6-01..02 | build-time zod schema rejects malformed frontmatter; hrefs are auto-escaped with `rel="noopener noreferrer"` | unit + build/HTML parity + grep gates | `pnpm exec vitest run src/content/list.test.ts` + `pnpm test` + `astro check` + `pnpm build` + wiring greps | ✅ | ✅ green |
| 06-01-02 | 01 | 1 | CONT-02 | T-6-01..02 | skills schema omits `href` (no anchors); shared sorter strips `order` | build/HTML parity + grep gates | `pnpm test` + `astro check` + `pnpm build` + skill-count/no-href/wiring greps | ✅ | ✅ green |
| 06-01-03 | 01 | 1 | CONT-03 | T-6-01..02 | contact schema requires `href`; only Email/GitHub/LinkedIn; note preserved; stub arrays removed | build/HTML parity + grep gates | `pnpm test` + `astro check` + `pnpm build` + contact wiring/note/HTML parity greps | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Phase-wide final run: 188 tests / 18 files green, `astro check` 0 errors, `pnpm build` clean (2026-12-18, post-wave-1 orchestrator gate).

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements — vitest already configured; `src/content/list.test.ts` authored alongside the shared sorter.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Browser overlay parity (Computer/Bookshelf/Phone open, scroll, link target, E/Esc close) and live Markdown edit reload in both views | CONT-01, CONT-02, CONT-03 | Rendered interaction + browser reload behavior is browser-only proof | `pnpm dev` → `/darkfolio/projects`, `/skills`, `/contact` render entries; walk to each interactable in the house and confirm the CRT overlay shows the same entries with unchanged scroll/close/link behavior; edit a Markdown entry and reload to see it in both views |
| Real portfolio content replacement before verify-work | CONT-01, CONT-02, CONT-03 | Seed copy is user-editable per `CONTENT-MANIFEST.md`; replacement is a human decision | Edit `src/content/{projects,skills,contact}/*.md` frontmatter per the checklist rows; rebuild/reload |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none)
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-18 (reconstructed post-execution; browser/manual items tracked for verify-work)
