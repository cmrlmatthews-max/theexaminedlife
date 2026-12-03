# Art order: Tune the Lute (lute), Level III, the Buddha

Fixed camera (180,390), tight cover (art/FRAMES-l1.md): each painting is 9:16, shown at 468 x 832 units, x from -54, y from -26. Image fraction to units: x = fx*468 - 54, y = fy*832 - 26.
Misty Valleys palette: jade #4F7E3E, ink #15171A, soft gold #E8C873; key light soft dawn gold on the LEFT (low sun behind the left hills), cool pale-jade-grey shadows (#8FA78A), low contrast, lifted shadows. Mood: quiet, still, patient, deep. Dawn. The code shifts the light through four seasons (tint, falling leaves, snow, rain as particles), so paint ONE neutral soft dawn that takes a tint well: no strong orange sky, no snow, no autumn leaves.
Six images in all: 5 must + 1 nice. No new Wanderer pose (shared walk sheet frame 0 standing). Care: the Buddha is calm, dignified, never comic; no death, bodies, poison, blood, weapons.

## 1. Layers (9:16 WebP, under 700 KB; "back" has no alpha)
- **back (MUST, 9:16, one image: far and play together, the camera is fixed).** Pale gold-grey dawn sky; two ranks of soft misty jade hills with a thin mist band, the farthest ridge at y 290 to 320 and the nearer ridge ending at the bank line (y 376); a quiet river bank; a wide calm river across the whole width. Key shapes (design units, these must match):
  - GROUND LINE (the grassy bank top where figures stand): flat, level, **y 376**, from the left edge to the right edge. The Buddha sits on it at x 112; the Wanderer stands on it at x 228; the tree trunk base at x 270.
  - BODHI TREE: one big pipal tree on the right. Trunk about 40 units wide, base at (270, 376), rising to y 190 and spreading into a broad canopy of heart-shaped leaves covering **x 90 to the right edge (cut by the frame), y 30 to 215**. One low straight bough, top surface flat at **y 182**, from x 196 to x 280 (a small bird stands on it at (232, 182)). Keep the canopy soft and slightly translucent, no single leaf bigger than 14 units, so the code can drift a few extra leaves. Keep y 215 to 245 (the stage banner) free of hard dark shapes: the canopy ends above y 215 and the hills are pale there.
  - BANK FACE (grass slope): from y 376 down to y 568, plain and calm green with a faint woven reed-mat rectangle on it, **x 12 to 348, y 408 to 566** (pale straw colour, very low contrast: the lute lies on it; keep it plain, no marks that look like strings or targets).
  - RIVER: water top edge at **y 572**, bottom edge at **y 656**, full width, flat calm, pale sky reflection, a very faint slow current; no lilies, no boats, no lamps, no ripples (the code draws rings and lamps). Keep the water centre band (y 595 to 640) plain.
  - Far bank and dark reeds below the river from y 656 to the bottom edge; keep both lower corners (y > 660) dark jade and quiet.
  - Keep y 44 to 215 on the left (x < 90) soft open sky with the low sun glow at about (30, 300) behind the hills.
  - Nothing painted that looks like a lute, a lamp, a leaf item, a bowl, a bird or a person.
- **near (NICE, 9:16, mostly transparent, scale 1.0 like back).** Only a few dark reed stalks and two or three lotus leaves with one pink-white bud: along the left edge x < 36 from y 540 down, along the right edge x > 328 from y 540 down, and at the very bottom y > 690 in the middle (low lotus leaves). Nothing in x 36 to 328 above y 690. Skip it if quota is short (the code draws soft dark reeds).

## 2. Sprites (objects on a flat pure green ground, 2 px per game unit; game size = rect / 2; one painted object per cell, tight rects go to the lead)
**Sheet "lute" (MUST), 1280 x 640 px, two rows. Row 1: the lute alone, horizontal, top-down 3/4 view, resting on its side (a vina: long neck, round gourd body at the right end, simple headstock at the left end), warm dark wood with a soft gold inlay line, NO strings, NO pegs (the code draws the strings and pegs). Game size 340 x 150 (px 680 x 300): headstock at the left x 0 to 64, neck level with the three string rows, nut at x 64, round body from x 204 to 340 and the full 150 tall. The neck is 124 units tall (a stylised wide neck, y 13 to 137 from the sprite top). Three small dark round holes on the headstock where the pegs sit, at x 38 and y 31, 75, 119 (from the sprite top; the string rows are the same y). Row 2: ONE tuning peg, top view, a round wooden knob 30 x 30 units (60 x 60 px) with a flat bar handle across it and a small gold dot at one end so a turn can be seen; the code rotates it and reuses it three times.**
**Sheet "props" (MUST), 3 columns x 3 rows, cells 256 x 256 px (128 units), each object centred, calm soft light:**
- bodhi leaf, one big heart-shaped green leaf with a long tip, gold veins, lying flat, top view. Game size 40 x 52.
- alms bowl, a plain dark iron bowl, 3/4 side view, rim with a soft gold edge, EMPTY (code fills it with rice). Game size 44 x 28.
- carved wheel, a small wooden dharma wheel with eight spokes, carved, a gold rim, face on, upright. Game size 56 x 56.
- river lamp, a little floating paper lamp: a lotus-shaped base with a lit flame in the middle, side view, unlit glow painted faint (code adds the glow). Game size 30 x 28.
- bird perched, a small songbird (a bulbul-like bird, grey and soft yellow), 3/4 view facing LEFT, beak closed. Game size 28 x 26.
- bird singing, the same bird, head up, beak open, same size and spot (the code swaps the two). Game size 28 x 26.
- monk standing mid-step, a monk in a plain ochre robe, bare shoulder on the right, a shaved head, calm face, walking toward the LEFT, side view, hands holding a plain bowl at the waist. Game size about 90 tall x 48 wide (cell is 256 px; figure about 180 px tall, feet 8 px above the cell bottom).
- (two cells left empty)

## 3. Characters
- **Wanderer (shared, nothing new):** walk sheet `a/722a3398001272ffef27395bfcc9f0e9.webp`, frame 0 = idle, 90 units tall at scale .45, feet on **y 380**, x 228, facing LEFT (toward the Buddha) in the game.
- **The Buddha (MUST), one pose sheet, 3 cells in one row, each cell 256 x 256 px (128 units), seated on the ground, figure about 200 px = 100 units tall (his base 8 px above the cell bottom), anchor (.5,1), all facing RIGHT (toward the lute and the river), robe saffron with warm gold light on the left side, hair in a topknot, calm closed or half-closed eyes, a soft halo-less natural look:** 1 seated idle, hands resting in the lap (code adds breathing, 16 frames not needed); 2 seated, head slightly bowed in a small nod, same hands; 3 seated, right hand open, held out and low, palm up, toward the water (for the moment he lifts the wheel). Same seat, same size and base in all three. His base falls on **(112, 376)**.
- No other characters.

## 4. Plate (MUST, 1080 x 2340 WebP)
The Buddha seated calmly under the bodhi tree at dawn, a lute lying beside him on a reed mat, soft gold light from the left, five small lamps floating in a line on the river, lotus petals in the air, misty jade hills behind. Same place as the back painting.

## 5. Constants the lead changes when the art arrives
`ART` (back, near, lute `lt`, props `pr`, buddha `bu`, plate), `R` (atlas rects: lute and peg, props), `BU` (Buddha cell rects, scale .5, anchor .5,1), `COVER`, `GROUND` (376), `BUD_X` (112), `WAN_X` (228), `TREE_X` (270), `BIRD` (232, 182), `LUTE` (lute sprite top-left, 10, 415; strings and pegs are placed from ROWS, NUT_X and BRIDGE_X), `ROWS` (string rows y 446, 490, 534), `NUT_X` (74), `BRIDGE_X` (270), `RIVER` (572, 656), `LAMPS` (x 90, 135, 180, 225, 270 at y 628), `RINGS` (x 90, 180, 270 at y 606).

## Fitted (December 2026, the painted art is in)
- Files in `a/` (about 0.45 MB): `9caaa05b...webp` back (v2, 1280 x 2293, 160 KB, no near layer), `2e292b05...webp` pr (one atlas: lute 680 x 300 with the loose peg cleared from its canvas, peg, leaf, bowl, wheel, lamp, birdA, birdB, monk, all at 2x game size, drawn at 0.5), `12c358f1...png` bu (3 poses 256 px cells, scale .5, anchor y .97, unchanged), `52f40909...webp` plate. `RK` is gone; every sprite reads from `pr`.
- Layout (units): GROUND 422, TREE [340,424], BIRD [230,270] on the bough, BUD [96,482], WAN [196,492], BOWL_AT [180,450], MONK_AT [262,486] (in from [400,486]), LUTE [10,455,340,150], river 582-704, LAMP_Y 622, rings y 604 (x 90/180/270), DROP_Y 588, WHEEL_SRC [150,622], HAND [126,444], LEAF_FROM [250,96], LEAF_ON [150,508], LEAF_REST [322,458].
- Strings now follow the painted headstock: PEGS (holes) [50,516] [36,518] [24,520] for strings 0-2 (top to bottom), nut x 70 at y 512/518/524, bridge x 270 at y 506/521/536. ROWS = y of each string at x 200. A tap on a string picks the nearest string within STR_H 20; a tap on a peg picks the nearest hole within PEG_R 15. Peg rings are small (6 and 7 units) because the holes are 12 apart.
- GS: leaf 40x43, bowl 37x28, lamp 30x18, birdA 28x23, birdB 28x24, monk 32.5x90, peg 24x14.5 (aspect kept).
- No rule changed: lantern results and pace seconds (I 14.5, II 52.7, III 52.1) are the same. The kit module lute.py got new tap points and, with `--mini-shots`, one extra shot (`lute_stage3_autumn.png`).

## Polish (tap targets, after the lead's look at the fit)
- The painted pegbox and its three holes stay. Each peg is a stalk (drawn in code from the hole) with the painted peg sprite as the knob, 49 x 30 units (knob about 30 wide); knob centres KN = [70,472] (peg 1, up), [40,566] (peg 2, down), [28,452] (peg 3, up); the closest pair is 46.5 units apart. A peg tap picks the nearest knob within 24 (PEG_R). The picked knob has a ring of 21, a set ring of 24.
- Strings lie along the neck (nut y 513/518/523, neck end x 236 at y 509/518/527), then fan from x 228 over the soundboard to the bridge at x 280, y 498/527/556: 29 units apart at the bridge. A tap on the lute plucks the nearest string within 22 (STR_H); if the selected string and another are both within 10 (CLOSE) of the tap, the selected one is plucked and stays selected. A plucked string flashes for .6 s. Kit taps on strings are now at x 270 (y 499, 526, 553).
- The alms bowl is drawn at 22 x 16.5 units (the atlas was packed again, `pr` is now `dfbe71ef...webp`; the old atlas file was removed from `a/`). The Buddha sprite has a light warm tint (BU_TINT 0xFFE6CC).
- Moved to keep knobs and props apart: BUD [124,482], HAND [154,444], WAN [204,492], BOWL_AT [192,456], monk MONK_AT [270,470] (in from [400,470]).
- Kit shots with `--mini-shots`: stage 1-3, result, and from lute.py: `lute_stage3_autumn`, `lute_end1_leaf`, `lute_end2_bowl`, `lute_end3_wheel`, `lute_bloom`.
