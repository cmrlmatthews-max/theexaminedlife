"""Phase 55 WP2: build the plate thumb sheet (cells 120 x 200 px, 6 across) from the `plate:` art of the thinker games.
The covers of the gallery and the thumbnails of the Journal use it (PLATE_THUMBS in index.html). Boss rounds have no plate.
For each thinker game of mini/g/_list.js (file order = the land order), the tool reads the ART map of mini/g/<id>.js, takes the `plate:` file in a/,
and crops it to fill one cell (centered). A game with no plate keeps an empty cell and is named in the report.
It writes a/<md5>.webp (name = md5 of the file) and /home/claude/reports/p55-thumbs.txt (the order, the new PLATE_THUMBS line, the BLOB_EXT entry).
It does NOT edit index.html: the lead pastes the two lines.  Usage: python3 tools/plate_thumbs.py"""
import hashlib, os, re, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, COLS = 120, 200, 6
REPORT = "/home/claude/reports/p55-thumbs.txt"
lst = open(os.path.join(ROOT, "mini", "g", "_list.js"), encoding="utf8").read()
ids = [m.group(1) for m in re.finditer(r"^\s+(\w+):\{who:\"(\w+)\",land:\"l\d\",(?!boss)", lst, re.M)]
ids = [i for i in ids if not i.startswith("boss_")]
missing, cells = [], []
for gid in ids:
    src = open(os.path.join(ROOT, "mini", "g", gid + ".js"), encoding="utf8").read()
    art = re.search(r"const ART=\{(.*?)\};", src, re.S)
    m = re.search(r'\bplate:"([0-9a-f]{32}\.\w+)"', art.group(1)) if art else None
    f = os.path.join(ROOT, "a", m.group(1)) if m else None
    if not f or not os.path.exists(f):
        missing.append(gid); cells.append(None); continue
    cells.append(Image.open(f).convert("RGB"))
rows = -(-len(ids) // COLS)
sheet = Image.new("RGB", (COLS * W, rows * H), (0, 0, 0))
for i, im in enumerate(cells):
    if im is None: continue
    k = max(W / im.width, H / im.height)
    r = im.resize((max(W, round(im.width * k)), max(H, round(im.height * k))), Image.LANCZOS)
    x, y = (r.width - W) // 2, (r.height - H) // 2
    sheet.paste(r.crop((x, y, x + W, y + H)), ((i % COLS) * W, (i // COLS) * H))
tmp = os.path.join(ROOT, "a", "_thumbs_tmp.webp")
sheet.save(tmp, "WEBP", quality=88, method=6)
md5 = hashlib.md5(open(tmp, "rb").read()).hexdigest()
out = os.path.join(ROOT, "a", md5 + ".webp")
os.replace(tmp, out)  # the temp name is ours; nothing existing is deleted or overwritten but an identical earlier run
order = "[" + ",".join('"%s"' % i for i in ids) + "]"
line = 'const PLATE_THUMBS={id:"%s",w:%d,h:%d,cols:%d,order:%s};' % (md5, W, H, COLS, order)
ext = '"%s":"webp",' % md5
with open(REPORT, "w", encoding="utf8") as f:
    f.write("Phase 55 WP2 thumb sheet\nfile: a/%s.webp (%d x %d, %d cells, %d filled)\n" % (md5, sheet.width, sheet.height, len(ids), len(ids) - len(missing)))
    f.write("games without a plate (empty cell): %s\n\norder:\n%s\n\nPLATE_THUMBS line (replaces the one in index.html):\n%s\n\nBLOB_EXT entry (add inside the BLOB_EXT object):\n%s\n" % (missing or "none", ",".join(ids), line, ext))
print(md5, len(ids), "cells; missing:", missing or "none")
