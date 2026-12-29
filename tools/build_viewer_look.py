#!/usr/bin/env python3
"""Copy the shared look of the 3D viewers (tools/viewer-look.css) into each viewer that carries its markers.

    python3 tools/build_viewer_look.py           write it into site/v/*.html
    python3 tools/build_viewer_look.py --check   only say which viewers are out of date (tools/check_site.py uses this)

Each viewer is one self-contained page, so the shared styles sit inline between /*look:start*/ and /*look:end*/.
What belongs to one viewer only goes in its own <style> block after that one.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MARK = re.compile(r"/\*look:start\*/.*?/\*look:end\*/", re.S)


def look():
    css = (ROOT / "tools" / "viewer-look.css").read_text(encoding="utf-8")
    css = re.sub(r"/\*.*?\*/\n?", "", css, flags=re.S).strip()
    return "/*look:start*/\n" + css + "\n/*look:end*/"


def main():
    new, stale = look(), []
    for f in sorted((ROOT / "site" / "v").glob("*.html")):
        s = f.read_text(encoding="utf-8")
        if not MARK.search(s):
            continue
        t = MARK.sub(lambda m: new, s)
        if t != s:
            stale.append(str(f.relative_to(ROOT)))
            if "--check" not in sys.argv:
                f.write_text(t, encoding="utf-8")
    print(("out of date: " if "--check" in sys.argv else "written: ") + (", ".join(stale) or "none"))
    return 1 if stale and "--check" in sys.argv else 0


if __name__ == "__main__":
    sys.exit(main())
