---
phase: "06"
slug: "content-integration"
status: verified
threats_open: 0
asvs_level: 1
created: "2026-12-18"
---

# Phase 06 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| repo-authored Markdown frontmatter → content-layer build | Entry fields are build-time data committed in the repo; zod schema validation rejects missing/wrong-typed fields at build | Repo source strings (maintainer-authored) |
| collection `href` values → `<a href>` in ContentList | Links render as Astro auto-escaped attributes with existing `target="_blank" rel="noopener noreferrer"` | Maintainer-authored URL literals |
| content data → rendered HTML | Astro expressions are auto-escaped; no HTML/script injection from entry strings; no Markdown bodies are rendered (no `render()` call) | Public portfolio copy |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-6-01 | Tampering | `src/content.config.ts` schema validation of entry frontmatter | low | mitigate | `projects`/`contact` schemas require string `title`/`description`, string `href`, numeric `order`; `skills` requires `title`/`description`/numeric `order` — missing/wrong-typed fields fail `astro check`/build | closed |
| T-6-02 | Tampering | Entry strings and `href` rendered in `ContentList.astro` | low | mitigate | Astro auto-escapes expressions; `href` renders inside existing `<a target="_blank" rel="noopener noreferrer">`; repo-authored source only, no runtime input, no Markdown body rendering | closed |
| T-6-03 | Information Disclosure | Content collection entries | low | accept | Entries are intentionally public portfolio content; placeholders only, no secrets or private data | closed (accepted) |
| T-6-SC | Tampering | npm/pip/cargo installs | high | accept | Zero package installs this phase — content layer, zod, and glob loader ship with installed `astro` 7.3.8; `package.json`/lockfile unchanged | closed (accepted) |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-6-01 | T-6-03 | Entries are intentionally public portfolio content; no secrets or private data | project owner (plan disposition) | 2026-12-18 |
| R-6-02 | T-6-SC | No package installs this phase — Astro content layer/zod/glob ship with installed `astro` 7.3.8 | project owner (plan disposition) | 2026-12-18 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-18 | 4 | 4 | 0 | execute-phase orchestrator (L1 grep-depth, State B reconstruction) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-18
