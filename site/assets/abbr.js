/* SHIVAS short forms (owner, 13 Dec 2026: "make the short form like ARP ... full form ... it is difficult to understand
   them for new people"). One list, used three ways:
   1. here, in the browser: every short form in the text gets a dotted underline; pointing at it shows the full form,
      tapping it opens a small box with the full form, one line on what it is, and a link to the glossary page;
   2. tools/build_abbr.py writes the full form in brackets after the first use of each short form in the text of
      every page, so the page reads well without tapping (run it after changing this list or adding pages);
   3. tools/build_abbr.py also writes glossary.html (Short forms) from this list.
   Keys are matched case-sensitively as whole words. "r" is a regular expression used instead of the key, "x" the
   words put in brackets on the page (default: the full form), "s":0 means no brackets on the page (box only),
   "l" a page on this site about it. Only general meanings here: no SHIVAS figures. Keep it in step with
   the facts rules in CLAUDE.md. */
window.SHIVAS_ABBR = /*ABBR:start*/{
 "HDG": {"g": "Plants and processes", "f": "hot-dip galvanizing", "m": "Coating steel with zinc by dipping it in molten zinc.", "l": "galvanizing.html"},
 "EG": {"g": "Plants and processes", "f": "electro-galvanizing", "m": "Plating a thin coat of zinc onto steel with electric current in a bath.", "l": "items/egline.html"},
 "AFE": {"g": "Plants and processes", "f": "acid fume extraction", "m": "Hoods, ducting, scrubber and fan that take acid fume away from the pickling tanks.", "l": "items/afe.html"},
 "ZFE": {"g": "Plants and processes", "f": "zinc fume extraction", "m": "Hood, ducting and filter that take the fume off the zinc bath.", "l": "items/zfe.html"},
 "ARP": {"g": "Plants and processes", "f": "acid regeneration plant", "m": "Turns spent pickling acid back into fresh acid, with iron oxide as a by-product.", "l": "items/r-acid.html"},
 "SLM": {"g": "Plants and processes", "f": "straight line machine", "m": "A wire drawing machine that pulls the wire through its dies in a straight line, without twisting it.", "l": "items/slm.html"},
 "OTO": {"g": "Plants and processes", "f": "over-the-top", "m": "A wire drawing machine in which the wire passes over the top of each block to the next, keeping a few turns on each block as a buffer.", "l": "items/oto.html"},
 "EOT": {"g": "Plants and processes", "f": "electric overhead travelling", "m": "An EOT crane runs on rails along the building and lifts with an electric hoist.", "l": "items/eot.html"},
 "MIG": {"g": "Plants and processes", "f": "metal inert gas", "m": "Welding with a wire fed through a gun under a shielding gas; MIG wire is that welding wire.", "l": "items/mig.html"},
 "GI": {"g": "Plants and processes", "f": "galvanized iron", "m": "The usual Indian name for zinc-coated steel wire and sheet."},
 "SWL": {"g": "Plants and processes", "f": "safe working load", "m": "The most a crane, hoist or lifting frame may lift in normal use."},
 "PC strand": {"g": "Plants and processes", "r": "PC(?= strand)", "f": "prestressed concrete", "m": "PC strand is steel strand used to pre-tension concrete beams and sleepers."},
 "HV": {"g": "Fuels and firing", "f": "high-velocity", "m": "High-velocity burners fire hot gas at high speed, so the heat spreads evenly around the kettle.", "l": "items/burner.html"},

 "ETP": {"g": "Effluent and water", "f": "effluent treatment plant", "m": "Treats the waste water from pickling and rinsing so it can be reused or let out.", "l": "items/r-etp.html"},
 "ZLD": {"g": "Effluent and water", "f": "zero liquid discharge", "m": "No waste water leaves the factory: it is all treated, reused, or evaporated down to solid salt.", "l": "items/r-zld.html"},
 "RO": {"g": "Effluent and water", "f": "reverse osmosis", "m": "Pushes water through a fine membrane under pressure, leaving the dissolved salts behind.", "l": "items/r-zld.html"},
 "MEE": {"g": "Effluent and water", "f": "multiple-effect evaporator", "m": "Boils water off in several stages, each heated by the vapour of the stage before.", "l": "items/r-zld.html"},
 "MVR": {"g": "Effluent and water", "f": "mechanical vapour recompression", "m": "An evaporator that compresses its own vapour with a fan, so the vapour can heat the liquid again.", "l": "items/r-zld.html"},
 "ATFD": {"g": "Effluent and water", "f": "agitated thin film dryer", "m": "A heated drum with turning blades that dries the last concentrate into a powder.", "l": "items/r-zld.html"},
 "PSF": {"g": "Effluent and water", "f": "pressure sand filter", "m": "A closed vessel of graded sand that strains fine solids out of water."},
 "ACF": {"g": "Effluent and water", "f": "activated carbon filter", "m": "A vessel of activated carbon that takes colour, odour and dissolved organics out of water."},
 "TDS": {"g": "Effluent and water", "f": "total dissolved solids", "m": "How much salt and other matter is dissolved in water, usually given in mg per litre."},
 "HCl": {"g": "Effluent and water", "f": "hydrochloric acid", "m": "The acid most used to pickle (de-rust) steel before galvanizing and drawing."},
 "NaOH": {"g": "Effluent and water", "f": "sodium hydroxide, caustic soda", "m": "A strong alkali used to clean steel and to neutralise acid."},
 "ID fan": {"g": "Effluent and water", "r": "ID(?= fans?\\b)", "f": "induced-draft fan", "x": "induced-draft", "m": "A fan at the end of a system that pulls the gas through it, so the system stays under suction."},

 "PP": {"g": "Materials", "f": "polypropylene", "m": "A tough plastic that acids do not attack; used for tanks, hoods and ducts.", "l": "items/r-tanks.html"},
 "PP-H": {"g": "Materials", "f": "polypropylene homopolymer", "m": "The stiffer grade of polypropylene, used for large process tanks.", "l": "items/r-tanks.html"},
 "FRP": {"g": "Materials", "f": "fibre-reinforced plastic", "m": "Glass fibre bonded in resin (fibreglass): strong, light and it does not rust.", "l": "pultrusion.html"},
 "PVDF": {"g": "Materials", "f": "polyvinylidene fluoride", "m": "A plastic for hotter or stronger chemicals than polypropylene can take."},
 "PTFE": {"g": "Materials", "f": "polytetrafluoroethylene", "m": "A plastic that almost no chemical attacks; used for heater coils, linings and seals."},
 "HDPE": {"g": "Materials", "f": "high-density polyethylene", "m": "A tough plastic used for pipes, tanks and drums."},
 "MS": {"g": "Materials", "f": "mild steel", "m": "Ordinary low-carbon steel."},
 "SS": {"g": "Materials", "f": "stainless steel", "m": "Steel alloyed with chromium so that it does not rust easily."},
 "SHG": {"g": "Materials", "f": "special high grade", "m": "SHG zinc is the purest standard grade of zinc metal."},

 "PLC": {"g": "Controls and electrical", "f": "programmable logic controller", "m": "The industrial computer that runs a machine or a line.", "l": "items/auto.html"},
 "HMI": {"g": "Controls and electrical", "f": "human-machine interface", "m": "The screen, usually a touch panel, from which the operator runs the line.", "l": "items/auto.html"},
 "SCADA": {"g": "Controls and electrical", "f": "supervisory control and data acquisition", "m": "Software on a computer that shows the whole plant live and keeps a record of it.", "l": "items/auto.html"},
 "PID": {"g": "Controls and electrical", "f": "proportional-integral-derivative", "m": "The usual way a controller holds a temperature, pressure or flow steady at its set point."},
 "VFD": {"g": "Controls and electrical", "f": "variable-frequency drive", "m": "Sets a motor's speed by changing the frequency of its electric supply."},
 "IGBT": {"g": "Controls and electrical", "f": "insulated-gate bipolar transistor", "m": "A fast electronic power switch; IGBT rectifiers give a smooth, closely held DC output.", "l": "calculators/eg-rectifier.html"},
 "SCR": {"g": "Controls and electrical", "f": "silicon-controlled rectifier", "m": "Another name for a thyristor, an electronic power switch used in rectifiers and heater controls."},
 "AC": {"g": "Controls and electrical", "r": "AC(?=[ -](?:inverter|drive))", "f": "alternating current", "m": "Electric current that reverses direction many times a second, like the mains supply."},
 "DC": {"g": "Controls and electrical", "f": "direct current", "m": "Electric current that flows one way only, as used for plating."},
 "UV": {"g": "Controls and electrical", "f": "ultraviolet", "m": "A UV flame sensor sees the ultraviolet light of the flame and proves the burner is alight."},
 "TEFC": {"g": "Controls and electrical", "f": "totally enclosed fan-cooled", "m": "A sealed electric motor cooled by a fan on its own shaft."},
 "HP": {"g": "Controls and electrical", "f": "horsepower", "m": "A unit of motor power; 1 HP is about 0.75 kW."},

 "NG": {"g": "Fuels and firing", "f": "natural gas", "m": "Gas fuel supplied by pipeline."},
 "LPG": {"g": "Fuels and firing", "f": "liquefied petroleum gas", "m": "Gas fuel stored as a liquid under pressure in cylinders or tanks."},
 "LDO": {"g": "Fuels and firing", "f": "light diesel oil", "m": "A light liquid fuel for burners."},
 "FO": {"g": "Fuels and firing", "f": "furnace oil", "m": "A heavy liquid fuel that is heated before it is burnt."},

 "ISO": {"g": "Standards and sizes", "f": "International Organization for Standardization", "m": "Sets world standards, for example ISO 1461 for galvanized coatings.", "s": 0},
 "IS": {"g": "Standards and sizes", "r": "IS(?= \\d)", "f": "Indian Standard", "m": "A standard of the Bureau of Indian Standards, for example IS 4759.", "s": 0},
 "ASTM": {"g": "Standards and sizes", "f": "American Society for Testing and Materials", "m": "The American standards body, now ASTM International, for example ASTM A123.", "s": 0},
 "EN": {"g": "Standards and sizes", "r": "EN(?= \\d)", "f": "European Standard", "m": "A standard adopted across Europe, for example EN 13706 for pultruded profiles.", "s": 0},
 "AWS": {"g": "Standards and sizes", "f": "American Welding Society", "m": "Writes the welding wire standards, for example AWS A5.18.", "s": 0},
 "OD": {"g": "Standards and sizes", "r": "OD(?= \\d)", "f": "outside diameter", "m": "The size across the outside of a coil, pipe or wheel.", "s": 0},
 "ID": {"g": "Standards and sizes", "r": "ID(?= \\d)", "f": "inside diameter", "m": "The size across the hole of a coil, pipe or wheel.", "s": 0},
 "pH": {"g": "Standards and sizes", "f": "scale of acidity", "m": "How acidic or alkaline a liquid is: 7 is neutral, lower is acidic, higher is alkaline.", "s": 0}
}/*ABBR:end*/;

(function () {
  'use strict';
  var D = window.SHIVAS_ABBR, doc = document;
  if (!D || window.SHIVAS_ABBR_ON) return;
  window.SHIVAS_ABBR_ON = true;
  var ME = (doc.currentScript && doc.currentScript.src) || '';
  var BASE = ME.replace(/assets\/abbr\.js(\?.*)?$/, '');
  var keys = Object.keys(D).sort(function (a, b) { return b.length - a.length; });
  var src = keys.map(function (k) { return D[k].r || k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
  var RX = new RegExp('(^|[^A-Za-z0-9_-])(?:' + src.map(function (x) { return '(' + x + ')'; }).join('|') + ')(s?)(?![A-Za-z0-9_])', 'g');
  var PL = keys.length + 2;   // index of the plural group
  var SKIP = 'script,style,svg,canvas,textarea,input,select,option,button,code,pre,abbr,title,noscript,[contenteditable],.xp-hud,.lbl,#labels,.hbn,.dsw,.v40-sb,.ab-box,.no-ab,a,h1,h2,h3,label,nav,header,.crumbs,.k,.eyebrow,.tags,.chips,.snav,.nav';

  var css = doc.createElement('style');
  css.textContent = 'abbr.ab{text-decoration:underline dotted;text-decoration-thickness:1px;text-underline-offset:3px;cursor:help}' +
    '.ab-box{position:absolute;z-index:9000;max-width:min(320px,calc(100vw - 24px));padding:10px 12px;border-radius:4px;background:#13202c;color:#e7edf3;font:14px/1.45 "Noto Sans",Arial,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25)}' +
    '.ab-box b{color:#fff}.ab-box span{display:block;margin-top:3px;color:#c9d6e3}.ab-box a{display:inline-block;margin-top:6px;color:#ffc35a!important;font-weight:600}' +
    '[data-theme="dark"] .ab-box{background:#e7edf3;color:#13202c}[data-theme="dark"] .ab-box b{color:#000}[data-theme="dark"] .ab-box span{color:#33475b}[data-theme="dark"] .ab-box a{color:#1f4e79!important}';
  doc.head.appendChild(css);

  function wrapText(node) {
    var t = node.nodeValue;
    if (!t || t.length < 2 || !/[A-Z]{2}|HCl|NaOH|pH/.test(t)) return;
    RX.lastIndex = 0;
    var m, last = 0, frag = null;
    while ((m = RX.exec(t))) {
      var i = 0; while (i < keys.length && m[i + 2] === undefined) i++;
      if (i === keys.length) continue;
      var k = keys[i], w = m[i + 2] + m[PL], s = m.index + m[1].length;
      frag = frag || doc.createDocumentFragment();
      if (s > last) frag.appendChild(doc.createTextNode(t.slice(last, s)));
      var a = doc.createElement('abbr'); a.className = 'ab'; a.title = D[k].f; a.setAttribute('data-k', k);
      a.textContent = w;
      frag.appendChild(a);
      last = s + w.length;
      RX.lastIndex = last;
    }
    if (!frag) return;
    if (last < t.length) frag.appendChild(doc.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(frag, node);
  }
  function scan(root) {
    if (!root || (root.nodeType === 1 && root.closest && root.closest(SKIP))) return;
    if (root.nodeType === 3) { if (root.parentElement && !root.parentElement.closest(SKIP)) wrapText(root); return; }
    var w = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { var p = n.parentElement; return p && !p.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }
    });
    var list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(wrapText);
  }

  // the box shown on a tap or click
  var box = null;
  function close() { if (box) { box.remove(); box = null; } }
  function open(a) {
    var e = D[a.getAttribute('data-k')]; if (!e) return;
    close();
    box = doc.createElement('div'); box.className = 'ab-box'; box.setAttribute('role', 'tooltip');
    var h = '<b></b> <i style="font-style:normal"></i><span></span>';
    if (BASE) h += '<a></a>';
    box.innerHTML = h;
    box.querySelector('b').textContent = a.getAttribute('data-k');
    box.querySelector('i').textContent = e.f;
    box.querySelector('span').textContent = e.m;
    var l = box.querySelector('a'); if (l) { l.href = BASE + 'glossary.html#' + a.getAttribute('data-k').replace(/[^A-Za-z0-9]+/g, '-'); l.textContent = 'All short forms'; }
    doc.body.appendChild(box);
    var r = a.getBoundingClientRect(), bw = box.offsetWidth;
    var x = Math.max(12, Math.min(r.left + scrollX, scrollX + innerWidth - bw - 12));
    box.style.left = x + 'px'; box.style.top = (r.bottom + scrollY + 6) + 'px';
  }
  doc.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('abbr.ab');
    if (a && !a.closest('a,button,label')) { ev.preventDefault(); if (box && box._a === a) { close(); return; } open(a); if (box) box._a = a; return; }
    if (box && !box.contains(ev.target)) close();
  });
  doc.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
  addEventListener('resize', close);

  // first pass when the page is idle, then whatever the page adds later (explorer steps, calculators)
  var pend = [], timer = 0;
  function flush() { timer = 0; var p = pend; pend = []; p.forEach(function (n) { if (n.isConnected) scan(n); }); }
  function start() {
    scan(doc.getElementById('main') || doc.getElementById('app') || doc.body);
    if (!window.MutationObserver) return;
    new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var t = recs[i].target; if (t.nodeType !== 1 || t.closest(SKIP)) continue;
        var ad = recs[i].addedNodes;
        for (var j = 0; j < ad.length; j++) if (ad[j].nodeType === 1 || ad[j].nodeType === 3) pend.push(ad[j]);
      }
      if (pend.length && !timer) timer = setTimeout(flush, 400);
    }).observe(doc.body, { childList: true, subtree: true });
  }
  var go = function () { (window.requestIdleCallback || setTimeout)(start, { timeout: 1500 }); };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', go); else go();
})();
