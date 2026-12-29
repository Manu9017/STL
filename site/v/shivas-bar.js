/* SHIVAS button and viewer controls for the 3D viewers in v/.
   One column, placed per viewer where it does not cover the viewer's own controls: the Menu button, then
   zoom in, zoom out and full screen, joined. The menu holds: ask about this model on WhatsApp, call,
   the product page, switch to another 3D model, all 3D models and home.
   A short hint shows once the model is up, and hides on the first touch.
   Look: the plain look of the site (square, white or navy panels, one line, no shadows); icons from tools/build_icons.py.

   <script defer src="shivas-bar.js" data-name="Zinc ash recovery plant" data-item="ash"
           data-d="top:70px;right:24px" data-p="top:160px;right:12px"></script>
     data-name  what the model shows (goes into the WhatsApp message)
     data-item  items/<id>.html for the product page (optional)
     data-d     position on screens 760 px and wider; data-p below 760 px (CSS, fixed to the viewport)
   The zoom buttons send wheel events to the viewer's canvas, so they work in every viewer without touching it.
   Also hides the viewer's loading screen (#shv-load) once the model is on screen, and loads the visitor log
   (../assets/config.js + track.js, without the consent bar). Keys typed inside the menu
   do not reach the viewer, so its shortcuts (F, X, Esc, arrows) keep working outside it. */
(function () {
  'use strict';
  var me = document.currentScript; if (!me) return;
  var D = me.dataset, NAME = D.name || document.title.replace(/\s*[·|].*$/, ''), PHONE = '919810920468';
  var base = me.src.replace(/v\/shivas-bar\.js.*$/, '');
  var MODELS = [            // in groups of like models (owner, 25 Nov 2026), most important first
    ['Complete plants', [['hdg-plant', 'Hot-dip galvanizing plant'], ['pickling-house', 'Wire rod pickling house'], ['spin-galvanizing', 'Spin galvanizing plant'], ['acid-room-2line', 'Enclosed acid room, two lines']]],
    ['Wire drawing', [['slm-600', 'Straight line wire drawing machine']]],
    ['Furnaces', [['hv-furnace', 'High-velocity furnace and four-position dryer'], ['electric-furnace', 'Electric kettle furnace']]],
    ['Acid regeneration and effluent', [['etp-zld-compact', 'ETP and ZLD, compact site'], ['etp-zld-spread', 'ETP and ZLD, open site'], ['arp-10', 'Acid regeneration plant (ARP-10)']]],
    ['Zinc recovery and dross removal', [['zinc-ash-plant', 'Zinc ash recovery plant'], ['zinc-ash-hoist', 'Zinc ash unit, hoist tilt'], ['zinc-ash-hydraulic', 'Zinc ash unit, hydraulic tilt'], ['dross-grab', 'Pneumatic dross grab']]]
  ];
  var HERE = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  var css =
    '.shv{--p:#fff;--h:#f3f5f7;--l:#7f91a3;--l2:#d5dce4;--i:#13202c;--m:#4f6275;position:fixed;z-index:2147483000;display:flex;flex-direction:column;align-items:stretch;gap:8px;width:56px;font:500 15px/1.4 "Noto Sans","Segoe UI",Arial,sans-serif;color:var(--i)}' +
    ':root[data-theme="dark"] .shv{--p:#132231;--h:#1b3044;--l:#6b859e;--l2:#2b4056;--i:#e9eff5;--m:#a9bbcc}' +
    '.shv *{box-sizing:border-box}' +
    '.shv button{display:grid;place-items:center;width:100%;height:44px;margin:0;padding:0;border:1px solid var(--l);border-radius:0;background:var(--p);color:var(--i);font:600 14px/1 "Noto Sans","Segoe UI",Arial,sans-serif;cursor:pointer;touch-action:manipulation}' +
    '.shv button:hover{background:var(--h)}' +
    '.shv-t button+button{border-top:0}' +
    '.shv-b[aria-expanded="true"]{background:var(--i);color:var(--p)}' +
    '.shv :focus-visible{outline:3px solid #e8a317;outline-offset:1px;position:relative;z-index:1}' +
    '.shv-m{position:absolute;width:300px;max-width:calc(100vw - 88px);max-height:calc(100vh - 150px);overflow:auto;overscroll-behavior:contain;background:var(--p);border:1px solid var(--l);padding:16px}' +
    '.shv-m[hidden]{display:none}' +
    '.shv-h{margin:0 0 12px;font:700 16px/1.3 Archivo,"Noto Sans",Arial,sans-serif}' +
    '.shv-g{margin:16px 0 4px;padding-top:12px;border-top:1px solid var(--l2);font:600 14px/1.4 "Noto Sans","Segoe UI",Arial,sans-serif;color:var(--m)}' +
    '.shv-gl{margin:10px 0 2px;font:600 13px/1.4 "Noto Sans","Segoe UI",Arial,sans-serif;color:var(--m)}' +
    '.shv-m a{display:flex;align-items:center;gap:10px;min-height:44px;color:var(--i);text-decoration:none}' +
    '.shv-m a:hover{text-decoration:underline;text-underline-offset:3px}' +
    '.shv-m a.wa{justify-content:center;margin-bottom:4px;padding:0 14px;border-radius:2px;background:#15803d;color:#fff;font-weight:600}.shv-m a.wa:hover{background:#116b33;text-decoration:none}' +
    '.shv-e{margin-top:12px;border-top:1px solid var(--l2);padding-top:4px}' +
    '.shv-hint{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147482999;max-width:calc(100vw - 24px);padding:9px 14px;background:#13202c;color:#fff;font:500 14px/1.4 "Noto Sans","Segoe UI",Arial,sans-serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .15s}' +
    '.shv-hint.on{opacity:1}';
  /*ic:start wa,phone,plus,minus,full,unfull*/var IC={wa:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>',phone:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h4.5l2 5-2.5 1.8a12.5 12.5 0 0 0 5.2 5.2L15 13.5l5 2V20c-8.8.5-16.5-7.2-16-16z"/></svg>',plus:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4.5v15M4.5 12h15"/></svg>',minus:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4.5 12h15"/></svg>',full:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9.5V4h5.5M14.5 4H20v5.5M20 14.5V20h-5.5M9.5 20H4v-5.5"/></svg>',unfull:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 3.5V9H3.5M20.5 9H15V3.5M15 20.5V15h5.5M3.5 15H9v5.5"/></svg>'};/*ic:end*/
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var msg = encodeURIComponent('Enquiry from the SHIVAS website: ' + NAME + ' (3D model). ');

  // zoom: send a wheel event to the viewer's canvas, where its own controls listen
  function canvas() {
    var best = null, ba = 0;
    [].forEach.call(document.querySelectorAll('canvas'), function (x) {
      var r = x.getBoundingClientRect(), a = r.width * r.height;
      if (a > ba) { ba = a; best = x; }
    });
    return best;
  }
  function zoom(dir) {
    var c = canvas(); if (!c) return;
    var r = c.getBoundingClientRect();
    c.dispatchEvent(new WheelEvent('wheel', {
      bubbles: true, cancelable: true, view: window,
      clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
      deltaY: dir * -100, deltaMode: 0
    }));
  }

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var w = document.createElement('div'); w.className = 'shv';
    w.innerHTML =
      '<nav class="shv-m" id="shvMenu" aria-label="SHIVAS" hidden>' +
        '<p class="shv-h">' + esc(NAME) + '</p>' +
        '<a class="wa" href="https://wa.me/' + PHONE + '?text=' + msg + '" target="_blank" rel="noopener">' + IC.wa + 'Ask on WhatsApp</a>' +
        '<a href="tel:+' + PHONE + '">' + IC.phone + 'Call +91 98109 20468</a>' +
        (D.item ? '<a href="' + base + 'items/' + esc(D.item) + '.html">' + 'Details and photos</a>' : '') +
        '<div class="shv-g">Open another 3D model</div>' +
        MODELS.map(function (g) {
          var ms = g[1].filter(function (m) { return m[0] !== HERE; });
          return ms.length ? '<div class="shv-gl">' + esc(g[0]) + '</div>' + ms.map(function (m) {
            return '<a href="' + base + 'v/' + m[0] + '.html">' + esc(m[1]) + '</a>';
          }).join('') : '';
        }).join('') +
        '<div class="shv-e"><a href="' + base + '3d-models.html">All 3D models</a>' +
        '<a href="' + base + '">SHIVAS home page</a></div>' +
      '</nav>' +
      '<div class="shv-t">' +
        '<button type="button" data-z="1" aria-label="Zoom in" title="Zoom in">' + IC.plus + '</button>' +
        '<button type="button" data-z="-1" aria-label="Zoom out" title="Zoom out">' + IC.minus + '</button>' +
        '<button type="button" data-fs aria-label="Full screen" title="Full screen">' + IC.full + '</button>' +
      '</div>' +
      '<button type="button" class="shv-b" aria-expanded="false" aria-controls="shvMenu" >Menu</button>';
    document.body.appendChild(w);
    var btn = w.querySelector('.shv-b'), menu = w.querySelector('.shv-m'), tools = w.querySelector('.shv-t');

    function place() {
      var spec = (innerWidth < 760 ? D.p : D.d) || 'bottom:16px;right:16px';
      w.style.cssText = '';
      spec.split(';').forEach(function (kv) { var p = kv.split(':'); if (p.length === 2) w.style.setProperty(p[0].trim(), p[1].trim()); });
      if (/left:\s*50%/.test(spec)) w.style.transform = 'translateX(-50%)';
      // anchored to the top edge: Menu first, tools below it, so the stack grows away from the edge
      w.style.flexDirection = /(^|;)\s*top\s*:/.test(spec) ? 'column-reverse' : 'column';
    }
    function aim() {   // the menu opens beside the buttons, on the side with more room
      var r = w.getBoundingClientRect();
      menu.style.top = menu.style.bottom = menu.style.left = menu.style.right = '';
      if (r.top + r.height / 2 > innerHeight / 2) menu.style.bottom = '0'; else menu.style.top = '0';
      if (r.left + r.width / 2 > innerWidth / 2) menu.style.right = 'calc(100% + 8px)'; else menu.style.left = 'calc(100% + 8px)';
    }
    function open(v) {
      menu.hidden = !v; btn.setAttribute('aria-expanded', String(v));
      if (v) { aim(); var a = menu.querySelector('a'); a && a.focus(); }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(menu.hidden); });
    document.addEventListener('pointerdown', function (e) { if (!menu.hidden && !w.contains(e.target)) open(false); }, true);
    w.addEventListener('keydown', function (e) {
      e.stopPropagation();   // the viewer's keyboard shortcuts must not fire while using the menu
      if (e.key === 'Escape') { open(false); btn.focus(); }
    });
    ['pointerdown', 'wheel', 'touchstart', 'mousedown'].forEach(function (t) { w.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });

    // zoom buttons: one step per tap, repeat while held
    var rep = 0;
    tools.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('button[data-z]'); if (!b) return;
      var d = +b.dataset.z; zoom(d);
      clearInterval(rep); rep = setInterval(function () { zoom(d); }, 130);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { tools.addEventListener(t, function () { clearInterval(rep); }); });
    // full screen (hidden where the browser does not allow it, e.g. iPhone)
    var fsb = tools.querySelector('[data-fs]'), root = document.documentElement;
    if (!root.requestFullscreen) { fsb.style.display = 'none'; }
    else {
      fsb.addEventListener('click', function () {
        if (document.fullscreenElement) document.exitFullscreen();
        else root.requestFullscreen().catch(function () {});
      });
      document.addEventListener('fullscreenchange', function () {
        var on = !!document.fullscreenElement;
        fsb.innerHTML = on ? IC.unfull : IC.full;
        fsb.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
        fsb.title = on ? 'Exit full screen' : 'Full screen';
      });
    }
    addEventListener('resize', place);
    place();

    // one short hint, once the model is up; goes away on the first touch of the model or after 7 s.
    // data-hint="0" leaves it out, for a viewer that shows its own.
    if (D.hint === '0') return;
    var hint = document.createElement('div');
    hint.className = 'shv-hint'; hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'Drag to turn. Scroll, pinch or use + and − to zoom.';
    document.body.appendChild(hint);
    var hided = 0, unhint = function () { if (hided) return; hided = 1; hint.classList.remove('on'); setTimeout(function () { hint.remove(); }, 600); };
    setTimeout(function () {
      if (hided) return; hint.classList.add('on');
      setTimeout(unhint, 7000);
    }, 1500);
    ['pointerdown', 'wheel', 'touchstart'].forEach(function (t) { document.addEventListener(t, function (e) { if (!w.contains(e.target)) unhint(); }, { passive: true, capture: true }); });
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);

  // loading screen (#shv-load, inline at the top of <body> so it shows at once): hide it when a 3D canvas is on screen
  var load = document.getElementById('shv-load');
  if (load) {
    var t0 = Date.now();
    var hide = function () { load.style.transition = 'opacity .3s'; load.style.opacity = '0'; setTimeout(function () { load.remove(); }, 320); };
    (function wait() {
      var c = [].some.call(document.querySelectorAll('canvas'), function (x) { var r = x.getBoundingClientRect(); return r.width > 200 && r.height > 120; });
      if (c) requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(hide, 250); }); });
      else if (Date.now() - t0 > 20000) hide();
      else setTimeout(wait, 150);
    })();
  }

  // visitor log: does nothing until assets/config.js is filled in. No consent bar on the viewers (SHIVAS_NOBAR).
  if (!window.SHIVAS_TRACK) {
    window.SHIVAS_NOBAR = true;
    var cf = document.createElement('script'); cf.src = base + 'assets/config.js';
    cf.onload = cf.onerror = function () { var t = document.createElement('script'); t.src = base + 'assets/track.js'; t.async = true; document.head.appendChild(t); };
    document.head.appendChild(cf);
  }
})();
