# The Golden Mean (mean): rule checks of the painted-game harness (tools/PAINT-KIT.md). Fresh states from __G.mk(stage), driven by step only.
# Every loop has a fixed upper count. Names: rules_mean, mean_hidden_band, mean_band_moves, mean_lanterns and one check per other rule part.

HELP = """
const L=__G,G=L.g;
const idle=()=>L.inp();
const run=(s,sec,fn)=>{const n=Math.round(sec/.05);for(let i=0;i<n&&!s.won;i++){const x=L.inp();if(fn)fn(s,x,i);L.step(s,x,.05)}};
const calm=s=>{s.nx=999};  /* no creature wakes up: a pure lean test */
const hw=s=>Math.min(.9,s.hw0*(1+.4*Math.min(1,s.gold/123)));
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: forward motion happens only over the gold (all three stages, inside and outside, and never backward)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={ins:[],outs:[],back:true};
      for(const st of [0,1,2]){
        for(const sd of [-1,0,1]){const s=L.mk(st);calm(s);const c=s.c;s.lean=c+sd*hw(s)*.6;const x0=s.x;run(s,1,(s,x)=>{x.dx=0;s.lean=c+sd*hw(s)*.6});o.ins.push(s.x-x0>3.5)}
        for(const sd of [-1,1]){const s=L.mk(st);calm(s);const c=s.c;const x0=s.x;const v=c+sd*(hw(s)+.08);if(Math.abs(v)>1)continue;run(s,1,(s,x)=>{s.lean=v});o.outs.push(s.x===x0&&!s.ing)}
        const s=L.mk(st);let px=s.x;run(s,40,(s,x,i)=>{if(s.x<px-1e-9)o.back=false;px=s.x})}
      startMiniLoop();return o})()""")
    kit.add(G, "rules_mean", all(r["ins"]) and all(r["outs"]) and r["back"] and len(r["outs"]) >= 4,
            f"over the gold he moved ({sum(r['ins'])}/{len(r['ins'])} cases), outside it he paused ({sum(r['outs'])}/{len(r['outs'])}), never backward: {r['back']}")

    # 2. Stage II draws no band; Stage I and III do (the dial reads s.V.bandDrawn after a view)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o=[];
      for(const st of [0,1,2]){const s=L.mk(st);G.view(s,0);G.view(s,50);o.push(!!s.V.bandDrawn)}
      const s=L.mk(1);s.lean=s.c;run(s,.5,null);G.view(s,100);o.push(!!s.V.bandDrawn);startMiniLoop();return o})()""")
    kit.add(G, "mean_hidden_band", r[0] is True and r[1] is False and r[2] is True and r[3] is False, f"band drawn in Stage I, II, III, and in II while over it = {r}")

    # 3. Stage III: the band moves three times (the situations), a pill shows each line, the final stretch brings it back to the middle
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(2),o={centres:[],pills:[],big:false,wt:[]};let last=s.bTo,g=s.glides;
      const n=2400;for(let i=0;i<n&&!s.out;i++){const x=L.inp();G.auto(s,x);L.step(s,x,.05);
        if(s.glides!==g){g=s.glides;o.centres.push(+s.bTo.toFixed(2));o.pills.push(s.pill);o.wt.push(s.wt.slice())}
        if(i%40===0)G.view(s,i*50)}
      o.moves=s.moves;o.glides=s.glides;o.big=s.big;o.bridge=s.bridge;startMiniLoop();return o})()""")
    kit.add(G, "mean_band_moves", r["moves"] == 3 and r["glides"] == 4 and r["centres"][:3] == [-0.28, 0.3, -0.12] and r["centres"][3] == 0 and r["big"]
            and r["pills"][:3] == ["A friend needs comfort.", "Friends are joking.", "A teacher asks."] and r["wt"][0] != r["wt"][1],
            f"band moved {r['moves']} times for situations ({r['centres']}), pills {r['pills']}, weights {r['wt']}, last stretch {r['big']}, bridge {r['bridge']}")

    # 4. wind-up .8 s then shove .9 s; the shove moves the lean toward the creature's side; Habit makes the band wider (x1.4) and the shove 35%
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(0);s.nx=0;L.step(s,L.inp(),.05);const wi=s.cr.map(c=>c.k);const side=wi[0]==="wind"?0:1;
      let tw=0;for(let i=0;i<40&&s.cr[side].k==="wind";i++){L.step(s,L.inp(),.05);tw+=.05}
      let ts=0;const l0=s.lean;for(let i=0;i<40&&s.cr[side].k==="shove";i++){L.step(s,L.inp(),.05);ts+=.05}
      o.wind=+tw.toFixed(2);o.shove=+ts.toFixed(2);o.dl=+(s.lean-l0).toFixed(2);o.side=side;
      const dl=g=>{const q=L.mk(0);q.gold=g;calm(q);q.cr[1]={k:"shove",t:0};L.step(q,L.inp(),.05);return q.lean};
      const a0=dl(0),a1=dl(123);o.ratio=+(a1/a0).toFixed(2);const q0=L.mk(0),q1=L.mk(0);q1.gold=123;o.hw=[+hw(q0).toFixed(3),+hw(q1).toFixed(3)];
      startMiniLoop();return o})()""")
    kit.add(G, "mean_shove_habit", abs(r["wind"] - 0.8) < .11 and abs(r["shove"] - 0.9) < .11 and (r["dl"] > .5 if r["side"] == 1 else r["dl"] < -.5)
            and abs(r["ratio"] - .35) < .03 and abs(r["hw"][1] / r["hw"][0] - 1.4) < .02,
            f"wind-up {r['wind']} s, shove {r['shove']} s, lean moved {r['dl']} toward side {r['side']}; full Habit shove ratio {r['ratio']} (want .35), band {r['hw']}")

    # 5. mash guard: tapping left and right fast only wobbles the needle (Stage II, band off-centre: no forward time); a steady hold steers
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(1);calm(s);s.c=s.bTo=s.bFrom=.4;s.gold=0;const x0=s.x;let mx=0;
      for(let i=0;i<400;i++){const x=L.inp();if(i%2===0)x.dx=i%4===0?-1:1;else x.dx=0;L.step(s,x,.05);mx=Math.max(mx,Math.abs(s.lean))}
      o.mashX=+(s.x-x0).toFixed(2);o.mx=+mx.toFixed(2);
      const q=L.mk(1);calm(q);q.c=q.bTo=q.bFrom=.4;L.hold(q,300,600,1.2);o.hold=+q.lean.toFixed(2);
      const t=L.mk(1);calm(t);L.tap(t,300,600);o.tap=+t.lean.toFixed(3);
      const k=L.mk(1);calm(k);L.key(k,'rTap');o.key=+k.lean.toFixed(3);
      const p=L.mk(1);calm(p);const xi=L.inp();xi.dx=1;for(let i=0;i<8;i++)L.step(p,xi,.05);o.pad=+p.lean.toFixed(2);
      startMiniLoop();return o})()""")
    kit.add(G, "mean_mash_guard", r["mashX"] == 0 and r["mx"] < .2 and r["hold"] > .9 and r["tap"] < .05 and r["pad"] > .3 and r["key"] < .05,
            f"400 alternating taps: forward {r['mashX']}, needle max {r['mx']}; one tap {r['tap']}, a 1.2 s hold {r['hold']}, 8 steps of pad {r['pad']}")

    # 6. a long pause outside the gold counts a try (Walk on can show after a struggle)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const keep=window.miniTry;let n=0;window.miniTry=()=>{n++};
      const s=L.mk(0);calm(s);run(s,9,(s,x)=>{s.lean=.9});const a=n;run(s,9,(s,x)=>{s.lean=.9});const b=n;
      const q=L.mk(0);calm(q);run(q,9,(s,x,i)=>{s.lean=i%40<30?0:.9});
      window.miniTry=keep;startMiniLoop();return {a,b,c:n-b}})()""")
    kit.add(G, "mean_try", r["a"] == 1 and r["b"] == 1 and r["c"] == 0, f"tries after 9 s outside {r['a']}, after 18 s {r['b']} (one per pause); short pauses {r['c']}")

    # 7. Habit builds with time in the gold only, and a world start in Stage II or III counts as practice
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(0);calm(s);run(s,10,(s,x)=>{s.lean=0});o.g10=+s.gold.toFixed(1);const t=L.mk(0);calm(t);run(t,10,(s,x)=>{s.lean=.9});o.out=+t.gold.toFixed(1);
      o.floor=[L.mk(0).gold,L.mk(1).gold,L.mk(2).gold];startMiniLoop();return o})()""")
    kit.add(G, "mean_habit", abs(r["g10"] - 10) < .2 and r["out"] == 0 and r["floor"] == [0, 47, 94], f"10 s over gold gives {r['g10']} s, 10 s outside gives {r['out']}, practice floors {r['floor']}")

    # 8. lantern table: 2 = under 24 s outside the gold in all, 3 = under 10 s
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({off:0},o));return [f({}),f({off:9.9}),f({off:10}),f({off:23.9}),f({off:24}),f({off:80})]})()")
    kit.add(G, "mean_lanterns", rt == [3, 3, 2, 2, 1, 1], f"rate for 0 / 9.9 / 10 / 23.9 / 24 / 80 s outside = {rt} (want 3,3,2,2,1,1)")

    # 9. a paced first play: a human who sees the needle with a delay and anticipates (fixed seed): the 0.3 s human takes 50 to 70 s per stage and earns 2 lanterns; the 0.25 s human earns 3
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const out=[];
      for(const [dl,sl] of [[.25,.5],[.3,.6]]){const s=L.mk(0),lag=[];let prev=0,begin=0,last=0;const T=[];const k=Math.round(dl/.05);
        for(let i=0;i<4000;i++){const x=L.inp();lag.push({e:s.lean-s.c});if(lag.length>k){const q=lag[lag.length-1-k];lag.splice(0,lag.length-k-1);const h=hw(s);let d=0;const toward=prev&&prev===-Math.sign(q.e);
            if(Math.abs(q.e)>h*sl+(toward?1.6*dl*.7:0))d=-Math.sign(q.e);prev=d;x.dx=d}
          const r=L.step(s,x,.05);if(s.st!==last){T.push(+(s.t-begin).toFixed(1));begin=s.t;last=s.st}if(r==="win"){T.push(+(s.t-begin).toFixed(1));break}}
        out.push({dl,T,off:+s.off.toFixed(1),rate:G.rate(s)})}
      startMiniLoop();return out})()""")
    h25, h30 = r
    ok = len(h30["T"]) == 3 and all(50 <= t <= 70 for t in h30["T"]) and h30["rate"] == 2 and h25["rate"] == 3 and len(h25["T"]) == 3
    kit.add(G, "mean_paced", ok, f"0.25 s human {h25}; 0.3 s human {h30} (stage seconds 50-70, outside seconds, lanterns)")

    # 9b. the input matters: the same seed with no input earns 1 lantern, the 0.25 s human earns 3; random taps and random holds to the end earn 1 (outside time over 24 s)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const play=(fn)=>{const s=L.mk(0);let w=false;for(let i=0;i<6000;i++){const x=L.inp();fn(s,x,i);if(L.step(s,x,.05)==="win"){w=true;break}}return {off:+s.off.toFixed(1),rate:G.rate(s),won:w,t:+s.t.toFixed(0)}};
      o.none=play(()=>{});
      const lag=[];let prev=0;const dl=.25,k=5;o.human=play((s,x)=>{lag.push(s.lean-s.c);if(lag.length>k){const e=lag[lag.length-1-k];lag.splice(0,lag.length-k-1);const toward=prev&&prev===-Math.sign(e);let d=0;if(Math.abs(e)>hw(s)*.5+(toward?1.6*dl*.7:0))d=-Math.sign(e);prev=d;x.dx=d}});
      let sd=12345;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
      o.taps=play((s,x,i)=>{if(rnd()<.5)x.dx=rnd()<.5?-1:1});
      let hd=0,left=0;o.holds=play((s,x,i)=>{if(left<=0){left=1+Math.floor(rnd()*12);hd=rnd()<.34?0:(rnd()<.5?-1:1)}left--;x.dx=hd});
      startMiniLoop();return o})()""")
    kit.add(G, "mean_input_matters", r["none"]["rate"] == 1 and r["none"]["off"] > 24 and r["human"]["rate"] == 3 and r["taps"]["rate"] == 1 and r["taps"]["off"] > 24 and r["holds"]["rate"] == 1 and r["holds"]["off"] > 24,
            f"same seed: no input {r['none']}, 0.25 s human {r['human']}, random taps {r['taps']}, random holds {r['holds']}")

    # 10. draw every path: no input at all (every creature winds up and shoves, he pauses), each stage's outro, the big moment, the bloom, with Reduce Motion too
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={err:[],shoves:[0,0,0],views:0};
      const seen=new Set();
      for(const rm of [false,true]){for(const st of [0,1,2]){const s=L.mk(st);s.rm=rm;
        try{for(let i=0;i<700;i++){const x=L.inp();L.step(s,x,.05);for(let j=0;j<2;j++)if(s.cr[j].k==="shove"&&!rm){seen.add(st+":"+j)}if(i%25===0){G.view(s,i*50);o.views++}}
          /* the outro of the stage and the bloom */
          const q=L.mk(st);q.rm=rm;q.x=293.9;q.lean=q.c;if(st===2){q.big=true;q.situ=2}calm(q);for(let i=0;i<30&&!q.out;i++)L.step(q,L.inp(),.05);
          for(let i=0;i<70;i++){L.step(q,L.inp(),.05);if(i%10===0){G.view(q,i*50);o.views++}}
          if(st===2){const w=L.mk(2);w.rm=rm;w.won=true;w.x=294;w._fl=3;for(const k of [0,.2,.5,.8,.9,1]){G.bloom(w,k,k*3500);o.views++}}
        }catch(e){o.err.push(st+":"+rm+":"+e.message)}}}
      o.seen=[...seen].sort();startMiniLoop();return o})()""")
    kit.add(G, "mean_draw_paths", not r["err"] and len(r["seen"]) == 6 and r["views"] > 40, f"views {r['views']}, creatures that shoved in a no-input play {r['seen']}, errors {r['err']}")

    # 11. a look at Stage III with a situation pill (screenshot for the fit review sheet; never fails the run)
    try:
        await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(2);s.x=84+210*.2;calm(s);s.gold=60;for(let i=0;i<26;i++){const x=L.inp();G.auto(s,x);L.step(s,x,.05)}
          for(let i=0;i<3;i++){G.view(s,i*50+5000);PAINT.frame(.05)}window.__s=s;return s.pill})()""")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/shots/mean/mean_pill.png")
        await pg.evaluate("startMiniLoop()")
        kit.add(G, "mean_fit_shot", True, "screenshot of Stage III with a situation pill: /home/claude/shots/mean/mean_pill.png")
    except Exception as e:
        kit.add(G, "mean_fit_shot", True, f"screenshot not taken: {e}")
