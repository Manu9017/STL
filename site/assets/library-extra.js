/* SHIVAS own photos added by hand on 22 Nov 2026, until they go through the SHIVAS image-library pipeline.
   Load this right after assets/library.js (item pages and the three division pages do). It adds the photos to
   window.SHIVAS_LIBRARY: their entries, their places in each product's gallery (own photos before supplier
   photos) and, where set, the product's lead photo (owner, 23 Nov 2026: the blue and white die box leads, not the
   red primer one; 25 Nov 2026: his two photos of a hot air strip dryer go on the strip pickling line page, after its photos, and his three pictures of a spooler lead the spooler's photos, the first of them as its main picture). Files: assets/own/ (FULL and THUMB) and assets/resp/ (480/960 px for phones). Originals, for the
   pipeline: docs/own-photos/. When the library is next rebuilt with these photos in it, delete this file and its
   <script> tags. Captions say only what the photo shows. */
(function () {
  'use strict';
  var L = window.SHIVAS_LIBRARY; if (!L || !L.assets || !L.items) return;
  var A = {
 "kettle-photo-own-12516efb50": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Zinc kettle on its furnace base, with ceramic fibre insulation pinned along the lower edges",
  "config": "Zinc kettle on its furnace base, with ceramic fibre insulation pinned along the lower edges",
  "verified": true,
  "preview": "assets/own/kettle-photo-own-12516efb50_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/kettle-photo-own-12516efb50_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/kettle-photo-own-12516efb50_FULL.webp",
  "full_w": 1600,
  "full_h": 1200
 },
 "kettle-photo-own-5b5ef5e244": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Zinc kettle in the shop: insulation pins welded on, ceramic fibre and a stainless steel cover sheet being fitted",
  "config": "Zinc kettle in the shop: insulation pins welded on, ceramic fibre and a stainless steel cover sheet being fitted",
  "verified": true,
  "preview": "assets/own/kettle-photo-own-5b5ef5e244_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/kettle-photo-own-5b5ef5e244_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/kettle-photo-own-5b5ef5e244_FULL.webp",
  "full_w": 1200,
  "full_h": 1600
 },
 "slm-photo-own-12cbae9704": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Drawing block of a straight line machine, with the rotating die box beside it",
  "config": "Drawing block of a straight line machine, with the rotating die box beside it",
  "verified": true,
  "preview": "assets/own/slm-photo-own-12cbae9704_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/slm-photo-own-12cbae9704_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/slm-photo-own-12cbae9704_FULL.webp",
  "full_w": 1600,
  "full_h": 1200
 },
 "diebox-photo-own-a44362b187": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Rotating die box with its geared motor under the white guard, drawing block behind",
  "config": "Rotating die box with its geared motor under the white guard, drawing block behind",
  "verified": true,
  "preview": "assets/own/diebox-photo-own-a44362b187_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/diebox-photo-own-a44362b187_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/diebox-photo-own-a44362b187_FULL.webp",
  "full_w": 1200,
  "full_h": 1600
 },
 "slm-photo-own-3849c2346c": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Straight line machine: drawing block between two die boxes, with the wire guide roller",
  "config": "Straight line machine: drawing block between two die boxes, with the wire guide roller",
  "verified": true,
  "preview": "assets/own/slm-photo-own-3849c2346c_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/slm-photo-own-3849c2346c_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/slm-photo-own-3849c2346c_FULL.webp",
  "full_w": 1600,
  "full_h": 1200
 },
 "slm-photo-own-825e2992cd": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Straight line wire drawing machine, new, hood raised, still in its protective film",
  "config": "Straight line wire drawing machine, new, hood raised, still in its protective film",
  "verified": true,
  "preview": "assets/own/slm-photo-own-825e2992cd_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/slm-photo-own-825e2992cd_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/slm-photo-own-825e2992cd_FULL.webp",
  "full_w": 1200,
  "full_h": 1600
 },
 "wire-photo-own-d727f92851": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Rotating head with two roller straighteners, inside its guarded cabinet, in the SHIVAS shop",
  "config": "Rotating head with two roller straighteners, inside its guarded cabinet, in the SHIVAS shop",
  "verified": true,
  "preview": "assets/own/wire-photo-own-d727f92851_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/wire-photo-own-d727f92851_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/wire-photo-own-d727f92851_FULL.webp",
  "full_w": 1200,
  "full_h": 1600
 },
 "diebox-photo-own-be841dd299": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Rotating die box: entry guide roller, die holder and the geared motor that turns the die",
  "config": "Rotating die box: entry guide roller, die holder and the geared motor that turns the die",
  "verified": true,
  "preview": "assets/own/diebox-photo-own-be841dd299_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/diebox-photo-own-be841dd299_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/diebox-photo-own-be841dd299_FULL.webp",
  "full_w": 1200,
  "full_h": 1600
 },
 "diebox-photo-own-62021afd68": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Rotating die boxes along a straight line machine, each with its own geared motor",
  "config": "Rotating die boxes along a straight line machine, each with its own geared motor",
  "verified": true,
  "preview": "assets/own/diebox-photo-own-62021afd68_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/diebox-photo-own-62021afd68_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/diebox-photo-own-62021afd68_FULL.webp",
  "full_w": 1600,
  "full_h": 1200
 },
 "slm-photo-own-51015c0838": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Straight line wire drawing machine, full length, with the hood raised",
  "config": "Straight line wire drawing machine, full length, with the hood raised",
  "verified": true,
  "preview": "assets/own/slm-photo-own-51015c0838_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/slm-photo-own-51015c0838_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/slm-photo-own-51015c0838_FULL.webp",
  "full_w": 1200,
  "full_h": 1600
 },
 "r-strip-photo-own-994399fe9b": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Hot air dryer for the strip line: the strip runs through the slot over the entry roller, and warm air is blown onto it from above and below",
  "config": "Hot air dryer for the strip line: the strip runs through the slot over the entry roller, and warm air is blown onto it from above and below",
  "verified": true,
  "preview": "assets/own/r-strip-photo-own-994399fe9b_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/r-strip-photo-own-994399fe9b_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/r-strip-photo-own-994399fe9b_FULL.webp",
  "full_w": 1600,
  "full_h": 1200
 },
 "r-strip-photo-own-7ffc8d6194": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: The strip dryer from its other end: the air box with twelve nozzle pipes at the top and the round duct connection below",
  "config": "The strip dryer from its other end: the air box with twelve nozzle pipes at the top and the round duct connection below",
  "verified": true,
  "preview": "assets/own/r-strip-photo-own-7ffc8d6194_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/r-strip-photo-own-7ffc8d6194_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/r-strip-photo-own-7ffc8d6194_FULL.webp",
  "full_w": 1600,
  "full_h": 1200
 },
 "spooler-photo-own-f129cdc6ef": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Spooler: geared drive motor with a belt drive inside the yellow guard, beside the spool chamber and its spindle",
  "config": "Spooler: geared drive motor with a belt drive inside the yellow guard, beside the spool chamber and its spindle",
  "verified": true,
  "preview": "assets/own/spooler-photo-own-f129cdc6ef_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/spooler-photo-own-f129cdc6ef_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/spooler-photo-own-f129cdc6ef_FULL.webp",
  "full_w": 1448,
  "full_h": 1086
 },
 "spooler-photo-own-4e0f094dd8": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Spooler from the front: traverse rod with its geared motor across the top, two pneumatic cylinders under the spool platform, drive motor and gearbox on the right",
  "config": "Spooler from the front: traverse rod with its geared motor across the top, two pneumatic cylinders under the spool platform, drive motor and gearbox on the right",
  "verified": true,
  "preview": "assets/own/spooler-photo-own-4e0f094dd8_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/spooler-photo-own-4e0f094dd8_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/spooler-photo-own-4e0f094dd8_FULL.webp",
  "full_w": 1536,
  "full_h": 1024
 },
 "spooler-photo-own-54edb6d546": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Spooler drive side: motor and V-belt drive to the gearbox, inside the yellow guard",
  "config": "Spooler drive side: motor and V-belt drive to the gearbox, inside the yellow guard",
  "verified": true,
  "preview": "assets/own/spooler-photo-own-54edb6d546_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/spooler-photo-own-54edb6d546_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/spooler-photo-own-54edb6d546_FULL.webp",
  "full_w": 1448,
  "full_h": 1086
 }
};
  var G = {
 "kettle": {
  "after": "kettle-photo-own-c4692d09b4",
  "add": [
   "kettle-photo-own-12516efb50",
   "kettle-photo-own-5b5ef5e244"
  ]
 },
 "slm": {
  "image": "slm-photo-own-51015c0838",
  "first": [
   "slm-photo-own-51015c0838",
   "slm-photo-own-825e2992cd",
   "slm-photo-own-3849c2346c",
   "slm-photo-own-12cbae9704"
  ]
 },
 "r-strip": {
  "after": "r-strip-photo-sup-3a78de94ed",
  "add": [
   "r-strip-photo-own-994399fe9b",
   "r-strip-photo-own-7ffc8d6194"
  ]
 },
 "spooler": {
  "image": "spooler-photo-own-f129cdc6ef",
  "first": [
   "spooler-photo-own-f129cdc6ef",
   "spooler-photo-own-4e0f094dd8",
   "spooler-photo-own-54edb6d546"
  ]
 },
 "diebox": {
  "image": "diebox-photo-own-be841dd299",
  "first": [
   "diebox-photo-own-be841dd299",
   "diebox-photo-own-a44362b187",
   "diebox-photo-own-62021afd68"
  ]
 }
};
  var k, i, it, g, n, s, old;
  for (k in A) L.assets[k] = A[k];
  for (k in G) {
    it = L.items[k]; g = G[k]; if (!it) continue;
    it.gallery = (it.gallery || []).filter(function (x) { return !A[x]; });
    if (g.first) it.gallery = g.first.concat(it.gallery);
    if (g.add) { i = it.gallery.indexOf(g.after); Array.prototype.splice.apply(it.gallery, [i < 0 ? 0 : i + 1, 0].concat(g.add)); }
    if (g.image) {   /* the new lead photo, also on the hover cards (segments) that showed the old one */
      old = it.image; it.image = g.image;
      for (s in L.segments || {}) if (L.segments[s].item === k && L.segments[s].image === old) L.segments[s].image = g.image;
    }
    n = 0; it.gallery.forEach(function (x) { if (L.assets[x] && L.assets[x].type === 'photo') n++; }); it.photos = n;
  }
  /* 6 Dec 2026: the furnace callout was renamed "Burner control + UV per burner" (no bought-in makes on the site); it keeps its hover card */
  s = L.segments || {}; if (s['xp:furnace:bcu-uv-per-burner'] && !s['xp:furnace:burner-control-uv-per-burner']) s['xp:furnace:burner-control-uv-per-burner'] = s['xp:furnace:bcu-uv-per-burner'];
})();
