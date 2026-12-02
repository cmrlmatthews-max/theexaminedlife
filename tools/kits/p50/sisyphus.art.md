# Sisyphus's Hill: art order (sisyphus, camus, Level I)

Fixed camera (180,390), tight cover (art/FRAMES-l1.md): every layer is a 9:16 painting shown at 468 x 832 units, x -54..414, y -26..806. Image fraction to units: x = fx*468-54, y = fy*832-26.

## 1. Layers (far, mid, play, near)
- far (0.15): the night storm sky (the existing storm sky may be reused). Gold horizon band at y 330-362.
- dawn (0.15, same size, crossfades over far): the same sky at sunrise, gold and rose, sun glow upper right near (340, 60). Must match the far layer's horizon.
- mid (0.45): the sea behind the hill, horizon at y = 330, sea from y 330 down to about y 480 on the left; far headlands. Nothing on the path.
- play (1.00): the hill and its path. Hill silhouette on the right and below; the path rises from the lower left (-20, 690) to the summit at (300, 150) in a gentle S. Keep the path 20 units wide and clear of detail (no rocks on it). The hill top edge sits about 36 units above the path. Path polyline (design units): (-20,690) (60,672) (140,648) (212,604) (236,548) (196,498) (130,462) (108,408) (150,356) (222,318) (274,262) (288,205) (300,150).
- near (1.35): dark rocks and grass framing the left and right edges and the bottom; mostly transparent; nothing near the path or the summit; keep the lower-left corner (the ghost pad) quiet.

## 2. Sprites (game size in units)
- boulder: 52 x 52, one painted sphere, no baked light (code rolls the texture and adds a fixed light overlay; a gold tint for the bloom).
- flower 44x44, boat 56x44, bird 56x40, gull 56x40, lizard on a warm stone 52x34, friend who waves 36x64 (12 wave frames), ball 26x26 and 32x32, glove 44x40, notebook open 52x40, chip of the boulder 40x34, path lantern 30x44 (lit, with its own glow), petal of light 22x22.
- Kids: two children, about 55 high, at (330,468) and (346,482); kick and run (12 frames each), facing left.
- Smile meter: glass pill, 200 x 56, centre (180, 70), 22 petal slots on a curve (spacing 8.4, depth 14).

## 3. Characters
- Wanderer (about 90 high, feet on the path): push (16 loop, facing uphill), walk down (shared walk sheet, facing downhill), sit (8, at the summit, smiling), kick (8). Idle uses walk frame 0.
- Camus: idle at the summit and smile (12). (Not used in play yet; the code has no Camus on screen. Optional.)

## 4. Plate
The Wanderer seated on the summit at sunrise, the gold boulder far below at the foot, lanterns down the path.

## 5. Constants the lead changes when the art arrives
`PATH` (traced polyline), `COVER`, `HORIZON`, `BOT`, `KID`, `METER`, `BR` (boulder radius), `CLIP` (hero clip names), `U2` (Stage II moment positions along the path), `MX` (side offset of Stage II moments), `ART` (add keys far, dawn, mid, play, near, plate, walk, and sprite sheets; the code draws each sprite from `TEX` until then).
