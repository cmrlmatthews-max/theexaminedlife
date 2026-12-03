# Art order: If Everyone Did It (rule), Level IV, Kant

Fixed camera (180,390), tight cover (art/FRAMES-l1.md): each layer is a 9:16 painting shown at 468 x 832 units, x from -54, y from -26.
Image fraction to units: x = fx*468 - 54, y = fy*832 - 26 (back: fx = (x+54)/468, fy = (y+26)/832). Land l4, Clockwork City: bronze #A0612E, amber #E0A040, deep blue #1E2E55; lamp-amber key light from the LEFT, cool deep-blue shadows. Mood: ordered, lit, thoughtful, precise. Calm, warm, no one in a hurry.
Five images in all: back, city, atlas, kant, plate. All five MUST. No near overlay (the lamps and the clock tower are in back). No new Wanderer pose. The townsfolk come from the existing shared folk sheet (a/8d71803d8af648c046a650f2e2d8c565.webp, tinted in code) and the Wanderer from the shared walk sheet. No text, numbers or letters in any image (cards, labels and clock hands are drawn in code).

## 1. Layers (1280 x 2200 px WebP, under 700 KB; no alpha; one image each, the camera is fixed, so far, mid and play are the same image)
- **back (MUST, 9:16): the clock-tower square of Königsberg at DUSK.** One painting, seen straight on at a slight high angle. Warm dusk sky (deep blue at the top, amber near the roofs). Night falls in code (do not paint night, but the sky may hold two or three faint first stars far from the area below). Key shapes (design units, these must match):
  - GROUND LINE: the bases of the buildings meet the cobbled square along one straight horizontal line at **y 322** (fy 0.418).
  - ROOFS: a row of tall gabled red-brick Hanseatic houses with stepped gables, roof tops at about **y 215 to 250**, window rows below, facades down to y 322. The cathedral (a brick Gothic church with one tall slim spire) stands behind them: spire apex at **(240, 190)**.
  - CLOCK TOWER: a stone tower at the LEFT edge, body x **14 to 108**, base on the ground at **y 330**, with a round clock face centred at **(61, 136)**, face radius 26 units, and a pointed bronze roof whose apex is at about y 30. The face has NO hands (code draws them), a plain rim and twelve small tick marks, no numerals.
  - LAMP POSTS: two iron lamp posts with cold unlit glass lanterns: one at x **120**, one at x **342**; both bases at **y 340**, lantern heads centred at **y 274**.
  - SQUARE: cobbles from y 322 to the bottom, flat, in gentle perspective, warm amber near the buildings and dark blue-brown below y 560.
  - KEEP CLEAR (empty cobbles, no object, no stall, no well, no person, no pattern that looks like a target): the whole stage zone **x 100 to 360, y 322 to 440** (the game puts stalls, a well, scales and people there); the card zone **x 0 to 360, y 440 to 660**, calm and darker; and both lower corners (y > 660), quiet and dark. Keep 40 units free under each key line (ground line, tower base, lamp bases) before anything else is painted.
  - KEEP CLEAR in the sky: x 120 to 345, y 90 to 200 (five stars are added by code there); nothing but sky and the far end of the spire.
  - Nothing painted that looks like a person, a card or a button.
- **city (MUST, 9:16): Königsberg from above at dusk, the same light and palette as back, but a bird's-eye view of the whole old town.** Used when the camera rises in Stage III. Key shapes:
  - SKY: the top part, **y 0 to 245**, a dusk sky with a low horizon at **y 245** (far flat land and sea haze). Keep **x 120 to 345, y 90 to 200** empty sky (the constellation is added by code).
  - RIVER: the Pregel, one calm dark-blue band across the whole width, from **y 470 to 520** (centre y 495), slight gentle curve allowed (at most 20 units), reflecting amber light.
  - BRIDGES: two stone bridges crossing the river, one centred at x **100**, one at x **250**, each about 28 units wide.
  - CATHEDRAL: the brick cathedral on the north bank at centre **(190, 400)** with its slim spire reaching up to y **330**. The clock tower of the square at **(60, 385)**, smaller.
  - TOWN: dense red-brick roofs and narrow lanes on both banks (north y 255 to 470, south y 520 to 740), gabled roofs, lantern-lit lane crossings, a few warm windows. Roofs seen from above and the front, not flat. Warm light points are added by code over the lanes (no people painted).
  - Keep both lower corners (y > 660) quiet and dark.
- near: none.

## 2. Sprites (objects on a flat pure green ground #00FF00, grid, 2 px per game unit; game size = rect / 2)
**Sheet "atl" (MUST), 1024 x 420 px, 12 objects. Rects are [x, y, w, h] px; each object centred in its cell, base about 6 px above the cell bottom, all FRONT view, soft painted, warm, calm. Nothing frightening, no text.**
Row 1 (y 0 to 212):
- stall [2,2,240,200]: the baker's cart, 120 x 100 units: wooden cart with a striped bronze-and-cream awning, wheels, and a front shelf with a few loaves on it. Base on the ground.
- well [244,2,200,210]: a stone well with a small roof on two posts, a crank beam, a rope; 100 x 105 units. The mouth is an EMPTY dark ellipse centred at (0.50, 0.62) of the cell, 0.52 of the cell wide, 0.16 tall (the code draws water in it).
- lid [446,2,120,70]: a round wooden well lid with an iron handle, seen at a slight angle, 60 x 35 units.
- bucket [568,2,64,66]: a wooden bucket with a rope handle, 32 x 33 units.
- loaf [634,2,52,40]: one round golden loaf, 26 x 20 units.
- purse [688,2,60,56]: a small leather purse tied with a cord, 30 x 28 units.
- letter [750,2,84,60]: a folded sealed letter with a ribbon and a dark-red wax seal, 42 x 30 units.
- handbell [836,2,64,76]: a brass handbell with a wooden handle, 32 x 38 units.
Row 2 (y 214 to 420):
- scales-stand [2,214,80,200]: a tall slim bronze market-scales post on a round base, 40 x 100 units; a small hook at the top centre at (0.50, 0.04).
- scales-beam [84,214,220,100]: the balance beam with two hanging pans on chains, perfectly level and symmetric, 110 x 50 units; it hangs from its centre point at (0.50, 0.10) (the code rotates it).
- crate [306,214,110,100]: a porter's load: two grain sacks and a small wooden crate stacked, 55 x 50 units.
- podium [418,214,160,150]: the town crier's low wooden stand with a front rail and two steps, 80 x 75 units.
Everything else (water, bread flying, coins, dust, light on people, stars, spotlights, card frames) is code.

## 3. Characters
- **Kant (MUST), one pose sheet "kant", 4 columns x 1 row, cells 160 x 240 px (80 x 120 units), anchor (.5,.97), all facing RIGHT, on flat pure green.** Immanuel Kant at 45, a small slim man, calm and dignified, never comic: plain dark coat (#2A2A30) with a pale waistcoat, grey-white hair tied back, a slim walking cane, kind attentive eyes (match his trading card). The figure about 200 px = 100 units tall, centred at x 80 px, feet 6 px above the cell bottom. Poses:
  1. stand (cell 1): upright, cane planted at his side with one hand, other hand behind his back, looking ahead.
  2. stride (cell 2): mid-step of his daily walk, cane forward, upright.
  3. gesture (cell 3): standing, the free hand open and held out to his right (toward the square), as if saying "look".
  4. look (cell 4): standing upright, head raised, looking up at the sky, cane planted, a quiet look of wonder.
- Townsfolk: the shared folk sheet (not ordered). Wanderer: shared walk sheet, frame 0 (not ordered).

## 4. Plate (MUST, 1080 x 2340 WebP)
Königsberg at night from above (same layout as the city painting: river band across the middle, two bridges, cathedral, clock tower), every window and lane lit warm gold, the bridges outlined in light, a constellation of FIVE gold stars over it joined by thin gold lines in this order, at these places (fraction of the picture): (0.417, 0.218), (0.550, 0.159), (0.689, 0.203), (0.811, 0.141), (0.928, 0.215). Deep blue night sky, warm and still.

## 5. Constants the lead changes when the art arrives
`ART` (back, city, atl, kant, folk, walk, plate), `R` (atlas rects: stall well lid bucket loaf purse letter handbell stand beam crate podium), `KR` (Kant cells), `GROUND` (322), `CLOCK` (61,136, 26), `LAMPS` ((120,274), (342,274)), `KANT` (46, 428), `YOU` (128, 424), `OBJ` (object feet per scene), `FOLK` (people slots per scene), `STAR` (five constellation points), `MOUTH` (well mouth fractions), `RIVER` (470 to 520), `BRIDGE` (100, 250), `CARDY` (card tops 440, 514, 588), `COVER`. If the layout later moves by more than 30 units this file is corrected.

## Fitted (December 2026, the painted art is in)
- Back used: **v2** (`/home/claude/art/l4/proc/rule/v2/back.webp`, manifest `layer-back-v2`, by the lead's decision although the flag said failed; its ground line is fy 0.481). Shifted up the allowed 26 units: `BDY=-26`, so the layer is at y -52 (y = fy*832-52, x = fx*468-54). The same shift applies in the rise (`fit(back,..,60*ck+BDY)`).
- Files in `a/` (about 0.62 MB): `e694fe02...webp` back v2 (99 KB), `627c4c97...webp` city (145 KB), `571a030b...webp` plate (144 KB), `f1336783...webp` atl (64 KB, 1356 x 216, 12 sprites cut to their bounds and scaled to 2x game size), `f1c95dc7...png` kant (640 x 240, 4 cells of 160 x 240, figure 200 px, feet centred, anchor y .97, scale .5). A scratch re-composed back (v1 spliced) was made first and is not used (moved out of `a/`).
- Constants: GROUND 345, CLOCK [61,109,24], LAMPS [121,274] and [351,274] (the right lamp is half off the screen edge, its glow sits at the edge), STAR [150,150] [198,116] [236,146] [300,100] [334,140] (moved up: the spire stands at x 255-285, roofs begin at y 164), MOUTH [.5,.575,.5,.11] (the well mouth, drawn in code as an ellipse 42 x 14), RIVER [478,556], BRIDGE [40,311] with BRL (bridge light lines), CP south lights y 572-732, ARTY 182 (the artifact cue moved up from 236 so the stage banner band stays clear). KANT, YOU, the object and folk feet, CARDY and all rules are unchanged.
- Game sizes (units): stall 102.5x104, well 84.7x105, lid 60x29.3 (drawn at .75 when on the well mouth), bucket 27x38, loaf 26x18.8, purse 24.4x30, letter 42x32 (drawn at scale .65 of the 2x texture as before), handbell 21x38, scales stand 33x100, beam 100x60.6 (pivot .5,.06 at its ring), crate 60x47, podium 84x60. Kant 100 high.
- Weak points: (1) Kant's pose 1 (stand) has a browner coat than poses 2 to 4 (from the art); (2) the code stars and the plate stars sit in different places, so the last bloom second shows two faint constellations while the plate fades in (the plate's stars would land on the clock face if STAR followed them); (3) the clock tower roof and the spire tip are cut by the top of the screen; (4) the right lamp post is half out of the screen; (5) the cobbles are a plain painting, so a long idle player stands on flat ground; (6) the artifact cue at its new place was not photographed (last kit run had no shots); (7) the bloom shots in `rule.py` use a state without an outro, so the cards show in them (in play they are hidden).
- `rule.py` now writes review shots with `--mini-shots`: `rule_well_ok`, `rule_well_bad`, `rule_bread_ok`, `rule_bread_bad`, `rule_scales_means`, `rule_crier_means`, `rule_promise_ok`, `rule_star`, `rule_art1`, `rule_art2`, `rule_city_rise`, `rule_city_run`, `rule_city_join`, `rule_bloom_a/b/c`. No check changed, no position moved in the check file.
