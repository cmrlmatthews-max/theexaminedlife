# Time Thieves (thieves): rule checks of the painted-game harness (tools/PAINT-KIT.md). Fresh states from __G.mk(stage), driven by step only.
# Every loop has a fixed upper count. Names: rules_thieves, thieves_no_threshold, thieves_review and one check per other rule part.

HELP = """
const L=__G,G=L.g,T=G.T;
const run=(s,sec,fn)=>{const n=Math.round(sec/.05);for(let i=0;i<n&&!s.won;i++){const x=L.inp();if(fn)fn(s,x,i);L.step(s,x,.05)}};
const quiet=s=>{s.sched=[];s.sp=0;s.act=[]};          /* no arrivals from the bag */
const tapAt=(s,x,y)=>{const i=L.inp();i.taps=[{x,y}];i.tap={x,y};L.step(s,i,.05)};
const view=(s,n)=>{for(let i=0;i<(n||2);i++)G.view(s,i*50)};
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: a thief that reaches the heap takes its plain grains; a visitor turns plain grains gold; the carrier gives 8
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);quiet(s);T.add(s,'t',{n:6,ent:0});run(s,7);o.t={plain:s.plain,gold:s.gold,stolen:s.stolen,log:s.log.length&&s.log[0].g};
      s=L.mk(0);quiet(s);T.add(s,'v',{n:6,ent:2});run(s,7);o.v={plain:s.plain,gold:s.gold,log:s.log.length&&s.log[0].g};
      s=L.mk(1);quiet(s);T.add(s,'c',{ent:0});run(s,7);o.c={plain:s.plain,gold:s.gold};
      s=L.mk(1);quiet(s);T.add(s,'f',{n:7,ent:1,tsub:2});run(s,7);o.f={plain:s.plain,gold:s.gold,sub:s.log[0]&&s.log[0].sub};
      s=L.mk(1);quiet(s);T.add(s,'b',{ent:0});run(s,6);o.b={plain:s.plain,gold:s.gold,act:s.act.length};
      s=L.mk(0);quiet(s);s.plain=3;T.add(s,'t',{n:6,ent:0});run(s,7);o.low={plain:s.plain};
      s=L.mk(0);const ns=[];for(let i=0;i<30;i++){const a=T.add(s,'t',{});ns.push(a.n)}o.range=[Math.min(...ns),Math.max(...ns)];
      const cnt={};for(const st of [0,1]){const q=L.mk(st);for(const e of q.sched)cnt[st+e.k]=(cnt[st+e.k]||0)+1}o.cnt=cnt;
      startMiniLoop();return o})()""")
    ok = (r["t"] == {"plain": 94, "gold": 0, "stolen": 6, "log": 0} and r["v"] == {"plain": 94, "gold": 6, "log": 1} and r["c"] == {"plain": 92, "gold": 8}
          and r["f"]["plain"] == 93 and r["f"]["gold"] == 0 and r["f"]["sub"] == 2 and r["b"] == {"plain": 100, "gold": 0, "act": 0} and r["low"]["plain"] == 0
          and r["range"] == [5, 7] and r["cnt"] == {"0v": 8, "0t": 14, "1v": 5, "1c": 1, "1t": 7, "1f": 5, "1b": 5})
    kit.add(G, "rules_thieves", ok, f"thief took 6 plain {r['t']}; visitor gilded 6 {r['v']}; carrier +8 {r['c']}; flatterer stole 7 {r['f']}; busy person changed nothing {r['b']}; empty heap {r['low']}; grains 5-7 {r['range']}; bags {r['cnt']}")

    # 2. tapping: shoo a thief (no theft), a visitor shooed by mistake (shooed++, no gold), a flatterer is a thief, busy people and empty space do nothing
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);quiet(s);let a=T.add(s,'t',{n:6,ent:0});run(s,2);tapAt(s,a.x,a.y-26);o.shooT={st:a.st,shoos:s.shoos,shooed:s.shooed};run(s,7);o.shooT.plain=s.plain;view(s);
      s=L.mk(0);quiet(s);a=T.add(s,'v',{n:6,ent:0});run(s,2);tapAt(s,a.x,a.y-26);run(s,7);o.shooV={shooed:s.shooed,gold:s.gold,plain:s.plain};view(s);
      s=L.mk(1);quiet(s);a=T.add(s,'f',{n:6,ent:0});run(s,2);tapAt(s,a.x,a.y-26);run(s,7);o.shooF={shoos:s.shoos,shooed:s.shooed,plain:s.plain};view(s);
      s=L.mk(1);quiet(s);a=T.add(s,'b',{ent:0});run(s,2);tapAt(s,a.x,a.y-26);o.busy={st:a.st,shooed:s.shooed,shoos:s.shoos};view(s);
      s=L.mk(0);quiet(s);const snap=JSON.stringify([s.shooed,s.shoos,s.regrets,s.plain,s.gold]);for(let i=0;i<20;i++)tapAt(s,30+i*14,150+i*20);o.empty=JSON.stringify([s.shooed,s.shoos,s.regrets,s.plain,s.gold])===snap;view(s);
      startMiniLoop();return o})()""")
    kit.add(G, "thieves_shoo", r["shooT"] == {"st": "flee", "shoos": 1, "shooed": 0, "plain": 100} and r["shooV"] == {"shooed": 1, "gold": 0, "plain": 100}
            and r["shooF"] == {"shoos": 1, "shooed": 0, "plain": 100} and r["busy"] == {"st": "walk", "shooed": 0, "shoos": 0} and r["empty"],
            f"shooed thief {r['shooT']}; shooed visitor {r['shooV']}; shooed flatterer {r['shooF']}; busy tap {r['busy']}; 20 empty taps changed nothing {r['empty']}")

    # 3. no threshold: Stage II with no input at all still ends at dusk and opens the evening
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(1);s.autoIdle=true;let n=0;for(let i=0;i<2400&&s.st===1;i++){const x=L.inp();G.auto(s,x);L.step(s,x,.05);n++}
      o.st=s.st;o.t=+(n*.05).toFixed(1);o.gold=s.gold;o.dusk=s.goldDusk;o.G=s.G;view(s);startMiniLoop();return o})()""")
    kit.add(G, "thieves_no_threshold", r["st"] == 2 and 50 <= r["t"] <= 56, f"Stage II with no input ended at dusk after {r['t']} s with gold {r['gold']} and opened Stage III ({r['st']}), {r['G']} gold moments")

    # 4. the review: ends only when every gold moment is kept and the seal is held 1.2 s; grey tap floats back; a missed gold comes round again
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(2);s.log=[{g:1,sub:0,i:0},{g:0,sub:1,i:1},{g:1,sub:2,i:2},{g:0,sub:3,i:3},{g:1,sub:3,i:4},{g:1,sub:1,i:5}];T.setStage(s,2);o.G=s.G;o.q=s.q3.length;
      /* wait for the first rising moment, then let it pass untouched: it must come back */
      run(s,3);const first=s.mom[0];o.firstGold=first&&first.g;run(s,6);o.missed=s.missed;o.requeued=s.q3.length-o.q;
      /* keep every gold one, tap one grey on the way */
      let greyDone=false,guard=0;
      while(s.ph==='review'&&guard++<3000){const x=L.inp();for(const m of s.mom){if(m.st==='rise'&&m.t>.5){if(m.g){tapAt(s,m.x,m.y);break}else if(!greyDone){tapAt(s,m.x,m.y);greyDone=true;break}}}L.step(s,x,.05)}
      o.afterKeep={ph:s.ph,kept:s.kept,mend:s.mendN,regrets:s.regrets,won:!!s.won};view(s);
      run(s,3);o.noHold={ph:s.ph,won:!!s.won};
      /* a hold of 1.0 s then release does not seal */
      let i1=0;run(s,1.0,(s,x)=>{x.down={x:324,y:573}});run(s,.2);o.shortHold={ph:s.ph,t:+s.sealT.toFixed(2)};view(s);
      /* a hold in the wrong place does nothing */
      run(s,2,(s,x)=>{x.down={x:60,y:300}});o.wrong={ph:s.ph};
      let r2=null;for(let i=0;i<40&&r2!=='win';i++){const x=L.inp();x.down={x:324,y:573};r2=L.step(s,x,.05);if(i===10)view(s)}
      o.held={ph:s.ph,r:r2,out:s.out&&s.out.k};run(s,4);o.won=!!s.won;
      startMiniLoop();return o})()""")
    kit.add(G, "thieves_review", r["firstGold"] and r["missed"] >= 1 and r["requeued"] >= 1 and r["afterKeep"]["ph"] == "seal" and r["afterKeep"]["kept"] == r["G"] and r["afterKeep"]["mend"] == r["G"]
            and r["afterKeep"]["regrets"] == 1 and not r["afterKeep"]["won"] and r["noHold"] == {"ph": "seal", "won": False} and r["shortHold"]["ph"] == "seal"
            and r["wrong"]["ph"] == "seal" and r["held"]["ph"] == "sealed" and r["won"], f"{r}")

    # 5. the pad: the cursor never starts on a target; A acts on the thing under the cursor, nothing if empty; A held on the seal
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);quiet(s);o.start=[s.cur.x,s.cur.y,s.cur.on];
      const a=T.add(s,'t',{n:6,ent:0});run(s,2.5);L.key(s,'aTap');o.empty={st:a.st,shoos:s.shoos};
      s.cur.x=a.x;s.cur.y=a.y-26;L.key(s,'aTap');o.hit={st:a.st,shoos:s.shoos};
      const s2=L.mk(0);quiet(s2);run(s2,.5,(s,x)=>{x.dx=1});o.moved=s2.cur.x>CURX0(s2);function CURX0(q){return 180}
      const e=L.mk(2);e.ph='seal';e.cur.x=324;e.cur.y=573;let r2=null;for(let i=0;i<40&&r2!=='win';i++){const x=L.inp();x.a=true;r2=L.step(e,x,.05)}o.seal={ph:e.ph};view(e);
      const f=L.mk(2);f.ph='seal';f.cur.x=100;f.cur.y=300;run(f,3,(s,x)=>{x.a=true});o.sealOff={ph:f.ph};
      const g=L.mk(0);quiet(g);g.cur.on=true;view(g);o.cursorDrawn=true;
      startMiniLoop();return o})()""")
    kit.add(G, "thieves_pad", r["start"] == [180, 640, False] and r["empty"] == {"st": "walk", "shoos": 0} and r["hit"] == {"st": "flee", "shoos": 1} and r["moved"]
            and r["seal"]["ph"] == "sealed" and r["sealOff"]["ph"] == "seal", f"{r}")

    # 6. every input matters: the same seed with and without shooing gives clearly less gold; a day with no input gets 1 lantern
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const day=(seed,idle)=>{const s=L.mk(0);s.seed=seed;s.sched=null;L.g.T.setStage(s,0);if(idle)s.autoIdle=true;let n=0;for(let i=0;i<4000&&s.st<2;i++){const x=L.inp();G.auto(s,x);L.step(s,x,.05)}return {gold:s.gold,plain:s.plain,rate:G.rate(s)}};
      o.a=[];o.b=[];for(const sd of [7919,123,4567]){o.a.push(day(sd,false));o.b.push(day(sd,true))}
      startMiniLoop();return o})()""")
    kit.add(G, "thieves_input_matters", all(a["gold"] >= b_["gold"] + 25 for a, b_ in zip(r["a"], r["b"])) and all(b_["rate"] == 1 for b_ in r["b"]) and all(a["rate"] == 3 for a in r["a"]),
            f"gold with shooing {[x['gold'] for x in r['a']]} (rate {[x['rate'] for x in r['a']]}) and without {[x['gold'] for x in r['b']]} (rate {[x['rate'] for x in r['b']]})")

    # 7. tries: a repeated wrong move calls miniTry (every 2nd shooed guest, every 3rd theft, every 2nd tapped grey)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={n:0},old=window.miniTry;window.miniTry=()=>{o.n++};
      try{let s=L.mk(0);quiet(s);for(let i=0;i<4;i++){const a=T.add(s,'v',{ent:0,t:2});s.cur.x=0;tapAt(s,a.x,a.y-26);run(s,.1)}o.guests=o.n;
      o.n=0;s=L.mk(0);quiet(s);for(let i=0;i<3;i++)T.add(s,'t',{ent:0,t:3.9+i*.01,dur:4});run(s,2);o.thefts=o.n;
      o.n=0;s=L.mk(2);for(let i=0;i<4;i++){s.mom=[];const m={e:{g:0,sub:0,i:0},g:0,sub:0,lab:'',t:1,st:'rise',ft:0,side:1,x:200,y:480,x0:0,y0:0};s.mom.push(m);tapAt(s,200,480)}o.greys=o.n}finally{window.miniTry=old}
      startMiniLoop();return o})()""")
    kit.add(G, "thieves_tries", r["guests"] == 2 and r["thefts"] == 1 and r["greys"] == 2, f"miniTry calls: 4 guests shooed {r['guests']} (want 2), 3 thefts {r['thefts']} (want 1), 4 greys tapped {r['greys']} (want 2)")

    # 8. pace: a human-like play (reaction 0.9 s, one miss in 6, one wrong tap on a guest in each day stage, 1.2 s to find each gold moment, a hesitant seal)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};const s=L.mk(0);s.seed=4242;let last=0,n=0;const marks=[];let seen={};let cnt=0,wrong=[0,0];let resumeSeal=0;
      for(let i=0;i<4400&&!s.won;i++){const x=L.inp();const was=s.st;
        if(s.st<2){for(const a of s.act){if(a.st!=='walk'||seen[a.id])continue;const k=a.t;
            if((a.k==='t'||a.k==='f')&&k>.9){seen[a.id]=1;cnt++;if(cnt%6!==0){PAINT.autoTap(x,a.x,a.y-26)}break}
            if(a.k==='v'&&!wrong[s.st]&&a.t>1.5&&s.stT>25){seen[a.id]=1;wrong[s.st]=1;PAINT.autoTap(x,a.x,a.y-26);break}}}
        else if(s.ph==='review'){for(const m of s.mom)if(m.st==='rise'&&m.t>1.2){if(m.g||(m.t>1.4&&!seen.gt&&(seen.gt=1))){PAINT.autoTap(x,m.x,m.y);break}}}
        else if(s.ph==='seal'){resumeSeal++;if(resumeSeal>20)x.down={x:324,y:573}}
        L.step(s,x,.05);if(s.st!==was){marks.push(+s.t.toFixed(1))}}
      o.marks=marks;o.total=+s.t.toFixed(1);o.won=!!s.won;o.gold=s.gold;o.rate=G.rate(s);o.shooed=s.shooed;
      startMiniLoop();return o})()""")
    m = r["marks"]
    st = [m[0], m[1] - m[0], r["total"] - m[1]] if len(m) >= 2 else [0, 0, 0]
    kit.add(G, "thieves_pace", r["won"] and 45 <= st[0] <= 75 and 45 <= st[1] <= 75 and 45 <= st[2] <= 75, f"human-paced stage seconds I/II/III = {[round(x,1) for x in st]} (the brief fixes Stage I at 46 s and II at 50 s, plus a 2.4 s outro each), gold {r['gold']}, shooed {r['shooed']}, rate {r['rate']}")

    # 9. draw every path once: a view after a shooed guest, a flatterer, a busy person, a missed gold, a floated grey, a held seal, art-free outros, the bloom
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={err:null,n:0};
      try{let s=L.mk(1);quiet(s);for(const k of ['v','f','b','c','t']){const a=T.add(s,k,{ent:(o.n++)%3});run(s,1.5);view(s,3);tapAt(s,a.x,a.y-26);view(s,3);run(s,.3);view(s,2)}
        run(s,8);view(s,3);
        s=L.mk(0);quiet(s);s.sched=[];s.sp=0;T.add(s,'t',{ent:0,n:5});run(s,6);view(s,3);s.out={k:'noon',t:.8};view(s,2);s.out={k:'noon',t:1.5};view(s,2);
        s=L.mk(1);quiet(s);s.out={k:'dusk',t:.5};view(s,2);s.out={k:'dusk',t:1.8};view(s,2);
        s=L.mk(2);run(s,3);view(s,2);run(s,3.5);view(s,2);run(s,5);view(s,2);s.cur.on=true;view(s,2);
        for(let i=0;i<400&&s.ph==='review';i++){const x=L.inp();G.auto(s,x);L.step(s,x,.05);if(i%30===0)view(s,1)}
        view(s,2);for(let i=0;i<10;i++){const x=L.inp();x.down={x:324,y:573};L.step(s,x,.05)}view(s,2);
        for(let i=0;i<120&&!s.won;i++){const x=L.inp();G.auto(s,x);L.step(s,x,.05);if(i%20===0)view(s,1)}
        s._fl=3;for(const k of [0,.3,.7,.9,1]){G.bloom(s,k,1000)}
        o.plate=s.V.plate.alpha}catch(e){o.err=String(e)+' '+(e.stack||'').slice(0,200)}
      startMiniLoop();return o})()""")
    kit.add(G, "thieves_draw_paths", r["err"] is None and r["plate"] == 1, f"{r}")

    # 10. the lantern table: 3 = gold >= 70, no guest shooed, no grey tapped; 2 = gold >= 55 and shooed <= 1; else 1
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({gold:80,goldDusk:80,shooed:0,regrets:0},o));return [f({}),f({gold:70,goldDusk:70}),f({goldDusk:69}),f({regrets:1}),f({shooed:1}),f({shooed:2}),f({goldDusk:55,gold:55,shooed:1}),f({goldDusk:54,gold:54}),f({goldDusk:30,gold:30,shooed:0}),f({goldDusk:80,gold:50})]})()")
    kit.add(G, "thieves_lanterns", rt == [3, 3, 2, 2, 2, 1, 2, 1, 1, 3], f"rate for 80 clean / 70 clean / 69 / 1 regret / 1 shooed / 2 shooed / 55 + 1 shooed / 54 / 30 / dusk 80 = {rt} (want 3,3,2,2,2,1,2,1,1,3)")

    # 11. clear of the A button: Seneca's cell box and the seal circle end above y 636
    gm = await pg.evaluate("(()=>{const g=__G.g.T.geo;return {senBottom:g.SEN[1],cellH:g.cell[1],sealBottom:g.SEAL[1]+g.SEAL_R,senX:g.SEN[0]+g.cell[0]/2}})()")
    kit.add(G, "thieves_clear_buttons", gm["senBottom"] < 636 and gm["sealBottom"] < 636, f"Seneca cell ends at y {gm['senBottom']} and the seal circle at y {gm['sealBottom']} (want both under 636)")

    # 12. a mash through the whole day (Stages I and II, seeded random taps, a few keys) never earns more than 1 lantern and shoos at least 2 guests
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};let q=99991;const rn=()=>{q=(q*16807)%2147483647;return q/2147483647};
      for(const seed of [7919,123]){const s=L.mk(0);s.seed=seed;T.setStage(s,0);let n=0;for(;n<2600&&s.st<2;n++){const x=L.inp();if(rn()<.5){const px=rn()*360,py=44+rn()*616;x.taps=[{x:px,y:py}];x.tap={x:px,y:py}}if(rn()<.05)x.aTap=true;if(rn()<.3){x.dx=rn()<.5?-1:1;x.dy=rn()<.5?-1:1}L.step(s,x,.05)}
        (o.runs=o.runs||[]).push({st:s.st,t:+(n*.05).toFixed(1),dusk:s.goldDusk,shooed:s.shooed,rate:G.rate(s)})}
      startMiniLoop();return o})()""")
    kit.add(G, "thieves_mash_day", all(x["st"] == 2 and x["rate"] == 1 and x["shooed"] >= 2 for x in r["runs"]), f"seeded mash through Stages I and II: {r['runs']}")

    # 13. fit shots (only with --mini-shots): a thief and a guest on screen in each day stage, a moment in the evening, the seal held
    sd = getattr(kit.args, "mini_shots", None)
    if sd:
        import os
        os.makedirs(sd, exist_ok=True)
        PRE = "(()=>{" + HELP + "stopMiniLoop();const g=MS.g;"
        POST = "PAINT.render()})()"
        SET = "MS.s=s;miniPlay(false);miniPips();const fr=(n)=>{for(let i=0;i<n;i++){const x=L.inp();L.step(s,x,.05);g.view(s,performance.now());PAINT.frame(.05)}};"
        shots = {
            "fit1": "const s=L.mk(0);quiet(s);" + SET + "T.add(s,'t',{ent:0,t:1.4,sub:0,vi:0});T.add(s,'v',{ent:2,t:.8,sub:2,vi:6});T.add(s,'t',{ent:1,t:.4,sub:1,vi:1,bow:60});fr(16);",
            "fit2": "const s=L.mk(1);quiet(s);s.stT=30;" + SET + "T.add(s,'f',{ent:0,t:1.6,vi:5});T.add(s,'v',{ent:2,t:1,sub:3,vi:7});T.add(s,'b',{ent:0,t:1.7});T.add(s,'t',{ent:1,t:.7,sub:3,vi:3,bow:-60});fr(16);",
            "fit3": "const s=L.mk(2);s.log=[{g:1,sub:0,i:0},{g:0,sub:1,i:1},{g:1,sub:2,i:2},{g:1,sub:3,i:3},{g:1,sub:1,i:4}];T.setStage(s,2);s.stT=20;" + SET + "for(let i=0;i<80;i++){const x=L.inp();L.step(s,x,.05);g.view(s,performance.now());PAINT.frame(.05)}",
            "fit4": "const s=L.mk(2);s.stT=20;" + SET + "for(let i=0;i<900&&s.ph!=='seal';i++){const x=L.inp();G.auto(s,x);L.step(s,x,.05);if(i%10===0){g.view(s,performance.now());PAINT.frame(.05)}}for(let i=0;i<14;i++){const x=L.inp();x.down={x:324,y:573};L.step(s,x,.05);g.view(s,performance.now());PAINT.frame(.05)}",
        }
        for k, js in shots.items():
            await pg.evaluate(PRE + js + POST)
            await pg.screenshot(path=os.path.join(sd, f"thieves_{k}.png"))
        await pg.evaluate("(async()=>{closeMini();await __G.open()})()")
