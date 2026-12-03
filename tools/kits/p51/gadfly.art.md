# The Gadfly: art order (gadfly, socrates, Level II, kit group p51)

Fixed camera (180,390), zoom 1, no parallax, no near layer. Tight cover (art/FRAMES-l1.md): every back painting is 9:16, shown at 468 x 832 units, x -54..414, y -26..806. Image fraction to units: x = fx*468-54, y = fy*832-26.
Land II: teal #2F7470, marble #EDE6DA, bronze #A8743A, warm sun #FFD9A0, pre-dawn. Paint cool shadows. No death, bodies, poison or violence anywhere (no weapons drawn, no cup being drunk).
Up to 6 new images, in this order. Marked must or nice.

## 0. The six images
1. back1 (must): back painting for Stages I and II, the agora steps. 9:16, 1280 x 2293.
2. back2 (nice; without it Stage III draws its own city by code over a dimmed back1): back painting for Stage III, Athens from above. 9:16, 1280 x 2293.
3. props (must): props sheet on flat pure green, 5 columns x 4 rows of square cells of 256 px, sheet 1280 x 1024.
4. horse (must): horse parts sheet on flat pure green, 1280 x 1024 (cells below).
5. people (must): citizens and Socrates on flat pure green, 4 columns x 6 rows of cells of 384 x 458 px, sheet 1536 x 2752 (9:16).
6. plate (must): the finished painting that blooms at the win, 1080 x 2340.
Wanderer: not in this game (the player is the gadfly). No new Wanderer pose. No near overlay (nothing needs to pass in front of the sprites).

## 1. Layers (back, no mid, no near)
Far and play are ONE image per back painting. Both back paintings share the same sky, horizon and ridge so Stage III can crossfade from back1.
Shared by both: pre-dawn sky from deep teal at the top to a warm gold band at the horizon; horizon band centred at y = 255 (gold band y 240-270); distant hills and the Acropolis (rock with a small temple, left, x 20-130, rock base at y 255, temple top at y 150) on the horizon; in front of them a grassy ridge whose crest line is at y = 322 across the full width (the great horse lies on this line; keep the ridge top from x 20 to 345 and y 190 to 322 EMPTY of detail: only sky and distant hills behind it). Below the crest, grass and olive trees fade into the scene below.
- back1 (the agora, Stages I and II): below the ridge, broad marble steps across the whole width, as flat as a stage set.
  Upper tread (where row 1 citizens sit, feet y = 425): a clear marble strip y 395 to 430, x -20 to 380. Upper riser (vertical face) y 430 to 478.
  Lower tread (row 2 citizens, feet y = 525): clear strip y 490 to 530. Lower riser y 530 to 575.
  Plaza floor of marble paving y 575 to 780 (Socrates stands at (168,700); a cup is set at (236,592) and a cloak at (128,592)); keep the plaza clear and quiet, especially the lower corners (y > 660).
  Nothing painted with the look of a game object on the treads or plaza (no icons, no pots, no figures). Marble stoa columns, a plane tree or broken column drums may frame the far left (x < 24) and far right (x > 346) edges only.
- back2 (Athens from above, Stage III): below the ridge, a terraced hillside city in three flat clear plaza strips, each 48 units tall and spanning x 12-348:
  market strip y 392-440 (feet line y = 430: stalls, awnings and the stoa behind it, y 330-392);
  gymnasium strip y 477-525 (feet line y = 515: a colonnade and palaestra courtyard behind it, y 440-477);
  harbour strip y 562-610 (feet line y = 600: stone quay, ship masts and a sliver of sea behind it, y 525-562).
  Foreground terrace of stone y 640 to 780 (Socrates stands at (168,700)); quiet, with the lower corners (y > 660) very dark and plain.
  Roofs and walls between the strips are soft and low contrast so small citizens read against the strips. Warm lamp windows are welcome.
Light: key light from the upper left (sun not yet up, a warm glow on the horizon at x 330, y 255); code adds a dawn glow that grows as the city wakes.

## 2. Sprites
### props sheet (cells are 256 px; each object fills about 80 percent of its cell, centred; code draws each cell at the listed size in units)
Row 0: bubble (blank speech bubble, tail pointing down, off-white with a thin lead outline) 62 u; bubble-crack (the same bubble with one clean crack across it) 62 u; shard-a, shard-b, shard-c (small bubble shards) 20 u each.
Row 1: icon-crown, icon-coin, icon-laurel, icon-scroll, icon-sword 36 u each.
Row 2: icon-mask 36 u; ring (a soft gold-white ripple ring, empty centre) 70 u; cup (a plain empty clay cup, one handle, calm) 36 u; cloak (an old frayed brown-grey cloak, folded, seen from above) 64 u; lamp (a small unlit bronze oil lamp, hanging by a short chain from the top of the cell) 40 u.
Row 3: lamp-lit (the same lamp with a small flame) 40 u; fly-a (a gadfly seen from the side facing right, wings raised) 36 u; fly-b (the same, wings lowered) 36 u; two cells empty.
Icons: strong flat shapes that differ in shape AND colour: crown gold, coin bronze with a plain disc, laurel wreath green, scroll cream, sword steel-grey blade pointing up (a plain icon, no blood, nothing drawn), mask terracotta theatre mask with a calm smile.
### horse sheet (2 px per unit; each cell is drawn at cell/2 units; bottoms of objects 12 px above the cell bottom, centred)
Cell stand-a [0,0,640,640]: the great horse of Athens standing, head high, three-quarter side view facing right, noble, marble-cream coat with bronze shadows and a teal mane, tail down; about 260 u wide and 300 u tall (object 520 x 600 px); hooves on the cell bottom.
Cell stand-b [640,0,640,640]: the same horse, mane tossed, head turned slightly up and back.
Cell body [0,640,800,384]: the horse lying on its belly, facing right, legs tucked, a neck stump on the right end, NO head, NO tail; about 250 u long and 120 u tall (object 500 x 240 px); belly on the cell bottom.
Cell head [800,640,320,384]: the sleeping head resting on the ground, facing right, eyes closed, one ear up; about 96 x 84 u (object 192 x 168 px); nose at the right edge of the object, 14 u of neck on the left to overlap the body.
Cell tail [1120,640,160,384]: the tail hanging straight down, root at the TOP centre of the cell (the pivot), about 24 u wide and 175 u long, soft and flowing, teal-cream.
Placement in the game: ground line y = 322; body cell centred at x 155 (the body spans x 10 to 295); head cell centred at x 300 (head spans x 248 to 350, ear tip near (304,224), nose near (342,300)); tail root at (44,262), on the rump (the tail hangs 175 u down from there and swishes through a quarter circle to the right, radius 190).
### lamps on the horse (code hangs them): flank (150,252) on the flank, neck (262,200) at the mane, ear (304,236) beside the ear. Keep the mane and back free of detail at those three points.
### Other sizes (code, no art): the question ring, the bubble shards burst, the glow and the sparks are drawn by code.

## 3. Characters (people sheet; 3.6 px per unit; feet on the line y = 440 of each cell; figure centred; code draws a cell at 106.7 x 127.2 u)
Cell (col, row) = [col*384, row*458, 384, 458].
Citizens: six different Athenians (mix of ages, builds and hair; chiton and himation in marble, ochre, rose, teal, olive and bronze; calm faces; no weapons). Row r = citizen type r (0..5). Column 0 = doze: sitting slumped on the step with the chin down, eyes closed, 44 u tall (158 px). Column 1 = wake: sitting up, blinking, eyes open, a surprised small frown, 54 u tall (194 px). Column 2 = argue: standing, one arm raised, mouth open, mid-argument and cheerful, 64 u tall (230 px). All face the viewer, a little to the right.
Socrates: column 3, rows 0 to 3, all facing RIGHT, feet on the line y = 440, 100 u tall (360 px), old plain cloak, bare head, snub nose, kind eyes, calm and dignified, no jokes at his cost: row 0 stand (idle, hands loosely together); row 1 ask (one open hand held out, head tilted); row 2 stride (mid-step, for the walk, sliding by code); row 3 finger (right index finger raised high; the fingertip must be about 12 u above the head top and 14 u to the right of the body centre: the fly lands there). Column 3 rows 4 and 5 stay empty. A dead stop of the code figure when art is missing is fine.
Frames used in the game: citizens (col 0..2, row 0..5); Socrates (col 3, row 0..3). No loops (code bobs and squashes them a little).

## 4. Plate
The great horse of Athens standing over the waking city at dawn, mane lifted, small crowds arguing in the plazas below, one tiny gadfly in the light above its head. 1080 x 2340.

## 5. Constants the lead changes when the art arrives
`ART` (add back1, back2, props, horse, people, plate), `COVER` (468 x 832 unless the art differs), `GROUND` (322), `ROWY` (row feet y 425 and 525), `D3Y` (Stage III band feet y 430, 515, 600), `SOC` (Socrates feet (168,700)), `HB` (horse part positions), `TAILR`/`TAILL` (tail root and reach), `LAMPS`, `NOSE`, `FING` (fingertip offset), `CUP`, `CLOAK`, rects `PR` (props cells), `HR` (horse cells), `PE` cell size and feet line.

## 6. Fit notes (painted art wired in; December 2026)
Files in `a/` (6, 0.81 MB): back1 `ddf9096e54bc29897b35deb57057f0d0.webp` (v2 with the light strip at fy 0.252-0.361 taken out by a per-region brightness offset; v3 not used because its ridge is 0.1 too low for the horse), back2 `70128ebab68c92d0d90aabe04e9f0e6d.webp`, props `d22c0fbdea8f870b9eff6f3b43cb550d.webp` (atlas 640 x 352, every cell at 2 px per unit of its game size), horse `87959651b89b9aecd761727163904939.webp` (cells as ordered, 2 px per unit; the head piece has its cut neck end feathered over 17 u, so the joint on the body does not show), people `46f952f6ecf37034c4404f7d98155833.webp` (960 x 1716: cells 240 x 286, 2.25 px per unit, soles on y 272), plate `607dc19207f735a2297878efe2cd239b.webp` (1080 x 2340).
Constants changed from section 5: `ROWY` [446,528] (the painted treads are 0.04 lower than ordered: upper tread y 426-454, lower tread y 497-533), `D3Y` [410,524,628] with back2 drawn `B2DY` -12 units higher (market plaza feet 410, gymnasium courtyard 524, harbour quay 628, the quay is a thin paved strip above the water), `PE` {cw 240, ch 286, fy 272, k 2.25}, `PRA` (props atlas rects), `HB.head` x 267 (the painted head is 150 u wide; nose at x 342), standing horse scale `SS` .92 (head top y about 60, clear of the top bar), `FING` [-12,-101] (measured on the finger pose), `LAMPS` neck [236,194] (the mane line of the neck stump), `NOSE` [336,294]. Unchanged: `COVER`, `GROUND` 322, `SOC` (168,700), `TAILR` (44,262), `TAILL`, `CUP`, `CLOAK`, flank and ear lamps, all rules.
Back1 to back2 is a plain fade (the two paintings do not share a ridge: back2 crest fy 0.31, back1 0.40). The painted lying horse is larger than ordered (body 267 x 162 u, head 150 x 135 u), because the pieces share the standing horse's scale; it covers the Acropolis rock in Stages I and II (the temple shows left of the rump).

### Polish (lying horse re-posed, December 2026)
The head piece is drawn over the body's neck stump: its neck-end anchor (head cell px (28,190), the top of its cut and the start of its mane) sits on the stump's mane end (body cell px (598,60)), the head scaled `HSC` .82 and turned `HROT` 14 degrees nose-down about that joint, so the neck arches up from the stump and the face points down and right, eyes closed. Body and head together are scaled `LK` .96 about the ground point (44,322) under the tail root. Joint in world units `HJ` (245.6,172.2). The tail piece, `TAILR` (44,262), `TAILL`, the wedge and all tail times are unchanged. The muzzle ends at x 339 (inside the 354 limit).
New positions: `NOSE` (338,242) (the painted muzzle; the 30-unit box is unchanged), `LAMPS` flank (120,214) on the body, neck (208,183) on the mane crest, ear (282,171) behind the ears. `HB.body` x 150.56 (155 scaled about x 44), `HB.stand` (180,322) so the hooves are on y 320 both lying and standing (the lying body's lowest hoof is at y 320). A soft dark-green contact shadow (300 x 26 units, centre (152,320)) lies on the ridge under the horse and narrows under the standing horse. The kit module uses the new nose point (338,242) wherever it put the fly on the old one.
