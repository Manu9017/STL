/* SHIVAS own photos added by hand on 22 Nov 2026, until they go through the SHIVAS image-library pipeline.
   Load this right after assets/library.js (item pages and the three division pages do). It adds the photos to
   window.SHIVAS_LIBRARY: their entries, their places in each product's gallery (own photos before supplier
   photos) and, where set, the product's lead photo (owner, 23 Nov 2026: the blue and white die box leads, not the
   red primer one; 25 Nov 2026: his two photos of a hot air strip dryer go on the strip pickling line page, after its photos, and his three pictures of a spooler lead the spooler's photos, the first of them as its main picture; 13 Dec 2026: fifteen photos from his offer for an automatic wire rod pickling and phosphating house, taken at SHIVAS installations and in the workshop, lead the wire rod pickling page, the PP tunnel first; photos where the PP sheet maker's name shows on the protective film were left out). Files: assets/own/ (FULL and THUMB) and assets/resp/ (480/960 px for phones). Originals, for the
   pipeline: docs/own-photos/. When the library is next rebuilt with these photos in it, delete this file and its
   <script> tags. Captions say only what the photo shows. */
(function () {
  'use strict';
  var L = window.SHIVAS_LIBRARY; if (!L || !L.assets || !L.items) return;
  var A = {
 "r-wirepick-model-own-house": {
  "type": "model",
  "tag": "3D model",
  "alt": "3D model: Automatic wire rod pickling and phosphating house from the load end: raw coils, bay crane, the process tunnel and the transporters above it",
  "config": "Automatic wire rod pickling and phosphating house from the load end: raw coils, bay crane, the process tunnel and the transporters above it",
  "verified": true,
  "preview": "assets/own/r-wirepick-model-own-house_PREVIEW.webp",
  "preview_w": 400,
  "preview_h": 267,
  "thumb": "assets/own/r-wirepick-model-own-house_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/r-wirepick-model-own-house_FULL.webp",
  "full_w": 1600,
  "full_h": 1000
 },
 "r-wirepick-model-own-load": {
  "type": "model",
  "tag": "3D model",
  "alt": "3D model: Load end: the hanger stand, the spare twin hangers and the doors of the process tunnel",
  "config": "Load end: the hanger stand, the spare twin hangers and the doors of the process tunnel",
  "verified": true,
  "preview": "assets/own/r-wirepick-model-own-load_PREVIEW.webp",
  "preview_w": 400,
  "preview_h": 267,
  "thumb": "assets/own/r-wirepick-model-own-load_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/r-wirepick-model-own-load_FULL.webp",
  "full_w": 1600,
  "full_h": 1000
 },
 "r-wirepick-photo-own-80e779985b": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: PP enclosed tunnel over the tank line, with the extraction ducts on top",
  "config": "PP enclosed tunnel over the tank line, with the extraction ducts on top",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-80e779985b_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/r-wirepick-photo-own-80e779985b_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/r-wirepick-photo-own-80e779985b_FULL.webp",
  "full_w": 997,
  "full_h": 748
 },
 "r-wirepick-photo-own-5832caf803": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Rigid-mast transporter over the tank line",
  "config": "Rigid-mast transporter over the tank line",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-5832caf803_THUMB.webp",
  "preview_w": 328,
  "preview_h": 218,
  "thumb": "assets/own/r-wirepick-photo-own-5832caf803_THUMB.webp",
  "thumb_w": 328,
  "thumb_h": 218,
  "full": "assets/own/r-wirepick-photo-own-5832caf803_FULL.webp",
  "full_w": 328,
  "full_h": 594
 },
 "r-wirepick-photo-own-cb06edaa8d": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Guided mast and hoist carriage of a transporter",
  "config": "Guided mast and hoist carriage of a transporter",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-cb06edaa8d_THUMB.webp",
  "preview_w": 389,
  "preview_h": 259,
  "thumb": "assets/own/r-wirepick-photo-own-cb06edaa8d_THUMB.webp",
  "thumb_w": 389,
  "thumb_h": 259,
  "full": "assets/own/r-wirepick-photo-own-cb06edaa8d_FULL.webp",
  "full_w": 389,
  "full_h": 594
 },
 "r-wirepick-photo-own-0ef420392d": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Transporter mast, bridge and walkway",
  "config": "Transporter mast, bridge and walkway",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-0ef420392d_THUMB.webp",
  "preview_w": 405,
  "preview_h": 270,
  "thumb": "assets/own/r-wirepick-photo-own-0ef420392d_THUMB.webp",
  "thumb_w": 405,
  "thumb_h": 270,
  "full": "assets/own/r-wirepick-photo-own-0ef420392d_FULL.webp",
  "full_w": 405,
  "full_h": 594
 },
 "r-wirepick-photo-own-af1708c190": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Transporter on site, above the tanks",
  "config": "Transporter on site, above the tanks",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-af1708c190_THUMB.webp",
  "preview_w": 716,
  "preview_h": 477,
  "thumb": "assets/own/r-wirepick-photo-own-af1708c190_THUMB.webp",
  "thumb_w": 716,
  "thumb_h": 477,
  "full": "assets/own/r-wirepick-photo-own-af1708c190_FULL.webp",
  "full_w": 716,
  "full_h": 538
 },
 "r-wirepick-photo-own-571416c9cf": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Guided mast and lifting carriage",
  "config": "Guided mast and lifting carriage",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-571416c9cf_THUMB.webp",
  "preview_w": 344,
  "preview_h": 229,
  "thumb": "assets/own/r-wirepick-photo-own-571416c9cf_THUMB.webp",
  "thumb_w": 344,
  "thumb_h": 229,
  "full": "assets/own/r-wirepick-photo-own-571416c9cf_FULL.webp",
  "full_w": 344,
  "full_h": 610
 },
 "r-wirepick-photo-own-c94ce146e1": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Hoist drum and gearbox on the trolley frame, in our workshop",
  "config": "Hoist drum and gearbox on the trolley frame, in our workshop",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-c94ce146e1_THUMB.webp",
  "preview_w": 718,
  "preview_h": 478,
  "thumb": "assets/own/r-wirepick-photo-own-c94ce146e1_THUMB.webp",
  "thumb_w": 718,
  "thumb_h": 478,
  "full": "assets/own/r-wirepick-photo-own-c94ce146e1_FULL.webp",
  "full_w": 718,
  "full_h": 538
 },
 "r-wirepick-photo-own-1ebebfceec": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: End carriage with its travel wheels, in our workshop",
  "config": "End carriage with its travel wheels, in our workshop",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-1ebebfceec_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/r-wirepick-photo-own-1ebebfceec_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/r-wirepick-photo-own-1ebebfceec_FULL.webp",
  "full_w": 1091,
  "full_h": 610
 },
 "r-wirepick-photo-own-ccc5278d9c": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Hangers with C-hooks, PP sheathed and FRP coated, in our workshop",
  "config": "Hangers with C-hooks, PP sheathed and FRP coated, in our workshop",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-ccc5278d9c_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/r-wirepick-photo-own-ccc5278d9c_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/r-wirepick-photo-own-ccc5278d9c_FULL.webp",
  "full_w": 1465,
  "full_h": 712
 },
 "r-wirepick-photo-own-a06a3d2c7b": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Hangers wrapped for dispatch",
  "config": "Hangers wrapped for dispatch",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-a06a3d2c7b_THUMB.webp",
  "preview_w": 444,
  "preview_h": 296,
  "thumb": "assets/own/r-wirepick-photo-own-a06a3d2c7b_THUMB.webp",
  "thumb_w": 444,
  "thumb_h": 296,
  "full": "assets/own/r-wirepick-photo-own-a06a3d2c7b_FULL.webp",
  "full_w": 444,
  "full_h": 334
 },
 "r-wirepick-photo-own-197ec8e87e": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Jet spray tank: PP spray headers along both sides",
  "config": "Jet spray tank: PP spray headers along both sides",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-197ec8e87e_THUMB.webp",
  "preview_w": 697,
  "preview_h": 465,
  "thumb": "assets/own/r-wirepick-photo-own-197ec8e87e_THUMB.webp",
  "thumb_w": 697,
  "thumb_h": 465,
  "full": "assets/own/r-wirepick-photo-own-197ec8e87e_FULL.webp",
  "full_w": 824,
  "full_h": 465
 },
 "r-wirepick-photo-own-8e974ccafb": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Long PP tank in its steel frame, with a tapered lip duct",
  "config": "Long PP tank in its steel frame, with a tapered lip duct",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-8e974ccafb_THUMB.webp",
  "preview_w": 487,
  "preview_h": 324,
  "thumb": "assets/own/r-wirepick-photo-own-8e974ccafb_THUMB.webp",
  "thumb_w": 487,
  "thumb_h": 324,
  "full": "assets/own/r-wirepick-photo-own-8e974ccafb_FULL.webp",
  "full_w": 487,
  "full_h": 365
 },
 "r-wirepick-photo-own-5e9d025221": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: End view of a PP tank: lip ducts on both sides and the drain",
  "config": "End view of a PP tank: lip ducts on both sides and the drain",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-5e9d025221_THUMB.webp",
  "preview_w": 488,
  "preview_h": 325,
  "thumb": "assets/own/r-wirepick-photo-own-5e9d025221_THUMB.webp",
  "thumb_w": 488,
  "thumb_h": 325,
  "full": "assets/own/r-wirepick-photo-own-5e9d025221_FULL.webp",
  "full_w": 488,
  "full_h": 365
 },
 "r-wirepick-photo-own-1d488a6170": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Lip extraction ducting along the tanks",
  "config": "Lip extraction ducting along the tanks",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-1d488a6170_THUMB.webp",
  "preview_w": 421,
  "preview_h": 280,
  "thumb": "assets/own/r-wirepick-photo-own-1d488a6170_THUMB.webp",
  "thumb_w": 421,
  "thumb_h": 280,
  "full": "assets/own/r-wirepick-photo-own-1d488a6170_FULL.webp",
  "full_w": 421,
  "full_h": 594
 },
 "r-wirepick-photo-own-d7339647af": {
  "type": "photo",
  "tag": "Photo",
  "alt": "Photo: Fume scrubber, FRP blower and stack outside the building",
  "config": "Fume scrubber, FRP blower and stack outside the building",
  "verified": true,
  "preview": "assets/own/r-wirepick-photo-own-d7339647af_THUMB.webp",
  "preview_w": 720,
  "preview_h": 480,
  "thumb": "assets/own/r-wirepick-photo-own-d7339647af_THUMB.webp",
  "thumb_w": 720,
  "thumb_h": 480,
  "full": "assets/own/r-wirepick-photo-own-d7339647af_FULL.webp",
  "full_w": 1452,
  "full_h": 585
 },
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
 "r-wirepick": {
  "image": "r-wirepick-photo-own-80e779985b",
  "first": [
   "r-wirepick-photo-own-80e779985b",
   "r-wirepick-photo-own-5832caf803",
   "r-wirepick-photo-own-cb06edaa8d",
   "r-wirepick-photo-own-0ef420392d",
   "r-wirepick-photo-own-af1708c190",
   "r-wirepick-photo-own-571416c9cf",
   "r-wirepick-photo-own-c94ce146e1",
   "r-wirepick-photo-own-1ebebfceec",
   "r-wirepick-photo-own-ccc5278d9c",
   "r-wirepick-photo-own-a06a3d2c7b",
   "r-wirepick-photo-own-197ec8e87e",
   "r-wirepick-photo-own-8e974ccafb",
   "r-wirepick-photo-own-5e9d025221",
   "r-wirepick-photo-own-1d488a6170",
   "r-wirepick-photo-own-d7339647af",
   "r-wirepick-model-own-house",
   "r-wirepick-model-own-load"
  ]
 },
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
