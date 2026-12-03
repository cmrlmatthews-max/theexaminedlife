# Art order: Only What's Yours (yours), Level II, Epictetus

Fixed camera (180,390), tight cover (art/FRAMES-l1.md): each full-frame painting is 9:16 and shown at 468 x 832 units, x from -54, y from -26.
Image fraction to units: x = fx*468 - 54, y = fy*832 - 26. Marble Coast palette: teal #2F7470, marble #EDE6DA, bronze #A8743A; warm sun #FFD9A0 high on the RIGHT, cool teal shadows. Mood: open, calm, clear.
The game is a side view: the Wanderer stands and slides left and right on a courtyard floor (feet on y 610); things fall from the top; Stage III adds a stair of debris up to a door high in the cliff.
ONE back painting serves all three stages. Stage III's storm is made in code (cool tint, dark vignette, rain), so paint it as soft pale overcast light with NO sun disc, no hard cloud edges, no shadows that point away from the right.
Only 6 images are ordered: 5 must, 1 nice. No new thief image (the shared grey `man` walk sheet is tinted dark in code). No chain, no lamp, no loose object is painted into the back.

## 1. Layers (1280 x 2200 px WebP, under 700 KB; back has no alpha)
- **back (MUST, 9:16, far and play together, no parallax).** A cliff-side terrace courtyard.
  Key shapes (design units, these must match):
  - FLOOR: pale worn stone, its far edge (where the back wall meets it) at **y 548**, running to the bottom of the frame. A slightly lighter plain walking band across y 590-630 (feet stand on **y 610**). No marks, no cracks that look like targets. Both lower corners (y > 660) plain and quiet.
  - LEFT: a round marble column, shaft x 14-54, from the top of the frame down to its base at y 548-560, in cool shade (darker than the rest; Epictetus stands in front of it at (40, 610)). An iron staple (ring bolt) on its right face at **(48, 104)**.
  - LEFT/MIDDLE BACK WALL: a low marble balustrade from x 54 to x 244, top at **y 480**, base at y 548. Beyond it: calm teal sea, horizon haze at **y 380**, a few small white far buildings on the horizon (x 70-200, no higher than y 350). Sky above: pale overcast, bright toward the upper right.
  - RIGHT: a pale limestone cliff. Its left face runs from the top of the frame at x 300 (so at y 104 the face is at about x 308), curves to x 262 at y 268, x 250 at y 336, then straight down to the floor edge at x 244, y 548. Right of that line is cliff to the frame edge.
  - An iron staple on the cliff face at **(310, 104)** (the chain hangs between the two staples; paint no chain).
  - LEDGE: a flat stone ledge cut into the cliff, top surface at **y 336**, from x 246 to x 372, 14 thick. On it, centred at x 314, a closed plain wooden door in a stone frame: **x 288-340, y 268-336** (52 x 68), iron studs, no light behind it. The air in front of the ledge (x 150-250, y 330-560) stays empty and calm.
  - NICHE: an arched alcove cut into the cliff base, opening **x 262-312, y 470-548**, inner floor (shelf) at **y 540**, empty, warm deep shadow inside, no lamp.
  - Keep y 150-250 calm (the stage banner sits there), and y 60-100 free of hard shapes (the title bar).
- **near (NICE, 9:16, mostly transparent).** Only a few dark soft laurel leaves in the top-right and top-left corners above y 85, and a soft dark floor shadow below y 700. Nothing between y 90 and y 700, nothing near x 14-54. Skip it if quota is short (code draws the vignette).

## 2. Sprites (grid on a flat pure green ground; 2 px per game unit; game size = rect / 2)
**Sheet "props" (MUST): 6 columns x 4 rows, cells 144 x 144 px (72 units), each object centred with a little margin. Calm soft painted look, no hard outlines, no faces. Gold things are warm smooth gold with round edges. Grey things are cool blue-grey stone with slightly rough outlines.** Game size (w x h units), in order, left to right:
- Row 1, GOLD (yours): key 24 x 44 (upright, bow on top) · hammer 32 x 44 (upright, gold head) · scroll 40 x 36 (rolled papyrus, gold ribbon) · bread 44 x 32 (round loaf, gold crust) · flame 28 x 40 (a small flame on a tiny gold dish) · clay lamp 44 x 30 (plain terracotta oil lamp, spout to the left; NOT gold).
- Row 2, GREY (not yours): cloud 56 x 34 · laurel wreath 46 x 40 (grey-green) · wisp of rumour 36 x 48 (a thin curl of smoke) · dice 32 x 32 (one die) · coin purse 36 x 40 · crown 44 x 36 (plain, stone).
- Row 3: crown-gilded 44 x 36 · dice-gilded 32 x 32 · purse-gilded 36 x 40 (the SAME shapes as the grey ones in row 2, painted bright gold; the game cracks the gilt in code and shows the grey crown beneath) · iron lamp 30 x 36 (dark iron oil lamp with a ring handle) · roof tile 56 x 22 (broken, grey-red) · toppled branch 70 x 22 (grey-brown, a few leaves).
- Row 4: wooden crutch 22 x 68 (upright, worn grip, warm wood) · iron chain link 32 x 18 (one oval link, horizontal, dark iron with a light edge) · open door 52 x 68 (the same rectangle as the painted door: the door leaf swung inward at the left edge, a warm lamp-lit room inside, a small table and a glow; fills the cell) · three cells left empty.

## 3. Characters (one pose sheet each, one row, flat pure green ground)
- **Wanderer (MUST), 4 cells, each 160 x 224 px (figure about 198 px = 90 units tall, feet 2 px above the cell bottom, anchor .5,.99), all facing RIGHT, same face and cloak as the shared sheets:** 1 OPEN (standing, arms a little forward, palms up, hands relaxed and open at waist height, about 38 units above the feet) · 2 CLOSED (same stance, hands brought together at chest height, closed gently as if holding something small, about 52 units above the feet) · 3 TEST (leaning slightly forward, head tilted, one hand open near the chin, looking closely at something) · 4 CLIMB (stepping up, front knee raised, one hand forward open). Calm, no strain.
- **Epictetus (MUST), 4 cells, each 192 x 256 px (figure about 220 px = 100 units tall, feet 8 px above the bottom, anchor .5,.99), all facing RIGHT:** 1 STAND (upright, hands loosely clasped, a plain worn tunic and cloak, grey beard, a slight limp shown only by a plain wooden staff or none; match his trading card) · 2 NOD (head bowed a little, same stand) · 3 GESTURE (right hand open toward the right, palm up, kind) · 4 SIT (seated on a low flat edge about 36 units above the feet, thighs level, feet flat on the baseline, no stool drawn, hands resting on his knees; the game puts a plank under him). Calm, dignified, no jokes. At (40, 610) in every stage.
- The thief is the shared grey `man` walk sheet (`a/87715277a01b7d4ee9bd9562ca9a933c.webp`, 6 x 2, 12 frames), tinted dark and drawn 85 units tall. No new image.

## 4. Plate (MUST, 1080 x 2340 px WebP)
A small lamp-lit room high in a cliff seen through its open door, a plain clay lamp burning on the sill, and below it a rough stair of storm debris (tiles, a branch, a crutch) climbing a calm teal-lit cliff in clearing weather.

## 5. Constants the lead changes when the art arrives
`ART` (keys back, near, atl, epi, wan, plate, and `man` = the shared thief sheet 87715277a01b7d4ee9bd9562ca9a933c.webp), `R` (atlas rects, px), `COVER`, `GY` (610), `FLOOR_EDGE` (548), `STAIR` (8 step centres, from (92,590) to (236,362)), `LEDGE_Y` (336), `DOOR` (314,336), `NICHE` (287,540), `STAPLE_L` (48,104), `STAPLE_R` (310,104), `EPI` (40,610), `HAND_UP` and `HAND_DN` (hand heights above the feet), `WAN_SC`, `EPI_SC`.

## Fitted (final)
Files in a/ (0.76 MB, plus the shared thief sheet 87715277...webp): back 238d4e26...webp (67 KB), atlas 0e5d61b5...png (176 KB), wanderer db2b43d3...png (114 KB), epictetus 0273c2bc...png (114 KB), plate b96d9ae7...webp (290 KB). No near image: the near layer stays a soft code shade.
Layout: the back layer node is at x -84, y -52 (shifted 30 left and 26 up) so the door sits at x 313 and the ledge at y 392. Constants: COVER, FLOOR_EDGE 575, LEDGE_Y 392, DOOR (313,390), NICHE (312,548), STAPLE_L (-14,150) and STAPLE_R (274,178, a code ring on the cliff), EPI x 44, STAIR from (140,590) to (236,410), climb base x 114 and ledge point x 258, R = painted atlas rects, AZ = drawn sizes (tile, branch, crutch, wisp, link and door-open resized to the art's shape), HV_UP 54 / HV_DN 61 for the hand glyph. GY, HAND_DN, SZ and every rule are unchanged.
Storm polish: the Stage III tint is a gradient (alpha .6 at the top, .35 at y 300, .2 below y 450), the rain uses darker slanted streaks (rate 130), and three soft code clouds drift in the top band (still under Reduce Motion).
Weak: the painted door is closed and tall, so the open-door sprite is stretched to 60x124; the chain hangs from the cliff and off the left edge; the sky's faint band edges show more under the storm tint; the rain is sparse streaks, not a curtain.
