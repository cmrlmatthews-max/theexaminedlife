# Art order (as built): boss_b1 "Carry It Anyway" (Level I boss, the Void)

Fixed camera (180, 390), zoom 1; tight cover per `art/FRAMES-l1.md` (468 x 832 units at x -54, y -26). No thinker, no plate. Painted files are in `a/` and named in `ART`; the code stand-ins stay as the fallback.

## 1. Layers and files
- `far` (`2232e02d...webp`, 1280 x 2294): one back painting, sky + far ridges + plain base, horizon at **y 180**. It replaces far, mid and near (no near layer; the scene is built with this one layer when it loads). Clear dark sky at x 70-290, y 20-180 for the Void.
- `play` (`4a1f7045...webp`, 1024 x 1024): the ground tile (512 px painting mirrored 2x2 so it has no seams). The code tiles it in 7 bands from y 180 to 806 (`BANDS`, tile scale band x `TS` .5), scrolling down with progress (`SCR`), each band shifted in x by `BX` so the mirror pattern does not line up.
- Weather (rain, a faint mist) and the dawn line, strands, streaks, star and sparks are code.

## 2. Sprites (`atl` = `2d356ab9...webp`, 1896 x 1040, drawn at scale .5; rects in `R`)
- `robe` 300 x 516 game units, anchored top centre, top at y 40 (x 180). Dark hood; a thin pale violet rim (a tinted, slightly larger copy, additive).
- `face` drawn 58 x 86 at (180, 130), inside the hood opening, in front of the swirl; tinted cool and dim (#B4ACCB).
- `swirl` drawn 230 (x .7 to 1.2), deep violet (#6A3FB0), alpha .12-.38, behind the robe, slow turn.
- `hand` 70 x 97 (painted right hand; the left is mirrored in code), rest at x 76 and 284, y 156.
- `wisp_0_a/b/c` (slow wisp, 3 poses, cycle a b c b at 4 per second), drawn about 1.25 x scale .8-1.35 by depth (about 40 to 60 units wide). `wisp_1_a/b` (fast wisp, 2 poses at 5 per second), rotated and flipped by heading. Each wisp has a code violet glow under it.
- `core` 24 x 29 (drawn about 14 x 17 for the lights), tinted per thinker light. The seven lights stay code glows.

## 3. Characters
- The Wanderer, back view, `wup` (`1977c8c3...png`, 400 x 200): 4 cells of 100 x 200 px (contact-left, passing-1, contact-right, passing-2), feet bottom centre, drawn at .47 (about 92 units), 7 fps loop, frame 0 idle. Lantern at his hip, offset (-10, -26) from his feet.

## 4. Plate
None (boss round).

## 5. Constants the lead may change
`ART`, `R`, `COVER`, `HOR`, `BANDS`, `SCR`, `TS`, `BX`, `VOID_X`, `ROBE`, `ROBE_TOP`, `FACE_Y` (130), `FACE_A`, `SWS`, `HANDS`, `WK` (wisp factor), `WUP`, `LANT_A`, `WY` (560), `RX`/`RY` (orbit 46x27, 36x21 in Wave III), `SEND_R` (40), `TRK`.
