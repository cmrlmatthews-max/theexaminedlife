# Art order: Be Water (water), Laozi, Level III, kit group p52

Tight cover (art/FRAMES-l1.md): each back painting is 9:16, shown 468 x 832 units, x -54..414, y -26..806. Camera fixed at (180,390). `fx = (x+54)/468`, `fy = (y+26)/832`.
Image quota: 6 images at most. Order: back 1 (must), sprites (must), Laozi poses (must), plate (must), back 2 (nice), back 3 (nice).
No near layer, no overlay layer. Water, wet cells, the green of the fields, the seed's glow and all mist drift are drawn in code. Paint the DRY land only.

## 1. Layers (back 1, back 2, back 3: far and play are one image)
Play grid, in code on top of the painting: 7 columns x 9 rows of 44 units, x 26..334, y 258..654 (cell (c,r) = x 26+44c, y 258+44r). The painted hillside must lie under it and stay calm there.
Common to all three back paintings (same positions in each, so the code keeps one layout):
- Dawn mist sky above. Soft gold dawn light from the upper right (about x 330, y 60), low contrast, pale jade-grey ambient (Misty Valleys).
- Far mountains: soft blue-jade silhouettes in mist, peaks between y 100 and y 190, their base fades into mist at the horizon, y = 236. Mist band y 180..250 (pale, very soft).
- The hillside slab: ONE calm earth face, warm ochre-brown with fine paper-like grain and a faint terrace feel, filling x 18..342, y 248..664. A thin worn stone lip along its top edge (y 248..258) and along its bottom edge (y 654..664). Inside the slab paint NO channels, steps, stones, rocks, plants, water or dark shapes: the code lays tiles, channels, stones and fields on it. Keep its tone mid and even (no strong light or dark patches).
- Left knoll for Laozi: a small mossy rock ledge, flat top surface at y = 214, x 10..124 (the rider stands on it, feet at x 64, y 214). Keep the sky above it (y 90..214, x 0..130) quiet. The knoll fades into mist underneath (y 214..250).
- Right ledge for the reset shell: a small flat rock ledge, top surface y = 206, x 290..346.
- Side strips (x -54..18 and x 342..414): the framing scenery of each place (below). Dark jade bamboo may stand here from the bottom up to y 300, never inside the slab or on the knoll.
- Foot of the hill, y 664..806: dim valley floor and paddies in mist, very low contrast (the ghost pad and buttons sit here). Nothing a player could mistake for a target.
- Ground line of the play space = the slab bottom, y 664. Horizon = y 236.
Per place:
- back 1 (Stage I, The Terraces) MUST: a rice-terrace valley; green stepped terraces glimpsed in the side strips and in the valley below, bamboo at the left and right edges.
- back 2 (Stage II, Carried) NICE: a wide bare brown field and a gentle green plain beyond, soft clouds of mist; fewer bamboo; side strips show tilled earth rows. If this is not ordered, back 1 is used for the stage.
- back 3 (Stage III, The Gorge) NICE: same slab, but dark soft rock cliffs rise in the side strips to y 120 on both sides (the gorge), a narrow sky gap between, mist rising from the gorge; the far mountains are lower and paler. If not ordered, back 1 is used.

## 2. Sprites (one sheet "sprites", MUST)
Flat MAGENTA ground (#FF00FF, no green in any object edge; the slips are green). 4 columns x 3 rows of 256 px cells (1024 x 768 px). One object per cell, centred, at least 24 px of ground around it, feet or base 8 px above the cell bottom. Painterly, soft shading, no hard black outline. Cool shadows. 10 objects, cells in this order (row by row), last two cells empty:
1. stone: a loose stone, rounded grey-tan river-worn boulder with a pale top; looks liftable. View 3/4 from the front. Game size 40 x 38.
2. bedrock: a dark slate-blue flat-topped block of solid rock with fine cracks and a flat edge; looks immovable, clearly different from the stone (darker, angular). View 3/4 from the front. Game size 44 x 44.
3. clay: a smooth orange-brown clay plug, slightly wet and soft, a few finger-marks. View 3/4 from the front. Game size 42 x 42.
4. seed: one pale golden-brown grain of rice with a tiny pointed tip, soft glow-free. View side. Game size 18 x 24.
5. boulder: a great round grey boulder, heavy, a little weathered, no moss. View 3/4 from the front. Game size 76 x 74.
6. shell: a pearl-cream spiral conch shell with a pale pink mouth. View 3/4. Game size 40 x 34.
7. spring: a small stone spout set in a rock lip with a thin clear trickle falling from it (the trickle short, 10 units). View 3/4 from the front. Game size 52 x 46.
8. slips: a bundle of bamboo slips (flat strips of pale yellow-green bamboo, tied with brown cord, a few ink marks). Lying flat. View top. Game size 60 x 38.
9. riverstone: a smooth pale river stone, rounded and worn, a faint pattern of rings. View 3/4. Game size 46 x 30.
10. bell: a small bronze buffalo bell, worn, a short leather strap on top. View side. Game size 34 x 44.

## 3. Characters
- Laozi riding his water buffalo (sheet "laozi", MUST). 4 poses in one row, each in a cell of 320 x 256 px (sheet 1280 x 256 px), flat MAGENTA ground, side view, all facing RIGHT, feet (hooves) at 0.96 of the cell height, figure centred. Rider and buffalo together are about 105 units tall at draw scale 0.40 (cell 320 x 256 px = 128 x 102 units). Laozi: white-haired, long white beard, pale robe, calm, eyes gently lowered, seated upright on the buffalo's back, hands in his sleeves. Dignified, never comic. The buffalo: dark grey, wide horns, a small bronze bell at its neck. No weapons.
  1. idle: buffalo standing, Laozi upright. 2. nod: same, Laozi's head bowed a little. 3. wade-a: buffalo walking, left foreleg lifted, head low. 4. wade-b: buffalo walking, right foreleg lifted, head low.
- Wanderer: shared sheets (walk frame 0 for the rare moments he is shown). He is not on screen in this game; he is the player's hand. No new Wanderer pose.

## 4. Plate (MUST)
1080 x 2340 WebP: green rice terraces in dawn mist, a river winding round a smooth stone in the middle of the stream, Laozi riding a water buffalo far off, small against the hills. Calm and dignified. Keep the main subject out of the top 6% and the bottom 5%.

## 5. Constants the lead changes when the art arrives (top of `mini/g/water.js`)
- `ART` map: back1, back2, back3, sp, lz, plate.
- `R` (tight rect of each sprite inside its own 256 px cell, px) and `GS` (game sizes) for the ten sprites.
- `LZ` (cell 320 x 256, scale .40, feet y fraction .96) and `LZP` (Laozi's feet position (64,214)); `SHELLP` (shell feet (318,206)).
- `GRID` = [26,258,44] (x, y, cell) only if a painting is made with a different slab; `COVER`.
