# Art order: Two Lights, One Window (lights), Level IV, group p53
Budget: 5 new images (limit 6). back 1 = MUST, back 2 = MUST, sprites = MUST, plate = MUST, poses = NICE (the stand-in thinker works without it).
Frame: /home/claude/art/FRAMES-l1.md, "The tight cover". Each back painting is 9:16, shown at 468 x 832 units (x -54..414, y -26..806), camera fixed at (180, 390). Image fraction to units: x = fx*468-54, y = fy*832-26 (units to fraction: fx = (x+54)/468, fy = (y+26)/832).
Palette (Level IV): bronze #A0612E, amber #E0A040, deep blue #1E2E55. A calm stone church, deep-blue cool shadows, warm amber accents. No people, no statues of figures, no crosses or saints in the glass: light, geometry and plants only.
Everything the player taps or reads is a code sprite or code drawing. The paintings are scenery only. The beams, the grid lines, the coloured light and the glass in the rings are drawn by code.

## 1. Layers (two back paintings; far, mid and play are ONE image each, the camera never moves)
### back 1 (Stages I and II): the nave seen from a high three-quarter view, chancel at the top, altar at the top centre
- Top band y 44..196: the far chancel wall in deep blue stone with THREE tall pointed (lancet) windows, centred x 70, 180, 290, each about 56 wide, y 54..188, filled with dim blue glass (plain, no figures, no pattern with figures). A little geometric tracery above them is fine.
- Wall base line (wall meets chancel floor): y = 196 (fy 0.267).
- Chancel floor y 196..250: warm grey-blue stone, two low steps across the full width. The ALTAR stands on it at the centre: a plain stone table, cloth in cream with a bronze edge, 70 wide, centre x = 180, top at y = 226, front foot at y = 246. Nothing standing on the altar (the lamp is a sprite). Left of the altar, x 20..130, keep the chancel floor clear and plain: the thinker stands there with his feet at y = 212. Keep y 210..250 under him free of objects.
- KEY LINE (chancel step edge, where the nave floor starts): y = 250 (fy 0.3317), full width.
- Nave floor y 250..806: ONE plain, softly mottled slate-blue stone floor, no tile joints, no grid, no marks, no patterns (code draws the 44-unit grid and slab seams). Calm amber light pooling softly in the centre, cool blue in the corners. KEEP 40 UNITS OF FREE SPACE under the key line: y 250..290 is plain floor, no steps, no carved band, no shadow stripe.
- Side aisles: the nave floor is clean between x 26 and 334 (the play grid is 7 columns x 8 rows of 44 units: x 26..334, y 250..602). Outside it, x < 22 and x > 338, paint the arcade: two thick round stone columns at the left edge (centre x about 6, from y 150 to 806) and two at the right edge (centre x about 354), with a little amber light on their inner sides. Keep x 26..334, y 250..620 free of any column, shadow or object.
- Lower part y 620..806: floor continues, a darker cool vignette toward the bottom (the ghost pad and A/B buttons sit here). Nothing to read down there.
- Where the key line may come back lower: if the painted step edge lands at y 292 to 333 instead of 250, the lead moves the picture up by constant (COV y). Do not paint anything essential below y 700.

### back 2 (Stage III): the rose window close-up, deep blue and amber
- The great ROSE WINDOW, centred at (180, 282) (fx 0.5, fy 0.370), outer stone frame radius 160 (x 20..340, y 122..442). Inside the frame: dark blue stone tracery that fills the whole circle with the glass EMPTY: a deep dim blue-black glass, no coloured panes, no figures. At the centre a round carved rosette (radius 36 units, bronze and stone) with a small round dark hub. The three rotating rings (sprites) lie over the circle, so paint only: the outer frame (radius 150..160), a faint stone backing disc inside it, and the centre rosette. No spokes beyond the rosette.
- Above the window y 44..122: plain wall stone, a pointed arch top. Left and right of the circle: plain wall with a slim column each side (x about -10..18 and 342..370).
- Below the window: the chancel wall base at y = 520, the ALTAR in front of it: a stone table, cream cloth with bronze edge, centre x = 180, 130 wide (x 115..245), TOP SURFACE LINE y = 540 (KEY LINE, fy 0.680), front face y 540..588, plain. Nothing on it (three candles are sprites at x 150, 180, 210 standing on y = 540). KEEP 40 UNITS FREE under the altar top: the front face y 540..588 has no carving or ornament.
- Floor in front y 588..806: plain slate-blue stone, no joints, a darker vignette toward the bottom. The thinker stands at left of the altar at (96, 596): keep x 40..140, y 480..600 plain wall and floor.
- Keep x 20..340, y 122..442 as the only busy area. Nothing painted in the lower corners below y 620.

## 2. Sprites (one sheet "atl", flat pure green #00FF00 background, 4 px gap between objects; rect px, game size = rect / 2)
Style: painted, soft shading, deep-blue shadows, amber highlights, no hard black outlines. Seen from above and slightly in front (three-quarter), centred in their rect. 12 objects:
- mirror 80 x 80 px (40 x 40 units): a stone-footed brass-framed mirror slab standing diagonally, drawn as "/" (from lower left to upper right); the glass is silver-blue and clean. The code rotates it 90 degrees to make "\".
- block 80 x 80 (40 x 40): the OBJECTION BLOCK: a heavy plain grey stone cube, cool grey, a faint carved square on the top, no letters, no symbols, no faces.
- blockLit 80 x 80 (40 x 40): the same block opened to light: cracks glowing warm gold, the top bright, a little amber glow spilling at the sides.
- screen 616 x 56 (308 x 28): the carved STONE SCREEN seen from the front, a low horizontal wall of pale stone with pierced geometric and leaf tracery (diamonds and leaf shapes, open holes you can see through), flat top; the left and right ends square, so it spans the nave x 26..334.
- pane 80 x 80 (40 x 40): a square of pale NEUTRAL clear glass in a thin lead frame on a small stone base (almost white, a faint cool tint only), because the code tints it red, blue, green or violet.
- lamp 72 x 108 (36 x 54): a tall bronze LAMP stand with a small glass cup on top, UNLIT (no flame), base at the bottom centre. The code adds the flame and glow.
- candle 32 x 80 (16 x 40): one slim cream CANDLE in a small bronze holder, UNLIT, base at the bottom centre. The game draws three.
- summa 112 x 88 (56 x 44): a large open book (parchment, simple lines of script that cannot be read, the right pages blank) lying on a small wooden lectern, seen from the front and above.
- ox 112 x 80 (56 x 40): a small SCULPTED STONE OX, standing calmly, side view facing right, worn smooth, pale grey stone with a warm light on the back. A kind face. No decoration.
- ringA 600 x 600 (300 x 300 units): the OUTER RING of the rose window: a flat stone ring, outer radius 150 units (300 px), inner radius 108 units (216 px), the ring is solid carved stone all the way round with sixteen EQUAL carved leaf or petal bays (no holes, no gaps), centred in the rect, deep-blue stone with bronze edges, even in all directions (16-fold symmetry, so rotating it by 22.5 degrees looks identical).
- ringB 424 x 424 (212 x 212): the MIDDLE RING: solid stone, outer radius 106 (212 px), inner radius 72 (144 px), sixteen equal bays, same style, 16-fold symmetric.
- ringC 280 x 280 (140 x 140): the INNER RING: solid stone, outer radius 70 (140 px), inner radius 38 (76 px), sixteen equal bays, same style, 16-fold symmetric.
Sheet layout (rects px, constant R in mini/g/lights.js): ringA [2,2,600,600], ringB [606,2,424,424], ringC [1034,2,280,280], mirror [1318,2,80,80], block [1402,2,80,80], blockLit [1486,2,80,80], pane [1570,2,80,80], candle [1654,2,32,80], lamp [1690,2,72,108], summa [1766,2,112,88], ox [1882,2,112,80], screen [2,612,616,56]. Sheet size 2048 x 700 px. If the painter lays it out differently the lead edits R.

## 3. Characters
- Wanderer: not drawn in this game (nothing needs him). No new Wanderer pose ordered.
- Aquinas (pose sheet "aq", NICE): 4 cells in one row, each 160 x 220 px (80 x 110 units), figure about 200 px tall (100 units), feet at the bottom centre of the cell, all facing right (+x; the code flips), flat pure green background. A broad, quiet man in a plain white tunic with a black cloak and hood down (Dominican style), calm, dignified, a soft round face with a gentle closed mouth, no comedy. Cells: 0 idle (standing, hands folded in his sleeves); 1 gesture (his right hand open and held out toward the right, palm up, as if offering a thought); 2 nod (head bowed a little, eyes lowered, hands folded); 3 lookup (face lifted, looking up at the window, hands together at the chest). Idle scale: the code draws the figure at 0.5 (cell px / 2).

## 4. Plate
1080 x 2340 WebP: the inside of a great church at the moment of the bloom: the rose window blazing in colour at the top (many panes of amber, rose, blue and green glass), a gold beam falling from the top and a silver beam from the left, meeting at a stone altar with three lit candles at the bottom centre, coloured light pooling on the stone floor, dust turning in the beams, a calm figure in white and black standing quietly by the altar with his face lifted. No crosses, no saints, no faces in the glass.

## 5. Constants the lead changes when art arrives
`ART` (add keys back1, back2, atl, aq, plate; keep the names), `COV1` and `COV2` (cover node size and position of each back painting), `R` (atlas rects), `AQ_CELL` and `AQ` (pose sheet cell size, clips and scale), `THK` (thinker feet in Stages I, II) and `THK3` (Stage III), `GX0`, `GY0` (grid corner 26, 250), `ALT_Y` (altar lamp y), `RWIN` (rose window centre and ring radii), `ALT3` (candle row y 540).
