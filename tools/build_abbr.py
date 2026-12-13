#!/usr/bin/env python3
"""Short forms on the SHIVAS site (owner, 13 Dec 2026). Reads the list in site/assets/abbr.js and
1. writes the full form in brackets after the first use of each short form in the running text of every page
   ("ETP (effluent treatment plant)"), unless that same paragraph already gives the full form;
2. writes site/glossary.html (Short forms), built from privacy.html's header and footer;
3. puts a "Short forms" link after "Privacy" in every footer.
Running text means p, li, dd, td and figcaption, outside links, buttons, headings, bold labels, nav, header and
footer, and never inside script, style or svg. Everything else in the file is left byte for byte.
    python3 tools/build_abbr.py           # apply
    python3 tools/build_abbr.py --check   # list the pages it would change (check_site.py runs this)
Run it after changing the list, adding a page, or rerunning build_calc_pages.py / build_related.py."""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
SKIP_FILES = {"404.html", "glossary.html", "items/r-frp.html", "items/r-tunnelpick.html"}
SKIP_DIRS = ("calculators/", "v/", "setup/", "photos/")
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
RAW = {"script", "style", "svg", "textarea", "title", "noscript"}
BLOCK = {"p", "li", "dd", "td", "figcaption"}
NO = {"a", "b", "strong", "h1", "h2", "h3", "h4", "h5", "h6", "button", "label", "nav", "header", "footer", "th", "dt",
      "abbr", "code", "pre", "select", "option", "small", "head", "summary"}
NO_CLASS = re.compile(r'\bclass="[^"]*\b(k|eyebrow|crumbs|no-ab|tags|chips)\b')


def load():
    s = open(os.path.join(SITE, "assets/abbr.js"), encoding="utf-8").read()
    return json.loads(re.search(r"/\*ABBR:start\*/(.*?)/\*ABBR:end\*/", s, re.S).group(1))


D = load()
KEYS = sorted(D, key=len, reverse=True)
SRC = [D[k].get("r") or re.escape(k) for k in KEYS]
RX = re.compile(r"(^|[^A-Za-z0-9_-])(?:" + "|".join("(" + x + ")" for x in SRC) + r")(s?)(?![A-Za-z0-9_])")


def tokens(s):
    """Split HTML into ('tag', text) and ('text', text), keeping script/style/svg bodies as one raw token."""
    out, i, n = [], 0, len(s)
    while i < n:
        j = s.find("<", i)
        if j < 0:
            out.append(["text", s[i:]]); break
        if j > i:
            out.append(["text", s[i:j]])
        if s.startswith("<!--", j):
            k = s.find("-->", j); k = n if k < 0 else k + 3
            out.append(["raw", s[j:k]]); i = k; continue
        k = s.find(">", j)
        if k < 0:
            out.append(["text", s[j:]]); break
        tag = s[j:k + 1]
        m = re.match(r"<\s*([a-zA-Z][a-zA-Z0-9-]*)", tag)
        if m and m.group(1).lower() in RAW and not tag.endswith("/>"):
            name = m.group(1).lower()
            e = re.compile(r"</\s*" + name + r"\s*>", re.I).search(s, k + 1)
            e_end = n if not e else e.end()
            out.append(["raw", s[j:e_end]]); i = e_end; continue
        out.append(["tag", tag]); i = k + 1
    return out


def first_use(s):
    toks = tokens(s)
    stack = []          # [name, tag, block_id or None, blocked]
    blocks = {}         # block id -> list of text token indexes
    info = []           # per text token: (block_id) if eligible
    in_body = False
    for idx, (kind, t) in enumerate(toks):
        if kind == "tag":
            m = re.match(r"<\s*(/?)\s*([a-zA-Z][a-zA-Z0-9-]*)", t)
            if not m:
                continue
            close, name = m.group(1) == "/", m.group(2).lower()
            if name in ("main",) or (name == "div" and 'id="app"' in t):
                in_body = in_body or not close
            if close:
                for p in range(len(stack) - 1, -1, -1):
                    if stack[p][0] == name:
                        del stack[p:]; break
                continue
            if name in VOID or t.endswith("/>"):
                continue
            if name in ("li", "dd", "dt", "td", "th", "p", "tr", "option"):   # implied end tags
                for p in range(len(stack) - 1, -1, -1):
                    if stack[p][0] in ("ul", "ol", "dl", "table", "tbody", "thead", "select", "div", "section", "main", "article"):
                        break
                    if stack[p][0] == name or (name in ("dd", "dt") and stack[p][0] in ("dd", "dt")):
                        del stack[p:]; break
            blocked = name in NO or bool(NO_CLASS.search(t)) or any(x[3] for x in stack)
            bid = idx if name in BLOCK else (stack[-1][2] if stack else None)
            stack.append([name, t, bid, blocked])
        elif kind == "text":
            if not in_body or not stack or stack[-1][3] or stack[-1][2] is None:
                continue
            bid = stack[-1][2]
            blocks.setdefault(bid, []).append(idx)
    done, changed = set(), False
    # a key already explained on the page (the regex keys no longer match once expanded, e.g. "AC (alternating current) drive")
    low = html.unescape(s).lower()
    for k in KEYS:
        if " (" + (D[k].get("x") or D[k]["f"]).lower() + ")" in low:
            done.add(k)
    # go through the eligible text in page order
    order = sorted((i, b) for b, lst in blocks.items() for i in lst)
    btext = {b: html.unescape("".join(toks[i][1] for i in lst)).lower() for b, lst in blocks.items()}
    for idx, bid in order:
        t = toks[idx][1]
        out, last = [], 0
        for m in RX.finditer(t):
            i = next(k for k in range(len(KEYS)) if m.group(k + 2) is not None)
            key = KEYS[i]
            if key in done:
                continue
            e = D[key]
            full = e["f"].lower()
            if e.get("s", 1) == 0 or full in btext[bid] or (e.get("x") and e["x"].lower() in btext[bid]):
                done.add(key)
                continue
            end = m.start() + len(m.group(1)) + len(m.group(i + 2)) + len(m.group(len(KEYS) + 2))
            nxt = t[end:end + 1]
            if t[end:end + 2] == " (" or nxt == "(":
                done.add(key)                  # already followed by brackets
                continue
            if nxt and nxt not in " ,.;:!?)\n\t\u00a0":
                continue                       # part of a code such as SLM-600: try the next use
            before = t[:m.start() + len(m.group(1))]
            if before.count("(") > before.count(")"):
                continue                       # already inside brackets: no brackets in brackets
            nw = re.match(r"\s*([A-Za-z-]+)", t[end:])
            if nw and nw.group(1).lower() == full.split()[-1]:
                continue                       # "DC current" would read "DC (direct current) current"
            done.add(key)
            out.append(t[last:end]); out.append(" (" + html.escape(e.get("x") or e["f"], quote=False) + ")"); last = end
        if out:
            out.append(t[last:]); toks[idx][1] = "".join(out); changed = True
    return "".join(x[1] for x in toks), changed


def footer_link(s, rel):
    up = "../" * rel.count("/")
    if "glossary.html\">Short forms</a>" in s:
        return s
    return re.sub(r'(<a href="([./]*)privacy\.html">Privacy</a>)', lambda m: m.group(1) + '<a href="' + m.group(2) + 'glossary.html">Short forms</a>', s, count=1)


def glossary():
    s = open(os.path.join(SITE, "privacy.html"), encoding="utf-8").read()
    title = "Short forms: ETP, ZLD, ARP, FRP and more | SHIVAS"
    desc = "What the short forms on the SHIVAS website stand for, from ETP, ZLD and ARP to FRP, PP-H, PLC and SCADA, each with one line on what it is."
    s = s.replace("<title>Privacy | SHIVAS</title>", "<title>" + html.escape(title) + "</title>")
    s = s.replace('content="What the SHIVAS website records about visits and enquiries, why, for how long, and how to change your choice."', 'content="' + html.escape(desc) + '"')
    s = s.replace("https://www.shivastechnology.com/privacy.html", "https://www.shivastechnology.com/glossary.html")
    s = s.replace('<meta property="og:title" content="Privacy | SHIVAS">', '<meta property="og:title" content="' + html.escape(title) + '">')
    groups = []
    for k in D:
        g = D[k]["g"]
        if g not in groups:
            groups.append(g)
    body = []
    for g in groups:
        body.append('<h2>' + html.escape(g) + '</h2>\n<dl class="sfl">')
        for k in sorted((k for k in D if D[k]["g"] == g), key=lambda x: x.lower()):
            e = D[k]
            more = ' <a href="' + e["l"] + '">More</a>' if e.get("l") else ""
            body.append('<dt id="' + re.sub(r"[^A-Za-z0-9]+", "-", k) + '">' + html.escape(k) + '</dt><dd><b>' + html.escape(e["f"][:1].upper() + e["f"][1:]) + '.</b> ' + html.escape(e["m"]) + more + '</dd>')
        body.append('</dl>')
    main = ('<main id="main" class="wrap"><nav class="crumbs" aria-label="You are here"><a href="./">SHIVAS</a><span>›</span><b>Short forms</b></nav>\n'
            '<section class="hero hero-s"><div class="hero-t"><span class="k">SHIVAS Reinplast Company of India · SHIVAS Technology Limited · SHIVAS Products India</span><h1>Short forms</h1>\n'
            '<p class="d">What the short forms on this website stand for, with one line on each. On any page, tap or point at an underlined short form to see it.</p></div></section>\n'
            '<section class="sec post-b gloss no-ab">\n' + "\n".join(body) + '\n</section>\n')
    a = s.index('<main id="main"'); b = s.index('<!--rel:start-->') if '<!--rel:start-->' in s else s.index('<footer')
    s = s[:a] + main + s[b:]
    gp = os.path.join(SITE, "glossary.html")      # keep the articles block that build_related.py wrote for this page
    old = open(gp, encoding="utf-8").read() if os.path.exists(gp) else ""
    r_old = re.search(r"<!--rel:start-->.*?<!--rel:end-->", old, re.S)
    if r_old:
        s = re.sub(r"<!--rel:start-->.*?<!--rel:end-->", lambda m: r_old.group(0), s, count=1, flags=re.S)
    s = footer_link(s, "glossary.html")
    # no consent script from the privacy page
    s = re.sub(r"<script>\s*\(function\(\)\{\s*function show\(\).*?</script>\n?", "", s, flags=re.S)
    ld = {"@context": "https://schema.org", "@type": "DefinedTermSet", "name": "Short forms used by SHIVAS", "url": "https://www.shivastechnology.com/glossary.html",
          "hasDefinedTerm": [{"@type": "DefinedTerm", "termCode": k, "name": D[k]["f"], "description": D[k]["m"]} for k in D]}
    s = s.replace("</head>", '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + "</script>\n</head>", 1)
    style = ('<style id="gloss">.gloss h2{margin-top:28px}.gloss h2:first-child{margin-top:0}'
             '.sfl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:10px 18px;margin:12px 0 0}'
             '.sfl dt{font-weight:700;font-size:15px;font-family:Archivo,"Noto Sans",sans-serif;scroll-margin-top:90px}.sfl dd{margin:0;font-size:15px;line-height:1.55}'
             '.sfl dt:target{color:#0e7c86}@media (max-width:520px){.sfl{grid-template-columns:1fr;gap:2px}.sfl dd{margin-bottom:10px}}</style>')
    s = s.replace("</head>", style + "\n</head>", 1)
    return s


def pages():
    for d, _, fs in os.walk(SITE):
        for f in fs:
            if not f.endswith(".html"):
                continue
            rel = os.path.relpath(os.path.join(d, f), SITE).replace(os.sep, "/")
            if rel in SKIP_FILES or rel.startswith(SKIP_DIRS):
                continue
            yield rel


def main():
    check = "--check" in sys.argv
    stale = []
    for rel in sorted(pages()):
        p = os.path.join(SITE, rel)
        s = open(p, encoding="utf-8").read()
        n, _ = first_use(s)
        n = footer_link(n, rel)
        if n != s:
            stale.append(rel)
            if not check:
                open(p, "w", encoding="utf-8").write(n)
    g = glossary()
    gp = os.path.join(SITE, "glossary.html")
    if not os.path.exists(gp) or open(gp, encoding="utf-8").read() != g:
        stale.append("glossary.html")
        if not check:
            open(gp, "w", encoding="utf-8").write(g)
    if check:
        print("\n".join(stale))
        sys.exit(1 if stale else 0)
    print(f"{len(stale)} files written")


if __name__ == "__main__":
    main()
