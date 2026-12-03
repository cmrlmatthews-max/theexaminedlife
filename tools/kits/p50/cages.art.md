# cages (Open Together): art order, as built. Fixed camera (180, 390), tight cover (FRAMES-l1.md): each layer is a 9:16 image shown at 468 x 832 units, x -54, y -26. Image fraction to units: x = fx*468-54, y = fy*832-26. Land l1 (plum, crimson, slate, gold). High three-quarter view, like a board.

## 1. Layers (two painted layers; rope and glow are code)
- back (depth 0.45): one painting with sky, plaza buildings (y 220-400), low wall, and the plaza floor (y > 400). Worn ring medallion centred (180, 523), radii 118 x 96. Great gate arch at the top centre: stone arch x 140-220, y 262-390, centre (180, 326). Nothing that looks like a cage or button on the floor.
- near (depth 1.35): lamp posts framing x < 40 and x > 320 (transparent elsewhere), re-keyed fringe (no green or purple halo). Lower corners (y > 660) empty.

## 2. Sprites (game size in units; prop sheet "atl", 12 objects; size = rect / 2)
- cage-shut 47 x 72, cage-open 66 x 72 (bars over a dark open middle so the person shows; door swings right).
- mine-shut 85 x 104, mine-open 107 x 104: your cage (the Wanderer stands in it).
- tag 84 x 61: blank parchment label on a string (text drawn in code).
- gate-l, gate-r 40 x 128 each: arch-topped leaves, hinged at x 140 and x 220; they narrow to a sliver when open. lock 48 x 56 at (180, 352). Rope from (180, 352) to (180, 640), code only.
- book 30 x 22 at (180, 467) (Stage II shelf at (212, 580) after use); keys 40 x 40 at (180, 540); rosary 36 x 24 at (130, 372); bird 30 x 30 (stained glass, tinted by code); glow soft gold disc, code only.

## 3. Positions
- Stage I ring: centre (180, 523), radii 118 x 96, six cages.
- Stage II: nine cages, columns x 70 / 180 / 290, rows y 450 / 532 / 614.
- Stage III: four cages at (64,450), (128,495), (232,495), (296,450); lock at (180, 352); crowd slots at x 180 +/- 26, 52, 78, 104 on rows y 624 / 600 / 576; rope hold zone x 90-270, y 300-660.

## 4. Characters
- Beauvoir 98 units tall (sheet "bv", 3 cells of 96 x 240: idle, idle B, nod), at (318, 412) in every stage.
- Wanderer: shared walk sheet; in the centre cage in Stage I, then at the bottom (hero height 66).
- Folk 56 units tall (sheet "folk", 6 cells of 80 x 130: man and woman times stand, cheer, pull; anchor (0.5, 0.97); recoloured by code). Six in Stage I, nine in Stage II, up to 19 pulling in Stage III.

## 5. Plate
The great gate open at dawn, a crowd of freed people walking through together, threads of gold between their hands, stained-glass birds above.

## 6. Constants the lead changes if art moves
`ART`, `R`, `RC`, `RR`, `S2X`, `S2Y`, `POS3`, `GATE`, `GATE_C`, `ROPE`, `BV`, `HERO_H`, `SLX`, `SLY`, `HOLD`, `BOOK`, `KEYS`, `ROSARY`, `CHEER`, `CHEER_Y`, `CAGE_W`, `CAGE_H`, `MINE`.
