# Carry It Anyway (boss_b1): the rule checks of the Level I boss round. Runs on a fresh page: __G installed, P.f empty, the game open.
# Boss round: no lanterns (so no boss_b1_lanterns), no artifact, saves nothing. Rule checks use fresh states and step only; draw paths call g.view.

JS_HELP = """
const L=__G,g=__G.g,T1=1/3;
const wisp=(s,i,x,y)=>{const w=s.wisps[i];Object.assign(w,{on:true,x,y,vx:0,vy:0,dead:false,dying:0,wait:0,ph:0,fast:false});return w};
const quiet=s=>{s.spT=1e9;return s};
const idle=(s,sec)=>L.run(s,sec);
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: standing still in Wave II slips you back but never below the wave's start; Wave I standing still makes no progress
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(1));o.start=s.p;let mn=s.p;L.run(s,40,x=>{mn=Math.min(mn,x.p);return null});o.still=[s.p,mn,s.st];
      s=quiet(L.mk(1));s.p=.5;L.run(s,6);o.after6=s.p;let m2=s.p;L.run(s,200,x=>{m2=Math.min(m2,x.p);return null});o.end=[s.p,m2,s.st];
      s=quiet(L.mk(1));s.p=.5;const keep=[];L.run(s,3);const a=s.p;const i=L.inp();i.dy=-1;L.step(s,i);o.walkBack=s.p>a-1e-9&&s.p>a-.01; /* walking right after the slip does not slip */
      s=quiet(L.mk(0));L.run(s,20);o.w1=s.p;
      startMiniLoop();return o})()""")
    ok = (abs(r["start"] - 1/3) < 1e-9 and r["still"][1] >= 1/3 - 1e-9 and abs(r["still"][0] - 1/3) < 1e-9 and r["still"][2] == 1
          and r["after6"] < 0.5 and r["after6"] > 1/3 and r["end"][1] >= 1/3 - 1e-9 and abs(r["end"][0] - 1/3) < 1e-9 and r["end"][2] == 1 and r["w1"] == 0)
    kit.add(G, "rules_boss_b1", ok, f"Wave II starts at p={r['start']:.3f}; standing still 40 s from the start: p={r['still'][0]:.3f}, lowest {r['still'][1]:.3f}; from p=.5 it slipped to {r['after6']:.3f} after 6 s and settled at {r['end'][0]:.3f} (lowest {r['end'][1]:.3f}, still Stage II); Wave I standing still stays at {r['w1']}")

    # 2. a tap on a wisp during a drag does not stop the walk (nor throw you sideways); a lone tap keeps the walk going for .5 s
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));wisp(s,0,120,300);const ps=[],xs=[];
      const dragStep=(x,y)=>{const i=L.inp();i.down={x,y};i.drag={x,y,dx:2,dy:-2};const p0=s.p;L.step(s,i,.05);ps.push(s.p-p0)};
      for(let k=0;k<10;k++)dragStep(300,500);const x0=s.x;
      {const i=L.inp();i.taps=[{x:120,y:300}];i.tap={x:120,y:300};i.down={x:120,y:300};const p0=s.p;L.step(s,i,.05);ps.push(s.p-p0);o.sent=s.blocked;o.dx=Math.abs(s.x-x0)}
      for(let k=0;k<8;k++)dragStep(120,300); /* the finger is still down on the wisp's spot: x must not steer there while the tap holds */
      o.xAfter=s.x;o.min=Math.min(...ps);
      s=quiet(L.mk(0));wisp(s,0,150,300);const q=[];L.tap(s,150,300);for(let k=0;k<16;k++){const p0=s.p;L.step(s,L.inp(),.05);q.push(s.p-p0>1e-9)}
      o.lone={sent:s.blocked,first:q.slice(0,8).every(x=>x),last:q.slice(12).some(x=>x)};
      startMiniLoop();return o})()""")
    ok = r["sent"] == 1 and r["min"] > 0 and r["dx"] <= 120 * 0.05 + 1e-6 and r["xAfter"] >= 44 and r["lone"] == {"sent": 1, "first": True, "last": False}
    kit.add(G, "boss_b1_tap_keeps_walking", ok, f"tap on a wisp mid-drag: light sent {r['sent']}, smallest progress step {r['min']:.5f} (>0), sideways move that step {r['dx']:.2f} (<=6); after 8 more steps x={r['xAfter']:.0f} (not steered onto the wisp at x 120 while that press held); a lone tap: light sent, walk continued 8 steps and then stopped: {r['lone']}")

    # 3. nothing is saved: a full win and a Walk on (toStage) leave P unchanged
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const before=JSON.stringify(P);const o={};let s=L.mk(0);const out=L.run(s,300,x=>{const i=L.inp();g.auto(x,i);return i});o.win=out==='win'||s.won;o.t=+s.t.toFixed(1);
      const w=L.mk(0);g.toStage(w,1);o.walk=[w.st,w.p.toFixed(3)];o.after=JSON.stringify(P)===before;o.fl=g.rate(s);o.nofl=!!g.nofl&&!!g.boss;
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b1_no_save", r["win"] and r["after"] and r["walk"][0] == 1 and r["nofl"], f"a full auto win ({r['t']} s) and a Walk on (toStage) leave P unchanged: {r['after']}; Walk on opened Stage {r['walk'][0]+1}; boss and no-lantern flags {r['nofl']}")

    # 4. a ready light blocks one wisp and needs 4 s; a wisp with no ready light dims the lantern and slows to 60% for 2 s, never stops
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));const lc=()=>({x:s.x+14,y:604-44+44});const w=wisp(s,0,g.lant(s).x,g.lant(s).y);L.step(s);
      o.blocked=s.blocked;o.cool=s.lights.filter(l=>l.cool>0).length;o.cool4=Math.max(...s.lights.map(l=>l.cool));
      L.run(s,3.9);o.still=s.lights.filter(l=>l.cool>0).length;L.run(s,.3);o.ready=s.lights.every(l=>l.cool<=0);o.hits0=s.hits;
      s=quiet(L.mk(0));s.lights.forEach(l=>l.cool=4);wisp(s,0,g.lant(s).x,g.lant(s).y);const i=L.inp();i.dy=-1;const p0=s.p;L.step(s,i);o.hit=[s.hits,s.dim>0,s.slow>0];
      const a=s.p;L.step(s,i);o.slowStep=(s.p-a)/(.05/55);
      L.run(s,2.2,()=>{const q=L.inp();q.dy=-1;return q});o.slowEnds=s.slow===0;const b=s.p;L.step(s,i);o.full=(s.p-b)/(.05/55);o.moved=s.p>p0;
      startMiniLoop();return o})()""")
    ok = (r["blocked"] == 1 and r["cool"] == 1 and abs(r["cool4"] - 4) < .06 and r["still"] == 1 and r["ready"] and r["hits0"] == 0
          and r["hit"] == [1, True, True] and abs(r["slowStep"] - .6) < .02 and r["slowEnds"] and abs(r["full"] - 1) < .02 and r["moved"])
    kit.add(G, "boss_b1_lights", ok, f"a ready light blocked the wisp ({r['blocked']}), 1 light recovering at {r['cool4']:.2f} s, still 1 at 3.9 s and all 7 ready after 4.2 s; with all lights spent a wisp hit ({r['hit']}), speed x{r['slowStep']:.2f} while hurt (want .6), back to x{r['full']:.2f} after 2 s; walking never stopped ({r['moved']})")

    # 5. Wave II: a used light recovers only while you walk, and drifts toward the Void; walking is 80%; Wave I recovers standing still
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(1));s.lights[0].cool=4;L.run(s,3);o.still=s.lights[0].cool;o.out=s.lights[0].out;
      L.run(s,2,()=>{const q=L.inp();q.dy=-1;return q});o.walked=s.lights[0].cool;
      s=quiet(L.mk(1));const i=L.inp();i.dy=-1;const a=s.p;L.step(s,i);o.speed=(s.p-a)/(.05/55);
      s=quiet(L.mk(0));s.lights[0].cool=4;L.run(s,2);o.w1=s.lights[0].cool;
      startMiniLoop();return o})()""")
    ok = abs(r["still"] - 4) < 1e-9 and r["out"] > .5 and r["walked"] < 4 and abs(r["speed"] - .8) < .02 and r["w1"] < 2.1
    kit.add(G, "boss_b1_pull_lights", ok, f"Wave II standing still 3 s: a used light's timer stayed {r['still']:.2f} and it drifted out {r['out']:.2f}; after 2 s of walking it fell to {r['walked']:.2f}; walking speed x{r['speed']:.2f} (want .8); Wave I standing still 2 s: timer {r['w1']:.2f} (recovers)")

    # 6. Wave III: wisps twice as thick, lights circle close, no pull, the dawn grows
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};const count=st=>{const s=L.mk(st);s.p=st/3+.01;let n=0;const lastN=s.spawned;L.run(s,120,x=>{x.dy=0;s.lights.forEach(l=>l.cool=0);s.wisps.forEach(w=>{if(w.on&&!w.dead){w.on=false}});return null});return s.spawned};
      o.n=[count(0),count(2)];
      let s=quiet(L.mk(2));L.run(s,3);o.rx=[s.rx,s.ry];const a=s.p;L.run(s,10);o.pull=s.p-a;const d0=s.dawn;L.run(s,2,()=>{const q=L.inp();q.dy=-1;return q});o.dawn=[d0,s.dawn];
      s=quiet(L.mk(2));s.p=.9;L.run(s,3,()=>{const q=L.inp();q.dy=-1;return q});o.dawn2=s.dawn;
      startMiniLoop();return o})()""")
    ok = r["n"][1] >= r["n"][0] * 1.8 and r["rx"][0] < 40 and abs(r["pull"]) < 1e-9 and r["dawn"][0] >= .29 and r["dawn2"] > r["dawn"][0]
    kit.add(G, "boss_b1_wave3", ok, f"wisps spawned in 120 s: Wave I {r['n'][0]}, Wave III {r['n'][1]} (want about twice); lights' orbit radii {r["rx"][0]:.0f}x{r["rx"][1]:.0f} (a ring); standing still in Wave III moved p by {r['pull']:.5f} (no pull); dawn {r['dawn'][0]:.2f} at the start, {r['dawn2']:.2f} near the end")

    # 7. the pad: up walks, sideways walks and steers, A sends a light at the wisp nearest the lantern
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));const i=L.inp();i.dy=-1;const a=s.p;L.step(s,i);o.up=s.p>a;
      const j=L.inp();j.dx=1;const x0=s.x;L.step(s,j);o.side=[s.p>a+(s.p-a)*0&&s.x>x0];
      s=quiet(L.mk(0));wisp(s,0,60,260);wisp(s,1,s.x+30,480);L.key(s,'aTap');o.A=[s.wisps[1].dead,!s.wisps[0].dead,s.blocked];
      s=quiet(L.mk(0));wisp(s,0,s.x+30,480);L.key(s,'lTap');o.l=s.x<180;
      startMiniLoop();return o})()""")
    ok = r["up"] and all(r["side"]) and r["A"] == [True, True, 1] and r["l"]
    kit.add(G, "boss_b1_pad", ok, f"pad up walks {r['up']}; sideways {r['side']}; A blocked the nearest wisp (nearest dead, far one not, 1 sent) {r['A']}; arrow steers {r['l']}")

    # 8. a human-like round: stop 1 s every 12 s, tap one wisp in three, accept the hits: 60 to 75 s (three seeds)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const out=[];for(const sd of [11,222,3333]){const s=L.mk(0);s.seed=sd;let lastTap=-9;
        const res=L.run(s,200,x=>{const i=L.inp();if(s.t%12>=11)return i;i.down={x:200+60*Math.sin(s.t*.5),y:520};i.drag={x:i.down.x,y:520,dx:3,dy:-2};
          if(s.t-lastTap>.9){const w=s.wisps.find(w=>w.on&&!w.dead&&w.y<420&&((w.ph*1000|0)%3===0));if(w){lastTap=s.t;i.taps=[{x:w.x,y:w.y}];i.tap={x:w.x,y:w.y}}}return i});
        out.push({res,t:+s.t.toFixed(1),hits:s.hits})}
      startMiniLoop();return out})()""")
    ok = all(x["res"] == "win" and 60 <= x["t"] <= 75 for x in r)
    kit.add(G, "boss_b1_pace", ok, f"human-like plays (a 1 s stop every 12 s, a tap on one wisp in three, hits accepted) won in {[x['t'] for x in r]} s (want 60 to 75 each) with hits {[x['hits'] for x in r]}; auto's floor is 59.6 s")

    # 8b. tapping matters: the same seeds with no taps and with taps on the near wisps; hits in each wave
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const play=(sd,tap)=>{const s=L.mk(0);s.seed=sd;const h=[0,0,0];let hl=0,lastTap=-9;
        L.run(s,300,x=>{const i=L.inp();i.dy=-1;const st=s.st;
          if(tap&&s.t-lastTap>.3){let b=null,bd=1e9;for(const w of s.wisps){if(!w.on||w.dead||w.y>430)continue;const d=Math.hypot(w.x-(s.x+14),w.y-516);if(d<bd){bd=d;b=w}}if(b&&s.lights.some(l=>l.cool<=0)){lastTap=s.t;i.taps=[{x:b.x,y:b.y}];i.tap={x:b.x,y:b.y}}}
          return i},);
        return s.hits};
      const per=(tap)=>{const o=[];for(const sd of [11,222,3333,4444,55555,6]){const s=L.mk(0);s.seed=sd;const h=[0,0,0];let lastTap=-9;
        L.run(s,300,x=>{const i=L.inp();i.dy=-1;h[x.st]=x.hits;
          if(tap&&x.t-lastTap>.3){let b=null,bd=1e9;for(const w of x.wisps){if(!w.on||w.dead||w.y>430)continue;const d=Math.hypot(w.x-(x.x+14),w.y-516);if(d<bd){bd=d;b=w}}if(b&&x.lights.some(l=>l.cool<=0)){lastTap=x.t;i.taps=[{x:b.x,y:b.y}];i.tap={x:b.x,y:b.y}}}
          return i});h[s.st]=s.hits;o.push([h[0],h[1]-h[0],h[2]-h[1]])}return o};
      const a=per(false),b=per(true);startMiniLoop();return {a,b}})()""")
    def avg(rows, k): return sum(x[k] for x in rows) / len(rows)
    na = [avg(r["a"], k) for k in range(3)]; ta = [avg(r["b"], k) for k in range(3)]
    ok = 1.5 <= na[2] <= 5 and ta[2] <= 1 and ta[2] < na[2] and na[0] <= 1 and na[1] <= 1.5 and ta[0] <= .5 and ta[1] <= .5
    kit.add(G, "boss_b1_taps_matter", ok, f"mean hits per wave over 6 seeds, never tapping {[round(x,2) for x in na]} vs tapping the near wisps {[round(x,2) for x in ta]} (Wave III: want about 2-4 vs 0-1; Waves I, II gentle)")

    # 8c. the banner names the wave on screen after each wave change in play
    r = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const o={};const g=MINI[__G.id],s=MS&&MS.s;if(!s||MS.mode!=="play")return {bad:'no play state '+(MS&&MS.mode)};
      const i=__G.inp();i.dy=-1;s.p=1/3-.0005;s.spT=1e9;__G.step(s,i);__G.step(s,i);o.b1=[$("#mBanner").textContent,stageLabel(g,1),s.st];
      s.p=2/3-.0005;__G.step(s,i);__G.step(s,i);o.b2=[$("#mBanner").textContent,stageLabel(g,2),s.st];closeMini();startMiniLoop();return o})()""")
    kit.add(G, "boss_b1_banner", "bad" not in r and r["b1"][0] == r["b1"][1] and r["b1"][2] == 1 and r["b2"][0] == r["b2"][1] and r["b2"][2] == 2, f"after each wave change in play MS shows the new wave's banner: {r}")

    # 9. a boss round calls miniTry when you slip all the way back in Wave II (so Walk on can come after a struggle)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      let n=0;const old=window.miniTry;window.miniTry=()=>{n++};const s=quiet(L.mk(1));s.p=.5;L.run(s,60);const a=n;L.run(s,30);const b=n;
      const i=L.inp();i.dy=-1;L.run(s,2,()=>{const q=L.inp();q.dy=-1;return q});L.run(s,200);const c=n;window.miniTry=old;
      const w=quiet(L.mk(0));let m=0;window.miniTry=()=>{m++};L.run(w,60);window.miniTry=old;
      startMiniLoop();return {a,b,c,m}})()""")
    kit.add(G, "boss_b1_try", r["a"] == 1 and r["b"] == 1 and r["c"] == 2 and r["m"] == 0, f"a full slip back to the wave's start counts one try ({r['a']}), not repeated while you stay there ({r['b']}), counts again after a walk and a second slip ({r['c']}); standing still in Wave I counts none ({r['m']})")

    # 10. draw every path: a hit, a block, an empty tap, Wave II strands and drifting lights, Wave III, and the bloom
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={err:[]};const v=(s,t)=>{try{g.view(s,t||0)}catch(e){o.err.push(String(e&&e.stack||e).slice(0,160))}};
      let s=L.mk(0);v(s);s.lights.forEach(l=>l.cool=2);wisp(s,0,g.lant(s).x,g.lant(s).y);L.step(s);L.step(s);v(s); /* a hit */
      wisp(s,1,150,300);s.lights[0].cool=0;L.tap(s,150,300);v(s);L.tap(s,20,400);v(s);L.run(s,.6);v(s,100); /* a block, an empty tap, the pop */
      wisp(s,2,200,300);wisp(s,3,230,300);s.wisps[3].fast=true;s.wisps[3].vx=-50;s.wisps[3].vy=20;v(s);
      s=L.mk(1);s.p=.45;s.lights[1].cool=3;s.lights[2].cool=2;L.run(s,3);v(s,500);L.run(s,2,()=>{const q=L.inp();q.dy=-1;return q});v(s,900);
      s=L.mk(2);L.run(s,8,()=>{const q=L.inp();q.dy=-1;return q});v(s,100);
      s=L.mk(2);s.p=.99;L.run(s,3,()=>{const q=L.inp();q.dy=-1;return q});o.won=s.won;for(const k of [0,.1,.3,.6,.9,1]){try{g.bloom(s,k,1000*k)}catch(e){o.err.push('bloom '+k+' '+String(e&&e.stack||e).slice(0,160))}}
      o.nobloomplate=!(s.V&&s.V.plate);
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b1_draw_paths", not r["err"] and r["won"], f"view after a hit, a block, an empty tap, fast and slow wisps, Wave II strands and drifting lights, Wave III, and the bloom at six points: errors {r['err'][:2]}; won {r['won']}")

    # 11. words: the kept and new lines exactly
    r = await pg.evaluate("(()=>{const g=__G.g;return {setup:g.setup,how:g.how,goal:g.goal,ctl:g.ctl,stages:g.stages,lines:g.lines,win:g.win,walk:g.walk}})()")
    want = {"setup": ["The Void pours itself across the plain. Walk through it."], "how": "Drag to walk. Tap a dark wisp to send a light at it.", "goal": "Walk through the dark to the dawn line.",
            "ctl": "Drag to walk; tap a wisp to send a light (arrows walk, Z sends).", "stages": ["The Plain", "The Pull", "The Long Dark"],
            "lines": [None, "The Void’s face rises and pulls at you. Keep walking.", "The wisps come thick. Hold your lights close. There’s a glow ahead."],
            "win": "You carried it anyway. The Void recoils.", "walk": ["You keep walking. That’s enough."] * 3}
    bad = [k for k in want if r[k] != want[k]]
    kit.add(G, "boss_b1_words", not bad, f"text fields match the brief exactly (curly apostrophes); differing: {bad}")

    # 12. extra review shots (not rules): Wave II strands with a drifting used light, a hit, the Wave III dawn line, the star flare
    import os
    os.makedirs("/home/claude/shots/boss_b1", exist_ok=True)
    shots = []
    setups = {
      "x_w2_strands": "s.st=1;s.p=.45;s.sw=1;s.lights[1].cool=3.5;s.lights[4].cool=3;s.lights[1].out=1;s.lights[4].out=.8;s.spT=1e9;for(let k=0;k<30;k++)__G.step(s,i0);s.lights[1].cool=3.5;s.lights[4].cool=3;s.lights[1].out=1;s.lights[4].out=.8;__G.step(s,i0);",
      "x_hit": "s.p=.2;s.lights.forEach(l=>l.cool=4);s.spT=1e9;Object.assign(s.wisps[0],{on:true,x:s.x+14,y:520,dead:false,dying:0,wait:0});__G.step(s,i0);Object.assign(s.wisps[1],{on:true,x:120,y:330,dead:false,dying:0,wait:0});Object.assign(s.wisps[2],{on:true,x:240,y:300,dead:false,dying:0,wait:0,fast:true,vx:-60,vy:30});__G.step(s,i0);",
      "x_w3_dawn": "s.st=2;s.p=.9;s.sw=1;s.dawn=.9;s.rx=20;s.ry=14;s.spT=1e9;Object.assign(s.wisps[0],{on:true,x:250,y:400,dead:false,dying:0,wait:0});for(let k=0;k<3;k++)__G.step(s,i0);",
    }
    for name, js in setups.items():
        ok = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;const i0=__G.inp();""" + js + """
          try{const g=__G.g;g.view(s,500);PAINT.frame(.016);PAINT.frame(.016)}catch(e){return String(e)}return true})()""")
        await pg.wait_for_timeout(300)
        try:
            await pg.screenshot(path=f"/home/claude/shots/boss_b1/{name}.png"); shots.append(name)
        except Exception as e:
            shots.append(name + " FAILED " + str(e)[:60])
    ok = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;s.st=2;s.p=1;s.dawn=1;s.sw=1;s.won=true;try{__G.g.bloom(s,.55,1500);PAINT.frame(.016);PAINT.frame(.016)}catch(e){return String(e)}return true})()""")
    await pg.wait_for_timeout(300)
    try:
        await pg.screenshot(path="/home/claude/shots/boss_b1/x_star.png"); shots.append("x_star")
    except Exception as e:
        shots.append("x_star FAILED " + str(e)[:60])
    await pg.evaluate("(()=>{closeMini();startMiniLoop()})()")
    kit.add(G, "boss_b1_extra_shots", all("FAILED" not in x for x in shots), f"review shots taken: {shots}")
