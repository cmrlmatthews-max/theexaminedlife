# Art order: Time Thieves (thieves), Level II, Seneca

Fixed camera (180,390), tight cover (art/FRAMES-l1.md): each layer is a 9:16 painting shown at 468 x 832 units, x from -54, y from -26.
Image fraction to units: x = fx*468 - 54, y = fy*832 - 26 (and back: fx = (x+54)/468, fy = (y+26)/832). Marble Coast palette: teal #2F7470, marble #EDE6DA, bronze #A8743A; warm sun #FFD9A0 high on the RIGHT, cool teal shadows. Mood: open, warm, curious, bright.
Seneca's study in a Roman villa, side-lit. Four images in all, all MUST: back, atlas, Seneca poses, plate. No near overlay (the lamp and scrolls are in back). No new Wanderer pose and no Wanderer in this game.
The back painting is in NEUTRAL BRIGHT DAYLIGHT (mid-morning). The code tints it warmer for morning, neutral for afternoon, and dusk-violet for evening, and adds a lamp glow. Do not paint a sunset or a night.

## 1. Layers (1280 x 2200 px WebP, under 700 KB; back has no alpha)
- **back (MUST, 9:16, one image: far and play together, no parallax).** The inside of a marble-and-plaster study seen straight on, a back wall above a floor.
  Key shapes (design units, these must match):
  - FLOOR LINE: the wall meets the floor along a straight horizontal line at **y 440**. Floor below it: warm terracotta and marble tiles in gentle perspective, soft light, nothing standing on it except the dais and the lamp below.
  - WINDOW: a tall arched opening in the middle of the back wall, x **118 to 242**, arch top at **y 96**, sill at **y 300**. Through it: a bright Mediterranean sea, horizon at **y 215**, a few terracotta villa rooftops and a cypress below the horizon on the left side, a pale sky above, a faint sun glow at the upper right. Keep the air in the window calm (a moon and stars are added by code at night).
  - LEFT DOOR: an open arched doorway x **22 to 92**, arch top **y 262**, threshold on the floor line **y 440**; a dim cool corridor inside, nothing in it.
  - RIGHT DOOR: the same, x **268 to 338**, arch top **y 262**, threshold **y 440**.
  - DAIS: a low round marble step, an ellipse centred at **(180, 602)**, 140 wide (x 110-250), 44 tall (y 580-624), plain flat top (the game draws a heap of sand on it). Keep the top clear.
  - LAMP: a tall bronze oil-lamp stand with a cold unlit lamp bowl on top, standing at x **34**, base **y 640**, bowl top at **y 490** (the code adds the flame and glow). A basket of papyrus scrolls at its foot (x 55-85, y 622-650).
  - Keep clear (calm floor and wall, no objects, no pattern that looks like a target): the whole middle of the floor from both doors to the dais (a wide inverted V from (57, 452) and (303, 452) down to (180, 580)), the wall between the doors, and the lower right x 225-352, y 518-638 (Seneca's desk sprite stands there).
  - Keep both lower corners (y > 660) quiet and dark-warm: the ghost pad sits there.
  - Nothing painted that looks like a thief, a visitor, a person, an hourglass or a letter.

## 2. Sprites (objects on a flat pure green ground #00FF00, grid, 2 px per game unit; game size = rect / 2)
**Sheet "atlas" (MUST), 1024 x 712 px. Rects below are [x, y, w, h] px; each object centred in its cell, feet (or base) about 6 px above the cell bottom. Soft painted style, calm and not frightening: the thieves are cheeky, never scary; no teeth, no weapons.**
Row 1, y 0-128 (cells 128 x 128 px = 64 x 64 units), all facing RIGHT, one walking pose each (the code bobs them):
- imp (idle talk): [0,0,128,128] a small plump imp in a grey-violet cloak, a big cheerful mouth shape and a chatty hand up; sneaking, hunched. Figure about 52 units tall.
- moth (distraction): [128,0,128,128] a large soft grey moth with eye-spots on its wings, wings half open, a little body hovering. About 54 wide x 48 tall.
- glutton: [256,0,128,128] a round little figure in a stained apron, a fork in one hand, a bun in the other. About 52 tall.
- sloth: [384,0,128,128] a slow shaggy sloth-like creature in a sleepy slump, one eye half shut. About 52 tall.
- mask: [512,0,56,56] a small gold theatre mask (28 x 28 units) with calm eye holes, a half-smile; drawn as peeking from the edge, so paint it tilted a little.
- ring: [576,0,72,72] a gold signet ring with a small carved seal, seen at a slight angle (36 x 36 units).
- bundle: [656,0,120,84] a small bundle of letters tied with a cord (60 x 42 units).
- wax: [784,0,112,80] a folded letter lying flat with a warm blob of red-brown sealing wax on it, seen from slightly above (56 x 40 units). The wax is at the centre.
Row 2, y 136-296 (cells 112 x 160 px = 56 x 80 units; the figure about 62 units = 124 px tall, feet 8 px above the cell bottom), all facing RIGHT, upright and friendly:
- book: [0,136,112,160] a scholar in a pale tunic carrying a big open book.
- letter: [112,136,112,160] a young courier carrying a sealed letter.
- friend: [224,136,112,160] an older friend in a bronze cloak leaning on a staff.
- lyre: [336,136,112,160] a musician in teal carrying a small lyre.
- carrier: [448,136,112,160] the letter-carrier, a satchel full of letters on his shoulder, a bundle in one hand.
- busy0: [560,136,112,160] a hurrying person in a grey cloak, head down, a scroll under one arm, mid-stride.
- busy1: [672,136,112,160] a hurrying woman in a plain dress, head down, a basket on her hip, mid-stride.
Row 3, y 304-704 (cells 192 x 400 px = 96 x 200 units; feet of the stand 8 px above the bottom):
- hg: [0,304,192,400] the hourglass WHOLE: a large Roman hourglass in a dark bronze frame with three turned posts, clear glass, soft sand (pale gold) in the lower bulb and a thin stream through the neck. Glass about 84 units wide, 190 units tall including the frame.
- hgc: [200,304,192,400] the same hourglass in the same place and size, with ONE thin crack running down the glass. The crack follows this zigzag in fractions of the cell (fx, fy): (.62,.20) (.55,.33) (.66,.45) (.50,.58) (.58,.72) (.46,.84). Keep the crack thin and clean (the code lays a gold line over it when it is mended).
**Everything else (sand heap, grains, dust, gold motes, flames, stars) is code.**

## 3. Characters
- **Seneca (MUST), one pose sheet "sen", 2 columns x 2 rows, cells 240 x 220 px (120 x 110 units), anchor (.5,.99), all facing RIGHT.** Seneca stands beside a plain wooden standing desk. In every cell: Seneca's figure on the LEFT part of the cell (centre about x 68 px, about 200 px = 100 units tall, feet 4 px above the bottom), the desk on the RIGHT part (x 112-236 px, desk top at y 100 px, an empty bare top, a slim leg frame down to the bottom). A calm older Roman senator in a plain cream toga with a bronze trim, grey short hair, kind tired eyes; match his trading card. No jokes. Poses:
  1. idle (row 1, col 1): standing, one hand resting on his chin, looking toward the hourglass (left).
  2. write (row 1, col 2): leaning a little over the desk, writing with a reed pen at the desk top point (164, 100) px.
  3. seal (row 2, col 1): his right hand holds a signet ring pressed down at the desk top point (164, 100) px (where the wax lies), other hand steadying the page.
  4. nod (row 2, col 2): standing upright, head bowed in a small gentle nod, one hand open.
  The desk top must stay bare at the point (164, 100) px in all four poses (the code lays the wax sprite there).
- No other characters. The visitors and thieves are in the atlas.

## 4. Plate (MUST, 1080 x 2340 WebP)
Seneca's study at night, lamplit, same room: the WHOLE hourglass with a thin gold mended line down the glass and warm gold light inside, the sealed letter on the desk with a glowing red seal, the lamp lit, and the arched window open on a starry sea. Gold sand rising from the dais through the window into the stars. Seneca at the desk, calm. Warm, quiet, complete.

## 5. Constants the lead changes when the art arrives
`ART` (back, atl, sen, plate), `R` (atlas rects: imp moth glutton sloth mask ring bundle wax book letter friend lyre carrier busy0 busy1 hg hgc), `SENR` (Seneca cell rects), `SEN` (292, 632; cell 120 x 110 units, feet), `SEAL` (314, 572), `HG` (180, 535, sprite 96 x 200, ay .98), `CRACK_F` (the six crack points), `DAIS` (180, 602, 70, 22), `HEAP` (180, 604), `EN` (door and window entry points: (57,452), (180,312), (303,452)), `TG` (180, 572), `LAMP` (34, 490), `WIN` (118, 96, 242, 300), `HORIZON` (215), `COVER`. If the layout later moves by more than 30 units this file is corrected.

## 6. FIT (December 3): the paintings are in the game
Files in `a/` (4, 0.69 MB): back `fa098063f554610abbcbd0fe0a4951ec.webp`, atlas `2d8b114b1e4bad766ce8fe932b90e455.png`, Seneca `434f2389095bfff299bbfd12900d3fdc.png`, plate `4df1272acc988bbb380fd9b59e4dad6b.webp`. The painted back is lower than ordered, so this section replaces the layout of section 1 and the constants of section 5:
- The back layer is drawn at y -52 (26 units higher than the tight cover). Lines in the game: floor line y 487, window glass x 114-246 and y 25-330, sea horizon y 207, doors x -35..68 and 288..395 (arch top y 189, threshold y 487), dais top-face centre (180, 628) with rx 112, ry 26, lamp bowl (14, 392) at the left edge.
- `EN` (32,490), (180,334), (328,490); `TG` (180,596); `HEAP` (180,634); `HG` (180,560) sprite 92 x 143, ay 1 (atlas rects hg [4,410,184,286], hgc [204,410,184,286]); `CRACK_F` in those rect fractions (7 points); `SEN` (286,632); `SEAL` (324,573), radius 48; wax drawn 34 x 24; `LAMP` (14,392); moments rise from y 596 to 392, crack target (180,488).
- The right door's walkers curve left (bow -44) so they pass round Seneca; window walkers bow 64; busy people arc 40 units.
- Kept clear of the pad and A/B: Seneca's cell and the seal circle end above y 636.
