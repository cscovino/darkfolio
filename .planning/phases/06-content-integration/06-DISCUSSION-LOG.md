# Phase 6: Content Integration - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-18
**Phase:** 6-content-integration
**Areas discussed:** Real vs placeholder content, Entry fields & layout, Collection shape & ordering, Copy tone

---

## Real vs placeholder content

| Option | Description | Selected |
|--------|-------------|----------|
| I'll provide real details now | User pastes real projects, skills, and contact links; entries are authored from them. | |
| Manifest + fill before verify (Recommended) | Collections ship with realistic stand-ins plus a manifest listing values to replace; user drops in real details before verification. | ✓ |
| Agent drafts, edit in UAT | Agent authors polished realistic content; user edits markdown during UAT. | |
| Keep fictional stand-ins | Move current fictional entries into collections unchanged; real data deferred. | |

**User's choice:** Manifest + fill before verify (Recommended)
**Notes:** Execution is never blocked on real details; mirrors Phase 5's audio-manifest precedent.

| Option | Description | Selected |
|--------|-------------|----------|
| Edit Markdown + manifest checklist (Recommended) | Manifest lists every entry/field to replace; user edits the Markdown files directly before verification; no apply step. | ✓ |
| Fill manifest, agent applies | User fills a `chosen:` column; an execution task copies values into Markdown entries. | |
| Real details in chat/planning | User supplies details in conversation; executor authors entries from them. | |

**User's choice:** Edit Markdown + manifest checklist (Recommended)
**Notes:** Manifest is a checklist only — the Markdown entries are the source of truth.

---

## Entry fields & layout

| Option | Description | Selected |
|--------|-------------|----------|
| Minimal list schema (Recommended) | Projects: title, description, link. Skills: title/name + description. Contact: title + value + href. No new fields, no layout changes; schema validation requires fields. | ✓ |
| Projects + tech tags | Adds a tech/tag list to project frontmatter rendered under each project line. | |
| Skills categories/proficiency | Adds category and/or proficiency level to skills with grouping or labels. | |
| Rich cards | Project images, tags, multiple links; skill groups/proficiency; heavier layout rework. | |

**User's choice:** Minimal list schema (Recommended)
**Notes:** Matches the existing `ContentList.astro` renderer; no new fields beyond the required ones and ordering metadata.

| Option | Description | Selected |
|--------|-------------|----------|
| Email + GitHub + LinkedIn only (Recommended) | Matches CONT-03 exactly; no phone field in the schema. | ✓ |
| Also include phone | Adds a fourth contact entry/field for a phone number (`tel:` link). | |

**User's choice:** Email + GitHub + LinkedIn only (Recommended)
**Notes:** PLAN.md's phone discuss prompt declined.

| Option | Description | Selected |
|--------|-------------|----------|
| Keep the list for both (Recommended) | Standalone pages and overlay slots both keep rendering `ContentList` (title — description, links inline). | ✓ |
| Cards on standalone pages only | Standalone pages upgrade to card sections; overlay keeps the compact list. | |
| Cards for both | Replace `ContentList` with a card layout in standalone pages and the CRT overlay. | |
| Table on standalone pages only | Standalone pages use an HTML table; overlay keeps the list. | |

**User's choice:** Keep the list for both (Recommended)
**Notes:** Matches Phase 3 D-17's constant layout; one component guarantees same content in both places.

---

## Collection shape & ordering

| Option | Description | Selected |
|--------|-------------|----------|
| 3 collections, file per entry (Recommended) | `projects/*.md`, `skills/*.md`, `contact/*.md` (email, github, linkedin) — uniform shape, `ContentList.astro` renders all three unchanged. | ✓ |
| Contact as a single singleton file | `projects/*.md` + `skills/*.md` per-entry, but one `contact/contact.md` with email/GitHub/LinkedIn fields. | |
| One collection with a type field | Single `entries/` collection with `type: project \| skill \| contact` discriminant. | |

**User's choice:** 3 collections, file per entry (Recommended)
**Notes:** Uniform entry shape preserves the existing `ContentList` + overlay slot wiring.

| Option | Description | Selected |
|--------|-------------|----------|
| Explicit order frontmatter (Recommended) | Each entry carries a required numeric `order`; collections sort ascending (ties by title). | ✓ |
| Filename numeric prefix | Files like `01-darkfolio.md`; order comes from the filename prefix. | |
| Alphabetical by title | No metadata; sort by title. | |

**User's choice:** Explicit order frontmatter (Recommended)
**Notes:** Deterministic curation in both overlay and standalone pages.

| Option | Description | Selected |
|--------|-------------|----------|
| Frontmatter-only (Recommended) | Fields live in frontmatter; body left empty and unrendered; `ContentList.astro` unchanged. | ✓ |
| Optional rendered body | Entries may include a Markdown body rendered below their list line as a longer note. | |
| Description in body | Frontmatter holds only title/link/order; Markdown body rendered as description. | |

**User's choice:** Frontmatter-only (Recommended)
**Notes:** Markdown files satisfy the content-collection requirement; bodies stay unrendered to keep the list layout constant.

---

## Copy tone

| Option | Description | Selected |
|--------|-------------|----------|
| Playful/meta house voice (Recommended) | Descriptions keep the existing stub voice — the CRT is the house's terminal; light fourth-wall winks. | ✓ |
| Straight professional | Neutral, recruiter-friendly blurbs; humor only in dialog box and contact note. | |
| Wry but informative | Professional core sentence with a restrained house wink. | |

**User's choice:** Playful/meta house voice (Recommended)
**Notes:** Consistent with Phase 3 D-22; manifest notes the tone for the user's real entries.

---

## the agent's Discretion

- Exact `order` values for seed entries and the structure of `CONTENT-MANIFEST.md`.
- Astro 7 content-layer mechanics (`src/content.config.ts` + glob loader + schema validation) and placement of collection-loading/sorting code.
- Whether the ordering/mapping logic gets a small framework-free vitest spec.
- Fate of `src/content/entries.ts` stub arrays and `CONTACT_NOTE` storage.

## Deferred Ideas

- Phone number on Contact.
- Richer project fields (tech tags, images, multiple links) and skill categories/proficiency levels.
- Card/table layouts for standalone pages or overlay.
- Rendered Markdown bodies / longer entries.
