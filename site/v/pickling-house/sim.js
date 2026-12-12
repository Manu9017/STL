// Cycle logic for the SHIVAS pickling house (twin hangers: one top beam, two C-plates, one coil each).
// Times in seconds, lengths in metres. x runs along the line from the load end, z across (north -z).
export const C = 806;                                    // one hanger enters every C seconds
export const L = [131, 139, 122, 137, 125, 135, 122, 139, 124];   // move durations, station i to i+1
export const D = [0, 1001, 186, 183, 205, 480, 60, 180, 809];     // dwell in station i
export const DRIP = [0, 10, 0, 0, 0, 10, 0, 10, 0];
export const TR = [0, 0, 0, 0, 0, 1, 1, 1, 1];                  // transporter for move i (0 = T1, 1 = T2)
export const O = [0]; for (let i = 0; i < 8; i++) O.push(O[i] + L[i] + D[i + 1]);
export const END = O[8] + L[8];                          // hanger lands on the unload stand
export const NF = 8, NPARK = 2;                          // hangers in circulation, park slots
export const FB = [-700, -560], FA = [END + 280, END + 420];
export const T_PARK = FA[1] - NF * C;                    // waiting in the park before this run

export const X = {
  load: [2, 6.5], hcl: [11, 15.5, 20, 24.5], sp: 29, ri: 33.5, buf: [37.5, 41.2, 44.9, 48.6], act: 52.95,
  ph: [57.45, 61.95], w2: 66.45, lube: 70.95, dr: [75.45, 79.75], unl: [84.1, 87.95, 91.8]
};
export const TUN = [8.5, 82.25];
// twin hanger: top beam along the line (3.9 m, two hooks for the reverse T, from the SHIVAS drawing);
// two C-plates at x = -1.0 and +1.0, arms across the width opening south, one coil on each arm
export const HG = { len: 3.9, armTop: -0.7214, coilY: -1.1464, coilBot: -1.7714, top: 0.5727, flange: 0.362, cx: [-1.0, 1.0], coilZ: -0.05, coilLen: 1.5, tX: 0.063, legZ: -1.05, tipZ: 0.95 };
export const SEAT_TANK = 1.28, SEAT_STAND = 0.6 - HG.coilBot, TRAVEL = 3.8, GRAB = HG.flange, XOUT = -0.45, DROP = 0.07;
export const PARK = [{ x: -7.2, z: -2.6, y: SEAT_STAND }, { x: -2.8, z: -2.6, y: SEAT_STAND }];
export const TROL_BAY = 11.0, TROL_IN = HG.coilZ;          // coil trolleys run north-south, perpendicular to the hangers

const mod = (a, n) => ((a % n) + n) % n;
export const sm = u => { u = Math.min(1, Math.max(0, u)); return u * u * u * (u * (u * 6 - 15) + 10); };
export const lerp = (a, b, u) => a + (b - a) * u;

export function stX(i, k) {
  switch (i) {
    case 0: return X.load[mod(k, 2)]; case 1: return X.hcl[mod(k, 4)]; case 2: return X.sp; case 3: return X.ri;
    case 4: return X.act; case 5: return X.ph[mod(k, 2)]; case 6: return X.w2; case 7: return X.lube;
    case 8: return X.dr[mod(k, 2)]; default: return X.unl[mod(k, 2)];
  }
}
export const seat = i => (i === 0 || i === 9) ? SEAT_STAND : SEAT_TANK;

// One move. The transporter only travels along the line, so its reverse T (flange across the width) comes down
// just behind the hanger's hook plate, slides forward along the line under both hooks, lifts, travels, lowers,
// drops clear of the hooks and backs out. x is the hanger, tx the transporter.
export function moveAt(i, k, u) {
  const xa = stX(i, k), xb = stX(i + 1, k), a = seat(i), b = seat(i + 1);
  const t1 = 16, tl = 8 + (TRAVEL - a) * 12, td0 = DRIP[i], tlo = 8 + (TRAVEL - b) * 12, tr = 8;
  const td = L[i] - (t1 + tl + td0 + tlo + tr);
  let x = xa, y = a, gy, xt = 0, ph = 'engage', carry = true;
  if (u < 8) { gy = lerp(TRAVEL + GRAB, a + GRAB - DROP, sm(u / 8)); xt = XOUT; carry = false; }
  else if (u < t1) { gy = a + GRAB - DROP; xt = lerp(XOUT, 0, sm((u - 8) / 8)); carry = false; }
  else if (u < t1 + tl) { y = lerp(a, TRAVEL, sm((u - t1) / tl)); ph = 'lift'; }
  else if (u < t1 + tl + td0) { y = TRAVEL; ph = 'drip'; }
  else if (u < t1 + tl + td0 + td) { y = TRAVEL; x = lerp(xa, xb, sm((u - t1 - tl - td0) / td)); ph = 'travel'; }
  else if (u < t1 + tl + td0 + td + tlo) { x = xb; y = lerp(TRAVEL, b, sm((u - t1 - tl - td0 - td) / tlo)); ph = 'lower'; }
  else { x = xb; y = b; ph = 'release'; carry = false; const v = u - (L[i] - tr); gy = b + GRAB - DROP * sm(v / 2); xt = lerp(0, XOUT, sm((v - 2) / 6)); }
  if (gy === undefined) gy = y + GRAB;
  return { x, tx: x + xt, y, gy, ph, carry, from: i, to: i + 1, xa, xb };
}

export function frameAt(k, t) {
  const tau = t - k * C;
  if (tau < T_PARK || tau >= FA[1]) return null;
  if (tau < FB[0]) return { mode: 'park', slot: mod(k, NPARK), tau };
  if (tau < FB[1]) return { mode: 'forkB', u: (tau - FB[0]) / (FB[1] - FB[0]), tau };
  if (tau < 0) return { mode: 'stand', x: X.load[mod(k, 2)], y: SEAT_STAND, st: 0, tau, left: -tau };
  if (tau < END) {
    for (let i = 0; i < 9; i++) {
      if (tau >= O[i] && tau < O[i] + L[i]) return { mode: 'move', ...moveAt(i, k, tau - O[i]), tau, i };
      if (i < 8 && tau >= O[i] + L[i] && tau < O[i + 1]) return { mode: 'dwell', st: i + 1, x: stX(i + 1, k), y: SEAT_TANK, tau, left: O[i + 1] - tau, done: tau - O[i] - L[i] };
    }
  }
  if (tau < FA[0]) return { mode: 'stand', x: X.unl[mod(k, 2)], y: SEAT_STAND, st: 9, tau, left: FA[0] - tau };
  return { mode: 'forkA', u: (tau - FA[0]) / (FA[1] - FA[0]), tau };
}

export const frameOf = k => mod(k, NF);
export function runOfFrame(j, t) {
  const k0 = Math.floor((t - T_PARK) / C);
  for (let k = k0 - NF; k <= k0 + 1; k++) if (mod(k, NF) === j && t >= k * C + T_PARK && t < k * C + FA[1]) return k;
  return null;
}

export function transporterAt(T, t) {
  const ev = [], kc = Math.floor(t / C);
  for (let i = 0; i < 9; i++) if (TR[i] === T) for (let k = kc - 8; k <= kc + 2; k++) { const s = k * C + O[i]; ev.push({ s, e: s + L[i], i, k }); }
  ev.sort((a, b) => a.s - b.s);
  let prev = null, next = null;
  for (const e of ev) {
    if (t >= e.s && t < e.e) { const m = moveAt(e.i, e.k, t - e.s); return { x: m.tx, gy: m.gy, run: m.carry ? e.k : null, i: e.i, ph: m.ph, busy: true }; }
    if (e.e <= t) prev = e; else if (!next && e.s > t) next = e;
  }
  const px = stX(prev.i + 1, prev.k), pyl = seat(prev.i + 1) + GRAB - DROP, nx = stX(next.i, next.k);
  const u = t - prev.e, span = next.s - prev.e;
  return { x: lerp(px, nx, sm((u - 4) / Math.max(4, span - 5))) + XOUT, gy: lerp(pyl, TRAVEL + GRAB, sm(u / 8)), run: null, i: next.i, ph: 'empty', busy: false };
}

// Coil trolleys run on rails from the coil bays (south) to the stand, at right angles to the hanger,
// and slide both coils onto the two C-arms (or take them off). lift is the saddle height (0..0.3).
export function trolleyAt(side, n, t) {
  const base = side === 'L' ? [-540, -470, -450, -380] : [END + 20, END + 90, END + 110, END + 180];
  const kc = Math.floor(t / C);
  for (let k = kc - 8; k <= kc + 2; k++) {
    if (mod(k, 2) !== n) continue;
    const tau = t - k * C, [a, b, c, d] = base;
    if (tau < a || tau >= d) continue;
    if (tau < b) return { z: lerp(TROL_BAY, TROL_IN, sm((tau - a) / (b - a))), lift: side === 'L' ? 0.3 : -0.05, k, moving: true };
    if (tau < c) { const u = sm((tau - b) / (c - b)); return { z: TROL_IN, lift: side === 'L' ? 0.3 - 0.35 * u : 0.35 * u - 0.05, k, moving: true }; }
    return { z: lerp(TROL_IN, TROL_BAY, sm((tau - c) / (d - c))), lift: side === 'L' ? -0.05 : 0.3, k, moving: true };
  }
  return { z: TROL_BAY, lift: 0.3, k: null, moving: false };
}

// Bay cranes (client): put two coils on the load trolley in the bay, take two off the unload trolley.
export const CR_L = [[-820, -700], [-700, -580]], CR_U = [[END + 470, END + 590], [END + 590, END + 710]];
export function craneJob(side, t) {
  const J = side === 'L' ? CR_L : CR_U, kc = Math.floor(t / C);
  for (let k = kc - 8; k <= kc + 3; k++) for (let c = 0; c < 2; c++) {
    const s = k * C + J[c][0], e = k * C + J[c][1];
    if (t >= s && t < e) return { k, c, u: t - s };
  }
  return null;
}

export function coilStage(tau) {
  const seg = (a, b) => Math.min(1, Math.max(0, (tau - a) / (b - a)));
  return seg(O[0] + L[0] + 60, O[1]) + seg(O[4] + L[4] + 30, O[5]) + seg(O[6] + L[6] + 20, O[7]) + seg(O[7] + L[7] + 60, O[8]);
}
export const runsDone = t => Math.floor((t - (END + 710)) / C) + 1;
