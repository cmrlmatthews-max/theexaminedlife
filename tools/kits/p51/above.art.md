# Art order: The View from Above (above), Level II, Marcus Aurelius

Fixed camera (180,390), zoom 1, tight cover (art/FRAMES-l1.md): each back painting is 9:16, shown at 468 x 832 units, x from -54, y from -26.
Image fraction to units: x = fx*468 - 54, y = fy*832 - 26. Marble Coast palette (teal #2F7470, marble #EDE6DA, bronze #A8743A) at night/dusk; the only warm light is small and gold. Calm, quiet, dignified.
Budget: 6 images, all MUST: back 1, back 2, back 3, sprite sheet, Marcus poses, plate. No near overlay. No lead frames. No Wanderer figure and no new Wanderer pose in this game.
The game rises through five levels with code zooms and crossfades between only three back paintings. "Base view" = the painting at zoom 1 (what a painter sees). Code zooms: level 0 shows back 1 zoomed x1.45 about (170,470); level 1 shows back 1 at x1.0; level 2 shows back 2 zoomed x1.5 about (180,430); level 3 shows back 2 at x1.0; level 4 shows back 3 at x1.0. So detail must hold when enlarged 1.5x: paint soft, simple shapes.
No glow, flame, lamp light, cloud, figure, table or prop is painted into any back painting: the game adds them as sprites. Painted lights would be doubled.

## 1. Layers
- **back 1** (must, 9:16, opaque, 1280 x 2293 px): Marcus's camp on the Danube at night, base view. Key shapes in design units:
  - night sky, deep indigo-teal, a few faint stars, a thin pale moon high right (x 300, y 80); visible down to the far shore.
  - far shore: low dark hills, ridge line at y 320-345 across the whole width.
  - the Danube: a calm pale silver-blue band y 348-386 edge to edge, with a few soft light streaks. This is where dawn light is added by code later.
  - camp ground: dark earth and grass from y 386 down; a flatter, slightly lighter packed-earth area y 500-690 (duties happen there); darker grass below y 700.
  - Marcus's tent: a large canvas field tent, apex (140,300), base y 505, spanning x 20 to 250 (a little off the left edge is fine), plain canvas with a dark triangular flap opening centred x 140, width about 60 at the base, EMPTY inside (no lamp, no table, no light), tent ropes running to the ground on both sides.
  - a stone ring fire pit, UNLIT, no flames, no embers, centre (262,480), about 44 wide.
  - far right, small dark tent shapes and two wooden posts at x 300-355, y 420-470.
  - the camp ground in front of the tent (x 20-340, y 505-690) is plain and clear: no props, no figures.
  - no text.
- **back 2** (must, 9:16, opaque): the land seen from very high above at dusk, base view. Key shapes in design units:
  - a patchwork of fields, forest and hills in muted teal-green and ochre, soft atmospheric haze; the top of the picture (y < 230) fades into a pale evening haze and a far curve of land.
  - the river Danube: a wide silver-blue band, centre line through (320,250), (240,380), (150,470), (60,600), (-20,700); about 70 wide, with a gentle curve.
  - a tiny camp (a dozen small tent dots, no light) on the near bank at (215,345).
  - roads: three pale roads meet at a crossroads at (250,540): one to the upper right edge (360,430), one to the lower right edge (330,780), one west across the river over a small stone bridge at about (150,500) and on to (30,430). Thin, calm, readable as roads.
  - the crossroads (250,540) is plain: no signpost, no glow. Bottom of the picture (y > 700) is soft dark field.
  - no text.
- **back 3** (must, 9:16, opaque): the whole earth under the stars, base view. Deep indigo-black sky full of soft stars of different sizes (keep the stars small and calm; nothing that looks like a target), a very faint milky band. The earth is a big globe low in the picture: its top limb crosses x 180 at y about 520 and runs down to the edges at about y 600; ocean teal, soft continents in ochre and green, white cloud swirls, a thin pale atmosphere glow along the limb. Nothing else. A clear dark sky between y 60 and y 480 (cloud and fame sprites drift up through it). The star the game lights is at (262,210): leave it plain, with no bright star painted exactly there.
- near: none. Far and play are one image in each painting (no parallax).

## 2. Sprites
**Sheet S (must): flat GREEN ground (#00FF00); no green in any object; so the laurel is painted gold-bronze only. 1408 x 640 px, 2 px per game unit, objects in a grid with 16 px gaps. Soft shadows only under people and the horse.** Rects [x, y, w, h] in px, game size = half:
Row A (y 0):
- glow-lamp [0,0,96,96] 48 x 48 u: a small warm oil lamp, glass and bronze, lit, gold halo.
- glow-fire [112,0,96,96] 48 u: a small camp fire, low flames, gold halo.
- glow-river [224,0,96,96] 48 u: a soft ring of silver ripples with a gold-white glint, a pure glow.
- glow-road [336,0,96,96] 48 u: a small gold milestone-like glint on a pale ring, a pure glow.
- glow-star [448,0,96,96] 48 u: a bright four-point gold star with a soft halo.
- laurel [560,0,104,104] 52 u: a laurel wreath, gold-bronze, leaves slightly worn.
- statue [680,0,104,136] 52 x 68 u: a small marble statue of a robed man on a plinth (no real religious figure).
- banner [800,0,120,120] 60 u: a small cloth banner on a pole with a plain gold border and an empty centre (the game paints a name stroke).
- leaf [936,0,80,80] 40 u: one single gold laurel leaf, lit, simple.
- stone [1032,0,88,64] 44 x 32 u: a smooth grey river stone.
- notebook-open [1136,0,168,116] 84 x 58 u: an open worn notebook, two plain pale pages with no writing (the game draws pen lines), slight glow.
- notebook-shut [1320,0,88,116] 44 x 58 u: the same notebook closed, worn leather cover, a tied cord.
Row B (y 152):
- cloud-big [0,152,400,240] 200 x 120 u: a grey worry cloud, flat, soft edges, heavy but not scary, no face.
- cloud-small [416,152,176,104] 88 x 52 u: a smaller flat grey cloud of the same style.
Row C (y 408):
- guard [0,408,100,184] 50 x 92 u: a Roman camp guard standing, front view, calm, simple helmet and cloak, spear held upright, no weapon aimed.
- messenger [116,408,100,184] 50 x 92 u: a courier standing, front view, travelling cloak, a satchel, a hand held out to receive.
- soldier [232,408,100,184] 50 x 92 u: a young soldier standing, front view, a small respectful stance, hands before him.
- horse [348,408,224,168] 112 x 84 u: a calm horse standing, side view facing LEFT, head slightly lowered, simple tack.
- letter [588,408,72,56] 36 x 28 u: a small rolled letter with a seal.
- oats [676,408,80,80] 40 u: a small sack of oats, tied, open top with grain.
- rope-end [772,408,72,48] 36 x 24 u: a short frayed rope end with a loop.
- peg [860,408,32,52] 16 x 26 u: a wooden tent peg driven in a small mound.
- table [908,408,240,88] 120 x 44 u: a low camp writing table seen from the front, plain cloth, top edge a straight line at the top of the sprite (top 6 u is the top surface).
Row C ends at x 1148; the rest of the sheet is empty green. No people are painted with green clothes.

## 3. Characters
**Sheet M, Marcus Aurelius (must): flat GREEN ground; no green clothes.** 4 poses in one row, cells 176 x 216 px (88 x 108 u), 704 x 216 px, calm and dignified, a bearded man of about 55 in a plain dark red-purple cloak over a pale tunic, grey in the beard, tired kind eyes, no crown. Match the card art. Figure about 100 u tall, head top about 6 u under the top of the cell, feet on the bottom edge of the cell, facing the viewer turned a little to the RIGHT. Poses in order: stand (idle, hands low, quiet), raise (one hand lifted gently, palm up, as if showing the view, head slightly up), write (seated, cut straight across at the lap at the bottom of the cell, a pen in the right hand writing, head bowed), nod (standing, head bowed a little, a small calm nod). Same face and costume in all four.

## 4. Plate (must)
1080 x 2340 px: Marcus's tent at dawn on the Danube bank, the flap open with a small lamp still lit inside, warm light across the river, a notebook open on a low table at the tent's mouth, a pen beside it, a smooth river stone on the table. A few last rain drops on the air. No figures. Calm and complete as a still.

## 5. Constants the lead changes when the art arrives
`ART` (keys b1, b2, b3, sh, mar, plate), `R` (rects of sheet S, px), `MAR_CELL` (176,216 and the pose order), `LV` (zoom and focus of the five levels), `GLOW` (base positions of the five glows), `TENT`, `SPOT` (duty positions). The frames and zoom rule are in the Constants part of `mini/g/above.js`.

## 6. Layout keys (design units, base view)
Levels: L0 back 1 x1.45 about (170,470); L1 back 1 x1.0; L2 back 2 x1.5 about (180,430); L3 back 2 x1.0; L4 back 3 x1.0.
Glows (base coords): lamp (140,455) inside the tent flap; sentry fire (262,478); river (190,430); crossroads (250,540); star (262,210).
Stage III camp (back 1, x1.0): Marcus stands at feet (150,548); table at (150,566); soldier feet (46,548); guard feet (328,462); messenger feet (296,560), hand-over spot (296,520); horse centre (240,600), feeding spot (240,596); letter starts (52,600); oats start (120,596); rope end starts (170,616); peg (190,552).
Stage I and II guide: Marcus feet (52,388), notebook centre (120,360) 84 x 58 u. Earth limb top at about y 520 where things drift up from.

## Fitted (December 2026)
All six images are in `a/` and named in the ART map of above.js (b1, b2, b3, sh, mar, plate; 0.80 MB in total). Measured on the paintings:
- Back 1: tent flap centre fx 0.36, base fy 0.64; the unlit fire pit is at (302,590), and the sentry-fire glow (level 1) sits on it. The lamp glow is at the flap (114,445). Level 0 zooms x1.45 about (50,470). Rope tie TA (272,496) is the painted guy-line peg.
- Back 2: the river glow is at base (121,430) (screen (91,430) at x1.5 about (180,430)); crossroads glow (250,542).
- Back 3 (v2): star glow (262,210), plain sky; Earth top at fy 0.575.
- Sheet S arrives packed to the rects above (no repack). Marcus: 4 cells of 176 x 216 px, drawn at 0.5. Faint purple fringe remains on the outer edge of the lamp, fire and star halos (not trimmed: a soft mask cut into the rocks and the lamp).
