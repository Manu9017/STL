#!/usr/bin/env python3
"""Run the unslop detector (.claude/skills/unslop-audit) over site/.

The detector hangs on the three division pages (about 1 MB each, mostly one
inline script) and on the 3D viewers, so this stages a copy of site/ first:
  - HTML and CSS only (the detector does not read images),
  - inline <script> bodies longer than 2,000 characters emptied (the markup,
    the inline styles and the short scripts stay),
  - v/ (the viewers), setup/, photos/ and the image library left out,
  - assets/library.js and library-extra.js left out (generated data).
Then it runs  node .claude/skills/unslop-audit/scripts/detect.mjs <copy> --json
and writes the findings, with paths mapped back to site/, to the output file.

  python3 tools/unslop_scan.py [out.json] [--rules B,E] [--only items/kettle.html]

It prints a count by rule and by file. Read-only on site/.
"""
import json, os, re, shutil, subprocess, sys, tempfile
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, 'site')
DETECT = os.path.join(ROOT, '.claude', 'skills', 'unslop-audit', 'scripts', 'detect.mjs')
SKIP_DIRS = {'v', 'setup', 'photos', 'library', 'resp', 'og', 'fonts', 'brand', 'own'}
SKIP_FILES = {'library.js', 'library-extra.js'}
KEEP_EXT = ('.html', '.css', '.js')
LONG = 2000


def stage(dst, only=None):
    for d, dirs, files in os.walk(SITE):
        rel = os.path.relpath(d, SITE)
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith('.')]
        for f in files:
            if not f.endswith(KEEP_EXT) or f in SKIP_FILES:
                continue
            r = os.path.normpath(os.path.join(rel, f))
            if only and r not in only:
                continue
            src = os.path.join(d, f)
            out = os.path.join(dst, r)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            if f.endswith('.html'):
                t = open(src, encoding='utf-8').read()
                t = re.sub(r'(<script\b[^>]*>)(.*?)(</script>)',
                           lambda m: m.group(1) + ('' if len(m.group(2)) > LONG else m.group(2)) + m.group(3),
                           t, flags=re.S)
                open(out, 'w', encoding='utf-8').write(t)
            elif f.endswith('.js') and os.path.getsize(src) > 200_000:
                continue
            else:
                shutil.copyfile(src, out)


def main():
    args = sys.argv[1:]
    out = next((a for a in args if a.endswith('.json')), None)
    rules = args[args.index('--rules') + 1] if '--rules' in args else None
    only = set(args[args.index('--only') + 1].split(',')) if '--only' in args else None
    if not os.path.exists(DETECT):
        sys.exit('unslop-audit skill not found at ' + DETECT)
    with tempfile.TemporaryDirectory(prefix='unslop-') as tmp:
        stage(tmp, only)
        cmd = ['node', DETECT, tmp, '--json'] + (['--rules', rules] if rules else [])
        # to a file, not a pipe: the detector exits before a pipe is drained (output cut at 64 KB)
        res = os.path.join(tmp, '_findings.json')
        with open(res, 'w') as fh:
            p = subprocess.run(cmd, stdout=fh, stderr=subprocess.PIPE, text=True, timeout=1800)
        if p.returncode not in (0, 1):
            sys.exit('detector failed (exit %d): %s' % (p.returncode, p.stderr.strip()[:500]))
        found = json.loads(open(res).read() or '[]')
        for x in found:
            for k in ('file', 'path'):
                if isinstance(x.get(k), str):
                    x[k] = os.path.relpath(x[k], tmp) if os.path.isabs(x[k]) else x[k]
    if out:
        json.dump(found, open(out, 'w'), indent=1)
    by_rule = Counter(x.get('rule') or x.get('id') for x in found)
    by_file = Counter(x.get('file') or x.get('path') for x in found)
    print('%d findings' % len(found))
    print('by rule: ' + ', '.join('%s %d' % kv for kv in by_rule.most_common()))
    print('top files: ' + ', '.join('%s %d' % kv for kv in by_file.most_common(12)))
    if out:
        print('written to ' + out)


if __name__ == '__main__':
    main()
