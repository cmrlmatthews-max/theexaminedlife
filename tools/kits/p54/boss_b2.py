# The Still Center (boss_b2): the rule checks of the Level II boss round. Runs on a fresh page: __G installed, P.f empty, the game open.
# Boss round: no lanterns (so no boss_b2_lanterns), no artifact, saves nothing. Rule checks use fresh states and step only; draw paths call g.view.
import os, re

JS_HELP = """
const L=__G,g=__G.g,HUB=[180,520];
const quiet=s=>{s.gT=1e9;s.th=null;return s};
const gift=(s,i,x,y,vx,vy)=>{const q=s.gifts[i];Object.assign(q,{on:true,x,y,vx,vy,n:0,t:0,b:false,ph:0,end:0});return q};
const held=(x,y)=>{const i=L.inp();i.down={x,y};i.drag=null;return i};
const place=(s,u,v)=>{s.u=u;s.v=v;s.tu=0;s.tv=0};
/* a bot: holds the side that dodges the nearest gift (reacts at once, errs sometimes), brace policy on or off */
const bot=(seed,brace,err)=>{const s=quiet(L.mk(0));s.gT=1.3;s.seed=seed;let side=-1,out3=0,rs=seed,lift=0,touchA=0;const rn=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
  const res=L.run(s,300,x=>{const i=L.inp();let sd=side;
    for(const q of x.gifts){if(!q.on||q.b||q.end>0||q.vy<=0)continue;const tt=(HUB[1]-38-q.y)/q.vy;if(tt<0||tt>1.6)continue;const ax=q.x+q.vx*tt;if(Math.abs(ax-(HUB[0]+side*22))<44)sd=Math.abs(ax-(HUB[0]-22))>Math.abs(ax-(HUB[0]+22))?-1:1}
    if(sd!==side&&rn()*100<err)sd=side;side=sd;i.down={x:side<0?90:270,y:560};
    if(lift>0){lift--;i.down=null}
    else if(brace){const near=x.gifts.some(q=>q.on&&!q.b&&q.end<=0&&q.vy>0&&(HUB[1]-38-q.y)/q.vy<1&&(HUB[1]-38-q.y)/q.vy>-.3);if(Math.hypot(x.u,x.v)>40&&!near&&x.hc<=0&&x.hr<=0){lift=3;i.down=null;i.taps=[{x:180,y:300}];i.tap=i.taps[0]}} /* one thumb: lift, tap in the upper half, press the hold again .15 s later; never A */
    if(x.st===2&&!x.inHub)out3+=.05;return i});
  return {t:s.t,out3,res,hits:s.tugs,caught:s.caught}};
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: the push is zero in the hub and grows with distance; spin and braced factor as the brief says
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={rows:[]};const s=quiet(L.mk(1));const sp=s.spin;o.spin=sp;
      for(const d of [0,5,10,14,16,20,30,45,60,75]){place(s,0,d);s.hc=0;s.hr=0;L.step(s);o.rows.push([d,s.push])}
      place(s,0,40);s.hc=.5;L.step(s);o.braced=s.push;place(s,0,40);s.hc=0;L.step(s);o.free=s.push;
      const w=quiet(L.mk(0));place(w,0,0);const x0=w.v;L.run(w,3);o.drift=[Math.hypot(w.u,w.v)];
      startMiniLoop();return o})()""")
    rows = r["rows"]; sp = r["spin"]
    ok = (all(abs(p) < 1e-9 for d, p in rows if d <= 14)
          and all(abs(p - 0.2 * (d - 14) * sp) < 0.05 for d, p in rows if d > 14)
          and all(rows[i][1] <= rows[i + 1][1] + 1e-9 for i in range(len(rows) - 1))
          and abs(r["braced"] - 0.3 * r["free"]) < 0.05 and r["drift"][0] > 5)
    kit.add(G, "rules_boss_b2", ok, f"push at d = {[(d, round(p, 2)) for d, p in rows]} (spin {sp:.2f}; zero for d <= 14, then .2 x (d-14) x spin, growing); braced {r['braced']:.2f} vs free {r['free']:.2f} (30%); drift outward from the centre in 3 s: {r['drift'][0]:.1f} g")

    # 2. hub time counts only inside the hub, cumulative, never reset; waves at 10 and 20 s; 30 s wins
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));place(s,0,0);s.ht=0;L.step(s);L.step(s);o.in=s.ht;
      place(s,40,0);const a=s.ht;L.step(s);o.outDelta=s.ht-a;
      s=quiet(L.mk(0));s.ht=9.9;place(s,0,0);const st0=s.st;L.run(s,.3);o.w2=[st0,s.st];
      s.ht=19.9;place(s,0,0);L.run(s,.3);o.w3=s.st;
      s=quiet(L.mk(2));s.ht=29.9;place(s,0,0);const r=L.run(s,.3);o.win=[r,s.won,s.ht];
      s=quiet(L.mk(1));s.ht=12;place(s,60,0);L.run(s,2);o.cum=s.ht;
      s=quiet(L.mk(0));place(s,0,0);let n=0;L.run(s,20,x=>{n++;const i=L.inp();return i});o.idle=s.ht;
      startMiniLoop();return o})()""")
    ok = (abs(r["in"] - 0.1) < 1e-6 and r["outDelta"] == 0 and r["w2"] == [0, 1] and r["w3"] == 2 and r["win"][1] and abs(r["win"][2] - 30) < 1e-9 and r["cum"] >= 12 and r["idle"] < 20)
    kit.add(G, "boss_b2_hub_time", ok, f"two steps in the hub added {r['in']:.2f} s; a step outside added {r['outDelta']}; Wave II opened at 10 s {r['w2']}, Wave III at 20 s ({r['w3']}); 30 s wins {r['win']}; hub time never falls ({r['cum']:.1f} after 2 s outside from 12); standing still 20 s from the centre (drift takes him out) gave {r['idle']:.1f} s")

    # 3. hold (mean.js): a hold on the left or right half of the lower screen walks to that edge of the hub; ramp .2 s; the upper half does not walk
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));place(s,0,60);L.run(s,4,()=>held(60,520));o.left=[s.u,s.v,s.inHub];
      s=quiet(L.mk(0));place(s,0,60);L.run(s,4,()=>held(300,520));o.right=[s.u,s.v,s.inHub];
      s=quiet(L.mk(0));place(s,0,0);L.run(s,2,()=>held(60,520));const l2=s.u;L.run(s,2,()=>held(300,520));o.sides=[l2,s.u];
      s=quiet(L.mk(0));place(s,0,60);L.run(s,2,()=>held(60,200));o.upper=Math.hypot(s.u,s.v);
      s=quiet(L.mk(0));place(s,0,40);const a=Math.hypot(s.u,s.v);L.step(s,held(60,520));o.ramp=(a-Math.hypot(s.u,s.v));
      s=quiet(L.mk(0));place(s,0,40);L.run(s,.6,()=>held(60,520));const b0=Math.hypot(s.u,s.v);o.full=40-b0;
      startMiniLoop();return o})()""")
    ok = (r["left"][2] and r["left"][0] < -5 and r["right"][2] and r["right"][0] > 5 and r["sides"][0] < -5 and r["sides"][1] > 5
          and r["upper"] > 60 and 0 < r["ramp"] < 1.2 and r["full"] > 8)
    kit.add(G, "boss_b2_hold", ok, f"a hold on the left half walked in to x={r['left'][0]:.1f} (in the hub {r['left'][2]}), right half to x={r['right'][0]:.1f}; switching sides moves him {r['sides'][0]:.1f} then {r['sides'][1]:.1f}; a hold in the upper half did not walk (distance {r['upper']:.0f}); the first step of a hold walks only {r['ramp']:.2f} g (ramp .2 s), .6 s walks {r['full']:.1f} g")

    # 4. brace (yours.js closeHands): a tap closes the hands .6 s, then .3 s rest; taps while closed or resting are ignored; push 30% while closed
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));L.tap(s,180,300);o.closed=[s.hc,s.braces];
      L.run(s,.3);L.tap(s,180,300);o.ignored=s.braces;
      L.run(s,.35);o.rest=[s.hc,s.hr>0];L.tap(s,180,300);o.restIgnored=s.braces;
      L.run(s,.5);L.tap(s,180,300);o.again=s.braces;
      s=quiet(L.mk(0));place(s,0,50);L.key(s,'aTap');o.aKey=s.hc>0;
      s=quiet(L.mk(0));L.tap(s,40,720);o.corner=s.braces;
      s=quiet(L.mk(0));let i=held(300,520);L.step(s,i);L.step(s,i);L.run(s,.5,()=>held(300,520));L.step(s);o.longHold=s.braces; /* a hold longer than the tap time does not brace on release */
      s=quiet(L.mk(0));L.tap(s,300,500);o.lowerTap=s.braces;
      startMiniLoop();return o})()""")
    ok = (abs(r["closed"][0] - .6) < .06 and r["closed"][1] == 1 and r["ignored"] == 1 and r["rest"][0] == 0 and r["rest"][1] and r["restIgnored"] == 1 and r["again"] == 2 and r["aKey"] and r["corner"] == 0 and r["longHold"] == 0 and r["lowerTap"] == 1)
    kit.add(G, "boss_b2_brace", ok, f"a tap closed the hands for {r['closed'][0]:.2f} s; a tap while closed was ignored ({r['ignored']}), a tap in the rest second was ignored ({r['restIgnored']}), a tap after both counted ({r['again']}); A braces {r['aKey']}; a tap in the lower corner (pad) is ignored ({r['corner']}); a long hold does not brace ({r['longHold']}); a tap on the lower half braces ({r['lowerTap']})")

    # 5. one thumb: each control works with one touch at a time (a hold alone, a tap alone, a hold then a tap in turn); auto uses one press and A only
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));place(s,0,50);const p0=Math.hypot(s.u,s.v);
      const i1=held(60,520);i1.fingers=1;L.run(s,1.5,()=>{const i=held(60,520);i.fingers=1;return i});o.holdAlone=p0-Math.hypot(s.u,s.v);o.braceDuringHold=s.braces;
      const i2=L.inp();i2.taps=[{x:180,y:400}];i2.fingers=1;L.step(s,i2);o.tapAlone=s.braces;
      const q=L.mk(0);quiet(q);let maxF=0,both=0,braced=0;const a=__G.g.auto;L.run(q,60,x=>{const i=L.inp();a(x,i);maxF=Math.max(maxF,i.fingers||0,i.taps.length);if(i.down&&(i.aTap||i.bTap||i.taps.length))both++;return i});braced=q.braces;
      o.auto=[maxF,both,braced];
      startMiniLoop();return o})()""")
    ok = r["holdAlone"] > 10 and r["braceDuringHold"] == 0 and r["tapAlone"] == 1 and r["auto"][0] <= 1 and r["auto"][1] == 0 and r["auto"][2] >= 1
    kit.add(G, "boss_b2_one_thumb", ok, f"a hold alone (one touch) walked {r['holdAlone']:.1f} g in and braced {r['braceDuringHold']} times; a tap alone (one touch) braced {r['tapAlone']}; auto never has a touch down with a tap, A or B in the same frame ({r['auto'][1]} such frames in 60 s; it braced {r['auto'][2]} times)")

    # 6. gifts: a touch tugs outward (strong when braced and caught); gifts that miss pass; one tug at a time (guard)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(1));place(s,30,0);const bx=HUB[0]+30*2,by=HUB[1];gift(s,0,bx,by-38,0,40);L.step(s);o.free=[s.tugs,s.caught,s.passed,Math.hypot(s.tu,s.tv)];
      s=quiet(L.mk(1));place(s,30,0);s.hc=.55;gift(s,0,bx,by-38,0,40);L.step(s);o.braced=[s.tugs,s.caught,Math.hypot(s.tu,s.tv)];
      s=quiet(L.mk(1));place(s,30,0);gift(s,0,bx,by-38,0,40);L.step(s);gift(s,1,bx,by-38,0,40);L.run(s,.3);o.guard=s.tugs;
      s=quiet(L.mk(1));place(s,0,0);gift(s,0,60,300,0,0);L.run(s,.2);o.miss=s.tugs;
      s=quiet(L.mk(1));place(s,0,0);gift(s,0,180,by-38,0,100);L.step(s);o.centre=[s.tugs,Math.hypot(s.tu,s.tv)>1,s.tv>0];
      o.out=[(()=>{const q=quiet(L.mk(1));place(q,30,0);gift(q,0,bx,by-38,0,40);L.step(q);return q.tu>0})()];
      startMiniLoop();return o})()""")
    ok = (r["free"][0] == 1 and r["free"][2] == 1 and r["braced"][0] == 1 and r["braced"][1] == 1 and abs(r["braced"][2] / r["free"][3] - 2.2) < .05 and r["guard"] == 1 and r["out"][0] and r["miss"] == 0 and r["centre"][0] == 1)
    kit.add(G, "boss_b2_gifts", ok, f"a gift on him tugs him outward (speed {r['free'][3]:.0f} unbraced {r['free']}); braced it is caught and tugs {r['braced'][2]/r['free'][3]:.2f} times harder ({r['braced']}); on the right side of the hub the tug is to the right {r['out']}; a second gift right after passes through (tugs {r['guard']}); a gift that misses does nothing ({r['miss']}); a gift on the very centre still tugs ({r['centre']})")

    # 7. Wave III: the citadel rises in 3 parts; with the ring up the push is zero inside; gifts bounce; before it rises they touch
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(2));place(s,0,0);const fix=h=>()=>{s.ht=h;return null};L.run(s,.3,fix(25.2));o.before=s.cit.slice();
      L.run(s,.3,fix(25.6));o.f1=s.cit.slice();L.run(s,2,fix(25.6));o.p1=s.cit.slice();L.run(s,2,fix(26.9));o.p2=s.cit.slice();L.run(s,2,fix(28.2));o.p3=s.cit.slice();o.up=s.citUp;
      place(s,0,24);L.step(s);o.inside=s.push;
      const h=quiet(L.mk(2));place(h,0,24);h.ht=21;L.step(h);o.noWall=h.push;place(s,0,40);L.step(s);o.outside=s.push;
      /* 40 gifts thrown at the hub from Fortune's hands: all bounce with the ring up, he is never touched */
      s=quiet(L.mk(2));place(s,0,0);s.cit=[1,1,1];s.citUp=true;s.ht=21;let thrown=0;
      for(let k=0;k<40;k++){const hx=k%2?298:62,hy=214,tx=HUB[0]+((k*37)%113-56),dx=tx-hx,dy=HUB[1]-38-hy,dd=Math.hypot(dx,dy);gift(s,k%10,hx,hy,dx/dd*140,dy/dd*140);for(let j=0;j<60;j++){L.step(s);s.ht=21}thrown++}
      o.ring=[s.tugs,s.bounced,thrown];
      s=quiet(L.mk(2));place(s,0,0);s.cit=[0,0,0];s.ht=21;for(let k=0;k<10;k++){s.guard=0;const hx=62,hy=214,tx=HUB[0],dx=tx-hx,dy=HUB[1]-38-hy,dd=Math.hypot(dx,dy);gift(s,0,hx,hy,dx/dd*140,dy/dd*140);for(let j=0;j<60;j++){L.step(s);s.ht=21}}
      o.noRing=[s.tugs,s.bounced];
      startMiniLoop();return o})()""")
    ok = (r["before"] == [0, 0, 0] and 0 < r["f1"][0] < 1 and r["p1"][0] == 1 and r["p1"][1] == 0 and r["p2"][1] == 1 and r["p2"][2] == 0 and r["p3"] == [1, 1, 1] and r["up"] and r["inside"] == 0 and r["noWall"] > 0 and r["outside"] > 5
          and r["ring"][0] == 0 and r["ring"][1] >= 36 and r["noRing"][0] >= 8 and r["noRing"][1] == 0)
    kit.add(G, "boss_b2_citadel", ok, f"parts at hub times 25.5, 26.8, 28.1: before {r['before']}, then {r['p1']}, {r['p2']}, {r['p3']} (ring up {r['up']}); push at d=24 inside the ring {r['inside']:.1f} (before it rises {r['noWall']:.1f}), at d=40 outside {r['outside']:.1f}; 40 gifts at the hub with the ring up: tugs {r['ring'][0]}, bounces {r['ring'][1]}; with no ring 10 gifts at the hub: tugs {r['noRing'][0]}, bounces {r['noRing'][1]}")

    # 8. tries: thrown to the rim, or 20 s away from the hub, count once per episode
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      let n=0;const old=window.miniTry;window.miniTry=()=>{n++};
      let s=quiet(L.mk(1));place(s,0,70);s.hc=0;s.tu=0;s.tv=300;L.step(s);L.run(s,.3);const a=n;L.run(s,1);const b=n;
      s=quiet(L.mk(0));place(s,0,0);L.run(s,6,()=>held(300,520));const c=n;
      s=quiet(L.mk(0));place(s,0,60);s.spin=.9;let m=0;window.miniTry=()=>{m++};L.run(s,30,()=>{const i=L.inp();return i});const d=m;
      window.miniTry=old;startMiniLoop();return {a,b,c,d}})()""")
    kit.add(G, "boss_b2_try", r["a"] >= 1 and r["b"] == r["a"] and r["d"] >= 1, f"thrown to the rim counts a try ({r['a']}), not repeated while he stays there ({r['b']}); 30 s away from the hub (idle at the rim) counts {r['d']}")

    # 9. the pad: arrows walk freely (all four ways), A braces, Z is A
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));place(s,0,0);const mv=(dx,dy)=>{const q=quiet(L.mk(0));place(q,0,0);const i=L.inp();i.dx=dx;i.dy=dy;L.step(q,i,.5);return [q.u,q.v]};
      o.l=mv(-1,0);o.r=mv(1,0);o.u=mv(0,-1);o.d=mv(0,1);
      const q=quiet(L.mk(0));const i=L.inp();i.aTap=true;L.step(q,i);o.A=q.hc>0;
      const w=quiet(L.mk(0));place(w,0,0);const j=L.inp();j.lTap=true;L.step(w,j);o.lTap=w.u<0;
      startMiniLoop();return o})()""")
    ok = r["l"][0] < -5 and r["r"][0] > 5 and r["u"][1] < -5 and r["d"][1] > 5 and r["A"] and r["lTap"]
    kit.add(G, "boss_b2_pad", ok, f"arrows move him left {r['l'][0]:.1f}, right {r['r'][0]:.1f}, up {r['u'][1]:.1f}, down {r['d'][1]:.1f} (half a second each); A braces {r['A']}; a left key tap steps left {r['lTap']}")

    # 10. nothing is saved: three auto plays' worth of state and a Walk on leave P unchanged
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const before=JSON.stringify(P);const o={};let s=L.mk(0);const out=L.run(s,300,x=>{const i=L.inp();g.auto(x,i);return i});o.win=out==='win'||s.won;o.t=+s.t.toFixed(1);o.ht=s.ht;
      const w=L.mk(0);g.toStage(w,1);o.walk=[w.st,w.ht];const w2=L.mk(0);g.toStage(w2,2);o.walk2=[w2.st,w2.ht];o.after=JSON.stringify(P)===before;o.fl=g.rate(s);o.nofl=!!g.nofl&&!!g.boss;
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b2_no_save", r["win"] and r["after"] and r["walk"] == [1, 10] and r["walk2"] == [2, 20] and r["nofl"] and r["fl"] == 1, f"a full auto win ({r['t']} s) and a Walk on (toStage) leave P unchanged: {r['after']}; Walk on opened Stage {r['walk'][0]+1} at hub time {r['walk'][1]} and Stage III at {r['walk2'][1]}; boss and no-lantern flags {r['nofl']}; rate {r['fl']}")

    # 11. the brace matters: the same seeds with and without bracing (Wave III out-of-hub time and the round)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const seeds=[];for(let i=1;i<=16;i++)seeds.push(i*977+13);
      const run=br=>seeds.map(sd=>bot(sd,br,30));const a=run(false),b=run(true);
      const m=(r,f)=>r.reduce((x,y)=>x+f(y),0)/r.length;
      startMiniLoop();return {a:[m(a,x=>x.t),m(a,x=>x.out3),Math.max(...a.map(x=>x.t)),a.every(x=>x.res==='win')],b:[m(b,x=>x.t),m(b,x=>x.out3),Math.max(...b.map(x=>x.t)),b.every(x=>x.res==='win')]}})()""")
    na, ta = r["a"], r["b"]
    ok = na[3] and ta[3] and na[1] >= 1.3 * ta[1] and na[1] - ta[1] >= 2 and na[2] < 120
    kit.add(G, "boss_b2_taps_matter", ok, f"16 seeds, same dodging hold: never bracing = round {na[0]:.1f} s (longest {na[2]:.0f}), {na[1]:.1f} s out of the hub in Wave III; bracing with one thumb (lift, tap, press again) when over 40 g away and no gift within 1 s = round {ta[0]:.1f} s, {ta[1]:.1f} s out in Wave III (want never-brace >= 1.3x and 2 s more, longest never-brace round under 120 s; all finish: {na[3]} {ta[3]})")

    # 12. the hold matters: a player who never holds gets nowhere (hub time stays low); the dodge: choosing the side avoids a gift
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));L.run(s,30);o.noHold=s.ht;
      const dod=side=>{const q=quiet(L.mk(1));place(q,side*11,0);q.cit=[0,0,0];gift(q,0,HUB[0]-22+8,214,0,0);const g0=q.gifts[0];const dx=(HUB[0]-22+8)-g0.x;g0.vx=0;g0.vy=140;g0.x=HUB[0]-22+8;g0.y=214;
        L.run(q,2,()=>held(side<0?60:300,520));return q.tugs};
      o.left=dod(-1);o.right=dod(1);
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b2_hold_matters", r["noHold"] < 5 and r["left"] != r["right"], f"never holding for 30 s: hub time {r['noHold']:.1f} s of 30; a gift falling at the left side of the hub tugs a player holding left ({r['left']}) but not one holding right ({r['right']}): choosing the side dodges")

    # 13. the pace: a human-like round (reaction .45 s, dodges right 65% of the time, one 1 s pause every 12 s, brace now and then): 55 to 85 s
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const out=[];for(const sd of [1238,2469,3700,4931,6162,7393,8624,9855,11086,12317]){const s=quiet(L.mk(0));s.seed=sd;s.gT=1.3;let side=-1,rs=sd;const rn=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};const seen=new Set(),pend=[];
        const res=L.run(s,300,x=>{const i=L.inp();
          for(const q of x.gifts){if(q.on&&!q.b&&q.end<=0&&q.t<.12&&!seen.has(q)){seen.add(q);pend.push({at:x.gt+.45,q,ok:rn()<.65})}}if(seen.size>40)seen.clear();
          for(const p of pend.slice()){if(x.gt>=p.at){pend.splice(pend.indexOf(p),1);const q=p.q;if(!q.on||q.vy<=0)continue;const tt=(HUB[1]-38-q.y)/q.vy,ax=q.x+q.vx*tt;if(p.ok&&Math.abs(ax-(HUB[0]+side*22))<44)side=Math.abs(ax-(HUB[0]-22))>Math.abs(ax-(HUB[0]+22))?-1:1}}
          if(!(x.gt%12>11))i.down={x:side<0?90:270,y:560};
          if(x.gt>2){const near=x.gifts.some(q=>q.on&&!q.b&&q.end<=0&&q.vy>0&&(HUB[1]-38-q.y)/q.vy<1.2&&(HUB[1]-38-q.y)/q.vy>-.3);if(Math.hypot(x.u,x.v)>24&&!near&&x.hc<=0&&x.hr<=0&&rn()<.15)i.aTap=true}
          return i});out.push({res,t:+s.t.toFixed(1),hits:s.tugs})}
      startMiniLoop();return out})()""")
    ts = sorted(x["t"] for x in r)
    med = ts[len(ts) // 2]
    ok = all(x["res"] == "win" for x in r) and 55 <= med <= 85 and ts[0] >= 40 and ts[-1] <= 150
    kit.add(G, "boss_b2_pace", ok, f"human-like rounds (reaction .45 s, 65% dodges, a 1 s stop every 12 s, a brace now and then, hits accepted) won in {ts} s (median {med}; want 55 to 85, none over 150) with hits {[x['hits'] for x in r]}; auto's round is shown in boss_b2_no_save")

    # 14. the banner names the wave on screen after each wave change in play
    r = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const o={};const g=MINI[__G.id],s=MS&&MS.s;if(!s||MS.mode!=="play")return {bad:'no play state '+(MS&&MS.mode)};
      s.gT=1e9;s.u=0;s.v=0;s.ht=9.98;__G.step(s,__G.inp());__G.step(s,__G.inp());o.b1=[$("#mBanner").textContent,stageLabel(g,1),s.st];
      s.ht=19.98;s.u=0;s.v=0;__G.step(s,__G.inp());__G.step(s,__G.inp());o.b2=[$("#mBanner").textContent,stageLabel(g,2),s.st];closeMini();startMiniLoop();return o})()""")
    kit.add(G, "boss_b2_banner", "bad" not in r and r["b1"][0] == r["b1"][1] and r["b1"][2] == 1 and r["b2"][0] == r["b2"][1] and r["b2"][2] == 2, f"after each wave change in play MS shows the new wave's banner: {r}")

    # 15. clear of the interface: the wheel, hub, the Wanderer's lowest foot and the track stay clear of the lower corners below y 660 and of the banner
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};const s=quiet(L.mk(0));place(s,0,80);o.lowFoot=HUB[1]+80*1*0.5*2*0.5*2;place(s,0,80);o.foot=520+s.v*2*.5;
      place(s,0,-80);o.top=520+s.v*2*.5-92;o.spawn=[s.u,s.v];
      const t=L.mk(0);o.start=[520+t.v*2*.5,180+t.u*2];
      startMiniLoop();return o})()""")
    ok = r["foot"] + 20 <= 660 and r["top"] >= 240 and r["start"][0] < 650
    kit.add(G, "boss_b2_clear", ok, f"lowest foot y {r['foot']:.0f} (+20 wheel edge) is above 660; highest head y {r['top']:.0f} is below the banner (215-245) edge zone; start foot y {r['start'][0]:.0f}")

    # 16. draw every path: a brace, a tug, a bounce, Fortune's windup and flick, each citadel part, Wave III rain, the bloom
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={err:[]};const v=(s,t)=>{try{g.view(s,t||0)}catch(e){o.err.push(String(e&&e.stack||e).slice(0,160))}};
      let s=L.mk(0);v(s);L.tap(s,180,300);v(s);L.run(s,.3);v(s,100);
      s=L.mk(1);place(s,30,0);gift(s,0,HUB[0]+60,HUB[1]-38,0,0);L.step(s);v(s,10);gift(s,1,150,300,40,100);gift(s,2,200,300,-40,100);s.gifts[2].n=2;s.gifts[1].n=3;s.th={i:0,t:.3,tx:200};s.hf=[.2,.1];L.run(s,.4);v(s,300);
      s=L.mk(2);place(s,0,0);s.ht=24.6;L.run(s,.8);v(s,500);s.ht=26.1;L.run(s,1);v(s,600);s.ht=27.6;L.run(s,2);v(s,700);
      place(s,0,50);s.hc=.4;s.hr=0;v(s,800);s.hc=0;s.hr=.2;v(s,810);
      gift(s,0,100,214,100,120);L.run(s,1.5);v(s,900);
      s=L.mk(2);s.ht=29.9;place(s,0,0);const rr=L.run(s,.3);o.won=s.won;for(const k of [0,.1,.3,.6,.9,1]){try{g.bloom(s,k,1000*k)}catch(e){o.err.push('bloom '+k+' '+String(e&&e.stack||e).slice(0,160))}}
      s.rm=true;v(s,0);try{g.bloom(s,1,1)}catch(e){o.err.push('bloom rm '+String(e&&e.stack||e).slice(0,160))}
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b2_draw_paths", not r["err"] and r["won"], f"view after a brace, a tug, a bounce, Fortune's windup, each citadel part, hands closed and resting, rain, and the bloom at six points (plus Reduce Motion): errors {r['err'][:2]}; won {r['won']}")

    # 17. words: the kept and new lines exactly as in the plan file (lines 838-861)
    r = await pg.evaluate("(()=>{const g=__G.g;return {setup:g.setup,how:g.how,goal:g.goal,ctl:g.ctl,stages:g.stages,lines:g.lines,win:g.win,walk:g.walk}})()")
    txt = open("/mnt/user-data/uploads/the-examined-life/MD FILES/examined-life-build-plan-6.md", encoding="utf-8").read().split("\n")[837:861]
    ln = re.search(r"\*\*Lines:\*\*(.*)", "\n".join(txt)).group(1)
    vals = [re.search(r"“(.*)”\s*$", p.strip()).group(1) for p in ln.split(" · ")]
    want = {"setup": [vals[0]], "how": vals[1], "goal": vals[6], "ctl": vals[7], "stages": ["The Turning", "Her Gifts", "The Storm"], "lines": [None, vals[2], vals[3]], "win": vals[4], "walk": [vals[5]] * 3}
    bad = [k for k in want if r[k] != want[k]]
    kit.add(G, "boss_b2_words", not bad, f"text fields match the plan file exactly (curly apostrophes); differing: {bad}")

    # 18. extra review shots (not rules): each wave, a brace, a tug, the citadel rising and up, the bloom
    os.makedirs("/home/claude/shots/boss_b2", exist_ok=True)
    shots = []
    setups = {
      "x_w1_walk": "s.st=0;s.ht=2;s.u=-20;s.v=22;s.gT=1e9;for(let k=0;k<20;k++){const i=__G.inp();i.down={x:60,y:520};__G.step(s,i)}",
      "x_w2_throw": "s.st=1;s.ht=12;s.u=-11;s.v=0;s.spin=2;s.gT=1e9;s.th={i:0,t:.35,tx:150};__G.step(s,i0);const q=s.gifts[0];Object.assign(q,{on:true,x:110,y:320,vx:40,vy:110,n:0,t:.5,b:false,ph:0,end:0});const q2=s.gifts[1];Object.assign(q2,{on:true,x:260,y:280,vx:-30,vy:100,n:3,t:.5,b:false,ph:1,end:0});for(let k=0;k<2;k++)__G.step(s,i0);",
      "x_brace": "s.st=1;s.ht=14;s.u=18;s.v=34;s.spin=2;s.gT=1e9;s.hc=.4;__G.step(s,i0);",
      "x_tug": "s.st=1;s.ht=14;s.u=-11;s.v=0;s.spin=2;s.gT=1e9;Object.assign(s.gifts[0],{on:true,x:150,y:482,vx:0,vy:0,n:1,t:1,b:false,ph:0,end:0});__G.step(s,i0);for(let k=0;k<4;k++)__G.step(s,i0);",
      "x_w3_storm": "s.st=2;s.ht=21;s.u=30;s.v=18;s.spin=3.1;s.gT=1e9;for(let k=0;k<3;k++)__G.step(s,i0);",
      "x_cit_rising": "s.st=2;s.ht=24.9;s.u=0;s.v=0;s.spin=3.1;s.gT=1e9;for(let k=0;k<20;k++)__G.step(s,i0);",
      "x_cit_up": "s.st=2;s.ht=28.5;s.u=0;s.v=0;s.spin=3.1;s.gT=1e9;s.cit=[1,1,1];s.citOn=[true,true,true];s.citUp=true;Object.assign(s.gifts[0],{on:true,x:150,y:400,vx:30,vy:60,n:2,t:1,b:false,ph:0,end:0});for(let k=0;k<8;k++)__G.step(s,i0);",
    }
    for name, js in setups.items():
        ok = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;const i0=__G.inp();""" + js + """
          try{const g=__G.g;g.view(s,500);PAINT.frame(.016);PAINT.frame(.016)}catch(e){return String(e)}return true})()""")
        await pg.wait_for_timeout(300)
        try:
            await pg.screenshot(path=f"/home/claude/shots/boss_b2/{name}.png"); shots.append(name)
        except Exception as e:
            shots.append(name + " FAILED " + str(e)[:60])
    ok = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;s.st=2;s.ht=30;s.u=0;s.v=0;s.cit=[1,1,1];s.citUp=true;s.won=true;try{__G.g.bloom(s,.55,1500);PAINT.frame(.016);PAINT.frame(.016)}catch(e){return String(e)}return true})()""")
    await pg.wait_for_timeout(300)
    try:
        await pg.screenshot(path="/home/claude/shots/boss_b2/x_bloom.png"); shots.append("x_bloom")
    except Exception as e:
        shots.append("x_bloom FAILED " + str(e)[:60])
    await pg.evaluate("(()=>{closeMini();startMiniLoop()})()")
    kit.add(G, "boss_b2_extra_shots", all("FAILED" not in x for x in shots), f"review shots taken: {shots}")
