---
name: 21st-ui-reference
description: Research how real interfaces solve a UI problem on 21st before designing or changing any screen, section or component, then build from what the references agree on and cite them. Use at the start of UI work and whenever a visual or layout decision needs evidence instead of taste. Trigger for requests such as "find references", "how do others do this", "show me examples", "what does a good pricing section look like", "check 21st first", or any design task where no reference has been looked at yet. Use 21st-ui-explore to compare several directions and 21st-ui-build to implement a chosen one.
---

> **SHIVAS notes (read first).** Adapted from 21st-dev/magic-mcp (ISC, `_vendor/LICENSE-21st.txt`), version 1.1.0, commit 4c9de1c. 21st.dev serves React, Tailwind and shadcn components; the SHIVAS site uses none of them, so never install a component, add `components.json` or run `21st` installs into `site/`. Use the catalogue for references (`21st-ui-reference`) and critique (`21st-ui-review`), then rebuild the idea by hand in the site's own HTML and tokens. Never publish SHIVAS pages, themes or code to 21st.dev (`21st-registry`, `21st-design-sync`) or make a video (`21st-video`) unless the owner asks. The `21st` MCP server is in the project's `.mcp.json`; it needs a 21st.dev API key, which the environment's network secret for 21st.dev supplies (header `x-api-key`). Without one, say so and carry on without it. The SHIVAS site is plain hand-written HTML/CSS/JS in `site/`: no React, no Tailwind, no build step. CLAUDE.md wins over anything in this skill: the brand palette (navy #1f4e79, teal #0e7c86, amber #e8a317, SPI red #d61f1f), Archivo and Noto Sans self-hosted (no Google Fonts), the plain look of 13 Dec 2026 (no shadows, pills, eyebrow capitals or fade-ins), animations that run whatever the reduce-motion setting (owner's rule: never gate an animation on `prefers-reduced-motion`), no em dashes, SHIVAS in capitals, and never an invented number, client, certificate, testimonial or photo. After any change to `site/`: `python3 tools/check_site.py` (0/0), `node tools/a11y.cjs`, screenshots on desktop and phone.

# Reference first, then build

A design choice backed by references the user can open beats one backed by
taste. Look first, build second, and say what you used.

## Workflow

1. Split the task into single things to look up: one screen, one section or one
   component each. "Pricing section", "settings page" and "sidebar" are three
   searches, not one.
2. Run the searches, several at once when the host allows it:

   ```bash
   21st search "<one screen, section or component, plus the kind of product>"
   ```

   MCP: `search`, or `get_inspiration` when `.21st/design.json` exists. Use
   `search_picker` when the user should see the options and choose. Name the
   kind of product when you know it ("fintech pricing section", "AI agent task
   board"). Leave out vague style words such as "modern" or "clean".
3. Open each result's `previewUrl` and look at the image. Never choose from the
   name or description alone. If the results miss, rewrite the query to describe
   the layout you need instead of scrolling further.
4. Judge each result on evidence. Results come from many authors and are not
   equal. Every component result says where it comes from (`from`: a named
   library, imported from another registry, or an individual author) and how
   much it is used (`used`: retrievals in the last 30 days and installs).
   Weigh those with what the thumbnail shows, compare at least three before
   settling, and drop anything whose preview looks broken or generic. A
   well-used component from an unknown author can beat a weak one from a
   known library. Pass `origin` to narrow a search to one kind of source.
5. Narrow or widen when the first results are close but not right. Each
   result lists its `tags`: pass `tag` (for example `dark`, `minimal`,
   `dashboard`) to keep one style or kind, `sort: popular` to put the most
   used matches first, or `similar_to` with a result's id to get more
   components like the one you liked.
6. Write down what the good references agree on: layout, order of sections,
   which elements are present, density, where color is used and where it is
   not. A pattern that three or more references share is evidence. A pattern
   only one has is a single opinion.
7. Build in the project's own fonts, colors, tokens and primitives. Take
   structure and behavior from the references, never their visual style. Do not
   add a font, palette or decorative pattern that the references and the
   project both lack.
8. Retrieve code only for a result you will actually use (`21st get`, MCP
   `get_component`; this is the metered step), then adapt it to the project's
   stack instead of pasting it unchanged.
9. Tell the user which references shaped the result, each as a link to its
   21st `url`, and say what you took from each one.

## Rules

- No reference, no new pattern. If you want to introduce a colored block, a
  highlight, a badge style or a layout the project does not have yet, find
  references that do it first. If none do, do not add it.
- One search is not research. Run at least three focused queries for a page and
  at least two for a single section or component.
- Keep content kinds apart. Do not merge different references into one mixed
  layout just because each looked good alone.
- When the user rejects a direction, search again with what they said. Do not
  restyle the same idea.

## Report

Close with a short list: the references used (name, author, link), the shared
pattern you built from, and anything you looked for and did not find on 21st.
