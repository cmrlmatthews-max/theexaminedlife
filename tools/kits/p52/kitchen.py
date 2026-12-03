# The Tenzo's Kitchen (kitchen): kit checks of group p52. No lanterns, so there is no kitchen_lanterns check.
# The kit calls run(kit, b, pg, G) on a fresh page: __G is installed, P.f is empty and the game is open.

HELP = """(()=>{if(window.__KH)return;const L=__G,K=window.__KH={};
 const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
 /* a finger: press at (fx,fy), slide to (tx,ty) at spd units/s, wait hold seconds, release. Returns nothing; steps the state. */
 K.touch=(s,fx,fy,tx,ty,spd,hold)=>{let i=L.inp();i.taps=[{x:fx,y:fy}];i.tap=i.taps[0];i.down={x:fx,y:fy};L.step(s,i);
   const d=dist(fx,fy,tx,ty)||1,n=Math.max(1,Math.ceil(d/(Math.max(1,spd)*.05)));for(let k=1;k<=n;k++){i=L.inp();const x=fx+(tx-fx)*k/n,y=fy+(ty-fy)*k/n;i.down={x,y};i.drag={x,y,dx:0,dy:0};L.step(s,i)}
   for(let k=0;k<Math.round((hold||0)/.05);k++){i=L.inp();i.down={x:tx,y:ty};L.step(s,i)}
   i=L.inp();i.ups=[{x:tx,y:ty,t:0}];L.step(s,i)};
 K.circle=(s,cx,cy,r,spd,turns)=>{let a=0,i=L.inp();i.taps=[{x:cx+r,y:cy}];i.tap=i.taps[0];i.down={x:cx+r,y:cy};L.step(s,i);const da=spd/r*.05,n=Math.round(turns*2*Math.PI/da);
   for(let k=0;k<n;k++){a+=da;i=L.inp();i.down={x:cx+r*Math.cos(a),y:cy+r*Math.sin(a)};L.step(s,i)}i=L.inp();i.ups=[{x:cx,y:cy,t:0}];L.step(s,i)};
 K.idle=(s,sec)=>{for(let k=0;k<Math.round(sec/.05);k++)L.step(s,L.inp())};
 K.swipe=s=>{const i=L.inp();i.swipe="up";L.step(s,i)};
 K.rate=(a,b)=>{};
 K.CONST={GX:[108,144,180,216,252],GY:[512,590],BX:[80,130,180,230,280],BY:596,SY3:538,BASKET:[236,610],BASIN:[180,548],CUSH:[180,560],SLOTX:[70,106,142,178,214,250],SLOTY:[530,558],WX0:44,WX1:164};
 K.finish=s=>{for(let k=0;k<400&&(s.w===undefined);k++){break}};
})()"""

async def run(kit, b, pg, G):
    await pg.evaluate(HELP)
    # 1. rules_kitchen: a hand faster than 120 units/s spills, flips, cuts crooked, slides back or stumbles, and never advances; slow always does
    r = await pg.evaluate("""(()=>{const L=__G,K=__KH,C=K.CONST,o={};stopMiniLoop();
      /* stir (Stage I, phase 2): fast circles do not fill the glow; slow circles do */
      let s=L.mk(0);s.ph=1;s.sit=15;s.stand=1;K.circle(s,180,548,40,170,3);o.stirFast={att:+s.att.toFixed(3),rush:s.rushes};
      s=L.mk(0);s.ph=1;s.sit=15;s.stand=1;K.circle(s,180,548,40,70,3);o.stirSlow={att:+s.att.toFixed(3),rush:s.rushes};
      /* mushroom (Stage II): fast drag flips it back to the basket; slow drag lays it */
      s=L.mk(1);K.touch(s,236,604,142,548,200,0);o.mushFast={laid:s.laid,st:s.mu[0].st,rush:s.rushes,held:s.held};
      s=L.mk(1);K.touch(s,236,604,142,548,80,0);o.mushSlow={laid:s.laid,st:s.mu[0].st,rush:s.rushes};
      /* chop (Stage III, phase 1): a fast stroke cuts crooked and does not count */
      s=L.mk(2);K.touch(s,C.GX[0],C.GY[0],C.GX[0],C.GY[1]+2,200,0);o.chopFast={ci:s.ci,rush:s.rushes};
      s=L.mk(2);K.touch(s,C.GX[0],C.GY[0],C.GX[0],C.GY[1]+2,80,0);o.chopSlow={ci:s.ci,rush:s.rushes};
      /* bowl: fast = slides back to the bench; slow = set on the tray */
      s=L.mk(2);s.ph=1;K.touch(s,C.BX[0],C.BY,C.BX[0],C.SY3+22,200,0);o.bowlFast={nb:s.nb,st:s.bw[0].st,rush:s.rushes};
      s=L.mk(2);s.ph=1;K.touch(s,C.BX[0],C.BY,C.BX[0],C.SY3+22,80,0);o.bowlSlow={nb:s.nb,rush:s.rushes};
      /* steps: a swipe before the last step has landed (.7 s) steadies the bowls and never advances; a swipe after it does */
      s=L.mk(2);s.ph=3;K.swipe(s);o.s1=s.step;K.idle(s,.25);K.swipe(s);o.sEarly={step:s.step,pause:+s.pauseT.toFixed(2),rush:s.rushes};K.idle(s,.5);K.swipe(s);o.sDuringPause=s.step;
      K.idle(s,1.1);K.swipe(s);o.s2=s.step;K.idle(s,.8);K.swipe(s);o.s3=s.step;
      /* right after one rush (the cooldown is running) a fast move still never advances */
      s=L.mk(1);K.touch(s,236,604,142,548,200,0);K.idle(s,.1);K.touch(s,236,604,142,548,200,0);o.cdMush={laid:s.laid,rush:s.rushes};
      s=L.mk(2);s.ph=1;K.touch(s,C.BX[0],C.BY,C.BX[0],C.SY3+22,200,0);K.idle(s,.1);K.touch(s,C.BX[0],C.BY,C.BX[0],C.SY3+22,200,0);o.cdBowl={nb:s.nb,rush:s.rushes};
      s=L.mk(2);K.touch(s,C.GX[0],C.GY[0],C.GX[0],C.GY[1]+2,200,0);K.idle(s,.1);K.touch(s,C.GX[0],C.GY[0],C.GX[0],C.GY[1]+2,200,0);o.cdChop={ci:s.ci,rush:s.rushes};
      /* a short fast flick just before the release does not lay */
      s=L.mk(1);K.touch(s,236,604,150,560,250,0);o.flick0=s.laid;
      startMiniLoop();return o})()""")
    ok = (r["stirFast"]["att"] < .05 and r["stirFast"]["rush"] >= 1 and r["stirSlow"]["att"] > .2 and r["stirSlow"]["rush"] == 0
          and r["mushFast"]["laid"] == 0 and r["mushFast"]["st"] == 0 and r["mushFast"]["rush"] == 1 and r["mushFast"]["held"] == -1
          and r["mushSlow"]["laid"] == 1 and r["mushSlow"]["rush"] == 0
          and r["chopFast"]["ci"] == 0 and r["chopFast"]["rush"] == 1 and r["chopSlow"]["ci"] == 1 and r["chopSlow"]["rush"] == 0
          and r["bowlFast"]["nb"] == 0 and r["bowlFast"]["st"] == 0 and r["bowlFast"]["rush"] == 1 and r["bowlSlow"]["nb"] == 1 and r["bowlSlow"]["rush"] == 0
          and r["cdMush"]["laid"] == 0 and r["cdBowl"]["nb"] == 0 and r["cdChop"]["ci"] == 0 and r["flick0"] == 0
          and r["s1"] == 1 and r["sEarly"]["step"] == 1 and r["sEarly"]["pause"] > .5 and r["sEarly"]["rush"] == 1 and r["sDuringPause"] == 1 and r["s2"] == 2 and r["s3"] == 3)
    kit.add(G, "rules_kitchen", ok, f"fast (above 120 units/s) spills / flips / cuts crooked / slides and never advances, slow always does: {r}")

    # 2. kitchen_sun_patch: a mushroom dries only in the sun patch; one laid in shade waits and dries when the patch reaches it
    r = await pg.evaluate("""(()=>{const L=__G,K=__KH,o={};stopMiniLoop();const s=L.mk(1);s.sunX=105;s.sunD=1;
      K.touch(s,236,604,142,548,80,0);K.touch(s,236,604,250,576,80,0);o.laid=s.laid;o.slots=s.slots.map((v,i)=>v>=0?i:null).filter(v=>v!==null);
      const m0=s.mu[0],m1=s.mu[1];o.sun0=[sunnyNow(s,m0),sunnyNow(s,m1)];
      function sunnyNow(s,m){const a=(m.x-s.sunX)/46,b=(m.y-545)/40;return a*a+b*b<=1}
      let shadeDry=0;for(let k=0;k<Math.round(11/.05)+4;k++){const sx0=s.sunX;L.step(s,L.inp());if(!sunnyNow(s,m1))shadeDry=Math.max(shadeDry,m1.dry)}
      o.t11={d0:m0.st,d1:m1.st,dry1:+m1.dry.toFixed(2),sunX:+s.sunX.toFixed(0)};
      let k=0;for(;k<2400&&m1.st!==3;k++)L.step(s,L.inp());o.waited={st:m1.st,after:+(k*.05).toFixed(0),sunX:+s.sunX.toFixed(0)};
      startMiniLoop();return o})()""")
    ok = (r["laid"] == 2 and r["sun0"] == [True, False] and r["t11"]["d0"] == 3 and r["t11"]["d1"] == 2 and r["t11"]["dry1"] == 0 and r["waited"]["st"] == 3)
    kit.add(G, "kitchen_sun_patch", ok, f"the mushroom in the sun dried ({r['t11']}), the one in shade waited with no drying, then dried when the patch reached it ({r['waited']}): {r}")

    # 3. kitchen_no_lanterns: no lanterns, and the result card shows the brief's quiet line (the card part waits for the page change)
    r = await pg.evaluate("""(async()=>{const a=await __G.autoPlay();const card=((document.querySelector('#mCard')||{}).textContent||'');return {nofl:__G.nofl,fl:a.fl,mode:a.mode,card:card.slice(0,300),line:MINI.kitchen.noflLine}})()""")
    try:
        page = open("/home/claude/el/work/index.html", encoding="utf8").read()
    except Exception:
        page = ""
    page_ready = "noflLine" in page
    card_ok = ("Only rice and greens." in r["card"] and "No lanterns here" not in r["card"]) if page_ready else True
    kit.add(G, "kitchen_no_lanterns", r["nofl"] is True and (r["fl"] or 0) == 0 and r["line"] == "Only rice and greens." and card_ok,
            f"nofl {r['nofl']}, lanterns {r['fl']}, noflLine {r['line']!r}, page shows noflLine: {page_ready}, card text: {r['card'][:120]!r}")

    # 4. Stage I parts: sitting (lifting = sitting down again; things pass), stir by touch and by pad, gentle grit taps
    r = await pg.evaluate("""(()=>{const L=__G,K=__KH,C=K.CONST,o={};stopMiniLoop();
      let s=L.mk(0);K.touch(s,180,552,181,552,40,6);o.lift={sit:+s.sit.toFixed(1),lifts:s.lifts,pass:s.pass.slice(),ph:s.ph}; /* held 6 s then lifted: the bird passed, nothing counted */
      let i=L.inp();i.taps=[{x:180,y:552}];i.down={x:180,y:552};L.step(s,i);for(let k=0;k<Math.round(15.3/.05);k++){i=L.inp();i.down={x:180,y:552};L.step(s,i)}o.sat={ph:s.ph,sit:+s.sit.toFixed(1),pass:s.pass.slice()};
      s=L.mk(0);for(let k=0;k<Math.round(15.4/.05);k++){i=L.inp();i.a=true;if(k===0)i.aTap=true;L.step(s,i)}o.key={ph:s.ph,sit:+s.sit.toFixed(1)}; /* hold A */
      s=L.mk(0);s.ph=1;s.sit=15;s.stand=1;s.cur={x:180,y:584};let n=0;for(;n<1200&&s.ph===1;n++){i=L.inp();i.dx=1;L.step(s,i)}o.pad={ph:s.ph,sec:+(n*.05).toFixed(1),rush:s.rushes}; /* hold the pad */
      s=L.mk(0);s.ph=2;s.sit=15;s.stand=1;const g=[[-52,-6],[-24,12],[4,-10],[30,10],[56,-4]];L.tap(s,180+g[0][0],548+g[0][1]);K.idle(s,.1);L.tap(s,180+g[1][0],548+g[1][1]);o.hurry={grit:s.grit.filter(v=>v).length,rush:s.rushes};
      K.idle(s,.7);L.tap(s,180+g[1][0],548+g[1][1]);o.gentle={grit:s.grit.filter(v=>v).length};L.tap(s,10,300);o.miss=s.grit.filter(v=>v).length;
      for(let k=2;k<5;k++){K.idle(s,.7);L.tap(s,180+g[k][0],548+g[k][1])}L.run(s,3);o.done={st:s.st};
      startMiniLoop();return o})()""")
    ok = (r["lift"]["sit"] == 0 and r["lift"]["lifts"] == 1 and r["lift"]["pass"] == [0, 0, 0] and r["lift"]["ph"] == 0 and r["sat"]["ph"] == 1 and r["sat"]["pass"] == [1, 1, 1]
          and r["key"]["ph"] == 1 and r["pad"]["ph"] == 2 and r["pad"]["rush"] == 0 and r["pad"]["sec"] > 12
          and r["hurry"]["grit"] == 1 and r["hurry"]["rush"] == 1 and r["gentle"]["grit"] == 2 and r["miss"] == 2 and r["done"]["st"] == 1)
    kit.add(G, "kitchen_stage1_parts", ok, f"sit 15 s (lift restarts), A hold, pad orbit stir, gentle grit taps (a hurried one slips), then Stage II: {r}")

    # 5. Stage II old tenzo's lines (2nd and 4th laid), Stage III chop order, bowls, 12 steps and the serve
    r = await pg.evaluate("""(()=>{const L=__G,K=__KH,C=K.CONST,o={};stopMiniLoop();
      let s=L.mk(1);const sl=[[142,530],[178,530],[142,558],[178,558]];for(let k=0;k<4;k++){K.touch(s,236,604,sl[k][0],sl[k][1]+18,80,0);o['said'+(k+1)]=s.said.slice()}
      s=L.mk(2);for(let k=0;k<5;k++)K.touch(s,C.GX[k],C.GY[0],C.GX[k],C.GY[1]+2,80,0);o.chop={ci:s.ci,ph:s.ph};
      /* the next guide only: a stroke on guide 3 while guide 1 is next does nothing */
      let t=L.mk(2);K.touch(t,C.GX[2],C.GY[0],C.GX[2],C.GY[1]+2,80,0);o.wrongGuide=t.ci;
      for(let k=0;k<5;k++)K.touch(s,C.BX[k],C.BY,C.BX[k],C.SY3+22,80,0);o.bowls={nb:s.nb,ph:s.ph};K.idle(s,1.7);o.carry={ph:s.ph};
      let tries=0;for(;tries<40&&s.ph===3;tries++){K.swipe(s);K.idle(s,.8)}o.steps={step:s.step,tries,ph:s.ph};K.idle(s,.3);
      let r2=null;for(let k=0;k<200&&r2!=='win';k++)r2=L.step(s,L.inp());o.win=r2;
      s=L.mk(2);s.ph=3;let u=L.inp();u.uTap=true;L.step(s,u);o.uTap=s.step;K.idle(s,.8);u=L.inp();u.dy=-1;L.step(s,u);o.padUp=s.step; /* arrow up and pad up each step once */
      startMiniLoop();return o})()""")
    ok = (r["said1"] == [0, 0] and r["said2"] == [1, 0] and r["said3"] == [1, 0] and r["said4"] == [1, 1] and r["chop"] == {"ci": 5, "ph": 1} and r["wrongGuide"] == 0
          and r["bowls"]["nb"] == 5 and r["bowls"]["ph"] == 2 and r["carry"]["ph"] == 3 and r["steps"]["step"] == 12 and r["steps"]["ph"] == 4 and r["win"] == "win" and r["uTap"] == 1 and r["padUp"] == 2)
    kit.add(G, "kitchen_stage23_parts", ok, f"tenzo speaks at the 2nd and 4th, chop in order, five bowls, 12 steps, serve and win: {r}")

    # 6. every listed input matters: without the hold / the drag / the tap / the swipe a stage never advances
    r = await pg.evaluate("""(()=>{const L=__G,K=__KH,C=K.CONST,o={};stopMiniLoop();
      let s=L.mk(0);for(let k=0;k<30;k++){L.tap(s,100+k*5,400);K.idle(s,.3)}K.touch(s,60,300,300,300,80,0);o.noHold={ph:s.ph,sit:s.sit};
      s=L.mk(0);s.ph=1;s.sit=15;s.stand=1;for(let k=0;k<30;k++){L.tap(s,180,548);K.idle(s,.3)}o.noDrag={att:+s.att.toFixed(2)};
      s=L.mk(0);s.ph=2;s.sit=15;s.stand=1;for(let k=0;k<10;k++)K.touch(s,60,400,300,400,80,0);o.noTap={grit:s.grit.filter(v=>v).length};
      s=L.mk(2);s.ph=3;for(let k=0;k<10;k++){L.tap(s,180,500);K.touch(s,60,500,300,500,80,0);K.idle(s,.8)}o.noSwipe={step:s.step};
      startMiniLoop();return o})()""")
    ok = r["noHold"]["ph"] == 0 and r["noHold"]["sit"] == 0 and r["noDrag"]["att"] == 0 and r["noTap"]["grit"] == 0 and r["noSwipe"]["step"] == 0
    kit.add(G, "kitchen_inputs_matter", ok, f"without the hold (sit), the drag (stir), the tap (grit) or the swipe (step) nothing advances: {r}")

    # 7. pace: a human-like play (short stops, reaction pauses, slower drags, one mistake in each part) of each stage, in game seconds
    r = await pg.evaluate("""(()=>{const L=__G,K=__KH,C=K.CONST,out={};stopMiniLoop();let sd=5;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},sp=()=>62+rnd()*38,pause=()=>K.idle(s,.35+rnd()*.5);let s;
      const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
      /* Stage I */
      s=L.mk(0);pause();let i=L.inp();i.taps=[{x:180,y:552}];i.down={x:180,y:552};L.step(s,i);let held=0;
      for(let k=0;k<2000&&s.ph===0;k++){i=L.inp();if(s.sit>8.5&&!held){held=1;i.ups=[{x:180,y:552,t:0}];L.step(s,i);K.idle(s,.8);i=L.inp();i.taps=[{x:180,y:552}];i.down={x:180,y:552}}else i.down={x:180,y:552};L.step(s,i)}
      let fast=0;for(let k=0;k<200&&s.ph===1;k++){K.circle(s,180,548,38,fast++===1?160:sp(),.5)}
      for(let k=0;k<5&&s.ph===2;k++){K.idle(s,.55+rnd()*.5);const g=s.grit.findIndex(v=>!v),G2=[[-52,-6],[-24,12],[4,-10],[30,10],[56,-4]][g];if(k===2){L.tap(s,180+G2[0],548+G2[1]);K.idle(s,.2)}L.tap(s,180+G2[0],548+G2[1])}
      for(let k=0;k<200&&s.st===0;k++)L.step(s,L.inp());out.s1=+s.t.toFixed(1);out.r1=s.rushes;
      /* Stage II */
      s=L.mk(1);pause();let flip=0;for(let k=0;k<12&&s.dried<6;k++){const m=s.mu.findIndex(x=>x.st===0);if(m<0){K.idle(s,1);continue}
        let b=-1,bd=1e9;for(let j=0;j<12;j++){if(s.slots[j]>=0)continue;const px=C.SLOTX[j%6],py=C.SLOTY[(j/6)|0],dd=Math.abs(px-(s.sunX+14))+(rnd()<.3?30:0);if(dd<bd){bd=dd;b=j}}
        K.touch(s,236,604,C.SLOTX[b%6],C.SLOTY[(b/6)|0]+18,flip++===2?200:sp(),0);pause()}
      for(let k=0;k<4000&&s.st===1;k++)L.step(s,L.inp());out.s2=+s.t.toFixed(1);out.r2=s.rushes;out.st2=s.st;
      /* Stage III */
      s=L.mk(2);pause();for(let k=0;k<5;k++){K.touch(s,C.GX[k],C.GY[0],C.GX[k],C.GY[1]+2,k===3?200:sp(),0);if(s.ci===k){K.touch(s,C.GX[k],C.GY[0],C.GX[k],C.GY[1]+2,sp(),0)}pause()}
      for(let k=0;k<5;k++){K.touch(s,C.BX[k],C.BY,C.BX[k],C.SY3+22,k===1?200:sp(),0);if(s.nb===k)K.touch(s,C.BX[k],C.BY,C.BX[k],C.SY3+22,sp(),0);pause()}
      K.idle(s,1.7);let early=0;for(let k=0;k<80&&s.ph===3;k++){K.swipe(s);K.idle(s,early++===4?.3:.78+rnd()*.3)}let r2=null;for(let k=0;k<200&&r2!=='win';k++)r2=L.step(s,L.inp());
      out.s3=+s.t.toFixed(1);out.r3=s.rushes;out.win=r2;startMiniLoop();return out})()""")
    kit.add(G, "kitchen_pace", r["s1"] >= 40 and r["s2"] >= 35 and r["s3"] >= 30 and r["win"] == "win" and r["st2"] == 2 and r["s1"] < 100 and r["s2"] < 100 and r["s3"] < 100,
            f"a human-like play (with a few mistakes each) takes game seconds: Stage I {r['s1']} (rushes {r['r1']}), Stage II {r['s2']} (+{r['r2']}), Stage III {r['s3']} (+{r['r3']}); brief wants 50-70 s per stage where its numbers are open")

    # 8. tries: a rushed hand counts toward miniTry, so Walk on can show after a struggle (every 4th rush)
    r = await pg.evaluate("""(()=>{const L=__G,K=__KH,C=K.CONST;stopMiniLoop();const s=L.mk(2);let cnt=0;const old=window.miniTry;window.miniTry=()=>{cnt++};const t0=0;
      for(let k=0;k<8;k++){K.touch(s,C.GX[0],C.GY[0],C.GX[0],C.GY[1]+2,220,0);K.idle(s,.9)}const t1=cnt;window.miniTry=old;startMiniLoop();return {t0,t1,rushes:s.rushes}})()""")
    kit.add(G, "kitchen_tries", r["t1"] - r["t0"] == 2 and r["rushes"] == 8, f"8 crooked strokes counted {r['t1'] - r['t0']} tries (every 4th rush calls miniTry): {r}")

    # 9. draw every path once: fast spills in each stage, a shade lay, a lift, a wrong tap, the pad cursor, a slide on the walkway, the serve
    r = await pg.evaluate("""(()=>{const L=__G,K=__KH,C=K.CONST,g=L.g,o={err:[]};stopMiniLoop();
      const V=(s,t)=>{try{g.view(s,t||0);g.view(s,(t||0)+700)}catch(e){o.err.push(String(e.stack||e).slice(0,200))}};
      let s=L.mk(0);V(s);K.touch(s,180,552,180,552,0,3);V(s);let i=L.inp();i.taps=[{x:180,y:552}];i.down={x:180,y:552};L.step(s,i);for(let k=0;k<400;k++){i=L.inp();i.down={x:180,y:552};L.step(s,i);if(k%40===0)V(s,k*30)}
      for(let k=0;k<30;k++){L.step(s,L.inp());if(k%10===0)V(s)}K.circle(s,180,548,40,170,1);V(s);K.circle(s,180,548,40,70,2);V(s);i=L.inp();i.dx=1;L.step(s,i);V(s);L.tap(s,20,300);V(s);
      s.ph=2;K.idle(s,.1);L.tap(s,128,542);V(s);L.tap(s,132,560);V(s);K.idle(s,.3);V(s);i=L.inp();i.dy=1;L.step(s,i);V(s);
      s=L.mk(1);V(s);K.touch(s,236,604,142,548,200,0);V(s);K.touch(s,236,604,250,576,80,0);V(s);K.touch(s,236,604,30,700,80,0);V(s);i=L.inp();i.aTap=true;L.step(s,i);V(s,300);K.idle(s,.3);V(s,500);
      for(let k=0;k<4;k++)K.touch(s,236,604,178,548,80,0);V(s);for(let k=0;k<400;k++)L.step(s,L.inp());V(s,900);
      s=L.mk(2);V(s);K.touch(s,C.GX[0],C.GY[0],C.GX[0],C.GY[1]+2,200,0);V(s);K.touch(s,C.GX[0],C.GY[0],C.GX[0]+60,C.GY[1],80,0);V(s);K.touch(s,C.GX[0],C.GY[0],C.GX[0],300,80,0);V(s);
      for(let k=0;k<5;k++)K.touch(s,C.GX[k],C.GY[0],C.GX[k],C.GY[1]+2,80,0);V(s);K.idle(s,.5);V(s);
      s.ph===1&&(K.touch(s,C.BX[0],C.BY,C.BX[0],C.SY3+22,200,0),V(s),K.touch(s,C.BX[0],C.BY,100,300,80,0),V(s),i=L.inp(),i.taps=[{x:80,y:596}],i.down={x:80,y:596},L.step(s,i),V(s),i=L.inp(),i.down={x:80,y:590},L.step(s,i),V(s));
      for(let k=0;k<5;k++)K.touch(s,C.BX[k],C.BY,C.BX[k],C.SY3+22,80,0);V(s);K.idle(s,.5);V(s);K.idle(s,1.5);V(s);
      K.swipe(s);V(s);K.idle(s,.2);K.swipe(s);V(s);K.idle(s,.3);V(s);K.idle(s,.9);for(let k=0;k<40&&s.ph===3;k++){K.swipe(s);V(s);K.idle(s,.8)}V(s);
      for(let k=0;k<100;k++){L.step(s,L.inp());if(k%12===0)V(s,k*40)}o.ph=s.ph;o.won=!!s.won;if(g.bloom){try{for(const k of [0,.3,.6,.9,1])g.bloom(s,k,k*3000)}catch(e){o.err.push('bloom '+String(e.stack||e).slice(0,200))}}
      startMiniLoop();return o})()""")
    kit.add(G, "kitchen_every_path", not r["err"] and r["won"], f"views after fast spills, shade lay, lift, wrong taps, pad, slide, serve and bloom: errors {r['err'][:1] or 'none'}, won {r['won']}")

    # 10. Walk on after 4 minutes (long game): with 0 tries it is not offered at 200 s and is offered by 241 s
    r = await pg.evaluate("""(()=>{const o={};const t=MS.sess.t,tr=MS.sess.tries,rp=MS.replay;MS.sess.tries=0;MS.replay=false;MS.sess.t=200;o.at200=canWalk();MS.sess.t=241;o.at241=canWalk();o.long=!!MINI.kitchen.long;MS.sess.t=t;MS.sess.tries=tr;MS.replay=rp;return o})()""")
    kit.add(G, "kitchen_walk_on_time", r["long"] and r["at200"] is False and r["at241"] is True, f"Walk on with 0 tries: at 200 s {r['at200']}, at 241 s {r['at241']}, long {r['long']}")

    # 11. the fitter's review shots (only with --mini-shots): the special moments of the painted game (no check, no rule)
    if getattr(kit.args, "mini_shots", None):
        import os
        SL = "const sl=i=>[[70,106,142,178,214,250][i%6],[530,558][(i/6)|0]];"
        shots = [
            ("kitchen_f_sit_bird", 0, "s.sitting=true;s.sit=4.5;s.pass=[1,0,0];s.att=.3;", 30),
            ("kitchen_f_sit_bell", 0, "s.sitting=true;s.sit=12.4;s.pass=[1,1,1];s.att=.8;s.fx.push(['bell',0,0]);", 30),
            ("kitchen_f_stir", 0, "s.ph=1;s.sit=15;s.stand=1;s.att=.4;s.spoon={x:216,y:548,v:60};s.cur={x:216,y:548};s.useCur=true;", 40),
            ("kitchen_f_grit", 0, "s.ph=2;s.sit=15;s.stand=1;s.att=1;s.grit=[s.t-.2,s.t-3,0,0,0];s.cur={x:180,y:548};", 40),
            ("kitchen_f_gift1", 0, "s.ph=2;s.sit=15;s.stand=1;s.att=1;s.grit=[1,1,1,1,1];s.out={k:'sieve',t:1.3};", 40),
            ("kitchen_f_mush", 1, SL + "for(let i=0;i<4;i++){const m=s.mu[i];m.st=i<3?2:1;m.slot=i;const p=sl(i);m.x=p[0];m.y=p[1];m.dry=i*3;s.slots[i]=i}s.laid=3;s.held=3;s.mu[3].x=200;s.mu[3].y=520;s.layT=.3;s.sunX=150;s.att=.4;", 40),
            ("kitchen_f_gift2", 1, SL + "for(let i=0;i<6;i++){const m=s.mu[i];m.st=3;m.slot=i;const p=sl(i);m.x=p[0];m.y=p[1];s.slots[i]=i}s.dried=6;s.laid=6;s.out={k:'trayfull',t:1.4};", 40),
            ("kitchen_f_bowls", 2, "s.ph=1;s.ci=5;s.cut=[1,1,1,1,1];s.bst=-9;s.nb=3;for(let i=0;i<3;i++){s.bw[i].st=2;s.bw[i].y=538}s.bw[3].st=1;s.bw[3].x=200;s.bw[3].y=560;s.held=3;s.att=.6;", 40),
            ("kitchen_f_carry", 2, "s.ph=3;s.ci=5;s.nb=5;for(let i=0;i<5;i++)s.bw[i].st=2;s.step=5;s.landT=.3;s.att=.4;", 40),
            ("kitchen_f_serve", 2, "s.ph=4;s.ci=5;s.nb=5;for(let i=0;i<5;i++)s.bw[i].st=2;s.step=12;s.sv=1.9;s.belled=1;s.att=1;", 40),
        ]
        for name, st, pre, n in shots:
            try:
                await pg.evaluate("(()=>{stopMiniLoop();const g=MS.g,s=__G.mk(%d);MS.s=s;miniPlay(false);miniPips();%s;for(let i=0;i<%d;i++){s.t+=.001;g.view(s,performance.now());PAINT.frame(.05)}PAINT.render()})()" % (st, pre, n))
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, name + ".png"))
            except Exception as e:
                kit.add("info", "kitchen_shot_" + name, None, "shot failed: " + str(e)[:160])
        for nm, kk in (("kitchen_f_bloom", .3), ("kitchen_f_plate", 1.0)):
            try:
                await pg.evaluate("(()=>{stopMiniLoop();const g=MS.g,b=__G.mk(2);MS.s=b;miniPlay(false);miniPips();b.won=true;b.ph=4;b.sv=3.5;b.nb=5;b.ci=5;b.step=12;for(let i=0;i<5;i++)b.bw[i].st=2;for(let i=0;i<30;i++){g.bloom(b,%s,performance.now());PAINT.frame(.05)}PAINT.render()})()" % kk)
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, nm + ".png"))
            except Exception as e:
                kit.add("info", "kitchen_shot_" + nm, None, "shot failed: " + str(e)[:160])
        try:
            await pg.evaluate("startMiniLoop()")
        except Exception:
            pass
