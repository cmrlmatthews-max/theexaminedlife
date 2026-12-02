# Sisyphus's Hill (sisyphus): rule checks for the painted-game harness (tools/PAINT-KIT.md). Fresh states from __G.mk, driven with step/tap/key only.

HELP = """const L=__G;
const circ=(s,n,dir,r,cy)=>{r=r||40;cy=cy==null?520:cy;let a=s.__a||0;for(let i=0;i<n;i++){a+=dir*.4;const x=180+r*Math.cos(a),y=cy+r*Math.sin(a),inp=L.inp();inp.down={x,y};inp.drag={x,y,dx:0,dy:0};inp.fingers=1;L.step(s,inp)}s.__a=a;L.step(s)};
const hold=(s,n,x,y)=>{for(let i=0;i<n;i++){const inp=L.inp();inp.down={x:x||180,y:y||500};inp.fingers=1;L.step(s,inp)}};
const keyf=(s,k)=>{const i=L.inp();i[k]=true;L.step(s,i)};"""

async def run(kit, b, pg, G):
    # 1. the defining rule: in Stage II a moment opens only at walking speed below 15 units/s
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(1);s.u=.86;s.hT=2;hold(s,10);o.fastO=s.mm[0].o;o.fastSpd=s.spd;
      s=L.mk(1);s.u=.86;L.run(s,1.7);o.stillO=s.mm[0].o;
      s=L.mk(1);s.u=.86;hold(s,20);o.slowSpd=s.spd;o.slowO=s.mm[0].o;
      const at=(sp)=>{const q=L.mk(1);q.u=.86;let mx=0;for(let i=0;i<40;i++){q.hT=sp/10-.05;const inp=L.inp();inp.down={x:180,y:500};L.step(q,inp);mx=Math.max(mx,q.spd)}return {o:q.mm[0].o,spd:mx}};
      o.s14=at(14);o.s16=at(16);o.s149=at(14.9);o.s151=at(15.1);
      s=L.mk(1);s.u=.86;s.mm[0].o=.9;s.mm[0].v=1;const m=s.mm[0];L.tap(s,m.x,m.y);o.half=s.noticed;
      s=L.mk(1);s.u=.86;L.run(s,1.6);const m2=s.mm[0];L.tap(s,m2.x,m2.y);o.full=s.noticed;startMiniLoop();return o})()""")
    kit.add(G, "rules_sisyphus", r["fastO"] == 0 and r["fastSpd"] >= 15 and r["stillO"] == 1 and r["slowSpd"] < 15 and r["slowO"] > 0.5 and abs(r["s14"]["spd"] - 14) < 0.01 and r["s14"]["o"] == 1 and r["s16"]["o"] == 0 and r["s149"]["o"] == 1 and r["s151"]["o"] == 0 and r["half"] == 0 and r["full"] == 1,
            f"limit 15: speed 14 opened ({r['s14']['o']}), 14.9 opened, 15.1 stayed shut ({r['s151']['o']}), 16 stayed shut ({r['s16']['o']}); a moment open to .9 cannot be tapped ({r['half']}), a full one can ({r['full']}); at speed >= 15 the moment stayed shut ({r['fastO']} at {r['fastSpd']:.1f}); standing it opened ({r['stillO']}); a slow hold (speed {r['slowSpd']:.1f}) opened it to {r['slowO']:.2f}; {r}")
    # 2. the boulder holds still for 1.5 s after the last push, then slips
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);circ(s,40,1);const p0=s.p,t0=s.t,pu=s.pushes;
      L.run(s,Math.max(0,1.5-s.hold-.07));const p1=s.p;L.run(s,3);const p2=s.p;startMiniLoop();return {p0,p1,p2,pu,since:s.hold}})()""")
    kit.add(G, "sisyphus_hold", r["pu"] > 4 and abs(r["p1"] - r["p0"]) < 1e-9 and r["p2"] < r["p0"] - 0.02,
            f"after {r['pu']} pushes: p {r['p0']:.4f}; 1.4 s later {r['p1']:.4f} (no slip); 3.9 s later {r['p2']:.4f} (slipping)")
    # 3. the top in Stage III always ends the stage, whatever the smile meter shows
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o=[];for(const sm of [0,11,22]){const s=L.mk(2);s.smile=sm;s.p=.99;s.hi=.99;let i=0;while(!s.out&&i<100){circ(s,12,1);i++}
      const k=s.out&&s.out.k;let w=null;for(let j=0;j<200&&w!=='win';j++)w=L.step(s);o.push({sm,k,w,sit:s.sit,ball:s.ball2})}startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_top_ends", all(x["k"] == "top" and x["w"] == "win" and x["sit"] == 1 and x["ball"] == 1 for x in r), f"smile 0 / 11 / 22: {r}")
    # 4. lantern table
    rt = await pg.evaluate("(()=>{const g=__G.g,f=m=>g.rate({missed:m});return [f(0),f(1),f(2),f(3),f(9)]})()")
    kit.add(G, "sisyphus_lanterns", rt == [3, 2, 2, 1, 1], f"rate for missed 0/1/2/3/9 = {rt} (want 3,2,2,1,1)")
    # 5. circling: a quarter turn is a push, either way; the upper half and straight drags push nothing
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);circ(s,16,1);o.cw=s.pushes;s=L.mk(0);circ(s,16,-1);o.ccw=s.pushes;s=L.mk(0);circ(s,40,1,40,250);o.up=s.pushes;
      s=L.mk(0);for(let i=0;i<30;i++){const inp=L.inp();inp.down={x:60+i*8,y:520};inp.fingers=1;L.step(s,inp)}o.line=s.pushes;
      s=L.mk(0);const p=s.p;circ(s,8,1);o.dp=+(s.p-p).toFixed(4);o.n=s.pushes;startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_push", 3 <= r["cw"] <= 5 and 3 <= r["ccw"] <= 5 and r["up"] == 0 and r["line"] == 0 and abs(r["dp"] - r["n"] * 0.0035) < 1e-6,
            f"one turn clockwise {r['cw']}, anticlockwise {r['ccw']} pushes; upper half {r['up']}; straight line {r['line']}; progress {r['dp']} for {r['n']} pushes")
    # 6. mash guard: more than 8 pushes in 1 s add nothing
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);let a=0;const ts=[];for(let i=0;i<60;i++){a+=.9;const x=180+40*Math.cos(a),y=520+40*Math.sin(a),inp=L.inp();inp.down={x,y};inp.fingers=1;const n0=s.pushes;L.step(s,inp);if(s.pushes>n0)ts.push(s.t)}
      let mx=0;for(let i=0;i<ts.length;i++){let c=0;for(const t of ts)if(t>=ts[i]&&t<ts[i]+1)c++;mx=Math.max(mx,c)}startMiniLoop();return {n:s.pushes,mx}})()""")
    kit.add(G, "sisyphus_mash", r["mx"] <= 8 and r["n"] >= 8, f"3 s of very fast circling gave {r['n']} pushes, at most {r['mx']} in any second")
    # 7. keys: arrow keys in turn around the circle push; Z notices the lowest moment
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);for(const k of ['rTap','dTap','lTap','uTap','rTap','rTap'])keyf(s,k);o.cw=s.pushes;
      s=L.mk(0);for(const k of ['rTap','uTap','lTap','dTap'])keyf(s,k);o.ccw=s.pushes;
      s=L.mk(0);for(const k of ['rTap','lTap','rTap'])keyf(s,k);o.back=s.pushes;
      s=L.mk(0);const a=s.mm[0],b=s.mm[1];Object.assign(a,{on:true,state:0,x:100,y:200,ly:500,u:.3,kind:'flower'});Object.assign(b,{on:true,state:0,x:200,y:300,ly:600,u:.5,kind:'boat'});
      keyf(s,'aTap');o.z=[a.state,b.state,s.smile];
      s=L.mk(0);const a2=s.mm[0];Object.assign(a2,{on:true,state:0,x:100,y:200,ly:500,u:.3,kind:'flower'});s.nSp=1;keyf(s,'rTap');keyf(s,'dTap');keyf(s,'aTap');o.gate=[s.pushes,a2.state];L.run(s,.3);keyf(s,'aTap');o.gate2=a2.state;
      s=L.mk(0);const a3=s.mm[0];Object.assign(a3,{on:true,state:0,x:100,y:200,ly:500,u:.3,kind:'flower'});s.nSp=1;{const i=L.inp();i.a=true;i.b=true;for(let k=0;k<5;k++)L.step(s,i)}o.held=a3.state;startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_keys", r["cw"] == 4 and r["ccw"] == 3 and r["back"] == 0 and r["z"] == [0, 1, 1] and r["gate"] == [1, 0] and r["gate2"] == 1 and r["held"] == 0, f"keys in turn clockwise {r['cw']} (want 4), anticlockwise {r['ccw']} (want 3), back and forth {r['back']} (want 0); Z took the lowest moment {r['z']}; Z right after a push did nothing {r['gate']}, 0.3 s later it noticed ({r['gate2']}); a held A/B never notices ({r['held']})")
    # 8. slip: .03 of the path a second, never below .12 under the best
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);s.p=.5;s.hi=.5;s.hold=0;L.run(s,3.5);const a=s.p;L.run(s,30);const b=s.p;startMiniLoop();return {a,b}})()""")
    kit.add(G, "sisyphus_slip", abs(r["a"] - 0.44) < 0.004 and abs(r["b"] - 0.38) < 1e-6, f"2 s of slip (after the 1.5 s hold) from .5 -> {r['a']:.4f} (want .44); long wait ends at {r['b']:.4f} (want .38, never the bottom)")
    # 9. moments: a set order, one every 6 s; unnoticed ones reaching the path count as missed; a tap must be within 17 units
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);L.run(s,1.9);o.n0=s.nSp;L.run(s,.3);o.n1=s.nSp;o.k0=s.mm[0].kind;L.run(s,5.9);o.n2=s.nSp;o.k1=s.mm[1].kind;L.run(s,6);o.n3=s.nSp;o.k2=s.mm[2].kind;
      s=L.mk(0);L.run(s,45);o.missed=s.missed;o.st=s.mm[0].state;
      s=L.mk(0);L.run(s,2.1);const m=s.mm[0];L.tap(s,m.x+20,m.y);o.far=s.noticed;L.tap(s,m.x+10,m.y+13);o.near=[s.noticed,s.smile,s.lants.length,m.state];
      L.tap(s,180,300);o.nothing=s.noticed;startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_moments", r["n0"] == 0 and r["n1"] == 1 and r["k0"] == "flower" and r["n2"] == 2 and r["k1"] == "boat" and r["n3"] == 3 and r["k2"] == "bird" and r["missed"] >= 4 and r["st"] == 2
            and r["far"] == 0 and r["near"] == [1, 1, 1, 1] and r["nothing"] == 1, f"{r}")
    # 10. Stage I ends at 92%: wobble, roll back to the foot, the notebook, then Stage II
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);s.p=.9;s.hi=.9;let i=0;while(!s.out&&i<100){circ(s,12,1);i++}
      const o={k:s.out&&s.out.k,p:+s.p.toFixed(3)};let g=0;while(s.out&&s.out.t<2.1&&g<200){L.step(s);g++}o.pr=s.p;o.nb=+s.nb.toFixed(2);L.run(s,2);o.st=s.st;o.out=s.out;o.p2=s.p;startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_wobble", r["k"] == "roll" and r["p"] >= 0.92 and abs(r["pr"] - 0.1) < 1e-6 and r["nb"] > 0.3 and r["st"] == 1 and r["out"] is None, f"{r}")
    # 11. Stage II: speed grows with the hold, lifting stops, rushing past misses, an open moment counts twice, the foot ends the stage
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(1);hold(s,20);o.s1=s.spd;hold(s,40);o.s3=s.spd;const u=s.u;L.step(s);o.stop=[s.spd,u===s.u];L.run(s,1);o.still=u===s.u;
      s=L.mk(1);for(let i=0;i<900&&s.st===1;i++)hold(s,1);o.rush=[s.missed,s.smile,s.st];
      s=L.mk(1);s.u=.86;L.run(s,1.7);const m=s.mm[0];L.tap(s,m.x,m.y);o.two=[s.smile,s.noticed];
      s=L.mk(1);s.u=.17;hold(s,40);o.end=[s.out&&s.out.k];L.run(s,3);o.next=s.st;startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_walk", abs(r["s1"] - 10) < 0.6 and abs(r["s3"] - 30) < 0.01 and r["stop"] == [0, True] and r["still"] and r["rush"][0] == 6 and r["rush"][1] == 0 and r["two"] == [2, 1] and r["end"] == ["chip"] and r["next"] == 2,
            f"{r}")
    # 12. Stage III: the ball bounces toward you twice; a tap sends it back (a moment); unsent it counts as missed
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(2);s.stT=10.98;L.step(s);o.made=!!s.ball;for(let i=0;i<14;i++)L.step(s);const b=s.ball;L.tap(s,b.x,b.y);o.back=[s.noticed,s.smile,s.ball&&s.ball.ph,s.shout>0,s.missed];
      s=L.mk(2);s.stT=10.98;L.run(s,3);o.miss=s.missed;o.gone=!s.ball;
      s=L.mk(2);s.stT=19.98;s.bN=1;L.step(s);o.second=!!s.ball&&s.bN===2;startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_ball", r["made"] and r["back"] == [1, 1, 1, True, 0] and r["miss"] == 1 and r["gone"] and r["second"], f"{r}")

    # circles, not scribbles: a zigzag (sharp corners, or gentle alternating turns) gives almost no pushes
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};const run=pts=>{const s=L.mk(0);for(const p of pts){const inp=L.inp();inp.down={x:p[0],y:p[1]};inp.fingers=1;L.step(s,inp)}return s.pushes};
      let pts=[],x=180,y=520,a=0;for(let i=0;i<40;i++){a+=(i%2?1:-1)*1.75;x+=20*Math.cos(a);y+=20*Math.sin(a);pts.push([x,y])}o.sharp=run(pts);
      pts=[];x=120;y=520;for(let i=0;i<60;i++){a=(i%2?.7:-.7);x+=14*Math.cos(a)*(i%4<2?1:1);y+=14*Math.sin(a)+(i%2?1:-1);pts.push([x%240+60,y]);}o.gentle=run(pts);
      pts=[];for(let i=0;i<40;i++){pts.push([100+(i%2)*80,520+(i%4<2?0:30)])}o.box=run(pts);
      pts=[];for(let i=0;i<40;i++)pts.push([180+40*Math.cos(i*.4),520+40*Math.sin(i*.4)]);o.circle=run(pts);startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_zigzag", r["sharp"] <= 1 and r["gentle"] <= 1 and r["box"] <= 1 and r["circle"] >= 8, f"zigzag with 100-degree corners {r['sharp']} pushes, gentle alternating wiggle {r['gentle']}, back-and-forth {r['box']}; a real circle gives {r['circle']}")
    # exact moment counts in each stage: 5 / 6 / 5 (3 falling + 2 balls)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);L.run(s,60);o.s1=[s.mm.length,s.nSp,s.missed,s.noticed];
      s=L.mk(1);o.s2=[s.mm.length];s=L.mk(2);L.run(s,50);o.s3=[s.mm.length,s.nSp,s.bN,s.missed];startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_counts", r["s1"] == [5, 5, 5, 0] and r["s2"] == [6] and r["s3"] == [3, 3, 2, 5], f"Stage I moments (made, spawned, missed, noticed) {r['s1']}; Stage II {r['s2']}; Stage III (falling made, spawned, balls, missed) {r['s3']}")
    # stage length: a paced play (5 pushes a second, a 1.5 s stop to tap each moment) takes 50 to 75 s in Stages I and III
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o=[];
      for(const st of [0,2]){const s=L.mk(st);let a=0,stop=0,tapped=new Set(),g=0;
        while(!s.out&&g<3000){g++;
          if(stop>0){stop--;const inp=L.inp();if(stop===22){let tg=null;for(const m of s.mm)if(m.on&&m.state===0&&!tapped.has(m)){tg=m;tapped.add(m);break}
              if(tg){const i2=L.inp();i2.tap={x:tg.x,y:tg.y};i2.taps=[i2.tap];L.step(s,i2);continue}
              const b=s.ball;if(b&&b.ph===0&&b.k>.1){const i2=L.inp();i2.tap={x:b.x,y:b.y};i2.taps=[i2.tap];L.step(s,i2);continue}}
            L.step(s,inp);continue}
          let need=false;for(const m of s.mm)if(m.on&&m.state===0&&!tapped.has(m))need=true;const b=s.ball;if(b&&b.ph===0&&!b.seen){need=true;b.seen=1}
          if(need){stop=30;a=0;continue}
          a+=.4;const x=180+40*Math.cos(a),y=520+40*Math.sin(a),inp=L.inp();inp.down={x,y};inp.fingers=1;L.step(s,inp)}
        o.push(+s.stT.toFixed(1))}startMiniLoop();return o})()""")
    kit.add(G, "sisyphus_stage_length", all(50 <= x <= 75 for x in r), f"paced play reaches the end of Stage I at {r[0]} s and Stage III at {r[1]} s (want 50 to 75)")
