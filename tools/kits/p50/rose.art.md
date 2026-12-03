# Art order: The Well-Tended Rose (rose), Fromm, Level I. Side view, fixed camera (180,390), tight cover 468 x 832 (FRAMES-l1.md).

## 1. Layers (design units; code constants in `mini/g/rose.js`)
- **far** (0.15): three skies that crossfade: `skyD` day (soft blue to peach), `skyU` dusk (plum, crimson, orange at the horizon), `skyN` night (deep blue, stars, moon upper right). Horizon glow around y 380.
- **mid** (0.45): the lane of houses, base y 430, roofs y 225 to 320. Three windows must be dark panes at centres (55,293), (180,263), (305,293), about 22 x 30; code lights them. Houses `HOUSES`, windows `WINS`.
- **play** (1.00): garden ground. Soil surface of the beds at y 556 (centre bed x 180; Stage III beds x 55 and x 305, each about 100 wide); foreground path y 560 to 640. Beds are scenery (code draws a stand-in `bed` sprite 130 x 34 at y 570). No tool-like shapes.
- **near** (1.35): dark hedge and fence framing x < 30 and x > 330, low (y > 600); mostly transparent.

## 2. Sprites (game size in units; atlas key `atl`, rects in `R`, px = 2x)
urn 56x72 (golden, anchor bottom-centre at (52,540)) · urnT 84x56 (tipped, spilling) · coins 96x34 · stool 34x30 · letter 36x26 (Zen letter) · lantern 26x36 (glowing) · frame 76x120 (topiary wire frame, left of the bush at x 70) · shoot 24x70 (a bright-tipped shoot, anchor bottom-centre, drawn upright, code rotates and stretches) · crack 70x22 (dry soil) · glow 96x96 (harsh sun glow) · leaf 26x26 (dead leaf) · puddle 74x20 · nope 36x36 · cloth 110x60 (shade cloth) · icons iW iS iP 30x30 (can, cloth, shears) · glass buttons bW bS bP bT 60x60 (code draws stand-ins; painted icons wanted) · bed 130x34.
- Plants (anchor bottom-centre at the soil, y 562): rose r0 70x70, r1 96x130, r2 116x180, r3 130x222, r4 140x256 (full bloom, top at y 300), rd 120x170 (drooping); lemon tree l0 60x60, l1 70x110, l2 86x160, l3 100x204 (lemons); sunflower s0 40x56, s1 50x100, s2 62x150, s3 78x190 (open flower).

## 3. Characters
- Wanderer, 90 units: idle (walk frame 0), water, prune, sit (12 frames each; sheets `wwater`, `wprune`, `wsit`); faces left or right toward the plant. Stands at (300,560) in Stages I and II, (112,560) in III (feet); sits at the stool (164,560).
- Fromm, 100 units, faces left, calm: idle (12 frames, `fidle`) at (338,560) in I and II, (252,560) in III; a small nod at each stage end (squash in code now; a nod clip is welcome).

## 4. Plate
A moonlit lane of small gardens, each with a glowing lantern over it, the full crimson rose in front.

## 5. Constants the lead changes when the art arrives
`ART` (add skyD, skyU, skyN, far, mid, play, near, atl, walk, fidle, plate), `R` (atlas rects), `SZ` (sizes), `GY`, `HOUSES`, `WINS`, `LBASE`, `PLANTS` x positions, `HOME`, `FROMM`, `STOOL`, `URN`, `FRAME`, `SLOT`/`SLOTA`/`SLOTY` (shoot slots), `LANT`, `TOOLS` and `BY` (buttons at y 596, see report), `ICD`, `GP` (pacing).

## 6. Fitted (December 2): what the code now uses
- Painted art in `a/` (7 files, 0.74 MB): `back` (far + mid + play in one, drawn at y -50, i.e. 24 units above the tight cover), `near`, `plate`, `atl` (props sheet 2044 x 432, rects in `R`), `wpose` (Wanderer water, prune, sit: three 128 x 200 cells, scale .45), `fidle` (Fromm idle, idle-b: two 72 x 220 cells, scale .455, faces right, flipped in code), `walk` (shared).
- Changed lines: layers are now `back` + `near` (the old far/mid/play list stays as the stand-in); painted bed soil spans y 506-581 (x 125-245 at the back, 95-265 at the front), centre (180,556); side beds are the `bed` sprite at (45,556) and (315,556); `PLANTS` carry `dy` (-4 for the side plants); windows `WINS` = painted dark panes (13,326), (191,358), (353,366); `HOME` (300,560),(300,560),(112,560); `FROMM` (338,560),(338,560),(252,560); `STOOL` (150,560); `URN` (52,540); `FRAME` (40,556); shoot slots `SLOT`/`SLOTA`/`SLOTY`; buttons `BY` 606; `SZ` and `R` from the cut sprites.
