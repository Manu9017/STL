#!/usr/bin/env python3
"""The SHIVAS icon set: one drawing per icon, used everywhere on the site.

    python3 tools/build_icons.py            write the icons into the pages, scripts, styles and 3D viewers
    python3 tools/build_icons.py --check    only say which files are out of date (tools/check_site.py uses this)
    python3 tools/build_icons.py --sheet F  save an HTML sheet of the whole set, to look at it

Drawn for this site on a 24 x 24 grid (owner, 29 Dec 2026: "the buttons, such as for the play, are looking like AI.
You can make your own custom normal versions"). One rule for all of them: 2 px lines with square ends and sharp
corners, and the four player buttons (play, pause, previous, next) as solid shapes, like the keys on a machine panel.
No typed symbols (the arrow, triangle, bar and cross characters): they look different on every phone.

How an icon gets into a file:
  * HTML      <svg data-i="mail"></svg>            the tool fills it in (and refreshes it when the drawing changes)
  * scripts   /*ic:start play,pause*/ ... /*ic:end*/   becomes  var IC={play:'<svg ...>', ...};
  * theme.css /*ic:start down,left*/ ... /*ic:end*/    becomes  :root{--i-down:url("data:image/svg+xml,..."); ...}
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"

SOLID = {
    "play": '<path d="M7 4v16l13.5-8z"/>',
    "pause": '<path d="M5.5 4.5h4.5v15H5.5zM14 4.5h4.5v15H14z"/>',
    "prev": '<path d="M4.5 5h2.7v14H4.5zM19.5 5v14L8.7 12z"/>',
    "next": '<path d="M16.8 5h2.7v14h-2.7zM4.5 5v14l10.8-7z"/>',
    # the WhatsApp mark is theirs, drawn as they publish it
    "wa": '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/>',
}
LINE = {
    "full": '<path d="M4 9.5V4h5.5M14.5 4H20v5.5M20 14.5V20h-5.5M9.5 20H4v-5.5"/>',
    "unfull": '<path d="M9 3.5V9H3.5M20.500 9H15V3.500M15 20.500V15h5.500M3.500 15H9v5.500"/>',
    "close": '<path d="M5 5l14 14M19 5L5 19"/>',
    "left": '<path d="M15.500 4.500L8 12l7.500 7.500"/>',
    "right": '<path d="M8.500 4.500L16 12l-7.500 7.500"/>',
    "down": '<path d="M4.500 8.500L12 16l7.500-7.500"/>',
    "up": '<path d="M4.500 15.500L12 8l7.500 7.500"/>',
    "plus": '<path d="M12 4.500v15M4.500 12h15"/>',
    "minus": '<path d="M4.500 12h15"/>',
    "zoomin": '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.200 15.200L21 21M10.500 7.500v6M7.500 10.500h6"/>',
    "zoomout": '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.200 15.200L21 21M7.500 10.500h6"/>',
    "search": '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.200 15.200L21 21"/>',
    "menu": '<path d="M3 6h18M3 12h18M3 18h18"/>',
    "mail": '<path d="M3 5.500h18v13H3zM3.500 6.200L12 13l8.500-6.800"/>',
    "phone": '<path d="M4 4h4.500l2 5-2.500 1.800a12.500 12.500 0 0 0 5.200 5.200L15 13.500l5 2V20c-8.800.5-16.500-7.200-16-16z"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900L7 7M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100"/>',
    "moon": '<path d="M20 14.200A8.300 8.300 0 1 1 9.800 4a6.600 6.600 0 0 0 10.200 10.200z"/>',
    "photo": '<path d="M3 5h18v14H3zM3.500 17.500L9 11l4.500 4.500 2.500-2.500 4.500 4.500"/><circle cx="15.800" cy="9" r="1.200"/>',
    "cube": '<path d="M12 2.800l8 4.500v9.400l-8 4.500-8-4.500V7.300zM4.200 7.400L12 11.800l7.800-4.400M12 11.800V21"/>',
    "out": '<path d="M10 4.500H4.500v15h15V14M14 4.500h5.500V10M19.200 4.800L11 13"/>',
    "check": '<path d="M4 12.500l5.500 5L20 6.500"/>',
}


def _tidy(p):
    """drop the zeros that only keep the source lined up: 4.500 -> 4.5"""
    return re.sub(r"(\d*\.\d*?[1-9])0+(?=\D)", r"\1", p)


def attrs(name):
    if name in SOLID:
        return 'fill="currentColor"'
    return 'fill="none" stroke="currentColor" stroke-width="2"'


def shape(name):
    return _tidy(SOLID.get(name) or LINE[name])


def svg(name, size=20, mark=False):
    m = f' data-i="{name}"' if mark else ""
    return f'<svg{m} viewBox="0 0 24 24" width="{size}" height="{size}" {attrs(name)} aria-hidden="true">{shape(name)}</svg>'


def mask(name):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {attrs(name)}>{shape(name)}</svg>'.replace("currentColor", "#000")
    return 'url("data:image/svg+xml,' + s.replace('"', "'").replace("#", "%23").replace("<", "%3C").replace(">", "%3E") + '")'


BLOCK = re.compile(r"/\*ic:start ([a-z,]+)\*/.*?/\*ic:end\*/", re.S)
TAG = re.compile(r'<svg data-i="([a-z]+)"([^>]*)>.*?</svg>', re.S)


def build(text, css):
    def blk(m):
        names = m.group(1).split(",")
        if css:
            body = ":root{" + ";".join(f"--i-{n}:{mask(n)}" for n in names) + "}"
        else:
            body = "var IC={" + ",".join(f"{n}:'{svg(n)}'" for n in names) + "};"
        return f"/*ic:start {m.group(1)}*/{body}/*ic:end*/"

    def tag(m):
        size = re.search(r'width="(\d+)"', m.group(2))
        return svg(m.group(1), int(size.group(1)) if size else 20, True)

    text = BLOCK.sub(blk, text)
    return text if css else TAG.sub(tag, text)


def files():
    for p in sorted(SITE.rglob("*")):
        if p.suffix in (".html", ".js", ".css") and "library" not in p.name and p.is_file():
            yield p


def stale():
    out = []
    for p in files():
        t = p.read_text(encoding="utf-8")
        if "ic:start" not in t and "data-i=\"" not in t:
            continue
        n = build(t, p.suffix == ".css")
        if n != t:
            out.append((p, n))
    return out


def sheet(path):
    cells = "".join(
        f'<figure><span style="color:#13202c">{svg(n, 96)}</span><span>{svg(n, 24)}{svg(n, 20)}{svg(n, 16)}</span><figcaption>{n}</figcaption></figure>'
        for n in list(SOLID) + list(LINE))
    pathlib.Path(path).write_text(
        "<!doctype html><meta charset=utf-8><style>body{font:14px sans-serif;display:grid;grid-template-columns:repeat(8,1fr);gap:12px;margin:20px}"
        "figure{margin:0;border:1px solid #ccd5de;padding:12px;display:grid;gap:10px;justify-items:center}figure span{display:flex;gap:10px;align-items:center}</style>" + cells, encoding="utf-8")


if __name__ == "__main__":
    if "--sheet" in sys.argv:
        sheet(sys.argv[sys.argv.index("--sheet") + 1])
    elif "--check" in sys.argv:
        for p, _ in stale():
            print(p.relative_to(ROOT))
    else:
        done = stale()
        for p, n in done:
            p.write_text(n, encoding="utf-8")
        print(f"{len(done)} file(s) updated")
