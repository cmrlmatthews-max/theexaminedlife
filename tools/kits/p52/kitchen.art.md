# Art order: The Tenzo's Kitchen (kitchen), Dogen, Level III, kit group p52

Tight cover (art/FRAMES-l1.md): each painting is 9:16, shown 468 x 832 units, x -54..414, y -26..806. Camera fixed at (180,390). `fx = (x+54)/468`, `fy = (y+26)/832`.
Image quota: 5 images. back (must), sheet A (must), sheet B (must), figs (must), plate (must). No second back painting, no near layer, no overlay layer.
One place for all three stages: the dawn, noon and evening light, the sun patch, steam, mist and the hall glow are all drawn in code. Paint the place in NEUTRAL, soft, mid-day light (low contrast, pale jade-grey ambient, soft gold key from the upper right). Misty Valleys palette: jade #4F7E3E, ink #15171A, soft gold #E8C873, warm wood.
Care: calm and dignified, no people in the painting, no weapons, nothing sad.

## 1. Layers (one image "back": far and play are one image)
The place is a temple kitchen compound seen straight from the front (side view, like a stage), in two bands:
- Sky and far hills: pale misty sky, soft blue-jade mountains in mist and a few pines; base of the mountains fades into mist at y = 190. Quiet, low contrast. Sky between y 40 and 190 plain enough for the code to tint.
- Roofs: dark tiled temple roofs and pines in mist between y 120 and 262, behind the gallery.
- THE GALLERY (covered walkway): a long open wooden gallery crossing the whole width. Roof eave with deep shadow along y 236..262 (dark cool wood and tile; hanging dried herbs and a few gourds at the left end, x 20..90, y 262..310). Wooden posts every 72 units, x 18, 90, 162, 234, 306, from the eave down to the floor. Gallery FLOOR LINE (where feet stand) = y 424: a warm wooden floor edge, front board y 424..440, floor boards seen head on above it, plain. Keep the gallery floor y 330..424 empty and calm (the Wanderer walks here at x 44..176).
- THE HALL at the right: x 226..360 (and beyond the right edge): taller roof (ridge y 150, eave y 236), open front, a dim warm interior of tatami and a pale wall, floor line the same y = 424, a low step. Empty (monks are sprites). Keep x 236..360, y 330..424 calm.
- THE KITCHEN at the left: at x -54..96 a doorway in the kitchen wall (dim, a little warm light inside, no steam painted), same floor line y = 424.
- THE YARD (the work floor): a swept earth-and-fine-gravel courtyard, ONE calm even mid tone, from y 444 down to y 664, x 14..346. Faint raked lines only. NO stones, plants, tools, shadows or dark patches inside it: the code lays tray, board, bowls, cushion, basin and the sun patch on it. Keep 40 units of free space under every key line (the code puts nothing within 40 units below y 424 and nothing important above y 464 in the yard).
- Side strips (x -54..14 and x 346..414): left an old pine trunk and moss; right a stone lantern (unlit) base at y 380..470 and bamboo. Dark, soft, never inside x 14..346 below y 330.
- Foot, y 664..806: dim stone path and moss, very low contrast (the ghost pad and A/B buttons sit here). Nothing a player could mistake for a target.
- Key lines: horizon y 190; eave y 262; gallery floor y 424; yard top y 444, yard bottom y 664.

## 2. Sprites (two sheets, flat MAGENTA ground #FF00FF, no green in any edge except the greens)
Both sheets: 4 columns x 3 rows of 256 px cells (1024 x 768 px). One object per cell, centred, at least 24 px of ground around it, base 8 px above the cell bottom. Painterly, soft shading, no hard black outline, cool shadows. Cells row by row.
Sheet A "propsa" (MUST), game size in units, view:
1. cushion: a round dark-indigo zafu meditation cushion, flattened from use, a little tuft at the centre. 3/4 from the front. 76 x 34.
2. sieve: a round shallow bamboo sieve basket with white rice grains in it (no stones painted). 3/4 from above. 150 x 62.
3. basin: a round wooden wash basin, water and soaked rice, a pale swirl. 3/4 from above. 120 x 60.
4. basket: an empty woven bamboo basket, shallow, wide mouth. 3/4 from above. 90 x 60.
5. mushroom: one dried shiitake, cap up, pale tan, soft. 3/4. 32 x 28.
6. dtray: a flat rectangular bamboo drying tray, empty, pale slats, low rim. 3/4 from above. 220 x 66.
7. board: a thick wooden chopping board, empty, pale wood. 3/4 from above. 200 x 60.
8. greens: a bunch of fresh green leafy vegetables lying flat, tied loosely (cut ends toward the right). 3/4 from above. 150 x 44.
9. knife: a plain kitchen cleaver-knife with a wooden handle, flat, blade to the left, handle to the right. Side view. 70 x 26.
10. tray: a plain dark lacquer serving tray with a low rim, empty. 3/4 from above. 260 x 44.
11. ladle: a long-handled wooden ladle, lying. Side view. 70 x 30.
12. sandal: a woven straw sandal (waraji) with cords. Side view. 56 x 24.
Sheet B "propsb" (MUST):
1. rice: a small dish of white rice, rounded heap. 3/4. 44 x 34.
2. soup: a lidless bowl of clear soup with a leaf or two. 3/4. 44 x 34.
3. pickles: a small dish of pale pickles. 3/4. 44 x 34.
4. gdish: a small dish of green vegetables. 3/4. 44 x 34.
5. tea: a plain tea cup with pale green tea. 3/4. 40 x 34.
6. bird: a small brown sparrow in flight, wings raised, facing right. Side. 40 x 28.
7. bell: a small bronze hanging temple bell (bonsho style, short) with a wooden striker beside it, on a short cord. Side. 34 x 48.
8. monka: a seated monk, cross-legged, shaven head, grey robe, hands in lap, eyes lowered, calm, facing the viewer. Front. 56 x 70.
9. monkb: the same, another monk (slightly different robe fold, head tilt). 56 x 70.
10. leaf: one golden-brown autumn leaf, falling, soft. 20 x 16.
11. bench: a low plain wooden bench (long board on two legs). Front. 260 x 40.
12. grit: one small dark grit chip (a tiny stone), soft. 3/4. 16 x 14.

## 3. Characters
- Wanderer: shared sheets only. Sitting on the cushion: the "sit" pose (shared_l1 wanderer poses; it sits at knee height: the cushion sprite is drawn over its lower legs). Standing: walk sheet frame 0 (scale 0.45, 90 units). Carrying: walk loop frames 8..23 at a slow rate, the tray sprite is drawn by code at his hands. No new Wanderer pose.
- Sheet "figs" (MUST): 4 poses in one row, each in a cell of 256 x 320 px (sheet 1024 x 320 px), flat MAGENTA ground, side view, all facing LEFT, feet at 0.96 of the cell height (y 307), figure centred. Draw scale 0.36 (cell = 92 x 115 units). Dignified and calm, never comic, no weapons.
  1. dogen-idle: Dogen standing upright, about 100 units tall (280 px), shaven head, plain dark kasaya over grey robe, hands together in front of the chest in gassho, gentle closed-mouth face.
  2. dogen-bow: the same, bowing from the waist, hands together, head lowered (about 78 units tall).
  3. tenzo-idle: the old tenzo, very old, bent at the waist, wide straw hat, plain brown work robe with sleeves tied back, one hand on a walking stick, the other at his back, about 78 units tall (220 px).
  4. tenzo-lay: the same old tenzo bent lower, one arm reaching down and out to the left as if laying something on a tray, about 74 units tall.

## 4. Plate (MUST)
1080 x 2340 WebP: a temple kitchen at dusk seen through the gallery posts: steam rising from five simple bowls on a dark lacquer tray, a wooden ladle lying on the tray, a pair of straw sandals by the hall step, soft amber lamplight, jade-grey mist and pines beyond. No people. Calm and dignified. Keep the main subject out of the top 6% and the bottom 5%.

## 5. Constants the lead changes when the art arrives (top of `mini/g/kitchen.js`)
- `ART` map: back, pa, pb, figs, plate.
- `R` (tight rect of each sprite inside its own 256 px cell, px) and `GS` (game sizes) for the 24 sprites; `FG` (figs cell 256 x 320, scale .36, feet .96).
- `GAL_Y` (gallery floor 424), `YARD` (yard top 444, bottom 664), `HALL_X` (226), `COVER`.
- The sun patch size, the tray, board and bench positions (`TRAY`, `BOARD`, `BENCH`) if the painting's yard differs.

## Fitted (December 3, 2026, the painted art is in)
- Files in `a/` (6 named in ART, about 0.6 MB with the shared walk sheet; the new ones about 0.39 MB): `68499d87...webp` back (1280 x 2293, 109 KB, no near layer), `12451446...webp` pr (one atlas, 24 sprites at 2x game size, drawn at 0.5, 2044 x 476), `6624d818...webp` figs (4 cells of 192 x 330 px, 3 px per unit, drawn at 1/3, feet at y 318 = .9636), `bebf8f3d...webp` plate, and the shared `aef2f058...webp` sit pose (lap cut, 64 x 78 units, used under the cushion at z 1 so the cushion hides the cut). The stale `extra12.png` was not used.
- Back painting: lines measured 0.056 low (gallery front edge fy 0.597 = y 471, order 424; yard top fy 0.64; eave fy 0.358). The layer is drawn 26 units higher (BACK_DY -26, only when the painting loaded; the fallback keeps y -26). Then the gallery front edge is y 445, the yard runs about y 480 to 686, the stone foot starts about y 690. GAL_Y 440 (feet 5 above the edge).
- Sprites: sizes follow the painted aspect (GS in the file). The painted drying tray and chopping board are oblique parallelograms, so both were un-skewed (quad warp) to flat views: dtray 220 x 72, board 200 x 90, so the slot grid and the five guides lie on them. Greens 130 x 78. Bell cut to the bell (the striker was a loose piece) 23.5 x 48 at BELL [196,250] under the eave; grit cut to the chip (the speck removed), 20 x 15. Lacquer tray 250 x 103.5 (carried at .46, bowl spacing CSP 20). Bench 260 x 78 at BENCH [180,637] (top board at about y 598 under the bowls).
- Characters: Dogen painted facing right, mirrored in code (face -1, dir -1, so he faces left; the fallback is unchanged). The tenzo faces left as painted (face 1 with art, -1 for the stand-in). Heights: Dogen 100 units, bow 89, tenzo 78, lay 69 (the tenzo is scaled down from the painted ratio to the ordered 78).
- Moved (not in the check file, none of the check constants changed): DOGEN [338,440], MONKS [258,440] and [302,440] at 50 x 63, SERVE [192,446], SAND [318,486] (yard, by the hall step), BENCH y 637, bell and its pulse and ring at x 196. Targets (cushion 72, basin ring, grit 28, basket 50, tray and slot drop zones, guides, bowls 30) and every rule, time and the slow hand are unchanged.
- Kit: 49 pass, 0 fail. `kitchen.py` got an extra block (only with `--mini-shots`) that writes the review shots `kitchen_f_*` (sit, stir, grit, cushion gift, mushrooms, ladle gift, bowls, carry, serve, bloom, plate).
- Weak points: the pine at the left edge of the painting reaches into the yard (x up to about 90, y 455 to 600); the leftmost slot, the Wanderer's stand-by spot and the guide at x 108 sit near it but stay readable. The big lacquer tray reads large next to the bowls and the Wanderer. The seated Wanderer is the shared lap-cut pose, hooded and slightly large next to the cushion. The painted herbs and the doorway at the far left are left unused. The stage banner covers the bell for a moment at the start of Stage I.
