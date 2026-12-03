# The Web (web): rule checks of the painted-game harness (tools/PAINT-KIT.md). The kit runs this on a fresh page: __G is installed and the game is open.
# Names: rules_web, web_listen, web_self (from the brief), web_lanterns, and one check for each other rule part.

PRE = """const L=__G,T=L.g.T,Z=s=>{};
const setK=(s,k,x,y)=>{s.kx[k]=x;s.ky[k]=y};
const pickAt=(s,k)=>{L.step(s,Object.assign(L.inp(),{taps:[{x:s.kx[k],y:s.ky[k]}],down:{x:s.kx[k],y:s.ky[k]}}))};   /* a press on knot k (it hovers LIFT above the finger) */
const dragK=(s,k,x,y,sec)=>L.drag(s,s.kx[k],s.ky[k],x,y+T.LIFT,sec||.6);
const listenAll=s=>{for(let h=0;h<(s.st===2?9:8);h++){s.known[h]=true;s.pend[h]=0}};
const idle=(s,sec)=>L.run(s,sec);
const blindAll=s=>{for(let h=0;h<9;h++)s.known[h]=false};"""


async def run(kit, b, pg, G):
    # 1. rules_web: a thread beyond reach always snaps on letting go; a home is met only with its knot at rest in reach (and listened to)
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={snap:[],keep:[],met:{}};
      const far=[[336,584],[24,584],[24,150],[24,150]];
      for(const st of [0,1,2])for(let k=0;k<4;k++){const s=L.mk(st);dragK(s,k,far[k][0],far[k][1],.8);o.snap.push(s.snaps===1&&s.kl[k]>2.5&&s.moves===1)}
      for(let k=0;k<4;k++){const s=L.mk(0),dx=180-T.SRC[k][0],dy=380-T.SRC[k][1],n=Math.hypot(dx,dy);dragK(s,k,T.SRC[k][0]+dx/n*30,T.SRC[k][1]+dy/n*30,.5);o.keep.push(s.snaps===0&&s.kl[k]===0)}
      /* met: knot 1 (quiet) near the elder's window T2 (226,128) */
      {const s=L.mk(1);listenAll(s);setK(s,1,226,200);s.kh=1;s.padH=false;s.ko=[0,0];const dn=Object.assign(L.inp(),{down:{x:226,y:200}});L.step(s,dn);o.met.held=s.met[2];
        L.step(s,Object.assign(L.inp(),{ups:[{x:226,y:200,t:100}]}));o.met.dropSnaps=s.snaps;L.step(s);o.met.rest=s.met[2];
        s.known[2]=false;L.step(s);o.met.unknown=s.met[2];s.known[2]=true;setK(s,1,226,330);L.step(s);o.met.far=s.met[2];setK(s,1,226,200);L.step(s);o.met.back=s.met[2]}
      o.taut=[];const R0=T.RCH[0];
      for(let k=0;k<4;k++){let res=[];for(const f of [.95,1.02]){const s=L.mk(0);let ok=false;
          for(const a of [0,1,2,3,4,5,6,7]){const ang=a*Math.PI/4,x=T.SRC[k][0]+Math.cos(ang)*R0*f,y=T.SRC[k][1]+Math.sin(ang)*R0*f;
            if(x>=T.KREG[0]+2&&x<=T.KREG[2]-2&&y>=T.KREG[1]+2&&y<=T.KREG[3]-2){dragK(s,k,x,y,.6);ok=true;break}}
          res.push(ok?s.snaps:-1)}
        o.taut.push(res.join(''))}
      {const res=[];for(const f of [.95,1.02]){const s=L.mk(0);s.known[0]=true;const H=T.WIN[0],S=T.SRC[0],dx=S[0]-H[0],dy=S[1]-H[1],n=Math.hypot(dx,dy);
          dragK(s,0,H[0]+dx/n*R0*f,H[1]+dy/n*R0*f,.6);res.push(s.snaps)}o.taut.push(res.join(''))}
      startMiniLoop();return o})()""")
    m = r["met"]
    kit.add(G, "rules_web", all(r["snap"]) and len(r["snap"]) == 12 and all(r["keep"]) and m == {"held": 0, "dropSnaps": 0, "rest": 1, "unknown": 0, "far": 0, "back": 1} and r["taut"] == ["01"] * 5,
            f"letting go with a thread beyond reach snapped {sum(r['snap'])}/12 (all stages, every knot, one move each, loose 3 s); letting go within reach never snapped ({sum(r['keep'])}/4); "
            f"a home is met only with its knot at rest in reach and listened to: {m}; a drop at .95 x reach never snaps and at 1.02 x always does (source of each knot, and a served home): {r['taut']} (want 01 each)")

    # 2. web_listen: a need shows only after a tap; unheard counts a move toward an unheard home
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      const s=L.mk(0);o.before={known:s.known[0],bub:s.bh.includes(0)};L.tap(s,52,128);o.after={known:s.known[0],bub:s.bh.includes(0),need:s.need[0],moves:s.moves};
      L.tap(s,226,300);o.empty={bub:s.bh.filter(x=>x>=0).length};
      const a=L.mk(0);dragK(a,0,80,200,.6);o.blind={unheard:a.unheard,moves:a.moves};
      const c=L.mk(0);L.tap(c,52,128);L.tap(c,139,128);dragK(c,0,80,200,.6);o.heard={unheard:c.unheard,moves:c.moves};
      const d=L.mk(0);dragK(d,0,96,330,.5);o.away={unheard:d.unheard};
      startMiniLoop();return o})()""")
    kit.add(G, "web_listen", r["before"] == {"known": False, "bub": False} and r["after"]["known"] and r["after"]["bub"] and r["after"]["moves"] == 0 and r["empty"]["bub"] == 1
            and r["blind"]["unheard"] == 2 and r["heard"]["unheard"] == 0 and r["away"]["unheard"] == 0 and r["blind"]["moves"] == 1,
            f"before the tap the need is hidden {r['before']}; after the tap it shows and listening is free {r['after']}; a tap on bare ground does nothing {r['empty']}; "
            f"a knot moved toward an unheard home counts {r['blind']}, after listening it does not {r['heard']}, moving away does not {r['away']}")

    # 3. web_self: a dim own home shrinks every reach (and a knot let go in that reach snaps)
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      const s=L.mk(2);blindAll(s);o.r0=Math.round(s.reach);
      setK(s,3,180,300);idle(s,2);o.dim=s.dim;o.rDim=Math.round(s.reach);o.dimK=+s.dimK.toFixed(2);
      setK(s,1,264,464);dragK(s,1,264,465,.3);o.snapDim=s.snaps;       /* 180 from its source: fine at 205, red at 164 */
      const t=L.mk(2);blindAll(t);setK(t,3,180,300);idle(t,2);setK(t,3,180,500);idle(t,3);o.back={dim:t.dim,r:Math.round(t.reach)};
      const u=L.mk(2);blindAll(u);setK(u,1,264,464);dragK(u,1,264,465,.3);o.snapOk=u.snaps;
      startMiniLoop();return o})()""")
    kit.add(G, "web_self", r["r0"] == 205 and r["dim"] and r["rDim"] == 164 and r["snapDim"] == 1 and r["back"] == {"dim": False, "r": 205} and r["snapOk"] == 0,
            f"reach {r['r0']} with the warmth knot near your house; stretched past the limit the window dims and every reach shrinks to {r['rDim']} (dimK {r['dimK']}); a knot let go 180 from its source "
            f"snaps then ({r['snapDim']}) but not in the full reach ({r['snapOk']}); drawn back, reach returns {r['back']}")

    # 4. web_changes: the first change at its timer; a later change 3 s after every home is met and listened to, else at its timer; your house joins in Stage III
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      const s=L.mk(1);idle(s,9.8);o.early=s.need[0];idle(s,.4);o.c1={need:s.need[0],known:s.known[0],pend:s.pend[0]};
      listenAll(s);for(let k=0;k<4;k++){const p=T.solve(s,k);setK(s,k,p[0],p[1])}
      let t0=-1,t1=-1;for(let i=0;i<400&&t1<0;i++){L.step(s);if(t0<0&&s.calm>0)t0=s.stT;if(s.chI===2)t1=s.stT}
      o.calm={gap:+(t1-t0).toFixed(2),at:+t1.toFixed(1),need:s.need[4],known:s.known[4]};
      L.tap(s,44,360);o.re={known:s.known[4],pend:s.pend[4],bub:s.bh.includes(4)};
      const u=L.mk(1);idle(u,10.2);idle(u,23);o.slow={chI:u.chI};idle(u,1.2);o.slow2={chI:u.chI,need:u.need[4]};
      const t=L.mk(2);o.you={n:t.need[8],known:t.known[8],pend:t.pend[8],start:t.need.slice()};idle(t,6.8);o.s3a=t.chI;idle(t,.4);o.s3b=t.chI;idle(t,40);o.end=t.need.slice();o.chI=t.chI;
      startMiniLoop();return o})()""")
    kit.add(G, "web_changes", r["early"] == 0 and r["c1"] == {"need": 1, "known": False, "pend": 1} and abs(r["calm"]["gap"] - 3) <= .1 and r["calm"]["at"] < 20 and r["calm"]["need"] == 2 and r["calm"]["known"] is False
            and r["re"] == {"known": True, "pend": 0, "bub": True} and r["slow"] == {"chI": 1} and r["slow2"] == {"chI": 2, "need": 2}
            and r["you"]["n"] == 3 and r["you"]["known"] is False and r["you"]["pend"] == 1 and r["s3a"] == 0 and r["s3b"] == 1 and r["end"] == [1, 1, 1, 0, 2, 3, 3, 3, 3] and r["chI"] == 4,
            f"Stage II: first change at 10 s ({r['c1']}); with every home met and listened to the next change came {r['calm']['gap']} s later (at {r['calm']['at']} s, not 34) {r['calm']}; listening again clears it {r['re']}; "
            f"with homes unmet it waits for 34 s {r['slow']} {r['slow2']}; Stage III: your house joins {r['you']}, first change at 7 s ({r['s3a']},{r['s3b']}), four changes give {r['end']}")

    # 5. web_loose: a snapped knot lies loose 3 s (cannot be picked up), then glides back; each snap is a try
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};let n=0;const old=window.miniTry;window.miniTry=()=>{n++};
      const s=L.mk(0);dragK(s,0,336,584,.6);o.snap={snaps:s.snaps,kl:+s.kl[0].toFixed(1),tries:n};
      const m0=s.moves;L.tap(s,s.kx[0],s.ky[0]);o.locked={moves:s.moves-m0,kh:s.kh};
      idle(s,2.9);o.at3=Math.round(Math.hypot(s.kx[0]-T.SRC[0][0],s.ky[0]-T.SRC[0][1]));idle(s,1.2);o.home=Math.round(Math.hypot(s.kx[0]-T.SRC[0][0],s.ky[0]-T.SRC[0][1]));
      const m1=s.moves;pickAt(s,0);o.again=s.moves-m1;
      window.miniTry=old;startMiniLoop();return o})()""")
    kit.add(G, "web_loose", r["snap"]["snaps"] == 1 and r["snap"]["tries"] == 1 and r["snap"]["kl"] > 2.4 and r["locked"]["moves"] == 0 and r["at3"] > 40 and r["home"] == 0 and r["again"] == 1,
            f"snap {r['snap']}; a tap on the loose knot picks nothing {r['locked']}; at 2.9 s it is still {r['at3']} from home, at 4.1 s it is home ({r['home']}) and can be picked up again ({r['again']}); each snap calls miniTry")

    # 6. web_hold: Stage III, every need met incl. yours, held 5 s (a ring fills), then the web glows gold; losing a home drains the ring
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      const mkS=()=>{const s=L.mk(2);s.stT=50;L.step(s);L.step(s);L.step(s);L.step(s);L.step(s);listenAll(s);for(let k=0;k<4;k++){const p=T.solve(s,k);setK(s,k,p[0],p[1])}return s};
      const s=mkS();o.chI=s.chI;idle(s,.2);o.mets=Array.from(s.met).join('');idle(s,2);o.h2=+s.hold.toFixed(1);idle(s,1.5);o.h35=+s.hold.toFixed(1);o.out35=!!s.out;
      const a=mkS();idle(a,3);setK(a,3,180,250);idle(a,.2);o.drain=+a.hold.toFixed(2);o.dim=a.dim;
      const r1=L.run(s,2);o.gold=s.out&&s.out.k;const r2=L.run(s,4);o.win=r2==='win'||s.won;
      startMiniLoop();return o})()""")
    kit.add(G, "web_hold", r["chI"] == 4 and r["mets"] == "111111111" and 1.9 < r["h2"] < 2.5 and r["h35"] > 3 and not r["out35"] and r["drain"] < 2.9 and r["gold"] == "gold" and r["win"],
            f"all nine homes met {r['mets']}; the ring is at {r['h2']} s after 2 s of steady hold; stretching the warmth knot away drains it ({r['drain']}, dim {r['dim']}); at 5 s the gold outro starts ({r['gold']}) and the game wins ({r['win']})")

    # 7. every listed input must matter: listening (a blind player is stuck and is counted), dragging, the pad
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      const blind=L.mk(0);for(let k=0;k<4;k++){const p=T.solve(blind,k);dragK(blind,k,p[0],p[1],.5)}idle(blind,6);o.blind={st:blind.st,unheard:blind.unheard,met:Array.from(blind.met).join('')};
      const still=L.mk(0);listenAll(still);idle(still,12);o.still={st:still.st,met:Array.from(still.met).join('')};
      const full=L.mk(0);listenAll(full);for(let k=0;k<4;k++){const p=T.solve(full,k);dragK(full,k,p[0],p[1],.5)}idle(full,4);o.full={st:full.st,unheard:full.unheard,moves:full.moves};
      const p=L.mk(0);p.cur.x=52;p.cur.y=128;L.key(p,'aTap');o.padListen=p.known[0];
      p.cur.x=96;p.cur.y=284;L.key(p,'aTap');o.padHeld={kh:p.kh,pad:p.padH,moves:p.moves};L.run(p,.8,()=>{const i=L.inp();i.dy=-1;return i});o.padMoved=Math.round(p.ky[0]);
      L.key(p,'bTap');o.padDrop={kh:p.kh,snaps:p.snaps};L.step(p);o.padMet=p.met[0];
      startMiniLoop();return o})()""")
    kit.add(G, "web_inputs", r["blind"]["st"] == 0 and r["blind"]["unheard"] >= 1 and r["blind"]["met"] == "000000000" and r["still"]["st"] == 0 and r["full"]["st"] == 1 and r["full"]["unheard"] == 0
            and r["padListen"] and r["padHeld"] == {"kh": 0, "pad": True, "moves": 1} and r["padMoved"] < 200 and r["padDrop"] == {"kh": -1, "snaps": 0} and r["padMet"] == 1,
            f"no listening: stage not cleared, nothing met, unheard counted {r['blind']}; listening without dragging: {r['still']}; both: {r['full']}; pad: A listens {r['padListen']}, A picks up {r['padHeld']}, arrows move it to y {r['padMoved']}, B drops {r['padDrop']}, home met {r['padMet']}")

    # 8. draw every path once: snapped knots, dim own window, the hold ring, bubbles, hint rings, pad cursor, the three outros, the bloom
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={err:[],n:0};
      const v=(s,k)=>{try{L.g.view(s,0);if(k!=null)L.g.bloom(s,k,0);o.n++}catch(e){o.err.push(String(e&&e.stack||e).slice(0,160))}};
      {const s=L.mk(0);L.tap(s,52,128);L.tap(s,139,128);L.tap(s,226,128);L.tap(s,313,128);v(s);dragK(s,0,336,584,.6);v(s);idle(s,1);v(s);s.cur.on=1;v(s)}
      {const s=L.mk(1);listenAll(s);idle(s,10);v(s);L.tap(s,52,128);v(s);s.out={k:'spool',t:1};v(s);s.out={k:'spool',t:2.3};v(s)}
      {const s=L.mk(0);s.out={k:'book',t:.8};v(s);s.out={k:'book',t:2};v(s)}
      {const s=L.mk(2);listenAll(s);setK(s,3,180,300);idle(s,1.5);v(s);s.hold=2.5;v(s);s.out={k:'gold',t:.7};v(s);s.out={k:'gold',t:2.8};v(s);for(const k of [0,.3,.6,1]){v(s,k)}}
      {const s=L.mk(2);listenAll(s);for(let k=0;k<4;k++){const p=T.solve(s,k);setK(s,k,p[0],p[1])}s.stT=50;idle(s,6);s._fl=3;for(const k of [0,.5,.9,1])v(s,k)}
      startMiniLoop();return o})()""")
    kit.add(G, "web_paths", not r["err"] and r["n"] >= 20, f"{r['n']} views of snapped knots, dim window, hold ring, bubbles, hint rings, cursor, three outros and the bloom; errors: {r['err'][:2]}")

    # 9. web_pace: a human-like play (short stops, some mistakes) takes 40 to 85 game seconds for each stage
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};const s=L.mk(0);let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
      const t0=[0,0,0];let st=0,mis=0,dead=0;const MAXT=400;o.dead=[0,0,0];
      for(let guard=0;guard<400&&st<3&&s.t<MAXT&&!s.won;guard++){
        const cur=s.st;if(cur!==st){t0[cur]=s.t;st=cur}
        const N=cur===2?9:8;let acted=false;
        for(let h=0;h<N&&!acted;h++)if(!s.known[h]){idle(s,.5+rnd()*.5);L.tap(s,T.WIN[h][0],T.WIN[h][1]);idle(s,1.4+rnd()*1.2);acted=true}
        if(acted)continue;
        for(let k=0;k<4&&!acted;k++){if(s.kl[k]>0||s.kg[k]>0||T.spotOk(s,k))continue;const p=T.solve(s,k);
          if(rnd()<.25&&mis<3){mis++;dragK(s,k,p[0]+(rnd()<.5?-1:1)*(130+rnd()*40),p[1]+60,1.0);idle(s,1.0)}  /* a mistake: too far, the thread snaps */
          else{idle(s,.6+rnd()*.8);dragK(s,k,p[0]+(rnd()*20-10),p[1]+(rnd()*20-10),1.0+rnd()*.8);idle(s,.8+rnd()*1.2)}
          acted=true}
        if(!acted){const ct=T.CHT[cur];const allm=Array.from(s.met).slice(0,N).every(x=>x===1);if(allm&&s.chI>=1&&s.chI<ct.length){dead+=.5;if(dead>o.dead[cur])o.dead[cur]=dead}else dead=0;idle(s,.5)}else dead=0}
      o.t=[0,1,2].map(i=>t0[i]);o.end=+s.t.toFixed(1);o.st=s.st;o.won=!!s.won;o.mis=mis;o.moves=s.moves;o.snaps=s.snaps;o.unheard=s.unheard;
      startMiniLoop();return o})()""")
    d = [r["t"][1] - r["t"][0], r["t"][2] - r["t"][1], r["end"] - r["t"][2]]
    kit.add(G, "web_pace", r["won"] and all(x <= 85 for x in d) and all(x < 4 for x in r["dead"]),
            f"longest idle span after the first change with every home met and a change still to come {r['dead']} s (want < 4); human pace stage lengths (game s) I {d[0]:.0f}, II {d[1]:.0f}, III {d[2]:.0f}; {r['mis']} mistakes, moves {r['moves']}, snaps {r['snaps']}, unheard {r['unheard']}, won {r['won']}")

    # 10. the lantern table
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({snaps:0,moves:0,unheard:0},o));return [f({moves:17}),f({moves:18}),f({moves:25}),f({moves:26}),f({snaps:1,moves:5}),f({unheard:1,moves:5}),f({unheard:1,moves:30}),f({})]})()")
    kit.add(G, "web_lanterns", rt == [3, 2, 2, 1, 1, 2, 1, 3], f"rate for 17 / 18 / 25 / 26 moves, a snap, an unheard move, an unheard move with 30 moves, nothing = {rt} (want 3,2,2,1,1,2,1,3)")

    # 11. web_art_no_name: the art order and any web prompt file never name the real person
    import glob, os, re
    files = ["/home/claude/theexaminedlife/tools/kits/p53/web.art.md"] + [f for f in glob.glob("/home/claude/art/prompts/*") if re.search(r"(^|[^a-z])web([^a-z]|$)", os.path.basename(f).lower()) and os.path.isfile(f)]
    bad = [f for f in files if re.search("gilligan", open(f, errors="ignore").read(), re.I)]
    kit.add(G, "web_art_no_name", not bad, f"{len(files)} file(s) checked for the thinker's name: {bad or 'none contain it'}")
