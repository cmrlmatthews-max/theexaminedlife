# Butterfly Dream (butterfly): rule checks for the painted-game harness (tools/PAINT-KIT.md). Group p52.
# Rule checks drive fresh states from __G.mk with step/tap/key/run only (no rendering); the "draw every path" check calls g.view after each odd path.
# Grid helpers (cx, cy) repeat the game's constants: cell 28, left x 12, top y 168.

HEAD = """const L=__G,g=__G.g,cx=c=>12+28*c+14,cy=r=>168+28*r+14;
const place=(s,c,r,f)=>{s.c=c;s.r=r;s.f=f;s.x=cx(c);s.y=cy(r)+8;s.to=null;s.path=[];s.rest=0;s.act=null};
const fig=s=>[s.x,s.y-(s.f===1?20:s.f===2?4:14)];
const tapFig=s=>{const p=fig(s);L.tap(s,p[0],p[1])};
const go=(s,c,r,sec)=>{L.tap(s,cx(c),cy(r));L.run(s,sec||15)};
const idle=s=>L.run(s,1);
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: only the butterfly crosses hedges and flower bridges; only the Wanderer pulls levers; only the fish swims
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={};let s;
      s=L.mk(0);place(s,2,13,0);go(s,2,8);o.wHedge=s.r;
      s=L.mk(0);place(s,2,13,1);go(s,2,8);o.bHedge=s.r;
      s=L.mk(0);s.open=1;place(s,7,5,0);go(s,7,2);o.wFlower=s.r;
      s=L.mk(0);s.open=1;place(s,7,5,1);go(s,7,2);o.bFlower=s.r;
      s=L.mk(0);s.open=1;place(s,3,5,1);L.tap(s,cx(3),cy(3));o.bWater=0;for(let i=0;i<500;i++){L.step(s,L.inp());if((s.r===3||s.r===4)&&s.c!==7&&!s.to)o.bWater++}
      s=L.mk(0);place(s,9,8,1);L.tap(s,cx(10),cy(8));L.run(s,4);o.bLever=[s.lv,s.open];
      s=L.mk(0);place(s,9,8,0);L.tap(s,cx(10),cy(8));L.run(s,4);o.wLever=[s.lv,s.open];
      s=L.mk(0);place(s,6,8,0);go(s,6,5);o.gateShut=s.r;
      s=L.mk(0);s.open=1;place(s,6,8,0);go(s,6,5);o.gateOpen=s.r;
      s=L.mk(2);place(s,6,8,2);go(s,6,2);o.fishShut=s.r;
      s=L.mk(2);s.open=1;place(s,6,8,2);go(s,6,2);o.fishOpen=s.r;
      s=L.mk(2);place(s,3,9,0);go(s,3,3);o.noSwim=s.r;
      s=L.mk(2);place(s,2,13,0);go(s,8,13);o.wRiver=s.r;
      startMiniLoop();return o})()""")
    ok = (r["wHedge"] >= 11 and r["bHedge"] == 8 and r["wFlower"] >= 5 and r["bFlower"] == 2 and r["bWater"] == 0 and r["bLever"] == [0, 0]
          and r["wLever"] == [1, 1] and r["gateShut"] >= 7 and r["gateOpen"] == 5 and r["fishShut"] >= 6 and r["fishOpen"] <= 3 and r["noSwim"] >= 3 and r["wRiver"] <= 10)
    kit.add(G, "rules_butterfly", ok, f"Wanderer stopped at the hedge (row {r['wHedge']}), butterfly crossed it (row {r['bHedge']}); flowers: Wanderer row {r['wFlower']}, butterfly row {r['bFlower']}; "
            f"butterfly steps onto plain water {r['bWater']} times; butterfly pulled the lever {r['bLever']}, Wanderer {r['wLever']}; gate shut stops (row {r['gateShut']}), open lets through (row {r['gateOpen']}); "
            f"water gate shut stops the fish (row {r['fishShut']}), open lets through (row {r['fishOpen']}); {r}")
    # 2. the current: with a current the butterfly is carried across the wide gap (fast); no current, no crossing; against it is slow and counts
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={};let s;
      s=L.mk(1);place(s,1,14,1);L.tap(s,cx(8),cy(9));const t0=s.t;for(let i=0;i<400&&!(s.c===8&&s.r===9);i++)L.step(s,L.inp());o.cross={c:s.c,r:s.r,t:+(s.t-t0).toFixed(2),ag:s.against};
      s=L.mk(1);place(s,1,14,1);L.tap(s,cx(8),cy(9));let lawn=0;for(let i=0;i<400&&!(s.c===8&&s.r===9);i++){L.step(s,L.inp());}
      s=L.mk(1);const cur=new Set(['3,10','3,9','4,9','5,9','6,9','7,9','8,9','9,9','9,8','9,7']);o.noCur=0;
      for(const tg of [[6,8],[2,8],[5,10],[11,8],[0,9]]){place(s,5,12,1);L.tap(s,cx(tg[0]),cy(tg[1]));for(let i=0;i<300;i++){L.step(s,L.inp());if(s.r>=7&&s.r<=10&&!s.to&&!cur.has(s.c+','+s.r))o.noCur++}}
      s=L.mk(1);place(s,3,10,1);o.agMax=0;for(let k=0;k<4;k++){L.tap(s,cx(3),cy(12));for(let i=0;i<20;i++){L.step(s,L.inp());o.agMax=Math.max(o.agMax,s.r)}}o.against=+s.against.toFixed(2);o.agC=[s.c,s.r];
      s=L.mk(1);place(s,9,9,1);L.tap(s,cx(9),cy(6));L.run(s,3);o.with=+s.against.toFixed(2);o.withR=s.r;
      s=L.mk(1);place(s,3,11,0);s.f=0;go(s,3,6,8);o.wWind=s.r;
      s=L.mk(1);place(s,10,5,1);L.tap(s,cx(8),cy(9));for(let i=0;i<400&&!(s.c===8&&s.r===9);i++)L.step(s,L.inp());o.back={c:s.c,r:s.r,ag:s.against};
      startMiniLoop();return o})()""")
    ok = (r["cross"]["c"] == 8 and r["cross"]["r"] == 9 and r["cross"]["t"] < 3.5 and r["cross"]["ag"] == 0 and r["noCur"] == 0 and r["against"] > 0 and r["agMax"] <= 10 and r["agC"][1] <= 10 and r["with"] == 0 and r["withR"] <= 6 and r["wWind"] >= 11 and r["back"] == {"c": 8, "r": 9, "ag": 0})
    kit.add(G, "butterfly_current", ok, f"flying with the stream the butterfly crossed the 4-row gap to the pier in {r['cross']['t']} s with against {r['cross']['ag']}; "
            f"the butterfly stopped on a gap cell without a current {r['noCur']} times; flying against a current for 4 tries counted {r['against']} s and never got past its start cell (furthest row {r['agMax']}, start row 10); with the stream north from the pier against {r['with']}, row {r['withR']}; the Wanderer cannot enter the gap (row {r['wWind']}); from the second room the butterfly flies back to the pier without going against the wind {r['back']}; {r}")
    # 3. either answer wins
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={res:[]};
      for(const a of [0,1]){const s=L.mk(2);let got=false;
        for(let i=0;i<3000;i++){const inp=L.inp();if(!(s.card&&s.card.t>.6))g.auto(s,inp);if(s.card&&s.card.t>.6){got=true;break}L.step(s,inp)}
        const b=[[99,447],[261,447]][a];L.tap(s,b[0],b[1]);const r=L.run(s,6);o.res.push({card:got,r,ans:s.ans,rate:g.rate(s)})}
      startMiniLoop();return o})()""")
    kit.add(G, "butterfly_either_answer", all(x["card"] and x["r"] == "win" and x["ans"] == i for i, x in enumerate(r["res"])), f"both answers ended the game: {r['res']}")
    # 4. changes: rest 0.5 s (a fast tap only shimmers), refused only where the new form cannot be, fish only at water, back only on a shore
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={};let s;
      s=L.mk(0);tapFig(s);o.a={f:s.f,ref:s.refused};tapFig(s);o.b={f:s.f,ref:s.refused,shim:s.shim};L.run(s,.6);tapFig(s);o.c={f:s.f,ref:s.refused};
      s=L.mk(0);place(s,2,10,1);tapFig(s);o.d={f:s.f,ref:s.refused};tapFig(s);o.e={ref:s.refused,shim:s.shim};
      s=L.mk(0);place(s,3,3,1);tapFig(s);o.f={f:s.f,ref:s.refused};
      s=L.mk(2);place(s,7,13,0);tapFig(s);o.g={f:s.f,c:s.c,r:s.r};
      s=L.mk(2);place(s,8,12,0);tapFig(s);o.h={f:s.f};
      s=L.mk(2);place(s,5,3,2);tapFig(s);o.i={f:s.f,ref:s.refused};
      s=L.mk(2);place(s,5,13,2);tapFig(s);o.j={f:s.f,c:s.c,ref:s.refused};
      s=L.mk(2);place(s,5,9,2);tapFig(s);o.k={f:s.f,ref:s.refused};
      s=L.mk(1);place(s,3,9,1);tapFig(s);o.l={f:s.f,ref:s.refused};
      s=L.mk(1);place(s,8,9,1);tapFig(s);o.m={f:s.f,ref:s.refused};
      startMiniLoop();return o})()""")
    ok = (r["a"] == {"f": 1, "ref": 0} and r["b"]["f"] == 1 and r["b"]["ref"] == 0 and r["b"]["shim"] == 1 and r["c"] == {"f": 0, "ref": 0} and r["d"] == {"f": 1, "ref": 1}
          and r["e"] == {"ref": 1, "shim": 1} and r["f"] == {"f": 1, "ref": 1} and r["g"]["f"] == 2 and r["g"]["c"] == 6 and r["h"]["f"] == 1 and r["i"]["f"] == 2 and r["i"]["ref"] == 1
          and r["j"] == {"f": 0, "c": 4, "ref": 0} and r["k"] == {"f": 0, "ref": 0} and r["l"] == {"f": 1, "ref": 1} and r["m"] == {"f": 0, "ref": 0})
    kit.add(G, "butterfly_change", ok, f"first change allowed, a second tap inside 0.5 s only shimmered (refused stays 0), then allowed again; butterfly over a hedge cell, over water, or over the gap: change refused (refused+1, rests too); "
            f"Wanderer at water becomes a fish, away from water a butterfly; fish with no shore refused; fish at the shore or under the bridge becomes the Wanderer; butterfly over the pier becomes the Wanderer: {r}")
    # 5. pad: arrows step, X (bTap) changes, Z (aTap) pulls, held arrows keep walking; arrows do not enter hedges
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={};let s;
      s=L.mk(0);L.key(s,'rTap');L.run(s,1.5);o.right=s.c;L.key(s,'uTap');L.run(s,1.5);o.up=s.r;
      s=L.mk(0);L.key(s,'bTap');o.b=s.f;L.run(s,.6);L.key(s,'bTap');o.b2=s.f;
      s=L.mk(0);place(s,9,8,0);L.key(s,'aTap');L.run(s,2);o.pull=s.lv;
      s=L.mk(0);place(s,2,11,0);for(let i=0;i<40;i++){const inp=L.inp();inp.dy=-1;L.step(s,inp)}o.hedge=s.r;
      s=L.mk(0);place(s,2,13,0);for(let i=0;i<40;i++){const inp=L.inp();inp.dx=1;L.step(s,inp)}o.held=s.c;
      startMiniLoop();return o})()""")
    kit.add(G, "butterfly_pad", r["right"] == 3 and r["up"] == 12 and r["b"] == 1 and r["b2"] == 0 and r["pull"] == 1 and r["hedge"] == 11 and r["held"] >= 4, f"pad: right step -> column {r['right']}, up -> row {r['up']}; B changes {r['b']} then back {r['b2']}; A pulls {r['pull']}; arrow into hedge stops at row {r['hedge']}; held arrow walks to column {r['held']}")
    # 6. every listed input matters: without changing form, without the lever, or without tapping to move the stage cannot finish
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={};let s;
      s=L.mk(0);for(let i=0;i<8;i++){L.tap(s,cx(i+2),cy(8));L.run(s,6)}o.noChange=[s.st,s.r];
      s=L.mk(0);place(s,2,9,0);go(s,6,7,10);L.tap(s,cx(7),cy(5));L.run(s,10);o.noLever=[s.st,s.r,s.open];
      s=L.mk(0);L.run(s,30);o.noMove=[s.st,s.c,s.r];
      s=L.mk(0);let r;for(let i=0;i<6000;i++){const inp=L.inp();g.auto(s,inp);r=L.step(s,inp);if(r==='win')break}o.auto=[r,s.refused,+s.against.toFixed(2),g.rate(s)];
      startMiniLoop();return o})()""")
    kit.add(G, "butterfly_inputs_matter", r["noChange"][0] == 0 and r["noChange"][1] >= 11 and r["noLever"][0] == 0 and r["noLever"][1] >= 7 and r["noLever"][2] == 0 and r["noMove"] == [0, 2, 13] and r["auto"][0] == "win",
            f"without a change the Wanderer never passed the hedge {r['noChange']}; without pulling the lever the gate stayed shut {r['noLever']}; without a tap nothing moved {r['noMove']}; auto (all inputs) won {r['auto']}")
    # 7. pace: a human-like play (3.2 s to decide before each action, 4 s reading, one wrong tap per stage) takes 40-76 s a stage
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o=[];
      for(const st of [0,1,2]){const s=L.mk(st);let idl=0,mist=0,T=0,done=false;
        for(let i=0;i<8000;i++){const inp=L.inp();const busy=s.act||s.out||s.to||s.path.length||s.rest>0||(s.card&&s.card.t<.5);
          if(!busy){idl+=.05;if(idl>=(i<80?4:3.2)){if(!mist&&i>80){mist=1;L.tap(s,180+(st===1?60:0),250);idl=0;continue}g.auto(s,inp);idl=0}}else idl=0;
          const r=L.step(s,inp);T=(i+1)*.05;if(r==='win'||s.st!==st){done=true;break}}
        o.push({st,T:+T.toFixed(1),done})}
      startMiniLoop();return o})()""")
    kit.add(G, "butterfly_pace", all(x["done"] and 40 <= x["T"] <= 76 for x in r), f"paced play seconds per stage: {[x['T'] for x in r]} (want 40-76, brief 50-70)")
    # 8. tries: three refused changes call miniTry (Walk on can show after a struggle); a stay against a current for 4 s calls it too
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={};const old=window.miniTry;let n=0;window.miniTry=()=>{n++};
      let s=L.mk(0);place(s,2,10,1);for(let i=0;i<6;i++){tapFig(s);L.run(s,.6)}o.refTries=[s.refused,n];
      n=0;s=L.mk(1);place(s,3,10,1);for(let k=0;k<12;k++){L.tap(s,cx(3),cy(12));L.run(s,1.5)}o.agTries=[+s.against.toFixed(1),n];
      window.miniTry=old;startMiniLoop();return o})()""")
    kit.add(G, "butterfly_tries", r["refTries"][0] >= 3 and r["refTries"][1] >= 1 and r["agTries"][0] >= 4 and r["agTries"][1] >= 1, f"miniTry after 3 refused changes {r['refTries']}; after 4 s against a current {r['agTries']}")
    # 9. draw every path once: refused, shimmer, against a current, lever pull, fish, card, both outros, bloom, Reduce Motion
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={err:[]};const v=(s,t,n)=>{try{g.view(s,t||0)}catch(e){o.err.push(n+": "+e.message)}};
      let s=L.mk(0);place(s,2,10,1);tapFig(s);v(s,0,"refused");tapFig(s);v(s,50,"shimmer");L.run(s,.7);
      place(s,2,13,0);tapFig(s);v(s,100,"morph");L.run(s,2);v(s,150,"flying");
      s=L.mk(0);place(s,9,8,0);L.tap(s,cx(10),cy(8));for(let i=0;i<8;i++){L.step(s,L.inp());v(s,i*40,"pull")}L.run(s,3);v(s,300,"gate open");
      s=L.mk(0);L.tap(s,cx(10),cy(8));v(s,0,"lever as Wanderer");s=L.mk(1);place(s,3,10,1);L.tap(s,cx(3),cy(12));for(let i=0;i<30;i++){L.step(s,L.inp());if(i%6===0)v(s,i*40,"against")}
      s=L.mk(1);place(s,1,14,1);L.tap(s,cx(8),cy(9));for(let i=0;i<30;i++){L.step(s,L.inp());if(i%6===0)v(s,i*40,"with")}
      s=L.mk(2);place(s,7,13,0);tapFig(s);v(s,0,"fish");for(let i=0;i<20;i++){L.step(s,L.inp());if(i%5===0)v(s,i*40,"fish swim")}
      for(const st of [0,1,2]){s=L.mk(st);let seen={};for(let i=0;i<4000;i++){const inp=L.inp();g.auto(s,inp);const r=L.step(s,inp);if(s.card&&!seen.card){seen.card=1;for(let j=0;j<12;j++){L.step(s,L.inp());v(s,j*60,"card")}}
          if(s.out&&i%8===0)v(s,i*40,"outro"+st);if(r==='win'||s.st!==st)break}}
      s=L.mk(2);for(let i=0;i<4000;i++){const inp=L.inp();g.auto(s,inp);if(L.step(s,inp)==='win')break}
      for(const fl of [1,2,3]){s._fl=fl;try{g.bloom(s,.1,0);g.bloom(s,.5,0);g.bloom(s,1,0)}catch(e){o.err.push("bloom"+fl+": "+e.message)}}
      s=L.mk(1);s.rm=true;place(s,1,14,1);L.tap(s,cx(8),cy(9));for(let i=0;i<30;i++){L.step(s,L.inp());if(i%6===0)v(s,i*40,"rm")}
      startMiniLoop();return o})()""")
    kit.add(G, "butterfly_draw_paths", not r["err"], f"view errors: {r['err']}")
    # 10. lantern table: against < 4 s and refused <= 3 = 2; against < 1 s and refused <= 1 = 3
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({against:0,refused:0},o));return [f({}),f({against:.9,refused:1}),f({against:1}),f({refused:2}),f({against:3.9,refused:3}),f({against:4}),f({refused:4}),f({against:.5,refused:2}),f({against:0,refused:1})]})()")
    kit.add(G, "butterfly_lanterns", rt == [3, 3, 2, 2, 2, 1, 1, 2, 3], f"rate for clean / .9 s + 1 refused / 1 s / 2 refused / 3.9 s + 3 refused / 4 s / 4 refused / .5 s + 2 refused / 1 refused = {rt} (want 3,3,2,2,2,1,1,2,3)")

    # 11. mash to the end: seeded mashing (taps, A, B, arrows) for up to 900 s on 10 seeds; every run that wins must rate 1
    r = await pg.evaluate("(()=>{" + HEAD + """stopMiniLoop();const o={runs:[]};
      for(let sd=1;sd<=10;sd++){let q=sd*7919+13;const rnd=()=>{q=(q*16807)%2147483647;return q/2147483647};const s=L.mk(0);let won=false,t=0;
        for(let i=0;i<18000&&!won;i++){const inp=L.inp();if(rnd()<.3){const x=rnd()*360,y=rnd()*660;inp.taps=[{x,y}];inp.tap={x,y}}
          if(rnd()<.02)inp.aTap=true;if(rnd()<.02)inp.bTap=true;const d=rnd();if(d<.02)inp.lTap=true;else if(d<.04)inp.rTap=true;else if(d<.06)inp.uTap=true;else if(d<.08)inp.dTap=true;
          if(L.step(s,inp)==='win'){won=true;t=i*.05}}
        o.runs.push({sd,won,t:+t.toFixed(0),rate:won?g.rate(s):null,st:s.st})}
      startMiniLoop();return o})()""")
    kit.add(G, "butterfly_mash_end", all((not x["won"]) or x["rate"] == 1 for x in r["runs"]), f"10 seeded mashes up to 900 s: wins {sum(1 for x in r['runs'] if x['won'])}, every win rates 1: {r['runs']}")
    # 12. Walk on after 4 minutes (long game): not offered at 200 s with 0 tries, offered by 241 s
    r = await pg.evaluate("""(()=>{const o={long:__G.g.long};try{const old=[MS.sess.t,MS.sess.tries,MS.replay];MS.replay=false;MS.sess.tries=0;MS.sess.t=200;o.at200=canWalk();MS.sess.t=241;o.at241=canWalk();MS.sess.t=old[0];MS.sess.tries=old[1];MS.replay=old[2]}catch(e){o.err=e.message}return o})()""")
    kit.add(G, "butterfly_walk_on_time", r["long"] is True and r.get("at200") is False and r.get("at241") is True, f"long game flag {r['long']}; Walk on offered at 200 s with 0 tries: {r.get('at200')} (want False); at 241 s: {r.get('at241')} {r.get('err','')}")
