// Geometry of the plant. Units are metres; x along the line from the load end,
// y up, z across (north is -z, the coil bays are on the south, +z side).
import * as THREE from 'three';
import { X, TUN, PARK, HG, SEAT_TANK, SEAT_STAND, TROL_BAY, NF } from './sim.js';

export const COL = {
  pp: '#E7DFC6', ppGrey: '#CFC9B8', ms: '#1B1D21', frp: '#E8D9A0', frame: '#EFE3AE',
  t1: '#1F6BFF', t2: '#FF6A13', teal: '#0FA3A3', yellow: '#FFC400', red: '#E53935',
  scrub: '#6FB7E8', concrete: '#B9B5AD', steel: '#5E6670', rail: '#3A3F45'
};
export const LIQ = {
  hcl: ['#C8E030', 0.86], sp: ['#6EC6FF', 0.7], ri: ['#1E6FE0', 0.8], buf: ['#5C4FD6', 0.82], act: ['#D27BE8', 0.84],
  ph: ['#2EAF5A', 0.86], w2: ['#14B8A6', 0.8], lube: ['#FFB547', 0.9]
};

// ---------- textures, all drawn here, nothing loaded ----------
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function noise(g, w, h, n, a, b) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${a},${Math.random() * b})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); } }
export function makeTextures() {
  const T = {};
  T.concrete = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#BDB8AF'; g.fillRect(0, 0, w, h); noise(g, w, h, 9000, '90,86,80', 0.25); noise(g, w, h, 4000, '240,238,232', 0.25); g.strokeStyle = 'rgba(70,66,60,.55)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, [1, 1]);
  T.ground = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#56663F'; g.fillRect(0, 0, w, h); noise(g, w, h, 6000, '40,58,30', 0.5); noise(g, w, h, 2000, '120,140,80', 0.35); }, [60, 60]);
  T.asphalt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#55585C'; g.fillRect(0, 0, w, h); noise(g, w, h, 7000, '30,30,32', 0.5); noise(g, w, h, 3000, '140,140,140', 0.35); }, [20, 20]);
  // wire turns on the coil surface, used as bump and colour detail
  T.wire = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) { const v = 120 + Math.random() * 60; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, w, 2); g.fillStyle = '#2a2a2a'; g.fillRect(0, y + 3, w, 1); } }, [6, 1]);
  T.wireEnd = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b2b2b'; for (let r = 4; r < 256; r += 3.2) { g.lineWidth = 1.1; g.beginPath(); g.arc(256 + (Math.random() - .5) * 3, 256 + (Math.random() - .5) * 3, r, 0, 7); g.stroke(); } });
  T.scale = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a3a32'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, '120,60,30', 0.5); noise(g, w, h, 3000, '20,18,18', 0.6); }, [3, 1]);
  T.grating = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2a2d31'; g.fillRect(0, 0, w, h); g.fillStyle = '#9aa3ad'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 4, h); for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3); }, [1, 1]);
  T.liquid = (() => {                       // normal map for ripples
    const n = 256, hgt = new Float32Array(n * n);
    for (let o = 0; o < 6; o++) { const f = 2 + o * 3, ph = Math.random() * 7, ph2 = Math.random() * 7; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) hgt[y * n + x] += Math.sin((x / n) * f * 6.283 + ph + Math.sin((y / n) * 6.283 * (o + 1) + ph2)) / (o + 1); }
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = hgt[y * n + (x + 1) % n] - hgt[y * n + (x + n - 1) % n], dy = hgt[((y + 1) % n) * n + x] - hgt[((y + n - 1) % n) * n + x];
      const i = (y * n + x) * 4; im.data[i] = 128 + dx * 40; im.data[i + 1] = 128 + dy * 40; im.data[i + 2] = 255; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t;
  })();
  T.sprite = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  T.drop = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  return T;
}
let LOGO = null;
export function logoBoard(h) {
  if (!LOGO) { LOGO = new THREE.TextureLoader().load(new URL('logo.png', import.meta.url).href); LOGO.colorSpace = THREE.SRGBColorSpace; LOGO.anisotropy = 8; }
  const g = new THREE.Group(), w = h * 900 / 359;
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.04), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.5 })); back.position.z = -0.025; g.add(back);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: LOGO, roughness: 0.5 })); g.add(m); return g;
}
export function textPlate(text, opt = {}) {
  const fs = opt.fs || 64, pad = 24, c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `700 ${fs}px "Space Grotesk", Arial, sans-serif`; const w = Math.ceil(g.measureText(text).width) + pad * 2, h = fs + pad;
  c.width = w; c.height = h; g.font = `700 ${fs}px "Space Grotesk", Arial, sans-serif`;
  g.fillStyle = opt.bg || '#0E7C86'; g.fillRect(0, 0, w, h); g.fillStyle = opt.fg || '#fff'; g.textBaseline = 'middle'; g.fillText(text, pad, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry((w / h) * (opt.h || 0.5), opt.h || 0.5), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
  return m;
}

// ---------- helpers ----------
const M = {};
export function mat(key, color, o = {}) {
  if (M[key]) return M[key];
  return (M[key] = new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.6, metalness: o.m ?? 0.05, ...(o.extra || {}) }));
}
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 24), CYL8 = new THREE.CylinderGeometry(1, 1, 1, 10);
export function box(par, m, w, h, d, x, y, z, o = {}) {
  const e = new THREE.Mesh(BOX, m); e.scale.set(w, h, d); e.position.set(x, y, z);
  if (o.ry) e.rotation.y = o.ry; if (o.rx) e.rotation.x = o.rx; if (o.rz) e.rotation.z = o.rz;
  e.castShadow = o.cast !== false; e.receiveShadow = true; par.add(e); return e;
}
export function cyl(par, m, r, h, x, y, z, o = {}) {
  const e = new THREE.Mesh(o.lo ? CYL8 : CYL, m); e.scale.set(r, h, r); e.position.set(x, y, z);
  if (o.rx) e.rotation.x = o.rx; if (o.rz) e.rotation.z = o.rz; e.castShadow = o.cast !== false; e.receiveShadow = true; par.add(e); return e;
}
// a straight pipe between two points
export function pipe(par, m, r, a, b, lo) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const e = new THREE.Mesh(lo ? CYL8 : CYL, m); e.scale.set(r, len, r); e.position.copy(A).add(B).multiplyScalar(0.5);
  e.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); e.castShadow = true; par.add(e); return e;
}
export function pipeRun(par, m, r, pts, joint) { for (let i = 0; i < pts.length - 1; i++) pipe(par, m, r, pts[i], pts[i + 1]); if (joint) for (const p of pts.slice(1, -1)) { const s = new THREE.Mesh(SPH, m); s.scale.setScalar(r * 1.25); s.position.set(...p); par.add(s); } }
const SPH = new THREE.SphereGeometry(1, 16, 12);
// many boxes of one material as one instanced mesh
export class Boxes {
  constructor(m) { this.m = m; this.list = []; }
  add(w, h, d, x, y, z, ry = 0, rx = 0) { this.list.push([w, h, d, x, y, z, ry, rx]); }
  build(par, cast = true) {
    const im = new THREE.InstancedMesh(BOX, this.m, this.list.length), o = new THREE.Object3D();
    this.list.forEach((b, i) => { o.scale.set(b[0], b[1], b[2]); o.position.set(b[3], b[4], b[5]); o.rotation.set(b[7] || 0, b[6], 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = cast; im.receiveShadow = true; par.add(im); return im;
  }
}
function handrail(B, x0, z0, x1, z1, y, posts = 1.5) {
  const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  B.add(L, 0.05, 0.05, cx, y + 1.1, cz, ry); B.add(L, 0.04, 0.04, cx, y + 0.55, cz, ry); B.add(L, 0.1, 0.012, cx, y + 0.06, cz, ry);
  const n = Math.max(1, Math.round(L / posts)); for (let i = 0; i <= n; i++) B.add(0.05, 1.1, 0.05, x0 + (x1 - x0) * i / n, y + 0.55, z0 + (z1 - z0) * i / n);
}
function ladder(B, x, z, y0, y1, ry = 0) {
  const s = Math.sin(ry), c = Math.cos(ry), off = (u) => [x + c * u, z - s * u];
  const [ax, az] = off(-0.22), [bx, bz] = off(0.22); B.add(0.05, y1 - y0, 0.05, ax, (y0 + y1) / 2, az); B.add(0.05, y1 - y0, 0.05, bx, (y0 + y1) / 2, bz);
  for (let y = y0 + 0.3; y < y1; y += 0.3) B.add(0.44, 0.03, 0.03, x, y, z, ry);
}

// ---------- whole plant ----------
export function buildPlant(scene, T, pickables) {
  const W = { tanks: {}, liquids: [], lids: [], doors: [], frames: [], coils: [], trolleys: { L: [], U: [] }, labels: [] };
  const g = new THREE.Group(); scene.add(g);
  const tag = (o, info) => { o.traverse(c => { if (c.isMesh) { c.userData.info = info; pickables.push(c); } }); };

  // ground and floor
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: T.ground, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; g.add(ground);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(130, 36), new THREE.MeshStandardMaterial({ map: T.asphalt, roughness: 0.95 }));
  yard.rotation.x = -Math.PI / 2; yard.position.set(43.5, -0.01, -1); yard.receiveShadow = true; g.add(yard);
  const fl = mat('floor', '#C9C4BA', { r: 0.85 }); fl.map = T.concrete; T.concrete.repeat.set(1, 1);
  const PX0 = 8.6, PX1 = 82.15, PZ = 1.95, BX0 = -9.5, BX1 = 96.65, BZ = 7;
  const slab = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.3, z1 - z0), fl); m.position.set((x0 + x1) / 2, -0.15, (z0 + z1) / 2); m.receiveShadow = true; g.add(m);
    const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 6, uv.getY(i) * (z1 - z0) / 6); };
  slab(BX0, PX0, -BZ, BZ); slab(PX1, BX1, -BZ, BZ); slab(PX0, PX1, -BZ, -PZ); slab(PX0, PX1, PZ, BZ);
  slab(BX0 - 1, BX1 + 1, BZ, 15.5);                                  // coil bay floors (client)
  const pitM = mat('pit', '#8E8A83', { r: 0.9 }); box(g, pitM, PX1 - PX0, 0.1, 2 * PZ, (PX0 + PX1) / 2, -1.35, 0, { cast: false });
  box(g, pitM, PX1 - PX0, 1.35, 0.1, (PX0 + PX1) / 2, -0.67, -PZ); box(g, pitM, PX1 - PX0, 1.35, 0.1, (PX0 + PX1) / 2, -0.67, PZ);
  // floor paint: aisle lines, stand zones
  const paint = new Boxes(mat('paint', COL.yellow, { r: 0.5 }));
  for (const z of [-3.65, -6.0]) paint.add(BX1 - BX0 - 2, 0.012, 0.12, (BX0 + BX1) / 2, 0.006, z);
  for (let x = BX0 + 3; x < BX1 - 3; x += 7) { paint.add(1.6, 0.012, 0.18, x, 0.007, -4.82); paint.add(0.5, 0.012, 0.5, x + 0.9, 0.007, -4.82, Math.PI / 4); }
  for (const [x0, x1] of [[-0.6, 8.8], [82.0, 94.2]]) { paint.add(x1 - x0, 0.012, 0.12, (x0 + x1) / 2, 0.006, -2.5); paint.add(x1 - x0, 0.012, 0.12, (x0 + x1) / 2, 0.006, 2.4);
    for (let x = x0; x < x1; x += 0.9) paint.add(0.12, 0.012, 1.0, x, 0.006, 3.1, 0.6); }
  paint.build(g, false);

  // ---------- building (client), steel portal frames ----------
  const bld = new THREE.Group(); g.add(bld); W.building = bld;
  const stl = mat('stl', '#4F6D8A', { r: 0.45, m: 0.6 }), stlB = new Boxes(stl), purl = new Boxes(mat('purl', '#8CA0B3', { r: 0.5, m: 0.5 }));
  const xs = []; for (let x = BX0; x <= BX1 + 0.01; x += 6) xs.push(x); if (xs[xs.length - 1] < BX1 - 0.5) xs.push(BX1);
  for (const x of xs) for (const z of [-BZ, BZ]) {
    stlB.add(0.45, 9.6, 0.04, x, 4.8, z); stlB.add(0.04, 9.6, 0.45, x, 4.8, z + (z < 0 ? 0.22 : -0.22)); stlB.add(0.04, 9.6, 0.45, x, 4.8, z + (z < 0 ? -0.22 : 0.22)); // I-column
    stlB.add(0.5, 0.5, 0.9, x, 7.15, z + (z < 0 ? 0.6 : -0.6));            // runway corbel
  }
  for (const x of xs) {                                                    // rafters
    for (const s of [-1, 1]) { const L = Math.hypot(BZ, 2.2), a = Math.atan2(2.2, BZ); const e = box(bld, stl, 0.3, 0.55, L, x, 9.6 + 1.1 + 0.25, s * BZ / 2); e.rotation.x = s * a; }
  }
  for (let k = -6; k <= 6; k++) { const z = k * BZ / 6.2, y = 9.6 + 2.2 * (1 - Math.abs(z / BZ)) + 0.6; purl.add(BX1 - BX0, 0.16, 0.08, (BX0 + BX1) / 2, y, z); }
  stlB.build(bld); purl.build(bld);
  // crane runway girders and rails for the transporters
  const rw = new Boxes(mat('rw', '#E0A21B', { r: 0.45, m: 0.5 })), rl = new Boxes(mat('rail', COL.rail, { r: 0.3, m: 0.9 }));
  for (const z of [-6.45, 6.45]) { rw.add(BX1 - BX0, 0.7, 0.32, (BX0 + BX1) / 2, 7.25, z); rw.add(BX1 - BX0, 0.03, 0.55, (BX0 + BX1) / 2, 7.6, z); rl.add(BX1 - BX0 - 2, 0.1, 0.07, (BX0 + BX1) / 2, 7.66, z);
    for (let x = BX0 + 2; x < BX1; x += 12) rl.add(0.25, 0.2, 0.3, x, 7.72, z); }  // end stops / clips
  rw.build(bld); rl.build(bld);
  // cladding and roof, toggled from the menu
  const wallM = new THREE.MeshStandardMaterial({ color: '#9FB4C7', roughness: 0.5, metalness: 0.3, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  const brick = mat('brick', '#B5654A', { r: 0.9 });
  const clad = new THREE.Group(); bld.add(clad); W.clad = clad;
  box(clad, brick, BX1 - BX0, 2.4, 0.25, (BX0 + BX1) / 2, 1.2, -BZ - 0.1);
  for (const [x0, x1] of [[BX0, -1.0], [9.6, 81.2], [94.7, BX1]]) box(clad, brick, x1 - x0, 2.4, 0.25, (x0 + x1) / 2, 1.2, BZ + 0.1);
  for (const x of [BX0 - 0.1, BX1 + 0.1]) box(clad, brick, 0.25, 2.4, 2 * BZ, x, 1.2, 0);
  const sheet = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 2; clad.add(m); };
  sheet(BX1 - BX0, 7.2, (BX0 + BX1) / 2, 6.0, -BZ - 0.1, 0); sheet(BX1 - BX0, 7.2, (BX0 + BX1) / 2, 6.0, BZ + 0.1, 0);
  const girt = new Boxes(mat('purl')); for (const z of [-BZ, BZ]) for (const y of [3.0, 6.0, 9.2]) girt.add(BX1 - BX0, 0.14, 0.06, (BX0 + BX1) / 2, y, z); girt.build(clad);
  const roof = new THREE.Group(); bld.add(roof); W.roof = roof;
  const roofM = new THREE.MeshStandardMaterial({ color: '#C3CED8', roughness: 0.45, metalness: 0.4, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const L = Math.hypot(BZ, 2.2) + 0.6; const m = new THREE.Mesh(new THREE.PlaneGeometry(BX1 - BX0 + 1, L), roofM); m.rotation.x = -Math.PI / 2 + s * -Math.atan2(2.2, BZ); m.position.set((BX0 + BX1) / 2, 9.6 + 1.1 + 0.75, s * BZ / 2); m.receiveShadow = true; m.castShadow = true; roof.add(m);
    for (let x = BX0 + 3; x < BX1; x += 9) { const sk = new THREE.Mesh(new THREE.PlaneGeometry(1.2, L * 0.7), new THREE.MeshStandardMaterial({ color: '#E8F4FF', transparent: true, opacity: 0.55, side: THREE.DoubleSide })); sk.rotation.copy(m.rotation); sk.position.set(x, m.position.y + 0.02, m.position.z); roof.add(sk); } }
  roof.visible = false;

  // ---------- process tanks in the pit ----------
  const msB = new Boxes(mat('ms', COL.ms, { r: 0.55, m: 0.45 }));
  const ppM = mat('pp', COL.pp, { r: 0.5 }), ppG = mat('ppg', COL.ppGrey, { r: 0.55 });
  const ductM = mat('duct', '#D8D2C0', { r: 0.5 }), slotM = mat('slot', '#2B2B2B', { r: 0.8 });
  const RIM = 1.2, BOT = -1.25, WALL = 0.06;
  const ductB = new Boxes(ductM), slotB = new Boxes(slotM), ppB = new Boxes(ppM), supB = new Boxes(mat('sup', '#9C9483', { r: 0.6 }));
  const steamSrc = [], bubbleSrc = [], fumeSrc = [], sprayTanks = [];
  function tank(key, cx, len, kind, info, opt = {}) {
    const grp = new THREE.Group(); grp.position.x = cx; g.add(grp);
    const iw = 3.0, hl = len / 2 + WALL, hw = iw / 2 + WALL, H = RIM - BOT;
    // walls (PP-H 15 mm sheet, drawn thicker so it reads)
    ppB.add(len + 2 * WALL, 0.08, iw + 2 * WALL, cx, BOT + 0.04, 0);
    ppB.add(len + 2 * WALL, H, WALL, cx, (RIM + BOT) / 2, -hw + WALL / 2); ppB.add(len + 2 * WALL, H, WALL, cx, (RIM + BOT) / 2, hw - WALL / 2);
    ppB.add(WALL, H, iw, cx - hl + WALL / 2, (RIM + BOT) / 2, 0); ppB.add(WALL, H, iw, cx + hl - WALL / 2, (RIM + BOT) / 2, 0);
    // rim flange
    ppB.add(len + 0.3, 0.05, 0.14, cx, RIM + 0.025, -hw); ppB.add(len + 0.3, 0.05, 0.14, cx, RIM + 0.025, hw);
    ppB.add(0.14, 0.05, iw + 0.3, cx - hl, RIM + 0.025, 0); ppB.add(0.14, 0.05, iw + 0.3, cx + hl, RIM + 0.025, 0);
    // MS stiffener frame: verticals, two belts, base skids (as in our workshop photos)
    const nv = Math.max(3, Math.round(len / 0.62));
    for (let i = 0; i <= nv; i++) { const x = cx - hl + (2 * hl) * i / nv; for (const s of [-1, 1]) msB.add(0.1, H - 0.1, 0.1, x, (RIM + BOT) / 2 - 0.05, s * (hw + 0.05)); }
    for (const zz of [-1, 0, 1]) for (const s of [-1, 1]) msB.add(0.1, H - 0.1, 0.1, cx + s * (hl + 0.05), (RIM + BOT) / 2 - 0.05, zz * 1.0);
    for (const y of [-0.55, 0.45]) { for (const s of [-1, 1]) { msB.add(len + 0.5, 0.1, 0.16, cx, y, s * (hw + 0.1)); msB.add(0.16, 0.1, iw + 0.5, cx + s * (hl + 0.1), y, 0); } }
    for (let i = 0; i <= Math.round(len / 1.0); i++) msB.add(0.12, 0.12, iw + 0.4, cx - hl + 2 * hl * i / Math.round(len / 1.0), BOT - 0.0, 0);
    // frame seats on the end rims
    for (const xc of kind === 'buf' ? X.buf : [cx]) for (const s of [-1, 1]) { supB.add(0.09, 0.1, iw + 0.12, xc + s * 1.93, SEAT_TANK - 0.05, 0); supB.add(0.2, 0.06, 0.2, xc + s * 1.93, SEAT_TANK - 0.06, -hw); supB.add(0.2, 0.06, 0.2, xc + s * 1.93, SEAT_TANK - 0.06, hw); }
    // lip ducts on both long rims, slot facing the bath, risers to the headers
    for (const s of [-1, 1]) {
      ductB.add(len, 0.42, 0.34, cx, RIM + 0.23, s * (hw + 0.2)); slotB.add(len - 0.2, 0.05, 0.012, cx, RIM + 0.26, s * (hw + 0.025));
      ductB.add(0.42, 0.42, 0.5, cx - hl + 0.3, RIM + 0.23, s * (hw + 0.45));
      ductB.add(0.36, 4.45 - RIM, 0.36, cx - hl + 0.3, (RIM + 4.45) / 2 + 0.1, s * (hw + 0.62));
      ductB.add(0.36, 0.36, 0.35, cx - hl + 0.3, 4.45, s * (hw + 0.8));
    }
    // drain nozzle with flange, as on the real tanks
    cyl(grp, ppM, 0.09, 0.4, -hl - 0.2, BOT + 0.25, 1.1, { rz: Math.PI / 2 }); cyl(grp, ppM, 0.17, 0.05, -hl - 0.42, BOT + 0.25, 1.1, { rz: Math.PI / 2 });
    // liquid
    if (LIQ[kind]) {
      const [c, op] = LIQ[kind];
      const lm = new THREE.MeshStandardMaterial({ color: c, roughness: 0.12, metalness: 0.1, transparent: true, opacity: op * 0.62, depthWrite: false, normalMap: T.liquid, normalScale: new THREE.Vector2(0.4, 0.4), emissive: c, emissiveIntensity: 0.12 });
      const lv = kind === 'sp' ? -0.7 : 1.0;
      const liq = new THREE.Mesh(new THREE.PlaneGeometry(len, iw), lm); liq.rotation.x = -Math.PI / 2; liq.position.set(cx, lv, 0); liq.receiveShadow = true; g.add(liq);
      const body = new THREE.Mesh(new THREE.BoxGeometry(len - 0.02, lv - BOT - 0.1, iw - 0.02), new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.16, roughness: 0.2, depthWrite: false }));
      body.position.set(cx, (lv + BOT + 0.08) / 2, 0); g.add(body);
      W.liquids.push({ m: lm, kind, x: cx, liq, body });
    }
    // heating coils in heated baths (activation, phosphate)
    if (opt.heated) { const hm = mat('heat', '#B0B7BF', { r: 0.3, m: 0.85 }); for (let i = 0; i < 6; i++) pipe(grp, hm, 0.03, [-hl + 0.3, BOT + 0.35 + i * 0.22, -hw + 0.18], [hl - 0.3, BOT + 0.35 + i * 0.22, -hw + 0.18], true);
      steamSrc.push({ x: cx, len, z: 0 }); }
    if (kind === 'hcl') fumeSrc.push({ x: cx, len });
    if (kind === 'sp') {                                                 // spray headers with nozzles
      const nm = mat('noz', '#8FA0B3', { r: 0.35, m: 0.7 });
      for (const s of [-1, 1]) { for (const y of [-0.4, 0.2, 0.8]) { pipe(grp, nm, 0.045, [s * (hl - 0.16), y, -hw + 0.2], [s * (hl - 0.16), y, hw - 0.2], true);
          for (let z = -hw + 0.35; z < hw - 0.3; z += 0.35) cyl(grp, nm, 0.03, 0.12, s * (hl - 0.23), y, z, { rz: Math.PI / 2, lo: true }); }
        pipe(grp, nm, 0.06, [s * (hl - 0.16), -0.4, hw - 0.2], [s * (hl - 0.16), RIM + 0.3, hw - 0.2], true); }
      sprayTanks.push({ x: cx, len });
    }
    W.tanks[key] = { x: cx, len, kind, grp };
    grp.userData.info = info; tag(grp, info);
    // pick box for the whole tank
    const pk = new THREE.Mesh(new THREE.BoxGeometry(len + 0.3, H, iw + 0.3), new THREE.MeshBasicMaterial({ visible: false })); pk.position.set(cx, (RIM + BOT) / 2, 0); pk.userData.info = info; g.add(pk); pickables.push(pk);
    if (kind !== 'buf') bubbleSrc.push({ x: cx, len, kind });
    return grp;
  }
  X.hcl.forEach((x, i) => tank('hcl' + i, x, 4.0, 'hcl', 'hcl'));
  tank('sp', X.sp, 4.0, 'sp', 'sp'); tank('ri', X.ri, 4.0, 'ri', 'ri'); tank('buf', (X.buf[0] + X.buf[3]) / 2, 14.8, 'buf', 'buf');
  tank('act', X.act, 4.0, 'act', 'act', { heated: true });
  X.ph.forEach((x, i) => tank('ph' + i, x, 4.0, 'ph', 'ph', { heated: true }));
  tank('w2', X.w2, 4.0, 'w2', 'w2'); tank('lube', X.lube, 4.0, 'lube', 'lube');
  W.steamSrc = steamSrc; W.bubbleSrc = bubbleSrc; W.fumeSrc = fumeSrc; W.sprayTanks = sprayTanks;

  // hot-air dryers, insulated, with two lids each
  const insM = mat('ins', '#9AA6B2', { r: 0.55, m: 0.35 }), insD = mat('insd', '#6E7A86', { r: 0.5, m: 0.4 });
  W.dryers = X.dr.map((cx, d) => {
    const grp = new THREE.Group(); grp.position.x = cx; g.add(grp);
    const hl = 2.15, hw = 1.6, top = 2.45;
    box(grp, insM, 2 * hl, top - BOT, 0.14, 0, (top + BOT) / 2, -hw); box(grp, insM, 2 * hl, top - BOT, 0.14, 0, (top + BOT) / 2, hw);
    box(grp, insM, 0.14, top - BOT, 2 * hw, -hl, (top + BOT) / 2, 0); box(grp, insM, 0.14, top - BOT, 2 * hw, hl, (top + BOT) / 2, 0);
    box(grp, insD, 2 * hl, 0.1, 2 * hw, 0, BOT + 0.05, 0);
    for (let x = -hl; x <= hl + 0.01; x += hl / 3) for (const s of [-1, 1]) box(grp, insD, 0.08, top - 0.1, 0.06, x, top / 2, s * (hw + 0.1));
    for (const s of [-1, 1]) box(grp, insD, 2 * hl + 0.2, 0.08, 0.08, 0, top, s * (hw + 0.04));
    // hot-air inlet ducts from the fan units on the south side
    box(grp, mat('hd', '#D84315', { r: 0.4, m: 0.5 }), 0.7, 0.7, 2.1, -1.0, 1.8, hw + 1.0); box(grp, mat('hd', '#D84315'), 0.7, 0.7, 2.1, 1.0, 1.8, hw + 1.0);
    // seats
    for (const s of [-1, 1]) box(grp, supB.m, 0.09, 0.1, 3.1, s * 1.93, SEAT_TANK - 0.05, 0);
    const lids = [];
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(0, top + 0.06, s * hw); grp.add(piv);
      const lid = box(piv, insM, 2 * hl, 0.12, hw - 0.04, 0, 0, -s * (hw / 2)); for (let x = -hl + 0.3; x < hl; x += 0.6) box(piv, insD, 0.05, 0.06, hw - 0.1, x, 0.09, -s * (hw / 2));
      cyl(piv, mat('cyl', '#C0C8D0', { r: 0.3, m: 0.8 }), 0.05, 1.2, 1.6, -0.6, s * 0.35, { rx: s * 0.5 }); // lid cylinder
      lids.push({ piv, s }); }
    tag(grp, 'dr'); const pk = new THREE.Mesh(new THREE.BoxGeometry(4.4, top - BOT, 3.4), new THREE.MeshBasicMaterial({ visible: false })); pk.position.set(cx, (top + BOT) / 2, 0); pk.userData.info = 'dr'; g.add(pk); pickables.push(pk);
    return { grp, lids, x: cx };
  });
  msB.build(g); ductB.build(g); slotB.build(g, false); ppB.build(g); supB.build(g);

  // ---------- process tunnel ----------
  const tun = new THREE.Group(); g.add(tun); W.tunnel = tun;
  const TH = 5.2, TZ = 2.65, tx0 = TUN[0], tx1 = TUN[1], tl = tx1 - tx0;
  const glass = new THREE.MeshStandardMaterial({ color: '#8FE8E4', roughness: 0.7, metalness: 0, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 0.15 });
  W.tunGlass = glass;
  const wallN = new THREE.Mesh(new THREE.PlaneGeometry(tl, TH), glass); wallN.position.set((tx0 + tx1) / 2, TH / 2, -TZ); tun.add(wallN);
  const wallS = wallN.clone(); wallS.position.z = TZ; tun.add(wallS); W.tunWallS = wallS;
  const RISE = 0.45, SZ = 0.45, rfl = Math.hypot(TZ - SZ, RISE), ra = Math.atan2(RISE, TZ - SZ); W.roofRise = RISE;
  const roofL = new THREE.Mesh(new THREE.PlaneGeometry(tl, rfl), glass); roofL.rotation.set(-Math.PI / 2 - ra, 0, 0); roofL.position.set((tx0 + tx1) / 2, TH + RISE / 2, -(TZ + SZ) / 2); tun.add(roofL);
  const roofR = new THREE.Mesh(new THREE.PlaneGeometry(tl, rfl), glass); roofR.rotation.set(-Math.PI / 2 + ra, 0, 0); roofR.position.set((tx0 + tx1) / 2, TH + RISE / 2, (TZ + SZ) / 2); tun.add(roofR); W.tunRoof = [roofL, roofR];
  // end walls above the doors: gable pieces either side of the mast slot
  const DH = 4.2;
  for (const x of [tx0, tx1]) for (const s of [-1, 1]) {
    const sh = new THREE.Shape([new THREE.Vector2(SZ, DH), new THREE.Vector2(TZ, DH), new THREE.Vector2(TZ, TH), new THREE.Vector2(SZ, TH + RISE)]);
    const e = new THREE.Mesh(new THREE.ShapeGeometry(sh), glass); e.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; e.position.set(x, 0, 0); tun.add(e);
  }
  const tpost = new Boxes(mat('tpost', '#17B5B0', { r: 0.4, m: 0.15 })), brush = new Boxes(mat('brush', '#1E1E1E', { r: 0.95 }));
  for (let x = tx0; x <= tx1 + 0.01; x += tl / Math.round(tl / 1.5)) {
    for (const s of [-1, 1]) { tpost.add(0.08, TH, 0.08, x, TH / 2, s * TZ); tpost.add(0.07, 0.09, rfl, x, TH + RISE / 2 - 0.05, s * (TZ + SZ) / 2, 0, s * ra); }
  }
  for (const s of [-1, 1]) { tpost.add(tl, 0.14, 0.14, (tx0 + tx1) / 2, TH, s * TZ); tpost.add(tl, 0.12, 0.12, (tx0 + tx1) / 2, 0.15, s * TZ); tpost.add(tl, 0.08, 0.08, (tx0 + tx1) / 2, TH / 2, s * TZ);
    tpost.add(tl, 0.18, 0.08, (tx0 + tx1) / 2, TH + RISE + 0.02, s * 0.47); brush.add(tl, 0.14, 0.12, (tx0 + tx1) / 2, TH + RISE - 0.02, s * 0.39); tpost.add(0.1, TH + RISE, 0.1, tx0, (TH + RISE) / 2, s * SZ); tpost.add(0.1, TH + RISE, 0.1, tx1, (TH + RISE) / 2, s * SZ); }
  tpost.build(tun); brush.build(tun);
  // headers inside the tunnel, along both walls
  const hdrM = mat('hdr', '#C8C1AE', { r: 0.5 });
  for (const s of [-1, 1]) box(tun, hdrM, tl - 1, 0.62, 0.62, (tx0 + tx1) / 2, 4.45, s * (TZ - 0.45));
  // nameplate on the north wall
  for (const s of [-1, 1]) for (const x of [24, 64]) { const lg = logoBoard(1.0); lg.position.set(x - 2.2, 4.45, s * (TZ + 0.03)); if (s < 0) lg.rotation.y = Math.PI; tun.add(lg);
    const np = textPlate('PROCESS TUNNEL  PP/FRP', { h: 0.5, bg: '#0B5FA5' }); np.position.set(x + 1.6, 4.45, s * (TZ + 0.03)); if (s < 0) np.rotation.y = Math.PI; tun.add(np); }
  // personnel doors on the north side
  for (const x of [22, 46, 70]) { box(tun, mat('pdoor', '#FFB300', { r: 0.5 }), 1.0, 2.1, 0.06, x, 1.05, -TZ - 0.02); box(tun, mat('pwin', '#BDEBFF', { r: 0.1, m: 0.2 }), 0.5, 0.5, 0.07, x, 1.6, -TZ - 0.02); }
  tag(tun, 'tunnel');
  // pneumatic PP doors at both ends: two leaves hinged at the side walls, swinging outwards
  const dM = mat('door', '#FF9F1C', { r: 0.45 }), dW = mat('dwin', '#BDEBFF', { r: 0.1 }), hgM = mat('hinge', '#5F6B76', { r: 0.35, m: 0.8 }), actM = mat('act', '#C0C8D0', { r: 0.3, m: 0.85 });
  for (const x of [tx0, tx1]) {
    const leaves = [], dir = x === tx0 ? -1 : 1, lw = TZ - 0.03;
    for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(x + dir * 0.06, 0, s * TZ); tun.add(piv);
      box(piv, dM, 0.08, DH - 0.06, lw, 0, DH / 2 + 0.01, -s * lw / 2); box(piv, dW, 0.09, 0.9, 1.0, 0, 2.7, -s * lw * 0.55);
      for (const y of [0.5, 1.6, 3.4]) box(piv, mat('drib', '#E07B00'), 0.12, 0.08, lw - 0.1, 0, y, -s * lw / 2);
      box(piv, mat('drib'), 0.12, DH - 0.2, 0.08, 0, DH / 2, -s * (lw - 0.06)); box(piv, mat('seal', '#222', { r: 0.9 }), 0.1, DH - 0.1, 0.04, 0, DH / 2, -s * (lw - 0.01));
      leaves.push({ piv, s, dir }); }
    for (const s of [-1, 1]) { for (const y of [0.5, 2.0, 3.6]) cyl(tun, hgM, 0.06, 0.3, x + dir * 0.06, y, s * TZ); cyl(tun, actM, 0.13, 0.5, x + dir * 0.06, DH + 0.3, s * TZ); box(tun, mat('actb', '#37474F', { m: 0.5 }), 0.3, 0.2, 0.3, x + dir * 0.06, DH + 0.62, s * TZ); }
    W.doors.push({ x, leaves });
  }

  // ---------- load and unload stands ----------
  const standM = mat('stand', '#2E7D32', { r: 0.5, m: 0.4 });
  const stands = (xs, info) => xs.forEach(x => { const sg = new THREE.Group(); sg.position.x = x; g.add(sg);
    for (const s of [-1, 1]) { for (const e of [-1, 1]) { box(sg, standM, 0.2, SEAT_STAND, 0.2, s * 2.05, SEAT_STAND / 2, e * 0.9); box(sg, standM, 0.5, 0.04, 0.5, s * 2.05, 0.02, e * 0.9); }
      box(sg, standM, 0.26, 0.16, 2.0, s * 2.0, SEAT_STAND - 0.08, 0); box(sg, mat('vseat', '#C9B458'), 0.14, 0.1, 0.36, s * 1.9, SEAT_STAND - 0.04, 0);
      box(sg, standM, 0.08, 1.9, 0.08, s * 2.05, 1.2, 0.9, { rx: 0.5 }); box(sg, standM, 0.08, 1.9, 0.08, s * 2.05, 1.2, -0.9, { rx: -0.5 }); }
    tag(sg, info); });
  stands(X.load, 'load'); stands(X.unl, 'unl');

  // ---------- coil trolleys: rails from the coil bays (south) to the stands, at right angles to the hangers ----------
  const railB = new Boxes(mat('rail', COL.rail));
  const trolM = mat('trol', '#00A3A3', { r: 0.45, m: 0.4 }), sadM = mat('sad', '#263238', { r: 0.6, m: 0.5 });
  const mkTrolley = (x, side, n) => {
    for (const s of [-1, 1]) { railB.add(0.08, 0.12, 13.2, x + s * 1.25, 0.06, 5.3); for (let z = -1.0; z < 11.8; z += 0.8) railB.add(0.25, 0.04, 0.14, x + s * 1.25, 0.02, z); }
    railB.add(0.3, 0.5, 0.3, x - 1.25, 0.25, -1.25); railB.add(0.3, 0.5, 0.3, x + 1.25, 0.25, -1.25);
    const tg = new THREE.Group(); tg.position.set(x, 0, TROL_BAY); g.add(tg);
    box(tg, trolM, 3.4, 0.28, 2.0, 0, 0.32, 0.05); box(tg, mat('trolD', '#007C7C', { r: 0.5 }), 3.5, 0.1, 2.1, 0, 0.2, 0.05);
    for (const s of [-1, 1]) for (const zz of [-0.7, 0.8]) cyl(tg, mat('wheel', '#222', { r: 0.4, m: 0.6 }), 0.17, 0.1, s * 1.25, 0.17, zz, { rz: Math.PI / 2 });
    box(tg, mat('motor', '#37474F', { r: 0.5, m: 0.5 }), 0.5, 0.35, 0.45, 0, 0.6, 0.85); cyl(tg, mat('reel', '#FFB300', { r: 0.5 }), 0.25, 0.2, -1.5, 0.6, 0.85, { rz: Math.PI / 2 });
    const sads = [];
    for (const cxx of HG.cx) { const sg = new THREE.Group(); sg.position.set(cxx, 0, 0); tg.add(sg);
      box(sg, sadM, 0.5, 0.12, 1.3, 0, 0.5, 0); box(sg, sadM, 0.12, 0.3, 1.3, -0.22, 0.6, 0, { rz: 0.6 }); box(sg, sadM, 0.12, 0.3, 1.3, 0.22, 0.6, 0, { rz: -0.6 });
      cyl(sg, mat('jack', '#B0BEC5', { r: 0.3, m: 0.8 }), 0.07, 0.4, 0, 0.3, 0.45); sads.push(sg); }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: '#FFB300', emissive: '#FF8F00', emissiveIntensity: 1 })); beacon.position.set(1.5, 0.55, 0.9); tg.add(beacon);
    tag(tg, 'trolley'); W.trolleys[side][n] = { g: tg, sads, x, beacon };
  };
  mkTrolley(X.load[0], 'L', 0); mkTrolley(X.load[1], 'L', 1); mkTrolley(X.unl[0], 'U', 0); mkTrolley(X.unl[1], 'U', 1);
  railB.build(g);

  // ---------- hanger park (2 slots) and a two-level standby rack (6 hangers), at the load end ----------
  const rackM = mat('rack', '#5E35B1', { r: 0.45, m: 0.4 }), rackB = new Boxes(rackM);
  const rackAt = (px, pz, ys) => { for (const s of [-1, 1]) { for (const e of [-1, 1]) rackB.add(0.16, ys[ys.length - 1], 0.16, px + s * 2.05, ys[ys.length - 1] / 2, pz + e * 0.32); for (const y of ys) rackB.add(0.2, 0.12, 0.8, px + s * 2.0, y - 0.06, pz); } };
  PARK.forEach(p => rackAt(p.x, p.z, [SEAT_STAND]));
  W.spare = []; for (const x of [-7.2, -2.8]) for (const y of [SEAT_STAND, 4.35]) for (const z of [2.0, 4.6]) W.spare.push([x, y, z]);
  W.spare.length = 6; for (const x of [-7.2, -2.8]) for (const z of [2.0, 4.6]) rackAt(x, z, x === -2.8 && z === 4.6 ? [SEAT_STAND] : [SEAT_STAND, 4.35]);
  rackB.build(g);
  for (const [x, z, w, d] of [[-5.0, -2.6, 8.8, 2.2], [-5.0, 3.3, 8.8, 5.0]]) { const rk = new THREE.Mesh(new THREE.BoxGeometry(w, 5.0, d), new THREE.MeshBasicMaterial({ visible: false })); rk.position.set(x, 2.5, z); rk.userData.info = 'park'; g.add(rk); pickables.push(rk); }

  // ---------- coil bays (client) with EOT cranes and coil stacks ----------
  W.bays = {};
  const crM = mat('crane', '#FFD000', { r: 0.45, m: 0.4 });
  for (const [side, x0, x1] of [['L', -1.2, 9.7], ['U', 81.0, 94.9]]) {
    const cx = (x0 + x1) / 2, bw = x1 - x0, rwB = new Boxes(mat('brw', '#607D8B', { r: 0.5, m: 0.5 }));
    for (const x of [x0, x1]) { for (let z = 7.5; z <= 15.2; z += 3.85) rwB.add(0.35, 6.2, 0.35, x, 3.1, z); rwB.add(0.35, 0.5, 8.2, x, 5.95, 11.3); }
    rwB.build(g);
    const br = new THREE.Group(); br.position.set(cx, 0, 12); g.add(br);
    box(br, crM, bw - 0.2, 0.5, 0.3, 0, 6.45, -0.4); box(br, crM, bw - 0.2, 0.5, 0.3, 0, 6.45, 0.4);
    for (const s of [-1, 1]) box(br, crM, 0.5, 0.45, 2.0, s * (bw / 2 - 0.2), 6.4, 0);
    const tr = new THREE.Group(); tr.position.set(0, 0, 0); br.add(tr); box(tr, mat('crt', '#F57F17', { r: 0.5 }), 1.3, 0.45, 1.3, 0, 6.85, 0);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), mat('rope', '#333', { m: 0.8, r: 0.4 })); tr.add(rope);
    const hook = new THREE.Group(); tr.add(hook); box(hook, mat('cblk', '#FFB300', { r: 0.4 }), 0.4, 0.5, 0.3, 0, 0.35, 0); box(hook, mat('tong', '#455A64', { m: 0.7, r: 0.4 }), 0.12, 0.12, 1.7, 0, 0.05, 0);   // C-hook for coils
    box(hook, mat('tong'), 0.12, 1.2, 0.12, 0, -0.55, -0.85); box(hook, mat('tong'), 0.12, 0.12, 1.7, 0, -1.1, 0);
    W.bays[side] = { br, tr, rope, hook, x0, x1 };
    const lbl = textPlate(side === 'L' ? 'COIL BAY  RAW COILS' : 'COIL BAY  FINISHED COILS', { h: 0.6, bg: '#455A64' }); lbl.position.set(cx, 4.5, 15.2); lbl.rotation.y = Math.PI; g.add(lbl);
    const pk = new THREE.Mesh(new THREE.BoxGeometry(bw, 8, 8), new THREE.MeshBasicMaterial({ visible: false })); pk.position.set(cx, 4, 11.3); pk.userData.info = side === 'L' ? 'bayL' : 'bayU'; g.add(pk); pickables.push(pk);
  }

  // ---------- fume scrubbers, blowers, stacks, ducting ----------
  const scM = mat('scrub', COL.scrub, { r: 0.4, m: 0.1 }), scD = mat('scrubD', '#3D8FC6', { r: 0.4 }), platB = new Boxes(mat('plat', '#FFC400', { r: 0.5, m: 0.3 })), grB = new Boxes(mat('grate', '#3A3F45', { r: 0.6, m: 0.6 }));
  W.stacks = [];
  for (const [sx, zx0, zx1, name] of [[29.0, TUN[0] + 0.5, 50.7, 'sc1'], [65.9, 50.7, TUN[1] - 0.5, 'sc2']]) {
    const sg = new THREE.Group(); g.add(sg); const z0 = -11.5;
    cyl(sg, scD, 2.2, 1.4, sx, 0.7, z0); cyl(sg, scM, 1.8, 7.0, sx, 4.9, z0); cyl(sg, scD, 1.86, 0.25, sx, 3.2, z0); cyl(sg, scD, 1.86, 0.25, sx, 6.0, z0); cyl(sg, scD, 1.86, 0.25, sx, 8.3, z0);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.8, 1.4, 32), scM); cone.position.set(sx, 9.1, z0); cone.castShadow = true; sg.add(cone);
    for (const y of [2.0, 4.6, 7.2]) { box(sg, mat('win', '#BDEBFF', { r: 0.1 }), 0.5, 0.35, 0.06, sx, y, z0 + 1.81); }
    // platform with handrail and cage ladder
    const py = 8.6; { const gm = new THREE.MeshStandardMaterial({ map: T.grating, roughness: 0.6, metalness: 0.6, side: THREE.DoubleSide }); T.grating.repeat.set(6, 1); const rg = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.75, 48, 1), gm); rg.rotation.x = -Math.PI / 2; rg.position.set(sx, py, z0); rg.receiveShadow = true; rg.castShadow = true; sg.add(rg); }
    for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; platB.add(0.05, 1.1, 0.05, sx + Math.cos(an) * 2.7, py + 0.55, z0 + Math.sin(an) * 2.7); platB.add(0.75, 0.05, 0.05, sx + Math.cos(an + 0.13) * 2.7, py + 1.1, z0 + Math.sin(an + 0.13) * 2.7, -an - 0.13 - Math.PI / 2); }
    ladder(platB, sx - 2.05, z0 + 0.3, 0, py, Math.PI / 2);
    // recirculation pumps
    for (const d of [-1, 1]) { box(sg, mat('pump', '#1565C0', { r: 0.4, m: 0.4 }), 0.8, 0.5, 0.5, sx + 2.8, 0.25, z0 + d * 0.9); cyl(sg, mat('pmot', '#455A64', { r: 0.4, m: 0.5 }), 0.22, 0.6, sx + 3.3, 0.35, z0 + d * 0.9, { rz: Math.PI / 2 });
      pipeRun(sg, mat('rpipe', '#90A4AE', { r: 0.3, m: 0.6 }), 0.07, [[sx + 2.5, 0.4, z0 + d * 0.9], [sx + 2.1, 0.4, z0 + d * 0.9], [sx + 2.1, 8.0, z0 + d * 0.9], [sx + 1.6, 8.0, z0 + d * 0.5]], true); }
    // blower (FRP centrifugal) and motor
    const bx = sx + 4.4; cyl(sg, scD, 1.25, 1.0, bx, 1.8, z0, { rx: Math.PI / 2 }); box(sg, scD, 1.0, 1.4, 1.0, bx + 0.9, 2.6, z0); box(sg, mat('base', '#37474F', { m: 0.5, r: 0.5 }), 3.4, 0.4, 2.2, bx + 0.5, 0.2, z0);
    cyl(sg, mat('bmot', '#2E7D32', { r: 0.4, m: 0.5 }), 0.45, 1.1, bx, 1.8, z0 + 1.2, { rx: Math.PI / 2 }); box(sg, mat('belt', '#212121'), 0.3, 1.2, 0.3, bx, 1.5, z0 + 0.75);
    // duct scrubber top -> blower inlet, blower -> stack
    pipeRun(sg, scD, 0.55, [[sx, 9.6, z0], [sx, 10.3, z0], [bx, 10.3, z0], [bx, 2.4, z0 - 0.7]], true);
    const stx = sx + 7.8; cyl(sg, scM, 0.75, 16, stx, 8, z0); cyl(sg, scD, 0.85, 0.3, stx, 15.9, z0); cyl(sg, scD, 0.8, 0.25, stx, 10, z0);
    pipeRun(sg, scD, 0.5, [[bx + 0.9, 3.3, z0], [bx + 0.9, 4.2, z0], [stx, 4.2, z0]], true);
    // guy ring + sampling platform on stack
    { const rg = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.35, 32, 1), mat('stgr', '#3A3F45', { r: 0.6, m: 0.6, extra: { side: THREE.DoubleSide } })); rg.rotation.x = -Math.PI / 2; rg.position.set(stx, 12, z0); sg.add(rg); } for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; platB.add(0.04, 1.0, 0.04, stx + Math.cos(an) * 1.3, 12.5, z0 + Math.sin(an) * 1.3); }
    ladder(platB, stx + 0.95, z0 + 0.4, 0.3, 12, 0);
    W.stacks.push({ x: stx, z: z0, y: 16.1 });
    // main duct from the tunnel headers: north header straight out, south header over the roof space
    const zm = (zx0 + zx1) / 2;
    pipeRun(sg, scD, 0.42, [[zm, 4.45, -TZ + 0.45], [zm, 4.45, -7.6], [zm, 4.45, -9.0], [sx, 4.45, -9.0], [sx, 4.45, z0 + 1.9]], true);
    pipeRun(sg, scD, 0.36, [[zm + 2, 4.45, TZ - 0.45], [zm + 2, 4.45, 7.7], [zm + 2, 12.4, 7.7], [zm + 2, 12.4, -7.7], [zm + 2, 4.45, -7.7], [zm + 2, 4.45, -9.0], [zm, 4.45, -9.0]], true);
    // header extension along each zone
    tag(sg, 'scrub');
  }
  platB.build(g); grB.build(g);

  // ---------- acid storage in a bund ----------
  const acid = new THREE.Group(); g.add(acid); const ax0 = 40.6, az = -15.7;
  const bundM = mat('bund', '#A1887F', { r: 0.9 });
  box(acid, mat('bundf', '#8D6E63', { r: 0.9 }), 12.4, 0.1, 5.2, ax0 + 6, 0.05, az); for (const s of [-1, 1]) { box(acid, bundM, 12.4, 0.9, 0.2, ax0 + 6, 0.45, az + s * 2.6); box(acid, bundM, 0.2, 0.9, 5.2, ax0 + 6 + s * 6.2, 0.45, az); }
  ['HCl 30 m³', 'HCl 30 m³', 'Spent 30 m³'].forEach((nm, i) => {
    const x = ax0 + 2 + i * 4, fm = mat('frpTank' + i, i < 2 ? '#E9C46A' : '#C48A5A', { r: 0.45 });
    cyl(acid, fm, 1.55, 4.2, x, 2.25, az); const dome = new THREE.Mesh(new THREE.SphereGeometry(1.55, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), fm); dome.scale.y = 0.3; dome.position.set(x, 4.35, az); dome.castShadow = true; acid.add(dome);
    cyl(acid, mat('band' + i, i < 2 ? '#D32F2F' : '#6D4C41'), 1.57, 0.25, x, 3.6, az);
    cyl(acid, mat('lvl', '#ECEFF1', { r: 0.1 }), 0.05, 3.6, x + 1.6, 2.2, az, { lo: true }); cyl(acid, mat('vent', '#90A4AE'), 0.1, 0.6, x, 4.9, az);
    ladder(platB, x - 1.62, az, 0.1, 4.6, Math.PI / 2);
    const pl = textPlate(nm, { h: 0.38, bg: i < 2 ? '#C62828' : '#5D4037' }); pl.position.set(x, 2.4, az + 1.57); acid.add(pl);
  });
  for (let i = 0; i < 3; i++) { box(acid, mat('apump', '#1565C0', { r: 0.4 }), 0.6, 0.45, 0.4, ax0 + 2 + i * 4, 0.35, az + 2.1); }
  pipeRun(acid, mat('apipe', '#F9A825', { r: 0.4 }), 0.06, [[ax0 + 2, 0.5, az + 2.3], [ax0 + 2, 3.8, az + 2.3], [ax0 + 2, 3.8, -8.2], [18, 3.8, -8.2], [18, 3.8, -TZ - 0.1]], true);
  pipeRun(acid, mat('spipe', '#8D6E63', { r: 0.4 }), 0.06, [[ax0 + 10, 0.5, az + 2.3], [ax0 + 10, 3.5, az + 2.3], [ax0 + 10, 3.5, -8.5], [16, 3.5, -8.5], [16, 3.5, -TZ - 0.1]], true);
  tag(acid, 'acid');

  // ---------- control room, MCC, belt filters, dryer fan units, hot-water generator ----------
  const cr = new THREE.Group(); g.add(cr);
  box(cr, mat('cab', '#ECEFF1', { r: 0.5 }), 6.6, 3.0, 2.0, 40.5, 1.5, 5.5); box(cr, mat('cabwin', '#7FD3FF', { r: 0.05, m: 0.2 }), 4.6, 1.0, 0.05, 40.5, 1.9, 4.48);
  box(cr, mat('ac', '#B0BEC5', { r: 0.5 }), 0.9, 0.6, 0.35, 42.8, 2.6, 6.6); box(cr, mat('cabdoor', '#1565C0'), 0.9, 2.1, 0.05, 38.0, 1.05, 4.48);
  const scr = textPlate('CONTROL ROOM  PLC / SCADA', { h: 0.35, bg: '#1565C0' }); scr.position.set(40.5, 2.75, 4.47); scr.rotation.y = Math.PI; cr.add(scr);
  tag(cr, 'ctrl');
  const mcc = new THREE.Group(); g.add(mcc);
  for (let i = 0; i < 7; i++) { const x = 44.6 + i * 0.8; box(mcc, mat('mcc', '#B0BEC5', { r: 0.4, m: 0.4 }), 0.78, 2.2, 0.8, x, 1.1, 5.9); box(mcc, mat('led' + (i % 3), ['#00E676', '#FFEA00', '#FF1744'][i % 3], { extra: { emissive: ['#00E676', '#FFEA00', '#FF1744'][i % 3], emissiveIntensity: 1.2 } }), 0.06, 0.06, 0.02, x - 0.2, 1.8, 5.49);
    box(mcc, mat('hmi', '#263238', { r: 0.3 }), 0.3, 0.2, 0.02, x + 0.1, 1.5, 5.49); }
  tag(mcc, 'mcc');
  // belt filters for the two phosphate tanks
  const bf = new THREE.Group(); g.add(bf);
  X.ph.forEach((x, i) => { const z = 5.5, bm = mat('bf', '#7E57C2', { r: 0.45, m: 0.3 });
    box(bf, bm, 3.4, 0.12, 1.4, x, 1.0, z); for (const s of [-1, 1]) for (const e of [-1, 1]) box(bf, bm, 0.1, 1.0, 0.1, x + s * 1.6, 0.5, z + e * 0.6);
    box(bf, mat('belt2', '#ECEFF1', { r: 0.8 }), 3.2, 0.04, 1.2, x, 1.08, z); cyl(bf, mat('roll', '#F5F5F5', { r: 0.7 }), 0.25, 1.25, x - 1.8, 1.25, z, { rx: Math.PI / 2 });
    box(bf, mat('sludge', '#5D4037', { r: 0.9 }), 0.9, 0.6, 1.0, x + 2.05, 0.3, z); box(bf, mat('bfp', '#4527A0'), 0.6, 0.5, 0.5, x - 1.2, 0.25, z + 0.9);
    pipeRun(bf, mat('bfpipe', '#9575CD', { r: 0.4 }), 0.06, [[x - 0.6, RIM - 0.1, 1.6], [x - 0.6, 3.5, 1.6], [x - 0.6, 3.5, 4.8], [x - 0.6, 1.3, 4.8]], true);
    pipeRun(bf, mat('bfpipe'), 0.06, [[x + 0.6, 0.5, z - 0.5], [x + 0.6, 3.2, z - 0.5], [x + 0.6, 3.2, 1.6], [x + 0.6, RIM - 0.1, 1.6]], true); });
  tag(bf, 'bf');
  // dryer fan + heater battery units
  const df = new THREE.Group(); g.add(df);
  X.dr.forEach(x => { box(df, mat('dfan', '#D84315', { r: 0.4, m: 0.4 }), 3.0, 1.6, 1.6, x, 0.8, 5.6); cyl(df, mat('dfm', '#37474F', { m: 0.5, r: 0.4 }), 0.4, 0.8, x - 1.0, 1.9, 5.6, { lo: false });
    box(df, mat('dhb', '#FF7043', { r: 0.4 }), 1.4, 1.3, 1.2, x + 0.5, 2.25, 5.6); for (let i = 0; i < 6; i++) box(df, mat('fin', '#BF360C'), 0.04, 1.1, 1.0, x - 0.05 + i * 0.22, 2.25, 4.98);
    pipeRun(df, mat('hd'), 0.32, [[x, 1.6, 4.8], [x, 1.8, 2.7]], true); });
  tag(df, 'dfan');
  // hot-water generator (client) and insulated lines to the heated baths
  const hw = new THREE.Group(); g.add(hw);
  box(hw, mat('hwg', '#C62828', { r: 0.45, m: 0.3 }), 10, 2.3, 2.3, 76.5, 1.15, -15.4); cyl(hw, mat('chim', '#616161', { m: 0.6, r: 0.4 }), 0.35, 8, 80.5, 5.3, -15.4);
  pipeRun(hw, mat('hwp', '#E53935', { r: 0.35 }), 0.09, [[72, 2.0, -14.2], [72, 3.6, -14.2], [72, 3.6, -8.0], [55, 3.6, -8.0], [55, 3.6, -TZ - 0.1]], true);
  pipeRun(hw, mat('hwp2', '#EF9A9A', { r: 0.35 }), 0.09, [[73, 2.0, -14.2], [73, 3.3, -14.2], [73, 3.3, -8.3], [56, 3.3, -8.3], [56, 3.3, -TZ - 0.1]], true);
  tag(hw, 'hwg');

  // ---------- twin hangers: top beam with the two T-hooks (from the SHIVAS drawing) and two C-plates ----------
  const frM = mat('frame', COL.frame, { r: 0.42, m: 0.05 });
  const extr = (pts, holes, depth) => { if (!THREE.ShapeUtils.isClockWise(pts)) pts.reverse(); const sh = new THREE.Shape(pts);
    for (const [hx, hy, r] of holes) { const h = new THREE.Path(); h.absarc(hx, hy, r, 0, Math.PI * 2, true); sh.holes.push(h); }
    const gg = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 10 }); gg.translate(0, 0, -depth / 2); gg.computeVertexNormals(); return gg; };
  const s = HG.len / 1757, P = (px, py) => new THREE.Vector2((886.5 - px) * s, (340 - py) * s);
  // top beam along the line: beam and the two hooks with inward lips, as drawn
  const beamGeo = extr([[8, 258], [125, 215], [1665, 215], [1765, 250], [1765, 340], [8, 340]].map(p => P(...p)),
    [[285, 254], [340, 254], [398, 254], [1375, 254], [1430, 254], [1488, 254]].map(([x, y]) => [(886.5 - x) * s, (340 - y) * s, 0.014]), 0.26);
  // hook plate: the drawing's two hooks, turned 90 degrees so they sit across the width; the T slides in along the line
  const hookGeo = (() => { const pts = [[470, 340], [470, 215], [490, 215], [526, 92], [538, 82], [678, 82], [688, 92], [688, 124], [680, 132], [598, 132], [598, 215],
      [1190, 215], [1190, 135], [1036, 135], [1028, 127], [1028, 93], [1036, 85], [1234, 85], [1246, 95], [1290, 215], [1310, 215], [1310, 340]].map(p => P(...p));
    const gg = extr(pts, [[612, 105], [652, 105], [1075, 108], [1120, 108]].map(([x, y]) => [(886.5 - x) * s, (340 - y) * s, 0.014]), 0.24); gg.rotateY(-Math.PI / 2); return gg; })();
  // C-plate across the width (drawn in z-y, leg on the north side, arm opening south), same proportions as the drawing's C
  const cGeo = (() => { const bt = (340 - 215) * s, lw = 0.2, z0 = HG.legZ, z1 = HG.tipZ, at = HG.armTop;
    const pts = [[z0 - 0.06, bt], [z1 + 0.05, bt], [z1 + 0.05, 0], [z0 + lw + 0.12, 0], [z0 + lw + 0.02, -0.04], [z0 + lw, -0.14], [z0 + lw, at + 0.12], [z0 + lw + 0.02, at + 0.03], [z0 + lw + 0.1, at],
      [z1, at], [z1, at - 0.08], [z0 + lw + 0.05, at - 0.3], [z0 + 0.1, at - 0.31], [z0 + 0.02, at - 0.26], [z0, at - 0.17], [z0, 0], [z0 - 0.06, 0]].map(([z, y]) => new THREE.Vector2(z, y));
    const gg = extr(pts, [], 0.2); gg.rotateY(-Math.PI / 2); return gg; })();
  const mkHanger = (label, info, j) => {
    const f = new THREE.Group(); const m = new THREE.Mesh(beamGeo, frM); m.castShadow = true; m.receiveShadow = true; f.add(m); const hp = new THREE.Mesh(hookGeo, frM); hp.castShadow = true; f.add(hp);
    for (const cx of HG.cx) { const c = new THREE.Mesh(cGeo, frM); c.position.x = cx; c.castShadow = true; c.receiveShadow = true; f.add(c); box(f, frM, 0.5, 0.06, 0.4, cx, -0.03, 0); }
    const num = textPlate(label, { h: 0.16, bg: '#0D47A1' }); num.position.set(0.55, 0.14, 0.142); f.add(num); const num2 = num.clone(); num2.position.z = -0.142; num2.rotation.y = Math.PI; f.add(num2);
    f.traverse(c => { if (c.isMesh) { c.userData.info = info; if (j !== undefined) c.userData.frame = j; pickables.push(c); } });
    g.add(f); return f;
  };
  for (let j = 0; j < NF; j++) W.frames.push(mkHanger('H' + String(j + 1).padStart(2, '0'), 'frame', j));
  W.spare.forEach((p, i) => { const f = mkHanger('H' + String(NF + i + 1).padStart(2, '0'), 'spare'); f.position.set(...p); });

  // ---------- wire rod coils (pool) ----------
  const coilGeo = (() => {
    const o = new THREE.CylinderGeometry(0.625, 0.625, HG.coilLen, 72, 1, true); o.rotateX(Math.PI / 2);
    const i = new THREE.CylinderGeometry(0.425, 0.425, HG.coilLen, 48, 1, true); i.rotateX(Math.PI / 2);
    const e = new THREE.RingGeometry(0.425, 0.625, 72, 3);
    return { o, i, e };
  })();
  const strapM = mat('strap', '#263238', { r: 0.35, m: 0.85 });
  for (let n = 0; n < 24; n++) {
    const c = new THREE.Group();
    const cm = new THREE.MeshStandardMaterial({ color: '#4A3A32', roughness: 0.85, metalness: 0.35, bumpMap: T.wire, bumpScale: 2.2 });
    const em = new THREE.MeshStandardMaterial({ color: '#4A3A32', roughness: 0.85, metalness: 0.35, bumpMap: T.wireEnd, bumpScale: 2.0 });
    const im = new THREE.MeshStandardMaterial({ color: '#3a2f2a', roughness: 0.9, metalness: 0.3, side: THREE.BackSide });
    const o = new THREE.Mesh(coilGeo.o, cm), i = new THREE.Mesh(coilGeo.i, im), e1 = new THREE.Mesh(coilGeo.e, em), e2 = new THREE.Mesh(coilGeo.e, em);
    e1.position.z = HG.coilLen / 2; e2.position.z = -HG.coilLen / 2; e2.rotation.y = Math.PI; [o, i, e1, e2].forEach(m => { m.castShadow = true; m.receiveShadow = true; c.add(m); });
    for (let a = 0; a < 4; a++) { const s = new THREE.Group(); s.rotation.z = a * Math.PI / 2 + Math.PI / 4; c.add(s);
      box(s, strapM, 0.035, 0.012, HG.coilLen + 0.02, 0, 0.632, 0, { cast: false }); box(s, strapM, 0.035, 0.012, HG.coilLen, 0, 0.418, 0, { cast: false });
      box(s, strapM, 0.035, 0.215, 0.012, 0, 0.525, HG.coilLen / 2 + 0.012, { cast: false }); box(s, strapM, 0.035, 0.215, 0.012, 0, 0.525, -HG.coilLen / 2 - 0.012, { cast: false }); }
    c.userData.mats = [cm, em, im]; c.visible = false;
    c.traverse(m => { if (m.isMesh) { m.userData.info = 'coil'; pickables.push(m); } });
    g.add(c); W.coils.push(c);
  }
  // coil stacks in the bays (instanced)
  const stackGeo = new THREE.CylinderGeometry(0.625, 0.625, 1.5, 40); stackGeo.rotateX(Math.PI / 2);
  const mkStack = (n, color, rough, metal) => { const m = new THREE.InstancedMesh(stackGeo, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, bumpMap: T.wire, bumpScale: 2 }), n); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const o3 = new THREE.Object3D();
  W.rawStack = mkStack(11, '#4A3A32', 0.85, 0.35); W.finStack = mkStack(14, '#D8D4C4', 0.65, 0.25);
  W.stackPos = (side, i) => { const bx = side === 'L' ? -0.6 : 81.6, row = i < 6 ? 0 : 1, k = row ? i - 6 : i; return [bx + 1.35 * k + (row ? 0.67 : 0) + 0.2, 0.625 + row * 1.08, 14.0]; };
  for (let i = 0; i < 11; i++) { o3.position.set(...W.stackPos('L', i)); o3.updateMatrix(); W.rawStack.setMatrixAt(i, o3.matrix); }
  for (let i = 0; i < 14; i++) { const p = W.stackPos('U', i % 11); o3.position.set(p[0], p[1], p[2] - (i >= 11 ? 0 : 0)); o3.updateMatrix(); W.finStack.setMatrixAt(i, o3.matrix); }

  // ---------- transporters (2), on the runway, rigid guided mast through the roof slot ----------
  W.trans = [COL.t1, COL.t2].map((c, n) => {
    const tg = new THREE.Group(); g.add(tg); const cm = mat('tr' + n, c, { r: 0.35, m: 0.45 }), dk = mat('trd', '#263238', { r: 0.45, m: 0.6 });
    for (const s of [-1, 1]) { box(tg, cm, 0.55, 0.75, 13.3, s * 0.75, 8.15, 0); box(tg, dk, 0.6, 0.06, 13.3, s * 0.75, 8.55, 0); }
    for (const z of [-6.45, 6.45]) { box(tg, cm, 3.2, 0.7, 0.6, 0, 7.95, z); for (const s of [-1, 1]) { cyl(tg, dk, 0.22, 0.14, s * 1.25, 7.82, z, { rx: Math.PI / 2 }); box(tg, mat('ltm', '#37474F', { m: 0.5 }), 0.5, 0.4, 0.4, s * 1.25, 8.1, z + (z < 0 ? 0.5 : -0.5)); } }
    // walkway with handrail along one girder
    const hr = new Boxes(mat('hr', COL.yellow, { r: 0.5, m: 0.3 })); for (const s of [-1, 1]) hr.add(0.6, 0.04, 13.0, s * 1.35, 8.55, 0); handrail(hr, 1.62, -6.2, 1.62, 6.2, 8.55, 1.3); handrail(hr, -1.62, -6.2, -1.62, 6.2, 8.55, 1.3); hr.build(tg);
    // festoon cable along runway side
    box(tg, dk, 0.8, 0.5, 0.6, 1.0, 8.3, -6.0);
    // hoist trolley
    const tr = new THREE.Group(); tg.add(tr);
    box(tr, cm, 2.2, 0.9, 2.2, 0, 8.95, 0); box(tr, dk, 1.8, 0.55, 0.8, 0, 9.6, 0.5); cyl(tr, mat('drum', '#90A4AE', { m: 0.8, r: 0.3 }), 0.35, 1.6, 0, 9.65, -0.45, { rz: Math.PI / 2 });
    box(tr, mat('panel', '#ECEFF1', { r: 0.4 }), 0.9, 0.9, 0.35, 1.3, 9.2, 0); const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), new THREE.MeshStandardMaterial({ color: '#FFB300', emissive: '#FF6F00', emissiveIntensity: 1 })); beacon.position.set(-0.8, 9.95, -0.8); tr.add(beacon);
    const plate = textPlate(n ? 'T2' : 'T1', { h: 0.7, bg: c, fs: 90 }); plate.position.set(0, 8.95, 1.11); tr.add(plate); const plate2 = plate.clone(); plate2.position.z = -1.11; plate2.rotation.y = Math.PI; tr.add(plate2);
    // outer mast guide (fixed) from trolley down to just above the roof
    box(tr, dk, 0.75, 2.4, 0.75, 0, 7.3, 0); for (const y of [6.3, 7.3, 8.2]) box(tr, mat('gr', '#FFC400'), 0.85, 0.08, 0.85, 0, y, 0);
    // inner mast (scaled each frame) and grab beam
    const mast = new THREE.Mesh(BOX, mat('mast', '#B0BEC5', { r: 0.3, m: 0.8 })); mast.castShadow = true; tr.add(mast);
    mast.position.z = HG.tX;
    // reverse T lifting head: shaft through the gap between the hanger's two hooks, flange under both hooks
    const grab = new THREE.Group(); grab.position.z = HG.tX; grab.rotation.y = -Math.PI / 2; tr.add(grab);
    box(grab, mat('tfl', '#E0E6EC', { r: 0.3, m: 0.85 }), 1.27, 0.1, 0.24, -0.015 - HG.tX, 0.05, 0);
    box(grab, cm, 0.3, 0.7, 0.24, 0, 0.45, 0); box(grab, cm, 0.5, 0.12, 0.34, 0, 0.82, 0);
    for (const s of [-1, 1]) { box(grab, dk, 0.06, 0.3, 0.2, s * 0.17, 0.3, 0, { rz: s * 0.6 }); box(grab, mat('sens', '#00E5FF', { extra: { emissive: '#00E5FF', emissiveIntensity: 0.8 } }), 0.05, 0.05, 0.05, s * 0.2, 0.7, 0.13); }
    for (const s of [-1, 1]) { const lg = logoBoard(0.5); lg.position.set(s * 1.05, 8.15, -3.2); lg.rotation.y = s * Math.PI / 2; tg.add(lg); }
    tag(tg, n ? 't2' : 't1');
    return { g: tg, tr, mast, grab, beacon, color: c };
  });

  // ---------- forklift (client), four-way reach type ----------
  const fk = new THREE.Group(); g.add(fk);
  box(fk, mat('fk', '#FFB300', { r: 0.4, m: 0.3 }), 1.7, 0.9, 1.6, 0, 0.75, -0.35); box(fk, mat('fkd', '#212121'), 1.75, 0.25, 1.65, 0, 0.25, -0.35);
  for (const s of [-1, 1]) for (const e of [-1, 1]) cyl(fk, mat('tyre', '#111', { r: 0.8 }), 0.25, 0.2, s * 0.75, 0.25, -0.35 + e * 0.55, { rz: Math.PI / 2 });
  const og = new Boxes(mat('og', '#212121', { r: 0.5, m: 0.5 })); for (const s of [-1, 1]) for (const e of [-1, 1]) og.add(0.07, 1.2, 0.07, s * 0.7, 1.8, -0.35 + e * 0.65); og.add(1.5, 0.06, 1.4, 0, 2.4, -0.35); og.build(fk);
  box(fk, mat('seatf', '#263238'), 0.5, 0.3, 0.5, 0, 1.35, -0.5); box(fk, mat('cw', '#F57F17'), 1.6, 0.7, 0.35, 0, 0.75, -1.25);
  const fmast = new THREE.Group(); fk.add(fmast); for (const s of [-1, 1]) box(fmast, mat('fmast', '#424242', { m: 0.7, r: 0.4 }), 0.12, 3.2, 0.15, s * 0.45, 1.6, 0.55);
  const carr = new THREE.Group(); fmast.add(carr); box(carr, mat('carr', '#424242', { m: 0.7, r: 0.4 }), 1.1, 0.5, 0.08, 0, 0.25, 0.65);
  for (const s of [-1, 1]) box(carr, mat('fork', '#616161', { m: 0.8, r: 0.3 }), 0.12, 0.05, 1.4, s * 0.45, 0.02, 1.35);
  const fbeacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshStandardMaterial({ color: '#2979FF', emissive: '#2979FF', emissiveIntensity: 1.5 })); fbeacon.position.set(0.6, 2.5, -0.9); fk.add(fbeacon);
  tag(fk, 'fork'); W.fork = { g: fk, carr, beacon: fbeacon };

  return W;
}
