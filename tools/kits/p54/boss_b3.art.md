# Art order: boss_b3 "Open Hands" (Level III boss, the mist spirit that fills your hands)

Fixed camera (180, 390), zoom 1; tight cover per `art/FRAMES-l1.md` (each full-screen painting is 9:16, shown at 468 x 832 units at x -54, y -26; `x = fx*468 - 54`, `y = fy*832 - 26`). No thinker, no plate. **3 new images** (1 back painting, 2 spirit parts, 3 treasures and cradles). Nothing is painted yet; code stand-ins draw everything and stay as the fallback. `ART` names only the existing Wanderer back-view sheet (`wup`, shared; do not order him).

## Care rules for the spirit (read first)
The spirit is an invented, symbolic figure: a **mist spirit of the valley with six arms made of mist**. It must NOT look like a Buddha, a bodhisattva, or a deity of any living religion: **no crown, no lotus, no halo or ring of light behind the head, no third eye, no jewellery, no meditation or seated pose, no hand gestures that read as ritual signs**. It floats upright, softly, like fog given a shape; the head is a smooth pale oval with two faint shut-slit eyes, no mouth, no ears, no topknot. The arms are loose curving ribbons of mist, three each side, ending in soft open hands. Gentle and a little sad, never frightening, no teeth, no claws. No death, bodies, poison, blood or weapons. No text, letters or symbols in any image. No game, studio or artist names.

## 1. Layers (one image: `back`)
- **back** (must, 9:16, one image; it replaces far, mid, play and near): the Misty Valleys of Level III in dusk-green light. Palette: jade #4F7E3E, ink #15171A, soft gold #E8C873, pale mist #F3E4B2 / grey-blue #7E9AA2. **Valley floor mist line at y 330** (fy 0.428): above it, three soft ridges in layers, nearer ridges darker; **behind the spirit (x 60-300, y 130-340) the ridges are a mid-dark ink-jade** so a pale mist figure reads against them. Sky above y 130 is the lightest part, warm pale gold-grey, empty. Below y 330: a still, wide **pale misty clearing**, even and mid-light, gently darker toward the bottom, **no detail, no paths, no rocks at x 20-340, y 390-620** (the eight cradles sit there; they must read on it). Bottom strip y 640-780 slightly darker (the Wanderer stands at y 716). No figure, no cradles, no treasure, no text.
- Fireflies, drifting mist, light pulses, the hold ring and the progress dots: code.

## 2. Sprites
Image 2, `spirit` (must): the spirit's parts on a flat green (#00B140) ground, 16:9, spaced apart. All pale mist: cool white-grey with a faint teal-jade edge light, soft translucent edges (painted, not vector), no hard outline.
Game sizes (units):
- **body**: the mist body from neck to a trailing tail, front view, 150 wide x 250 tall, a tall teardrop that widens at the shoulders and thins into mist at the bottom (the bottom 70 units fade out). No clothing, no belt, no ornament.
- **head**: 58 x 70, a smooth oval of denser mist, two faint shut-slit eyes, nothing else. No halo, no crown, no marks.
- **belly**: 100 x 100, a soft warm round glow (cream-gold, brightest at the centre, fading to nothing at the edge) for the body's centre. Code adds it as light.
- **hand_open**: one soft mist hand, palm down, fingers loose and slightly spread, 40 x 48 (code mirrors it for the left side and turns it).
- **hand_cup**: the same hand cupped palm up, as if holding something, 40 x 48.
The six arms themselves are drawn by code as curved mist ribbons from the shoulder to the hand; they are not in the sheet.

Image 3, `treasure` (must): the things the spirit gives, on a flat green ground, 16:9, spaced apart, at most 8 objects. Warm, calm, soft light, painted. Game sizes (units):
- **coin** 40 x 40 (a gold coin face-on, plain, no text, no head, no letters).
- **jewel** 38 x 42 (one cut gem, warm teal or amber, loose, not worn).
- **tablet** 56 x 64 (a heavy grey-gold stone slab with a few abstract carved lines, no letters or symbols; it looks heavy).
- **feast** 68 x 52 (a laden platter: fruit, bread, a folded cloth; no people, plain gold dish; it looks heavy).
- **crown** 96 x 72 (the last great treasure, a glowing crown of the self: a floating circlet of soft golden light with a few leaf shapes, bright, alone; it is an object only and is **never worn** by anyone).
- **cradle** 72 x 44 (an empty shallow dish woven of reed and mist, seen from slightly above, a pale gold rim; eight of these are placed by code).
- **firefly** 24 x 24 (a soft round glow dot, warm yellow-green, for the rising fireflies).

## 3. Characters
- The Wanderer, back view, from the shared Level I boss sheet `wup` (`1977c8c3...png`, 4 cells of 100 x 200 px, drawn at .47, about 92 units tall, frame 0 idle), the same as `boss_b1` and `boss_b2`. No new pose. He stands at the bottom centre, feet at (180, 716), idle, never covering a treasure; his lantern glows a little brighter during a hold.
- The spirit: a puppet. Body centre (180, 245); head centre (180, 142); belly glow centre (180, 270); shoulders left (146, 190), (142, 212), (146, 234) and the mirrored points on the right (214, 190), (218, 212), (214, 234); hands at rest left (62, 168), (40, 226), (62, 290), right (298, 168), (320, 226), (298, 290). The arms reach out over the clearing to give; in the last scene they fall open and fade.

## 4. Plate
None (boss round).

## 5. Constants the lead changes when the art arrives
`ART` (add `back`, `spirit`, `treasure`), `SP` (rects of body, head, belly, hand_open, hand_cup in the `spirit` sheet), `TP` (rects of coin, jewel, tablet, feast, crown, cradle, firefly in the `treasure` sheet), `COVER`, `HOR` (330), `CX` and `CY` (the eight cradle centres: columns 54, 138, 222, 306; rows 430, 520), `CROWN_AT` (180, 475), `BODY`, `HEAD`, `BELLY`, `SHO`, `HANDR`, `WANDER` (180, 716), `WUP`, `LANT_A`.

## Fitted (December 3, 2026)
Three files in `a/` (0.11 MB), named in `ART`: `back` (1280 x 2293 painting), `spirit` (atlas 972 x 496: body 150 x 245, head 55 x 73, belly 90 x 90 source 360 px, hand_open 40 x 47.5, hand_cup 54 x 29), `treasure` (atlas 756 x 136: coin 40 x 40, jewel 40 x 40, tablet 29 x 34, feast 68 x 46, crown 96 x 65, cradle 72 x 43, firefly 24 px source 48). All at 2 px per unit (drawn at 0.5); rects in `SP`, `TP`; painted sizes in `SPU`, `TSZP` (own aspect). Rules, times, targets and check positions unchanged.
- Back: the mist line is painted at fy .5, 0.07 low. The layer is raised the full 26 units (`COVER` y -52) so the line lands at y 364 (`HOR` 364); the clearing under it holds both cradle rows and the dark bottom strip carries the Wanderer.
- Spirit: a soft dark fill (`V.bd`, alpha .45, no light) now stays behind the spirit over the painting so the pale mist reads. The belly was re-cut as a feathered glow (no rim, pink fringe removed); the belly cap (.45, 90 units) is unchanged and `boss_b3_no_aura` passes. The firefly was re-cut as a clean radial glow and is used for the lantern core and the crown glow. Hands: hand_open on the arms, hand_cup in the bloom (arms fall open, palms up). The stand-in mist band is hidden over the painting (it had a hard top edge).
- Care: the tablet's carved marks looked like script; they are blurred out in the sprite and it is drawn at 29 x 34. The painted head is a calm mask with shut eyes; no crown, ring, halo, lotus or seated pose; the crown circlet is an object far from the spirit.
- Fallback: with the files blocked the stand-in drawing plays as before (`noart` check passes).
- Weak: the body keeps a faint teal and pink edge fringe from the key; the heavy tablet reads small beside the feast; arm ribbons meet the wrists loosely; the head looks like a mask laid over the body (read once on a device for any religious look).
