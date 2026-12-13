#!/usr/bin/env python3
"""Full forms next to short forms on the SHIVAS site (owner, 13 Dec 2026: "wherever the short form is written have
the full form written there ... not separate", after a glossary page and a popup were tried and dropped).
Reads the list in site/assets/abbr.js and writes the full form in brackets after the first use of each short form
in the running text of every page ("ETP (effluent treatment plant)"), unless that paragraph already spells it out.
On the three division pages each top-level section counts on its own, because visitors jump straight to a section;
the text those pages draw from scripts is done in the browser by assets/abbr.js, with the same rules.
Running text means p, li, dd, td and figcaption, outside links, buttons, headings, bold labels, nav, header and
footer, and never inside script, style or svg. Codes such as SLM-600 or ARP-10 are left alone, and nothing goes
inside brackets that are already open. Everything else in the file is left byte for byte.
    python3 tools/build_abbr.py           # apply
    python3 tools/build_abbr.py --check   # list the pages it would change (check_site.py runs this)
Run it after changing the list, adding a page or rerunning build_related.py. build_calc_pages.py applies it to
the calculator pages itself."""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "site")
SKIP_FILES = {"404.html", "items/r-frp.html", "items/r-tunnelpick.html"}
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
    scope_of = {}       # text token index -> scope (top-level section on the division pages, else 0)
    app = 'data-pt="app"' in s
    scope = 0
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
            if app and in_body and name == "section" and not any(x[0] == "section" for x in stack):
                scope += 1
            blocked = name in NO or bool(NO_CLASS.search(t)) or any(x[3] for x in stack)
            bid = idx if name in BLOCK else (stack[-1][2] if stack else None)
            stack.append([name, t, bid, blocked])
        elif kind == "text":
            if not in_body or not stack or stack[-1][3] or stack[-1][2] is None:
                continue
            bid = stack[-1][2]
            blocks.setdefault(bid, []).append(idx)
            scope_of[idx] = scope
    done, changed = set(), False
    order = sorted((i, b) for b, lst in blocks.items() for i in lst)
    btext = {b: html.unescape("".join(toks[i][1] for i in lst)).lower() for b, lst in blocks.items()}
    # a key already explained in its scope (the regex keys no longer match once expanded, e.g. "AC (alternating current) drive")
    stext = {}
    for i, b in order:
        stext[scope_of[i]] = stext.get(scope_of[i], "") + " " + html.unescape(toks[i][1]).lower()
    if not app:
        stext[0] = html.unescape(s).lower()
    for sc, txt in stext.items():
        for k in KEYS:
            if " (" + (D[k].get("x") or D[k]["f"]).lower() + ")" in txt:
                done.add((sc, k))
    for idx, bid in order:
        t = toks[idx][1]
        out, last = [], 0
        for m in RX.finditer(t):
            i = next(k for k in range(len(KEYS)) if m.group(k + 2) is not None)
            key = KEYS[i]
            sk = (scope_of[idx], key)
            if sk in done:
                continue
            e = D[key]
            full = e["f"].lower()
            if e.get("s", 1) == 0 or full in btext[bid] or (e.get("x") and e["x"].lower() in btext[bid]):
                done.add(sk)
                continue
            end = m.start() + len(m.group(1)) + len(m.group(i + 2)) + len(m.group(len(KEYS) + 2))
            nxt = t[end:end + 1]
            if t[end:end + 2] == " (" or nxt == "(":
                done.add(sk)                  # already followed by brackets
                continue
            if nxt and nxt not in " ,.;:!?)\n\t\u00a0":
                continue                       # part of a code such as SLM-600: try the next use
            before = t[:m.start() + len(m.group(1))]
            if before.count("(") > before.count(")"):
                continue                       # already inside brackets: no brackets in brackets
            nw = re.match(r"\s*([A-Za-z-]+)", t[end:])
            if nw and nw.group(1).lower() == full.split()[-1]:
                continue                       # "DC current" would read "DC (direct current) current"
            done.add(sk)
            out.append(t[last:end]); out.append(" (" + html.escape(e.get("x") or e["f"], quote=False) + ")"); last = end
        if out:
            out.append(t[last:]); toks[idx][1] = "".join(out); changed = True
    return "".join(x[1] for x in toks), changed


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
        if n != s:
            stale.append(rel)
            if not check:
                open(p, "w", encoding="utf-8").write(n)
    if check:
        print("\n".join(stale))
        sys.exit(1 if stale else 0)
    print(f"{len(stale)} files written")


if __name__ == "__main__":
    main()
