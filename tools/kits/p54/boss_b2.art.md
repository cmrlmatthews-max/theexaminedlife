# Art order: boss_b2 "The Still Center" (Level II boss, Fortune and her wheel)

Fixed camera (180, 390), zoom 1; tight cover per `art/FRAMES-l1.md` (each full-screen painting is 9:16, shown at 468 x 832 units at x -54, y -26; `x = fx*468 - 54`, `y = fy*832 - 26`). No thinker, no plate. At most 5 new images: 4 are ordered (1 back painting, 2 Fortune and wheel parts, 3 gifts and weather sheet, 4 citadel parts). Nothing here is painted yet; the code stand-ins draw everything and stay as the fallback. `ART` now names only the existing Wanderer sheet (`wup`).

## 1. Layers (back; not far, mid, play)
- **back** (must, 9:16, one image for far and play; it replaces all layers): a calm sea under a pale overcast dusk sky, Marble Coast palette (teal #2F7470, marble #EDE6DA, warm sun #FFD9A0). **Horizon at y 300** (fy 0.392). Sky above it is the lightest part of the picture, soft and empty at x 40-320, y 40-290 (fx 0.2-0.8, fy 0.08-0.38), so a dark figure with a pale rim reads against it; warm glow upper right, no sun disc. Sea below: mid teal, long soft swells, darker toward the bottom, calm, no foam shapes, no land, no boats. **Nothing painted where the wheel sits**: the wheel is a separate disc drawn over the sea, centred at (180, 520) (fx 0.5, fy 0.656), 340 x 170 units on screen. Keep the sea at y 430-610 even, mid-tone (plum Wanderer and the gold wheel read on it). No figure, no wheel, no text.
- Weather (rain in Wave III, sea shimmer, mist), the hub ring, the push marks, the brace shell, the citadel (unless painted), rays, sparks: code.

## 2. Sprites
Image 2, `fort` (must): Fortune and her wheel as separate parts on a flat green (#00B140) ground, 16:9. Dark indigo robe with a thin pale moon-blue rim light on every edge, calm, grand, not cruel, not frightening. Game sizes (units):
- **wheel**: top-down disc, 340 x 340 units, perfectly round, hub at the exact centre. Painted bronze rim, marble ring, teal and gold inlay, eight faint spokes with small runes, a gold hub disc (radius 28 units). Not lit from one side (code turns it). Code squashes it to 340 x 170 and turns it.
- **robe**: Fortune from neck to hem, front view, 250 wide at the hem x 300 tall, dark indigo, pale rim. The hem is cut straight (code fades it into sea mist at y 340).
- **head**: face and veil as one piece, 64 x 84, a calm oval face, closed or half-lidded eyes, a pale gold veil over the hair; serene.
- **hand_open**: right hand, open palm up, 46 x 56 (code mirrors it for the left).
- **hand_throw**: right hand with fingers spread in a throw, 50 x 58.
- **sleeve**: one upper-arm sleeve piece, 56 x 130, wide cuff at the lower end (code turns it from the shoulder; mirrored for the left).
Image 3, `gifts` (must): the things that fall or fly, one sheet on flat green, 4 columns x 2 rows of 256 px cells, each centred in its cell. Game sizes (units): **coin** 40 x 40 (gold, face-on); **coin_edge** 18 x 40 (the same coin edge-on, for the spin); **laurel** 46 x 38; **mask** 38 x 46 (a calm pale theatre mask, no grimace); **crown** 46 x 36; **drop** 6 x 22 (a rain streak, pale, soft); **streak** 12 x 56 (a soft gold tug streak, fades at one end); **glint** 24 x 24 (a four-point sparkle).
Image 4, `cit` (nice; code walls are used without it): the golden citadel in 3 parts, on flat green. Parts are walls of warm gold marble with pale tops, seen from slightly above, to stand on an ellipse of 104 x 52 units around the hub: **far** 104 x 130 (the back arc: a tall wall, 104 units high above its base, taller than the Wanderer so gifts bounce off it), **left** 64 x 70, **right** 64 x 70 (the near arcs, 40 units high, kept light so he stays visible behind them).

## 3. Characters
- The Wanderer, back view, from the Level I boss sheet `wup` (`1977c8c3...png`, 4 cells of 100 x 200 px, drawn at .47, about 92 units tall, 7 fps walk, frame 0 idle), the same as `boss_b1`. No new pose. Bracing is code: a pale gold shell and hand glow, a small squash. His feet stand on the wheel; his feet y moves with his place on the wheel (y 430 to 605).
- Fortune: puppet parts above (robe, head, two sleeves, two hands). She stands in the sea behind the wheel: head centre (180, 140), shoulders at y 205, hands at rest (86, 250) and (274, 250), the robe's top at y 190, the hem fades at y 340. A pale ring of light behind her head (code).

## 4. Plate
None (boss round).

## 5. Constants the lead changes when the art arrives
`ART` (add `back`, `fort`, `gifts`, `cit`), `FP` (Fortune part rects and sizes in the `fort` sheet), `GP` (gift rects in the `gifts` sheet), `CP` (citadel part rects), `COVER`, `HUB` (180, 520), `K` and `KY` (wheel scale on screen, 2 and 0.5), `HOR` (300), `FORT` (robe, head, shoulder and hand positions), `HANDS`, `WUP`, `LANT_A`.
