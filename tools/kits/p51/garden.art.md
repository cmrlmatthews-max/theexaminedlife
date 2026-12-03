# Art order: The Garden Table (garden), Level II, Epicurus

Fixed camera (180,390), zoom 1, tight cover (FRAMES-l1.md): the back painting is 9:16 and is shown at 468 x 832 units, x from -54, y from -26.
Image fraction to units: x = fx*468 - 54, y = fy*832 - 26. Level II palette: teal #2F7470, marble #EDE6DA, bronze #A8743A; warm dusk key light from the right (high, x about 300); cool shadows.
Budget: at most 6 images. No lead frames. No near overlay (the table is a sprite). No parallax: far and play are one image.

## 1. Layers
- **back** (must, 9:16, opaque, 1280 x 2293 px or any 9:16): a dusk garden in one painting, key shapes in design units:
  - sky: deep teal-indigo at the top, warm peach glow low on the right; visible down to the wall top at y 180.
  - garden wall (marble, with a plain flat centre, no gate, no door painted): top y 180, base y 262, across the whole width. Behind it far hills.
  - two olive trees as frames: left tree trunk at x 20-50, crown up to y 60, over x < 95; right tree trunk at x 310-340, crown up to y 60, over x > 265. Keep x 100-260 clear above y 262 (lanterns and the gate go there).
  - lawn and a pale path: from y 262 to y 520, plain and calm, slightly lighter around y 440-500 (the table stands there). No table, no chairs, no figures, no dishes, no lanterns painted in.
  - stream: a gentle water band with grassy banks, y 540 to 606, flowing left to right, edge to edge. Plain water (a few soft light streaks), nothing floating on it.
  - foreground bank: soft dark grass and a few leaves below y 606, simple, dark at the bottom (below y 700 nearly black-green). The bottom centre x 120-240, y 640-740 stays calm.
  - nothing that looks like a target in the middle; no text.
- near: none.

## 2. Sprites (objects on a flat ground, in a grid, 16 px gaps; game size in units, the sheet is twice that in px)
**Sheet P, props (must): flat MAGENTA ground (#FF00FF), because figs, olives and grape leaves are green. No pink or magenta in any object.** About 2048 x 512 px. Each dish stands on its own, viewed slightly from above, soft shadow only under it, 44 x 44 units (88 x 88 px, cell 112 x 112 px). Row 1, in this order, left to right:
- simple: bread (a round loaf), water (a plain clay cup, water to the brim), figs (three), olives (a small bowl).
- pleasant: honey cake (a golden slice), fish (a small grilled fish on a leaf), grapes (a bunch).
- grand: pie (tall decorated pie), gold goblet (tall, jewelled), tower cake (five tiers, sugar flowers). Grand ones look showy but pretty, not ugly.
Row 2:
- raft 80 x 30 units (160 x 60 px): a little reed raft, seen from the side, flat top.
- gate-open 88 x 104 units (176 x 208 px): a stone arch in a garden wall with two wooden doors open, a pale path through it. Base flat, centre bottom is the feet.
- gate-shut 88 x 104 units: the same arch, doors closed, with a plain carved line (a row of small incised marks, no letters) above the doors under the arch.
Row 3:
- table 380 x 68 units (760 x 136 px): a long garden table seen from the front at eye level: a pale cloth over a wooden board, the front edge with a soft hanging cloth and two stout legs showing at the ends. The top edge of the board is a straight line near the top of the sprite (the top 6 units are the board's top surface). Nothing on it.

**Sheet M, moths, lanterns, clouds (nice): flat GREEN ground (#00FF00); no green in any object.** About 512 x 400 px.
- 4 moths, 48 x 48 units (96 x 96 px), wings spread, front view, each with a plain empty wing patch where a mark goes (the game draws the mark): violet, amber, rose, pale blue-grey.
- 4 lanterns, 56 x 72 units (112 x 144 px): a hanging glass lantern, unlit, with a plain glass front for a mark (the game draws marks and the light). Same shape, four small colour accents on the cap: violet, amber, rose, pale blue-grey (same order as the moths).
- 2 clouds 88 x 52 units (176 x 104 px): a small flat grey storm cloud, soft edges, not scary.

## 3. Characters (seated people are cut by a straight line at the lap: the table hides it)
**Sheet E, Epicurus (must): flat green ground; no green clothes.** 4 poses in one row, cells 176 x 216 px (88 x 108 units), seated on a stool at a table, front view turned a little, facing the viewer, calm, kind face, grey beard, pale robe, from the head down to the lap, cut straight across at the bottom of the cell. The head top is about 8 units under the top of the cell; the figure is about 98 units tall. Poses in order: idle (hands resting, a small smile), eat (a piece of bread at his mouth), wave (one hand held out, palm down, gently waving a dish away), cup (a cup raised in one hand). Match the card art.
**Sheet G, guests and friends (must): flat green ground; no green clothes.** 4 columns x 2 rows, cells 160 x 200 px (80 x 100 units), same style and same lighting as Sheet E.
- Row 1: four different seated guests (idle, front view, calm, mixed ages, simple robes in teal, ochre, plum, cream), cut straight at the lap, head top about 14 units under the top of the cell, about 86 units tall.
- Row 2: friend 1 standing (full figure, feet at the bottom, about 92 units tall, facing the viewer, one hand lifted in greeting), friend 1 seated (like row 1), friend 2 standing, friend 2 seated. The two friends differ from the guests and from each other.

## 4. Plate (must)
1080 x 2340 px: a long garden table at dusk under one hanging lantern, friends sharing bread and water, cups raised, fireflies, olive trees at the sides. Calm, warm, complete as a still.

## 5. Constants the lead changes when the art arrives
`ART` (keys back, props, mo, epi, ppl, plate), `R` (rects of sheet P and sheet M, px), `EPI_CELL`, `PPL_CELL`, `SEATX`, `SEAT_Y` (466, the lap cut), `TABLE` (centre x, top y, w, h), `STR_Y` (572, raft centre), `GATE` (180,270), `FW` (friend waiting spots), `LAN` (lantern positions), `RING` (calm ring). The frames and the half-size rule are in the Constants part of `mini/g/garden.js`.

## 6. Layout keys (design units)
Seats x 52, 116, 180, 244, 308; lap cut y 466; table top y 440, table sprite y 438 to 506; stream band y 540-606, raft centre y 572; gate feet (180,270), friends wait at (138,312) and (222,312); lanterns at (58,105), (138,105), (222,105), (302,105); bubbles and moths above the heads at y about 345; calm ring at (180,640).

## 7. Fitted (final)
Files in `a/` (7, about 1.1 MB; v2 `016bb633...webp` kept, unused): back `2e156f60...webp` (v3, honey stone wall with ivy and rose, earth path; lines within 2 units of v2, so no constant moved), props `cf63465c...png` (sheet P, magenta keyed, rects in `R`), moths/lanterns/clouds `31a5ca41...png`, Epicurus `236846e6...png` (4 cells 176x216 px, scale .5), guests/friends `592164b7...png` (4x2 cells 160x200 px, scale .5), plate `98addac4...webp`. No re-pack: the sheets are used as cut, rects from the art manifest.
Layout changes: the painted wall is at y 228-336 (not 180-262), so `GATE` is (180,336) and the friends wait at (128,376) and (232,376). Lawn y 340-506, stream y 531-606 (`BANK`). Gates are drawn 1.15x rect/2 (`GATE_K`), standing friends 1.15x the seated scale (`FRIEND_K`). The table (474x136 px) is stretched to 380 x 68 units. Dish, moth and cloud sprites keep the art aspect (`fit`). Calm ring (180,640). The death mark (half sun on a horizon line) and all marks stay in code.
Weak: the stage banner covers the top of the wall; the gate's painted pale path is lighter than the new earth path; wall stones and the rose are busy behind the gate sides, but read well.
