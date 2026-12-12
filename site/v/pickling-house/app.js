import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as S from './sim.js';
import { buildPlant, makeTextures, COL, LIQ } from './build.js';

const $ = id => document.getElementById(id);
const setLoad = (p, msg) => { $('loadBar').style.width = p + '%'; if (msg) $('loadMsg').textContent = msg; };
const mod = (a, n) => ((a % n) + n) % n, sm = S.sm, lerp = S.lerp, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
setLoad(30, 'Building the plant');
await new Promise(r => setTimeout(r, 30));

// ---------- renderer, scene, camera ----------
const cv = $('cv');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 900);
cam.position.set(66, 40, 66);
const ctl = new OrbitControls(cam, cv);
ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.screenSpacePanning = true; ctl.maxPolarAngle = Math.PI * 0.495; ctl.minDistance = 1.5; ctl.maxDistance = 320;
ctl.target.set(43, 1, 0);
const pm = new THREE.PMREMGenerator(R); const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = envTex;

// sky dome with a gradient
const skyU = { top: { value: new THREE.Color('#5AA6F0') }, bot: { value: new THREE.Color('#DCEBF7') } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 p; void main(){ float h = clamp(p.y*1.6+0.05,0.,1.); gl_FragColor = vec4(mix(bot, top, pow(h,0.7)),1.); }' }));
scene.add(sky);
scene.fog = new THREE.Fog('#DCEBF7', 160, 520);
const hemi = new THREE.HemisphereLight('#DCEEFF', '#6B6458', 0.75); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFF4E2', 2.7); sun.position.set(80, 70, 45); sun.target.position.set(43, 0, 0); scene.add(sun, sun.target);
Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 40, bottom: -40, near: 5, far: 220 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.castShadow = true;

const T = makeTextures();
const pickables = [];
const W = buildPlant(scene, T, pickables);
setLoad(70, 'Placing lights and effects');

// high-bay lamps and tunnel lights (bright at night)
const lampM = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFF6E0', emissiveIntensity: 0.6 });
const lampG = new THREE.CylinderGeometry(0.35, 0.45, 0.25, 16); const lampI = new THREE.InstancedMesh(lampG, lampM, 34); { const o = new THREE.Object3D(); let i = 0; for (let x = -6; x < 96; x += 6) for (const z of [-3.6, 3.6]) { if (i >= 34) break; o.position.set(x, 9.35, z); o.updateMatrix(); lampI.setMatrixAt(i++, o.matrix); } lampI.count = i; } scene.add(lampI);
const ledM = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#CFF8FF', emissiveIntensity: 0.4 });
for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(S.TUN[1] - S.TUN[0] - 1, 0.06, 0.16), ledM); m.position.set((S.TUN[0] + S.TUN[1]) / 2, 5.08, s * 1.85); W.tunnel.add(m); }
const nightLights = []; for (let x = 0; x < 96; x += 16) { const p = new THREE.PointLight('#FFE9C4', 0, 34, 1.6); p.position.set(x + 4, 8.6, 0); scene.add(p); nightLights.push(p); }
const tunLights = []; for (let x = 14; x < 82; x += 17) { const p = new THREE.PointLight('#BFF6FF', 0, 16, 1.6); p.position.set(x, 4.6, 0); scene.add(p); tunLights.push(p); }

// ---------- particles ----------
class PS {
  constructor(n, color, size, opacity, add) {
    this.n = n; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.life = new Float32Array(n).fill(-1); this.max = new Float32Array(n);
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    this.mat = new THREE.PointsMaterial({ color, size, map: T.sprite, transparent: true, opacity, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true });
    this.pts = new THREE.Points(this.geo, this.mat); this.pts.frustumCulled = false; scene.add(this.pts); this.i = 0;
    for (let k = 0; k < n; k++) this.p[k * 3 + 1] = -999;
  }
  emit(x, y, z, vx, vy, vz, life) { const k = this.i; this.i = (this.i + 1) % this.n; this.p.set([x, y, z], k * 3); this.v.set([vx, vy, vz], k * 3); this.life[k] = 0; this.max[k] = life; }
  step(dt, g = 0, drag = 0, floor = -999) {
    for (let k = 0; k < this.n; k++) { if (this.life[k] < 0) continue; this.life[k] += dt;
      if (this.life[k] > this.max[k]) { this.life[k] = -1; this.p[k * 3 + 1] = -999; continue; }
      const j = k * 3; this.v[j + 1] -= g * dt; if (drag) { this.v[j] *= 1 - drag * dt; this.v[j + 2] *= 1 - drag * dt; }
      this.p[j] += this.v[j] * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt;
      if (this.p[j + 1] < floor) { this.life[k] = -1; this.p[j + 1] = -999; } }
    this.geo.attributes.position.needsUpdate = true;
  }
}
const FX = {
  steam: new PS(700, '#FFFFFF', 0.9, 0.22), fume: new PS(500, '#D7F59A', 1.0, 0.13), spray: new PS(900, '#BDEBFF', 0.09, 0.85, true),
  drip: new PS(500, '#9ED8FF', 0.06, 0.9), bub: new PS(900, '#FFFFFF', 0.07, 0.55), plume: new PS(400, '#F4F7FA', 2.4, 0.13), heat: new PS(240, '#FF9A3C', 0.5, 0.18, true)
};
let fxOn = true;

// ---------- labels ----------
const LBL = [];
const lblRoot = $('labels');
function label(text, pos, level, opt = {}) {
  const el = document.createElement('div'); el.className = 'lbl' + (opt.big ? ' big' : ''); el.innerHTML = '';
  const b = document.createElement('span'); b.textContent = text; el.appendChild(b);
  if (opt.color) el.style.borderColor = opt.color, el.style.background = opt.color;
  let small = null; if (opt.live) { small = document.createElement('small'); el.appendChild(small); }
  lblRoot.appendChild(el); const L = { el, pos: typeof pos === 'function' ? pos : () => pos, level, small, live: opt.live, max: opt.max || 140 }; LBL.push(L); return L;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ST = [  // physical stations for labels and the live list
  ...S.X.load.map((x, i) => ({ id: 'L' + i, name: 'Load ' + (i + 1), x, grp: 'load', col: '#2E7D32' })),
  ...S.X.hcl.map((x, i) => ({ id: 'H' + i, name: 'HCl ' + (i + 1), x, grp: 'hcl', col: LIQ.hcl[0] })),
  { id: 'SP', name: 'Jet spray', x: S.X.sp, grp: 'sp', col: LIQ.sp[0] }, { id: 'RI', name: 'Still rinse', x: S.X.ri, grp: 'ri', col: LIQ.ri[0] },
  { id: 'BF', name: 'Wet buffer', x: 43.05, grp: 'buf', col: LIQ.buf[0] }, { id: 'AC', name: 'Activation', x: S.X.act, grp: 'act', col: LIQ.act[0] },
  ...S.X.ph.map((x, i) => ({ id: 'P' + i, name: 'Phosphate ' + (i + 1), x, grp: 'ph', col: LIQ.ph[0] })),
  { id: 'W2', name: 'Wash 2', x: S.X.w2, grp: 'w2', col: LIQ.w2[0] }, { id: 'LU', name: 'Lube', x: S.X.lube, grp: 'lube', col: LIQ.lube[0] },
  ...S.X.dr.map((x, i) => ({ id: 'D' + i, name: 'Dryer ' + (i + 1), x, grp: 'dr', col: '#FF7043' })),
  ...S.X.unl.map((x, i) => ({ id: 'U' + i, name: 'Unload ' + (i + 1), x, grp: 'unl', col: '#2E7D32' }))
];
for (const s of ST) { s.lbl = label(s.name, V(s.x, s.grp === 'load' || s.grp === 'unl' ? 4.3 : 6.2, 0), s.grp === 'buf' ? 'main' : 'all', { live: true, max: 90 }); s.lbl.timer = true; s.lbl.el.style.borderColor = s.col; }
label('Fume scrubber 1, 75,000 m³/h', V(29, 10.6, -11.5), 'main', { max: 220 }); label('Fume scrubber 2, 75,000 m³/h', V(65.9, 10.6, -11.5), 'main', { max: 220 });
label('Acid storage 3 × 30 m³', V(46.6, 5.4, -15.7), 'main', { max: 220 }); label('Control room', V(40.5, 3.4, 5.5), 'all', { max: 120 }); label('MCC and PLC', V(47, 2.6, 5.9), 'all', { max: 100 });
label('Phosphate belt filters', V(59.7, 2.2, 5.5), 'all', { max: 110 }); label('Dryer fans and heaters', V(77.6, 3.4, 5.6), 'all', { max: 110 }); label('Hot-water generator', V(76.5, 3.2, -15.4), 'all', { max: 200 });
label('Raw coil bay', V(3.0, 3.2, 13.5), 'main', { max: 200 }); label('Finished coil bay', V(89, 3.2, 13.5), 'main', { max: 200 }); label('Hanger park', V(-5.0, 3.4, -2.6), 'all', { max: 120 }); label('Standby hangers', V(-5.0, 5.6, 3.3), 'all', { max: 120 });
label('Process tunnel, PP/FRP', V(45, 6.8, -2.7), 'main', { max: 260 });
const tL = W.trans.map((t, n) => label(n ? 'T2' : 'T1', () => V(t.g.position.x, 10.6, 0), 'main', { live: true, color: t.color, big: true, max: 400 }));
label('Forklift', () => W.fork.g.position.clone().setY(3.0), 'all', { max: 90 });
let lblMode = 'timers';
const vtmp = new THREE.Vector3();
function updLabels() {
  const w = cv.clientWidth, h = cv.clientHeight;
  for (const L of LBL) {
    const show = lblMode === 'all' || (lblMode === 'few' && L.level === 'main') || (lblMode === 'timers' && L.timer && L.busy);
    if (!show) { L.el.style.display = 'none'; continue; }
    const p = L.pos(); const d = p.distanceTo(cam.position);
    vtmp.copy(p).project(cam);
    if (vtmp.z > 1 || d > L.max || Math.abs(vtmp.x) > 1.1 || Math.abs(vtmp.y) > 1.1) { L.el.style.display = 'none'; continue; }
    L.el.style.display = 'block'; L.el.style.transform = `translate(${(vtmp.x * 0.5 + 0.5) * w}px,${(-vtmp.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`;
    L.el.style.opacity = d > L.max * 0.7 ? String(clamp((L.max - d) / (L.max * 0.3), 0, 1)) : '1';
  }
}

// ---------- coil finish colours ----------
const STG = [['#4A3A32', 0.85, 0.35], ['#C7CDD4', 0.3, 0.92], ['#6F7C76', 0.82, 0.35], ['#E4DFCC', 0.45, 0.15], ['#D8D3C1', 0.85, 0.1]].map(([c, r, m]) => [new THREE.Color(c), r, m]);
const ctmp = new THREE.Color();
function paintCoil(c, s) {
  const i = Math.min(3, Math.floor(s)), u = s - i, a = STG[i], b = STG[Math.min(4, i + 1)];
  ctmp.copy(a[0]).lerp(b[0], u); const r = lerp(a[1], b[1], u), m = lerp(a[2], b[2], u);
  for (const mt of c.userData.mats) { mt.color.copy(ctmp); mt.roughness = r; mt.metalness = m; }
  c.userData.mats[2].color.copy(ctmp).multiplyScalar(0.7);
}

// ---------- forklift trips ----------
const AISLE = -5.6, FOFF = 1.8;
function tripEnds(type, k) {
  const pk = S.PARK[mod(type === 'B' ? k : k + S.NF, S.NPARK)];
  const park = { x: pk.x, z: pk.z - FOFF, h: pk.y }, stand = type === 'B' ? { x: S.X.load[mod(k, 2)], z: -FOFF, h: 3.0 } : { x: S.X.unl[mod(k, 2)], z: -FOFF, h: 3.0 };
  return type === 'B' ? [park, stand] : [stand, park];
}
function pathAt(a, b, u) {
  const pts = [a, { x: a.x, z: AISLE }, { x: b.x, z: AISLE }, b], seg = []; let tot = 0;
  for (let i = 0; i < 3; i++) { const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z); seg.push(l); tot += l; }
  let s = u * tot; for (let i = 0; i < 3; i++) { if (s <= seg[i] || i === 2) { const f = seg[i] ? s / seg[i] : 0; return { x: lerp(pts[i].x, pts[i + 1].x, f), z: lerp(pts[i].z, pts[i + 1].z, f) }; } s -= seg[i]; }
}
function forkAt(t) {
  const kc = Math.floor(t / S.C), tr = [];
  for (let k = kc - 3; k <= kc + 3; k++) { tr.push({ s: k * S.C + S.FB[0], e: k * S.C + S.FB[1], k, type: 'B' }); tr.push({ s: k * S.C + S.FA[0], e: k * S.C + S.FA[1], k, type: 'A' }); }
  tr.sort((a, b) => a.s - b.s);
  let prev = null, next = null;
  for (const q of tr) {
    if (t >= q.s && t < q.e) {
      const [a, b] = tripEnds(q.type, q.k), u = (t - q.s) / (q.e - q.s);
      let pos, h;
      if (u < 0.1) { pos = a; h = a.h + 0.12 * sm(u / 0.1); }
      else if (u < 0.9) { const v = sm((u - 0.1) / 0.8); pos = pathAt(a, b, v); h = v < 0.2 ? lerp(a.h + 0.12, 2.0, sm(v / 0.2)) : v > 0.8 ? lerp(2.0, b.h + 0.12, sm((v - 0.8) / 0.2)) : 2.0; }
      else { pos = b; h = lerp(b.h + 0.12, b.h - 0.05, sm((u - 0.9) / 0.1)); }
      return { x: pos.x, z: pos.z, h, run: u < 0.97 ? q.k : null, type: q.type, moving: true };
    }
    if (q.e <= t) prev = q; else if (!next) next = q;
  }
  const a = tripEnds(prev.type, prev.k)[1], b = tripEnds(next.type, next.k)[0], span = next.s - prev.e, u = (t - prev.e) / span;
  const v = sm(clamp((u - 0.05) / 0.85, 0, 1)), pos = pathAt(a, b, v);
  return { x: pos.x, z: pos.z, h: v < 0.1 ? lerp(a.h - 0.05, 0.3, v / 0.1) : v > 0.9 ? lerp(0.3, b.h - 0.08, (v - 0.9) / 0.1) : 0.3, run: null, moving: u > 0.04 && u < 0.92 };
}

// ---------- bay cranes ----------
const COILC = 0.6 + 0.3 + 0.625, HI = 5.6;                // coil centre on a raised trolley saddle; crane hook travel height
const offC = c => S.HG.cx[c];
function jobPts(side, k, c) {
  const slot = mod(2 * k + c, 5) + 6;
  if (side === 'L') { const p = W.stackPos('L', slot); return { pick: [p[0], p[1], p[2]], py: 0, drop: [S.X.load[mod(k, 2)] + offC(c), COILC, S.TROL_BAY], dy: 0 }; }
  const p = W.stackPos('U', slot); return { pick: [S.X.unl[mod(k, 2)] + offC(c), COILC, S.TROL_BAY], py: 0, drop: [p[0], p[1], p[2]], dy: 0 };
}
const bayHome = side => { const b = W.bays[side]; return [(b.x0 + b.x1) / 2, HI, 12.5]; };
function craneAt(side, t) {
  const j = S.craneJob(side, t), home = bayHome(side);
  if (!j) {
    const J = side === 'L' ? S.CR_L : S.CR_U; let best = null;
    for (let k = Math.floor(t / S.C) - 9; k <= Math.floor(t / S.C) + 3; k++) { const e = k * S.C + J[1][1]; if (e <= t && (!best || e > best.e)) best = { e, k }; }
    const P = jobPts(side, best.k, 1), v = sm((t - best.e) / 60);
    return { x: lerp(P.drop[0], home[0], v), z: lerp(P.drop[2], home[2], v), hy: HI, yaw: lerp(P.dy, 0, v), coil: null };
  }
  const P = jobPts(side, j.k, j.c), u = j.u, hy = p => p[1] + 1.45;
  const prev = j.c ? jobPts(side, j.k, 0) : null, p0 = prev ? prev.drop : home, y0 = prev ? prev.dy : 0;
  let x, z, y, yaw, carry = false;
  if (u < 20) { const v = sm(u / 20); x = lerp(p0[0], P.pick[0], v); z = lerp(p0[2], P.pick[2], v); y = HI; yaw = lerp(y0, P.py, v); }
  else if (u < 30) { x = P.pick[0]; z = P.pick[2]; y = lerp(HI, hy(P.pick), sm((u - 20) / 10)); yaw = P.py; }
  else if (u < 40) { x = P.pick[0]; z = P.pick[2]; y = lerp(hy(P.pick), HI, sm((u - 30) / 10)); yaw = P.py; carry = true; }
  else if (u < 80) { const v = sm((u - 40) / 40); x = lerp(P.pick[0], P.drop[0], v); z = lerp(P.pick[2], P.drop[2], v); y = HI; yaw = lerp(P.py, P.dy, v); carry = true; }
  else if (u < 100) { x = P.drop[0]; z = P.drop[2]; y = lerp(HI, hy(P.drop), sm((u - 80) / 20)); yaw = P.dy; carry = true; }
  else { x = P.drop[0]; z = P.drop[2]; y = lerp(hy(P.drop), HI, sm(Math.max(0, (u - 105) / 15))); yaw = P.dy; }
  return { x, z, hy: y, yaw, coil: carry ? { k: j.k, c: j.c } : null };
}

// ---------- simulation clock ----------
const T0 = 40 * S.C;
let t = T0, speed = 30, playing = true;
const done0 = S.runsDone(T0);
const framePose = new Array(14);

// tank lookup for activity effects
const stationTank = (i, k) => {
  switch (i) { case 1: return 'hcl' + mod(k, 4); case 2: return 'sp'; case 3: return 'ri'; case 4: return 'act'; case 5: return 'ph' + mod(k, 2); case 6: return 'w2'; case 7: return 'lube'; default: return null; }
};
const liqOf = Object.fromEntries(Object.entries(LIQ).map(([k, v]) => [k, v[0]]));

let frameNo = 0, lastUi = 0, realT = 0;
const dryerOpen = [0, 0];
function update(dt) {
  realT += dt;
  if (playing) t += dt * speed;
  const kc = Math.floor(t / S.C);
  // transporters
  const trs = [0, 1].map(n => S.transporterAt(n, t));
  trs.forEach((st, n) => { const o = W.trans[n]; o.g.position.x = st.x; o.grab.position.y = st.gy; const top = 7.9, bot = st.gy + 0.86, h = top - bot; o.mast.scale.set(0.42, h, 0.42); o.mast.position.y = bot + h / 2;
    o.beacon.material.emissiveIntensity = st.ph !== 'empty' || true ? (Math.sin(realT * 9 + n) > 0 ? 2.2 : 0.2) : 0.2; });
  // forklift
  const fk = forkAt(t); W.fork.g.position.set(fk.x, 0, fk.z); const mo = Math.max(0, fk.h - 2.6); W.fork.carr.parent.position.y = mo; W.fork.carr.position.y = fk.h - 0.045 - mo;
  W.fork.beacon.material.emissiveIntensity = fk.moving ? (Math.sin(realT * 7) > 0 ? 2.5 : 0.2) : 0.3;
  // frames
  const runPose = {};
  for (let j = 0; j < W.frames.length; j++) {
    const k = S.runOfFrame(j, t), f = W.frames[j]; if (k === null) { f.visible = false; continue; }
    const st = S.frameAt(k, t); let x, y, z = 0;
    if (st.mode === 'park') { const p = S.PARK[st.slot]; x = p.x; y = p.y; z = p.z; }
    else if (st.mode === 'forkA' || st.mode === 'forkB') { x = fk.x; y = fk.h; z = fk.z + FOFF; }
    else { x = st.x; y = st.y; }
    f.visible = true; f.position.set(x, y, z); framePose[j] = { x, y, z, st, k }; runPose[k] = { x, y, z, st, j };
  }
  // trolleys
  const trol = { L: [0, 1].map(n => S.trolleyAt('L', n, t)), U: [0, 1].map(n => S.trolleyAt('U', n, t)) };
  for (const side of ['L', 'U']) trol[side].forEach((st, n) => { const o = W.trolleys[side][n]; o.g.position.z = st.z; o.sads.forEach(s => s.position.y = st.lift); o.beacon.material.emissiveIntensity = st.moving ? (Math.sin(realT * 8) > 0 ? 2 : 0.2) : 0.2; });
  // cranes
  const cr = { L: craneAt('L', t), U: craneAt('U', t) };
  for (const side of ['L', 'U']) { const b = W.bays[side], c = cr[side], cx = (b.x0 + b.x1) / 2; b.br.position.z = c.z; b.tr.position.x = c.x - cx; b.hook.position.y = c.hy; b.hook.rotation.y = c.yaw; b.rope.scale.y = 6.62 - c.hy - 0.6; b.rope.position.y = (6.62 + c.hy + 0.6) / 2; }
  // coils
  for (const c of W.coils) c.visible = false;
  for (let k = kc - 9; k <= kc + 3; k++) {
    const tau = t - k * S.C; if (tau < S.CR_L[0][0] || tau >= S.CR_U[1][1]) continue;
    for (let c = 0; c < 2; c++) {
      const m = W.coils[mod(k, 12) * 2 + c], off = offC(c), n = mod(k, 2), cz = S.HG.coilZ; let p = null, yaw = 0;
      const tl = trol.L[n], tu = trol.U[n];
      if (cr.L.coil && cr.L.coil.k === k && cr.L.coil.c === c) { p = [cr.L.x, cr.L.hy - 1.45, cr.L.z]; yaw = cr.L.yaw; }
      else if (cr.U.coil && cr.U.coil.k === k && cr.U.coil.c === c) { p = [cr.U.x, cr.U.hy - 1.45, cr.U.z]; yaw = cr.U.yaw; }
      else if (tau < S.CR_L[c][0] + 30) continue;                                       // still in the raw stack
      else if (tau < -470) p = [S.X.load[n] + off, 0.6 + Math.max(0.3, tl.lift) + 0.625, tl.z];
      else if (tau < -450 && tl.lift > 0) p = [S.X.load[n] + off, 0.6 + tl.lift + 0.625, tl.z];
      else if (tau < S.END + 90 || (tau < S.END + 110 && !(tu.lift > 0))) { const fp = runPose[k]; if (!fp) continue; p = [fp.x + off, fp.y + S.HG.coilY, fp.z + cz]; }
      else if (tau < S.CR_U[c][0] + 30) p = [S.X.unl[n] + off, 0.6 + tu.lift + 0.625, tu.z];
      else continue;                                                                    // now in the finished stack
      m.visible = true; m.position.set(p[0], p[1], p[2]); m.rotation.y = yaw; paintCoil(m, S.coilStage(tau));
    }
  }
  W.finStack.count = 3 + mod(2 * S.runsDone(t), 11);
  // tunnel doors
  W.doors.forEach((d, i) => { const x = trs[i].x, open = sm(clamp((6.5 - Math.abs(x - d.x)) / 2.5, 0, 1)); d.leaves.forEach(l => l.piv.rotation.y = -l.s * l.dir * open * 1.6); });
  // dryer lids
  for (let d = 0; d < 2; d++) {
    let o = 0;
    for (let k = kc - 7; k <= kc; k++) { if (mod(k, 2) !== d) continue; const tau = t - k * S.C;
      const tr = (a, b) => clamp(Math.min((tau - a) / 12, (b - tau) / 12), 0, 1);
      o = Math.max(o, tr(S.O[7] - 10, S.O[7] + S.L[7] + 6), tr(S.O[8] - 6, S.O[8] + S.L[8] - 50)); }
    dryerOpen[d] = o; W.dryers[d].lids.forEach(l => l.piv.rotation.x = l.s * sm(o) * 1.9);
  }
  // liquids ripple
  T.liquid.offset.set(realT * 0.03, realT * 0.021);
  // effects
  if (fxOn) effects(dt, trs, runPose, kc);
  // UI at 5 Hz
  if (realT - lastUi > 0.2) { lastUi = realT; ui(trs, runPose, kc); }
  const cyc = mod(t, S.C) / S.C; $('cyc').firstChild.style.width = (cyc * 100).toFixed(2) + '%';
}

function effects(dt, trs, runPose, kc) {
  const r = Math.random, d = Math.min(dt, 0.05);
  // steam from heated baths, fumes from HCl drawn to the lip ducts
  for (const s of W.steamSrc) for (let i = 0; i < 3; i++) if (r() < 0.6) FX.steam.emit(s.x + (r() - 0.5) * 3.8, 1.05, (r() - 0.5) * 2.8, (r() - 0.5) * 0.1, 0.35 + r() * 0.3, (r() - 0.5) * 0.1, 3 + r() * 2);
  for (const s of W.fumeSrc) if (r() < 0.5) { const z = (r() - 0.5) * 2.6; FX.fume.emit(s.x + (r() - 0.5) * 3.8, 1.0, z, 0, 0.12 + r() * 0.1, Math.sign(z) * (0.35 + r() * 0.3), 3.2); }
  // bubbles and spray where a frame sits in a bath
  for (const k in runPose) { const p = runPose[k]; if (p.st.mode !== 'dwell') continue; const key = stationTank(p.st.st, +k); if (!key) continue;
    if (key === 'sp') { for (let i = 0; i < 16; i++) { const s = r() < 0.5 ? -1 : 1, y = [-0.4, 0.2, 0.8][Math.floor(r() * 3)]; FX.spray.emit(p.x + s * 1.75, y, (r() - 0.5) * 2.5, -s * (3.5 + r() * 2.5), 0.4 + r() * 0.6, (r() - 0.5) * 0.4, 0.4 + r() * 0.2); } }
    else for (let i = 0; i < 3; i++) FX.bub.emit(p.x + (r() - 0.5) * 3.6, -0.95, (r() - 0.5) * 2.6, 0, 0.45 + r() * 0.4, 0, 4.2); }
  // drips under a frame just lifted from a bath
  for (const tr of trs) { if (tr.run === null) continue; const p = runPose[tr.run]; if (!p || p.st.mode !== 'move') continue; const from = p.st.from;
    if (from < 1 || from > 7) continue; const ph = p.st.ph; if (ph !== 'lift' && ph !== 'drip' && ph !== 'travel') continue;
    const key = stationTank(from, tr.run).replace(/\d/, ''); FX.drip.mat.color.set(liqOf[key] || '#9ED8FF');
    for (let i = 0; i < (ph === 'travel' ? 2 : 6); i++) for (const off of S.HG.cx) FX.drip.emit(p.x + off + (r() - 0.5) * 0.9, p.y + S.HG.coilBot + r() * 0.15, S.HG.coilZ + (r() - 0.5) * 1.3, 0, -0.2, 0, 1.5); }
  // stacks and dryers
  for (const s of W.stacks) if (r() < 0.7) FX.plume.emit(s.x + (r() - 0.5) * 0.6, s.y, s.z + (r() - 0.5) * 0.6, 0.35 + r() * 0.2, 1.4 + r() * 0.6, (r() - 0.5) * 0.3, 7);
  W.dryers.forEach((dr, i) => { if (dryerOpen[i] > 0.3) for (let j = 0; j < 3; j++) FX.heat.emit(dr.x + (r() - 0.5) * 3.8, 2.4, (r() - 0.5) * 2.6, 0, 0.8 + r() * 0.6, 0, 1.6); });
  FX.steam.step(d, -0.02, 0.2); FX.fume.step(d, 0, 0.6); FX.spray.step(d, 6.0, 0, -1.0); FX.drip.step(d, 9.8, 0, 0.98); FX.bub.step(d, 0, 0, -9); FX.plume.step(d, -0.05, 0.05); FX.heat.step(d, 0, 0.5);
  // bubbles pop at the surface
  for (let k = 0; k < FX.bub.n; k++) if (FX.bub.p[k * 3 + 1] > 0.98) { FX.bub.life[k] = -1; FX.bub.p[k * 3 + 1] = -999; }
}

// ---------- UI ----------
const stList = $('stList');
stList.innerHTML = ST.map(s => `<div class="st" data-id="${s.id}"><i style="background:${s.col}"></i><span>${s.name}</span><em>free</em><div class="bar"><s></s></div></div>`).join('');
for (const s of ST) { s.row = stList.querySelector(`[data-id="${s.id}"]`); s.em = s.row.querySelector('em'); s.bar = s.row.querySelector('s'); s.row.onclick = () => fly(V(s.x + 4, 6, 10), V(s.x, 0.8, 0)); }
const DW = { 0: 0, 1: S.D[1], 2: S.D[2], 3: S.D[3], 4: S.D[4], 5: S.D[5], 6: S.D[6], 7: S.D[7], 8: S.D[8] };
function stationOf(st, k) {
  const i = st.st;
  if (i === 0) return 'L' + mod(k, 2); if (i === 9) return 'U' + mod(k, 2);
  return { 1: 'H' + mod(k, 4), 2: 'SP', 3: 'RI', 4: 'AC', 5: 'P' + mod(k, 2), 6: 'W2', 7: 'LU', 8: 'D' + mod(k, 2) }[i];
}
function ui(trs, runPose, kc) {
  const el = t - T0, hh = (6 + Math.floor(el / 3600)) % 24, mm = Math.floor(el / 60) % 60;
  $('kClock').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  const nd = Math.max(0, S.runsDone(t) - done0); $('kFrames').textContent = nd; $('kCoils').textContent = nd * 2; $('kTons').textContent = (nd * 4).toLocaleString('en-IN') + ' t';
  const occ = {};
  for (const k in runPose) { const p = runPose[k]; if (p.st.mode === 'dwell' || p.st.mode === 'stand') { const id = stationOf(p.st, +k); occ[id] = { j: p.j, left: p.st.left, tot: p.st.mode === 'dwell' ? DW[p.st.st] : (p.st.st === 0 ? 560 : S.FA[0] - S.END) }; } }
  for (const tr of trs) if (tr.run !== null) { const p = runPose[tr.run]; if (p && p.st.mode === 'move') { const id = stationOf({ st: p.st.from }, tr.run), id2 = stationOf({ st: p.st.to }, tr.run); occ[id] = occ[id] || { j: p.j, mv: 'lifting out' }; occ[id2] = occ[id2] || { j: p.j, mv: 'coming in' }; } }
  for (const s of ST) {
    const o = occ[s.id]; let txt = 'free', w = 0;
    if (o) { const fn = 'H' + String(o.j + 1).padStart(2, '0'); if (o.mv) txt = fn + ' ' + o.mv; else { txt = fn + ', ' + fmt(o.left) + ' left'; w = o.tot ? 100 * (1 - o.left / o.tot) : 0; } }
    if (s.id === 'BF' && !o) txt = 'standby, holds 4 hangers';
    if (s.id === 'U2' && !o) txt = 'standby';
    s.em.textContent = txt; s.bar.style.width = w.toFixed(1) + '%'; if (s.lbl.small) s.lbl.small.textContent = txt; s.lbl.busy = !!o;
  }
  trs.forEach((tr, n) => { const p = tr.run !== null ? runPose[tr.run] : null; tL[n].small.textContent = p ? 'H' + String(p.j + 1).padStart(2, '0') + ', ' + ({ engage: 'sliding the T in', lift: 'lifting', drip: 'dripping', travel: 'travelling', lower: 'lowering', release: 'releasing' }[tr.ph] || tr.ph) : (tr.busy ? 'sliding the T in' : 'moving empty'); });
}

// camera flights and follow
let flight = null, follow = null;
function flyW(pos, tgt) { const k = cam.aspect < 1.1 ? clamp(1.2 / cam.aspect, 1, 2.4) : 1; fly(tgt.clone().add(pos.clone().sub(tgt).multiplyScalar(k)), tgt); }
function fly(pos, tgt, dur = 1.3) { follow = null; markView(null); flight = { p0: cam.position.clone(), t0: ctl.target.clone(), p1: pos, t1: tgt, u: 0, dur }; }
const VIEWS = [
  ['Overview', () => flyW(V(70, 42, 66), V(43, 1, 0))],
  ['Load end', () => fly(V(-14, 9, -12), V(4, 2.2, 0))],
  ['HCl tanks', () => fly(V(14.5, 6.4, -5.7), V(18.5, 0.3, 0))],
  ['Inside tunnel', () => fly(V(9.8, 3.9, -1.85), V(26, 1.2, 0.4))],
  ['Hand-over', () => fly(V(55.5, 6.4, -5.7), V(59.7, 0.6, 0))],
  ['Dryers', () => fly(V(73.5, 6.4, -5.7), V(77.6, 0.8, 0))],
  ['Unload end', () => fly(V(102, 9, -12), V(88, 2.2, 0))],
  ['Scrubbers', () => flyW(V(18, 15, -34), V(40, 4.5, -12))],
  ['Plan view', () => flyW(V(43.6, 125, 0.5), V(43.6, 0, 0))],
  ['Follow T1', () => startFollow('t1')],
  ['Follow T2', () => startFollow('t2')],
  ['Ride a hanger', () => startFollow('frame')],
  ['Coil bays', () => flyW(V(-8, 12, 30), V(6, 2, 9))]
];
const vb = $('views');
vb.innerHTML = VIEWS.map((v, i) => `<button class="btn" data-i="${i}">${v[0]}</button>`).join('');
const markView = i => vb.querySelectorAll('.btn').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
vb.querySelectorAll('.btn').forEach(b => b.onclick = () => { const i = +b.dataset.i; VIEWS[i][1](); markView(i); });
function followTarget() {
  if (!follow) return null;
  if (follow.type === 't1' || follow.type === 't2') { const o = W.trans[follow.type === 't1' ? 0 : 1]; return V(o.g.position.x, o.grab.position.y - 1.2, 0); }
  // ride the frame of the run that most recently left the load end
  if (follow.k === undefined || t - follow.k * S.C > S.END + 400) follow.k = Math.floor(t / S.C);
  const k = follow.k, j = S.frameOf(k), f = W.frames[j]; return f.position.clone().add(V(0, -0.8, 0));
}
function startFollow(type) {
  follow = { type }; flight = null; const p = followTarget();
  const off = type === 'frame' ? V(-7, 6.5, -9) : V(-10, 9, 15); cam.position.copy(p).add(off); ctl.target.copy(p);
}

// picking
const INFO = {
  hcl: ['HCl pickling tanks (4)', 'Descaling. The four tanks are used in rotation, so every frame gets its full time in acid.', [['Window', '12 to 25 min'], ['Temperature', 'Ambient to 35 °C'], ['Inside size', '4,000 × 3,000 × 2,200 mm'], ['Build', 'PP-H tank in MS frame'], ['Extraction', 'Lip ducts on both rims']]],
  sp: ['Jet spray tank', 'Spray headers on both end walls jet along the tank length onto the coils, washing off acid and smut.', [['Window', '2 to 6 min'], ['Temperature', 'Ambient']]],
  ri: ['Still rinse', 'Rinse after the jet spray.', [['Window', '1 to 5 min']]],
  buf: ['Wet buffer, 4 frames', 'Keeps pickled coils under water if the line stops, so nothing rusts while waiting.', [['Length', '14,800 mm inside'], ['Holds', '4 twin frames']]],
  act: ['Activation', 'Ti-based conditioning for a fine phosphate crystal.', [['Window', '1.5 to 5 min'], ['Temperature', '40 to 45 °C'], ['Heating', 'Hot-water coil']]],
  ph: ['Zinc phosphate tanks (2)', 'Lubricant-carrier coating. T1 sets each frame down here and T2 picks it up.', [['Window', '8 to 12 min'], ['Temperature', '70 to 75 °C'], ['Filtration', 'Belt filter on each tank']]],
  w2: ['Wash 2', 'Rinse after phosphate.', [['Window', '1 to 4 min']]],
  lube: ['Lube tank', 'Lubricant coat for drawing.', [['Window', '3 to 6 min']]],
  dr: ['Hot-air dryers (2)', 'Insulated chambers. Two lids open for the frame, then close for drying. Used in rotation.', [['Window', '10 to 20 min'], ['Heat', 'Fan and heater battery each']]],
  load: ['Load stands (2)', 'The trolley brings two coils from the raw coil bay, at right angles to the hanger, slides them onto the two C-arms and lowers them.', [['Used', 'Alternately']]],
  unl: ['Unload stands (3)', 'The trolley comes in from the south under both arms, lifts the two coils off and takes them to the finished coil bay. The forklift then takes the empty hanger.', [['Used', 'Unload 1 and 2 alternately, Unload 3 standby']]],
  trolley: ['Coil trolley', 'Rail-mounted and motorised. Runs between the coil bay and the stand at right angles to the hanger. Two V-saddles at 2,000 mm, lift 0.3 m.', [['Quantity', '4'], ['Saddle centres', '2,000 mm']]],
  tunnel: ['Process tunnel', 'Covers every tank from HCl 1 to dryer 2. The masts pass through a roof slot sealed with double brushes. Pneumatic PP doors at both ends.', [['Size', 'about 74 × 5.3 × 5.2 m'], ['Build', 'PP/FRP panels on FRP posts']]],
  t1: ['Transporter T1', 'Works the load end: load stands, HCl, jet spray, still rinse, activation and phosphate. It only travels along the line: its reverse-T head comes down behind the hanger\'s hook plate, moves forward under the two hooks, then lifts.', [['Mast', 'Rigid guided'], ['SWL', '8 t'], ['Long travel', '60 m/min']]],
  t2: ['Transporter T2', 'Works the finish end: phosphate, wash 2, lube, dryers and unload stands. Same reverse-T head as T1.', [['Mast', 'Rigid guided'], ['SWL', '8 t'], ['Long travel', '60 m/min']]],
  frame: ['Twin hanger', 'Top beam along the tank with the two hooks that take the transporter\'s reverse T. Under it, two C-plates at 2,000 mm centres with their arms across the width, opening south, one coil on each. MS, sheathed in PP sheet and FRP coated.', [['Coils', '2, one per C-arm'], ['C-plate centres', '2,000 mm'], ['Shown', '8 working, 6 standby']]],
  spare: ['Standby hangers', 'Spare hangers on the standby rack at the load end.', []],
  coil: ['Wire rod coil', 'High-carbon wire rod. Its colour changes as it goes: dark scale, bright after acid, grey after phosphate, light after lube.', [['Weight', 'about 2 t (2.5 t max)']]],
  scrub: ['Fume scrubber', 'Packed-bed FRP scrubber with recirculation pumps, blower and stack. Takes fumes from the lip ducts and the tunnel headers.', [['Capacity', '75,000 m³/h each, 2 nos']]],
  acid: ['Acid storage', 'FRP tanks in a bund, with transfer pumps.', [['Tanks', '2 fresh HCl, 1 spent'], ['Size', '30 m³ each']]],
  ctrl: ['Control room (by the customer)', 'PLC and SCADA. Fixed-cycle program, with saved programs for other tank times.', []],
  mcc: ['MCC and PLC panels', 'Motor control and PLC cabinets.', []],
  bf: ['Phosphate belt filters (2 sets)', 'Continuous filtration with automatic cake discharge and self-cleaning media.', []],
  dfan: ['Dryer fan and heater units (2)', 'Hot air for the two dryers.', []],
  hwg: ['Hot-water generator (by the customer)', 'Heats the activation and phosphate baths.', []],
  park: ['Hanger park', 'Empty hangers wait here between the unload end and the load stands.', [['Slots', '2 waiting, 6 standby']]],
  bayL: ['Raw coil bay (by the customer)', 'Crane-served. The crane puts two coils on the trolley for each hanger.', []],
  bayU: ['Finished coil bay (by the customer)', 'Crane-served. Finished coils are stacked here.', []],
  fork: ['Forklift (by the customer)', 'Takes empty hangers from the unload stands to the hanger park, and from the park to the load stands.', []]
};
function showCard(key, extra) {
  const d = INFO[key]; if (!d) return; $('cT').textContent = d[0]; $('cP').textContent = d[1];
  const rows = [...d[2], ...(extra || [])]; $('cD').innerHTML = ''; for (const [a, b] of rows) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; $('cD').append(dt, dd); }
  $('card').classList.add('open');
}
$('cardX').onclick = () => $('card').classList.remove('open');
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function hit(e) { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); return ray.intersectObjects(pickables.filter(o => o.visible !== false), false).filter(h => { let o = h.object; while (o) { if (o.visible === false) return false; o = o.parent; } return true; })[0]; }
let down = null;
cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
cv.addEventListener('pointerup', e => {
  if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null;
  if (moved > 6 || dt > 500) return;
  const h = hit(e); if (!h) { $('card').classList.remove('open'); return; }
  const key = h.object.userData.info, extra = [];
  if (key === 'frame') { const j = h.object.userData.frame, fp = framePose[j]; extra.push(['This hanger', 'H' + String(j + 1).padStart(2, '0')]); if (fp) extra.push(['Now', ({ park: 'waiting in the park', forkA: 'on the forklift', forkB: 'on the forklift', stand: fp.st.st === 0 ? 'on a load stand' : 'on an unload stand', dwell: 'in a bath', move: 'on a transporter' })[fp.st.mode]]); }
  showCard(key, extra);
});
cv.addEventListener('dblclick', e => { const h = hit(e) || (() => { const r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); const p = new THREE.Vector3(); return ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), p) ? { point: p } : null; })(); if (!h) return;
  const p = h.point, dir = cam.position.clone().sub(ctl.target).normalize(); fly(p.clone().add(dir.multiplyScalar(11)), p.clone(), 1.0); });

// controls: play, speed, menus, fullscreen, keys
const setPlay = v => { playing = v; $('playIco').setAttribute('d', v ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'); $('play').setAttribute('aria-label', v ? 'Pause' : 'Play'); };
$('play').onclick = () => setPlay(!playing);
$('speed').querySelectorAll('button').forEach(b => b.onclick = () => { speed = +b.dataset.s; $('speed').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
$('optBtn').onclick = () => $('menu').classList.toggle('open');
$('stBtn').onclick = () => $('side').classList.toggle('hide'); $('sideX').onclick = () => $('side').classList.add('hide');
$('helpBtn').onclick = () => $('help').classList.add('open'); $('helpX').onclick = () => $('help').classList.remove('open');
let immersive = false;
$('fsBtn').onclick = async () => {
  const de = document.documentElement;
  try { if (!document.fullscreenElement && !document.webkitFullscreenElement) { await (de.requestFullscreen ? de.requestFullscreen() : de.webkitRequestFullscreen()); } else { await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen()); } }
  catch { immersive = !immersive; for (const id of ['top', 'side']) $(id).style.display = immersive ? 'none' : ''; }
};
function setOpt(opt, v) {
  if (opt === 'tunnel') {
    const tun = W.tunnel; tun.visible = v !== 'off';
    W.tunGlass.opacity = v === 'solid' ? 0.92 : 0.16; W.tunGlass.depthWrite = v === 'solid'; W.tunGlass.color.set(v === 'solid' ? '#CFE9E6' : '#7FE0E0'); W.tunGlass.needsUpdate = true;
    W.tunWallS.visible = v !== 'cut'; W.tunRoof.forEach(r => r.visible = v !== 'cut');
  }
  if (opt === 'bld') { W.building.visible = v !== 'off'; W.clad.visible = v === 'walls' || v === 'roof'; W.roof.visible = v === 'roof'; }
  if (opt === 'lbl') lblMode = v;
  if (opt === 'fx') { fxOn = v === 'on'; Object.values(FX).forEach(f => f.pts.visible = fxOn); }
  if (opt === 'q') quality(v);
  if (opt === 'sky') lighting(v);
  const seg = document.querySelector(`[data-opt="${opt}"]`); seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
}
document.querySelectorAll('#menu .seg').forEach(seg => seg.querySelectorAll('button').forEach(b => b.onclick = () => setOpt(seg.dataset.opt, b.dataset.v)));
function quality(q) {
  const dpr = window.devicePixelRatio || 1, n = { eco: 1024, high: 2048, ultra: 4096 }[q];
  R.setPixelRatio({ eco: Math.min(dpr, 1), high: Math.min(dpr, 2), ultra: Math.min(dpr * 1.5, 3) }[q]);
  sun.shadow.mapSize.set(n, n); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  T.wire.anisotropy = q === 'ultra' ? 16 : 8; resize();
}
function lighting(v) {
  const P = { day: ['#5AA6F0', '#DCEBF7', 2.7, 0.75, 1.05, '#FFF4E2', [80, 70, 45], 0, 0.6], dusk: ['#2E3F7A', '#F6A86B', 1.5, 0.45, 1.0, '#FFB27A', [110, 18, 50], 6, 1.2], night: ['#050B1A', '#16233F', 0.18, 0.16, 1.15, '#9FB8FF', [60, 60, -30], 40, 2.4] }[v];
  skyU.top.value.set(P[0]); skyU.bot.value.set(P[1]); scene.fog.color.set(P[1]); sun.intensity = P[2]; hemi.intensity = P[3]; R.toneMappingExposure = P[4]; sun.color.set(P[5]); sun.position.set(...P[6]);
  scene.environment = v === 'night' ? null : envTex; hemi.intensity = v === 'night' ? 0.35 : P[3];
  nightLights.forEach(l => l.intensity = P[7]); tunLights.forEach(l => l.intensity = P[7] * 0.5); lampM.emissiveIntensity = P[8]; ledM.emissiveIntensity = P[8] * 0.8;
}
const keys = new Set();
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); setPlay(!playing); }
  else if (k === 'f') $('fsBtn').click();
  else if (/^[1-9]$/.test(k)) { VIEWS[+k - 1][1](); markView(+k - 1); }
  else if (k === 'escape') { $('card').classList.remove('open'); $('menu').classList.remove('open'); $('help').classList.remove('open'); }
  else keys.add(k);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
function keyMove(dt) {
  if (!keys.size) return; const f = new THREE.Vector3(); cam.getWorldDirection(f); f.y = 0; f.normalize(); const rgt = V(-f.z, 0, f.x), m = new THREE.Vector3();
  const sp = Math.max(4, cam.position.distanceTo(ctl.target) * 0.8) * dt;
  if (keys.has('w') || keys.has('arrowup')) m.add(f); if (keys.has('s') || keys.has('arrowdown')) m.sub(f);
  if (keys.has('d') || keys.has('arrowright')) m.add(rgt); if (keys.has('a') || keys.has('arrowleft')) m.sub(rgt);
  if (keys.has('e')) m.y += 1; if (keys.has('q')) m.y -= 1;
  if (m.lengthSq()) { m.normalize().multiplyScalar(sp); cam.position.add(m); ctl.target.add(m); follow = null; }
}

function resize() { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
const ro = new ResizeObserver(resize); ro.observe(cv);
const small = matchMedia('(max-width:760px), (pointer:coarse)').matches;
quality(small ? 'high' : 'high');
if (!small) $('side').classList.remove('hide');
document.querySelector('[data-opt="q"] [data-v="high"]').classList.add('on');

// main loop
const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(0.1, clock.getDelta());
  update(dt); keyMove(dt);
  if (flight) { flight.u += dt / flight.dur; const u = sm(Math.min(1, flight.u)); cam.position.lerpVectors(flight.p0, flight.p1, u); ctl.target.lerpVectors(flight.t0, flight.t1, u); if (flight.u >= 1) flight = null; }
  if (follow) { const p = followTarget(); const d = p.clone().sub(ctl.target); cam.position.add(d); ctl.target.copy(p); }
  ctl.update(); R.render(scene, cam); updLabels();
  requestAnimationFrame(loop);
}
setOpt('bld', 'frame'); setOpt('tunnel', 'glass');
setLoad(100, 'Ready');
update(0.016); R.compile(scene, cam);
$('load').style.display = 'none';
markView(0);
if (cam.aspect < 1.1) { cam.position.set(43, 1, 0).add(V(27, 41, 66).multiplyScalar(clamp(1.2 / cam.aspect, 1, 2.4))); }
loop();
