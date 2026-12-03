# Open Together (cages): rule checks for the painted-game harness (tools/PAINT-KIT.md). Fresh states from __G.mk(stage); step/tap/key/hold only, no rendering.
HELP = """const L=__G,T=L.g.T,G=T.G;
const idle=(s,n)=>{for(let i=0;i<n;i++)L.step(s)};
const nap=s=>{for(let i=0;i<10&&s.lockT>0;i++)L.step(s)};
const doTurn=(s,b)=>{const p=G[s.st].pos[b];if(s.pv!==b)L.tap(s,p.x,p.y);L.tap(s,p.x,p.y);nap(s)};
const solve=s=>{for(let k=0;k<200&&!s.out&&!(s.st===2&&s.ph===1);k++){const b=T.best(s);if(b<0)break;doTurn(s,b)}};
"""

async def run(kit, b, pg, G):
    # 1. rules_cages: a key toggles its cage and every linked cage, in all three graphs; yours opens only after the six
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={ok:[],mine:[]};
      for(const st of [0,1,2]){const g=G[st];for(let i=0;i<g.n;i++){const s=L.mk(st);const m0=s.mask;s.lockT=0;const exp=m0^g.M[i];
        let want=0;for(let k=0;k<g.n;k++)if(k===i||g.adj[i].indexOf(k)>=0)want|=1<<k;
        T.turn(s,i);o.ok.push(g.M[i]===want&&(s.mask===exp||s.mask===g.full)&&(m0^s.mask)===want)}}
      const s=L.mk(0);o.mine.push(s.mineOpen===false);for(let k=0;k<12&&!s.out;k++){const b=T.best(s);if(b<0)break;const last=G[0].dist[s.mask]===1;if(!last)o.mine.push(s.mineOpen===false);doTurn(s,b)}
      o.mine.push(s.mineOpen===true&&s.out&&s.out.k==='book'&&s.mask===G[0].full);
      startMiniLoop();return o})()""")
    kit.add(G, "rules_cages", all(r["ok"]) and all(r["mine"]), f"every key toggled exactly its cage and its chained cages ({sum(r['ok'])}/{len(r['ok'])} over the three graphs); yours stayed shut until the six were open: {r['mine']}")
    # 2. cages_pull: one puller stops at 10%; the gate opens only when all freed pullers have joined; letting go never lowers it; one joiner each .35 s of holding
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};
      let s=L.mk(2);s.ph=1;s.crowd=0;s.mask=G[2].full;let w=L.hold(s,200,500,40);o.alone={g:+s.g.toFixed(3),won:!!s.won||w==='win',out:!!s.out};
      s=L.mk(2);s.ph=1;s.crowd=19;s.mask=G[2].full;L.hold(s,200,500,3.6);o.j10=s.j;o.g10=+s.g.toFixed(3);L.hold(s,200,500,2.4);o.j17=s.j;o.won17=!!s.out;o.g17=+s.g.toFixed(3);
      const gr=s.g;idle(s,100);o.kept=Math.abs(s.g-gr)<1e-9;L.hold(s,200,500,3);const gr2=s.g;L.hold(s,200,500,.6);o.rise=s.g>=gr2;
      let r2=null;for(let i=0;i<400&&!s.out;i++){r2=L.hold(s,200,500,.5)}o.opened=!!s.out&&s.out.k==='gate'&&s.j===19;let w3=null;w3=L.run(s,6);o.win=w3==='win'||!!s.won;
      s=L.mk(2);s.ph=1;s.crowd=18;s.mask=G[2].full;L.hold(s,200,500,60);o.c18=s.j===18&&s.g>=.99;
      s=L.mk(2);s.ph=1;s.crowd=19;s.mask=G[2].full;L.hold(s,200,500,60);o.full=!!s.out;
      s=L.mk(2);s.ph=1;s.crowd=19;s.mask=G[2].full;L.hold(s,200,500,.3);o.early={g:s.g,j:s.j};
      {const q=L.mk(2);q.ph=1;q.crowd=19;q.mask=G[2].full;let tj=-1,to=-1,gj=-1,t=0,mono=true,pg=0;for(let i=0;i<600&&to<0;i++){const inp=L.inp();inp.a=true;L.step(q,inp);t+=.05;if(q.g<pg-1e-12)mono=false;pg=q.g;if(tj<0&&q.j>=19){tj=t;gj=q.g}if(q.out)to=t}
        o.t19=to-tj;o.g19=gj;o.total=to;o.mono=mono}
      {const q=L.mk(2);q.ph=1;q.crowd=19;q.mask=G[2].full;let stall=false,pg=0;for(let i=0;i<600&&!q.out;i++){const inp=L.inp();inp.a=true;L.step(q,inp);const cap=.1+.9*q.j/19;if(q.j<19&&q.g>=cap-1e-9&&i>40)stall=true}o.stall=stall}
      startMiniLoop();return o})()""")
    ok = (r["alone"]["g"] <= .1001 and r["alone"]["g"] >= .0999 and not r["alone"]["won"] and r["j10"] == 10 and not r["won17"] and r["j17"] == 17 and r["kept"] and r["rise"] and r["opened"] and r["win"] and r["full"]
          and r["c18"] and r["early"]["g"] <= .1 and r["early"]["j"] == 0 and 4.5 <= r["t19"] <= 5.5 and r["g19"] < .5 and r["mono"] and not r["stall"] and 11 <= r["total"] <= 13)
    kit.add(G, "cages_pull", ok, f"alone: {r['alone']}; 3.6 s of holding -> {r['j10']} joined, gate {r['g10']}; 6 s -> {r['j17']} joined, open={r['won17']}; let go 5 s: gate kept={r['kept']}; opened with all 19={r['opened']}, won={r['win']}; 18 of 19 freed opens at their own full crowd={r['c18']}; 0.3 s of holding with 19 freed: {r['early']}; from the 19th join the gate was at {r['g19']:.2f} and opened {r['t19']:.2f} s later (whole hold {r['total']:.2f} s); never fell {r['mono']}; cap never stalled it {not r['stall']}")
    # 3. cages_one_thumb: each stage is solved with one touch at a time (taps, then one hold); the step code never reads two fingers
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};const src=L.g.step.toString();o.src=!/pinch|fingers/.test(src);
      let s=L.mk(0);solve(s);L.run(s,2.2);o.s1=s.st===1;solve(s);L.run(s,2.2);o.s2=s.st===2;solve(s);idle(s,5);o.ph=s.ph===1;
      let r2=null;for(let i=0;i<200&&r2!=='win';i++)r2=L.hold(s,180,500,.6);o.win=r2==='win'||!!s.won;
      const k=L.mk(2);solve(k);for(let i=0;i<40;i++)L.key(k,'aTap');o.keyOk=k.j===0;let n=0;for(let i=0;i<400&&!k.out;i++){const inp=L.inp();inp.a=true;L.step(k,inp);n++}o.aHold=!!k.out;
      startMiniLoop();return o})()""")
    kit.add(G, "cages_one_thumb", all(r.values()), f"no two-finger read in step: {r['src']}; stage I, II and III solved by single taps and one hold: {r['s1']} {r['s2']} {r['ph']} {r['win']}; A held on the rope pulls: {r['aHold']}")
    # 4. preview: a tap only previews (free); a tap on another cage moves the preview; bare ground clears; the same cage again turns
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};const s=L.mk(0),g=G[0],m0=s.mask,p=g.pos[0],q=g.pos[1];
      L.tap(s,p.x,p.y);o.a={pv:s.pv,turns:s.turns,same:s.mask===m0};L.tap(s,q.x,q.y);o.b={pv:s.pv,turns:s.turns,same:s.mask===m0};L.tap(s,180,150);o.c={pv:s.pv,turns:s.turns};
      L.tap(s,p.x,p.y);L.tap(s,p.x,p.y);o.d={pv:s.pv,turns:s.turns,mask:s.mask===(m0^g.M[0])||s.mask===g.full};startMiniLoop();return o})()""")
    kit.add(G, "cages_preview", r["a"] == {"pv": 0, "turns": 0, "same": True} and r["b"] == {"pv": 1, "turns": 0, "same": True} and r["c"] == {"pv": -1, "turns": 0} and r["d"]["turns"] == 1 and r["d"]["mask"], f"preview {r}")
    # 5. mash guard: a turn is ignored for .36 s; a different cage's tap only moves the preview
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};const s=L.mk(1),g=G[1],p=g.pos[0],q=g.pos[2];
      L.tap(s,p.x,p.y);L.tap(s,p.x,p.y);o.t1=s.turns;L.tap(s,p.x,p.y);o.t2=s.turns;L.tap(s,q.x,q.y);o.pv=s.pv;o.t3=s.turns;L.tap(s,q.x,q.y);o.t4=s.turns;idle(s,8);L.tap(s,q.x,q.y);o.t5=s.turns;
      startMiniLoop();return o})()""")
    kit.add(G, "cages_mash_guard", r["t1"] == 1 and r["t2"] == 1 and r["pv"] == 2 and r["t3"] == 1 and r["t4"] == 1 and r["t5"] == 2, f"turns during the .36 s animation stayed 1; a tap elsewhere moved the preview ({r['pv']}); after .36 s the turn counted: {r}")
    # 6. the fewest turns is found by search: the table equals the brute force minimum; starts need at least the stated turns
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={bf:true,starts:[]};
      for(const st of [0,1,2]){const g=G[st];for(let m=0;m<=g.full;m++){let b=99;for(let sub=0;sub<=g.full;sub++){let x=m;let c=0;for(let i=0;i<g.n;i++)if(sub>>i&1){x^=g.M[i];c++}if(x===g.full&&c<b)b=c}if(g.dist[m]!==(b===99?-1:b))o.bf=false}}
      for(let n=0;n<12;n++)for(const st of [0,1,2]){const s=L.mk(st);o.starts.push([st,s.fewest0,s.mask!==G[st].full,Math.min([3,5,3][st],Math.max(...G[st].dist))])}
      startMiniLoop();return o})()""")
    okst = all(f == tg and ok2 for a, f, ok2, tg in r["starts"])
    kit.add(G, "cages_search", r["bf"] and okst, f"breadth-first table equals brute force for all states of the three graphs: {r['bf']}; every random start needs exactly 3 / 5 / 3 turns (or the graph's largest distance): {okst}")
    # 7. Stage II graph: nine cages, each linked to 2 to 4 others, symmetric, planar (no two chains cross)
    r = await pg.evaluate("(()=>{" + HELP + """const g=G[1],o={n:g.n};o.deg=g.adj.map(a=>a.length);o.sym=g.adj.every((a,i)=>a.every(k=>g.adj[k].indexOf(i)>=0));
      const ccw=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);o.cross=0;
      for(let i=0;i<g.edges.length;i++)for(let j=i+1;j<g.edges.length;j++){const [a,b]=g.edges[i],[c,d]=g.edges[j];if(a===c||a===d||b===c||b===d)continue;const A=g.pos[a],B=g.pos[b],C=g.pos[c],D=g.pos[d];
        if(ccw(A,B,C)*ccw(A,B,D)<0&&ccw(C,D,A)*ccw(C,D,B)<0)o.cross++}return o})()""")
    kit.add(G, "cages_graph", r["n"] == 9 and all(2 <= d <= 4 for d in r["deg"]) and r["sym"] and r["cross"] == 0, f"nine cages, degrees {r['deg']}, symmetric {r['sym']}, crossing chains {r['cross']}")
    # 8. hint: a faint key on a best cage after 25 s with no progress (Stage II only); a progress turn resets the wait
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};let s=L.mk(1);L.run(s,24);o.before=s.hint;L.run(s,1.5);o.after=s.hint;const g=G[1];o.best=o.after>=0&&g.dist[s.mask^g.M[o.after]]===g.dist[s.mask]-1;
      doTurn(s,T.best(s));o.reset=s.hint===-1&&s.idle<1;const s1=L.mk(0);L.run(s1,40);o.s1=s1.hint;startMiniLoop();return o})()""")
    kit.add(G, "cages_hint", r["before"] == -1 and r["after"] >= 0 and r["best"] and r["reset"] and r["s1"] == -1, f"hint {r}")
    # 9. cursor: arrows move a cursor that is always previewed; A turns it; pad stick edges move it once
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};const s=L.mk(0);L.key(s,'rTap');o.a=s.pv;const p0=s.pv;L.key(s,'lTap');o.b=s.pv;L.key(s,'dTap');L.key(s,'uTap');o.moves=s.pv>=0;const t0=s.turns;L.key(s,'aTap');o.turn=s.turns===t0+1;
      const q=L.mk(0);const i1=L.inp();i1.dx=1;L.step(q,i1);const f=q.pv;const i2=L.inp();i2.dx=1;L.step(q,i2);o.once=q.pv===f;startMiniLoop();return o})()""")
    kit.add(G, "cages_cursor", r["a"] >= 0 and r["moves"] and r["turn"] and r["once"], f"cursor {r}")
    # 10. the stages end with an outro that goes to the next stage; lanterns count turns beyond the fewest over the three puzzles
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};let s=L.mk(0);solve(s);o.out0=s.out&&s.out.k;L.run(s,2.2);o.st1=s.st;o.ex1=s.ex;solve(s);o.out1=s.out&&s.out.k;L.run(s,2.2);o.st2=s.st;o.crowd=s.crowd;
      const w=L.mk(0),gg=G[0];let pm=-1;for(let m=0;m<=gg.full&&pm<0;m++){if(gg.dist[m]>=1&&gg.dist[m]<=2){for(let i=0;i<gg.n;i++)if(gg.dist[m^gg.M[i]]>=gg.dist[m]){pm=m;break}}}
      w.mask=pm;w.fewest0=gg.dist[pm];w.bestD=w.fewest0;o.wrong=pm;for(let i=0;i<gg.n;i++)if(gg.dist[w.mask^gg.M[i]]>=gg.dist[w.mask]){doTurn(w,i);break}solve(w);o.ex=w.ex;
      startMiniLoop();return o})()""")
    kit.add(G, "cages_outros", r["out0"] == "book" and r["st1"] == 1 and r["ex1"] == 0 and r["out1"] == "keys" and r["st2"] == 2 and r["crowd"] == 15 and r["ex"] >= 2, f"outros and ex {r}")
    # 11. miniTry after every 6 turns beyond the fewest in one puzzle
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const old=window.miniTry;let n=0;window.miniTry=()=>{n++};const s=L.mk(1);const g=G[1];
      for(let i=0;i<20;i++){s.lockT=0;T.turn(s,0)}
      const o={n,ex:s.turns-s.fewest0,done:s.mask===g.full};window.miniTry=old;startMiniLoop();return o})()""")
    kit.add(G, "cages_try", r["n"] == (r["ex"] // 6) and r["ex"] >= 6 and not r["done"], f"{r['n']} tries counted for {r['ex']} turns beyond the fewest (want ex // 6)")
    # 12. the lantern table: g.rate on states with ex set
    rt = await pg.evaluate("(()=>{const g=__G.g;return [0,1,4,5,9].map(ex=>g.rate({ex}))})()")
    kit.add(G, "cages_lanterns", rt == [3, 2, 2, 1, 1], f"rate for ex 0 / 1 / 4 / 5 / 9 = {rt} (want 3,2,2,1,1)")
    # 13. draw every path once: the paths auto does not take (preview, a wrong turn, a cursor, the hint, a part-held rope, the gate outro, the bloom) are driven, then the view is called
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={err:[],n:0};const V=(s,tag,t)=>{try{L.g.view(s,t||0);o.n++}catch(e){o.err.push(tag+': '+e.message)}};
      try{let s=L.mk(0);const p=G[0].pos[0];L.tap(s,p.x,p.y);V(s,'preview');L.tap(s,p.x,p.y);V(s,'turn');idle(s,3);V(s,'turn2',500);L.key(s,'rTap');V(s,'cursor');
        for(let i=0;i<G[0].n;i++){const g0=G[0];if(g0.dist[s.mask^g0.M[i]]>=g0.dist[s.mask]){nap(s);doTurn(s,i);V(s,'wrong');break}}
        solve(s);V(s,'out1');idle(s,12);V(s,'out1b');L.run(s,2);V(s,'stage2');
        L.run(s,26);V(s,'hint',900);L.tap(s,G[1].pos[4].x,G[1].pos[4].y);V(s,'s2prev');solve(s);V(s,'keys');idle(s,12);V(s,'keys2');L.run(s,2);V(s,'stage3');
        const q=G[2].pos[4];L.tap(s,q.x,q.y);V(s,'lockprev');solve(s);V(s,'rope');L.hold(s,200,500,2);V(s,'pull1');L.hold(s,200,500,4);V(s,'pull2',300);
        for(let i=0;i<400&&!s.out;i++)L.hold(s,200,500,.5);V(s,'gate0');for(let i=0;i<5;i++){L.run(s,.7);V(s,'gate'+i,i*100)}
        s._fl=3;try{L.g.bloom(s,.3,0);L.g.bloom(s,1,0);o.n++}catch(e){o.err.push('bloom: '+e.message)}
        const z=L.mk(2);z.ph=1;z.crowd=0;L.hold(z,200,500,3);V(z,'alone')}catch(e){o.err.push('drive: '+e.message)}
      startMiniLoop();return o})()""")
    kit.add(G, "cages_views", not r["err"] and r["n"] >= 20, f"{r['n']} view calls on the off-auto paths, errors {r['err']}")
    # 14. Stage III: a freed person walks to the rope slot at once and waits; if the cage shuts again they walk back
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};const s=L.mk(2);s.mask=G[2].full&~1;s.mask=0;s.mask|=1;for(let k=0;k<4;k++)s.cf[k]=s.mask>>k&1;L.run(s,2);L.g.view(s,0);
      const c=s.V.o.crowd[15].c,sl=[76,600];o.at={x:c.x,y:c.y};o.near=Math.abs(c.x-sl[0])<4&&Math.abs(c.y-sl[1])<4;o.ph=s.ph;s.mask=0;L.run(s,2);L.g.view(s,0);const d=s.V.o.crowd[15].c;o.back=Math.hypot(d.x-G[2].pos[0].x,d.y-(G[2].pos[0].y+14))<30;o.wk=s.wk[0];
      startMiniLoop();return o})()""")
    kit.add(G, "cages_freed_walk", r["near"] and r["ph"] == 0 and r["back"], f"{r}")
    # 15. Beauvoir is drawn, visible and on screen in every stage
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o=[];for(const st of [0,1,2]){const s=L.mk(st);L.g.view(s,0);const b=s.V.bv.c;o.push(!!b.parent&&!b.destroyed&&b.visible&&b.alpha>0&&b.x>=16&&b.x<=344&&b.y-98>=44&&b.y<=746)}startMiniLoop();return o})()""")
    kit.add(G, "cages_thinker", all(r) and len(r) == 3, f"Beauvoir visible and on screen in stages I, II, III: {r}")
    # 16. arrows do nothing during the pull
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const s=L.mk(2);s.ph=1;s.crowd=19;s.mask=G[2].full;s.pv=-1;L.key(s,'rTap');L.key(s,'dTap');const a=s.pv;startMiniLoop();return a})()""")
    kit.add(G, "cages_pull_cursor", r == -1, f"cursor during the pull: {r} (want -1)")
    # 17. views: let go mid-pull, and a full pass with Reduce Motion on in all three stages
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={err:[],n:0};const V=(s,tag,t)=>{try{L.g.view(s,t||0);o.n++}catch(e){o.err.push(tag+': '+e.message)}};
      try{let s=L.mk(2);s.ph=1;s.crowd=19;s.mask=G[2].full;L.hold(s,200,500,4);V(s,'holding',100);idle(s,10);V(s,'letgo',200);L.hold(s,200,500,1);V(s,'again',300);
        for(const st of [0,1,2]){const q=L.mk(st);q.rm=true;V(q,'rm'+st);const b=T.best(q);doTurn(q,b);V(q,'rm-turn'+st,300);solve(q);for(let i=0;i<6;i++){L.run(q,.4);V(q,'rm-out'+st+i,i*100)}}
        const z=L.mk(2);z.rm=true;z.ph=1;z.crowd=19;z.mask=G[2].full;V(z,'rm-rope');for(let i=0;i<300&&!z.out;i++)L.hold(z,200,500,.5);V(z,'rm-gate');for(let i=0;i<6;i++){L.run(z,.7);V(z,'rm-g'+i,i*100)}z._fl=3;try{L.g.bloom(z,.5,0);L.g.bloom(z,1,0);o.n++}catch(e){o.err.push('rm-bloom: '+e.message)}}catch(e){o.err.push('drive: '+e.message)}
      startMiniLoop();return o})()""")
    kit.add(G, "cages_views_rm", not r["err"] and r["n"] >= 20, f"{r['n']} view calls (let-go mid-pull, Reduce Motion in all stages), errors {r['err']}")
    # 18. pace report: a paced first play (3 s to think, a preview, then a .8 s second tap; one wrong turn per puzzle), in game seconds; report only
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """const o={};let s=L.mk(0),T0=0;const tick=n=>{for(let i=0;i<n;i++){L.step(s);T0+=.05}};const tap=(x,y)=>{L.tap(s,x,y);T0+=.05};
      const mv=b=>{const p=G[s.st].pos[b];tick(60);if(s.pv!==b)tap(p.x,p.y);tick(16);tap(p.x,p.y);tick(8)};
      for(const st of [0,1,2]){const st0=s.st,t0=T0;let wr=true;for(let k=0;k<300&&s.st===st0&&!(s.st===2&&s.ph===1);k++){if(s.out){tick(1);continue}if(wr){wr=false;const w=T.best(s,true);if(w>=0){mv(w);continue}}const b=T.best(s);if(b<0)break;mv(b)}
        if(st<2){for(let k=0;k<200&&s.st===st0;k++)tick(1)}else{let r=null;for(let k=0;k<1200&&r!=='win'&&!s.won;k++){const inp=L.inp();inp.a=true;r=L.step(s,inp);T0+=.05}}
        o['s'+(st+1)]=+(T0-t0).toFixed(1)}
      startMiniLoop();return o})()""")
    kit.add(G, "cages_pace", None, f"paced first play (3 s to think, preview, .8 s, one wrong turn per puzzle): Stage I {r['s1']} s, Stage II {r['s2']} s, Stage III {r['s3']} s (report only)")
    # 19. review shots (info only): mid-pull with the gate partly open, and the open gate before the bloom
    prep = "(()=>{stopMiniLoop();" + HELP + """const o={};window.__S=null;const show=(s)=>{MS.s=s;miniPlay(false);miniPips();for(let i=0;i<30;i++){L.g.view(s,performance.now());PAINT.frame(.05)}PAINT.render();const c=document.querySelector('#mCard');if(c)c.style.display='none'};window.__show=show;
      const s=L.mk(2);s.ph=1;s.crowd=19;s.mask=G[2].full;s.ph1T=3;for(let k=0;k<4;k++)s.wk[k]=1;L.hold(s,200,500,8.5);window.__S=s;o.g=s.g;o.j=s.j;show(s);return o})()"""
    r = await pg.evaluate(prep)
    await pg.wait_for_timeout(300)
    await pg.screenshot(path="/home/claude/shots/cages/cages_pull.png")
    r2 = await pg.evaluate("""(()=>{const L=__G,s=window.__S;for(let i=0;i<400&&!s.out;i++)L.hold(s,200,500,.5);L.run(s,3.3);window.__show(s);return {out:!!s.out,won:!!s.won}})()""")
    await pg.wait_for_timeout(300)
    await pg.screenshot(path="/home/claude/shots/cages/cages_gate.png")
    await pg.evaluate("(()=>{const c=document.querySelector('#mCard');if(c)c.style.display='';startMiniLoop()})()")
    kit.add(G, "cages_shots", None, f"mid-pull shot: gate at {r['g']:.2f}, {r['j']} joined; open-gate shot saved {r2}")
