# PAINT-KIT: the test harness for painted games (Plan 6, Phases 50–54)

The kit tests every painted game with the same standard checks. You add one small module with the game's own rules.
Groups: `p49g` leap · `p50` idols sisyphus doors cages rose · `p51` gadfly mean garden thieves yours above ·
`p52` lute water butterfly shared kitchen · `p53` lights rule corner web · `p54` boss_b1 boss_b2 boss_b3 boss_b4.
`p55` (Phase 55) tests the page around the games: the open API of `startMini`, the artifact spots, the saved results, the gallery, the Arcade, and the 25 instruction cards. It runs every module file in `tools/kits/p55/`.
Code: `Kit.PAINT_GROUPS`, `Kit.PAINT_JS`, `paint_open`, `paint_group`, `paint_game` in `tools/kit.py`.

## Run it

```
cd /home/claude/el && flock /tmp/elkit.lock python3 -u kit.py work/index.html --blobs blobs --only p50 --mini-ids idols > /tmp/idols.log 2>&1
grep "❌" /tmp/idols.log
```

- Always use `flock /tmp/elkit.lock`. Only one kit run at a time.
- Always `grep "❌"` the log. An `--only` run can print `RESULT: PASS` with ❌ lines.
- `--mini-ids a,b` limits the group to those games. One game takes about 4 minutes.
- Hang guard: each page call and each module's `run()` may take `--mini-timeout` seconds (default 300). Past that the kit adds `❌ kit_timeout_<id>` ("KIT TIMEOUT <id> … after check "<last check>""), drops the page, starts a new browser and goes on. Painted-group lines print as they happen, so the log shows the last check before a hang.
- A kit run for one game takes less than 4 minutes. Never wait more than 8 minutes for a kit run: read the log. A KIT TIMEOUT line means an endless loop in your game code or your check. Use only loops with a fixed upper count in game code and checks.
- `__G` helpers throw `G.<name>: step limit` above 12000 steps (600 game seconds).
- Screenshots: add `--mini-shots DIR`. You get `<id>_stage1.png` … `<id>_stageN.png` (30 auto steps into each stage) and `<id>_result.png` (the result card).
  Always pass `--mini-ids` with it. Without it, the old screenshot pass also runs on every game and can time out.

## Standard checks (exact names)

| Name | Passes when |
|---|---|
| `<id>_built` | ℹ️ only: `mini/g/<id>.js` is missing ("not built yet"). No other check runs. |
| `<id>_stub` | ❌ only: the file exists but `mini/g/_list.js` has no stub, so `MINI[id].engine` is not `"paint"`. |
| `<id>_file_size` | `mini/g/<id>.js` is under 60 KB. |
| `<id>_art_budget` | Every `"<32 hex>.<ext>"` in the `ART={...}` map is in `a/`, total under 6 MB. ℹ️ "stand-in art only" if the map names no file. |
| `<id>_cpu_budget` | 90th percentile of auto + step + view + `PAINT.frame` under 8 ms, 60 frames in each stage. |
| `<id>_draw_calls` | At most 60 draw calls in one frame. |
| `paint_suite_<id>` `_rm` `_noart` | Auto plays every stage to the result card with no page error: normal, Reduce Motion, art files blocked. Lanterns ≥ 1 (exactly 0 for `nofl` games and boss rounds). |
| `stage_artifacts_<id>` `_rm` `_noart` | After each auto play, `P.f[who+':'+i]` is set for every stage i. Not for boss rounds. |
| `reduce_motion_<id>` | Under Reduce Motion `PAINT.cam.rot` and `PAINT.cam.shake` stay 0 the whole play, and `s.V.plate.alpha` is 1 on the result (no plate check for boss rounds). |
| `<id>_walk_on` | Walk on in each stage shows the stage's artifact name and `walk[stage]`, sets `P.f`; Continue opens the next stage in play. Boss: Walk on in Stage I shows the walk line, Continue ends the round. |
| `<id>_world_start` | With `who:0` found, the game opens at Stage II with `MS.practice === 1`. Not for boss rounds. |
| `<id>_no_save` | Boss rounds only: the three auto plays and Walk on leave `P` unchanged (JSON compare). |
| `no_mash_<id>` | 60 s of seeded random taps, short drags and keys from Stage I: no error, and lanterns (`g.rate`) are 1 or the game did not win. |
| `module_<id>` | ℹ️ no module yet, or ❌ the module raised. |

Your module adds `rules_<id>`, one check per rule part of the brief, and `<id>_lanterns`.

## Fields the harness reads

- Stub in `mini/g/_list.js` (read before the game file loads): `who`, `land` (`l1`–`l4`, used to enter the world), `title`, `stages` (the stage count comes from its length), `pad`, `ab`, `bloomT`.
- Game (`PAINT.game({...})`): `init`, `toStage(s,n)`, `step(s,dt,inp)` returning `"win"` at the end, `auto(s,inp)`, `rate(s)`, `build`, `view(s,t)`, `bloom`, `walk` (array, one line per stage), `art:ART`.
- Keep the view handle in `s.V` and the plate sprite in `s.V.plate` (the plate check reads `s.V.plate.alpha`).
- Keep the `ART` map as `const ART={key:"<md5>.<ext>",...}` in the game file (the art budget reads it).

## Special cases (flags, not names)

- **No lanterns** (kitchen): set `nofl:true` **in the stub** (and in the game def if you like). The page already uses this flag (old Kitchen in `mini/l3.js`). The page then gives 0 lanterns, shows "No lanterns here", and leaves the game out of the lantern totals. The harness wants `fl === 0`, skips the lantern part of `no_mash`, and you write no `<id>_lanterns`.
- **Boss rounds** (`boss_b1`…`boss_b4`): set `boss:"b1"` (truthy) **and** `nofl:true` **in the stub**, with `who:"b1"`, `land`, and three `stages`. The page then gives no artifacts, saves nothing (`saveMiniResult` returns), skips the world start, hides "Not now" and "Play again". The harness replaces artifacts, lanterns, world start and plate with `<id>_no_save`. `walk` may be one string.
- The stub replaces the old game of the same id completely, so the old entry's `boss` and `nofl` are lost unless the stub sets them again.
- **Dev stubs.** `mini/g/_list.js` has two lists. `LIST` holds shipped games. `DEV` holds games that are built but not shipped; they load only with `?dev` in the address or in the kit (the harness sets `window.__KIT_DEV`). The lead moves a stub from `DEV` to `LIST` when its land ships.

## `window.__G` (installed on every harness page)

Units: design space 360 × 780. Taps, holds and drags are in screen (stage) units, as the page sends them, not world units. One step = 0.05 s.

| Call | What it does |
|---|---|
| `__G.id`, `__G.g`, `__G.who`, `__G.n`, `__G.boss`, `__G.nofl` | The id, `MINI[id]`, the thinker, the stage count, the flags. |
| `await __G.open()` | Enters the game's land, closes any game, opens this one; true when it is up. |
| `__G.mk(stage)` | A fresh state at that stage (0-based) via `newMiniState` and `g.toStage`. |
| `__G.inp()` | A blank input frame (`miniBlankInp()`). |
| `__G.step(s,inp,dt)` | One step: `s.t += dt` (default .05), returns what `g.step` returns. |
| `__G.run(s,sec,fn)` | Steps for `sec` seconds; `fn(s)` may return an input per step. Stops at `"win"` or `"end"`. |
| `__G.tap(s,x,y)` | One step with a tap at (x,y) (`PAINT.autoTap`; default 180,300). |
| `__G.key(s,k)` | One step with flag k set (`"aTap"`, `"bTap"`, `"lTap"`, `"rTap"`, `"uTap"`, `"dTap"`). |
| `__G.hold(s,x,y,sec)` | A press at (x,y): first step has the tap, `inp.down` every step for sec s, then a release in `inp.ups` (`t` = ms held). |
| `__G.drag(s,x0,y0,x1,y1,sec)` | A slide: press (tap + down) at the start, then `inp.down` and `inp.drag` (per-step `dx,dy`) each step, then a release in `inp.ups` (plus `swipe` if ≥ 40 units in < 0.5 s, as the page). |
| `await __G.autoPlay({max,every})` | The page plays the game with `g.auto` (miniTick .05, renders every 12th step) to the result. Returns `{mode, fl, stages, ts, t, found, rot, sh, plate, card, errors}`. |
| `__G.mash(sec,seed)` | Seeded random taps, short drags and keys on a fresh Stage I state; it also calls `g.view` on every 6th step, so a draw error counts. Returns `{fl, st, won, ended, err}`. |

## Module template: `tools/kits/<group>/<id>.py`

Copy `tools/kits/p49g/leap.py`. The kit calls `await run(kit, b, pg, G)` on a fresh page: `__G` is installed, `P.f` is empty, the game is open. `G` is the group name.

```python
async def run(kit, b, pg, G):
    r = await pg.evaluate("""(()=>{stopMiniLoop();const s=__G.mk(0);__G.tap(s,180,300);const o={x:s.x};startMiniLoop();return o})()""")
    kit.add(G, "rules_<id>", r["x"] == 1, f"what happened: {r}")
    rt = await pg.evaluate("(()=>{const g=__G.g;return [g.rate({...}), g.rate({...})]})()")
    kit.add(G, "<id>_lanterns", rt == [3, 1], f"rate table {rt}")
```

- Rule checks: use fresh states from `__G.mk` and drive them with `step`, `tap`, `key`, `hold`, `drag`, `run`. Do not render.
- **Draw every path once.** For each path that `auto` does not take (a wrong move, a trap door, a role, a refusal), write one check that drives that path and calls `__G.g.view(s, 0)` after it, inside `try`, and fails on an error. A rule check with no view call cannot see a draw bug (The Round Room shipped a crash on its waiter's door past every check this way).
- Wrap rule code in `stopMiniLoop()` … `startMiniLoop()` so the live loop does not run in between.
- Put game-specific helpers (like The Leap's `bead`, `settle`) inside the module's JS.
- One `pg.evaluate` per check keeps a failure local. A Python exception fails `module_<id>` and skips the rest of the module.

## Limits to know

- The kit browser draws WebGL in software, about 10 times slower than a phone. Keep `auto` short: `autoPlay` stops after 6000 steps (300 game seconds).
- `stage_artifacts` passes when the win awards all stages, because `miniWin` awards every stage up to `s.st`. Test the real stage path in your module if it matters.
- `no_mash` fails only on an error, or a win with more than 1 lantern. A mash that never wins passes.
- Every `mk()` on the open page rebuilds the display (`PAINT.fresh` + `build`). That is fine for rule checks.
- Boss Walk on: the page's `paintWalk` moves the state to the next stage, then Continue calls `bossRoundDone()` and the round ends.
