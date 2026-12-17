---
name: 21st-ui-build
description: Build or substantially change production UI using the current project's design context, existing components, and grounded 21st inspiration. Use when implementing a page, section, component, responsive redesign, or visual polish in an existing web project. Trigger for requests such as "build this UI", "implement this screen", "make this page production-ready", or "use 21st to create the interface". Use 21st-ui-explore first when the visual direction is intentionally undecided, and 21st-ui-review for critique-only work.
---

> **SHIVAS notes (read first).** Adapted from 21st-dev/magic-mcp (ISC, `_vendor/LICENSE-21st.txt`), version 1.1.0, commit 4c9de1c. 21st.dev serves React, Tailwind and shadcn components; the SHIVAS site uses none of them, so never install a component, add `components.json` or run `21st` installs into `site/`. Use the catalogue for references (`21st-ui-reference`) and critique (`21st-ui-review`), then rebuild the idea by hand in the site's own HTML and tokens. Never publish SHIVAS pages, themes or code to 21st.dev (`21st-registry`, `21st-design-sync`) or make a video (`21st-video`) unless the owner asks. The `21st` MCP server is in the project's `.mcp.json`; it needs a 21st.dev API key, which the environment's network secret for 21st.dev supplies (header `x-api-key`). Without one, say so and carry on without it. The SHIVAS site is plain hand-written HTML/CSS/JS in `site/`: no React, no Tailwind, no build step. CLAUDE.md wins over anything in this skill: the brand palette (navy #1f4e79, teal #0e7c86, amber #e8a317, SPI red #d61f1f), Archivo and Noto Sans self-hosted (no Google Fonts), the plain look of 13 Dec 2026 (no shadows, pills, eyebrow capitals or fade-ins), animations that run whatever the reduce-motion setting (owner's rule: never gate an animation on `prefers-reduced-motion`), no em dashes, SHIVAS in capitals, and never an invented number, client, certificate, testimonial or photo. After any change to `site/`: `python3 tools/check_site.py` (0/0), `node tools/a11y.cjs`, screenshots on desktop and phone.

# Build project-aware UI

**Running 21st.** When the 21st MCP tools are connected (`search`,
`get_component`, `get_theme`, `get_usage`), use them for search, code and
account status: they need no install or login. For CLI steps, run
`npx -y @21st-dev/cli <command>` when `21st` is not on PATH. Never skip a step
only because the binary is missing. `init --design-context` and `review` work
without signing in.

Preserve the product's identity while using 21st supply to accelerate implementation.

## Workflow

1. Read `.21st/design.json` and `.21st/DESIGN.md`. If neither exists, run
   `21st init --design-context`.
2. Inspect the target route, its closest components, project instructions, and
   existing tokens. Treat explicit project facts as stronger than generic taste.
3. Search before generating:

   ```bash
   21st search "<specific UI need>" --context auto
   ```

4. Reuse installed project primitives first. Retrieve or install a 21st result
   only when it reduces duplication or materially improves the result.
5. If no result fits, check MCP `get_usage.aiGenerationEnabled` or run
   `21st usage` and read the `21st AI generation` line. CLI 1.17.1+ also supports
   `21st usage --json`. Only when AI is explicitly enabled, generate
   project-aware alternatives using available AI credits:

   ```bash
   21st generate "<goal and constraints>" --context auto --variants 3
   ```

   Otherwise, implement alternatives with your own coding agent, grounded in
   `21st search` and `21st get` (MCP: `search` and `get_component`). Do not call
   or suggest hosted `generate` or `iterate_generation` without AI access.

6. Implement the selected direction in the project's real framework. Do not
   paste sketch HTML when the project expects React components, tokens, or
   established APIs.
7. Preserve responsive behavior, keyboard interaction, visible focus,
   semantics, reduced motion, loading states, empty states, and error states.
8. Run the project's checks and `21st review <changed paths>`. Apply only safe,
   deterministic fixes automatically.

## Design rules

- Prefer project tokens over new arbitrary values.
- Prefer existing components over parallel lookalikes.
- Preserve established density, radii, typography, iconography, and layout
  rhythm unless the user explicitly requests a redesign.
- Use real product copy and states when available.
- Avoid decorative gradients, excessive cards, glass effects, huge headlines,
  and animation unless supported by the project or requested.
- Never claim a component, token, or capability exists without inspecting it.

## Handoff

Report the direction used, reused 21st/project components, files changed, and
verification performed. Record a durable visual choice in
`.21st/design.json` under `decisions` when the user selects a new direction.
