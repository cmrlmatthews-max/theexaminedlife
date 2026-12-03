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
