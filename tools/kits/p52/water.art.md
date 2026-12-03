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

## 6. Fit result (paintings wired in)
Files in `a/` (6, 0.63 MB): back1 `2e1866cbfe2bba5bdda280be66fc1db5.webp`, back2 `868ffb5b974fcf69bb2cfd77a7cd246d.webp`, back3 `996272789f0d230068a49edaa269ec46.webp`, sprite sheet `a2735317508be0f617b40da288b6143c.png` (re-packed: 4 x 3 cells of 160 px, each object at 2 x its game size, base 4 px above the cell bottom), Laozi `7cb665f9fc6a9a1ef75184209dfe4797.png` (as cut, 4 cells of 320 x 256), plate `39e1899b17100626b6e16e3a439ad87c.webp`.
Constants changed (top of `mini/g/water.js`; no rule code touched):
- `ART`: the six names above.
- `COVER` became `COVERS` per back: back 1 stays the tight cover [468,832,-54,-26]; backs 2 and 3 are [524,932,-82,-52] (1.12 x larger, 26 units higher), because their painted slab is shorter than ordered (bottom lip at fy 0.764-0.78, not 0.829) and would not hold a 9-row grid of 44-unit cells.
- `GY` 258 -> 262 (grid is now y 262-658; x 26-334 and cell 44 unchanged). The same grid sits on the slab of all three paintings; `tools/kits/p52/water.py` cell centres follow (CY).
- `LZP` became `LZPS` = [[64,204],[48,206],[56,208]] (feet on each painting's knoll); `LZW`, `LZE`, `LZ_SC` .40 unchanged.
- `SHP`/`SHH` became `SHPS` = [[318,224],[318,226],[342,234]] (shell on each painting's ledge) and a tap rectangle of 60 x 58 around it (`shellRect`); the kit tap (318,190) is inside it in every stage.
- `R` and `GS` re-measured for the new sheet (`SC` = 160 is the cell size); game sizes: stone 46x36, bedrock 46x31, clay 44x39, seed 16x37, boulder 80x75, shell 40x39, spring 54x45, slips 62x52, riverstone 52x40, bell 28x49.
Known weak points: in Stage III the painted ledge is a narrow rock tip at the right edge, so the shell sits on its very edge; the play grid's bottom row touches the bottom lip of the slab and the on-screen pad; the Laozi sheet has no bottom mist strip (cropped), so his hooves are crisp against the knoll.

## 7. Field polish (code only, no new art)
- Bed: one canvas per stage (308 x 396 units at 2 px), repainted when a stone is lifted. Four cell kinds (soil, channel bed, dry terrace, field) share a slab-wide soft vertical gradient, so same-kind neighbours join with no seam; each cell adds two soft mottling blobs and 30-60 seeded speckles or short strokes chosen by a hash of the cell (3 variants per kind); soft light top edge and dark lower edge only where two kinds meet (shadow under the soil lip, sandy lip on the bed). The dash and chevron marks and the hard dark frame are gone; a soft inner shadow lies along the slab edge.
- Water: each rect .85 alpha; a smooth gradient by depth over six cells (no row steps), soft surface band with two small glints (still under Reduce Motion), soft shadow where it meets a wall; a falling stream is a feathered ribbon with two thin streaks, foam dots where it lands; paddies on terraces get the same treatment.
- Tufts: three irregular variants of 2-3 strokes.
- Shell in Stage III now rests on the slab's top edge at (332,257) (fully on screen); the tap rectangle is 60 x 58 at (x-30, y-54) for every stage.
- No rule, time, cell size or lantern result changed.
