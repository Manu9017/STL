/* What the smaller 3D viewers in site/v/ share besides the controls (viewer-ui.js): the light, the floor, the camera, the
   picture quality, and finding, showing and hiding parts. ES module, three.js 0.160 from the page's import map.
   A viewer adds its model to S.scene and gives every mesh, or a group above it, userData.id = the id of its part.
   How to use it: the viewer-3d skill. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
export { THREE };

const phone = () => innerWidth < 761, V = (x, y, z) => new THREE.Vector3(x, y, z), rad = Math.PI / 180;

/* fine surface texture for painted steel, metal and concrete: no image files, the same grain size on every part */
const GRAIN = `varying vec3 vSurfW; uniform float uSurfUnit; uniform vec3 uSurfK;
float sH(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float sV(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(sH(i),sH(i+vec3(1,0,0)),f.x),mix(sH(i+vec3(0,1,0)),sH(i+vec3(1,1,0)),f.x),f.y),mix(mix(sH(i+vec3(0,0,1)),sH(i+vec3(1,0,1)),f.x),mix(sH(i+vec3(0,1,1)),sH(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 surfN(){vec3 p=vSurfW*uSurfUnit;float d=length(cameraPosition*uSurfUnit-p),near=clamp(1.0-d/18.0,0.0,1.0),mid=clamp(1.0-d/70.0,0.0,1.0),k=uSurfK.z,n,r;
 if(k<0.5){n=0.62*sV(p*0.9)+0.38*mix(0.5,sV(p*9.0),near);r=sV(p*2.3+7.1);}
 else if(k<1.5){vec3 q=vec3(p.x*1.6,p.y*38.0,p.z*1.6);n=0.55*mix(0.5,sV(q),mid)+0.45*sV(p*1.2);r=mix(0.5,sV(q*0.5+3.3),mid);}
 else{n=0.5*sV(p*0.55)+0.3*sV(p*3.1)+0.2*mix(0.5,sV(p*17.0),near);r=sV(p*4.0+1.7);}
 return vec2(n,r);}`, AMP = [[.1, .16], [.14, .18], [.24, .2]];
function grain(m, unit) {
  if (!m || m.userData.grain || !m.isMeshStandardMaterial || (m.transparent && m.opacity < .9) || m.userData.liquid || (m.emissive && m.emissiveIntensity > .45 && m.emissive.r + m.emissive.g + m.emissive.b > .3)) return;
  const hsl = {}; m.color.getHSL(hsl); m.userData.grain = 1;
  const k = m.metalness >= .6 ? 1 : hsl.s < .12 && m.roughness >= .7 && m.metalness < .2 ? 2 : 0, prev = m.onBeforeCompile;
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r); sh.uniforms.uSurfUnit = { value: unit }; sh.uniforms.uSurfK = { value: V(AMP[k][0] * (m.map ? .6 : 1) * (m.userData.calm || 1), AMP[k][1], k) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSurfW;').replace('#include <project_vertex>', '#include <project_vertex>\nvSurfW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GRAIN).replace('#include <map_fragment>', '#include <map_fragment>\nvec2 sN = surfN(); diffuseColor.rgb *= 1.0 + uSurfK.x * (sN.x - 0.5) * 2.0;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + uSurfK.y * (sN.y - 0.5) * 2.0, 0.04, 1.0);');
  };
  m.customProgramCacheKey = () => 'grain' + k + (m.map ? 'm' : ''); m.needsUpdate = true;
}

/* o: canvas; span, the size of the model in its own units (metres); centre [x,y,z]; floor, its height, or null for none;
   sun [x,y,z], where the light comes from; near, far: how close and how far the camera may go */
export function makeStage(o) {
  const cv = o.canvas, main = cv.parentNode, span = o.span, centre = V(...(o.centre || [0, 0, 0])), dark = document.documentElement.dataset.theme === 'dark';
  main.style.background = dark ? 'linear-gradient(#1b2a38,#2a3a49 62%,#223140)' : 'linear-gradient(#dfe8f0,#f1f5f8 55%,#dde5ec)';
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false }), scene = new THREE.Scene();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .86; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(0, 0);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture; pm.dispose();
  const camera = new THREE.PerspectiveCamera(o.fov || 36, 1, span / 500, span * 14), controls = new OrbitControls(camera, cv);
  Object.assign(controls, { enableDamping: true, dampingFactor: .08, screenSpacePanning: true, minDistance: o.near || span / 18, maxDistance: o.far || span * 3.2, maxPolarAngle: Math.PI * (o.floor == null ? .95 : .497) });
  scene.add(new THREE.HemisphereLight(0xdceeff, 0x8b857b, dark ? .3 : .45));
  const sun = new THREE.DirectionalLight(0xfff4e6, 3.4), fill = new THREE.DirectionalLight(0xbcd2ff, .5), dir = V(...(o.sun || [-.5, 1, .7])).normalize();
  sun.position.copy(centre).addScaledVector(dir, span * 1.6); sun.target.position.copy(centre); fill.position.copy(centre).add(V(-dir.x, dir.y * .6, -dir.z).multiplyScalar(span * 1.6)); fill.target = sun.target;
  sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -span * .85, right: span * .85, top: span * .85, bottom: -span * .85, near: span * .1, far: span * 3.4 }); sun.shadow.bias = -.0002; sun.shadow.normalBias = span / 400; sun.shadow.radius = 3;
  scene.add(sun, sun.target, fill);

  // ---- floor: concrete that fades out, so the model stands in light and not on a plate ----
  let floor = null;
  if (o.floor != null) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, '#fff'); g.addColorStop(.42, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const m = new THREE.MeshStandardMaterial({ color: o.floorColor || (dark ? 0x56626d : 0xaab2b8), roughness: .92, metalness: 0, alphaMap: new THREE.CanvasTexture(c), transparent: true, envMapIntensity: .6 });
    m.userData.calm = .3; floor = new THREE.Mesh(new THREE.CircleGeometry(span * (o.floorSize || 2.4), 96), m); floor.rotation.x = -Math.PI / 2; floor.position.set(centre.x, o.floor, centre.z); floor.receiveShadow = true; floor.renderOrder = -10; floor.userData.stage = true; scene.add(floor);
  }

  // ---- picture quality ----
  let composer = null, quality = 'good', slow = 0, S;
  function compose() {
    const w = main.clientWidth, h = main.clientHeight, rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }), cmp = new EffectComposer(renderer, rt); cmp.addPass(new RenderPass(scene, camera, null, null, 0));
    const ao = new GTAOPass(scene, camera, w, h); ao.blendIntensity = .8; ao.updateGtaoMaterial({ radius: span * .03, thickness: span * .03, samples: 16, distanceExponent: 1.4 }); ao.updatePdMaterial({ samples: 16, rings: 2, radius: 5 });
    const hide = ao.overrideVisibility.bind(ao); ao.overrideVisibility = () => { hide(); scene.traverse(q => { if (q.isMesh && (q === floor || q.isSprite || (q.material.transparent && q.material.opacity < .9))) q.visible = false; }); };
    cmp.addPass(ao);
    // the page shows through round the model, so tone and colour are worked out before the edges are blended
    const last = new OutputPass(), f = last.material; f.fragmentShader = f.fragmentShader.replace('gl_FragColor = texture2D( tDiffuse, vUv );', 'gl_FragColor = texture2D( tDiffuse, vUv ); gl_FragColor.rgb /= max( gl_FragColor.a, 1e-4 );').replace(/\}\s*$/, 'gl_FragColor.rgb *= gl_FragColor.a; }'); cmp.addPass(last); return cmp;
  }
  function resize() {
    const w = main.clientWidth, h = main.clientHeight, dpr = devicePixelRatio || 1; if (!w || !h) return;
    renderer.setPixelRatio(quality === 'fast' ? Math.min(dpr, 1) : quality === 'good' ? Math.min(dpr, 2) : Math.min(Math.max(dpr, 1.5), 2.5)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
  }
  function picture(q) {
    quality = q; const n = q === 'fast' ? 1024 : q === 'good' ? 2048 : phone() ? 3072 : 4096; sun.castShadow = q !== 'fast';
    if (sun.shadow.mapSize.x !== n) { sun.shadow.mapSize.set(n, n); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    if (q === 'best' && !composer) composer = compose(); if (q !== 'best' && composer) { composer.passes.forEach(p => p.dispose && p.dispose()); composer.dispose(); composer = null; } resize();
  }

  // ---- the camera ----
  let move = null, follow = null; const at0 = V(), at1 = V(), tmp = V();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function fly(p, t, s = 1.3) {
    p = Array.isArray(p) ? V(...p) : p.clone(); t = Array.isArray(t) ? V(...t) : t.clone(); if (!s) { camera.position.copy(p); controls.target.copy(t); controls.update(); move = null; return; }
    move = { p0: camera.position.clone(), t0: controls.target.clone(), p, t, k: 0, s };
  }
  // the part of the picture that no panel covers: the model is centred in it
  function free() {
    const w = main.clientWidth, h = main.clientHeight; let l = 0, b = 0, r = 0;
    main.querySelectorAll('.side,.opts,.card,.cap').forEach(q => { if (q.hidden || q.classList.contains('hide')) return; if (phone()) b = Math.max(b, h - q.offsetTop); else if (q.classList.contains('side')) l = q.offsetWidth; else if (q.classList.contains('opts')) r = q.offsetWidth; else if (q.classList.contains('cap')) b = Math.min(h - q.offsetTop, h * .34); });
    return { l: Math.min(l, w * .4), r: Math.min(r, w * .4), b: Math.min(b, h * .62), w, h };
  }
  const shift = { x: 0, y: 0 };
  function centreView(dt) {
    const f = free(), k = Math.min(1, dt * 6), x = (f.r - f.l) / 2, y = f.b / 2; if (Math.abs(x - shift.x) + Math.abs(y - shift.y) < .5 && camera.view && camera.view.fullWidth === f.w && camera.view.fullHeight === f.h) return;
    shift.x += (x - shift.x) * k; shift.y += (y - shift.y) * k; camera.setViewOffset(f.w, f.h, shift.x, shift.y, f.w, f.h);
  }
  // the camera place from which a box fills the picture, seen from az (0 = from +z, 90 = from +x) and el degrees
  function place(box, az, el, pad = 1.12) {
    const c = box.getCenter(V()), a = az * rad, e = el * rad, back = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), side = V(Math.cos(a), 0, -Math.sin(a)), up = back.clone().cross(side), fr = free(), t1 = Math.tan(camera.fov * rad / 2), tv = t1 * (1 - fr.b / fr.h), th = t1 * fr.w / fr.h * (1 - (fr.l + fr.r) / fr.w); let d = 0;
    for (let i = 0; i < 8; i++) { const q = V(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c), z = q.dot(back); d = Math.max(d, z + Math.abs(q.dot(side)) * pad / th, z + Math.abs(q.dot(up)) * pad / tv); }
    return [c.clone().addScaledVector(back, Math.min(Math.max(d, controls.minDistance), controls.maxDistance)), c];
  }
  const see = (box, az, el, pad, s) => fly(...place(box, az, el, pad), s);
  const angle = () => { const q = camera.position.clone().sub(controls.target); return Math.atan2(q.x, q.z) / rad; };

  // ---- parts ----
  const pieces = {}, lit = [], tint = new Map(), veil = [], gone = new Set(), glow = new THREE.MeshBasicMaterial({ color: 0xe8a317, transparent: true, opacity: .16, depthFunc: THREE.GreaterDepth, depthWrite: false }); let only = null;
  const idOf = q => { for (; q; q = q.parent) if (q.userData.id) return q.userData.id; return null; };
  const seen = q => { for (; q; q = q.parent) if (!q.visible) return false; return true; };
  function index() { for (const k in pieces) delete pieces[k]; scene.traverse(q => { if (!q.isMesh || q.userData.stage || q.userData.veil || q.userData.merged) return; const id = idOf(q); if (id) (pieces[id] = pieces[id] || []).push(q); }); }
  function boxOf(ids) { const b = new THREE.Box3(), one = new THREE.Box3(); [].concat(ids).forEach(id => (pieces[id] || []).forEach(q => { q.updateWorldMatrix(true, false); if (!q.geometry.boundingBox) q.geometry.computeBoundingBox(); b.union(one.copy(q.geometry.boundingBox).applyMatrix4(q.matrixWorld)); })); return b; }
  function light(id) {
    for (const [q, m] of lit) q.material = m; lit.length = 0; veil.forEach(q => q.removeFromParent()); veil.length = 0; if (!id) return;
    for (const q of pieces[id] || []) {
      const m = q.material; if (!m.isMeshStandardMaterial) continue; let t = tint.get(m); if (!t) { t = m.clone(); t.onBeforeCompile = m.onBeforeCompile; t.customProgramCacheKey = m.customProgramCacheKey; t.emissive.set(0xe8a317); t.emissiveMap = null; t.emissiveIntensity = .3; t.polygonOffset = true; t.polygonOffsetFactor = t.polygonOffsetUnits = -1; tint.set(m, t); }
      t.opacity = m.opacity; lit.push([q, m]); q.material = t; q.layers.enable(0);
      const v = new THREE.Mesh(q.geometry, glow); v.renderOrder = 9; v.raycast = () => {}; v.userData.veil = true; q.add(v); veil.push(v);   // faint, through what stands in front
    }
  }
  // layers: 0 is drawn, 1 is a part drawn as a piece of a merged mesh, 2 is put away; what the viewer itself hides (visible) stays as it is
  function isolate(id) {
    only = id ? [].concat(id) : null; const all = !only && !gone.size; merged.forEach(m => { m.visible = all; }); if (floor) floor.visible = !only || only.length > 1;
    for (const k in pieces) { const on = only ? only.includes(k) : !gone.has(k); pieces[k].forEach(q => q.layers.set(!on ? 2 : all && q.userData.inMerge ? 1 : 0)); } lit.forEach(([q]) => q.layers.enable(0));
  }
  const hide = id => { light(null); gone.add(id); isolate(null); }, showAll = () => { gone.clear(); isolate(null); };
  // cards of one part: the actions every viewer offers
  const acts = (p, ui, extra) => [...(extra || []), ['Zoom to it', () => zoom(p.id)], only ? ['Show the rest', () => isolate(null)] : ['Show only this', () => { isolate(p.id); zoom(p.id); }], ['Hide it', () => { hide(p.id); ui.select(null); }]];
  function zoom(id) { const b = boxOf(id); if (b.isEmpty()) return; const f = o.looks && o.looks[id]; follow = null; if (S.ui) S.ui.setFollow(null); queueMicrotask(() => see(f && f[2] ? boxOf(f[2]) : b, f ? f[0] : angle(), f ? f[1] : 24, f && f[3] || 1.8)); }   // after the card is drawn, so its place is known

  // ---- merge the still parts that share a material: far fewer things to draw; the originals stay for tapping ----
  const merged = [];
  function merge(root, moving = []) {
    const skip = new Set(); moving.forEach(g => g && g.traverse(q => skip.add(q))); root.updateWorldMatrix(true, true); const inv = root.matrixWorld.clone().invert(), sets = new Map(), mm = new THREE.Matrix4();
    root.traverse(q => { if (!q.isMesh || q.isInstancedMesh || skip.has(q) || Array.isArray(q.material) || q.userData.still === false || !seen(q)) return; const k = q.material.uuid + (q.castShadow ? 1 : 0) + (q.receiveShadow ? 1 : 0); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(q); });
    for (const list of sets.values()) {
      if (list.length < 2) continue;
      const gs = list.map(q => { const g = q.geometry.index ? q.geometry.toNonIndexed() : q.geometry.clone(); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals(); g.applyMatrix4(mm.multiplyMatrices(inv, q.matrixWorld)); if (mm.determinant() < 0) { const n = g.attributes; for (const a in n) { const t = n[a], s = t.itemSize; for (let i = 0; i < t.count; i += 3) for (let j = 0; j < s; j++) { const u = t.array[(i + 1) * s + j]; t.array[(i + 1) * s + j] = t.array[(i + 2) * s + j]; t.array[(i + 2) * s + j] = u; } } } return g; });
      const g = mergeGeometries(gs, false); gs.forEach(q => q.dispose()); if (!g) continue; const m = new THREE.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.userData.merged = true; m.raycast = () => {}; root.add(m); merged.push(m); list.forEach(q => { q.userData.inMerge = true; q.layers.set(1); });
    }
  }

  // ---- find what was tapped; clear glass and ghosts only count when nothing solid is hit ----
  const ray = new THREE.Raycaster(); ray.layers.enable(1);
  function find(cx, cy) {
    const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), camera); let ghost = null;
    for (const h of ray.intersectObjects(scene.children, true)) { const q = h.object; if (!q.isMesh || !seen(q) || q.userData.veil) continue; if (q.userData.stage) break; const id = idOf(q); if (!id) { if (q.material.transparent && q.material.opacity < .5) continue; break; } if (q.material.transparent && q.material.opacity < .5) { ghost = ghost || id; continue; } return id; }
    return ghost;
  }
  function at(n, out) {
    if (n.id && (gone.has(n.id) || (only && !only.includes(n.id)))) return false; if (n.o) n.o.getWorldPosition(tmp); else { if (!n.p) { const b = boxOf(n.id); if (b.isEmpty()) return false; n.p = b.getCenter(V()); n.p.y = b.max.y; } tmp.copy(n.p); }
    if (n.far && camera.position.distanceTo(tmp) > n.far) return false; tmp.project(camera); if (tmp.z > 1) return false; out.x = (tmp.x + 1) / 2 * main.clientWidth; out.y = (1 - tmp.y) / 2 * main.clientHeight - 6; return true;
  }

  // ---- what every viewer hands to SVUI ----
  const hands = () => { move = null; if (follow) { follow = null; S.ui.setFollow(null); } };
  const slide = (dx, dz) => { const f = V().subVectors(controls.target, camera.position).setY(0).normalize(), r = V().crossVectors(f, camera.up), s = camera.position.distanceTo(controls.target) * .06; r.multiplyScalar(dx * s).addScaledVector(f, dz * s); camera.position.add(r); controls.target.add(r); };
  const turn = dt => { if (move) return; const q = camera.position.clone().sub(controls.target).applyAxisAngle(camera.up, dt * .05); camera.position.copy(controls.target).add(q); };
  function start(tick) {
    index(); scene.traverse(q => { if (q.isMesh) [].concat(q.material).forEach(m => grain(m, o.unit || 1)); }); picture(quality); resize(); new ResizeObserver(resize).observe(main);
    let last = 0;
    renderer.setAnimationLoop(now => {
      const raw = (now - last) / 1000, dt = Math.min(raw, .05), eye = Math.min(raw, .2); last = now;
      if (tick) tick(dt);
      if (move) { move.k = Math.min(1, move.k + eye / move.s); const k = ease(move.k), a = V().subVectors(move.p0, move.t0), b = V().subVectors(move.p, move.t), la = a.length(), lb = b.length(); at1.lerpVectors(move.t0, move.t, k); a.normalize().lerp(b.normalize(), k); if (a.lengthSq() < 1e-4) a.copy(b); a.normalize().multiplyScalar(la + (lb - la) * k); controls.target.copy(at1); camera.position.copy(at1).add(a); if (move.k === 1) move = null; }
      if (follow) { follow(at1); if (follow.last) { at0.subVectors(at1, follow.last); camera.position.add(at0); controls.target.add(at0); if (move) { move.p.add(at0); move.t.add(at0); move.p0.add(at0); move.t0.add(at0); } follow.last.copy(at1); } else follow.last = at1.clone(); }
      centreView(eye); controls.update(); if (S.ui) S.ui.tick(dt);
      if (composer) composer.render(dt); else renderer.render(scene, camera);
      if (quality === 'best' && raw < 1) { slow = raw > .07 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { slow = 0; picture('good'); if (S.ui) S.ui.set('pic', 'good'); } }   // a slow device gets the lighter picture
    });
  }
  const pictures = { t: 'Picture', k: 'pic', on: quality, v: [['fast', 'Fast'], ['good', 'Good'], ['best', 'Best']], set: picture };
  S = { THREE, scene, camera, controls, renderer, sun, floor, dark, phone, V, main, ui: null, fly, see, place, angle, boxOf, zoom, light, isolate, hide, showAll, acts, index, merge, find, at, hands, slide, turn, start, picture, pictures, pieces, get only() { return only; }, setFollow(f) { follow = f; if (f) f.last = null; }, get moving() { return !!move; } };
  S.pictures.on = quality = phone() ? 'good' : 'best'; return S;
}
