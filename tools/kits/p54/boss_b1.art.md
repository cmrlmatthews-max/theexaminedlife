# Art order: boss_b1 "Carry It Anyway" (Level I boss, the Void)

Fixed camera (180, 390), zoom 1; tight cover per `art/FRAMES-l1.md` (each full-screen layer shown at 468 x 832 units, x -54, y -26). Design space 360 x 780. No thinker, no plate.

## 1. Layers
- **far** (depth .15): storm sky above the horizon, plum to slate, a gold band low at the horizon. Reuse the Level I storm far sky `34867c01...webp` if it fits (its band sits near y 362; this round needs the horizon at y 180, so a re-paint or a shift is likely). Keep a clear dark space above the horizon for the Void (x 70 to 290, y 20 to 180).
- **mid** (.45): far cliffs and low dark ridges at the horizon, y 150 to 190. Nothing taller than y 130 at the centre.
- **play** (the ground, scrolls toward the player): one seamless vertical tile, 256 x 256 px in the stand-in, painted dark plum-slate stone and dust, low contrast, no shape that looks like a target. The horizon is at **y 180**; the plain fills y 180 to 806. The code draws it as 7 bands (y 180-215, 215-255, 255-305, 305-370, 370-455, 455-570, 570-806) with tile scale .25 to 1.45 for perspective; a painted perspective plain can instead be one tile with `BANDS` set to one band. Tile height in game units = tile px x band scale.
- **near** (1.35): dark framing only: rocks and grass tips at the far left and right edges, x < 40 and x > 320, y 300 to 700. Nothing in the lower corners below y 660 that reads as an object.
- Weather: rain and a low mist are code particles.

## 2. Sprites (game size in units)
- `void_robe` 300 x 300: the Void's hooded robe, anchored top centre, placed so its top is at y 40 (x 180) when risen; the lower part is hidden by the ground. Dark violet-black, pale violet rim.
- `void_face` 60 x 69: the face inside the hood. Pale violet-grey, hollow dark eyes with a small pale light, a closed calm mouth. Centre at (180, 104) when risen. Not frightening: uncanny, sad, still.
- `void_swirl` 150 x 150 (grows to 255): a violet spiral that turns behind the face. Additive.
- `void_hand` 64 x 52 (two, one mirrored): reaching hands, rest at (76, 156) and (284, 156), they reach down and in during Wave II.
- `wisp_0` 44 x 52 (slow wisp, 8 frames, bob): dark teardrop with a violet rim and two pale eyes. Drawn at scale .6 (far) to 1.15 (near).
- `wisp_1` 60 x 30 (fast wisp, 8 frames): a dark streak pointing right (the code rotates and flips it).
- `core` 32 x 32: a soft white diamond with glow, tinted per light. The seven lights are **code glows** (not painted), tinted: Kierkegaard #7A3E6E (drawn lifted to #B07AA8), Nietzsche #B0283A (#E05A66), Camus #D9A93A (#F0C860), Sartre #E08A2E (#F0A850), Beauvoir #E8A59A (#F2C0B8), Frankl #F5C66A (#FFE090), Fromm #5FBF5A (#8FE08A).
- Dawn line, strands, streaks, the star and the sparks are code.

## 3. Characters
- The Wanderer, **back view** (walking north, away from the player): a 12-frame walk loop, 6 x 2 cells of 119 x 200 px, anchor (.5, 1), frame 0 idle, 90 units tall (scale .45), key `wup`. No thinker. The Void is a puppet of rigid parts (robe, face, swirl, two hands) listed above.

## 4. Plate
None (boss round).

## 5. Constants the lead changes when the art arrives
`ART` (add `far`, `mid`, `near`, `play`, `void_robe`, `void_face`, `void_swirl`, `void_hand`, `wup`); `COVER` (the cover rect); `HOR` (180, the horizon); `BANDS` (ground bands and their tile scales); `SCR` (scroll distance, units); `TILE` (stand-in tile size); `VOID_X`, `ROBE`, `ROBE_TOP`, `FACE_Y`, `FACE_R`, `HANDS` (the Void's parts); `WY` (560, the Wanderer's feet), `LANT` (lantern offset from his feet); `TRK` (the progress track at x 344).
