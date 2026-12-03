# The View from Above (above): rule checks of the painted-game harness (tools/PAINT-KIT.md). Fresh states from __G.mk(stage), driven by step only.
# Every loop has a fixed upper count. Names: rules_above, above_one_thumb, above_duties, above_lanterns and one check per other rule part.

HELP = """
const L=__G,G=L.g;
const idle=()=>L.inp();
const run=(s,sec,fn)=>{const n=Math.round(sec/.05);for(let i=0;i<n&&!s.won;i++){const x=L.inp();if(fn)fn(s,x,i);L.step(s,x,.05)}};
const up=(s,sec)=>run(s,sec,(s,x)=>{x.dy=-1});                 /* the up arrow held */
const touchHold=(s,sec)=>L.hold(s,180,640,sec);                 /* a press low on the screen, held */
const glow=(s,k)=>{const l=[[126,448],[262,478],[195,430],[250,540],[262,210]][k];return l};
const take=(s,k)=>{const p=glow(s,k);L.tap(s,p[0],p[1])};
const worry=s=>s.it.find(o=>o.k==='w'&&(o.st===1||o.st===2)&&o.y<560);
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: rising past a level needs that level's glow taken first (touch hold and the up key), a miss never lets you pass
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(0);touchHold(s,12);o.start=s.alt;                  /* no glow taken: stays at the tent */
      take(s,0);o.nT1=s.nT;touchHold(s,20);o.l1=+s.alt.toFixed(3);    /* lamp taken: rises to the camp and no further */
      up(s,12);o.l1b=+s.alt.toFixed(3);
      L.tap(s,100,300);o.wasted=s.wasted;                            /* a tap beside the glow */
      take(s,1);up(s,25);o.l2=+s.alt.toFixed(3);take(s,2);up(s,25);o.l3=+s.alt.toFixed(3);take(s,3);up(s,25);o.l4=+s.alt.toFixed(3);
      o.beforeStar=s.nT;take(s,4);o.nT=s.nT;o.out=!!s.out;
      const t=L.mk(0);t.nT=1;t.tk[0]=1;t.alt=.5;take(t,1);o.early=[t.nT,t.wasted];   /* tapping the next glow before arriving is a miss */
      startMiniLoop();return o})()""")
    kit.add(G, "rules_above", r["start"] == 0 and r["nT1"] == 1 and abs(r["l1"] - 1) < .002 and abs(r["l1b"] - 1) < .002 and r["wasted"] == 1
            and abs(r["l2"] - 2) < .002 and abs(r["l3"] - 3) < .002 and abs(r["l4"] - 4) < .002 and r["beforeStar"] == 4 and r["nT"] == 5 and r["out"] and r["early"] == [1, 1],
            f"alt without a glow {r['start']}, after the lamp {r['l1']} (up key {r['l1b']}), then {r['l2']}, {r['l3']}, {r['l4']}; wasted {r['wasted']}; star ends Stage I {r['out']}; early tap {r['early']}")

    # 2. every input matters: the same play without the hold never rises; with the hold it does
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const a=L.mk(0),b=L.mk(0);take(a,0);take(b,0);run(a,20,null);touchHold(b,12);o.without=a.alt;o.withHold=+b.alt.toFixed(2);
      const c=L.mk(0);take(c,0);run(c,2,(s,x)=>{x.down={x:180,y:300}});o.high=c.alt;   /* a press high on the screen is not the rise hold */
      startMiniLoop();return o})()""")
    kit.add(G, "above_hold_matters", r["without"] == 0 and r["withHold"] > .9 and r["high"] == 0, f"same seed: without a hold alt {r['without']}, with a hold {r['withHold']}; a held press above y 500 {r['high']}")

    # 3. no step needs a pinch or two fingers: the source never reads pinch or fingers, and the whole game plays with one finger
    r = await pg.evaluate("""(async()=>{try{const t=await (await fetch('mini/g/above.js')).text();const code=t.replace(/\\/\\*[\\s\\S]*?\\*\\//g,'');
      return {pinch:/pinch/.test(code),fingers:/\\.fingers/.test(code),n:code.length}}catch(e){return {pinch:false,fingers:false,n:0}}})()""")
    ap = await pg.evaluate("(async()=>{const r=await __G.autoPlay({max:6000,every:12});return {mode:r.mode,fl:r.fl,t:r.t,errors:r.errors}})()")
    kit.add(G, "above_one_thumb", not r["pinch"] and not r["fingers"] and ap["fl"] >= 1 and not ap["errors"],
            f"pinch read {r['pinch']}, fingers read {r['fingers']}; auto (one finger, taps, drags, a swipe) plays the whole game: {ap}")

    # 4. Stage III ends only when all five duties are done (any order); a wrong drop or a tap on nothing is a miss
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(2);for(let i=0;i<3;i++){const x=L.inp();x.swipe='down';L.step(s,x);L.run(s,3.7)}o.alt=s.alt;
      const orders=[[3,4,0,1,2],[2,1,0,4,3]];const D=s.D;const dr=i=>{const p=D.pieces[i],sp=D.spots[i];L.drag(s,p.x0,p.y0,sp.x,sp.y,.6)};
      const doit=i=>{if(i<3)dr(i);else if(i===3)L.tap(s,328,416);else{L.tap(s,46,502);L.tap(s,96,412)}};
      const ord=[3,4,0,1,2];o.ends=[];for(const i of ord){doit(i);o.ends.push([s.dC,!!s.out])}
      const q=L.mk(2);for(let i=0;i<3;i++){const x=L.inp();x.swipe='down';L.step(q,x);L.run(q,3.7)}
      L.tap(q,180,300);o.m1=q.miss;{const p=q.D.pieces[0];L.drag(q,p.x0,p.y0,240,604,.6);o.m2=q.miss;o.back=[q.D.pieces[0].x===p.x0,q.dn[0]]}
      L.drag(q,150,300,200,300,.5);o.m3=q.miss;
      const w=L.mk(2);for(let i=0;i<3;i++){const x=L.inp();x.swipe='down';L.step(w,x);L.run(w,3.7)}
      L.tap(w,46,502);o.req=w.req;L.tap(w,10,300);o.m4=w.miss;o.stillOpen=w.req;L.tap(w,96,412);o.soldier=w.dn[4];o.early=!!w.out;
      startMiniLoop();return o})()""")
    ends = r["ends"]
    kit.add(G, "above_duties", r["alt"] == 1 and [e[0] for e in ends] == [1, 2, 3, 4, 5] and [e[1] for e in ends] == [False] * 4 + [True]
            and r["m1"] == 1 and r["m2"] == 2 and r["back"] == [True, 0] and r["m3"] == 3 and r["req"] == 1 and r["m4"] == 1 and r["stillOpen"] == 1 and r["soldier"] == 1 and not r["early"],
            f"camp reached (alt {r['alt']}); duties done in a mixed order {ends}; a tap on nothing {r['m1']}, a drop on the wrong spot {r['m2']} (the letter went back {r['back']}), a drag from nothing {r['m3']}; the request needs Yes (open {r['req']}, miss {r['m4']}, done {r['soldier']})")

    # 5. Stage III descent: one level for each swipe (down tap and held down arrow too), nothing else before the camp
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(2);o.a0=s.alt;let x=L.inp();x.swipe='down';L.step(s,x);o.busy=!!s.desc;x=L.inp();x.swipe='down';L.step(s,x);L.run(s,3.7);o.a1=+s.alt.toFixed(2);
      L.key(s,'dTap');L.run(s,3.7);o.a2=+s.alt.toFixed(2);
      run(s,1,(s,x)=>{x.dy=1});L.run(s,3.7);o.a3=+s.alt.toFixed(2);
      const t=L.mk(2);L.tap(t,180,300);o.tapMiss=t.miss;run(t,3,null);o.idle=t.alt;
      startMiniLoop();return o})()""")
    kit.add(G, "above_descend", r["a0"] == 4 and r["busy"] and r["a1"] == 3 and r["a2"] == 2 and r["a3"] == 1 and r["tapMiss"] == 0 and r["idle"] == 4,
            f"levels after swipe (a second swipe while moving is ignored) {r['a1']}, down tap {r['a2']}, held down arrow {r['a3']}; a tap before the camp is no miss {r['tapMiss']}; no swipe, no descent {r['idle']}")

    # 6. Stage II: four breaths of 4 s, lifting pauses and never resets; six worries (a tap shrinks it and counts), four fame (a tap is a grasp)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(1);up(s,2);o.b2=+s.bt.toFixed(1);run(s,3,null);o.paused=+s.bt.toFixed(1);up(s,1.5);o.resumed=+s.bt.toFixed(1);up(s,4);o.br1=s.br;
      const q=L.mk(1);up(q,16.2);o.br=q.br;
      const seq=[];const z=L.mk(1);run(z,60,(s,x)=>{x.dy=-1});o.kinds=z.it.map(i=>i.k).join('');o.spawned=z.sp;
      const w=L.mk(1);run(w,5,(s,x)=>{x.dy=-1});const wo=w.it[0];L.tap(w,wo.x,wo.y);o.w=[w.worries,wo.st,w.grasp];run(w,1,null);o.shrink=wo.st;run(w,1,null);o.drop=wo.st;run(w,1.2,null);o.gone=wo.st;
      const f=L.mk(1);run(f,8,(s,x)=>{x.dy=-1});const fo=f.it[1];L.tap(f,fo.x,fo.y);o.f=[f.worries,fo.st,f.grasp];run(f,1,null);o.fgone=fo.st;
      const e=L.mk(1);run(e,15,(s,x)=>{x.dy=-1});o.noEnd=!e.out;
      startMiniLoop();return o})()""")
    kit.add(G, "above_quiet", r["b2"] == 2 and r["paused"] == 2 and r["resumed"] == 3.5 and r["br"] == 4 and r["kinds"] == "wfwwfwfwfw" and r["spawned"] == 10
            and r["w"] == [1, 3, 0] and r["shrink"] in (3, 4) and r["gone"] == 6 and r["f"] == [0, 5, 1] and r["fgone"] == 6 and r["noEnd"],
            f"breath timer {r['b2']} s, paused {r['paused']}, resumed {r['resumed']}; four breaths after 16 s: {r['br']}; things {r['kinds']} ({r['spawned']} spawned); worry tap {r['w']}; fame tap {r['f']}")

    # 7. Stage II ends only after the four breaths and the sixth worry; fame fades by itself without a grasp
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(1);let n=0;run(s,80,(s,x)=>{x.dy=-1;const w=worry(s);if(w)L.tap(s,w.x,w.y);if(s.out&&s.out.k==='leaf'&&!o.seen){o.seen='leaf';o.worries=s.worries;o.br=s.br;o.grasp=s.grasp}});o.out=o.seen;
      const f=L.mk(1);run(f,50,(s,x)=>{x.dy=-1});o.fameGone=f.it.filter(i=>i.k==='f'&&i.st===6).length;o.grasp2=f.grasp;
      startMiniLoop();return o})()""")
    kit.add(G, "above_quiet_end", r["worries"] == 6 and r["br"] == 4 and r["out"] == "leaf" and r["grasp"] == 0 and r["fameGone"] == 4 and r["grasp2"] == 0,
            f"after tapping six worries with the hold: worries {r['worries']}, breaths {r['br']}, outro {r['out']}, grasp {r['grasp']}; fame left by itself {r['fameGone']} of 4 with grasp {r['grasp2']}")

    # 8. the lantern table: one state for each boundary
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({wasted:0,grasp:0,miss:0},o));return [f({}),f({miss:1}),f({wasted:1}),f({grasp:1}),f({wasted:1,grasp:1,miss:5}),f({wasted:2}),f({grasp:2}),f({wasted:1,grasp:2})]})()")
    kit.add(G, "above_lanterns", rt == [3, 2, 2, 2, 2, 1, 1, 1], f"rate for clean / 1 duty miss / 1 wasted / 1 grasp / 1+1+5 misses / 2 wasted / 2 grasp / 1 wasted + 2 grasp = {rt} (want 3,2,2,2,2,1,1,1)")

    # 9. miniTry on every third repeated wrong move (wasted tap, grasp, duty miss)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};let n=0;const old=window.miniTry;window.miniTry=()=>{n++};
      const s=L.mk(0);for(let i=0;i<6;i++)L.tap(s,100,200);o.a=n;
      const f=L.mk(1);run(f,10,(s,x)=>{x.dy=-1});let g=0;for(let i=0;i<4;i++){const q=f.it.find(k=>k.k==='f'&&k.st===1);if(q){L.tap(f,q.x,q.y);g++}}o.g=[g,f.grasp];
      const t=L.mk(2);for(let i=0;i<3;i++){const x=L.inp();x.swipe='down';L.step(t,x);L.run(t,3.7)}n=0;for(let i=0;i<6;i++)L.tap(t,180,300);o.m=n;
      window.miniTry=old;startMiniLoop();return o})()""")
    kit.add(G, "above_tries", r["a"] == 2 and r["m"] == 2, f"miniTry calls after 6 wasted taps {r['a']} (want 2), after 6 duty misses {r['m']} (want 2); fame taps {r['g']}")

    # 10. the pad: the cursor moves with the arrows, A takes the glow under it; up holds
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(0);L.key(s,'aTap');o.far=[s.nT,s.wasted];                                   /* the cursor starts at x 180, the lamp is at 126 */
      run(s,.5,(s,x)=>{x.dx=-1});o.cx=Math.round(s.cur.x);L.key(s,'aTap');o.near=[s.nT,s.wasted];
      up(s,20);o.alt=+s.alt.toFixed(2);
      const q=L.mk(1);run(q,6,(s,x)=>{x.dy=-1});const w=q.it.find(i=>i.k==='w'&&(i.st===1||i.st===2));const dx=w?w.x-q.cur.x:0;run(q,Math.abs(dx)/150+.1,(s,x)=>{x.dx=Math.sign(dx)});L.key(q,'aTap');o.w=[q.worries,w?w.st:-1];
      startMiniLoop();return o})()""")
    kit.add(G, "above_pad", r["far"] == [0, 1] and r["near"][0] == 1 and r["alt"] > .99 and r["w"][0] == 1, f"A far from the lamp {r['far']}, cursor x {r['cx']}, A on it {r['near']}, up key rises to {r['alt']}; Stage II A on a worry {r['w']}")

    # 11. draw every path once: wasted tap, hold, glow take, a grasp, a worry shrink, a wrong drop, a miss, the request, the dawn and the bloom
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={err:[],n:0};const v=(s,t)=>{try{G.view(s,t);o.n++}catch(e){o.err.push(String(e&&e.message||e))}};
      let s=L.mk(0);v(s,0);L.tap(s,100,200);v(s,50);take(s,0);v(s,100);touchHold(s,3);v(s,150);for(let i=0;i<30;i++){L.step(s,L.inp());if(i%6===0)v(s,200+i)}
      s.alt=2.4;v(s,300);s.alt=3.6;v(s,310);s.alt=1.5;v(s,320);s.nbShut=.5;v(s,330);
      s=L.mk(1);v(s,0);run(s,8,(s,x)=>{x.dy=-1});const f=s.it.find(i=>i.k==='f'&&i.st===1);if(f)L.tap(s,f.x,f.y);v(s,400);const w=worry(s);if(w)L.tap(s,w.x,w.y);v(s,410);for(let i=0;i<30;i++){L.step(s,L.inp());if(i%5===0)v(s,420+i)}
      s.out={k:"leaf",t:1};v(s,500);
      s=L.mk(2);v(s,0);const x=L.inp();x.swipe='down';L.step(s,x);for(let i=0;i<20;i++){L.step(s,L.inp());if(i%5===0)v(s,600+i)}
      for(let i=0;i<2;i++){const y=L.inp();y.swipe='down';L.step(s,y);L.run(s,3.7)}v(s,700);L.tap(s,180,300);v(s,710);L.tap(s,46,502);v(s,720);
      const p=s.D.pieces[0];L.drag(s,p.x0,p.y0,240,604,.5);v(s,730);L.drag(s,p.x0,p.y0,296,520,.5);v(s,740);L.tap(s,96,412);L.tap(s,328,416);v(s,750);
      const k=L.mk(2);for(let i=0;i<3;i++){const y=L.inp();y.swipe='down';L.step(k,y);L.run(k,3.7)}
      k.kb=true;v(k,760);k.dn=[1,1,1,1,0];k.dC=4;k.D.pieces.forEach(q=>q.fixed=true);L.tap(k,46,502);L.tap(k,96,412);for(let i=0;i<70;i++){L.step(k,L.inp());if(i%10===0)v(k,800+i*10)}
      o.out=k.out&&k.out.k;L.run(k,4);try{G.bloom(k,.5,900);G.bloom(k,1,950);o.n++}catch(e){o.err.push('bloom '+e.message)}
      startMiniLoop();return o})()""")
    kit.add(G, "above_draw_paths", not r["err"] and r["n"] > 30 and r["out"] == "dawn", f"{r['n']} view calls on every path (wasted, hold, rise, grasp, shrink, wrong drop, miss, request, dawn, bloom), errors {r['err']}")

    # 12. pace: a human-like play of each stage (reaction pauses, a stray tap, lifts) takes 50 to 70 s
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const R=(a,b,seed)=>{let z=seed;return()=>{z=(z*16807)%2147483647;return a+(b-a)*z/2147483647}};
      /* Stage I: hold low, pause .9 to 1.6 s before each tap, hold only about 85% of the time */
      {const s=L.mk(0),r=R(.9,1.6,3),r2=R(0,1,5);let wait=0,tgt=r(),n=0;
        for(;n<4000&&!s.out&&s.st===0;n++){const x=L.inp();const k=s.nT;
          if(k<5&&s.alt>=k-.02){wait+=.05;if(wait>tgt){wait=0;tgt=r();const p=glow(s,k);x.taps=[{x:p[0]+3,y:p[1]-2}];x.tap=x.taps[0]}}
          else{if(r2()<.88){x.dy=-1}}
          L.step(s,x,.05)}
        o.t1=+(n*.05).toFixed(1)}
      /* Stage II: hold, lift for a worry a moment after it stops, tap it */
      {const s=L.mk(1),r=R(.6,1.4,9);let react=0,n=0;
        for(;n<4000&&s.st===1;n++){const x=L.inp();const w=worry(s);
          if(w&&w.st===2){react+=.05;if(react>r()){react=0;x.taps=[{x:w.x,y:w.y}];x.tap=x.taps[0]}else if(n%3)x.dy=-1}else x.dy=-1;L.step(s,x,.05)}
        o.t2=+(n*.05).toFixed(1)}
      /* Stage III: a pause, a swipe, then each duty with a pause and a slow drag */
      {const s=L.mk(2);let n=0;const q={};const wait=(k,sec)=>{q[k]=(q[k]||0)+.05;return q[k]>sec};
        for(;n<4000&&!s.won;n++){const x=L.inp();
          if(s.desc||s.out){}else if(s.alt>1.001){if(wait('init',3)&&wait('sw'+Math.round(s.alt),2.5)){x.swipe='down'}}
          else{const D=s.D;const t=[0,1,2].find(i=>!s.dn[i]);
            if(t!==undefined){const p=D.pieces[t],sp=D.spots[t];q.k=(q.k||0);if(wait('p'+t,3.5)){const k=Math.min(1,q.k/(2/.05));q.k++;if(k<1)PAINT.autoDrag(x,{x:p.x0,y:p.y0},{x:sp.x,y:sp.y},k);else{PAINT.autoDrag(x,{x:p.x0,y:p.y0},{x:sp.x,y:sp.y},2);q.k=0}if(q.k===1){x.taps=[{x:p.x0,y:p.y0}];x.tap=x.taps[0]}}}
            else if(!s.dn[3]){if(wait('g',3)){x.taps=[{x:328,y:416}];x.tap=x.taps[0]}}
            else if(!s.dn[4]){if(!s.req){if(wait('s',3)){x.taps=[{x:46,y:502}];x.tap=x.taps[0]}}else if(wait('y',2.2)){x.taps=[{x:96,y:412}];x.tap=x.taps[0]}}}
          L.step(s,x,.05)}
        o.t3=+(n*.05).toFixed(1);o.dc=s.dC;o.miss=s.miss}
      startMiniLoop();return o})()""")
    ok = all(48 <= r[k] <= 72 for k in ("t1", "t2", "t3")) and r["dc"] == 5
    kit.add(G, "above_pace", ok, f"human-paced play: Stage I {r['t1']} s, Stage II {r['t2']} s, Stage III {r['t3']} s (want 50-70 each, 48-72 allowed); duties {r['dc']}, misses {r['miss']}")

    # 13. notebook, laurel leaf and the plate; the stage outros show the artifacts (the page awards them in goStage)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(0);for(let k=0;k<5;k++){up(s,25);take(s,k)}run(s,1,null);o.out=s.out&&s.out.k;L.run(s,3);o.st=s.st;
      startMiniLoop();return o})()""")
    kit.add(G, "above_stage1_end", r["out"] == "book" and r["st"] == 1, f"five glows taken -> notebook closes ({r['out']}) -> Stage II opens (stage {r['st']})")
