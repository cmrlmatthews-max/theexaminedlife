# The Examined Life

The Examined Life is a philosophy learning game. You walk four lands as the Wanderer. You meet thinkers, find their artifacts, play painted mini-games, and face a boss in each land.

The game is made for an iPhone in vertical orientation. It also runs in a desktop browser.

**Play:** https://cmrlmatthews-max.github.io/theexaminedlife/

**Arcade:** https://cmrlmatthews-max.github.io/theexaminedlife/arcade.html (any of the 25 games, for practice; it plays no sound and saves nothing)

## The four lands

- Level I, the Stormcliffs: the meaning-makers (existentialists).
- Level II, the Marble Coast: the ancient schools for a good life.
- Level III, the Misty Valleys: Eastern approaches.
- Level IV, the Clockwork City: the ethics toolkit.

## What is in this repo

- `index.html`: the game.
- `arcade.html`: the Arcade. `tools/build_arcade.py` builds it from `index.html` and `tools/arcade_inject.html`.
- `mini/`: the toolkit, the music, and the voice player. `mini/paint.js` is the painted-game toolkit (PixiJS 8.22.0 is `mini/pixi.min.js`).
- `mini/g/`: one file for each painted game (25 games), and `_list.js`, the list of games.
- `mini/paint/`: the parts of the toolkit. `tools/build_paint.py` joins them into `mini/paint.js`. Add `?paintdemo` to the address to see the test scene.
- `mini/_retired/`: the old game scripts. Nothing in `mini/_retired/` loads.
- `a/`: art, videos, and voice clips. Each file name is the asset id that the code uses.
- `tools/`: the build scripts and the test kit. The game does not need them to run.
- `tools/kits/`: the check modules of the test kit, one folder for each group.
- `tools/_retired/`: the old build tools. Nothing in `tools/_retired/` loads.

## How a painted game is made

1. Gemini paints the layers, props, characters, and closing plate. Code removes the flat chroma color.
2. The art goes into `a/` as `<md5>.<ext>`. The game names each file in its `ART` map.
3. The whole game is one file, `mini/g/<id>.js`. It has no build step and stays under 60 KB.
4. A stub in `mini/g/_list.js` registers the game. The game file loads when the game opens.
5. `tools/PAINT-KIT.md` has the rules, the size limits, and the checks.

## Test kit

The kit is `tools/kit.py`. It drives a headless browser with software drawing, so it is slow. One painted game takes about 4 minutes.

The kit needs support files that are not in this repo. It needs a work folder with the `blobs` folder, and `work` must link to this repo. Run one kit process at a time, from that folder:

`python3 -u kit.py work/index.html --blobs blobs --only <group> --mini-ids <ids>`

Search the log for the ❌ mark. A run can print `RESULT: PASS` and still have failed checks. `tools/PAINT-KIT.md` lists the groups and the standard checks.

## Saves

Progress saves in the browser you play in. Cross-device sync works only in the claude.ai copy of the game.

## Main copy

This GitHub repo is the main copy of the game. A release is a push of the local branch `plan6` to `main`. Then check the live page.
