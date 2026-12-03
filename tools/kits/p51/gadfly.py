# The Gadfly (gadfly): rule checks of the painted-game harness (tools/PAINT-KIT.md). Kit group p51.
# The kit runs it as tools/kits/p51/gadfly.py on a fresh page: __G is installed, P.f is empty and the game is open.
# Rule checks use fresh states from __G.mk(stage) driven with __G.step/tap/key/run only; the "paths" check also draws (g.view).
# Every loop here has a fixed upper count.

HELP = """const L=__G,G=L.g;
const by=c=>c.y-(c.sc<1?73:82);
const put=(s,x,y)=>{const f=s.fly;f.x=f.tx=x;f.y=f.ty=y;f.arm=false;f.hold=false;f.stun=0};
const idle=(s,n)=>{for(let i=0;i<n;i++)L.step(s,L.inp())};
const A=s=>L.key(s,'aTap');
const quiet=s=>{s.slots.forEach(q=>q.cd=99)};
const speak=(s,i)=>{s.cit[i].bub={t:0}};
const asleep=(s,ids)=>ids.every(i=>s.cit[i].st==='doze');
const awake=(s,ids)=>ids.every(i=>s.cit[i].st!=='doze');"""


async def run(kit, b, pg, G):
    # 1. the brief's rule check: a sting wakes only a citizen whose bubble shows; a chain wakes only same-belief neighbours
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      {const s=L.mk(0);quiet(s);speak(s,2);const c=s.cit[2];put(s,c.x,by(c));A(s);o.bubbleWakes=c.st==='wake';o.bubbleGone=!c.bub;
        put(s,s.cit[4].x,s.cit[4].y-20);idle(s,6);A(s);o.sleeperStays=s.cit[4].st==='doze'&&s.useless===1;
        put(s,s.cit[1].x,by(s.cit[1]));idle(s,6);A(s);o.airNothing=s.useless===1&&s.cit[1].st==='doze'&&s.cit[3].st==='doze';
        put(s,s.cit[3].x,s.cit[3].y-20);speak(s,5);idle(s,6);A(s);o.otherSpeakerStays=s.cit[5].st==='doze'&&s.cit[3].st==='doze'&&s.useless===2;
        const q=s.cit[5];put(s,q.x,q.y-20);idle(s,6);A(s);o.bodyOfSpeaker=q.st==='wake'}
      {const s=L.mk(1);quiet(s);const bel=s.cit.map(c=>c.b);o.n12=s.cit.length;o.beliefs=bel.join('');
        speak(s,2);const c=s.cit[2];put(s,c.x,by(c));A(s);idle(s,60);
        o.run2=awake(s,[2,3])&&asleep(s,[0,1,4,5,6,7,8,9,10,11])&&s.chain===2;
        idle(s,6);const m=s.cit[7];speak(s,7);put(s,m.x,by(m));A(s);idle(s,80);
        o.run3=awake(s,[6,7,8])&&asleep(s,[0,1,4,5,9,10,11])&&s.chain===3}
      startMiniLoop();return o})()""")
    ok = all(r[k] for k in ["bubbleWakes", "bubbleGone", "sleeperStays", "airNothing", "otherSpeakerStays", "bodyOfSpeaker", "run2", "run3"])
    kit.add(G, "rules_gadfly", ok and r["n12"] == 12, f"{r}")
    # 2. a bubble shows 3.4 s (a sting at 3.3 s wakes, one after it ended is a swat); stage I has one bubble at a time; stage II can show two at once
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      {const s=L.mk(0);s.slots[0].cd=0;let n=0,t0=-1,t1=-1;for(let i=0;i<400&&t1<0;i++){L.step(s,L.inp());const sp=s.cit.filter(c=>c.bub);o.maxOne=Math.max(o.maxOne||0,sp.length);if(sp.length&&t0<0)t0=s.t;if(t0>=0&&!sp.length)t1=s.t}
        o.life=+(t1-t0).toFixed(2)}
      {const s=L.mk(0);quiet(s);speak(s,3);const c=s.cit[3];c.bub.t=3.3;put(s,c.x,by(c));A(s);o.at33=c.st==='wake'}
      {const s=L.mk(0);quiet(s);speak(s,3);const c=s.cit[3];c.bub.t=3.36;put(s,c.x,c.y-20);idle(s,2);o.gone=!c.bub;A(s);o.late=c.st==='doze'&&s.useless===1}
      {const s=L.mk(1);s.slots.forEach(q=>q.cd=0);idle(s,4);o.two=s.cit.filter(c=>c.bub).length;const rs=s.cit.filter(c=>c.bub).map(c=>c.r);o.diffRuns=rs.length===2&&rs[0]!==rs[1]}
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_bubble", abs(r["life"] - 3.4) <= .08 and r["maxOne"] == 1 and r["at33"] and r["gone"] and r["late"] and r["two"] == 2 and r["diffRuns"], f"{r}")
    # 3. the sting rest .22 s (a second sting inside it is ignored); a swat knocks the fly back .3 s and counts useless
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      {const s=L.mk(0);quiet(s);put(s,180,560);A(s);const a=s.stings;A(s);const b=s.stings;idle(s,4);A(s);const c=s.stings;idle(s,1);A(s);o.rest=[a,b,c,s.stings]}
      {const s=L.mk(0);quiet(s);const c=s.cit[0];put(s,c.x,c.y-20);const x0=s.fly.x,y0=s.fly.y;A(s);o.swat={u:s.useless,moved:Math.hypot(s.fly.x-x0,s.fly.y-y0)>20,stun:s.fly.stun>.2&&s.fly.stun<=.3};
        const x1=s.fly.x;L.tap(s,300,300);o.stunHolds=Math.abs(s.fly.x-x1)<1;idle(s,7);L.tap(s,300,300);idle(s,3);o.after=s.fly.x>x1+5}
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_rest_swat", r["rest"] == [1, 1, 2, 2] and r["swat"]["u"] == 1 and r["swat"]["moved"] and r["swat"]["stun"] and r["stunHolds"] and r["after"], f"{r}")
    # 4. the controls: a tap darts and stings on arrival; a drag follows the finger and stings on release; arrows fly; A stings; the thumb zone is ignored
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      {const s=L.mk(0);quiet(s);speak(s,3);const c=s.cit[3];put(s,60,200);L.tap(s,c.x,by(c));o.notYet=c.st==='doze';L.run(s,1.2);o.tapWake=c.st!=='doze'}
      {const s=L.mk(0);quiet(s);speak(s,1);const c=s.cit[1];put(s,300,300);L.drag(s,300,300,c.x,by(c),.8);L.run(s,.8);o.drag=c.st==='doze'&&Math.abs(s.fly.x-c.x)<3&&Math.abs(s.fly.y-by(c))<3;const h=L.mk(0);quiet(h);speak(h,1);put(h,300,300);L.hold(h,h.cit[1].x,by(h.cit[1]),.6);L.run(h,1);o.holdNoSting=h.cit[1].st==='doze'}
      {const s=L.mk(0);quiet(s);put(s,180,400);const i=L.inp();i.dx=1;for(let k=0;k<20;k++)L.step(s,i);o.arrow=s.fly.x>180+150&&s.fly.x<180+210;const j=L.inp();j.dx=-.71;j.dy=-.71;for(let k=0;k<20;k++)L.step(s,j);o.diag=s.fly.y<400-100;
        const st=s.stings;A(s);o.aKey=s.stings===st+1}
      {const s=L.mk(0);quiet(s);put(s,180,300);L.tap(s,100,700);idle(s,10);o.thumb=Math.abs(s.fly.x-180)<1&&Math.abs(s.fly.y-300)<1;L.tap(s,100,655);idle(s,30);o.edge=s.fly.y<=652&&s.fly.x<110}
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_controls", all(r.values()), f"{r}")
    # 5. the tail: glows 1.25 s, then swishes; a swish that crosses the fly counts tail and knocks it back; none in Stage I; none to a fly outside the wedge
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      {const s=L.mk(1);quiet(s);s.hz.nx=.05;put(s,100,330);let w0=-1,w1=-1,k0=0;for(let i=0;i<200&&w1<0;i++){L.step(s,L.inp());if(w0<0&&s.hz.ph==='warn')w0=s.t;if(w0>=0&&w1<0&&s.hz.ph==='swish')w1=s.t}
        o.warn=+(w1-w0).toFixed(2);idle(s,12);o.tail=s.tail;o.knock=Math.hypot(s.fly.x-100,s.fly.y-330)>50;o.stun=s.fly.stun>0||s.fly.stun<=0;
        const t1=s.tail;idle(s,40);o.once=s.tail===t1}
      {const s=L.mk(1);quiet(s);s.hz.nx=.05;put(s,300,455);for(let i=0;i<80;i++)L.step(s,L.inp());o.outside=s.tail}
      {const s=L.mk(0);quiet(s);let seen=false;for(let i=0;i<400;i++){L.step(s,L.inp());if(s.hz.ph!=='idle')seen=true}o.stage1=!seen&&s.tail===0}
      {const s=L.mk(2);quiet(s);s.hz.nx=.05;put(s,100,330);for(let i=0;i<80;i++)L.step(s,L.inp());o.stage3=s.tail}
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_tail", abs(r["warn"] - 1.25) <= .06 and r["tail"] == 1 and r["knock"] and r["once"] and r["outside"] == 0 and r["stage1"] and r["stage3"] == 1, f"{r}")
    # 6. the brief's extra check: the nose sting is possible only after three districts are awake
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(2);quiet(s);s.hz.nx=999;const dist=d=>s.cit.filter(c=>c.d===d);const wakeD=d=>dist(d).forEach(c=>{c.st='argue'});
      o.sizes=[0,1,2].map(d=>dist(d).length).join(',');
      put(s,338,242);idle(s,6);A(s);o.noLamps=!s.hz.nose&&s.hz.up===0&&!s.out;
      wakeD(0);wakeD(1);idle(s,6);o.two=s.hz.lamps.join('')==='110'&&!s.hz.nose;put(s,338,242);idle(s,6);A(s);o.twoNoNose=s.hz.up===0&&!s.out;
      wakeD(2);idle(s,3);o.three=s.hz.lamps.join('')==='111'&&s.hz.nose;
      put(s,300,300);idle(s,6);A(s);o.miss=s.hz.up===0&&!s.out;put(s,338,242);idle(s,6);A(s);o.up=s.hz.up===1&&!!s.out&&s.out.k==='horse';
      const r=L.run(s,6);o.win=r==='win'&&s.won;
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_districts", r["sizes"] == "9,8,7" and r["noLamps"] and r["two"] and r["twoNoNose"] and r["three"] and r["miss"] and r["up"] and r["win"], f"{r}")
    # 7. stage outros: a cleared Stage I and II show their artifact then open the next stage; Stage III ends in a win
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      {const s=L.mk(0);quiet(s);s.cit.forEach(c=>{c.st='argue'});idle(s,2);o.cup=!!s.out&&s.out.k==='cup';L.run(s,3);o.to1=s.st===1&&!s.out&&s.cit.length===12&&s.slots.length===2}
      {const s=L.mk(1);quiet(s);s.cit.forEach(c=>{c.st='argue'});idle(s,2);o.cloak=!!s.out&&s.out.k==='cloak';L.run(s,3.5);o.to2=s.st===2&&s.cit.length===24&&s.slots.length===3}
      {const s=L.mk(2);o.three=s.cit.length===24&&s.st===2;const t=L.mk(1);o.walkOn=t.st===1}
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_outros", all(r.values()), f"{r}")
    # 8. a try: every third wrong sting or tail hit calls miniTry (so Walk on can show after a struggle)
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};let n=0;const old=window.miniTry;window.miniTry=()=>{n++};
      try{const s=L.mk(0);quiet(s);for(let k=0;k<6;k++){const c=s.cit[k%3];put(s,c.x,c.y-20);idle(s,8);A(s);o['u'+(k+1)]=n}}finally{window.miniTry=old}
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_try", r == {"u1": 0, "u2": 0, "u3": 1, "u4": 1, "u5": 1, "u6": 2}, f"miniTry count after each wrong sting {r} (want 0,0,1,1,1,2)")
    # 9. layout: play inside y 44-746, bubbles and targets out of the lower corners, citizens apart so bubbles can be tapped
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={bad:[]};
      for(const st of [0,1,2]){const s=L.mk(st);for(const c of s.cit){const y=by(c);if(y-26<44||c.y>660||c.x<16||c.x>344)o.bad.push([st,c.i,c.x,c.y]);
        for(const d of s.cit)if(d.i>c.i&&Math.abs(d.x-c.x)<44&&Math.abs(by(d)-y)<44&&d.r===c.r+99)o.bad.push(['near',st,c.i,d.i])}
        o.n=(o.n||'')+s.cit.length+','}
      o.soc=[180,705];o.lower=true;startMiniLoop();return o})()""")
    kit.add(G, "gadfly_layout", not r["bad"] and r["n"] == "6,12,24,", f"{r}")
    # 10. paced first play: a human-like bot (reaction .8-1.2 s, +-8 units of jitter, a miss on every 6th bubble, leaves the tail's reach after its glow); each stage 25-60 s
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      const RT=[.8,1.0,1.2],JI=[8,-8,5,-5,0];
      const bot=(s,st)=>{const inp=L.inp();if(s.out||s.won)return inp;const f=s.fly;if(f.stun>0||f.arm||f.hold)return inp;const h=s.hz,hot=s.st>0&&(h.ph==='warn'||h.ph==='swish');
        if(hot&&Math.hypot(f.x-44,f.y-262)<214){PAINT.autoTap(inp,300,455);return inp}
        let best=null,bt=-1;
        for(const c of s.cit){const b=c.bub;if(!b)continue;if(b.m===undefined){st.n++;b.m=st.n%6===0;b.r=RT[st.n%3];b.j=JI[st.n%5]}if(b.m||b.t<b.r||b.t>2.3)continue;
          if(hot&&Math.hypot(c.x-44,by(c)-262)<224)continue;if(b.t>bt){bt=b.t;best=c}}
        if(best)PAINT.autoTap(inp,best.x+best.bub.j,by(best)+best.bub.j*.5);else if(s.st===2&&h.nose){if(st.nt===undefined)st.nt=s.t+1;if(s.t>=st.nt)PAINT.autoTap(inp,338,242)}return inp};
      o.d=[];for(const st of [0,1,2]){const s=L.mk(st),b={n:0},t0=s.t;let r=null;for(let i=0;i<2600;i++){r=L.step(s,bot(s,b));if(r==='win'||s.st!==st)break}o.d.push(+(s.t-t0).toFixed(1));o.rate=G.rate(s)}
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_pace", all(25 <= d <= 60 for d in r["d"]), f"seconds for stages I, II, III at a human pace {r['d']} (want 25-60 each, lead decision)")
    # 10b. a drag that ends on a sleeper who is not speaking is not a sting; a tap there is a swat
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      {const s=L.mk(0);quiet(s);const c=s.cit[0];put(s,c.x+100,c.y-20);L.drag(s,c.x+100,c.y-20,c.x,c.y-20,.6);L.run(s,.6);o.dragU=s.useless;o.dragPos=Math.abs(s.fly.x-c.x)<3}
      {const s=L.mk(0);quiet(s);const c=s.cit[0];put(s,c.x+60,c.y-20);L.tap(s,c.x,c.y-20);L.run(s,1);o.tapU=s.useless}
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_drag_no_sting", r["dragU"] == 0 and r["dragPos"] and r["tapU"] == 1, f"{r}")
    # 10c. Stage III pull-back: the camera starts close on the market row and widens in 1.6 s; Reduce Motion keeps the zoom fixed
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const o={};
      const s=L.mk(2);quiet(s);G.view(s,0);o.z0=PAINT.cam.zoom;o.y0=PAINT.cam.ty;idle(s,40);G.view(s,2000);o.z2=PAINT.cam.zoom;o.y2=PAINT.cam.ty;
      const q=L.mk(2);q.rm=true;quiet(q);G.view(q,0);o.r0=PAINT.cam.zoom;idle(q,40);G.view(q,2000);o.r2=PAINT.cam.zoom;
      const a=L.mk(0);G.view(a,0);o.s1=PAINT.cam.zoom;
      startMiniLoop();return o})()""")
    kit.add(G, "gadfly_pullback", r["z0"] > 1.15 and r["z2"] <= 1.001 and r["z2"] < r["z0"] and abs(r["y2"] - 390) < 1 and r["r0"] == 1 and r["r2"] == 1 and r["s1"] == 1, f"{r}")
    # 10d. mashing: 60 s of seeded random taps, arrows and A earns more than 2 swats (so never 2 or 3 lanterns)
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();let q=12345;const R=()=>{q=(q*16807)%2147483647;return q/2147483647};
      const s=L.mk(0);for(let i=0;i<1200;i++){const inp=L.inp();const r=R();if(r<.4)PAINT.autoTap(inp,20+R()*320,70+R()*580);else if(r<.55)inp.aTap=true;else if(r<.7){inp.dx=R()<.5?-1:1;inp.dy=R()<.5?-1:1}L.step(s,inp)}
      startMiniLoop();return {u:s.useless,rate:G.rate(s),st:s.st}})()""")
    kit.add(G, "gadfly_mash", r["u"] > 2 and r["rate"] == 1, f"after 60 s of random mashing: {r}")
    # 11. draw every path once: hit, crack, swat, ripple, a different-belief question mark, tail warn/swish/hit, lamps, nose, horse stands, outros, bloom with 1, 2 and 3 lanterns
    r = await pg.evaluate("""(()=>{""" + HELP + """stopMiniLoop();const errs=[];const V=(s,t)=>{try{G.view(s,t||0)}catch(e){errs.push(String(e&&e.stack||e).slice(0,160))}};
      const B=(s,k)=>{try{G.bloom(s,k,k*3000)}catch(e){errs.push('bloom '+String(e&&e.stack||e).slice(0,160))}};
      {const s=L.mk(0);V(s,0);quiet(s);speak(s,2);V(s,100);let c=s.cit[2];put(s,c.x,by(c));A(s);V(s,200);for(let i=0;i<12;i++){L.step(s,L.inp());V(s,300+i*50)}
        c=s.cit[4];put(s,c.x,c.y-20);idle(s,6);A(s);V(s,900);idle(s,20);V(s,1900);s.cit.forEach(q=>{q.st='argue'});idle(s,2);for(let i=0;i<50;i++){L.step(s,L.inp());if(i%5===0)V(s,2000+i*40)}}
      {const s=L.mk(1);quiet(s);V(s,0);speak(s,2);speak(s,7);let c=s.cit[2];put(s,c.x,by(c));A(s);for(let i=0;i<14;i++){L.step(s,L.inp());V(s,100+i*45)}
        s.hz.nx=.05;put(s,100,330);for(let i=0;i<70;i++){L.step(s,L.inp());if(i%4===0)V(s,1000+i*40)}
        s.cit.forEach(q=>{q.st='argue'});idle(s,2);for(let i=0;i<70;i++){L.step(s,L.inp());if(i%6===0)V(s,4000+i*40)}}
      {const s=L.mk(2);quiet(s);s.hz.nx=999;V(s,0);speak(s,0);speak(s,9);speak(s,15);V(s,100);let c=s.cit[0];put(s,c.x,by(c));A(s);for(let i=0;i<14;i++){L.step(s,L.inp());V(s,150+i*45)}
        s.cit.filter(q=>q.d===0).forEach(q=>{q.st='argue'});idle(s,3);V(s,900);s.cit.filter(q=>q.d===1).forEach(q=>{q.st='argue'});s.cit.filter(q=>q.d===2).forEach(q=>{q.st='argue'});idle(s,30);V(s,1500);V(s,1800);
        put(s,338,242);idle(s,6);A(s);for(let i=0;i<80;i++){L.step(s,L.inp());if(i%4===0)V(s,2000+i*50)}}
      for(const fl of [1,2,3]){const s=L.mk(2);quiet(s);s.hz.nx=999;s.cit.forEach(q=>{q.st='argue'});idle(s,3);put(s,338,242);idle(s,6);A(s);L.run(s,6);s._fl=fl;for(const k of [0,.1,.3,.55,.8,.95,1])B(s,k)}
      {const s=L.mk(1);quiet(s);s.cit.forEach(q=>{q.st='argue'});idle(s,2);for(let i=0;i<64;i++){L.step(s,L.inp());if(i%4===0)V(s,i*40)}}
      {const s=L.mk(0);quiet(s);s.cit.forEach(q=>{q.st='argue'});idle(s,2);for(let i=0;i<45;i++){L.step(s,L.inp());if(i%3===0)V(s,i*40)}}
      startMiniLoop();return errs})()""")
    kit.add(G, "gadfly_paths_view", not r, f"draw errors {r[:3]}")
    # 12. the lantern rate table: 3 = tail 0, useless 0 and a chain of 4+; 2 = tail <= 2 and useless <= 2; else 1
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({tail:0,useless:0,chain:0},o));return [f({}),f({chain:4}),f({chain:3}),f({chain:5,tail:2,useless:2}),f({chain:5,tail:3}),f({chain:5,useless:3}),f({chain:4,tail:1}),f({chain:4,useless:1}),f({chain:9,tail:3,useless:3})]})()")
    kit.add(G, "gadfly_lanterns", rt == [2, 3, 2, 2, 1, 1, 2, 2, 1], f"rate for clean no chain / clean chain 4 / chain 3 / 2+2 / tail 3 / useless 3 / 1 tail / 1 swat / 3+3 = {rt} (want 2,3,2,2,1,1,2,2,1)")
    # 13. review shots (only with --mini-shots): stage I and II with bubbles open (II with the tail in a swish), stage III with a lamp lit, the horse rising (crossfade) and standing
    shotdir = getattr(kit.args, "mini_shots", None)
    if shotdir:
        import os
        os.makedirs(shotdir, exist_ok=True)
        win = "const s=L.mk(2);MS.s=s;miniPlay(false);miniPips();quiet(s);s.hz.nx=999;s.stT=3;s.cit.forEach(q=>{q.st='argue'});idle(s,3);put(s,338,242);idle(s,6);A(s);"
        shots = [
            ("const s=L.mk(0);MS.s=s;miniPlay(false);miniPips();quiet(s);s.hz.nx=999;speak(s,1);speak(s,4);", 40),
            ("const s=L.mk(1);MS.s=s;miniPlay(false);miniPips();quiet(s);s.hz.nx=999;speak(s,2);speak(s,8);put(s,300,455);s.hz.nx=.01;", 88),
            ("const s=L.mk(2);MS.s=s;miniPlay(false);miniPips();quiet(s);s.hz.nx=999;speak(s,1);speak(s,10);speak(s,18);put(s,300,455);s.stT=3;s.cit.filter(q=>q.d===0&&q.i%3===0).forEach(q=>{q.st='argue'});s.hz.lamps[0]=1;s.hz.lampT[0]=1;", 30),
            (win, 30),
            (win, 130),
        ]
        for k, (pre, n) in enumerate(shots):
            await pg.evaluate("(()=>{" + HELP + "stopMiniLoop();" + pre
                              + f"for(let i=0;i<{n};i++){{L.step(s,L.inp());G.view(s,performance.now());PAINT.frame(.05)}}PAINT.render()}})()")
            await pg.screenshot(path=os.path.join(shotdir, f"gadfly_fit{k + 1}.png"))
        await pg.evaluate("(async()=>{closeMini();await __G.open()})()")
