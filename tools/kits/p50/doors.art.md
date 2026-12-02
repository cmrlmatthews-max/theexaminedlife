# Art order: The Round Room (doors), Level I, group p50
Frame: /home/claude/art/FRAMES-l1.md (tight cover). Each layer is a 9:16 image shown at 468 x 832 units, x -54..414, y -26..806. Camera fixed at (180, 390). Image fraction to units: x = fx*468-54, y = fy*832-26. Seen from above.
Room (units, the Constants at the top of `mini/g/doors.js`): centre C = (180, 410); floor radius 150; wall ring 150 to 172; eight doors on the ring every 45 degrees, first at the top (door centre radius 161, angle = -90 + 45k); floor window = disc of radius 62 at C, 8 panes (pane i centred on the angle of door i), hub radius 12. Moved from the frame: the mirror sits in the wall at the upper left, centre (100, 240), 84 x 50; the spectacles ledge at (116, 270); the tray lands at (142, 290); the town enters through an archway in the wall at 67.5 degrees (between doors 3 and 4); the herald stands by the mirror at (150, 306) at the end.

## 1. Layers
- far (0.15): dark storm sky and cliffs outside the wall, plum/slate, faint gold glow low (horizon band near y 362). No room.
- mid (0.45): the wall's upper rim, a stone ring from radius 172 to 192 around C, darker outside; no doors.
- play (1.00): the floor and wall from above. Round stone floor (radius 150, cool plum-grey, soft tile rings), wall ring 150-172 (slate blocks), eight dark door alcoves on the ring at the angles above (about 62 x 38 units each), the archway notch at 67.5 degrees, the EMPTY stained-glass window at the centre (8 dim panes, lead lines, gold rim radius 62, gold hub), a small stone ledge at (116, 270). No items, no doors leaves, no mirror (all sprites).
- near (1.35): mostly transparent; dark corner vignette and four hanging lamps with warm glow at (40,120), (320,120), (14,410), (346,410). Nothing over the room's middle or the lower third.

## 2. Sprites (atlas "atl"; rect px, game size = rect / 2; rects in constant R)
- items 64 x 64 (32 units): lantern, book, spade, flute, bread, compass, paintbrush, rope; plus sash, apron, medal (small icons).
- doors 112 x 64 (56 x 32 units), the doorway opening faces the +y side (toward the room centre): door-shut, door-open (warm light inside), door-grey, door-waiter (apron hanging in the doorway), door-medal (gold), door-sash (sash across), door-barred (planks).
- tray 96 x 96 (round café tray, one cup); specs 96 x 48 (round spectacles); mirror-off and mirror-on 192 x 112 (96 x 56 units, gold frame; the code draws the figure on it).
- Window overlays are drawn by code (pane fills, item icons, stock pattern of gold arcs on grey, grey pane). Later art may add 8 pane overlays.

## 3. Characters (seen from above, facing right (+x), the code rotates them)
- Wanderer: fig-wanderer, one still 96 x 96 px cell, 48 units (shoulders about 30 wide), plum cloak, gold scarf, hair from above. Later: 12-frame walk from above (same cell size).
- Townsfolk: fig-town, pale cloaks, 96 x 96 px cell, 48 units; the code tints six copies. Later: 12-frame walk.
- Herald: fig-herald, gold cape and wide hat, 96 x 96 px cell.

## 4. Plate
1080 x 2340 WebP: the stained-glass figure with many small held things (lantern, book, spade, flute, bread, compass, brush, rope), lit from below, the Wanderer's shadow on it.

## 5. Constants the lead changes when art arrives
`C`, `RF`, `RW`, `WINR`, `WINI`, `PANER`, `TRP`, `DOORR`, `ITR`, `MIR`, `LEDGE`, `TRAYP`, `HERO_MIR`, `TOWN_A`, `COV`, `R` (atlas rects), and `ART` (add keys far, mid, play, near, atl, plate; keep the key names).

## Update (fit, December 2)
Painted art is wired in (`ART` in `mini/g/doors.js`: far, play, near, atl, wanderer, townsfolk, sartre; plate still the stand-in; add `plate:"<md5>.webp"` when painted). Final numbers: centre (180, 410); floor radius 145; wall ring 145-166; doors at ring radius 150, trigger point radius 130, items at radius 118; window 160 units across (radius 80), panes turned to their places; mirror (115, 252) 36 x 68; spectacles (115, 288); tray lands (112, 356); herald ends (228, 312). Sartre stands at (142, 338), about 44 x 66 units, poses idle / gesture / nod (one row of 3 cells, 190 x 170 px, feet at bottom centre). Characters are painted side views: flipped left or right to face their way (`NAT`), not turned. The Wanderer sheet is `ART.wanderer` with `CHS.wanderer` (4 cells of 170 x 160 px, idle = cell 3); swap the steeper top-down sheet there. The mid layer is no longer used.
