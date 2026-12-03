# Two Lights, One Window (lights): kit module of group p53 (tools/PAINT-KIT.md). The kit calls run(kit, b, pg, G) on a fresh page with __G installed and the game open.
# Rule checks use fresh states from __G.mk and drive them with step/tap/key/drag only (no rendering), except the "draw every path" check.

HELP = """
const L=__G,T=L.g.T;
const load=(pi)=>{const s=L.mk(pi>>1);if(pi&1){s.pz=1;T.loadPz(s)}return s};
const cellP=(s,i)=>{const m=s.Q.mir[i];return [T.cx(m[0]),T.cy(m[1])]};
const setBits=(s,bits)=>{for(let i=0;i<bits.length;i++)if(s.bits[i]!==bits[i]){const p=cellP(s,i);L.tap(s,p[0],p[1])}};
const cfgs=(Q)=>{const n=Q.mir.length,a=[];for(let m=0;m<(1<<n);m++){const bits=Q.mir.map((_,i)=>(m>>i)&1);a.push({bits,R:T.solve(Q,bits)})}return a};
const rk=(s,k,n)=>{for(let i=0;i<(n||1);i++)L.key(s,k)};
const toOne=(s,sol,i,dt)=>{let g=0;while(s.sel<i&&g++<4)L.key(s,'rTap');g=0;while(s.sel>i&&g++<4)L.key(s,'lTap');
  let d=(sol[i]-s.rot[i]+16)%16,k=0;while(d!==0&&k++<20){if(d<=8){L.key(s,'uTap');d=(d+15)%16}else{L.key(s,'dTap');d=(d+1)%16}if(dt)L.run(s,dt)}};
const toRing=(s,sol)=>{for(let i=0;i<3;i++)toOne(s,sol,i,0)};
"""

async def ev(pg, js):
    return await pg.evaluate("(()=>{" + HELP + "const o={err:null};stopMiniLoop();try{" + js + "}catch(e){o.err=String(e&&e.stack||e)}startMiniLoop();return o})()")

async def run(kit, b, pg, G):
    # 1. rules_lights: the altar lights only when both beams reach it; in Stage II only when both reach the lower lamp with the same tint (and gold reaches the upper lamp)
    r = await ev(pg, """
      o.sol=[];for(let pi=0;pi<4;pi++){const s=load(pi),f=T.fewest(s.Q);setBits(s,f.sol);L.run(s,.5);const mid=s.ph;L.run(s,.6);o.sol.push([pi,f.best,s.turns,mid,s.ph,s.fwDone])}
      {const s=load(0),A=s.Q.A+"";let ex=null,n=0,bad=0;for(const c of cfgs(s.Q)){n++;const rg=!!c.R.g.reach[A],rs=!!c.R.s.reach[A];if(c.R.ok!==(rg&&rs))bad++;if(rg!==rs&&!ex)ex=c.bits}
        o.n=n;o.bad=bad;o.one=!!ex;if(ex){setBits(s,ex);L.run(s,2.5);o.oneState=s.ph}}
      o.p2={};for(const pi of [2,3]){const s=load(pi);let cz=null,lit=0,clash=0,badok=0;for(const c of cfgs(s.Q)){if(c.R.lower==="clash"){clash++;if(!cz)cz=c.bits}if(c.R.lower==="lit")lit++;if(c.R.ok&&!(c.R.lower==="lit"&&c.R.upper))badok++}
        const r={clash,lit,badok};if(cz){setBits(s,cz);L.run(s,2.5);r.cz=s.ph}o.p2[pi]=r}
      """)
    ok = not r["err"] and all(x[1] == x[2] and x[3] == "play" and x[4] == "solved" and x[5] == x[1] for x in r["sol"]) and r["bad"] == 0 and r["one"] and r["oneState"] == "play" \
        and all(v["clash"] > 0 and v["lit"] > 0 and v["badok"] == 0 and v.get("cz") == "play" for v in r["p2"].values())
    kit.add(G, "rules_lights", ok, f"each puzzle solved by its searched turns and held (solved after 1.1 s, not at .5 s): {r['sol']}; {r['n']} Stage I settings, {r['bad']} where 'solved' differs from 'both beams at the altar'; one beam alone stays unsolved ({r.get('oneState')}); Stage II clash states {r['p2']}; {r['err']}")

    # 2. lights_screen: the silver beam never passes the stone screen (any setting), the gold beam always does; only gold reaches the upper lamp
    r = await ev(pg, """
      o.res=[];for(const pi of [2,3]){const Q=T.PZ[pi],c=cfgs(Q);let sOver=0,gStop=0,gBoth=0,gU=0,sU=0,sHalt=0,n=0;
        for(const x of c){n++;const g=x.R.g,s=x.R.s;if(s.cells.some(q=>q[1]<Q.scr))sOver++;if(g.stop==="screen")gStop++;
          if(g.cells.some(q=>q[1]<Q.scr)&&g.cells.some(q=>q[1]>=Q.scr))gBoth++;if(g.reach[Q.U+""])gU++;if(s.reach[Q.U+""])sU++;if(s.stop==="screen")sHalt++}
        o.res.push({pi,n,sOver,gStop,gBoth,gU,sU,sHalt})}
      """)
    ok = not r["err"] and all(x["sOver"] == 0 and x["gStop"] == 0 and x["gBoth"] > 0 and x["gU"] > 0 and x["sU"] == 0 and x["sHalt"] > 0 for x in r["res"])
    kit.add(G, "lights_screen", ok, f"over all 64 settings of each Stage II puzzle: silver cells above the screen 0, gold stopped by the screen 0, gold on both sides >0, gold at the upper lamp >0, silver at the upper lamp 0, silver halted at the screen >0: {r['res']} {r['err']}")

    # 3. lights_fewest: the search value matches each fixed puzzle (and a second method, a breadth-first search over single turns)
    r = await ev(pg, """
      o.fw=T.PZ.map(Q=>T.fewest(Q).best);o.ring=T.ringFewest().best;
      o.bfs=T.PZ.map(Q=>{const n=Q.mir.length;const seen={};let fr=[Q.mir.map(m=>m[2])],d=0;seen[fr[0].join("")]=1;
        for(;d<=n;d++){if(fr.some(b=>T.solve(Q,b).ok))return d;const nx=[];for(const b of fr)for(let i=0;i<n;i++){const c=b.slice();c[i]^=1;const k=c.join("");if(!seen[k]){seen[k]=1;nx.push(c)}}fr=nx}return -1});
      {const st=T.RST.slice(),seen={};let fr=[st],d=0;seen[st.join(",")]=1;o.rbfs=-1;
        for(;d<=30;d++){if(fr.some(r=>T.ringPass(r).ok)){o.rbfs=d;break}const nx=[];for(const r of fr)for(let i=0;i<3;i++)for(const dd of [1,15]){const c=r.slice();c[i]=(c[i]+dd)%16;const k=c.join(",");if(!seen[k]){seen[k]=1;nx.push(c)}}fr=nx}}
      const s=L.mk(0);o.sw=s.fw.slice();o.swr=s.fwR;
      """)
    ok = not r["err"] and r["fw"] == [4, 6, 5, 6] and r["bfs"] == [4, 6, 5, 6] and r["ring"] == 18 and r["rbfs"] == 18 and r["sw"] == [4, 6, 5, 6] and r["swr"] == 18
    kit.add(G, "lights_fewest", ok, f"search values {r['fw']} and ring {r['ring']}; breadth-first {r['bfs']} and ring {r['rbfs']}; in the state {r['sw']} / {r['swr']} (want 4,6,5,6 and 18) {r['err']}")

    # 4. lights_block: the objection block opens only when both beams strike it; one beam shows "?"; every solution needs it (neither beam can avoid it)
    r = await ev(pg, """
      o.res=[];for(const pi of [0,1]){const Q=T.PZ[pi],c=cfgs(Q);let both=0,one=0,openOnly1=0,solN=0,solClosed=0,openBoth=0;
        for(const x of c){const R=x.R;if(R.open)openBoth++;if(R.blkOne)one++;if(R.open&&!(R.g.hit&&R.s.hit))openOnly1++;if(R.ok){solN++;if(!R.open)solClosed++}}
        o.res.push({pi,openBoth,one,openOnly1,solN,solClosed})}
      """)
    ok = not r["err"] and all(x["openBoth"] > 0 and x["one"] > 0 and x["openOnly1"] == 0 and x["solN"] > 0 and x["solClosed"] == 0 for x in r["res"])
    kit.add(G, "lights_block", ok, f"block open only with both beams, '?' with one, and every solving setting has it open: {r['res']} {r['err']}")

    # 5. lights_agree (Stage II): tints must match at the lower lamp: the same two beams with a different pane colour never light it
    r = await ev(pg, """
      o.res=[];for(const pi of [2,3]){const Q=T.PZ[pi];const f=T.fewest(Q);const R=T.solve(Q,f.sol);const k=Q.L+"";
        const q2=JSON.parse(JSON.stringify(Q));q2.pane=q2.pane.map(p=>[p[0],p[1],(p[2]+1)%4]); /* every pane one colour along: the pairs stay equal */
        const q3=JSON.parse(JSON.stringify(Q));q3.pane=q3.pane.map((p,i)=>i===0?[p[0],p[1],(p[2]+2)%4]:p); /* one pane of the matching pair changed: tints differ */
        const R3=T.solve(q3,f.sol);
        o.res.push({pi,tg:R.g.tint[k],ts:R.s.tint[k],lower:R.lower,same:T.solve(q2,f.sol).lower,diff:R3.lower,diffOk:R3.ok,tg3:R3.g.tint[k],ts3:R3.s.tint[k]})}
      """)
    ok = not r["err"] and all(x["lower"] == "lit" and x["tg"] == x["ts"] and x["tg"] >= 2 and x["same"] == "lit" and x["diff"] == "clash" and not x["diffOk"] and x["tg3"] != x["ts3"] for x in r["res"])
    kit.add(G, "lights_agree", ok, f"the lower lamp lights when both tints are the same pane colour, clashes (and stays unlit) when they differ: {r['res']} {r['err']}")

    # 6. lights_ring (Stage III): keys, A, wrap, selection, a clockwise and an anticlockwise drag, blocked beams, solved only when both beams pass every ring
    r = await ev(pg, """
      const s=L.mk(2);o.start=s.rot.slice();o.gi0=s.RP.gi;o.si0=s.RP.si;
      L.key(s,'uTap');o.up=[s.rot[0],s.steps];L.key(s,'dTap');o.down=[s.rot[0],s.steps];L.key(s,'aTap');o.a=[s.rot[0],s.steps];L.key(s,'dTap');
      L.key(s,'rTap');o.sel=s.sel;L.key(s,'rTap');L.key(s,'rTap');o.selMax=s.sel;L.key(s,'lTap');o.selL=s.sel;
      {const w=L.mk(2);w.rot[0]=15;w.rv[0]=15;L.key(w,'uTap');o.wrap=w.rot[0]}
      const drag=(s2,r0,deg,n)=>{const cxx=T.RWC[0],cyy=T.RWC[1],pt=a=>({x:cxx+r0*Math.cos(a),y:cyy+r0*Math.sin(a)}),a0=-Math.PI/2;let i1=L.inp(),p=pt(a0);i1.taps=[{x:p.x,y:p.y}];i1.tap=i1.taps[0];i1.down={x:p.x,y:p.y};L.step(s2,i1);
        for(let k=1;k<=n;k++){const q=pt(a0+k*deg*Math.PI/180/n),ii=L.inp();ii.down={x:q.x,y:q.y};ii.drag={x:q.x,y:q.y,dx:1,dy:0};L.step(s2,ii)}const ie=L.inp();ie.ups=[{x:0,y:0,t:300}];L.step(s2,ie)};
      {const s2=L.mk(2);drag(s2,128,50,10);o.dragCw=[s2.rot[0],s2.steps,s2.sel]}
      {const s2=L.mk(2);drag(s2,88,-70,14);o.dragCcw=[s2.rot[1],s2.steps,s2.sel]}
      {const s2=L.mk(2);drag(s2,54,30,4);o.dragIn=[s2.rot[2],s2.steps,s2.sel]}
      {const s2=L.mk(2);drag(s2,20,90,6);o.dragCentre=[s2.steps]}
      const s3=L.mk(2),sol=T.ringFewest().sol;toRing(s3,sol);o.solSteps=s3.steps;o.okNow=s3.RP.ok;L.run(s3,.5);o.mid=s3.ph;L.run(s3,.5);o.after=s3.ph;o.fw=s3.fwDone;
      {const s4=L.mk(2);toRing(s4,sol);L.key(s4,'uTap');o.off=s4.RP.ok;L.run(s4,3);o.offPh=s4.ph} /* one step off: never solved */
      """)
    ok = (not r["err"] and r["start"] == [6, 4, 1] and r["gi0"] == 0 and r["up"] == [7, 1] and r["down"] == [6, 2] and r["a"] == [7, 3] and r["sel"] == 1 and r["selMax"] == 2 and r["selL"] == 1 and r["wrap"] == 0
          and r["dragCw"] == [8, 2, 0] and r["dragCcw"] == [1, 3, 1] and r["dragIn"] == [2, 1, 2] and r["dragCentre"] == [0]
          and r["solSteps"] == 18 and r["okNow"] and r["mid"] == "play" and r["after"] in ("solved", "out") and r["fw"] == 18 and not r["off"] and r["offPh"] == "play")
    kit.add(G, "lights_ring", ok, f"up/down/A turn the selected ring ({r.get('up')},{r.get('down')},{r.get('a')}); left/right select ({r.get('sel')},{r.get('selMax')},{r.get('selL')}); wrap {r.get('wrap')}; drags cw {r.get('dragCw')} ccw {r.get('dragCcw')} inner {r.get('dragIn')} centre {r.get('dragCentre')}; searched solution in {r.get('solSteps')} steps, held .5 s -> {r.get('mid')}, 1 s -> {r.get('after')}; one step off stays {r.get('offPh')} {r['err']}")

    # 7. lights_hold: the altar must be held .8 s; breaking it resets the hold
    r = await ev(pg, """
      const s=load(0),f=T.fewest(s.Q);setBits(s,f.sol);L.run(s,.5);o.h1=+s.hold.toFixed(2);const p=cellP(s,0);L.tap(s,p[0],p[1]);o.h2=s.hold;L.run(s,.4);L.tap(s,p[0],p[1]);L.run(s,.6);o.mid=s.ph;L.run(s,.35);o.after=s.ph;
      """)
    ok = not r["err"] and r["h1"] >= .45 and r["h2"] == 0 and r["mid"] == "play" and r["after"] == "solved"
    kit.add(G, "lights_hold", ok, f"hold {r.get('h1')} after .5 s, reset to {r.get('h2')} by a turn; .6 s after re-solving: {r.get('mid')}; .95 s: {r.get('after')} {r['err']}")

    # 8. lights_inputs: every listed input matters: with no input nothing happens; taps, the pad (arrows + A) and the ring drag / arrows each solve
    r = await ev(pg, """
      {const s=load(0);L.run(s,20);o.idle=[s.ph,s.turns,s.bits.join("")===s.Q.mir.map(m=>m[2]).join("")]}
      {const s=load(0),f=T.fewest(s.Q);setBits(s,f.sol);L.run(s,1.2);o.tap=[s.ph,s.turns]}
      {const s=load(0),f=T.fewest(s.Q);let n=0;for(let i=0;i<f.sol.length;i++){if(s.bits[i]===f.sol[i])continue;const m=s.Q.mir[i];let g=0;
         while(s.cur.c<m[0]&&g++<9){L.key(s,'rTap')}while(s.cur.c>m[0]&&g++<9){L.key(s,'lTap')}while(s.cur.r<m[1]&&g++<9){L.key(s,'dTap')}while(s.cur.r>m[1]&&g++<9){L.key(s,'uTap')}L.key(s,'aTap');n++}
         L.run(s,1.2);o.pad=[s.ph,s.turns,n,s.cur.on]}
      {const s=load(0);L.key(s,'aTap');o.aOnFree=s.turns;L.tap(s,10,100);o.tapEmpty=s.turns}  /* A on the free start cell and a tap on bare floor are not turns */
      {const s=L.mk(2);L.run(s,20);o.ringIdle=[s.ph,s.steps]}
      {const s=L.mk(2),sol=T.ringFewest().sol;toRing(s,sol);L.run(s,1.2);o.ringKeys=[s.ph,s.steps]}
      """)
    ok = (not r["err"] and r["idle"] == ["play", 0, True] and r["tap"][0] in ("solved", "out") and r["pad"][0] in ("solved", "out") and r["pad"][1] == r["pad"][2] and r["pad"][3]
          and r["aOnFree"] == 0 and r["tapEmpty"] == 0 and r["ringIdle"] == ["play", 0] and r["ringKeys"][0] in ("solved", "out"))
    kit.add(G, "lights_inputs", ok, f"no input: nothing moves {r.get('idle')}/{r.get('ringIdle')}; taps solve {r.get('tap')}; the pad (arrows + A) solves {r.get('pad')}; ring arrows solve {r.get('ringKeys')}; A on an empty cell / a tap on bare floor are no turn ({r.get('aOnFree')},{r.get('tapEmpty')}) {r['err']}")

    # 9. lights_lanterns: the rate table (x = turns + ring steps - the fewest)
    rt = await pg.evaluate("(()=>{const g=__G.g,f=(t,s,w)=>g.rate({turns:t,steps:s,fwDone:w});return [f(38,0,38),f(40,0,38),f(30,10,38),f(41,0,38),f(46,0,38),f(47,0,38),f(60,20,38),f(20,0,38)]})()")
    kit.add(G, "lights_lanterns", rt == [3, 3, 3, 2, 2, 1, 1, 3], f"rate for x = 0 / 2 / 2 / 3 / 8 / 9 / 42 / (fewer than the fewest, x = 0) = {rt} (want 3,3,3,2,2,1,1,3)")

    # 10. lights_tries: miniTry is called after 12 turns in one puzzle (a struggle), and after 24 ring steps in Stage III
    r = await pg.evaluate("""(()=>{const L=__G,T=L.g.T,o={};stopMiniLoop();const old=window.miniTry;let n=0;window.miniTry=()=>{n++};
      try{const s=L.mk(0);const p=[T.cx(s.Q.mir[0][0]),T.cy(s.Q.mir[0][1])];for(let i=0;i<11;i++)L.tap(s,p[0],p[1]);o.a=n;L.tap(s,p[0],p[1]);o.b=n;
        const s2=L.mk(2);for(let i=0;i<23;i++)L.key(s2,'uTap');o.c=n;L.key(s2,'uTap');o.d=n}catch(e){o.err=String(e)}
      window.miniTry=old;startMiniLoop();return o})()""")
    kit.add(G, "lights_tries", not r.get("err") and r["a"] == 0 and r["b"] == 1 and r["c"] == 1 and r["d"] == 2, f"miniTry counts after 11 turns {r.get('a')}, 12 turns {r.get('b')}, 23 ring steps {r.get('c')}, 24 ring steps {r.get('d')} {r.get('err')}")

    # 11. lights_pace: a human-paced first play (reading, thinking about each turn, one mistaken turn and its undo in each puzzle; Stage III scans each ring once, then comes back)
    r = await ev(pg, """
      const stageT=[0,0,0];
      for(const st of [0,1]){const s=L.mk(st);const t0=s.t;let lastSt=s.st,guard=0;
        while(s.st===st&&!s.won&&guard++<4000){ if(s.ph!=="play"){L.run(s,.5);continue}
          const f=T.fewest(s.Q);const mi=s.Q.mir.findIndex((m,i)=>f.sol[i]===s.bits[i]);const p0=cellP(s,mi<0?0:mi);
          L.run(s,2.5);L.tap(s,p0[0],p0[1]);L.run(s,1.6);L.tap(s,p0[0],p0[1]);L.run(s,1.6);
          for(let i=0;i<f.sol.length;i++){if(s.bits[i]!==f.sol[i]){L.run(s,3.2);const p=cellP(s,i);L.tap(s,p[0],p[1])}}
          L.run(s,1.2)}
        stageT[st]=+(s.t-t0).toFixed(1)}
      {const s=L.mk(2),sol=T.ringFewest().sol;const t0=s.t;L.run(s,6);let g=0;
        for(let i=0;i<3;i++){while(s.sel<i&&g++<9)L.key(s,'rTap');L.run(s,2.5);for(let k=0;k<16;k++){L.key(s,'uTap');L.run(s,.5)}toOne(s,sol,i,.5);L.run(s,1)}
        let r2=null;for(let k=0;k<200&&r2!=="win";k++)r2=L.run(s,.5);stageT[2]=+(s.t-t0).toFixed(1);o.won=s.won;o.stepsRing=s.steps}
      o.t=stageT;
      """)
    t = r.get("t") or [0, 0, 0]
    kit.add(G, "lights_pace", not r["err"] and 45 <= t[0] <= 75 and 45 <= t[1] <= 75 and 40 <= t[2] <= 80 and r.get("won"), f"modelled first-play seconds per stage {t} (target 50 to 70; Stage III includes a 16-step scan of each ring) {r['err']}")

    # 12. lights_clear: targets, lamps, blocks, panes, sources and Aquinas stay clear of the stage banner (y 215 to 245), the top strip and the lower corners
    r = await ev(pg, """
      o.ys=[];const bad=[];
      for(let pi=0;pi<4;pi++){const Q=T.PZ[pi];const pts=[];Q.mir.forEach(m=>pts.push([T.cx(m[0]),T.cy(m[1])]));if(Q.blk)pts.push([T.cx(Q.blk[0]),T.cy(Q.blk[1])]);(Q.pane||[]).forEach(p=>pts.push([T.cx(p[0]),T.cy(p[1])]));
        if(Q.stage===1)pts.push([T.cx(Q.A[0]),T.cy(Q.A[1])]);else{pts.push([T.cx(Q.L[0]),T.cy(Q.L[1])],[T.cx(Q.U[0]),T.cy(Q.U[1])])}
        pts.push([6,T.cy(Q.g)],[354,T.cy(Q.s)]);for(const p of pts){if(p[1]>=205&&p[1]<=250||p[1]<56||p[1]>600&&(p[0]<170||p[0]>190&&p[1]>640))bad.push([pi,p])}}
      o.bad=bad;o.gy=T.GY0;o.top=T.cy(0)-T.CW/2;
      """)
    kit.add(G, "lights_clear", not r["err"] and not r["bad"] and r["gy"] >= 246, f"objects out of the banner band (y 215 to 245), the top strip and the lower corners: {r.get('bad')} (grid top {r.get('gy')}); Aquinas feet y 250 (Stage I, II) and (236, 640) (Stage III, clear of the pad ring and the A button) {r['err']}")

    # 14. lights_no_stray_line: the hold ring starts at its own first point (no line from the corner of the world)
    r = await ev(pg, """
      const bd=(g)=>{const b=g.getLocalBounds();return [b.minX,b.minY,b.maxX,b.maxY].map(v=>+v.toFixed(1))};
      o.nave=[];for(const pi of [0,2]){const s=load(pi),f=T.fewest(s.Q);setBits(s,f.sol);L.run(s,.4);L.g.view(s,0);o.nave.push([pi,+s.hold.toFixed(2),bd(s.V.o.src)])}
      {const s=L.mk(2),sol=T.ringFewest().sol;toRing(s,sol);L.run(s,.4);L.g.view(s,0);o.rose=[+s.hold.toFixed(2),bd(s.V.o.sel)];o.rc=T.RWC.slice();o.ro=T.RRO[0]}
      """)
    ok = not r["err"] and all(h > 0 and b[1] >= 240 and b[0] >= -6 and (b[2] - b[0]) < 400 for _, h, b in r["nave"]) and r["rose"][0] > 0 and r["rose"][1][0] >= r["rc"][0] - r["ro"] - 8 and r["rose"][1][1] >= r["rc"][1] - r["ro"] - 8 and r["rose"][1][2] <= r["rc"][0] + r["ro"] + 8
    kit.add(G, "lights_no_stray_line", ok, f"graphics that hold the hold ring stay near their circles (nave src bounds {r.get('nave')}; window sel bounds {r.get('rose')}; nave top must be at or below y 240, window within the ring: the rose window centre moved to the painted window, so the bounds are now tested against T.RWC and the outer ring radius +-8) {r['err']}")

    # 13. draw every path once: view after a wrong move, a clash, a one-beam block, a screen halt, a blocked ring beam, the outros and the bloom
    r = await ev(pg, """
      const errs=[];const V=(s,tag)=>{try{L.g.view(s,tag||0)}catch(e){errs.push(tag+":"+String(e&&e.stack||e).slice(0,200))}};
      for(let pi=0;pi<4;pi++){const s=load(pi);V(s,'start'+pi);const Q=s.Q,c=cfgs(Q);
        const pick=(f)=>{for(const x of c)if(f(x.R))return x.bits;return null};
        const cases=[['one',pick(R=>R.blkOne)],['clash',pick(R=>R.lower==="clash")],['halt',pick(R=>R.s.stop==="screen")],['wall',pick(R=>R.g.stop==="wall"||R.s.stop==="wall")],['out',pick(R=>R.g.stop==="out")],['loop',pick(R=>R.g.stop==="loop"||R.s.stop==="loop")],['both',pick(R=>R.open)]];
        for(const [tag,bits] of cases){if(!bits)continue;setBits(s,bits);L.run(s,.3);V(s,tag+pi)}
        const f=T.fewest(Q);setBits(s,f.sol);L.run(s,.9);V(s,'solved'+pi);L.run(s,.7);V(s,'next'+pi);
        s.cur.on=true;V(s,'cursor'+pi);for(let i=0;i<30&&!s.out;i++){L.run(s,.1);V(s,'o'+pi)}for(let i=0;i<12;i++){L.run(s,.2);V(s,'out'+pi)}}
      {const s=L.mk(2);V(s,'r0');rk(s,'uTap',3);V(s,'r1');rk(s,'rTap');rk(s,'dTap',3);V(s,'r2');const sol=T.ringFewest().sol;toRing(s,sol);V(s,'r3');L.run(s,1.4);V(s,'r4');for(let i=0;i<14;i++){L.run(s,.2);V(s,'r5')}
        let r2=null;for(let k=0;k<30&&r2!=="win";k++){r2=L.run(s,.2);V(s,'r6')}o.won=s.won;try{L.g.bloom(s,.5,0);L.g.bloom(s,1,0);o.bloom=true}catch(e){errs.push("bloom:"+String(e&&e.stack||e).slice(0,200))}}
      o.errs=errs;
      """)
    kit.add(G, "lights_paths", not r["err"] and not r["errs"] and r.get("won") and r.get("bloom"), f"view drawn on each path (one-beam block, clash, halt, wall, exits, loops, both beams, solved, outros, rings, bloom): errors {r.get('errs')} {r['err']}")

    # the fitter's review shots (fixed loops, no pass lines): each stage end with its gift, Stage III solved, a partly lit window, the poses, the bloom
    import os
    if getattr(kit.args, "mini_shots", None):
        T0 = "const T=__G.g.T;"
        shots = [
            ("lights_end1_summa", 0, "s.ph='out';s.out={k:'summa',t:1.3};", 18, ""),
            ("lights_end2_ox", 1, "s.ph='out';s.out={k:'ox',t:1.3};", 18, ""),
            ("lights_s3_partial", 2, "s.rot=[8,4,1];s.rv=[8,4,1];s.RP=T.ringPass(s.rot);", 12, ""),
            ("lights_s3_solved", 2, "const so=T.ringFewest().sol;s.rot=so.slice();s.rv=so.slice();s.RP=T.ringPass(s.rot);s.ph='out';s.out={k:'window',t:1.0};", 14, ""),
            ("lights_s3_big", 2, "const so=T.ringFewest().sol;s.rot=so.slice();s.rv=so.slice();s.RP=T.ringPass(s.rot);s.ph='out';s.out={k:'window',t:0};", 50, ""),
            ("lights_pose_gesture", 0, "s.gest=1.6;", 6, ""),
            ("lights_pose_nod", 1, "s.ph='out';s.out={k:'ox',t:.5};", 6, ""),
            
        ]
        for name, st, pre, n, post in shots:
            try:
                await pg.evaluate("(()=>{stopMiniLoop();%sconst g=MS.g,s=__G.mk(%d);MS.s=s;miniPlay(false);miniPips();%sfor(let i=0;i<%d;i++){const inp=miniBlankInp();s.t+=.05;if(s.out&&s.out.t<2.5&&%s)s.out.t=Math.min(s.out.t,2.5);g.step(s,.05,inp);%sg.view(s,performance.now());PAINT.frame(.05)}PAINT.render()})()" % (T0, st, pre, n, "false", post))
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, name + ".png"))
            except Exception as e:
                kit.add("info", "lights_shot_" + name, None, "shot failed: " + str(e)[:120])
        for name, k in (("lights_bloom_a", .25), ("lights_bloom_b", .6), ("lights_bloom_c", .95)):
            try:
                await pg.evaluate("(()=>{stopMiniLoop();const g=MS.g,b=__G.mk(2);MS.s=b;miniPlay(false);miniPips();b.won=true;b._fl=3;for(let i=0;i<8;i++){g.bloom(b,%s+i*.001,performance.now());PAINT.frame(.05)}PAINT.render()})()" % k)
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, name + ".png"))
            except Exception as e:
                kit.add("info", "lights_shot_" + name, None, "shot failed: " + str(e)[:120])
