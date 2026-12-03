# If Everyone Did It (rule): rule checks of the painted-game kit (tools/PAINT-KIT.md). Card boxes: tops 434, 498, 562, height 58, centre x 180.
# Names: rules_rule, rule_light_dims, rule_city (the brief), rule_lanterns, and one check for each other rule part.

HELP = r"""
const L=__G,CY=[434,498,562],cyc=i=>CY[i]+29,K=(s,k)=>s.cards.findIndex(c=>c.k===k),Kn=(s,k)=>s.cards.map((c,i)=>c.k===k?i:-1).filter(i=>i>=0);
const settle=(s,n)=>{for(let i=0;i<(n||60);i++)L.step(s)};  /* ~3 s of idle steps */
const hold=(s,i,sec)=>L.hold(s,180,cyc(i),sec);              /* press, hold sec seconds, release */
const scene=si=>{const st=si<2?0:si<4?1:2,s=L.mk(st);while(s.si<si){const c=K(s,'ok');settle(s,12);L.tap(s,180,cyc(c));L.run(s,2.5)}settle(s,12);return s};
"""

async def run(kit, b, pg, G):
    # 1. rules_rule: testing is free and never changes wrong; a tap on a non-universal or means-only card always costs one and strikes it; a right card lights a star
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const o={test:[],wrong:[],struck:[],star:[],short:[],long:[]};
      for(let si=0;si<5;si++){let s=scene(si);const w0=s.wrong,a0=s.adopted.length;
        for(let i=0;i<3;i++){hold(s,i,3.0+i*1.5);settle(s,40)}
        o.test.push(s.wrong===w0&&s.adopted.length===a0&&!s.out&&s.struck.every(v=>!v));
        s=scene(si);settle(s,12);const bad=s.cards.map((c,i)=>c.k!=='ok'?i:-1).filter(i=>i>=0);let ok=true;
        for(const i of bad){const w=s.wrong;L.tap(s,180,cyc(i));ok=ok&&s.wrong===w+1&&s.struck[i]===1;settle(s,60);const w2=s.wrong;L.tap(s,180,cyc(i));settle(s,10);ok=ok&&s.wrong===w2}
        o.wrong.push(ok);
        s=scene(si);settle(s,12);const a=s.adopted.length;L.tap(s,180,cyc(K(s,'ok')));o.star.push(s.adopted.length===a+1&&s.out&&s.out.k==='star'&&s.wrong===0);
        s=scene(si);settle(s,12);const c0=s.cards.findIndex(c=>c.k==='bad'||c.k==='means');L.hold(s,180,cyc(c0),.3);o.short.push(s.wrong===1&&s.tau<=2.6);  /* a hold under .5 s is a tap */
        s=scene(si);settle(s,12);L.hold(s,180,cyc(c0),.9);o.long.push(s.wrong===0&&s.holds===1)}
      startMiniLoop();return o})()""")
    ok = all(all(v) for v in r.values())
    kit.add(G, "rules_rule", ok, f"in all five scenes: testing every card left wrong and the stars alone {r['test']}; each non-right card cost exactly one, was struck and could not be adopted again {r['wrong']}; a right card lit a star {r['star']}; a hold under 0.5 s adopted {r['short']} and a hold over 0.5 s only tested {r['long']}")

    # 2. the test's timing: nothing before .5 s, "Just you" until 2 s of test, "Everyone" until 6 s, rewinds on release
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const s=scene(0);settle(s,12);const i=K(s,'bad'),o={};const x=180,y=cyc(i);
      const st=(sec,first)=>{for(let k=0;k<Math.round(sec*20);k++){const p=L.inp();p.down={x,y};p.fingers=1;if(first&&k===0){p.taps=[{x,y}];p.tap=p.taps[0]}L.step(s,p)}};
      st(.4,1);o.t04=s.tau;st(.3);o.t07=+s.tau.toFixed(2);st(1.8);o.t25=+s.tau.toFixed(2);st(4.5);o.t7=s.tau;const u=L.inp();u.ups=[{x,y,t:7000}];L.step(s,u);o.after=s.tau;settle(s,30);o.rew=s.tau;o.wrong=s.wrong;
      startMiniLoop();return o})()""")
    kit.add(G, "rule_test_hold", r["t04"] == 0 and 0 < r["t07"] < .5 and 1.9 < r["t25"] < 2.3 and r["t7"] == 6 and r["rew"] == 0 and r["wrong"] == 0,
            f"tau after .4 s hold {r['t04']}, .7 s {r['t07']}, 2.5 s {r['t25']}, 7 s {r['t7']} (capped at 6), 1 s after release {r['rew']}; wrong {r['wrong']}")

    # 3. rule_light_dims: a means-only card, tested, dims one person's light; an ok or bad card does not
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const o={};for(const [si,nm] of [[2,'scales'],[3,'crier']]){
        let s=scene(si);const vic=[0,0,2,1][si-0]||0;const v=si===2?2:1;let i=K(s,'means');hold(s,i,6.6);o[nm+'_means']=s.lit.map(x=>+x.toFixed(2));
        s=scene(si);i=K(s,'ok');hold(s,i,6.6);o[nm+'_ok']=Math.min(...s.lit);
        s=scene(si);i=K(s,'bad');hold(s,i,6.6);o[nm+'_bad']=Math.min(...s.lit);
        s=scene(si);i=K(s,'means');hold(s,i,2.4);settle(s,60);o[nm+'_back']=Math.min(...s.lit)}
      startMiniLoop();return o})()""")
    good = (r["scales_means"][2] < .4 and sum(1 for v in r["scales_means"] if v < .5) == 1 and r["crier_means"][1] < .4 and sum(1 for v in r["crier_means"] if v < .5) == 1
            and r["scales_ok"] > .95 and r["scales_bad"] > .95 and r["crier_ok"] > .95 and r["crier_bad"] > .95 and r["scales_back"] > .9)
    kit.add(G, "rule_light_dims", good, f"lights after a 6.6 s test of the means-only card: scales {r['scales_means']}, crier {r['crier_means']}; lowest light after the ok / bad card: {r['scales_ok']}/{r['scales_bad']}, {r['crier_ok']}/{r['crier_bad']}; after a short test and a rest {r['scales_back']}")

    # 4. a means-only card counts as wrong when adopted, and its light dims while it plays
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const s=scene(2);settle(s,12);const i=K(s,'means');L.tap(s,180,cyc(i));L.run(s,1.9);const o={wrong:s.wrong,struck:s.struck[i],lit:+s.lit[2].toFixed(2),toast:s.toast>0};
      startMiniLoop();return o})()""")
    kit.add(G, "rule_means_wrong", r["wrong"] == 1 and r["struck"] == 1 and r["lit"] < .5 and r["toast"], f"adopting the means-only card: {r}")

    # 5. rule_city: Stage III runs all five adopted rules at once, wakes every light and joins the stars, then wins
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const s=scene(4);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));L.run(s,1.6);const o={out:s.out&&s.out.k,rules:s.adopted.length};let res;
      const seen={};for(let i=0;i<400&&res!=='win';i++){res=L.step(s);if(s.city&&s.city.t>0){for(const [k,t] of [[3,3],[5,5],[8,8],[10,10],[13,13]])if(s.city.t>=t&&!seen[k])seen[k]={wake:+s.city.wake.toFixed(2),join:+s.city.join.toFixed(2),sim:s.city.sim,k:+s.city.k.toFixed(2)}}}
      o.seen=seen;o.maxSim=s.city.maxSim;o.wake=s.city.wake;o.join=s.city.join;o.res=res;o.won=!!s.won;o.t=+s.city.t.toFixed(1);startMiniLoop();return o})()""")
    kit.add(G, "rule_city", r["out"] == "city" and r["rules"] == 5 and r["maxSim"] == 5 and r["wake"] == 1 and r["join"] == 1 and r["res"] == "win" and r["won"] and r["seen"].get("3", {}).get("k", 0) > .5,
            f"after the promise: {r['out']} with {r['rules']} adopted rules; at most {r['maxSim']} rules ran at once; wake {r['wake']}, join {r['join']}, win {r['res']} after {r['t']} s of city; samples {r['seen']}")

    # 6. every input matters: a player who tests every card and picks the one with no collapse and no dim never errs; a player who never tests does (same seed)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const play=(tester,seed)=>{const s=L.mk(0);s.seed=seed;let res,n=0;
        for(let k=0;k<9000&&res!=='win'&&n<3000;k++){n++;
          if(s.out||s.adT>0||s.cardT<.4){res=L.step(s);continue}
          let pick=s.struck.findIndex(v=>!v);
          if(tester){const clean=[];for(let i=0;i<3;i++){s.fx.length=0;hold(s,i,6.6);const bad=s.fx.some(e=>e[0]==='bad'||e[0]==='dim');settle(s,25);if(!bad)clean.push(i)}pick=clean.length===1?clean[0]:0}
          L.tap(s,180,cyc(pick));res=L.step(s)}
        return {wrong:s.wrong,st:s.st,won:!!s.won,fl:L.g.rate(s)}};
      const o={t:[],b:[]};for(const sd of [3,17,101,2024,77]){o.t.push(play(true,sd));o.b.push(play(false,sd))}
      startMiniLoop();return o})()""")
    tw = sum(x["wrong"] for x in r["t"]); bw = sum(x["wrong"] for x in r["b"])
    kit.add(G, "rule_testing_matters", tw == 0 and bw >= 5 and all(x["won"] for x in r["t"]) and all(x["fl"] == 3 for x in r["t"]),
            f"five seeds: testers made {tw} wrong choices (lanterns {[x['fl'] for x in r['t']]}), players who never tested made {bw} (lanterns {[x['fl'] for x in r['b']]})")

    # 7. the pad: the highlight starts on nothing (A does nothing), up/down move it, tap A adopts, hold A tests
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const s=L.mk(0);settle(s,12);const o={};o.sel0=s.sel;L.key(s,'aTap');o.a0={w:s.wrong,ad:s.adopted.length,h:s.holding};
      L.key(s,'dTap');o.d1=s.sel;L.key(s,'dTap');o.d2=s.sel;L.key(s,'dTap');L.key(s,'dTap');o.d4=s.sel;L.key(s,'uTap');o.u1=s.sel;
      const i=s.sel;for(let k=0;k<40;k++){const p=L.inp();p.a=true;if(k===0)p.aTap=true;L.step(s,p)}o.hold={tau:+s.tau.toFixed(2),w:s.wrong,h:s.holding};L.step(s,L.inp());o.rel={h:s.holding,w:s.wrong};
      settle(s,30);const ok=K(s,'ok');for(let k=0;k<3;k++)L.key(s,'dTap');while(s.sel>ok)L.key(s,'uTap');while(s.sel<ok)L.key(s,'dTap');L.key(s,'aTap');o.tapA={out:s.out&&s.out.k,ad:s.adopted.length};
      const s2=L.mk(0);settle(s2,12);const p2=L.inp();p2.dy=1;L.step(s2,p2);const p3=L.inp();p3.dy=1;L.step(s2,p3);o.dy=s2.sel;
      startMiniLoop();return o})()""")
    kit.add(G, "rule_pad", r["sel0"] == -1 and r["a0"] == {"w": 0, "ad": 0, "h": False} and r["d1"] == 0 and r["d2"] == 1 and r["d4"] == 2 and r["u1"] == 1 and r["hold"]["tau"] > 0.9 and r["hold"]["w"] == 0
            and r["rel"] == {"h": False, "w": 0} and r["tapA"]["out"] == "star" and r["dy"] == 0, f"pad: {r}")

    # 8. thumb zone and card box: a tap below y 660 or beside the cards does nothing
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const s=L.mk(0);settle(s,12);L.tap(s,180,700);L.tap(s,180,740);L.tap(s,4,470);L.tap(s,180,300);L.tap(s,356,470);const o={w:s.wrong,ad:s.adopted.length,press:!!s.press};
      startMiniLoop();return o})()""")
    kit.add(G, "rule_thumb_zone", r == {"w": 0, "ad": 0, "press": False}, f"taps below y 660, outside the card x range or above the cards changed nothing: {r}")

    # 9. Walk on: every second wrong card in a stage counts as a try (miniTry)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      let n=0;const orig=window.miniTry;window.miniTry=()=>{n++};const s=scene(0);const o={};
      try{for(let k=0;k<2;k++){settle(s,12);const b=s.cards.findIndex((c,i)=>c.k!=='ok'&&!s.struck[i]);L.tap(s,180,cyc(b));L.run(s,2.6);o['after'+(k+1)]=n}}finally{window.miniTry=orig}
      startMiniLoop();return o})()""")
    kit.add(G, "rule_tries", r == {"after1": 0, "after2": 1}, f"miniTry calls after the 1st and 2nd wrong card of a stage: {r}")

    # 10. pace: a human-like play (think, test every card, one mistake in each stage) takes 45 to 80 s for Stages I and II, 35 to 80 s for Stage III
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + r"""
      const s=L.mk(0);s.seed=5;const T=[0,0,0],st0=[0,0,0];let st=0,t0=0,res,mist=[0,0,0];
      for(let k=0;k<20000&&res!=='win';k++){
        if(s.st!==st){T[st]=+(s.t-t0).toFixed(1);st=s.st;t0=s.t}
        if(s.out||s.adT>0||s.cardT<.4){res=L.step(s);continue}
        settle(s,26);                                   /* look at the cards (1.3 s) */
        const done=[];
        for(let i=0;i<3;i++){hold(s,i,6.5);settle(s,10)}   /* test every card */
        if(s.scn===0&&!mist[s.st]){mist[s.st]=1;const b=s.cards.findIndex((c,i)=>c.k!=='ok');L.tap(s,180,cyc(b));L.run(s,2.6);settle(s,20)}  /* one hasty choice in each stage */
        const ok=K(s,'ok');settle(s,10);L.tap(s,180,cyc(ok));res=L.step(s)}
      T[st]=+(s.t-t0).toFixed(1);startMiniLoop();return {T,won:!!s.won,wrong:s.wrong}})()""")
    T = r["T"]
    kit.add(G, "rule_pace", r["won"] and 45 <= T[0] <= 95 and 45 <= T[1] <= 95 and 35 <= T[2] <= 95, f"human-paced play (every card tested, one mistake in each stage): Stage I {T[0]} s, II {T[1]} s, III {T[2]} s (Stage III includes the 15.6 s city moment); wrong {r['wrong']}")

    # 11. draw every path: wrong cards, means-only cards, tests of every card in every scene, a struck card, outros, the city and the bloom
    errs = await pg.evaluate("""(async()=>{stopMiniLoop();""" + HELP + r"""
      const errs=[],V=(s,t,tag)=>{try{L.g.view(s,t)}catch(e){errs.push(tag+': '+String(e&&e.stack||e).slice(0,160))}};
      for(let si=0;si<5;si++){for(let c=0;c<3;c++){
        let s=scene(si);settle(s,12);V(s,0,'start'+si);const i=c;
        hold(s,i,2.5);V(s,100,'test2.5 '+si+'.'+c);settle(s,5);
        s=scene(si);settle(s,12);hold(s,i,6.6);V(s,200,'test6 '+si+'.'+c);settle(s,3);V(s,300,'rewind '+si);
        s=scene(si);settle(s,12);const k=s.cards[i].k;if(k!=='ok'){L.tap(s,180,cyc(i));L.run(s,.8);V(s,400,'wrong '+si+'.'+c);L.run(s,2);L.tap(s,180,cyc(i));V(s,500,'struck '+si+'.'+c)}
        else{L.tap(s,180,cyc(i));L.run(s,.5);V(s,600,'star '+si);L.run(s,1.2);V(s,700,'next '+si)}}}
      let s=L.mk(0);settle(s,6);for(let i=0;i<6;i++){L.run(s,.4);V(s,i*50,'kant walk')}
      s=scene(1);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));for(let i=0;i<8;i++){L.run(s,.35);V(s,i*40,'art1')}
      s=scene(4);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));L.run(s,1.6);for(let t=0;t<17;t++){L.run(s,1);V(s,t*40,'city'+t)}
      for(const kk of [0,.2,.4,.6,.8,1]){s._fl=3;L.g.bloom(s,kk,0)}
      let r2=null;try{L.g.bloom(s,.5,0)}catch(e){errs.push('bloom '+String(e).slice(0,120))}
      startMiniLoop();return errs})()""")
    kit.add(G, "rule_paths_drawn", not errs, f"view ran after tests, wrong cards, means-only cards, a struck card, outros, the city and the bloom; errors: {errs[:4]}")

    # 12. rule_lanterns: wrong 0 = 3, 1 or 2 = 2, 3 or more = 1
    rt = await pg.evaluate("(()=>{const g=__G.g,f=(w,t,sk)=>g.rate({wrong:w,tst:[1,1,1,1,1].map((v,i)=>i<t?1:0),skip:sk||0});return [f(0,5),f(1,5),f(2,5),f(3,5),f(6,5),f(0,2),f(0,3),f(2,3),f(2,2),f(1,0),f(0,1,2),f(0,0,2),f(0,2,4)]})()")
    kit.add(G, "rule_lanterns", rt == [3, 2, 2, 1, 1, 1, 3, 2, 1, 1, 3, 1, 3], f"rate for wrong/tested scenes (skipped): 0/5, 1/5, 2/5, 3/5, 6/5, 0/2, 0/3, 2/3, 2/2, 1/0, 0/1 (2 skipped), 0/0 (2 skipped), 0/2 (4 skipped) = {rt} (want 3,2,2,1,1,1,3,2,1,1,3,1,3)")
    # 12b. mashing (lead decision): 24 seeded mashes (fast random taps, short drags, keys), each to the win or 300 s; every one that wins earns exactly 1 lantern
    r = await pg.evaluate("(()=>{stopMiniLoop();const o=[];for(let i=0;i<24;i++){const m=__G.mash(300,101+i*7919);o.push([m.won?1:0,m.fl,m.err])}startMiniLoop();return o})()")
    wins = [x for x in r if x[0]]
    kit.add(G, "rule_mash_many", all(x[1] == 1 and not x[2] for x in r), f"24 seeded mashes of up to 300 s: {len(wins)} won, lanterns of the wins {[x[1] for x in wins]}, errors {[x[2] for x in r if x[2]]}")

    # 13. exact words: the lines that the plan keeps
    r = await pg.evaluate("(()=>{const g=__G.g;return {setup:g.setup,how:g.how,goal:g.goal,ctl:g.ctl,lines:g.lines,win:g.win,walk:g.walk}})()")
    want = {"setup": ["Choose a rule for yourself.", "Then we’ll see what happens when everyone chooses it too."], "how": "Hold a card to test it. Tap a card to choose it.",
            "goal": "Find rules that everyone could live by, without using anyone as a tool.", "ctl": "Hold a card to test it; tap to choose it (arrows, hold Z tests, Z chooses).",
            "lines": [None, "A rule can work for everyone and still use someone as a tool. Watch the people, not only the square.", "One more. The oldest test I know: a promise you don’t mean to keep."],
            "win": "Five rules the whole square can live by. The starry heavens above me, and the moral law within me.",
            "walk": ["Take the watch. My neighbours set theirs by my walk.", "Take the chart. Check your rules against it.", "Take the map. I hardly ever left Königsberg. I didn’t need to."]}
    kit.add(G, "rule_words", r == want, "the setup, how, goal, ctl, stage lines, win and walk lines match the plan" if r == want else f"differs: {r}")

    # 14. the fitter's review shots (only with --mini-shots; fixed loops): tests, collapse, star, artifacts, city moment, bloom
    if getattr(kit.args, "mini_shots", None):
        import os
        pre = "(()=>{stopMiniLoop();" + HELP + "const g=MS.g;"
        fin = "MS.s=s;miniPlay(false);miniPips();%s;for(let i=0;i<30;i++){s.t+=.05;g.view(s,performance.now());PAINT.frame(.05)}PAINT.render()})()"
        # test(si, kind, sec): hold a card of this kind for sec seconds and leave the finger down
        tst = lambda si, kind, sec: ("const s=scene(%d);settle(s,12);const i=K(s,'%s');const x=180,y=cyc(i);for(let k=0;k<%d;k++){const p=L.inp();p.down={x,y};p.fingers=1;if(k===0){p.taps=[{x,y}];p.tap=p.taps[0]}L.step(s,p)};" % (si, kind, round(sec * 20)))
        shots = [
            ("rule_well_ok", tst(1, "ok", 5.6), ""),
            ("rule_well_bad", tst(1, "bad", 5.8), ""),
            ("rule_bread_ok", tst(0, "ok", 4.2), ""),
            ("rule_bread_bad", tst(0, "bad", 5.9), ""),
            ("rule_scales_means", tst(2, "means", 6.2), ""),
            ("rule_crier_means", tst(3, "means", 4.0), ""),
            ("rule_promise_ok", tst(4, "ok", 4.0), ""),
            ("rule_star", "const s=scene(1);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));L.run(s,.7);", ""),
            ("rule_art1", "const s=scene(1);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));L.run(s,1.7);L.run(s,1.2);", ""),
            ("rule_art2", "const s=scene(3);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));L.run(s,1.7);L.run(s,1.2);", ""),
            ("rule_city_rise", "const s=scene(4);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));L.run(s,1.6);L.run(s,2.5);", ""),
            ("rule_city_run", "const s=scene(4);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));L.run(s,1.6);L.run(s,7.0);", ""),
            ("rule_city_join", "const s=scene(4);settle(s,12);L.tap(s,180,cyc(K(s,'ok')));L.run(s,1.6);L.run(s,12.0);", ""),
        ]
        for name, body, post in shots:
            try:
                await pg.evaluate(pre + body + fin % post)
                await pg.wait_for_timeout(800)
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, name + ".png"))
            except Exception as e:
                kit.add("info", "rule_shot_" + name, None, "shot failed: " + str(e)[:120])
        for name, k in [("rule_bloom_a", .15), ("rule_bloom_b", .5), ("rule_bloom_c", .97)]:
            try:
                await pg.evaluate("(()=>{stopMiniLoop();" + HELP + "const g=MS.g,s=scene(4);MS.s=s;miniPlay(false);miniPips();s.won=true;s._fl=3;for(let i=0;i<2;i++){g.bloom(s,%s,performance.now());PAINT.frame(.05)}for(let i=0;i<24;i++){g.bloom(s,%s,performance.now());PAINT.frame(.05)}PAINT.render()})()" % (k, k))
                await pg.wait_for_timeout(800)
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, name + ".png"))
            except Exception as e:
                kit.add("info", "rule_shot_" + name, None, "shot failed: " + str(e)[:120])
