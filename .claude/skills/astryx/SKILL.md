---
name: astryx
description: "Astryx, a design system and UI library, is available on this computer through the astryx command; use it when building or changing UI, choosing components, layout, styling or theming, working with a design system, or in any project that depends on @astryxdesign packages or mentions Astryx."
---

> **SHIVAS notes (read first).** Adapted from meta/astryx (MIT, `_vendor/LICENSE-astryx.txt`), commit 2ae2bcc8 of 16 Dec 2026. Astryx is a React component library. Do NOT convert the site to it or add `@astryxdesign` packages: as the text below says, an app that does not use Astryx keeps its own UI stack. Use it only as a reference: `npm i -g @astryxdesign/cli`, then `astryx search`, `astryx component <Name>` or `astryx docs <topic>` to see how a component (tabs, tables, forms, dialogs) handles states, keyboard and accessibility, and carry the idea over by hand into `site/` in the site's own tokens. The SHIVAS site is plain hand-written HTML/CSS/JS in `site/`: no React, no Tailwind, no build step. CLAUDE.md wins over anything in this skill: the brand palette (navy #1f4e79, teal #0e7c86, amber #e8a317, SPI red #d61f1f), Archivo and Noto Sans self-hosted (no Google Fonts), the plain look of 13 Dec 2026 (no shadows, pills, eyebrow capitals or fade-ins), animations that run whatever the reduce-motion setting (owner's rule: never gate an animation on `prefers-reduced-motion`), no em dashes, SHIVAS in capitals, and never an invented number, client, certificate, testimonial or photo. After any change to `site/`: `python3 tools/check_site.py` (0/0), `node tools/a11y.cjs`, screenshots on desktop and phone.

<!-- ASTRYX:START -->
<!-- astryx-managed sha256:2bf23887c59daa97114635d52473b65ad74729cf1bf52240bef855996abffb3d -->
Astryx, a design system and UI library, is available on this computer.
Inside a project that has its own Astryx text (an `astryx-project` skill, or an Astryx block in AGENTS.md or CLAUDE.md), follow that text: it knows the project's version and setup.
Use it when you build or change UI, pick components, or style or theme an app.
Its docs, components, templates, and themes are all reachable through `astryx`. To make a page, run `astryx build "<what the page is for>"` first, as the WORKFLOW below says. Start with `astryx search '<what you need>'` for anything else.
Then read `astryx component <Name>` or `astryx docs <topic>`, not the package's files.
In a project, the project's version of Astryx answers automatically.
To build UI, work in a project folder (create one if there is none). In a new project, add `@astryxdesign/core` and `@astryxdesign/cli`; in an existing app that doesn't use Astryx, keep its current UI stack unless the user asks for Astryx, and then add both. To a project that already has `@astryxdesign/core`, add `@astryxdesign/cli` at the same version, pinned exactly when Core is (no `^` or `~`). In a project that has or adds Astryx, run `astryx init` and follow the agent docs it writes; the WORKFLOW below is for that project.
WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Before you deliver an Astryx page, re-read each file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token. Then build the project and deliver that build, not a description of it.
If `astryx` is not found, run `npm i -g @astryxdesign/cli` first.
<!-- ASTRYX:END -->
