# Art order: Sounding the Idols (idols), Level I

Fixed camera (180,390), tight cover (FRAMES-l1.md): each layer is a 9:16 painting shown at 468 x 832 units, x from -54, y from -26.
Image fraction to units: x = fx*468 - 54, y = fy*832 - 26. Code line is in `build` (constant `COVER`). Storm palette: plum, crimson, slate, gold; key light high right; cool shadows.

## 1. Layers (1280 x 2200 px WebP, under 700 KB each; far has no alpha)
- far (0.15): storm sky, gold horizon band at about y 350-362. Keep `a/34867c01...` usable.
- mid (0.45): ruined temple and far cliffs, all above y 300 (they may stand behind the floor edge).
- pa (play, Stages I and II): stone floor, far edge at y 350, runs off the bottom. A slightly worn lighter band along y 560-630 (plinth row and procession path). No plinths, no litters, no idols painted in.
- pb (play, Stage III, crossfades over pa): the clearing, same floor edge y 350, a low grassy rise around x 285, y 560-640 for the tablet. Nothing the player touches.
- near (1.35): broken columns only at x < 40 and x > 320 (dark, simple, tops near y 190-200), soft dark bottom below y 690. The middle stays clear.

## 2. Sprites (game size in units; atlas rect = twice that in px; set `R` x,y when packed)
- idols, 6 kinds x plain and gilded, 60 x 85, feet at bottom centre (anchor .5,1): wealth (coins), fame (laurel, star), comfort (cushion), crowd (three heads), duty (scroll), clay (plain). Plain = stone (Stage I). Gilded = gold paint, all alike (Stage II). The game cuts the left and right half of each idol for the break (broken halves need no art; a painted pair may replace it).
- plinth 76 x 30 (feet on y 590, idol stands 26 units above).
- litter 100 x 28 (deck with two poles; deck centre y 554, idol feet y 544).
- hammer 56 x 56 (handle end at .2,.9 is the grip). Page 36 x 44. Feather 18 x 54.
- statue pieces (rigid, facing front, the Wanderer in gilded stone): head 64x70, shoulders 140x44, chest 100x150, lhand 40x50 (holds the lantern), rhand 40x50 (grips the staff), base 140x120. Centres: head (180,262), shoulders (180,322), chest (180,423), lhand (124,452), rhand (236,452), base (180,560). Base on y 620, head top near y 227.
- tablet 120 x 210 (feet y 610, centre x 285), blank, with a lit state by tint; three sockets 44 x 44 at (252,478), (318,478), (285,553).
- stone shard 22 x 16 (rubble).
- Effects (small sheets): stone shards, gold ring, crack shimmer, grey dust (the toolkit presets stand in).

## 3. Characters
- Nietzsche: idle loop (16) and nod (12), 100 units tall, stands at (34,590) facing right, Stage III and bloom only.
- Bearers: the two pale-grey townsfolk walk sheets (man, woman) from The Leap, 66 units tall, feet on y 590, at x -46 and +46 of each litter, walking to the right. Set `BEAR_H` and the 0.45 scale when the sheets arrive.
- Eagle: video frames, land 16 (perch at about (279,396) on the tablet top; the game draws a code eagle now). Faces left when it lands.

## 4. Plate
The lit tablet on its hill at dawn, the eagle above, broken gilded idols half hidden in the grass.

## 5. Constants the lead changes when the art arrives
`ART`, `R` (atlas rects), `COVER`, `ROW_Y`, `PLINTH_X`, `PLINTH_H`, `IDOL_W/H`, `DECK_Y`, `LIT_FEET`, `REACH_Y`, `BEAR_DX`, `BEAR_H`, `PC` (piece centres and sizes), `TAB`, `SOCK`, `TRAY`, `NIET`. Procession: `SLOT` 120 units, `SLOT_T` 4 s, 7 slots, spot (180,590).

## 6. Fitted (final)
Files in `a/` (6, 0.74 MB; far sky reused, bearer sheets shared): mid `ba117d24...`, play `9f68a727...` (pa and pb), near `be7b35fe...` (tint 0x8C84A0 in code), plate `33ae42cc...`, atlas `940c1127...` (idols, pieces, tablet, hammer, litter, rubble, shards, eagle, feather, page; rects in `R`), Nietzsche sheet `0a8c6426...` (3 cells 80x224: idle, nod, look; scale .446). Layout: columns at x 61 and 295; Stage I two rows `S1`; Stage II spot (180,590), litter deck 550; Stage III statue left (`PC`, head top 332, base 650), tablet right `TAB` with sockets `SOCK`, tray `TRAY`, rubble on the ground at y 640; eagle perch `EP`; Nietzsche per stage `NIET` (84,628 / 84,445 small / 222,463 facing left).
