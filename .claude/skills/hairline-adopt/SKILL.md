---
name: hairline-adopt
description: Use when someone has an SVG (an icon, a logo, an illustration) and wants it as a Hairline figure, or runs /hairline-adopt with a file. Reads the drawing, rebuilds its object as an isometric line figure on the engine of @lucasmarkes/hairline, and gives it a gesture that answers the pointer.
argument-hint: "<file.svg> [what the pointer does]"
---

> **SHIVAS notes (read first).** Adapted from lucasmarkes/hairline (MIT, `_vendor/LICENSE-hairline.txt`), commit 034f4bf. The notes in `hairline-create` apply. Only adopt SHIVAS's own drawings and marks (the logos in `site/assets/`, `assets/library/drawings.svg`); never a client's or a supplier's mark. The SHIVAS site is plain hand-written HTML/CSS/JS in `site/`: no React, no Tailwind, no build step. CLAUDE.md wins over anything in this skill: the brand palette (navy #1f4e79, teal #0e7c86, amber #e8a317, SPI red #d61f1f), Archivo and Noto Sans self-hosted (no Google Fonts), the plain look of 13 Dec 2026 (no shadows, pills, eyebrow capitals or fade-ins), animations that run whatever the reduce-motion setting (owner's rule: never gate an animation on `prefers-reduced-motion`), no em dashes, SHIVAS in capitals, and never an invented number, client, certificate, testimonial or photo. After any change to `site/`: `python3 tools/check_site.py` (0/0), `node tools/a11y.cjs`, screenshots on desktop and phone.

# Hairline: adopt a drawing

The person has a drawing and wants it alive, as a Hairline figure. This skill reads the drawing, rebuilds its object as solids on Hairline's engine, and gives it a gesture. It never animates the SVG itself, and it never traces it: the drawing gives the identity, and the figure is built new, with its proportions and its parts.

## What it needs

- One `.svg` file: an icon, a logo, an illustration. Given several, make one figure at a time: ask which comes first.
- Optionally, what the pointer should do to it. Without it, the concepts propose the gesture.

## What to do

Invoke `/hairline-create` with the file's path and, after it, whatever the person said about the gesture, in their words. Its step 0 reads the drawing and fixes the object and its parts; its concepts then keep them and differ in the gesture, or, when the gesture was given, in the form and the read-out. Everything after that, the build, the check and the hand-over, is that skill's.

## What to say

When you offer the concepts, say first, in one line, what you read the drawing as and which of its parts you kept. If the person corrects the reading, read it again their way before any concept is built.

If the drawing is a mark that belongs to someone else, say so at hand-over: the page shows another company's mark, and it is theirs to publish or not.
