# cages (Open Together): art order. Fixed camera (180, 390), tight cover (FRAMES-l1.md): each layer is a 9:16 image shown at 468 x 832 units, x -54, y -26. Image fraction to units: x = fx*468-54, y = fy*832-26. Land l1 (plum, crimson, slate, gold). High three-quarter view, like a board.

## 1. Layers
- far (0.15): storm-cleared night sky, the gold horizon band at about y 362 (the existing storm far sky may be reused).
- mid (0.45): plaza buildings, y 220 to 400 (shuttered, a few lit windows), ending in a low wall at y 396 to 406.
- play (1.00): plaza floor fills y > 400 (stone, plum and slate, perspective paving, a worn ring or medallion centred (180, 555) about 240 x 190). Behind the floor, the great gate arch at the top centre: stone arch x 110 to 250, y 250 to 410, the leaves stand in it. Nothing that looks like a cage or a button on the floor.
- near (1.35): dark lamp posts framing x < 40 and x > 320, y 220 to 650 (mostly transparent); keep y > 660 corners empty.

## 2. Sprites (game size in units; prop sheet "atl", rects R in the game file are placeholders, size = rect / 2)
- cage-shut 56 x 64 (bars over a dark open middle so the person shows; ring on top, base plate); cage-open 56 x 64 (door swung right).
- mine-shut 76 x 84 and mine-open 76 x 84: your cage (the Wanderer stands in it), with a small shelf above it.
- tag 84 x 42: blank parchment label on a string (the text is drawn in code).
- gate-l 70 x 160 (hinge at x 110) and gate-r 70 x 160 (hinge at x 250): arch-topped leaves, they narrow to a sliver when open. lock 48 x 56: gold padlock, fixed at (180, 352). rope 10 x 288: hangs from the lock (180, 352) to (180, 640), stretched by code.
- folk 24 x 40 (crowd stand-in, tinted by code); book 22 x 18; keys 36 x 36 (a ring with nine keys); rosary 30 x 30; bird 28 x 20 (stained glass, tinted by code); glow 64 x 64 (soft gold disc).
- Chains and golden threads are drawn in code (the chain link may become a tiled sprite later).

## 3. Characters
- Beauvoir (thinker, 98 units, faces left): idle loop (16 frames, sheet "bidle" 6 x 3), nod (12 frames, "bnod" 6 x 2, used in the bloom). Stands at (318, 412) in every stage.
- Wanderer 60 units: walk frame 0 for idle (sheet "walk"). In the centre cage (180, 555) in Stage I, then steps out; at (180, 712) in Stages II and III.
- Folk (sheet "folk", 6 x 6 cells of 119 x 200, 0.3 scale, anchor (0.5, 0.99)): frames 0-11 wait, 12-23 freed (steps out), 24-35 cheer. Six Stage I folk, nine Stage II folk (same sheet, recoloured by code), four Stage III folk; 19 in all. A pull loop (16 frames) is optional; code leans the figures now.

## 4. Plate
The great gate open at dawn, a crowd of freed people walking through together, threads of gold between their hands, stained-glass birds above.

## 5. Constants the lead changes when the art arrives
`ART`, `R` (atlas rects), `COVER`; positions `RC`, `RR` (Stage I ring: centre (180, 545), radii 118 x 96), `S2X`, `S2Y` (Stage II: x 70, 180, 290; y 460, 545, 630), `POS3` (Stage III cages and lock), `GATE`, `GATE_C`, `ROPE`, `BV` (Beauvoir), `HERO_H`, `SLX`, `SLY` (crowd slots), `HOLD` (rope hold zone x 90-270, y 300-660), `BOOK`, `KEYS`, `ROSARY`, `CHEER`, `CHEER_Y`, `CAGE_W`, `CAGE_H`, `MINE`, `TINTS`.
