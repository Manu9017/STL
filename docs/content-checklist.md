# Content to supply (replace every [bracket] in the design)

- [ ] Logo files (SVG): the design uses a placeholder mark
- [ ] Year founded, headcount, plants and machines supplied, export countries
- [ ] Leadership titles and portraits, and names of the heads of design and projects
- [ ] SLM series: block diameter range, block count range, max inlet rod, max finishing speed
- [ ] OTO: block diameter range, block count range
- [ ] Kettle size range (smallest and largest built)
- [ ] Preferred burner makes (or "to client choice")
- [ ] Certificates: ISO 9001, CE, EN 746-2 (only those actually held)
- [ ] Project case studies: client (with permission), location, kettle size or machine model, photos
- [ ] Kay Jay Steels: confirm SHIVAS machines are in daily use there
- [ ] Office hours; enquiry reply-time promise
- [ ] CIN, GSTIN
- [ ] Photos: works, machines running, plants in operation, team

## Photos still needed (added 10 Nov 2026)
- [Photo: SHIVAS Products India pultrusion line in Ghaziabad] for the `pultrusion.html` hero. The animated drawing of the line stands in for it now.
- [Photos: FRP pultruded profiles made by SHIVAS Products India (angles, channels, I-beams, gratings)]. The library has none; its FRP gratings photos are SHIVAS Reinplast fabrication (`items/r-frpfab.html`).
- [Own photos, not supplied ones, of a complete SHIVAS galvanizing plant and a wire drawing line] for the division page heroes. They now use the best photos filed under the right products.

## Home page banner (added 12 Nov 2026)
- [ ] Confirm the six pictures in the home banner (`site/assets/brand/shivas-banner-*.webp`) show SHIVAS equipment. If any are illustrations or renderings, say so and they can be labelled or swapped for own photos.

## Scope: steel only (added 22 Nov 2026)
The owner does not make copper or aluminium equipment. The Aluminium wire drawing machine page was removed (301 to wire-drawing.html), and the wire calculator and product finder offer steel grades only. Two items stay until the owner says otherwise, because they are steel-wire products:
- [ ] CO2 / MIG welding wire plant (items/mig.html): steel wire with a copper coating line. Keep, or remove?
- [ ] Zinc-aluminium (Galfan-type) baths listed as an option on items/wirezinc.html and items/hdgwire.html: offered, or remove?

## New photos and content (added 23 Nov 2026)
- [ ] Photo `IMG_1862` (`site/assets/own/wire-photo-own-d727f92851_*`): a rotating head with two roller straighteners in a guarded cabinet. Which machine is it? It is in the gallery as "In the SHIVAS shop" and on no product page until we know.
- [ ] Kettle photos (`kettle-photo-own-12516efb50`, `kettle-photo-own-5b5ef5e244`): the article on installing a kettle says the ceramic fibre along the lower edges keeps furnace heat off the zone where dross collects. Confirm that is why the fibre is there.
- [ ] ETP and ZLD calculator defaults: steam economy 2.5, 3.2 and 3.9 for 3, 4 and 5 effects, MVR 30 kWh per m³ evaporated, ATFD 1.25 kg of steam per kg of water, steam ₹2,500 a tonne and power ₹8 a kWh. Replace any of them with SHIVAS figures from plants built.
- [ ] High-velocity furnace 3D model (`site/v/hv-furnace.html`): the parts list names Bloom burners and Eclipse ratio controllers. Keep the brand names public, or replace them with "high-velocity burner" and "ratio controller"?
- [ ] Die box photo in red primer (`site/assets/library/diebox-photo-own-fa22d6fda9_*`): on 23 Nov 2026 the owner asked for the blue and white die box instead, so `diebox-photo-own-be841dd299` now leads everywhere and the red one is only the fourth die box photo in the galleries. Remove it from the site altogether?

## Short forms (added 13 Dec 2026)
- [ ] "DSQ kettle" in the spin galvanizing plant (division pages and `v/spin-galvanizing.html`): what does DSQ stand for? It is left out of the short forms list (`site/assets/abbr.js`) and `glossary.html` until we know.
- [ ] Any other short form a visitor might not know: add it to `site/assets/abbr.js` (with its full form and one plain line), then run `python3 tools/build_abbr.py`.
