# CONTENT-MANIFEST — Phase 6 content contract

The Markdown files under `src/content/{projects,skills,contact}/` are the source of truth for the
Projects, Skills, and Contact surfaces (standalone routes and in-game CRT overlay slots both read
them). Edit their frontmatter directly before `/gsd-verify-work` — this manifest is the checklist
you tick off. There is no manifest→Markdown apply step, and execution is never blocked on real
details; entries ship with realistic stand-ins until you replace them.

## Copy tone

Deadpan meta fourth-wall house voice — the CRT is the house's terminal talking about the work. The
contact note stays exactly `No newsletter. No blog. No tracker. Just these three.`

## Projects

| file | title | description | href | order | status / notes |
|------|-------|-------------|------|-------|----------------|
| `src/content/projects/darkfolio.md` | Darkfolio | This house. You are inside the portfolio. | https://github.com/example/darkfolio | 1 | |
| `src/content/projects/crt-terminal-kit.md` | CRT Terminal Kit | A fake terminal that boots faster than most real ones. | https://github.com/example/crt-terminal-kit | 2 | |
| `src/content/projects/pixel-weather.md` | Pixel Weather | 16-bit forecasts for cities that may not exist. | https://github.com/example/pixel-weather | 3 | |

## Skills

| file | title | description | href | order | status / notes |
|------|-------|-------------|------|-------|----------------|
| `src/content/skills/phaser.md` | Phaser | arcade physics, tweens, scenes | — | 1 | |
| `src/content/skills/typescript.md` | TypeScript | strict types, no any | — | 2 | |
| `src/content/skills/astro.md` | Astro | static sites, content collections | — | 3 | |
| `src/content/skills/game-design.md` | Game Design | loops, doors, pacing | — | 4 | |
| `src/content/skills/pixel-art.md` | Pixel Art | 16-bit sprites, 32x32 heroes | — | 5 | |
| `src/content/skills/ui-contracts.md` | UI Contracts | tokens, spacing, copy | — | 6 | |
| `src/content/skills/css.md` | CSS | dark themes, no frameworks | — | 7 | |
| `src/content/skills/accessibility.md` | Accessibility | keyboard first, contrast checked | — | 8 | |
| `src/content/skills/writing.md` | Writing | docs that survive humans | — | 9 | |
| `src/content/skills/git.md` | Git | small commits, no force-pushes | — | 10 | |

## Contact

| file | title | description | href | order | status / notes |
|------|-------|-------------|------|-------|----------------|
| `src/content/contact/email.md` | Email | hello@example.com | `mailto:hello@example.com` | 1 | |
| `src/content/contact/github.md` | GitHub | github.com/example | https://github.com/example | 2 | |
| `src/content/contact/linkedin.md` | LinkedIn | linkedin.com/in/example | https://linkedin.com/in/example | 3 | |

## Rules

- Project and contact `href` is required; skills omit `href`.
- Contact is Email + GitHub + LinkedIn only — no phone.
- Entries are frontmatter-only (empty body); `description` is the single display string.
- `order` is required numeric and sorts ascending, ties broken by `title`, and is never rendered.
- Edit the Markdown file, not a central data file; one entry per file.
