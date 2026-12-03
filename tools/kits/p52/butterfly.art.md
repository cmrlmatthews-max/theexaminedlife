# Art order: Butterfly Dream (butterfly), Level III, group p52
Frame: /home/claude/art/FRAMES-l1.md, "The tight cover": each back painting is a 9:16 image shown at 468 x 832 units, x -54..414, y -26..806. Camera fixed at (180, 390). Image fraction to units: x = fx*468-54, y = fy*832-26.
Land: Misty Valleys (jade #4F7E3E, ink #15171A, soft gold #E8C873, pale jade grey mist). A quiet spring garden. Soft painted look, no hard outlines. Cool shadows.
View of the WHOLE game: a garden seen from slightly above (3/4 from the south, about 45 degrees). Ground is a flat plane; every object stands on its cell and shows its front face and a thin top. Figures stand upright, drawn side-on or front-on (no top-down figures).
Grid (the play field, all stages): 12 columns x 15 rows of square cells, 28 units each. Column c spans x = 12+28c .. 40+28c. Row r spans y = 168+28r .. 196+28r. So the field is x 12..348, y 168..588. Cell centre = (26+28c, 182+28r).
Do NOT paint any object that the player touches (lever, gate, hedge, pier, flowers, plank bridge, knife, pot). Paint only the scenery below. No figures, no text, no magenta in the back paintings. Keep the lower part (y 600 to 806) calm, dark-soft and empty (the ghost pad and A/B buttons sit there). Keep the left and right edges (x < 12 and x > 348) as soft hedge or blossom.
Images ordered: 6 at most. Back 1, back 2, back 3, sprites, forms: must. Plate: nice.

## 1. Layers (far and play are ONE image per stage; the camera is fixed; no near layer)
- back 1 (must; Stage I "Two Worlds"; the garden). Top strip y 44..168: a quiet terrace with a low stone wall at y about 166, soft hills and mist behind, an old blossoming peach tree at the left (canopy centred about (70,100)), flagstone terrace floor x 230..360 where a figure stands with his feet at about (306,160). Field (y 168..588): spring lawn with a faint winding flagstone path. A STREAM across the full width, rows 3-4: y 252..308, calm blue-green water, mossy banks, reeds at the edges (no bridge; no flowers). A low stone garden WALL across the full width, row 7: y 364..392, mossy stone with ivy, with ONE EMPTY OPENING (no gate) exactly at column 6: x 180..208. Everything else plain lawn. Lawn rows 0-2 (y 168..252) clear and open (the stage banner covers y 215..245).
- back 2 (must; Stage II "Following the Gaps"; the cloud gap). Same terrace look at the top strip, but with no tree. Rows 0-2 (y 168..252): a small walled stone courtyard (paved floor, warm), open to the view. A stone WALL across the full width, row 3: y 252..280, with ONE EMPTY OPENING at column 6: x 180..208. Rows 4-6 (y 280..364): lawn room. A wide GAP across the full width, rows 7-10: y 364..476: the garden ground simply ends and falls away into soft cloud and mist (pale jade grey, a little gold light below), with the cliff edges of the lawn at y 364 and y 476 (soft, no spikes, nothing frightening). Rows 11-14 (y 476..588): lawn room with a small flagstone circle at columns 1-3, rows 12-14.
- back 3 (must; Stage III "The River Hao"). Top strip y 44..168: soft hills and mist, the crown of an OLD GNARLED TREE in spring blossom, its canopy spanning x 80..300 and y 50..190, trunk base at about (180,205) with big roots into water. A RIVER column: water x 152..208 (columns 5-6) from y 588 up to y 252, widening into a round POOL under the tree roots at x 124..236, y 224..280 (rows 2-3). Calm water, light ripples, reeds. Left bank (columns 0-4) and right bank (columns 7-11): spring lawn, flowers, a small flat stone near (60,520). Nothing else. Rows 1-2 (y 196..252) must stay open water and roots, no flowers on the surface (the banner covers y 215..245).
- far / mid / near: none. (The code draws the butterfly world as a colour-shifted copy of the back image, the flower bridges, wind petals and mist.)

## 2. Sprites (ONE sheet, key "spr", flat pure MAGENTA #FF00FF ground, no shadows on the ground; 12 objects in a grid of 4 columns x 3 rows, each centred in its own cell of 256 x 256 px (sheet 1024 x 768 px); game size = drawn px / 2, so draw each object about 2 px per unit, centred in its cell). View: 3/4 from the south, front face visible.
Name, game size in units, what it shows:
1. hedge, 30 x 32: one square block of dense spring-green hedge, leafy top, front face, a few tiny white flowers. Must tile left to right.
2. lever-up, 24 x 36: a small stone pedestal with a wooden lever standing upright (handle toward the viewer).
3. lever-down, 24 x 36: the same pedestal, lever pulled forward and down.
4. gate-closed, 30 x 44: a wooden garden gate between two stone posts, closed.
5. gate-open, 30 x 44: the same gate, both leaves swung open (see through).
6. watergate-closed, 56 x 44: a wooden sluice gate across a river, two cells wide (56), planks lowered, water held behind.
7. watergate-open, 56 x 44: the same sluice, planks raised, water passing.
8. pier, 56 x 40: a flat stone slab, two cells wide, mossy edges, flat top surface wide enough to stand on, front face shows the stone.
9. flower, 28 x 24: one large lotus-like flower pad, pale pink and violet, soft glow (it is the butterfly world's bridge piece).
10. plank-bridge, 62 x 40: a short wooden plank footbridge with low rails, two cells wide (56) plus 3 units of bank at each end, planks run left to right.
11. knife-block, 36 x 36: a small chopping block of old wood with a thin, long, bright kitchen knife lying across it, its edge shining.
12. clay-pot, 28 x 30: a small round clay pot, its side worn smooth and its rim a little scuffed, warm clay colour.
Mark all as must.

## 3. Characters (ONE sheet, key "frm", flat pure MAGENTA ground, grid of 6 columns x 2 rows, each cell 192 x 240 px; sheet 1152 x 480 px; figures stand with feet at 0.96 of the cell height; flying/swimming things centred in the cell)
Scale: 2.4 px per unit for figures (the Wanderer 90 units = 216 px tall, Zhuangzi 100 units = 240 px, whole cell), forms 2 px per unit.
Row 1 (left to right):
 1. Zhuangzi stand: calm old sage, sage-green robe, grey-brown hair in a loose knot, thin beard, gentle half smile, hands folded, facing the viewer (3/4 front). 100 units tall.
 2. Zhuangzi smile: same figure, head tilted a little, soft closed-eye smile (his soft laugh, kind, never a joke at his cost).
 3. Zhuangzi laugh: same figure, a soft open laugh, one hand lifted to his chest.
 4. Zhuangzi welcome: same figure, one palm held out to the side, as if offering a seat.
 5. Wanderer pull: the Wanderer (hooded plum cloak, gold scarf, as the shared walk sheet), side view facing right, both hands reaching forward and pulling a lever toward himself. 90 units tall.
 6. Wanderer hand: the Wanderer facing right, one palm held out in front, open, steady. 90 units tall.
Row 2:
 7. butterfly wings open: a swallowtail-like butterfly (pale yellow and violet, soft glow), seen from slightly above, wings spread wide. 40 x 30 units.
 8. butterfly wings half: same, wings half raised.
 9. butterfly wings up: same, wings raised, side view.
 10. fish swim A: a small silver-gold carp swimming right, tail left, side view. 44 x 22 units.
 11. fish swim B: the same fish, tail swung the other way.
 12. fish leap: the same fish arcing up out of the water, drops around it. 40 x 40 units.
Facing: the Wanderer and the fish face right (the code mirrors them). Zhuangzi faces the viewer.
The Wanderer walks and idles with the SHARED walk sheet (a/722a3398001272ffef27395bfcc9f0e9.webp, frame 0 idle, frames 8-23 walk, scale 0.45); this sheet adds only the two poses above.

## 4. Plate (nice)
1080 x 2340 WebP: an old tree by a river in spring, butterflies and leaping fish, two small figures (a man and a butterfly) mirrored in the water. Soft jade, gold and mist; no text.

## 5. Constants the lead changes when art arrives (top of mini/g/butterfly.js)
COVER (the tight cover [468,832,-54,-26]), GX0, GY0, CS (grid), the stage maps M1 M2 M3 (cells), ZH (Zhuangzi's feet), R (atlas rects for "spr" and "frm"), SPR (game size of each sprite), HEDGE_Y/lever/gate/pier positions come from the maps, and ART (add back1, back2, back3, spr, frm, plate; the Wanderer walk sheet key "walk" is already listed).

## 6. Fit (as built, after the paintings arrived)
Files in a/ (ART keys): back1 7e015819bdd4b0d2cf4bb306b76e125f.webp, back2 fafda31f72ff3cd68aadd15247f12ea3.webp, back3 f5ed22eb2ae8ee4f8610e8f83e71f873.webp, spr 85d15ec3917ffa7184f3823e39c98823.png (1024 x 768 atlas), frm 0294cdffec815f1e403bb19072572a08.png (1152 x 480), plate 21dda3837e0db78c79ea0d72b506c811.webp. Total 1.37 MB; each layer under 150 KB.
The three backs do not share one grid and back 1 is painted lower than ordered, so each stage has its own grid origin (ORG, applied through org(stage)): Stage I [2,174], Stage II [13,170], Stage III [12,168]. Cell size stays 28. Zhuangzi stands at ZHS = [306,160], [290,192], [322,206].
The maps follow the paintings (rules, lantern results and pace are unchanged):
- Stage I: stream row 6 (flower at column 7), ivy wall row 9 with the gate at columns 6-7, lever (10,10), hedge row 11 across the whole width, end cell (5,0), start (2,13).
- Stage II: end cells (5,0) and (6,0), wall with the gate at row 1 (columns 5-6), gap rows 7-10, pier columns 8-9 row 9, lever (10,9). Currents unchanged.
- Stage III: wall rows 0-1, river columns 4-7, pool (6-7,3), water gate row 5 (4 cells), plank bridge row 9 (4 cells), hedge row 11 columns 8-11, lever (10,13).
Props are drawn from the atlas rects R at the game sizes in SPR (watergate-closed and -open 112 x 90, plank-bridge 112 x 70 are drawn a little squashed to fit four cells). A run of equal cells (gate, water gate, pier, bridge) is one prop at the middle of the run; its z is the top of its row so the Wanderer and the butterfly draw above it, and the fish below the bridge.
Forms: Zhuangzi and the Wanderer poses at scale 0.4167 (2.4 px per unit), butterfly 0.27, fish 0.30 (FRM.bsc, FRM.fsc), centred cells.
If the stand-in art is blocked, the code stand-ins draw the stage from the maps.

## 7. Polish after review
- The atlas is now a/f72901ce46a1e6f8dc6ce1f76c69e31f.png (key spr; the first atlas was removed). The water gate sprites were re-cut from the painted sprite: a soft edge on the left, right and bottom takes away the square background patch; watergate-open is the same frame with the plank board removed (the river shows through), moved to rect [536,296,207,208]. Both are drawn 112 x 100. The pier, bridge, gate and hedge have no background fault (clean alpha, no key colour left).
- Knife block sits clear of the gate (y GY0+CS-18); clay pot at (264,336) on the east bank; the swarm centre is 16 units lower; the swarm and the leaping fish are drawn in normal blend (V.swg) so their colours stay; the fish is drawn inside the river (x clamped to the middle of the river); fewer wind petals per burst (5).
- shotReady (tests only) picks the mid-play moments. Proof shots (a_flight_stream, b_ride_petals, c_fish_swim, c_outro_arc) are in /home/claude/shots/butterfly/proof/.
