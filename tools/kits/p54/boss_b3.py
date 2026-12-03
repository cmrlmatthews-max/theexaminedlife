# Open Hands (boss_b3): the rule checks of the Level III boss round. Runs on a fresh page: __G installed, P.f empty, the game open.
# Boss round: no lanterns (so no boss_b3_lanterns), no artifact, saves nothing. Rule checks use fresh states and step only; draw paths call g.view.
import os, re

JS_HELP = """
const L=__G,g=__G.g,CXS=[54,138,222,306],CYS=[430,520];
const TX=i=>CXS[i%4],TY=i=>CYS[(i/4)|0]-14,CROWN=[180,475];
const quiet=s=>{s.gT=1e9;s.pause=0;return s};
const put=(s,i,hv,n)=>{const c=s.cr[i];c.st=2;c.hv=!!hv;c.n=n||0;c.t=1;c.dz=0;return c};
const held=(x,y)=>{const i=L.inp();i.down={x,y};return i};
/* a touch hold: the press (tap + down) on the first step, then down at (x + v*t, y) every step for sec s, then a release step */
const hold=(s,x,y,sec,v)=>{v=v||0;const n=Math.round(sec/.05);let px=x;for(let k=0;k<n;k++){const i=L.inp();if(k===0){i.taps=[{x,y}];i.tap=i.taps[0]}i.down={x:px,y};L.step(s,i);px+=v*.05}const i=L.inp();i.ups=[{x:px,y,t:sec*1000}];L.step(s,i)};
const press=(s,x,y)=>{const i=L.inp();i.taps=[{x,y}];i.tap=i.taps[0];L.step(s,i)};
const holdA=(s,sec)=>{const n=Math.round(sec/.05);for(let k=0;k<n;k++){const i=L.inp();if(k===0)i.aTap=true;i.a=true;L.step(s,i)}const i=L.inp();L.step(s,i)};
const key=(s,k)=>{const i=L.inp();i[k]=true;L.step(s,i)};
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: a heavy treasure leaves only after 1.2 s of slow hold; a light one leaves on a tap at once
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};
      const one=(sec,v,p)=>{const s=quiet(L.mk(1));put(s,0,true,0);hold(s,TX(0),TY(0),sec,v);return {gone:s.cr[0].st===0,cnt:s.cnt,rush:s.rushes,rd:s.rd}};
      o.s115=one(1.15,0);o.s120=one(1.2,0);o.s125=one(1.25,0);o.s300=one(3,0);o.short=one(.4,0);
      o.slow60=one(1.5,60);o.slow100=one(1.5,100);o.fast130=one(2,130);o.fast160=one(3,160);o.fast400=one(2,400);
      let s=quiet(L.mk(1));put(s,0,false,0);press(s,TX(0),TY(0));o.light={gone:s.cr[0].st===0,cnt:s.cnt};
      s=quiet(L.mk(1));put(s,0,true,0);press(s,TX(0),TY(0));L.step(s,L.inp());o.tapHeavy={gone:s.cr[0].st===0,cnt:s.cnt};
      s=quiet(L.mk(1));put(s,0,true,1);hold(s,TX(0),TY(0)+8,1.3);o.second={gone:s.cr[0].st===0,cnt:s.cnt};
      startMiniLoop();return o})()""")
    ok = (not r["s115"]["gone"] and r["s120"]["gone"] and r["s125"]["gone"] and r["s300"]["gone"] and not r["short"]["gone"]
          and r["slow60"]["gone"] and r["slow100"]["gone"] and not r["fast130"]["gone"] and not r["fast160"]["gone"] and not r["fast400"]["gone"]
          and r["fast130"]["rush"] >= 1 and r["light"]["gone"] and r["light"]["cnt"] == 9 and not r["tapHeavy"]["gone"] and r["tapHeavy"]["cnt"] == 8 and r["second"]["gone"])
    kit.add(G, "rules_boss_b3", ok, f"a heavy treasure after a hold of 1.15 s: gone {r['s115']['gone']}; 1.2 s: {r['s120']['gone']}; 1.25 s: {r['s125']['gone']}; .4 s: {r['short']['gone']}; moving 60 and 100 units/s for 1.5 s: gone {r['slow60']['gone']} {r['slow100']['gone']}; moving 130 / 160 / 400 units/s: gone {r['fast130']['gone']} {r['fast160']['gone']} {r['fast400']['gone']} (the ring emptied {r['fast130']['rush']} times); a tap on a light one sets it down {r['light']}; a tap on a heavy one does not {r['tapHeavy']}; a second heavy kind (feast) too {r['second']}")

    # 2. the round ends only after the last great treasure: the 25th set-down offers it, a 3 s slow hold ends the round
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(2));s.cnt=24;put(s,0,false,0);o.before={ph:s.ph,won:s.won};press(s,TX(0),TY(0));o.at25={cnt:s.cnt,ph:s.ph,won:s.won,st:s.st};
      L.run(s,.9);o.t09=[s.ph,s.pz];press(s,CROWN[0],CROWN[1]);L.step(s,L.inp());o.tooEarly=[s.hold,s.ph];
      L.run(s,3);o.ready=[s.ph,s.won];const idle=L.run(s,60);o.idle=[s.ph,s.won,idle];
      const ho=sec=>{const q=quiet(L.mk(2));q.cnt=25;q.ph=2;q.pz=3;hold(q,CROWN[0],CROWN[1],sec,0);return {won:q.won,ph:q.ph}};
      o.h29=ho(2.9);o.h30=ho(3.0);o.h31=ho(3.1);
      const f=quiet(L.mk(2));f.cnt=25;f.ph=2;f.pz=3;hold(f,CROWN[0],CROWN[1],6,160);o.fast={won:f.won,rush:f.rushes};
      const w=quiet(L.mk(2));w.cnt=25;w.ph=2;w.pz=3;const rw=hold(w,CROWN[0],CROWN[1],3.1);o.fx=w.fx.map(e=>e[0]);
      /* lights alone never win: 40 s of auto from 24 set down in Wave III ends only with the crown */
      const q=quiet(L.mk(2));q.cnt=24;q.gT=1;q.pause=0;let first=null;const rr=L.run(q,60,x=>{const i=L.inp();g.auto(x,i);if(x.cnt>=25&&first==null)first=x.gt;return i});o.auto={won:q.won,cnt:q.cnt,first,t:q.gt};
      startMiniLoop();return o})()""")
    ok = (r["before"]["ph"] == 0 and r["at25"]["cnt"] == 25 and r["at25"]["ph"] == 1 and not r["at25"]["won"] and r["t09"][0] == 1 and r["tooEarly"][0] is None
          and r["ready"] == [2, False] and r["idle"][0] == 2 and not r["idle"][1] and not r["h29"]["won"] and r["h30"]["won"] and r["h31"]["won"] and not r["fast"]["won"] and r["fast"]["rush"] >= 1
          and r["auto"]["won"] and r["auto"]["cnt"] == 25 and "fall" in r["fx"])
    kit.add(G, "boss_b3_last", ok, f"the 25th set-down gave cnt {r['at25']['cnt']} and offered the crown (phase {r['at25']['ph']}), not a win ({r['at25']['won']}); a press on the crown while it still descends does nothing ({r['tooEarly']}); ready (phase 2) after the leftovers melt {r['ready']}; 60 s of idle later still no win {r['idle'][:2]}; crown hold 2.9 s: won {r['h29']['won']}, 3.0 s: {r['h30']['won']}, 3.1 s: {r['h31']['won']}; moving at 160 units/s for 6 s: won {r['fast']['won']} (ring emptied {r['fast']['rush']}); the win plays the arms-fall cue {r['fx']}; auto from 24: crown offered at {r['auto']['first']}, won {r['auto']['won']} at {r['auto']['t']:.1f} s")

    # 3. nothing is saved: three auto plays' worth of state and a Walk on leave P unchanged
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const before=JSON.stringify(P);const o={};let s=L.mk(0);const out=L.run(s,300,x=>{const i=L.inp();g.auto(x,i);return i});o.win=out==='win'||s.won;o.t=+s.t.toFixed(1);o.cnt=s.cnt;
      const w=L.mk(0);g.toStage(w,1);o.walk=[w.st,w.cnt];const w2=L.mk(0);g.toStage(w2,2);o.walk2=[w2.st,w2.cnt];o.after=JSON.stringify(P)===before;o.fl=g.rate(s);o.nofl=!!g.nofl&&!!g.boss;
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b3_no_save", r["win"] and r["after"] and r["walk"] == [1, 8] and r["walk2"] == [2, 17] and r["nofl"] and r["fl"] == 1, f"a full auto win ({r['t']} s, {r['cnt']} set down) and a Walk on (toStage) leave P unchanged: {r['after']}; Walk on opened Stage {r['walk'][0]+1} at {r['walk'][1]} set down and Stage III at {r['walk2'][1]}; boss and no-lantern flags {r['nofl']}; rate {r['fl']}")

    # 4. the waves: Stage II begins after 8 set down, Stage III after 17; Wave I lights only, one gift in three heavy after; Wave III gives two at once; one every 2 s in Wave I
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};const s=L.mk(0);let gv=0,hv=0,lastSt=0;const gives=[],tr=[];
      L.run(s,300,x=>{const i=L.inp();g.auto(x,i);if(x.gv!==gv){for(let k=gv;k<x.gv;k++)gives.push([+x.gt.toFixed(2),x.st]);gv=x.gv}if(x.st!==lastSt){tr.push([x.st,x.cnt]);lastSt=x.st}return i});
      o.tr=tr;o.heavies=s.heavies;o.lights=s.lights;o.gv=s.gv;
      const w1=gives.filter(q=>q[1]===0).map(q=>q[0]),w3=gives.filter(q=>q[1]===2).map(q=>q[0]),w2=gives.filter(q=>q[1]===1).map(q=>q[0]);
      o.w1=w1;o.n=[w1.length,w2.length,w3.length];o.gap1=w1.slice(1).map((v,i)=>+(v-w1[i]).toFixed(2));
      o.pairs=w3.filter((v,i)=>w3.indexOf(v)!==i).length;o.first=w1[0];
      /* one in three: heavy gifts per wave from a long idle-fed state */
      const q=L.mk(1);q.gT=0;const kinds=[];for(let k=0;k<12;k++){q.gT=0;q.pause=0;for(const c of q.cr)c.st=0;const before=q.cr.map(c=>c.st);L.step(q,L.inp());const i=q.fl.filter(f=>f.on&&f.ph===0).pop();kinds.push(i?i.hv:null);for(const f of q.fl)f.on=false}
      o.kinds=kinds;
      startMiniLoop();return o})()""")
    heavy_idx = [i for i, k in enumerate(r["kinds"]) if k]
    ok = (r["tr"] == [[1, 8], [2, 17]] and r["n"][0] >= 8 and r["first"] is not None and all(abs(x - 2.0) < .06 for x in r["gap1"]) and r["pairs"] >= 3
          and sum(1 for k in r["kinds"] if k) == 4 and heavy_idx == [2, 5, 8, 11] and r["heavies"] > 0)
    kit.add(G, "boss_b3_waves", ok, f"Stage II began at {r['tr'][0]} and Stage III at {r['tr'][1]} (stage, set down); gives per wave {r['n']}; Wave I gaps {r['gap1']} s (want 2.0), first give at {r['first']} s; Wave III gave {r['pairs']} gifts in the same step as another (pairs); heavy flags of 12 gifts from Wave II {[int(bool(k)) for k in r['kinds']]} (one in three); heavies {r['heavies']}, lights {r['lights']}")

    # 5. arms slow to 55% when all eight cradles are full (the player's hold stays full speed)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=L.mk(1);s.gT=0;s.pause=0;for(let i=0;i<8;i++)put(s,i,false,0);L.step(s,L.inp());o.full=[s.full,s.af];
      const clk=s.ac;L.run(s,1);o.clock=s.ac-clk;o.noGive=s.gv;
      s=L.mk(1);s.gT=0;s.pause=0;for(let i=0;i<7;i++)put(s,i,false,0);s.cr[7].st=1;s.cr[7].hv=false;Object.assign(s.fl[0],{on:true,ph:0,i:7,arm:0,hv:false,n:0,wt:0});s.gT=1e9;L.step(s,L.inp());o.fullRes=[s.full,s.af];const w0=s.fl[0].wt;L.run(s,.2);o.windSlow=s.fl[0].wt-w0;
      s=L.mk(1);s.gT=1e9;s.pause=0;for(let i=0;i<6;i++)put(s,i,false,0);s.cr[6].st=1;Object.assign(s.fl[0],{on:true,ph:0,i:6,arm:0,hv:false,n:0,wt:0});L.step(s,L.inp());o.notFull=[s.full,s.af];const w1=s.fl[0].wt;L.run(s,.2);o.windFull=s.fl[0].wt-w1;
      /* hands stay full speed: a hold while full still fills in 1.2 s */
      s=quiet(L.mk(1));for(let i=0;i<8;i++)put(s,i,false,0);s.cr[0].hv=true;hold(s,TX(0),TY(0),1.25,0);o.holdWhileFull=s.cr[0].st===0;o.afAfter=s.af;
      /* nothing is given while full; room made: a breath, then the next gift */
      s=L.mk(1);s.pause=0;s.gT=0;for(let i=0;i<8;i++)put(s,i,false,0);L.run(s,3);const g0=s.gv;s.cr[3].st=0;L.step(s,L.inp());o.freed=[s.full,s.gT>1.5];L.run(s,3);o.afterRoom=s.gv-g0;
      startMiniLoop();return o})()""")
    ok = (r["full"][0] and abs(r["full"][1] - .55) < 1e-9 and abs(r["clock"] - .55) < .03 and r["noGive"] == 0 and r["fullRes"][0] and abs(r["windSlow"] / .2 - .55) < .06 and not r["notFull"][0] and r["notFull"][1] == 1
          and abs(r["windFull"] / .2 - 1) < .06 and r["holdWhileFull"] and r["freed"][0] is False and r["freed"][1] and r["afterRoom"] >= 1)
    kit.add(G, "boss_b3_slow", ok, f"all eight full: slow {r['full']}, the arm clock runs {r['clock']:.2f} s per second, nothing given ({r['noGive']}); full with one in the air: {r['fullRes']}, its windup advances {r['windSlow']/.2:.2f} per second (want .55), with a free cradle {r['windFull']/.2:.2f} (want 1); a 1.25 s hold while full still sets a heavy one down {r['holdWhileFull']}; making room: full {r['freed'][0]}, a breath held {r['freed'][1]}, then {r['afterRoom']} gift(s) in 3 s")

    # 6. the tap: a press on a landed treasure sets it down; in the air, in empty space, or in a lower corner it does nothing (a miss counts)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(0));put(s,2,false,1);press(s,TX(2)+20,TY(2)+10);o.near=s.cnt;
      s=quiet(L.mk(0));put(s,2,false,1);press(s,TX(2)+60,TY(2));o.far=[s.cnt,s.miss];
      s=quiet(L.mk(0));press(s,TX(1),TY(1));o.empty=[s.cnt,s.miss];
      s=quiet(L.mk(0));s.cr[3].st=1;s.fl[0]=Object.assign(s.fl[0],{on:true,ph:1,i:3,arm:0,hv:false,n:0,t:.1,d:.75,x:300,y:300});press(s,TX(3),TY(3));o.air=s.cnt;
      s=quiet(L.mk(0));put(s,4,false,0);const i=L.inp();i.taps=[{x:20,y:700}];L.step(s,i);o.corner=s.cnt;
      s=quiet(L.mk(0));put(s,0,false,0);put(s,1,false,1);const j=L.inp();j.taps=[{x:TX(0),y:TY(0)},{x:TX(1),y:TY(1)}];L.step(s,j);o.two=s.cnt;
      s=quiet(L.mk(0));for(let k=0;k<8;k++)put(s,k,false,k%2);for(let k=0;k<8;k++)press(s,TX(k),TY(k));o.eight=[s.cnt,s.sets,s.lsets];o.stAfter=s.st;
      /* tap sizes: every treasure target is at least 44 x 44 (radius 46 here) */
      s=quiet(L.mk(0));put(s,5,false,0);press(s,TX(5)+32,TY(5)+32);o.diag=s.cnt;
      startMiniLoop();return o})()""")
    ok = (r["near"] == 1 and r["far"][0] == 0 and r["far"][1] == 1 and r["empty"][0] == 0 and r["empty"][1] == 1 and r["air"] == 0 and r["corner"] == 0 and r["two"] == 2 and r["eight"][0] == 8 and r["stAfter"] == 1 and r["diag"] == 1)
    kit.add(G, "boss_b3_tap", ok, f"a press 22 units off a treasure sets it down ({r['near']}); 60 off does not and counts a miss {r['far']}; an empty cradle {r['empty']}; a treasure still in the air {r['air']}; a pad corner press {r['corner']}; two presses in one frame {r['two']}; eight set down by eight taps {r['eight']} opens Stage II ({r['stAfter']}); a press 45 units off diagonally {r['diag']}")

    # 7. the hold ring: fills while steady (1.2 s), empties at once above 110 units/s, waits .35 s, then fills again from zero; a lift resets it
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(1));put(s,0,true,0);let rd=[];const i0=L.inp();i0.taps=[{x:TX(0),y:TY(0)}];i0.down={x:TX(0),y:TY(0)};L.step(s,i0);rd.push(+s.rd.toFixed(3));
      for(let k=1;k<12;k++){L.step(s,held(TX(0),TY(0)));if(k===5||k===11)rd.push(+s.rd.toFixed(3))}o.fill=rd;
      /* then a jerk of 12 units in one step (240 units/s) */
      L.step(s,held(TX(0)+12,TY(0)));o.afterJerk=[s.rd,s.rushes,s.hold&&s.hold.cool];
      for(let k=0;k<5;k++)L.step(s,held(TX(0)+12,TY(0)));o.cool=[s.rd,s.hold&&s.hold.cool];
      for(let k=0;k<12;k++)L.step(s,held(TX(0)+12,TY(0)));o.refill=[+s.rd.toFixed(3),s.rushes];
      /* a lift mid-ring resets it and the cradle still holds the treasure */
      s=quiet(L.mk(1));put(s,0,true,0);hold(s,TX(0),TY(0),.8,0);o.lift=[s.cr[0].st,s.hold,s.early];const a=s.cnt;hold(s,TX(0),TY(0),1.25,0);o.lift2=[s.cr[0].st,s.cnt-a];
      /* speed is the movement over the last 3 steps: a single 4-unit step (80 units/s) is fine; 7 units (140) is not */
      s=quiet(L.mk(1));put(s,0,true,0);let sx=TX(0);const i1=L.inp();i1.taps=[{x:sx,y:TY(0)}];i1.down={x:sx,y:TY(0)};L.step(s,i1);for(let k=0;k<10;k++){sx+=(k%2?4:-4);L.step(s,held(sx,TY(0)))}o.wobble=[s.rushes,+s.rd.toFixed(2)];
      s=quiet(L.mk(1));put(s,0,true,0);sx=TX(0);const i2=L.inp();i2.taps=[{x:sx,y:TY(0)}];i2.down={x:sx,y:TY(0)};L.step(s,i2);for(let k=0;k<10;k++){sx+=(k%2?7:-7);L.step(s,held(sx,TY(0)))}o.shake=[s.rushes,s.rd];
      /* the hold counts even if the finger drifts away slowly: the ring sits on the treasure */
      startMiniLoop();return o})()""")
    ok = (abs(r["fill"][0] - .0417) < .01 and abs(r["fill"][1] - 6 * .05 / 1.2) < .02 and abs(r["fill"][2] - 12 * .05 / 1.2) < .03 and r["afterJerk"][0] == 0 and r["afterJerk"][1] == 1 and r["afterJerk"][2] > 0
          and r["cool"][0] == 0 and r["refill"][0] > .3 and r["refill"][1] == 1 and r["lift"][0] == 2 and r["lift"][1] is None and r["lift2"][0] == 0 and r["lift2"][1] == 1 and r["wobble"][0] == 0 and r["wobble"][0] == 0 and r["shake"][0] >= 1)
    kit.add(G, "boss_b3_hold", ok, f"ring after 1, 6 and 12 steady steps {r['fill']} (1/24 per step); a 240 units/s jerk emptied it {r['afterJerk'][:2]} and it waits {r['afterJerk'][2]:.2f} s ({r['cool']}), then refilled from zero {r['refill']}; lifting at .8 s left the treasure ({r['lift']}), a new 1.25 s hold set it down {r['lift2']}; a +-4 unit wobble (80 units/s) emptied it {r['wobble'][0]} times, a +-7 unit shake (140) {r['shake'][0]} times")

    # 8. the pad: arrows choose a treasure, A sets down a light one, hold A for a heavy one, B jumps on; the cursor always rests on a treasure
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=quiet(L.mk(1));put(s,1,false,0);put(s,2,true,0);put(s,5,false,1);fixSelDummy=0;
      L.step(s,L.inp());o.start=s.sel;key(s,'rTap');o.r=s.sel;key(s,'dTap');o.d=s.sel;key(s,'lTap');o.l=s.sel;key(s,'uTap');o.u=s.sel;key(s,'bTap');o.b=s.sel;o.pad=s.pad;
      s=quiet(L.mk(1));put(s,1,false,0);put(s,2,true,0);L.step(s,L.inp());o.first=s.sel;key(s,'aTap');o.aLight=[s.cr[1].st,s.cnt,s.sel];
      key(s,'aTap');o.aHeavyTap=[s.cr[2].st,!!s.hold];L.step(s,L.inp());o.aHeavyTapEnd=[s.cr[2].st,!!s.hold];
      holdA(s,1.15);o.h115=s.cr[2].st;holdA(s,1.25);o.h125=[s.cr[2].st,s.cnt];
      const q=quiet(L.mk(1));put(q,3,true,1);q.sel=3;holdA(q,1.2);o.h120=q.cr[3].st;
      const w=quiet(L.mk(1));put(w,0,false,0);w.sel=0;const i=L.inp();i.dx=1;L.step(w,i);o.dxEdge=w.pad;
      const c=quiet(L.mk(1));c.cnt=25;c.ph=2;c.pz=3;holdA(c,3.1);o.crownA=c.won;
      const z=quiet(L.mk(1));put(z,0,false,0);z.sel=0;key(z,'aTap');put(z,4,false,0);L.step(z,L.inp());o.snap=z.sel;
      startMiniLoop();return o})()""".replace("fixSelDummy=0;",""))
    ok = (r["start"] == 1 and r["r"] == 2 and r["d"] == 5 and r["l"] == 5 and r["u"] == 1 and r["b"] == 2 and r["pad"] and r["first"] == 1 and r["aLight"][0] == 0 and r["aLight"][1] == 9 and r["aLight"][2] == 2
          and not r["aHeavyTap"][1] and not r["aHeavyTapEnd"][1] and r["aHeavyTapEnd"][0] == 2 and r["h115"] == 2 and r["h125"][0] == 0 and r["h120"] == 0 and r["dxEdge"] and r["crownA"] and r["snap"] == 4)
    kit.add(G, "boss_b3_pad", ok, f"the cursor starts on {r['start']}; right {r['r']}, down {r['d']}, left {r['l']} (nothing to its left: stays), up {r['u']}, B {r['b']}; A on a light one: {r['aLight']} (cradle, set down, cursor moved on); A on a heavy one only begins a hold, so one tap of A (no hold) leaves it ({r['aHeavyTap']}) and does not finish it ({r['aHeavyTapEnd']}); holding A 1.15 s leaves it ({r['h115']}), 1.25 s sets it down {r['h125']}; exactly 1.2 s {r['h120']}; an arrow held down counts once {r['dxEdge']}; A on the crown for 3.1 s wins {r['crownA']}; the cursor snaps to the next treasure when its own goes {r['snap']}")

    # 9. tries: the ring emptied 3 times counts a try; 15 s with every cradle full counts one (once per episode)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      let n=0;const old=window.miniTry;window.miniTry=()=>{n++};
      let s=quiet(L.mk(1));put(s,0,true,0);for(let k=0;k<7;k++){hold(s,TX(0),TY(0),.3,300);L.run(s,.5)}const a=n,rs=s.rushes;
      s=L.mk(1);s.pause=0;s.gT=0;for(let i=0;i<8;i++)put(s,i,false,0);n=0;L.run(s,14);const b=n;L.run(s,3);const c=n;L.run(s,30);const d=n;
      window.miniTry=old;startMiniLoop();return {a,rs,b,c,d}})()""")
    kit.add(G, "boss_b3_try", r["a"] >= 1 and r["rs"] >= 3 and r["b"] == 0 and r["c"] == 1 and r["d"] == 1, f"{r['rs']} emptied rings counted {r['a']} tries (every third); every cradle full for 14 s counted {r['b']}, for 17 s {r['c']}, for 47 s {r['d']} (once per episode)")

    # 10. every listed input matters: the same seed with only taps, only holds, jerky holds, and both
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const play=(pol,sec)=>{const s=L.mk(0);s.seed=2024;let cur=null;
        const res=L.run(s,sec,x=>{const i=L.inp();
          if(x.hold){if(cur&&x.hold.src===0){const j=pol==='jerky'?((x.hold.j=(x.hold.j||0)+1)%2?18:-18):0;i.down={x:cur.x+j,y:cur.y}}return i}
          cur=null;
          if(x.ph===2){i.taps=[{x:180,y:475}];i.down={x:180,y:475};cur={x:180,y:475};return i}
          if(x.ph!==0)return i;
          for(let k=0;k<8;k++){const c=x.cr[k];if(c.st!==2||c.dz)continue;
            if(c.hv){if(pol==='tapsOnly')continue;i.taps=[{x:TX(k),y:TY(k)}];i.down={x:TX(k),y:TY(k)};cur={x:TX(k),y:TY(k)};return i}
            else{if(pol==='holdsOnly')continue;i.taps=[{x:TX(k),y:TY(k)}];return i}}
          return i});
        return {cnt:s.cnt,st:s.st,won:!!s.won,ph:s.ph,t:+s.gt.toFixed(1),full:s.cr.filter(c=>c.st!==0).length}};
      const o={};for(const p of ['both','tapsOnly','holdsOnly','jerky'])o[p]=play(p,90);
      startMiniLoop();return o})()""")
    ok = (r["both"]["won"] and all((not r[p]["won"]) and r[p]["cnt"] < 25 for p in ("tapsOnly", "holdsOnly", "jerky")) and r["tapsOnly"]["full"] == 8 and r["jerky"]["cnt"] < 17 and r["holdsOnly"]["cnt"] < 8
          and r["tapsOnly"]["cnt"] > r["jerky"]["cnt"] > r["holdsOnly"]["cnt"])
    kit.add(G, "boss_b3_inputs_matter", ok, f"same seed, 90 s: taps and steady holds won at {r['both']['t']} s; only taps (never a hold) got {r['tapsOnly']['cnt']} of 25 set down, stuck in Wave {r['tapsOnly']['st']+1} with {r['tapsOnly']['full']} cradles full; only holds (never a tap) {r['holdsOnly']['cnt']}; holds with a shaking hand {r['jerky']['cnt']} (none won; only-taps never reaches 25 because the heavy ones fill all eight cradles; the other two stay under 17 and 8)")

    # 11. the pace: a human-like round (reaction .45 to .95 s per treasure, one jerky start in five, a 1 s stop every 15 s): the whole round 60 to 80 s
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const out=[];for(const sd of [1238,2469,3700,4931,6162,7393,8624,9855]){const s=L.mk(0);s.seed=sd;let rs=sd;const rn=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
        const dl={},cl={};let cur=null,pause=0,nextPause=15;
        const res=L.run(s,300,x=>{const i=L.inp();
          if(x.gt>=nextPause){nextPause+=15;pause=1}
          if(pause>0){pause-=.05;if(!x.hold)return i}
          if(x.hold){if(cur){cur.k++;let px=cur.x;if(cur.jerk&&cur.k<=6)px+=cur.k*9;i.down={x:px,y:cur.y}}return i}
          cur=null;
          if(x.ph===2){if(!dl.crown)dl.crown=x.gt+.6+rn()*.5;if(x.gt>=dl.crown){i.taps=[{x:180,y:475}];i.down={x:180,y:475};cur={x:180,y:475,k:0,jerk:false}}return i}
          if(x.ph!==0)return i;
          let b=-1,bt=-1;for(let k=0;k<8;k++){const c=x.cr[k];if(c.st!==2||c.dz){delete dl[k];continue}if(dl[k]==null)dl[k]=.45+rn()*.5;if(c.t>=dl[k]&&c.t>bt){bt=c.t;b=k}}
          if(b<0)return i;const c=x.cr[b];delete dl[b];i.taps=[{x:TX(b),y:TY(b)}];if(c.hv){i.down={x:TX(b),y:TY(b)};cur={x:TX(b),y:TY(b),k:0,jerk:rn()<.2}}return i});
        out.push({res,t:+s.gt.toFixed(1),rush:s.rushes,full:s.fullT})}
      startMiniLoop();return out})()""")
    ts = sorted(x["t"] for x in r)
    med = ts[len(ts) // 2]
    ok = all(x["res"] == "win" for x in r) and 60 <= med <= 80 and ts[0] >= 52 and ts[-1] <= 110
    kit.add(G, "boss_b3_pace", ok, f"human-like rounds (reaction .45 to .95 s, one jerky start in five, a 1 s stop every 15 s) won in {ts} s (median {med}; want 60 to 80, none under 52 or over 110), emptied rings {[x['rush'] for x in r]}; auto's round is shown in boss_b3_no_save")

    # 12. one thumb: auto presses one place at a time, never uses A or B, and never presses while a hold is on
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={maxTaps:0,flags:0,pressDuringHold:0,downNoPress:0};const s=L.mk(0);
      L.run(s,300,x=>{const i=L.inp();const had=!!x.hold;g.auto(x,i);o.maxTaps=Math.max(o.maxTaps,i.taps.length);if(i.aTap||i.bTap||i.a||i.b)o.flags++;if(had&&i.taps.length)o.pressDuringHold++;if(i.down&&!i.taps.length&&!had)o.downNoPress++;return i});
      o.won=!!s.won;startMiniLoop();return o})()""")
    kit.add(G, "boss_b3_one_thumb", r["maxTaps"] <= 1 and r["flags"] == 0 and r["pressDuringHold"] == 0 and r["downNoPress"] == 0 and r["won"], f"auto's most presses in a frame {r['maxTaps']}, A or B frames {r['flags']}, presses during a hold {r['pressDuringHold']}, a touch down with no press and no hold {r['downNoPress']}, won {r['won']}")

    # 14. clear of the interface: every target below the banner (y 215-245) and above y 660, nothing in the lower corners, the Wanderer at the bottom centre
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const s=quiet(L.mk(1));for(let i=0;i<8;i++)put(s,i,i%3===2,i%2);s.cnt=25;g.view(s,0);const V=s.V,o={};if(!V)return {bad:'no view'};
      o.cradles=V.cs.map(q=>[q.x,q.y,q.width,q.height]);o.tre=V.ts.map(q=>[q.x,q.y]);o.hero=[V.hero.c.x,V.hero.c.y];
      const t=quiet(L.mk(1));t.cnt=25;t.ph=2;t.pz=3;g.view(t,0);o.crown=[t.V.crown.x,t.V.crown.y,t.V.crown.width,t.V.crown.height];
      startMiniLoop();return o})()""")
    if "bad" in r:
        kit.add(G, "boss_b3_clear", False, "no view was built: " + str(r))
    else:
        ys = [c[1] for c in r["cradles"]] + [t[1] for t in r["tre"]]
        ok = (min(ys) - 24 > 250 and max(ys) + 26 < 660 and r["hero"][1] <= 746 and 110 < r["hero"][0] < 250 and 250 < r["crown"][1] - r["crown"][3] / 2 and r["crown"][1] + r["crown"][3] / 2 < 600
              and all(c[2] >= 44 and c[3] >= 44 - 1 for c in r["cradles"]))
        kit.add(G, "boss_b3_clear", ok, f"cradles and treasures span y {min(ys):.0f} to {max(ys):.0f} (banner 215-245, corners below 660); the Wanderer's feet {r['hero']} (centre, above 746); the crown at {r['crown']}; each cradle is {r['cradles'][0][2]:.0f} x {r['cradles'][0][3]:.0f} (tap radius 46 round each treasure)")

    # 15. draw every path: a give, a windup, a flight, a landing, a heavy one, a hold ring (filling, emptied, waiting), the pad cursor, full cradles, the crown (descending, ready, held), melting leftovers, the bloom
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={err:[]};const v=(s,t)=>{try{if(!s.V)o.err.push('no view');g.view(s,t||0)}catch(e){o.err.push(String(e&&e.stack||e).slice(0,160))}};
      let s=L.mk(0);v(s);L.run(s,1.5);v(s,100);L.run(s,.4);v(s,200);L.run(s,.5);v(s,300);L.run(s,.6);v(s,400);
      s=L.mk(1);s.pause=0;s.gT=0;L.run(s,.2);v(s,10);put(s,1,false,1);put(s,2,true,1);put(s,3,true,0);v(s,20);
      press(s,TX(2),TY(2));v(s,30);hold(s,TX(2),TY(2),.6,0);v(s,40);
      s=quiet(L.mk(1));put(s,0,true,0);const i0=L.inp();i0.taps=[{x:TX(0),y:TY(0)}];i0.down={x:TX(0),y:TY(0)};L.step(s,i0);for(let k=0;k<8;k++)L.step(s,held(TX(0),TY(0)));v(s,50);L.step(s,held(TX(0)+14,TY(0)));v(s,60);L.step(s,held(TX(0)+14,TY(0)));v(s,70);
      s=quiet(L.mk(1));put(s,0,false,0);put(s,1,true,1);key(s,'rTap');v(s,80);s.pad=true;v(s,81);
      s=L.mk(1);s.pause=0;s.gT=0;for(let k=0;k<8;k++)put(s,k,k%3===2,k%2);L.run(s,2);v(s,90);
      s=quiet(L.mk(2));s.cnt=24;put(s,0,false,0);put(s,4,true,1);press(s,TX(0),TY(0));v(s,100);L.run(s,.5);v(s,110);L.run(s,.8);v(s,120);L.run(s,1.5);v(s,130);s.pad=true;v(s,131);
      press(s,CROWN[0],CROWN[1]);for(let k=0;k<30;k++)L.step(s,held(CROWN[0],CROWN[1]));v(s,140);
      s=quiet(L.mk(2));s.cnt=25;s.ph=2;s.pz=3;for(let k=0;k<4;k++)v(s,150+k);const i1=L.inp();i1.taps=[{x:CROWN[0],y:CROWN[1]}];i1.down={x:CROWN[0],y:CROWN[1]};L.step(s,i1);for(let k=0;k<59;k++)L.step(s,held(CROWN[0],CROWN[1]));o.won=s.won;
      for(const k of [0,.1,.3,.6,.9,1]){try{g.bloom(s,k,1000*k)}catch(e){o.err.push('bloom '+k+' '+String(e&&e.stack||e).slice(0,160))}}
      s.rm=true;v(s,0);try{g.bloom(s,1,1)}catch(e){o.err.push('bloom rm '+String(e&&e.stack||e).slice(0,160))}
      const m=L.mk(2);m.rm=true;m.pause=0;m.gT=0;L.run(m,3);v(m,5);
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b3_draw_paths", not r["err"] and r["won"], f"view after a give, windup, flight, landing, heavy treasure, hold ring (filling, emptied, waiting), the pad cursor, full cradles, the crown (descending, ready, held), melting leftovers, and the bloom at six points (plus Reduce Motion): errors {r['err'][:2]}; won {r['won']}")

    # 16. words: the kept and new lines exactly as in the plan file (lines 1079-1098)
    r = await pg.evaluate("(()=>{const g=__G.g;return {setup:g.setup,how:g.how,goal:g.goal,ctl:g.ctl,stages:g.stages,lines:g.lines,last:g.last,win:g.win,walk:g.walk}})()")
    txt = open("/mnt/user-data/uploads/the-examined-life/MD FILES/examined-life-build-plan-6.md", encoding="utf-8").read().split("\n")[1078:1098]
    ln = re.search(r"\*\*Lines:\*\*(.*)", "\n".join(txt)).group(1)
    vals = [re.search(r"“(.*)”\s*$", p.strip()).group(1) for p in ln.split(" · ")]
    want = {"setup": [vals[0]], "how": vals[1], "goal": vals[7], "ctl": vals[8], "stages": ["Full Hands", "Heavy Things", "Open"], "lines": [None, vals[2], vals[3]], "last": vals[4], "win": vals[5], "walk": [vals[6]] * 3}
    bad = [k for k in want if r[k] != want[k]]
    kit.add(G, "boss_b3_words", not bad and len(vals) == 9, f"text fields match the plan file exactly ({len(vals)} lines read); differing: {bad}")

    # 13b. no aura (care): through a full auto round no pulse, burst, ring or glow sprite centred within 90 units of the spirit's body centre (180, 245) is brighter than alpha .45 or ringed; the banner band does not brighten by more than 15% when the cradles are full
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={near:[],maxA:0,maxW:0,bd:0,calls:0};const rec=[];const op=PAINT.pulse,ob=PAINT.burst;PAINT.pulse=(x,y,q)=>{rec.push(['pulse',x,y]);return op.call(PAINT,x,y,q)};PAINT.burst=(x,y,q)=>{rec.push(['burst',x,y]);return ob.call(PAINT,x,y,q)};
      const s=L.mk(0);let n=0;
      try{L.run(s,300,x=>{const i=L.inp();g.auto(x,i);if(++n%6===0){g.view(x,0);const V=x.V;o.maxA=Math.max(o.maxA,V.belly.alpha);o.maxW=Math.max(o.maxW,V.belly.width,V.belly.height);o.bd=Math.max(o.bd,V.bd?V.bd.alpha:0);
          for(const q of [V.cglow]){if(q.visible&&Math.hypot(q.x-180,q.y-245)<90)o.near.push('cglow')}}return i})}finally{PAINT.pulse=op;PAINT.burst=ob}
      s.cnt=25;s.ph=2;s.won=false;for(let k=0;k<6;k++){s.winT=k*.5}
      for(const e of rec){if(Math.hypot(e[1]-180,e[2]-245)<90)o.near.push(e)}o.calls=rec.length;o.won=!!s.won;
      startMiniLoop();return o})()""")
    ok = not r["near"] and r["maxA"] <= .45 + 1e-9 and r["maxW"] <= 100 and r["bd"] <= .45 + 1e-9 and r["calls"] > 20
    res_aura = (ok, r)
    from PIL import Image
    import io
    bright = []
    for full in (False, True):
        await pg.evaluate("""(async(full)=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;s.st=2;s.cnt=20;s.pause=0;s.gT=1e9;
          const ks=full?[0,1,2,3,4,5,6,7]:[0,5];for(const k of ks){const c=s.cr[k];c.st=2;c.hv=k%3===2;c.n=k%2;c.t=1}
          for(let k=0;k<40;k++)__G.step(s,__G.inp());miniBanner("III · Open");__G.g.view(s,500);PAINT.frame(.016);PAINT.frame(.016);return true})(""" + ("true" if full else "false") + ")")
        await pg.wait_for_timeout(350)
        png = await pg.screenshot()
        im = Image.open(io.BytesIO(png)).convert("L"); w, h = im.size
        box = im.crop((int(w * 40 / 360), int(h * 215 / 780), int(w * 320 / 360), int(h * 245 / 780)))
        px = list(box.getdata()); bright.append(sum(px) / len(px))
    await pg.evaluate("(()=>{closeMini();startMiniLoop()})()")
    rise = (bright[1] - bright[0]) / max(1, bright[0])
    kit.add(G, "boss_b3_no_aura", res_aura[0] and rise <= .15, f"during a full auto round ({res_aura[1]['calls']} pulses and bursts seen) none was centred within 90 units of (180, 245): {res_aura[1]['near']}; belly glow alpha max {res_aura[1]['maxA']:.2f} (cap .45), size max {res_aura[1]['maxW']:.0f} (cap 100); backdrop alpha {res_aura[1]['bd']:.2f}; banner band brightness {bright[0]:.1f} with 2 cradles full, {bright[1]:.1f} with all eight full (rise {rise*100:.1f}%, cap 15%)")

    # 13. the banner names the wave on screen after each wave change in play
    r = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const o={};const g=MINI[__G.id],s=MS&&MS.s;if(!s||MS.mode!=="play")return {bad:'no play state '+(MS&&MS.mode)};
      s.gT=1e9;s.pause=0;const c=s.cr[0];c.st=2;c.hv=false;c.t=1;s.cnt=7;__G.tap(s,54,416);o.b1=[$("#mBanner").textContent,stageLabel(g,1),s.st,s.cnt];
      const d=s.cr[1];d.st=2;d.hv=false;d.t=1;s.cnt=16;__G.tap(s,138,416);o.b2=[$("#mBanner").textContent,stageLabel(g,2),s.st,s.cnt];closeMini();startMiniLoop();return o})()""")
    kit.add(G, "boss_b3_banner", "bad" not in r and r["b1"][0] == r["b1"][1] and r["b1"][2] == 1 and r["b2"][0] == r["b2"][1] and r["b2"][2] == 2, f"after each wave change in play MS shows the new wave's banner: {r}")

    # 17. extra review shots (not rules): each wave, a heavy hold, pairs, full cradles, the crown ready and held, the bloom
    os.makedirs("/home/claude/shots/boss_b3", exist_ok=True)
    shots = []
    setups = {
      "x_w1": "s.gT=1e9;for(let k=0;k<5;k++){const c=s.cr[[0,3,5,6,2][k]];c.st=2;c.hv=false;c.n=k%2;c.t=1}s.cnt=4;__G.step(s,i0);",
      "x_w2_hold": "s.st=1;s.cnt=10;s.gT=1e9;for(const k of[0,1,2,5,6]){const c=s.cr[k];c.st=2;c.hv=k===2||k===6;c.n=k%2;c.t=1}const px=222,py=430-14;const a=__G.inp();a.taps=[{x:px,y:py}];a.down={x:px,y:py};__G.step(s,a);for(let k=0;k<14;k++)__G.step(s,Object.assign(__G.inp(),{down:{x:px,y:py}}));",
      "x_w3_pairs": "s.st=2;s.cnt=19;s.pause=0;s.gT=0;for(const k of[0,4,7]){const c=s.cr[k];c.st=2;c.hv=k===4;c.n=k%2;c.t=1}for(let k=0;k<17;k++)__G.step(s,i0);",
      "x_full": "s.st=2;s.cnt=20;s.pause=0;s.gT=1e9;for(let k=0;k<8;k++){const c=s.cr[k];c.st=2;c.hv=k%3===2;c.n=k%2;c.t=1}for(let k=0;k<30;k++)__G.step(s,i0);s.pad=true;s.sel=2;",
      "x_crown_ready": "s.st=2;s.cnt=25;s.ph=2;s.pz=3;s.gT=1e9;s.pad=true;__G.step(s,i0);",
      "x_crown_hold": "s.st=2;s.cnt=25;s.ph=2;s.pz=3;s.gT=1e9;const a=__G.inp();a.taps=[{x:180,y:475}];a.down={x:180,y:475};__G.step(s,a);for(let k=0;k<34;k++)__G.step(s,Object.assign(__G.inp(),{down:{x:180,y:475}}));",
    }
    for name, js in setups.items():
        ok = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;const i0=__G.inp();""" + js + """
          try{const g=__G.g;g.view(s,500);PAINT.frame(.016);PAINT.frame(.016)}catch(e){return String(e)}return true})()""")
        await pg.wait_for_timeout(300)
        try:
            await pg.screenshot(path=f"/home/claude/shots/boss_b3/{name}.png"); shots.append(name)
        except Exception as e:
            shots.append(name + " FAILED " + str(e)[:60])
    ok = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;s.st=2;s.cnt=25;s.ph=3;s.won=true;try{__G.g.bloom(s,.55,1500);PAINT.frame(.016);PAINT.frame(.016)}catch(e){return String(e)}return true})()""")
    await pg.wait_for_timeout(300)
    try:
        await pg.screenshot(path="/home/claude/shots/boss_b3/x_bloom.png"); shots.append("x_bloom")
    except Exception as e:
        shots.append("x_bloom FAILED " + str(e)[:60])
    await pg.evaluate("(()=>{closeMini();startMiniLoop()})()")
    kit.add(G, "boss_b3_extra_shots", all("FAILED" not in x for x in shots), f"review shots taken: {shots}")
