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
