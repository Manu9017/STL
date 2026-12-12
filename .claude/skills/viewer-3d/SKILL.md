---
name: viewer-3d
description: Work on the SHIVAS 3D plant viewers in site/v/ - add a new 3D model, change one, fix its SHIVAS button position, title or share image, and list it on the 3D models page and home page. Use whenever a task mentions the 3D viewers, 3D models, v/*.html or shivas-bar.js.
---

# 3D viewers (`site/v/`)

There are eleven self-contained three.js apps. Each is 0.07–2.4 MB of HTML with the model data inline, and they load three.js r128 from cdnjs. They were built in Claude chat. Treat each as its own app: make **small, surgical edits** (string replacement in the head, or one tag before `</body>`). Never reformat or regenerate a viewer.

| File | Name | Product page |
|---|---|---|
| hdg-plant | Hot-dip galvanizing plant, single line | items/turnkey |
| spin-galvanizing | Spin galvanizing plant for fasteners (SG500) | items/spin |
| zinc-ash-plant / -hoist / -hydraulic | Zinc ash recovery plant / compact, hoist tilt / compact, hydraulic tilt | items/ash |
| dross-grab | Pneumatic dross grab · SH-DG-400 | items/dross |
| electric-furnace | Electric kettle furnace | items/efurnace |
| acid-room-2line | Enclosed acid room, two lines | items/acidroom |
| etp-zld-compact / -spread | Effluent treatment and ZLD, 90 m³/day, space-restricted / open site | items/r-zld / items/r-etp |
| arp-10 | Acid regeneration plant, ARP-10 | items/r-acid |

The README says it, and the site must say it too: these are **indicative general arrangements**, with client names and commercial data removed.

## What every viewer carries
- **Head:**
  - `<title>{Name} · 3D model | SHIVAS</title>`;
  - a meta description (the text from its card on `3d-models.html`);
  - canonical `https://www.shivastechnology.com/v/{file}.html`;
  - Open Graph tags with the image `v/img/{file}.jpg` (800×500);
  - `../favicon.ico` and `../apple-touch-icon.png`.
- **Before `</body>`:**
  `<script defer src="shivas-bar.js" data-name="{Name}" data-item="{item id}" data-d="{desktop position}" data-p="{phone position}"></script>`
- **Sitemap:** an entry in `sitemap.xml`.
- **Loading screen:** right after `<body>`, the inline `<div id="shv-load" role="status">` with its own `<style>`. It shows a spinner, "Loading the 3D model", the name and "indicative general arrangement".
  - `shivas-bar.js` removes it two frames after a canvas larger than 200×120 is on screen.
  - A CSS animation fades it out after 25 s in any case.
  - Copy it from an existing viewer when adding one.
- **Visitor log:** `shivas-bar.js` also loads the visitor log (no consent bar on viewers; see `tracking-setup`).

`shivas-bar.js` adds one column of controls (added 14 Nov 2026): zoom in, zoom out, full screen and the round SHIVAS button. The zoom buttons send wheel events to the viewer's canvas, so they work in every viewer without touching it; held down, they repeat. The full-screen button hides itself where the browser has no requestFullscreen (iPhone). A hint pill ("Drag to turn · + / − or scroll to zoom") shows once per load and hides on the first touch. The SHIVAS button opens a menu:
- Ask about this plant (WhatsApp, pre-filled with the name)
- Call
- Details and photos (`items/{item}.html`)
- Switch 3D model (the other eleven viewers, most important first, from the MODELS list at the top of shivas-bar.js: keep it in step when adding a viewer)
- All 3D models
- SHIVAS home

Keys and clicks inside the menu and controls don't reach the viewer. Playwright's own `click()` can hang on the viewers; drive buttons with scripted PointerEvents or `touchscreen.tap`.

## Placing the button (each viewer's UI is different)
`data-d` applies at 760 px and wider; `data-p` applies below 760 px. Both are CSS for a `position:fixed` box, for example `top:70px;right:12px`. `left:50%` centres it. The box is the whole control column (about 200 px tall); anchored to a top edge it grows downward, otherwise upward. hdg-plant's phone position moved to bottom:88px;right:12px for this (14 Nov 2026).

To choose a position:
1. Screenshot the viewer at 1440×900 and on an iPhone 13. Use a Playwright context with `--use-gl=swiftshader --enable-unsafe-swiftshader` so WebGL renders.
2. Check two states: with its intro panel open, and after dismissing the intro. Some viewers (hdg, spin) open an intro card. Close it with a scripted click on the "Explore on my own" element; Playwright's own click can wait forever, because some viewers rewrite `location.hash` themselves (ETP writes `#mee`).
3. Pick a corner that is free in both states, set it, and re-shoot.
4. Test the menu with `page.touchscreen.tap(x, y)` on the phone, then tap outside the menu to check it closes.

## Adding a new viewer
1. Put it in `site/v/{file}.html` and its 800×500 preview at `site/v/img/{file}.jpg`.
2. Add the head tags and the script tag above, plus the sitemap entry.
3. Add a card to `3d-models.html`, copying an existing card's markup.
4. If it's a headline plant, consider it for the home page's `#models3d` section. Previews there are WebP copies in `assets/resp/v-{file}.webp`:
   `python3 -c "from PIL import Image; Image.open('site/v/img/X.jpg').convert('RGB').save('site/assets/resp/v-X.webp','WEBP',quality=78,method=6)"`
5. Link to it from its product page. The other product pages use `../v/{file}.html`.
6. The home page shows "13 3D models" and "All 13 3D models" (12 Dec 2026). `tools/check_site.py` warns when that count no longer matches, so update both numbers.
7. Put it in importance order everywhere: the `MODELS` list in `v/shivas-bar.js` (the switch-model menu), the cards on `3d-models.html`, `HALL.tech` or `HALL.rein` in all three division pages, and the home `#models3d` section.
8. A model too big for one file (like `v/hv-furnace.html`) can load its glb as base64 text chunks from a folder beside it (`v/hv-furnace/model.glb.b64.txt`, `.1.txt`, `.2.txt`), each under 25 MiB for Cloudflare Pages. Such a viewer keeps its own loader and its own controls hint, so its script tag carries `data-hint="0"`. Strip client names, prices, PO text, decision logs and open items from any data a new model brings with it before it goes public.
9. A model built as ES modules (like `v/pickling-house.html`, from the owner's own artifact) keeps its scripts in a folder beside the page (`v/pickling-house/`). Load any asset inside the modules with `new URL('file', import.meta.url)`, since plain relative paths resolve against the page. Give it the SHIVAS head (title, description, canonical, og image in `v/img/`, favicon), the `shivas-bar.js` tag with `data-hint="0"`, and move its own side panels clear of the SHIVAS buttons.
9. Run `python3 tools/check_site.py` (it also warns when a viewer is missing from the sitemap) and take the screenshots above.

## Claims
The viewers' spec tables cite standards. EN 746-2 in `arp-10`, `spin-galvanizing` and `zinc-ash-plant` was reviewed and kept by the owner, and it is allow-listed in the checker. Don't add new certificate claims (CE, ISO 9001, EN 746) to any viewer, and don't cite BS 729.
