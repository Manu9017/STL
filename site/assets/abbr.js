/* SHIVAS full forms next to short forms (owner, 13 Dec 2026: "wherever the short form is written have the full form
   written there around it ... not separate"). One list for two jobs:
   1. tools/build_abbr.py writes "ETP (effluent treatment plant)" at the first use of each short form in the page files
      (on the division pages, in each section);
   2. this script does the same, in the browser, for the text the three division pages draw from scripts (product
      cards, animation notes), section by section, with the same rules. Nothing is underlined and nothing pops up.
   "f" full form, "r" a pattern used instead of the key, "x" the words put in brackets (default: the full form),
   "s":0 never bracketed (standards and units). Only general meanings: no SHIVAS figures. */
window.SHIVAS_ABBR = /*ABBR:start*/{
 "HDG": {"f": "hot-dip galvanizing"},
 "EG": {"f": "electro-galvanizing"},
 "AFE": {"f": "acid fume extraction"},
 "ZFE": {"f": "zinc fume extraction"},
 "ARP": {"f": "acid regeneration plant"},
 "SLM": {"f": "straight line machine"},
 "OTO": {"f": "over-the-top"},
 "EOT": {"f": "electric overhead travelling"},
 "MIG": {"f": "metal inert gas"},
 "GI": {"f": "galvanized iron"},
 "SWL": {"f": "safe working load"},
 "PC strand": {"r": "PC(?= strand)", "f": "prestressed concrete"},
 "HV": {"f": "high-velocity"},
 "ETP": {"f": "effluent treatment plant"},
 "ZLD": {"f": "zero liquid discharge"},
 "RO": {"f": "reverse osmosis"},
 "MEE": {"f": "multiple-effect evaporator"},
 "MVR": {"f": "mechanical vapour recompression"},
 "ATFD": {"f": "agitated thin film dryer"},
 "PSF": {"f": "pressure sand filter"},
 "ACF": {"f": "activated carbon filter"},
 "TDS": {"f": "total dissolved solids"},
 "HCl": {"f": "hydrochloric acid"},
 "NaOH": {"f": "sodium hydroxide, caustic soda"},
 "ID fan": {"r": "ID(?= fans?\\b)", "f": "induced-draft fan", "x": "induced-draft"},
 "PP": {"f": "polypropylene"},
 "PP-H": {"f": "polypropylene homopolymer"},
 "FRP": {"f": "fibre-reinforced plastic"},
 "PVDF": {"f": "polyvinylidene fluoride"},
 "PTFE": {"f": "polytetrafluoroethylene"},
 "HDPE": {"f": "high-density polyethylene"},
 "MS": {"f": "mild steel"},
 "SS": {"f": "stainless steel"},
 "SHG": {"f": "special high grade"},
 "PLC": {"f": "programmable logic controller"},
 "HMI": {"f": "human-machine interface"},
 "SCADA": {"f": "supervisory control and data acquisition"},
 "PID": {"f": "proportional-integral-derivative"},
 "VFD": {"f": "variable-frequency drive"},
 "IGBT": {"f": "insulated-gate bipolar transistor"},
 "SCR": {"f": "silicon-controlled rectifier"},
 "AC": {"r": "AC(?=[ -](?:inverter|drive))", "f": "alternating current"},
 "DC": {"f": "direct current"},
 "UV": {"f": "ultraviolet"},
 "TEFC": {"f": "totally enclosed fan-cooled"},
 "HP": {"f": "horsepower"},
 "NG": {"f": "natural gas"},
 "LPG": {"f": "liquefied petroleum gas"},
 "LDO": {"f": "light diesel oil"},
 "FO": {"f": "furnace oil"},
 "ISO": {"f": "International Organization for Standardization", "s": 0},
 "IS": {"r": "IS(?= \\d)", "f": "Indian Standard", "s": 0},
 "ASTM": {"f": "American Society for Testing and Materials", "s": 0},
 "EN": {"r": "EN(?= \\d)", "f": "European Standard", "s": 0},
 "AWS": {"f": "American Welding Society", "s": 0},
 "OD": {"r": "OD(?= \\d)", "f": "outside diameter", "s": 0},
 "ID": {"r": "ID(?= \\d)", "f": "inside diameter", "s": 0},
 "pH": {"f": "scale of acidity", "s": 0}
}/*ABBR:end*/;
(function () {
  'use strict';
  var app = document.getElementById('app');
  if (!app || !document.body || document.body.getAttribute('data-pt') !== 'app') return;
  var D = window.SHIVAS_ABBR, keys = Object.keys(D).filter(function (k) { return D[k].s !== 0; })
    .sort(function (a, b) { return b.length - a.length; });
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var RX = new RegExp('(^|[^A-Za-z0-9_-])(?:' + keys.map(function (k) { return '(' + (D[k].r || esc(k)) + ')'; }).join('|') +
    ')(s?)(?![A-Za-z0-9_])', 'g');
  var SKIP = 'script,style,svg,canvas,textarea,input,select,option,button,code,pre,a,h1,h2,h3,h4,h5,h6,b,strong,label,' +
    'nav,header,footer,th,dt,small,summary,.k,.eyebrow,.crumbs,.no-ab,.tags,.chips,.xp-hud,.lbl,#labels,.hbn,.dsw,.v40-sb';
  var BLOCK = 'p,li,dd,td,figcaption';
  function words(k) { return (D[k].x || D[k].f); }
  function scopeOf(el) {
    var s = el && el.closest ? el.closest('section') : null, up;
    while (s && (up = s.parentElement && s.parentElement.closest('section')) && app.contains(up)) s = up;
    return s && app.contains(s) ? s : null;
  }
  function expand(scope) {
    var low = scope.textContent.toLowerCase(), done = {};
    keys.forEach(function (k) { if (low.indexOf(' (' + words(k).toLowerCase() + ')') >= 0) done[k] = 1; });
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentElement;
      return p && !p.closest(SKIP) && p.closest(BLOCK) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (node) {
      var t = node.nodeValue, out = '', last = 0, m, blk = null;
      RX.lastIndex = 0;
      while ((m = RX.exec(t))) {
        var i = 0; while (i < keys.length && m[i + 2] === undefined) i++;
        var key = keys[i]; if (i >= keys.length || done[key]) continue;
        var full = D[key].f.toLowerCase();
        blk = blk || (node.parentElement.closest(BLOCK) || node.parentElement).textContent.toLowerCase();
        if (blk.indexOf(full) >= 0 || (D[key].x && blk.indexOf(D[key].x.toLowerCase()) >= 0)) { done[key] = 1; continue; }
        var end = m.index + m[1].length + m[i + 2].length + (m[keys.length + 2] || '').length, nx = t.charAt(end);
        if (t.substr(end, 2) === ' (' || nx === '(') { done[key] = 1; continue; }
        if (nx && ' ,.;:!?)\n\t\u00a0'.indexOf(nx) < 0) continue;            // a code such as SLM-600
        var before = t.slice(0, m.index + m[1].length);
        if ((before.match(/\(/g) || []).length > (before.match(/\)/g) || []).length) continue;   // no brackets in brackets
        var nw = /^\s*([A-Za-z-]+)/.exec(t.slice(end)), fw = full.split(' ');
        if (nw && nw[1].toLowerCase() === fw[fw.length - 1]) continue;   // "DC current"
        done[key] = 1;
        out += t.slice(last, end) + ' (' + words(key) + ')'; last = end;
      }
      if (last) node.nodeValue = out + t.slice(last);
    });
  }
  function all() { app.querySelectorAll('section').forEach(function (s) { if (scopeOf(s) === s) expand(s); }); }
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };
  idle(all);
  var dirty = new Set(), timer = 0;
  new MutationObserver(function (recs) {
    recs.forEach(function (r) {
      var el = r.target.nodeType === 1 ? r.target : r.target.parentElement;
      if (!el || el.closest('.xp-hud,canvas,svg,.lbl,#labels')) return;
      var s = scopeOf(el); if (s) dirty.add(s);
    });
    if (dirty.size && !timer) timer = setTimeout(function () { timer = 0; var d = Array.from(dirty); dirty.clear(); d.forEach(expand); }, 300);
  }).observe(app, { childList: true, subtree: true });
})();
