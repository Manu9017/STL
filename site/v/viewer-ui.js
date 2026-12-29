/* The controls that the 3D viewers in site/v/ share: view tabs, panels, options, the card of a part, names on the model,
   the caption of a run or a tour, keys. The page holds the title bar (with #play), <main id="main"> with the canvas and #load,
   and <div class="foot" id="foot">. The viewer calls SVUI({...}) when its model is built, then ui.tick(dt) on every frame.
   Styles: tools/viewer-look.css. How to use it: the viewer-3d skill. */
(function () {
  'use strict';
  /*ic:start play,pause,left,right,up,down,close*/var IC={play:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13.5-8z"/></svg>',pause:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M5.5 4.5h4.5v15H5.5zM14 4.5h4.5v15H14z"/></svg>',left:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15.5 4.5L8 12l7.5 7.5"/></svg>',right:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8.5 4.5L16 12l-7.5 7.5"/></svg>',up:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4.5 15.5L12 8l7.5 7.5"/></svg>',down:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4.5 8.5L12 16l7.5-7.5"/></svg>',close:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'};/*ic:end*/
  const D = document, $ = id => D.getElementById(id), phone = () => innerWidth < 761;
  const el = (tag, cls, text) => { const e = D.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  const icon = (name, label, fn) => { const b = el('button', 'ix'); b.innerHTML = IC[name]; b.setAttribute('aria-label', label); b.onclick = fn; return b; };

  window.SVUI = function (o) {
    const main = $('main'), foot = $('foot'), play = $('play'), cv = o.canvas, ui = { phone, sel: null };
    const layer = el('div', 'lbls'), card = el('section', 'card'), cap = el('div', 'cap'); layer.setAttribute('aria-hidden', 'true');
    card.hidden = cap.hidden = true; card.setAttribute('aria-live', 'polite'); cap.setAttribute('aria-live', 'polite');
    main.append(layer);

    // ---- panels: one open at a time, each with its button under the model ----
    const panes = {};
    function panel(key) {
      for (const k in panes) { const p = panes[k], on = k === key; p.node.hidden = !on; if (p.side) p.node.classList.toggle('hide', !on); p.btn.setAttribute('aria-pressed', on); }
      if (key && phone()) select(null);
    }
    function pane(key, name, node, side) {
      const btn = el('button', 'btn', name); btn.setAttribute('aria-pressed', 'false'); btn.onclick = () => panel(node.hidden ? key : null);
      node.hidden = true; node.setAttribute('aria-label', name); main.append(node); foot.append(btn); panes[key] = { node, btn, side };
    }
    function sidePane(key, name) {
      const n = el('aside', 'side hide'), h = el('h2', '', name), inner = el('div', 'in'); h.append(icon('close', 'Close', () => panel(null))); n.append(h, inner); pane(key, name, n, true); return inner;
    }

    // ---- view tabs ----
    const tabs = el('nav', 'tabs'); tabs.setAttribute('aria-label', 'Views'); foot.append(tabs);
    (o.views || []).forEach((v, i) => { const b = el('button', '', v.t); b.onclick = () => view(i); tabs.append(b); });
    function markView(i) {
      [...tabs.children].forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      const b = tabs.children[i]; if (b) tabs.scrollTo({ left: b.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2 });
    }
    function view(i, keep) { if (!keep) stopTour(); markView(i); if (phone()) panel(null); o.views[i].go(); }

    // ---- follow: first in the bar under the model ----
    const follow = {};
    (o.follow || []).slice().reverse().forEach(f => {
      const b = el('button', f.wide ? 'btn wide' : 'btn', f.t); b.setAttribute('aria-pressed', 'false'); b.onclick = () => o.setFollow(b.getAttribute('aria-pressed') === 'true' ? null : f.k); foot.prepend(b); follow[f.k] = b;
    });

    // ---- the steps of a run ----
    let steps = [];
    if (o.steps && o.steps.length) {
      const box = sidePane('steps', o.stepsName || 'Steps'), list = el('ol', 'steps');
      o.steps.forEach((s, i) => { const li = el('li'), b = el('button', 'row', s.t); b.onclick = () => { if (phone()) panel(null); o.goStep(i); }; li.append(b); list.append(li); steps.push(b); });
      box.append(list);
    }

    // ---- parts: find one, tap one, show or hide a group ----
    const parts = o.parts || [], byId = {}, rows = {}, groups = []; parts.forEach(p => { byId[p.id] = p; });
    if (parts.length) {
      const box = sidePane('parts', 'Parts'), q = el('input', 'sel'), lab = el('label', '', 'Find a part'); q.type = 'search'; q.id = 'q'; q.autocomplete = 'off'; lab.htmlFor = 'q';
      if (o.facts) { const dl = el('dl', 'kv facts'); o.facts.forEach(f => dl.append(el('dt', '', f[0]), el('dd', '', f[1]))); box.append(dl); }
      box.append(lab, q);
      for (const g in o.groups) {
        const ps = parts.filter(p => p.g === g); if (!ps.length) continue;
        const s = el('div', 'sys'), list = el('div', 'plist'), x = el('button', 'ix'); let head;
        const show = v => { list.hidden = !v; x.innerHTML = v ? IC.up : IC.down; x.setAttribute('aria-expanded', v); };
        x.setAttribute('aria-label', 'Parts of: ' + o.groups[g]); x.onclick = () => show(list.hidden);
        if (o.showGroup) { head = el('label', 'tick'); const c = el('input'); c.type = 'checkbox'; c.checked = true; c.onchange = () => o.showGroup(g, c.checked); head.append(c, el('span', '', o.groups[g])); s.tick = c; }
        else { head = el('button', 'gname', o.groups[g]); head.onclick = x.onclick; }
        ps.forEach(p => { const b = el('button', 'row', p.t); b.onclick = () => select(p.id, true); b.p = p; list.append(b); rows[p.id] = b; });
        s.append(head, x, list); s.open = show; s.key = g; show(false); box.append(s); groups.push(s);
      }
      q.oninput = () => { const t = q.value.trim().toLowerCase(); groups.forEach(s => { let any = false; s.querySelectorAll('.row').forEach(b => { b.hidden = !!t && !(b.p.t + ' ' + b.p.d).toLowerCase().includes(t); any = any || !b.hidden; }); s.hidden = !any; s.open(!!t); }); };
      if (o.showAll) { const a = el('div', 'acts'), b = el('button', 'btn', 'Show everything'); b.onclick = () => { o.showAll(); groups.forEach(s => { if (s.tick) s.tick.checked = true; }); drawCard(); }; a.append(b); box.append(a); }
    }
    function drawCard() {
      const p = byId[ui.sel]; card.hidden = !p; if (!p) return;
      card.textContent = ''; const x = icon('close', 'Close', () => select(null)); x.classList.add('x'); card.append(x, el('h2', '', p.t)); if (p.d) card.append(el('p', '', p.d));
      if (p.m) card.append(el('p', 'w', 'Made of: ' + p.m));
      const acts = o.acts ? o.acts(p) : [], box = el('div', 'acts'); acts.forEach(a => { const b = el('button', 'btn', a[0]); b.onclick = () => { a[1](); drawCard(); }; box.append(b); }); if (acts.length) card.append(box);
    }
    function select(id, near) {
      if (id && !byId[id]) id = null; const was = ui.sel; ui.sel = id; if (was && rows[was]) rows[was].removeAttribute('aria-current'); if (id && rows[id]) rows[id].setAttribute('aria-current', 'true');
      if (id && phone()) panel(null); if (o.select && (id || was)) o.select(id, !!near); drawCard();
    }

    // ---- options ----
    const marks = {};
    if (o.options && o.options.length) {
      const m = el('div', 'opts'); m.setAttribute('role', 'dialog');
      o.options.forEach((q, i) => {
        if (q.ticks) { m.append(el('h3', '', q.t)); const box = el('div', 'ticks'); q.ticks.forEach(t => { const l = el('label', 'tick'), c = el('input'); c.type = 'checkbox'; c.checked = !!t.on; c.onchange = () => t.set(c.checked); l.append(c, el('span', '', t.t)); box.append(l); marks[t.k] = v => { c.checked = !!v; }; }); m.append(box); return; }
        const h = el('h3'); m.append(h);
        if (q.sel) { const l = el('label', '', q.t), s = el('select', 'sel'); l.htmlFor = s.id = 'opt' + i; h.append(l); q.v.forEach(v => s.append(new Option(v[1], v[0]))); s.value = q.on; s.onchange = () => q.set(s.value); m.append(s); marks[q.k] = v => { s.value = v; }; return; }
        if (q.range) { const l = el('label', '', q.t), out = el('output'), r = el('input'); r.type = 'range'; [r.min, r.max, r.step] = q.range; r.value = q.on; l.htmlFor = r.id = 'opt' + i; const txt = () => { out.textContent = q.say ? ' ' + q.say(+r.value) : ''; }; r.oninput = () => { txt(); q.set(+r.value); }; txt(); h.append(l, out); m.append(r); marks[q.k] = v => { r.value = v; txt(); }; return; }
        h.textContent = q.t; const s = el('div', 'seg'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', q.t);
        q.v.forEach(v => { const b = el('button', '', v[1]); b.dataset.v = v[0]; b.onclick = () => { marks[q.k](v[0]); q.set(v[0]); }; s.append(b); }); m.append(s);
        marks[q.k] = v => [...s.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v))); marks[q.k](q.on);
      });
      pane('options', 'Options', m);
    }

    // ---- the caption: the step of a run, or what a tour is showing ----
    const capT = el('h2'), capN = el('span', 'n'), capP = el('p'), ctl = el('div', 'ctl');
    if (steps.length) ctl.append(icon('left', 'Previous step', () => o.goStep(Math.max(0, stepI - 1))), icon('right', 'Next step', () => o.goStep((stepI + 1) % steps.length)), icon('close', 'End the run', () => o.stop()));
    { const t = el('div', 'top'); t.append(capT, capN, ctl); cap.append(t, capP); }
    let stepI = -1;
    function caption(t, d, n) { cap.hidden = !t && !d; capT.textContent = t || ''; capT.hidden = !t; capP.textContent = d || ''; capN.textContent = n || ''; ctl.hidden = !n; }
    ui.step = i => { stepI = i; steps.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); if (i < 0) caption(''); else caption(o.steps[i].t, o.steps[i].d, (i + 1) + ' of ' + steps.length); };
    main.append(card, cap);

    // ---- the button in the title bar: a run, or a tour of the views ----
    let running = false, tour = -1, tourT = 0;
    const word = o.play || 'Tour', face = (ic, t) => { play.innerHTML = IC[ic] + '<span>' + t + '</span>'; };
    ui.playing = (on, paused) => { running = on; face(on ? 'pause' : 'play', on ? 'Pause' : paused ? 'Play' : word); };
    const stops = (o.views || []).map((v, i) => v.d ? i : -1).filter(i => i >= 0);
    function stopTour() { if (tour < 0) return; tour = -1; face('play', word); caption(''); }
    function tourTo(k) { tour = k; tourT = 0; view(stops[k], true); caption('', o.views[stops[k]].d); }
    if (play) { play.disabled = false; play.onclick = () => { if (o.toggle) return o.toggle(!running); if (tour >= 0) return stopTour(); panel(null); select(null); if (o.tourStart) o.tourStart(); face('pause', 'Stop'); tourTo(0); }; }

    // ---- names on the model: a name that would cover another one stays hidden ----
    const names = (o.names || []).map(n => ({ n, e: null, on: false, x: 0, y: 0 })), at = { x: 0, y: 0 }; let namesOn = false;
    ui.setNames = v => { namesOn = v; if (!v) names.forEach(a => { if (a.on) { a.on = false; a.e.hidden = true; } }); };
    function placeNames() {
      if (!namesOn) return; const w = main.clientWidth, h = main.clientHeight, taken = []; names.sort((a, b) => (a.n.l || 1) - (b.n.l || 1) || b.on - a.on);
      for (const a of names) {
        let on = o.at(a.n, at); if (on) {
          if (!a.e) { a.e = el('div', 'lbl', a.n.t); layer.append(a.e); } a.e.hidden = false; a.w = a.w || a.e.offsetWidth; a.h = a.h || a.e.offsetHeight; const x = at.x - a.w / 2, y = at.y - a.h;
          on = x > 4 && y > 4 && x + a.w < w - 4 && y + a.h < h - 4 && !taken.some(t => x < t[2] + 6 && x + a.w > t[0] - 6 && y < t[3] + 4 && y + a.h > t[1] - 4);
          if (on) { taken.push([x, y, x + a.w, y + a.h]); a.e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }
        }
        a.on = on; if (a.e) a.e.hidden = !on;
      }
    }

    // ---- hands on the model ----
    let down = null; const near = (e, d) => down && Math.hypot(e.clientX - down.x, e.clientY - down.y) <= d;
    cv.addEventListener('pointerdown', e => { down = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; if (panes.options && !panes.options.node.hidden) panel(null); });
    addEventListener('pointermove', e => { if (down && !down.far && !near(e, 8)) { down.far = true; stopTour(); if (o.hands) o.hands(); } });
    cv.addEventListener('pointerup', e => { if (down && !down.far && near(e, 6) && o.find) select(o.find(e.clientX, e.clientY)); down = null; });
    cv.addEventListener('wheel', () => { stopTour(); if (o.hands) o.hands(); }, { passive: true });
    addEventListener('keydown', e => {
      const k = e.key; if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,select,button,a') && k !== 'Escape')) return;
      if (k === 'Escape') { if (Object.values(panes).some(p => !p.node.hidden)) panel(null); else if (ui.sel) select(null); else if (tour >= 0) stopTour(); else if (o.stop && stepI >= 0) o.stop(); return; }
      if (k === ' ' && play) { e.preventDefault(); return play.onclick(); }
      if (/^[1-9]$/.test(k) && o.views && o.views[+k - 1]) return view(+k - 1);
      const mv = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (mv && o.slide) { e.preventDefault(); stopTour(); if (o.hands) o.hands(); o.slide(mv[0], mv[1]); }
    });

    ui.tick = dt => {
      placeNames();
      if (tour >= 0) { tourT += dt; if (o.turn) o.turn(dt); if (tourT > 8) { if (tour < stops.length - 1) tourTo(tour + 1); else { stopTour(); view(0); } } }
    };
    ui.ready = () => { const l = $('load'); if (l) l.remove(); };
    ui.set = (k, v) => { if (marks[k]) marks[k](v); };
    ui.setFollow = k => { for (const f in follow) follow[f].setAttribute('aria-pressed', f === k); };
    ui.setGroup = (g, v) => groups.forEach(s => { if (s.key === g && s.tick) s.tick.checked = v; });
    Object.assign(ui, { panel, view, markView, select, caption, stopTour, drawCard, part: id => byId[id] });
    face('play', word); if (o.names && o.namesOn) namesOn = true; return ui;
  };
  // while the model loads
  SVUI.progress = (f, text) => { const b = $('loadBar'), t = $('loadMsg'); if (b) b.style.width = Math.round(f * 100) + '%'; if (t && text) t.textContent = text; };
  SVUI.fail = e => { console.error(e); const t = $('loadMsg'); if (t) t.textContent = 'This model needs a newer browser. Please update yours, or open it on another device.'; };
})();
