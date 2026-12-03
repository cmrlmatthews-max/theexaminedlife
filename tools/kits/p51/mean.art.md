# Art order: The Golden Mean (mean), Level II, Aristotle

Fixed camera (180,390), tight cover (art/FRAMES-l1.md): each layer is a 9:16 painting shown at 468 x 832 units, x from -54, y from -26.
Image fraction to units: x = fx*468 - 54, y = fy*832 - 26. Marble Coast palette: teal #2F7470, marble #EDE6DA, bronze #A8743A; warm sun #FFD9A0 high on the RIGHT, cool teal shadows. Mood: open, warm, curious, bright. Late afternoon (the plate is the same place at sunset).
The game is a side view: the Wanderer walks left to right along a long beam over the sea. Only 5 images are ordered (4 must + plate must) and 1 nice. No new Wanderer pose: the shared walk sheet is used and the code tilts him.

## 1. Layers (1280 x 2200 px WebP, under 700 KB each; back has no alpha)
- **back (MUST, 9:16, one image: far and play together, no parallax).** Warm Mediterranean sky; thin sea haze on the horizon at y 340; far pale cliffs on the horizon (left x 0-120 and right x 270-360, no higher than y 290); calm teal sea from y 340 to the bottom, with a soft sun glitter path under the sun at upper right (sun glow about (290, 150), partly cut by the frame).
  Key shapes the game stands on (design units, these must match):
  - the BEAM: a plain dark wood plank, top surface at **y 470**, 14 units thick (y 470-484), from x 64 to x 306, straight and level, no knots that look like game marks, no gold on it (the game lights it). Its ends rest on the two pillar tops.
  - LEFT PILLAR: a round marble column standing in the sea, flat top at **y 470**, x from the left edge (cut by the frame) to x 70; shaft goes down to the water at y about 690 with foam at the base. Aristotle stands on this top at (34, 470).
  - RIGHT PILLAR: same marble, flat top at **y 470**, x from 304 to the right edge (cut by the frame); shaft to the water at y about 690. Items rest on this top at (332, 470). Keep the air above both tops (y 380-470) empty so an item or an icon can glow there.
  - LEFT ROCK: a low sea rock with a flat top at **y 590**, x 18-124; the creature on the left stands at (72, 590). Foam at its base around y 640.
  - RIGHT ROCK: same, flat top at **y 590**, x 236-342; the creature on the right stands at (290, 590). Foam at its base around y 640.
  - Keep y 60-200 (the dial) calm sky: no clouds with hard edges. Keep both lower corners (y > 660) dark-teal and quiet.
  - Nothing painted that looks like a creature, an item or a game mark.
- **near (NICE, 9:16 mostly transparent, scale 1.0 like back).** Only soft foam and two dark wet rocks at the very bottom: the left and right edges below y 690, nothing above y 650, nothing in the middle. Skip it if quota is short (the code draws a dark teal vignette and foam).

## 2. Sprites (objects on a flat pure green ground, grid, 2 px per game unit; game size = rect / 2)
**Sheet "creatures" (MUST), 3 columns x 2 rows, cells 256 x 256 px (128 units), each creature centred, feet at 8 px above the cell bottom. One calm pose each (code does the wind-up and the shove: scale, lean, glow). No blood, no teeth shown wide, soft kind faces; they are temptations, not enemies.**
Row 1 faces RIGHT (stands on the left rock, anchor .5,1):
- wolf, crouched and wary, grey-blue fur, ears back (fear: too little). Game size 84 x 66.
- miser's chest, a squat bronze-bound chest with two small hands hugging a coin and a worried eye (too little). Game size 76 x 64. (Puppet style; one still is enough.)
- mouse, small, timid, hunched, big ears (understating). Game size 52 x 44.
Row 2 faces LEFT (stands on the right rock, anchor .5,1):
- fire spirit, a tall soft flame with a calm face and two ember hands (rashness: too much). Game size 66 x 88.
- spendthrift, a bright plump little figure in a flowing robe tossing a few coins up (too much). Game size 70 x 84.
- peacock, chest out, tail fanned wide and tall (boasting). Game size 92 x 84.
**Sheet "props" (MUST), 3 columns x 2 rows, cells 192 x 192 px (96 units), centred:**
- scroll, a rolled papyrus with ribbon, lying on its side. Game size 46 x 30.
- wax tablet, a wooden frame with scored wax and small practice marks. Game size 54 x 40.
- walking-path marker, a small stone waymarker (a short stele with a carved footprint and a gold band). Game size 36 x 60 (feet at the bottom).
- icon "comfort": two small figures, one with a hand on the other's shoulder. Game size 56 x 56, painted as a round glass-medallion, gold rim.
- icon "joke": two small figures laughing, one with raised hand. Game size 56 x 56, same medallion.
- icon "teacher": a figure with a raised hand before a scroll with a question mark. Game size 56 x 56, same medallion.

## 3. Characters
- **Wanderer (shared, nothing new):** walk sheet `a/722a3398001272ffef27395bfcc9f0e9.webp` (frame 0 = idle, frames 8-23 = the walk loop), 90 units tall at scale .45, facing right, feet on y 470. The game tilts him by code (up to 14 degrees) for his lean.
- **Aristotle (MUST), one pose sheet, 4 cells in one row, each cell 160 x 224 px (80 x 112 units), figure about 200 px = 100 units tall, feet 8 px above the cell bottom, anchor (.5,1), all facing RIGHT (toward the beam):** 1 stand (calm, one hand holding a small scroll), 2 nod (head slightly bowed, same stand), 3 teach (right hand raised, palm open), 4 stride (mid-step, facing right, for the bloom walk). Grey-bearded, dark himation over a light chiton; match the trading card. Idle at (34, 470) on the left pillar top; in the bloom he steps out beside the Wanderer. Calm, no jokes.
- No other characters.

## 4. Plate (MUST, 1080 x 2340 WebP)
A broad golden bridge between two sea cliffs at sunset, two small figures walking along it (one with a hood, one older with a beard), warm sky, glittering sea. Same two pillars as the back painting if it is easy.

## 5. Constants the lead changes when the art arrives
`ART` (back, near, creatures `cr`, props `pr`, aristotle `ar`, plate), `R` (atlas rects: creatures and props), `AR` (Aristotle cell rects), `BEAM_Y` (470), `BEAM_X0/X1` (64, 306), `W_X0/W_X1` (Wanderer start/end x: 84, 294), `ARI` (34, 470), `ITEM` (332, 470), `ICON` (330, 408), `LROCK/RROCK` (72/290, 590), `HORIZON` (340), `COVER`.

## 6. Fitted (final, December 2)
Files in `a/` (5 new, 0.39 MB; the Wanderer walk sheet is shared): back `7ffbcf2d...`, creatures `53530a08...`, props `cd81de9b...`, Aristotle `9c6b4a8e...`, plate `ad6e9d55...` (sheets re-saved as lossless-alpha WebP). No near layer was painted: the game builds it only if `ART.near` exists.
Layout as painted (these replace the numbers above where they differ): beam top surface y 483 (`BEAM_Y` 484), beam visible x 20 to 344, pillar caps flush at both ends and mostly off-screen; rock tops y about 646 (left x 0-126, right x 250-360), creatures stand at (84, 650) and (290, 650); horizon y 327; sun glow at the right edge (about y 140); Aristotle stands on the beam's left end at (30, 484); the item rests on the beam's right end at (328, 484); the icon stays at (330, 408); the Wanderer walks from x 84 to x 294.
Sprites: the rects `R` are the tight boxes of each object on its sheet; game sizes are in `GS` (wolf 87x62, chest 67x60, mouse 43x44, fire 63x84, spendthrift 64x80, peacock 85x82, scroll 46x30, tablet 54x42, marker 34x60, icons 56x56). Aristotle: 4 cells 160 x 224 px, scale .49, anchor (.5,.96); his himation is teal.
Weak: (Dec 3) the scene is shifted up 26 units (the full tight-cover allowance, cover y -52): beam top 458, rocks 624, so the left creature's feet (624) now clear the pad ring top; the teacher medallion has no question mark; the Wanderer's hood and the painted plate figures differ a little in style.
