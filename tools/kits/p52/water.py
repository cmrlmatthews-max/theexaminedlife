# Be Water (water): rule checks of the painted-game kit (tools/PAINT-KIT.md). Fresh states from __G.mk(stage), driven with step/tap/key/hold/run.
# Cell (c,r) centre = x 26+44c+22, y 262+44r+22. Stage I map: gate stone (0,4), bedrock (1,2) (1,4) (4,4) (4,6)... clay (6,6). Stage II gates (0,2) (6,2), decoy (1,4), field F (6,7).
import re, os

PLAN = "/mnt/user-data/uploads/the-examined-life/MD FILES/examined-life-build-plan-6.md"
HELP = """const L=__G,CX=c=>26+c*44+22,CY=r=>262+r*44+22,ci=(c,r)=>r*7+c,I=()=>L.inp(),
  tapc=(s,c,r)=>L.tap(s,CX(c),CY(r)),sh=(s,n)=>{for(let i=0;i<n;i++)L.step(s,I(),.05)},wetN=s=>s.wet.reduce((a,b)=>a+b,0);"""

async def run(kit, b, pg, G):
    # 0. review shot only (env WATER_FIT_SHOTS=<dir>): Stage III at the moment the boulder rolls; no check, no effect on the others
    sd = os.environ.get("WATER_FIT_SHOTS")
    if sd:
        try:
            os.makedirs(sd, exist_ok=True)
            await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const g=MS.g,s=L.mk(2);MS.s=s;miniPlay(false);miniPips();let tOpen=-1;
              for(let i=0;i<2600;i++){L.step(s,I(),.05);if(tOpen<0&&s.bo&&s.bo.open)tOpen=s.t;if(tOpen>=0&&s.t>=tOpen+.5)break;if(i%2===0){g.view(s,performance.now());PAINT.frame(.05)}}
              for(let i=0;i<6;i++){g.view(s,performance.now());PAINT.frame(.05)}PAINT.render()})()""")
            await pg.wait_for_timeout(200)
            await pg.screenshot(path=os.path.join(sd, "water_boulder.png"))
            await pg.evaluate("(()=>{closeMini();return __G.open()})()")
        except Exception as e:
            kit.add(G, "water_review_shot", None, f"review shot not taken: {str(e)[:120]}")
    # 1. rules_water: bedrock never changes when tapped; clay wears away after 4 s of water against it; a loose stone lifts and counts
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      {const s=mk0();function mk0(){return L.mk(0)}
        const bd=[ci(1,2),ci(1,4),ci(4,4)];const before=bd.map(i=>s.m[i]);for(let k=0;k<3;k++)for(const i of bd)tapc(s,i%7,(i/7)|0);
        o.bed={same:bd.every((i,k)=>s.m[i]===before[k]&&before[k]===4),n:s.bedrock,lifts:s.lifts};
        const soil=s.m[ci(2,2)],b0=s.bedrock;tapc(s,2,2);o.soil={same:s.m[ci(2,2)]===soil,n:s.bedrock-b0,lifts:s.lifts};
        const g=ci(0,4);o.stone0=s.m[g];tapc(s,0,4);o.stone={m:s.m[g],lifts:s.lifts,lf:s.lf[0]}}
      {const s=L.mk(0);tapc(s,0,4);const cl=ci(6,6),nb=ci(6,5);let t0=-1,tOpen=-1;
        for(let i=0;i<1400;i++){L.step(s,I(),.05);if(t0<0&&s.wet[nb])t0=s.t;if(t0>0&&tOpen<0&&s.m[cl]===1)tOpen=s.t;if(tOpen>0)break}
        o.clay={t0,tOpen,d:+(tOpen-t0).toFixed(2)}}
      startMiniLoop();return o})()""")
    ok = (r["bed"]["same"] and r["bed"]["n"] == 9 and r["bed"]["lifts"] == 0 and r["soil"]["same"] and r["soil"]["n"] == 0
          and r["stone0"] == 3 and r["stone"] == {"m": 1, "lifts": 1, "lf": 1} and abs(r["clay"]["d"] - 4.0) <= 0.15)
    kit.add(G, "rules_water", ok, f"bedrock stayed bedrock after 9 taps and counted {r['bed']['n']} (lifts {r['bed']['lifts']}); soil tap changed nothing {r['soil']}; a loose stone lifted and counted {r['stone']}; clay opened {r['clay']['d']} s after water first stood against it (want 4.0)")

    # 2. water_boulder: Stage III, no lifts: the boulder rolls after the pool has stood full for 6 s
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(2),o={};let tFull=-1,tBo=-1,tOpen=-1,res=null;o.lifts0=s.lifts;
      for(let i=0;i<2600;i++){res=L.step(s,I(),.05);if(tFull<0&&s.fullT>0)tFull=s.t;if(tBo<0&&s.bo)tBo=s.t;if(tOpen<0&&s.bo&&s.bo.open)tOpen=s.t;if(s.out)break}
      o.tFull=+tFull.toFixed(2);o.dFull=+(tBo-tFull).toFixed(2);o.dOpen=+(tOpen-tBo).toFixed(2);o.lifts=s.lifts;o.bedrock=s.bedrock;o.out=!!s.out;o.cell=s.m[s.bi];o.row8=[1,2,3,4,5,6].every(c=>s.wet[ci(c,8)]);
      startMiniLoop();return o})()""")
    kit.add(G, "water_boulder", abs(r["dFull"] - 6.0) <= 0.15 and r["lifts"] == 0 and r["out"] and r["cell"] == 1 and r["row8"],
            f"pool full at {r['tFull']} s; the boulder began to tilt {r['dFull']} s later (want 6.0), it left its cell {r['dOpen']} s after; stage ended with {r['lifts']} lifts, bedrock {r['bedrock']}, last field wet {r['row8']}")

    # 3. water_lifts_count: reset keeps lifts and bedrock; the layout comes back
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0),o={};tapc(s,0,4);tapc(s,1,2);tapc(s,1,2);sh(s,120);o.before={lifts:s.lifts,bed:s.bedrock,wet:wetN(s)};
      L.tap(s,318,190);sh(s,2);o.after={lifts:s.lifts,lf:s.lf.slice(),bed:s.bedrock,resets:s.resets,stone:s.m[ci(0,4)],wet:wetN(s)};startMiniLoop();return o})()""")
    a, b2 = r["before"], r["after"]
    kit.add(G, "water_lifts_count", a["lifts"] == 1 and a["bed"] == 2 and a["wet"] > 3 and b2["lifts"] == 1 and b2["bed"] == 2 and b2["lf"] == [1, 0, 0] and b2["resets"] == 1 and b2["stone"] == 3 and b2["wet"] == 1,
            f"before reset {a}; after the reset shell {b2} (counts kept, stone back, water gone)")

    # 4. water_solver: fewest lifts by brute force over the loose stones of each stage, all lifted at the start: 1, 2, 0
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const out=[];
      for(let st=0;st<3;st++){const s0=L.mk(st),stones=[];s0.m.forEach((t,i)=>{if(t===3)stones.push(i)});let best=null;const rows=[];
        for(let mask=0;mask<(1<<stones.length);mask++){const list=stones.filter((_,j)=>mask>>j&1),s=L.mk(st),inp=I();inp.taps=list.map(i=>({x:CX(i%7),y:CY((i/7)|0)}));L.step(s,inp,.05);
          let n=0;while(n<3000&&!s.out){L.step(s,I(),.05);n++}rows.push([list.length,!!s.out]);if(s.out&&(best===null||list.length<best))best=list.length}
        out.push({best,stones:stones.length,rows})}
      startMiniLoop();return out})()""")
    best = [x["best"] for x in r]
    kit.add(G, "water_solver", best == [1, 2, 0], f"fewest lifts by search over every subset of stones (all lifted at the start): {best} (want 1,2,0); stones per stage {[x['stones'] for x in r]}; the empty set wins only in Stage III: {[x['rows'][0] for x in r]}")

    # 5. water_seed: the bare field greens only when the seed rests on it; the seed rides the water you open
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={},F=ci(6,7);
      {const s=L.mk(1);tapc(s,0,2);sh(s,900);o.leftOnly={root:s.sd.root,out:!!s.out,at:[s.sd.i%7,(s.sd.i/7)|0]}}
      {const s=L.mk(1);tapc(s,0,2);tapc(s,1,4);sh(s,900);o.decoy={root:s.sd.root,out:!!s.out,fWet:!!s.wet[F],tWet:[0,1,2,3,4].every(c=>s.wet[ci(c,3)])}}
      {const s=L.mk(1);tapc(s,6,2);tapc(s,0,2);let n=0;while(n<1500&&!s.out){L.step(s,I(),.05);n++}o.both={root:s.sd.root,out:!!s.out,t:+s.t.toFixed(1)};o.F=F}
      {const s=L.mk(1);tapc(s,0,2);sh(s,200);tapc(s,6,2);let n=0;while(n<1500&&!s.out){L.step(s,I(),.05);n++}o.late={root:s.sd.root,out:!!s.out}}
      startMiniLoop();return o})()""")
    kit.add(G, "water_seed", r["leftOnly"]["root"] < 0 and not r["leftOnly"]["out"] and r["decoy"]["root"] < 0 and not r["decoy"]["out"] and r["decoy"]["fWet"] and r["decoy"]["tWet"]
            and r["both"]["root"] == r["F"] and r["both"]["out"] and r["late"]["root"] == r["F"] and r["late"]["out"],
            f"left stone only: seed waits at {r['leftOnly']['at']}, no root; left + decoy stone: field wet {r['decoy']['fWet']} and terrace wet but seed not rooted, stage not over; both gates at the start: rooted at {r['both']['root']} at {r['both']['t']} s; left first then right 10 s later: {r['late']}")

    # 6. water_hold: holding the spring (or B) runs time x2.5; releasing stops it; a player who never holds is slower
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const run=(mode)=>{const s=L.mk(2);let n=0;while(n<3000&&!s.out){const i=I();if(mode==="b")i.b=true;if(mode==="spring"){i.down={x:CX(0),y:CY(0)}}L.step(s,i,.05);n++}return {t:+s.t.toFixed(1),fastT:+s.fastT.toFixed(1)}};
      o.none=run("none");o.b=run("b");o.spring=run("spring");
      {const s=L.mk(2);const i=I();i.down={x:CX(0),y:CY(0)};L.step(s,i,.05);o.fastOn=s.fast;L.step(s,I(),.05);o.fastOff=s.fast;
        const s2=L.mk(2),s3=L.mk(2);for(let k=0;k<100;k++){const i2=I();i2.b=true;L.step(s2,i2,.05);L.step(s3,I(),.05)}o.simHold=+s2.simT.toFixed(2);o.simNo=+s3.simT.toFixed(2)}
      startMiniLoop();return o})()""")
    kit.add(G, "water_hold", r["fastOn"] and not r["fastOff"] and r["b"]["t"] < r["none"]["t"] * 0.5 and r["spring"]["t"] < r["none"]["t"] * 0.5 and r["simHold"] > 2.2 * r["simNo"],
            f"Stage III with no hold ends at {r['none']['t']} s, holding B {r['b']['t']} s, holding the spring {r['spring']['t']} s; fast flag on press {r['fastOn']}, off on release {not r['fastOff']}; water time after 5 s: {r['simHold']} (hold) vs {r['simNo']} (none)")

    # 7. water_pad: arrows move a cursor, A lifts or clanks, the cursor never starts on a stone or bedrock, hold B waits; draw it
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};const s=L.mk(0);o.start=[s.cur.c,s.cur.r,s.m[ci(s.cur.c,s.cur.r)]];
      L.key(s,'aTap');o.aStart={lifts:s.lifts,bed:s.bedrock};
      for(let k=0;k<4;k++)L.key(s,'dTap');o.cur=[s.cur.c,s.cur.r];L.key(s,'aTap');o.lift={lifts:s.lifts,m:s.m[ci(0,4)]};
      L.key(s,'uTap');L.key(s,'uTap');L.key(s,'rTap');L.key(s,'aTap');o.clank={bed:s.bedrock,cur:[s.cur.c,s.cur.r],m:s.m[ci(1,2)]};
      let err=null;try{L.g.view(s,0);L.g.view(s,1000)}catch(e){err=String(e)}o.err=err;o.pad=s.pad;
      startMiniLoop();return o})()""")
    kit.add(G, "water_pad", r["start"][2] == 7 and r["aStart"] == {"lifts": 0, "bed": 0} and r["cur"] == [0, 4] and r["lift"] == {"lifts": 1, "m": 1} and r["clank"]["bed"] == 1 and r["clank"]["m"] == 4 and r["clank"]["cur"] == [1, 2] and r["pad"] and r["err"] is None,
            f"cursor starts on the spring {r['start']}, A there does nothing {r['aStart']}; 4 downs -> {r['cur']}, A lifts {r['lift']}; A on bedrock {r['clank']}; view error {r['err']}")

    # 8. every path drawn once: the view must not throw (bedrock squash, clay slump, reset, boulder tilt and roll, seed rooting, outros, bloom)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const errs=[];const V=(s,t,tag)=>{try{L.g.view(s,t)}catch(e){errs.push(tag+": "+e)}};let T=100;
      {const s=L.mk(0);tapc(s,1,2);tapc(s,4,6);V(s,T+=100,"bedrock");tapc(s,0,4);V(s,T+=100,"lift");tapc(s,0,0);tapc(s,3,0);V(s,T+=50,"tap soil");
        for(let i=0;i<400;i++){L.step(s,I(),.05);if(i%6===0)V(s,T+=100,"s1 "+i)}L.tap(s,318,190);V(s,T+=100,"reset");for(let i=0;i<30;i++){L.step(s,I(),.05);V(s,T+=100,"after reset")}}
      {const s=L.mk(1);tapc(s,0,2);tapc(s,6,2);tapc(s,1,4);for(let i=0;i<500;i++){L.step(s,I(),.05);if(i%5===0)V(s,T+=100,"s2 "+i);if(s.out&&s.out.t>2.2)break}}
      {const s=L.mk(2);for(let i=0;i<2200;i++){const q=I();q.b=true;L.step(s,q,.05);if(i%4===0)V(s,T+=100,"s3 "+i);if(s.won)break}
        for(const k of [0,.3,.6,.9,1]){s._fl=3;try{L.g.bloom(s,k,T+=200)}catch(e){errs.push("bloom "+k+": "+e)}}}
      {const s=L.mk(2);s.rm=true;for(let i=0;i<2200;i++){const q=I();q.b=true;L.step(s,q,.05);if(i%6===0)V(s,T+=100,"rm3 "+i);if(s.won)break}try{L.g.bloom(s,1,T+=200)}catch(e){errs.push("bloom rm: "+e)}}
      {const s=L.mk(2);tapc(s,0,6);tapc(s,0,7);for(let i=0;i<250;i++){L.step(s,I(),.05);if(i%5===0)V(s,T+=100,"side "+i)}}
      startMiniLoop();return errs.slice(0,6)})()""")
    kit.add(G, "water_paths_view", not r, f"view errors after bedrock, lift, soil tap, reset, stage I/II/III water, boulder, side channel, outros, bloom, Reduce Motion: {r}")

    # 9. water_miniTry: a reset and every 3rd tap on bedrock count a try (so Walk on can show after a struggle)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};let n=0;const old=window.miniTry;window.miniTry=()=>{n++};
      const s=L.mk(0);for(let k=0;k<6;k++)tapc(s,1,2);o.bed=n;L.tap(s,318,190);o.reset=n;window.miniTry=old;startMiniLoop();return o})()""")
    kit.add(G, "water_miniTry", r["bed"] == 2 and r["reset"] == 3, f"miniTry calls: 6 taps on bedrock -> {r['bed']} (want 2), then a reset -> {r['reset']} (want 3)")

    # 10. water_every_input: no tap on a stone = the stage never ends; the same stage with the right tap ends; bedrock taps alone change nothing
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      {const s=L.mk(0);for(let i=0;i<2400;i++)L.step(s,I(),.05);o.noTap={out:!!s.out,wet:wetN(s)}}
      {const s=L.mk(0);for(let i=0;i<40;i++)tapc(s,1,4);for(let i=0;i<2400;i++)L.step(s,I(),.05);o.bedTaps={out:!!s.out,bed:s.bedrock}}
      {const s=L.mk(0);tapc(s,0,4);for(let i=0;i<1200&&!s.out;i++)L.step(s,I(),.05);o.tap={out:!!s.out,t:+s.t.toFixed(1)}}
      startMiniLoop();return o})()""")
    kit.add(G, "water_every_input", not r["noTap"]["out"] and not r["bedTaps"]["out"] and r["tap"]["out"],
            f"Stage I, 120 s with no tap: finished {r['noTap']['out']} (wet cells {r['noTap']['wet']}); 40 taps on bedrock only: finished {r['bedTaps']['out']}; the one stone tap: finished {r['tap']['out']} at {r['tap']['t']} s")

    # 11. water_pace: a human-paced play of each stage (6 s to look, 2.5 s between taps, one tap on bedrock in Stage I, no hold); the times are in the note
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const gates=[[[0,4]],[[0,2],[6,2]],[]],res=[];
      for(let st=0;st<3;st++){const s=L.mk(st);let next=6,k=0,bed=st===0?1:0,n=0;
        while(n<4000&&!s.out){const i=I();if(s.t>=next){if(bed>0){bed--;i.taps=[{x:CX(1),y:CY(2)}];next=s.t+2.5}else if(k<gates[st].length){i.taps=[{x:CX(gates[st][k][0]),y:CY(gates[st][k][1])}];k++;next=s.t+2.5}}L.step(s,i,.05);n++}
        res.push(+s.t.toFixed(1))}
      startMiniLoop();return res})()""")
    kit.add(G, "water_pace", all(14 <= x <= 90 for x in r), f"human-paced first play (6 s to look, 2.5 s per action, no hold) takes {r} s per stage; the brief's 0.4 s step, 4 s clay and 6 s wait bound the length (the 50-70 s goal is not reachable by layout alone: see the report)")

    # 12. water_lanterns: the rate table (extra = lifts beyond the fewest 1,2,0 over all stages)
    rt = await pg.evaluate("(()=>{const g=__G.g,f=(lf,b)=>g.rate({lf,bedrock:b,lifts:lf[0]+lf[1]+lf[2]});return [f([1,2,0],0),f([2,2,0],0),f([2,2,2],0),f([3,2,2],0),f([1,2,0],1),f([1,2,0],2),f([1,2,0],3),f([2,3,0],2),f([2,3,0],3),f([0,0,0],0),f([1,2,1],1)]})()")
    kit.add(G, "water_lanterns", rt == [3, 2, 2, 1, 2, 2, 1, 2, 1, 3, 2], f"rate for extra/bedrock = 0/0, 1/0, 3/0, 4/0, 0/1, 0/2, 0/3, 2/2, 2/3, 0/0 (world start), 1/1 = {rt} (want 3,2,2,1,2,2,1,2,1,3,2)")

    # 14. water_hold_anywhere: a hold of .25 s on an open cell waits (x2.5); a hold on a stone lifts it once and does not wait; a tap on open ground does not wait
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const hold=(c,r,sec)=>{const s=L.mk(0);L.hold(s,CX(c),CY(r),sec);return s};
      const a=hold(2,7,4),b=L.mk(0);for(let i=0;i<80+1;i++)L.step(b,I(),.05);o.open={sim:+a.simT.toFixed(2),none:+b.simT.toFixed(2)};
      const c=hold(0,4,4);o.stone={lifts:c.lifts,fastT:+c.fastT.toFixed(2),sim:+c.simT.toFixed(2)};
      const d=L.mk(0);L.tap(d,CX(2),CY(7));for(let i=0;i<10;i++)L.step(d,I(),.05);o.tap={fastT:d.fastT};
      startMiniLoop();return o})()""")
    kit.add(G, "water_hold_anywhere", r["open"]["sim"] >= 2.2 * r["open"]["none"] * 0.8 and r["stone"]["lifts"] == 1 and r["stone"]["fastT"] == 0 and r["tap"]["fastT"] == 0,
            f"4 s hold on an open cell of row 7: water time {r['open']['sim']} s vs {r['open']['none']} s with no hold (want at least 2.2 times, less the .25 s start); hold on a stone: {r['stone']}; a tap: {r['tap']}")

    # 15. water_mash_full: seeded full-game mash (taps, A, arrows, B) until a win or 600 s: rate 1 on 12 seeds
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const res=[];
      for(let seed=1;seed<=12;seed++){let q=seed*9301+49297;const rnd=()=>{q=(q*16807)%2147483647;return q/2147483647};const s=L.mk(0);let w=false;
        for(let i=0;i<12000&&!w;i++){const inp=I();if(rnd()<.3){const x=rnd()*360,y=44+rnd()*700;inp.taps=[{x,y}];inp.tap={x,y}}if(rnd()<.03)inp.aTap=true;if(rnd()<.03)inp.dTap=true;if(rnd()<.03)inp.rTap=true;if(rnd()<.1)inp.b=true;w=L.step(s,inp,.05)==="win"}
        res.push([w,L.g.rate(s)])}
      startMiniLoop();return res})()""")
    kit.add(G, "water_mash_full", all((not w) or rt == 1 for w, rt in r), f"12 seeded full mashes (up to 600 s): [finished, lanterns] = {r}")

    # 13. water_words: every line of the plan (C.16) is in the game exactly (curly quotes included)
    try:
        lines = open(PLAN, encoding="utf-8").read().split("\n")[904:947]
        txt = "\n".join(lines)
        want = {}
        for key in ["setup[0]", "setup[1]", "how", "Stage II", "Stage III", "win", "walk I", "walk II", "walk III", "goal", "ctl"]:
            m = re.search(r"- " + re.escape(key) + r".*?[“](.+?)[”]\s*(?:\*\(|\n|$)", txt)
            want[key] = m.group(1) if m else None
        g = await pg.evaluate("(()=>{const g=__G.g;return {setup:g.setup,how:g.how,lines:g.lines,win:g.win,walk:g.walk,goal:g.goal,ctl:g.ctl}})()")
        have = {"setup[0]": g["setup"][0], "setup[1]": g["setup"][1], "how": g["how"], "Stage II": g["lines"][1], "Stage III": g["lines"][2], "win": g["win"], "walk I": g["walk"][0], "walk II": g["walk"][1], "walk III": g["walk"][2], "goal": g["goal"], "ctl": g["ctl"]}
        bad = [k for k in want if want[k] is None or want[k] != have[k]]
        kit.add(G, "water_words", not bad, f"lines that differ from the plan: {bad}; {[(k, want[k], have[k]) for k in bad]}")
    except Exception as e:
        kit.add(G, "water_words", False, f"plan file not readable here ({e}); lines not compared")
