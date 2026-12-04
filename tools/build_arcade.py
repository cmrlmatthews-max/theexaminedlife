"""Build <repo>/arcade.html from the repo-root index.html plus tools/arcade_inject.html (Phase 55 WP2).
No id map and no copy of mini/ or a/: arcade.html sits beside index.html and loads them by relative path (GitHub Pages serves both pages).
The tool only reads index.html and asserts that it never writes it.
Usage: python3 tools/build_arcade.py"""
import os, re, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, "index.html"), os.path.join(ROOT, "arcade.html")
assert os.path.realpath(OUT) != os.path.realpath(SRC), "the output must never be index.html"
before = os.stat(SRC).st_mtime_ns, os.path.getsize(SRC)
page = open(SRC, encoding="utf8").read()
assert page.count("<title>The Examined Life</title>") == 1
page = page.replace("<title>The Examined Life</title>", "<title>Examined Life Arcade</title>")
inj = open(os.path.join(ROOT, "tools", "arcade_inject.html"), encoding="utf8").read()
assert "localStorage.setItem" not in inj and "setVoice(" not in inj and "setSound(" not in inj, "the Arcade must not write localStorage"
assert page.count("</body>") == 1
# the inject goes last, just before </body>: the page's own scripts (and mini/g/_list.js) have run, so its overrides win
page = page.replace("</body>", inj + "</body>")
with open(OUT, "w", encoding="utf8") as f:
    f.write(page)
assert (os.stat(SRC).st_mtime_ns, os.path.getsize(SRC)) == before, "index.html changed"
# every inline script must parse
scripts = re.findall(r"<script>(.*?)</script>", page, re.S)
with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf8") as t:
    t.write(scripts[-1]); last = t.name
subprocess.run(["node", "--check", last], check=True)
print("built", OUT, len(page.encode()), "bytes (index.html", before[1], "bytes)")
