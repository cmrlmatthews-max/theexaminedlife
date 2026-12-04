# Art order: boss_b4 "The Three Lenses" (Level IV boss, the Dilemma Engine at the foggy junction)

Fixed camera (180, 390), zoom 1; tight cover per `art/FRAMES-l1.md` (the full-screen painting is 9:16, shown at 468 x 832 units at x -54, y -26; `x = fx*468 - 54`, `y = fy*832 - 26`). No thinker of its own, no plate. Land l4, Clockwork City: bronze #A0612E, amber #E0A040, deep blue #1E2E55, lamp-amber key light from the left, cool blue shadows. Mood: calm, foggy, patient. Nobody is on or near the rails in any picture; no text, letters or numbers; no weapons, no blood, nothing in danger.
At most 5 images; this order asks for 2 (`back`, `atl`). Nothing is painted yet: the code stand-ins draw everything and stay as the fallback. `ART` now names only the existing shared Wanderer sheet (`wup`).

## 1. Layers (ONE back painting; far, mid and play are one image; the camera never moves)
- **back (must, 9:16, reuses the Level IV city look): a rail junction in the Clockwork City at dusk, thin cool fog.** Scenery only.
  - Far skyline y 40..262: deep-blue brick and bronze rooftops, small clock faces without hands or numerals, chimneys and a few warm windows, soft in mist. **x 80..280, y 60..256 stays calm and mid-dark**: the Engine (a sprite, 200 x 196 units, feet at (180, 252)) stands in front of it.
  - **Fog line (where the ground starts): y = 262**, full width. Below it a flat dark blue-brown gravel and cobble yard in gentle perspective, amber near the left, cool on the right, even in tone so small figures read on it. No people, no figures, no stalls, no posts, no signs.
  - **Rails, painted flat on the yard (key shapes, gauge 22 units, bronze rails, pale sleepers):** MAIN line x = 180 from y 262 to the junction **J = (180, 470)**; STRAIGHT line from J down to a small stone buffer block at **(180, 562)**; RIGHT branch from (182, 470) through (205, 505), (245, 530) to a buffer block at **(290, 545)**; SIDING from (178, 498) through (150, 520), (118, 540) to a buffer block at **(88, 556)**. Slight curves only where listed. Keep 40 units of plain yard on both sides of every rail (people and props are sprites placed there).
  - **Lens tray: a darker, plain band y 556..650**, full width (three lenses rest on it at x 64, 180, 296, y 598). Nothing painted on it; it may be a soft shadow of the foreground.
  - Lower corners (y > 660, x < 110 and x > 250) quiet, dark and empty (the pad and A/B buttons sit there). The centre x 130..230, y 660..746 stays plain (the Wanderer stands there, a sprite).
  - No fog painted over the yard that hides the rails (the code adds drifting fog sprites).

## 2. Sprites: ONE sheet `atl` (12 objects, flat pure green #00FF00 background, 4 px gap, 2 px per game unit; game size = rect / 2)
Painted, soft shading, deep-blue shadows, amber highlights, no hard black outlines, centred in the rect. Sheet 1536 x 490 px. Rects [x, y, w, h] px, constant `R` in `mini/g/boss_b4.js`:
- **engine_body** [2,2,400,392] (200 x 196 units): the Dilemma Engine, front view: a squat bronze-and-blue clockwork machine with a broad chimney-shaped head, a round furnace chest with a round plate (no gear drawn on it), two stubby shoulders with an empty socket on each side where the beam arms leave, calm and heavy, not angry. NO eyes (separate), NO gears turning (separate), NO pans (separate). Feet at the bottom centre.
- **pan** [406,2,160,68] (80 x 34): one shallow bronze scale pan seen slightly from above with three short chain stubs on top; level and symmetric (code mirrors it for the other side and swings it).
- **gear** [570,2,128,128] (64 x 64): one flat bronze-gold gear, twelve teeth, a round hub, seen face-on; 12-fold symmetric (code turns and scales it, 24 to 60 units).
- **eyes** [702,2,112,44] (56 x 22): the Engine's two round furnace-eye glows, warm amber, side by side 36 units apart on a transparent-looking soft glow (draw on green with a soft edge; code fades them).
- **train_engine** [818,2,56,132] (28 x 66): a small steam engine seen from ABOVE, pointing DOWN (front at the bottom edge): bronze and deep blue, round boiler, a chimney, a warm headlamp at the front. Nobody aboard.
- **train_car** [878,2,52,104] (26 x 52): one small covered goods car seen from above, same style, pointing down, a plain roof, a pale parcel crate visible on top. Nobody aboard.
- **lens_gold** [934,2,192,192] (96 x 96): a round glass lens in a painted bronze rim, 6 units thick, the glass clear with a faint gold tint and one soft highlight; a small bronze handle notch at the top. The glass stays see-through (the code tints and glows it).
- **lens_silver** [1130,2,192,192]: the same lens, silver rim, a faint cool silver-blue tint.
- **lens_bronze** [1326,2,192,192]: the same lens, warm bronze-copper rim, a faint warm rose-amber tint.
- **bell** [2,398,72,72] (36 x 36): a small brass warning bell on a short bracket, UNRUNG, base at the bottom centre.
- **signal_lamp** [78,398,60,80] (30 x 40): a rail signal lamp on a short post, lantern glass clear and UNLIT, base at the bottom centre.
- **switch** [142,398,80,80] (40 x 40): a siding switch lever on a small stone base, lever upright, plain.
Everything else is code: tracks glow, fog, steam, the lens marks (gold glows, silver threads, bronze lines), the beams, dawn, stop icons (stall, clinic, letter, parcel, huts).

## 3. Characters
- **The Wanderer** (shared, not ordered): the Level I boss back-view sheet `wup` (`1977c8c3...png`, 4 cells of 100 x 200 px, drawn at .47, about 92 units tall, frame 0 idle), standing at (180, 735), watching the junction from behind. No new pose. A small lantern glow is code.
- **Figures on the scale pans (idle only, none ordered).** About 56 units tall, standing on a pan, drawn at 0.28 of the cell px (cell 200 px figure = 100 units). Idle poses reused from the Level IV games' sheets:
  - Aquinas: sheet `aq` of `lights.art.md`, cell 0 "idle" (hands folded in his sleeves).
  - Kant: sheet `kant` of `rule.art.md`, cell 0 "stand" (cane planted, one hand behind his back).
  - Mill: sheet `ml` of `corner.art.md`, cell 0 "idle" (standing straight, hands loosely held).
  - The Weaver (a symbolic guide with no face and no likeness of any real person): sheet `wv` of `web.art.md`, cell 0 "idle" (cloaked, hood up, seen from behind, no face).
  Left pan holds Mill / Kant / Weaver in Waves I / II / III, right pan holds Weaver / Aquinas / Kant. No words, no speech. Until those paintings exist the code draws stand-in thinkers and a faceless hooded Weaver.
- Scene people (small, in fog, far from the rails): the shared folk sheet (`a/8d71803d8af648c046a650f2e2d8c565.webp`, 6 cells 80 x 130, drawn at .22 about 28 units tall; cells 0 and 3 stand), tinted in code. Not ordered.

## 4. Plate
None (boss round).

## 5. Constants the lead changes when the art arrives
`ART` (add `back`, `atl`, and the four figure keys `aq`, `kant`, `ml`, `wv`, plus `folk`), `COVER`, `R` (atlas rects), `ENG` (Engine feet 180, 252, size 200 x 196), `GEARS` (gear places and sizes), `EYES`, `PANS` (pan centres (46, 196) and (314, 196)), `FIG` (figure cell size, idle cell, scale .28, feet on the pans), `TRK` (rail polylines), `JUNC` (180, 470), `LREST` (lens rests), `LR` (lens radius 46 units), `WAND` (180, 735), `LANT_A`.

## Fitted (December 4, 2026)
Files in `a/`: `back` b694f96b...webp (1280 x 2293, 68 KB), `atl` d76595a7...webp (1400 x 616, 82 KB; 12 parts re-packed at 2 px per unit, each trimmed and kept at its own aspect, rects in `R`), reused: `aq`, `kant`, `ml` (idle cell 0, drawn at .28) and `wv` cff1eee9...webp (painted Weaver, cell 0, same file as `web`). Two new files, 0.15 MB. Code Weaver (`weaverTex`, drawn as web.js does) stays as the fallback, as do all stand-ins.
- Sizes (units = rect / 2): Engine body 155.5 x 196 (feet 180,252), pan 80 x 43, eyes 56 x 22.3 (at 180,104 on the head), gear 64, train engine 25 x 66, car 23 x 52, bell 33.5 x 36, lamp 21 x 40, switch 36.5 x 40. Lens sprites: glass cut out (feather r 128-136 px of 177), ring and bail loop kept; disc centre inside the rect in `LENSC`; the code tint is a little stronger with art (.2 / .3).
- Back: COVER unchanged (no shift). The painted rails sit about 90 units higher and spread wider than ordered: measured fog line y 222, fork y 388, buffers y 540-566, tray y 596-654. `TRK`, `JUNC`, `CARP`, `ENGP` follow the painting (left branch = siding, symmetric about x 180). `FOGY=START=252` (train comes out under the Engine's feet; painted train and its lamp glow are drawn behind the Engine, z -611), `STOP` 428 -> 360 (48 before the fork; TRAVEL 30 s unchanged), `GLIDE` 452 kept.
- Engine: `GEARS` 3 (chest 180,158 r 30; two small at 136,176 and 224,176 r 11), `CHEST` (180,158), `BEAMY` 140, new `SOCK` (the beam leaves by the two painted sockets; it is not drawn over the body), pans `PANS` y 196 -> 190 (bottom 211.5, clear of the banner), chains drawn to the painted chain tops, `FIGF` y 187.
- Positions moved (forced by the painted rails): `WAVES` third-way places W1 (124,404) -> (116,356); W2 [(124,352),(124,436),(236,352),(236,436)] -> [(100,342),(140,356),(260,342),(220,356)]; W3 (132,492) -> (120,396). OFFL / OFF3 unchanged. The check file needed no change (all its numbers come from the game; boss_b4_clear_of_tracks passes with the new places).
- Weak: the Wave I and II places lie closer together than before (rails leave little clear yard in y 300-540); the painted train car is pale grey and reads ghostly inside the fog glow; lenses at rest overlap the pad ring corner slightly (as before); fog sprites are strong over the painting (code, unchanged); folk sheet for the three fog people not used (stand-in people kept).
