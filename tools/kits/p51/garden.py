# The Garden Table (garden): rule checks for brief C.10. Run by tools/kit.py on a fresh page (see tools/PAINT-KIT.md).
# Constants below mirror mini/g/garden.js: seats x 52,116,180,244,308 (centre y 420 for a drop), stream dish centre y 544, lanterns x 58,138,222,302 at y 105.

HELP = """
const L=__G,g=L.g,SX=[52,116,180,244,308],DY=544,LX=[58,138,222,302];
const dish=(s,n,x)=>{s.dishes.push({id:++s.did,n,x,held:false,sq:0});return s.dishes[s.dishes.length-1]};
const serveTo=(s,slot,n,want)=>{s.dishes.length=0;const p=s.occ[slot];if(want)p.want=want;dish(s,n,200);L.tap(s,200,DY);L.tap(s,SX[slot],420);return p};
const draw=s=>{try{g.view(s,500);return null}catch(e){return String(e&&e.message||e)}};
const settle=(s,n)=>{for(let i=0;i<(n||40);i++)L.step(s)};
"""


async def run(kit, b, pg, G):
    # 1. the defining rules: simple +10; a grand dish always makes a cloud (fed, empty++, a grey cloud over him, -1.2 calm/s); Epicurus waves it away; a lonely guest is helped only by a friend
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={grand:[],views:[]};
      {const s=L.mk(0);const p=serveTo(s,1,"bread","f");o.simple={calm:s.calm,left:s.dishes.filter(d=>d.n==="bread").length,want:p.want}}
      for(const [n,w] of [["pie","f"],["goblet","d"],["tower","f"]]){const s=L.mk(0);s.calm=50;const p=serveTo(s,1,n,w);const c0=s.calm;const e=s.empty;L.run(s,1.0);
        o.grand.push({cloud:p.cloudT>0,empty:e,calm0:c0,drain:+(c0-s.calm).toFixed(2)});o.views.push(draw(s))}
      {const s=L.mk(0);s.calm=50;const p=serveTo(s,1,"pie","f");L.run(s,11);o.cloudEnd=p.cloudT<=0;o.drain10=+(50-s.calm).toFixed(2)}
      {const s=L.mk(0);s.calm=50;const ep=s.occ[2];ep.want="f";s.dishes.length=0;dish(s,"pie",200);L.tap(s,200,DY);L.tap(s,SX[2],420);o.epi={wave:ep.wave>0,cloud:ep.cloudT,empty:s.empty,calm:s.calm,back:s.dishes.filter(d=>d.n==="pie"&&!d.held).length};o.views.push(draw(s))}
      {const s=L.mk(1);for(let i=0;i<90;i++)L.step(s);const p=s.occ[0];o.lonely={on:p.lonely};s.dishes.length=0;const c0=s.calm;
        serveTo(s,0,"bread","f");o.fed={bought:s.bought,calm:s.calm-c0,still:p.lonely};o.views.push(draw(s));
        for(let i=0;i<600&&!(s.fr[0]&&s.fr[0].st==="wait");i++)L.step(s);const f=s.fr[0],c1=s.calm;
        L.drag(s,f.x,f.y-46,SX[1],420+30,.8);o.friend={seated:!!(s.occ[1]&&s.occ[1].kind==="friend"),cured:!p.lonely,gain:+(s.calm-c1).toFixed(2)};o.views.push(draw(s))}
      startMiniLoop();return o})()""")
    ok = (r["simple"] == {"calm": 10, "left": 0, "want": None}
          and all(x["cloud"] and x["empty"] == 1 and 1.1 <= x["drain"] <= 1.3 for x in r["grand"])
          and r["cloudEnd"] and 11.5 <= r["drain10"] <= 12.5
          and r["epi"]["wave"] and r["epi"]["cloud"] == 0 and r["epi"]["empty"] == 0 and r["epi"]["calm"] == 50 and r["epi"]["back"] == 1
          and r["lonely"]["on"] and r["fed"] == {"bought": 1, "calm": 0, "still": True}
          and r["friend"]["seated"] and r["friend"]["cured"] and 19.9 <= r["friend"]["gain"] <= 20.6 and not any(r["views"]))
    kit.add(G, "rules_garden", ok, f"simple {r['simple']}; grand (pie, goblet, tower): {r['grand']}; cloud over after 10 s {r['cloudEnd']}, drain {r['drain10']}; Epicurus {r['epi']}; lonely after 4 s {r['lonely']}; food to a lonely guest {r['fed']}; a friend {r['friend']}; view errors {[v for v in r['views'] if v]}")

    # 2. pleasant: +4, a second one to the same guest within 15 s gives nothing, after 15 s it counts again
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);const p=serveTo(s,1,"honey","f");const a=s.calm;
      serveTo(s,1,"grapes","f");const b2=s.calm;s.t+=16;serveTo(s,1,"fish","f");const c=s.calm;
      const s2=L.mk(0);const q=serveTo(s2,1,"honey","f");const t1=s2.t;serveTo(s2,3,"honey","f");const other=s2.calm;
      startMiniLoop();return {a,b2,c,other}})()""")
    kit.add(G, "garden_pleasant_cap", r == {"a": 4, "b2": 4, "c": 8, "other": 8},
            f"pleasant +4, then a second within 15 s: {r['b2']} (want 4), after 16 s: {r['c']} (want 8), a pleasant dish to another guest counts: {r['other']} (want 8)")

    # 3. a moth is cured only at its own lantern; a wrong lantern sends it back (wrong++); a drop in the air sends it back with no count; the fourth cure joins the lanterns
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(2),o={views:[],cure:[]};
      const wait=()=>{for(let i=0;i<400&&!(s.moth&&s.moth.st==='hover');i++)L.step(s);return s.moth};
      s.stT=9;s.calm=20;let m=wait();o.first=!!m;const k=m.k;const wi=s.lo.findIndex(x=>x!==k),ri=s.lo.indexOf(k);
      L.drag(s,m.x,m.y,LX[wi],105+30,.8);o.wrong={wrong:s.wrong,cured:s.cured,st:s.moth&&s.moth.st,lit:s.lit.join('')};o.views.push(draw(s));settle(s,20);o.back=s.moth&&s.moth.st;
      L.drag(s,s.moth.x,s.moth.y,180,250,.8);o.air={wrong:s.wrong,st:s.moth&&s.moth.st};settle(s,20);
      const c0=s.calm,mp=s.moth.p;L.drag(s,s.moth.x,s.moth.y,LX[ri],105+30,.8);o.right={wrong:s.wrong,cured:s.cured,gain:+(s.calm-c0).toFixed(2),lit:s.lit.join(''),fear:mp.fear};o.views.push(draw(s));settle(s,30);o.gone=!s.moth;
      for(let n=0;n<3;n++){s.calm=88;s.stT=Math.max(s.stT,s.lastCure+9);for(let i=0;i<600&&!(s.moth&&s.moth.st==='hover');i++)L.step(s);m=s.moth;if(!m)break;const j=s.lo.indexOf(m.k);L.drag(s,m.x,m.y,LX[j],135,.8);settle(s,25);if(s.out)break}
      o.join={cured:s.cured,join0:s.join0>=0,lit:s.lit.join(''),out:s.out&&s.out.k};for(let i=0;i<60;i++)L.step(s);o.joinK=+s.joinK.toFixed(2);o.views.push(draw(s));
      startMiniLoop();return o})()""")
    ok = (r["first"] and r["wrong"] == {"wrong": 1, "cured": 0, "st": "back", "lit": "0000"} and r["back"] == "hover"
          and r["air"] == {"wrong": 1, "st": "back"} and r["right"]["wrong"] == 1 and r["right"]["cured"] == 1 and 11.9 <= r["right"]["gain"] <= 12.1
          and r["right"]["fear"] == -1 and r["gone"] and r["join"]["cured"] == 4 and r["join"]["join0"] and r["join"]["lit"] == "1111" and r["join"]["out"] == "tab"
          and r["joinK"] == 1 and not any(r["views"]))
    kit.add(G, "garden_moth_match", ok, f"wrong lantern {r['wrong']} then back {r['back']}; dropped in the air {r['air']}; right lantern {r['right']}; four cures: {r['join']}, lanterns joined {r['joinK']}; view errors {[v for v in r['views'] if v]}")

    # 4. a dish the guest does not want, or dropped off every guest, goes back to the stream (mash guard); a pad pick and place works, B cancels
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={views:[]};
      {const s=L.mk(0);s.calm=30;const p=serveTo(s,1,"water","f");o.wrongKind={calm:s.calm,back:s.dishes.filter(d=>d.n==="water"&&!d.held).length,want:p.want,held:!!s.hold}}
      {const s=L.mk(0);s.calm=30;s.dishes.length=0;dish(s,"bread",200);L.tap(s,200,DY);L.tap(s,180,300);o.off={calm:s.calm,back:s.dishes.length,held:!!s.hold,empty:s.empty,bought:s.bought};o.views.push(draw(s))}
      {const s=L.mk(0);s.calm=30;s.dishes.length=0;s.occ[1].want="f";s.occ[3].want="f";dish(s,"bread",200);L.step(s);
        L.key(s,'aTap');o.pick=!!s.hold;L.key(s,'uTap');L.key(s,'lTap');o.view1=draw(s);L.key(s,'aTap');o.pad={calm:s.calm,held:!!s.hold,gone:s.dishes.filter(d=>d.n==="bread").length}
        dish(s,"bread",200);L.key(s,'dTap');L.key(s,'aTap');const pk=!!s.hold;L.key(s,'bTap');o.cancel={picked:pk,held:!!s.hold,back:s.dishes.filter(d=>d.n==="bread"&&!d.held).length};o.views.push(draw(s))}
      {const s=L.mk(0);s.calm=30;s.dishes.length=0;s.occ[1].want="f";dish(s,"bread",200);L.drag(s,200,DY,116,420+30,.8);o.touch={calm:s.calm}}
      startMiniLoop();return o})()""")
    ok = (r["wrongKind"] == {"calm": 30, "back": 1, "want": "f", "held": False} and r["off"] == {"calm": 30, "back": 1, "held": False, "empty": 0, "bought": 0}
          and r["pick"] and r["pad"]["calm"] == 40 and not r["pad"]["held"] and r["pad"]["gone"] == 0 and r["cancel"] == {"picked": True, "held": False, "back": 1}
          and r["touch"]["calm"] == 40 and not any(r["views"]) and not r["view1"])
    kit.add(G, "garden_returns", ok, f"wrong kind {r['wrongKind']}; dropped off a guest {r['off']}; pad pick and place {r['pad']} (pick {r['pick']}); B cancels {r['cancel']}; touch drag {r['touch']}; view errors {[v for v in r['views'] if v]}")

    # 5. each stage ends on its goal: I at calm 100, II at calm 100 with both friends seated (the gate swings shut), III at the fourth cure with calm 100; each outro hands over to the next stage
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={views:[]};
      {const s=L.mk(0);s.calm=95;serveTo(s,1,"bread","f");o.s1a=s.out&&s.out.k;let n=0;while(s.st===0&&n++<80){L.step(s);if(n===20)o.views.push(draw(s))}o.s1=s.st}
      {const s=L.mk(1);s.calm=100;L.step(s);o.noFriends=!s.out;s.frS=2;L.step(s);o.s2a=s.out&&s.out.k;let n=0;while(s.st===1&&n++<100){L.step(s);if(n===25)o.views.push(draw(s))}o.s2=s.st;o.gate=s.gateK}
      {const s=L.mk(2);s.calm=100;L.step(s);o.noMoths=!s.out;s.cured=4;s.join0=0;s.lit=[1,1,1,1];L.step(s);o.s3a=s.out&&s.out.k;let n=0,r=null;while(r!=="win"&&n++<120){r=L.step(s);if(n===30||n===60)o.views.push(draw(s))}o.won=r==="win";
        for(const fl of [1,2,3]){const q=fl===1?s:L.mk(2);q._fl=fl;try{g.bloom(q,.3,500);g.bloom(q,1,1000)}catch(e){o.views.push(String(e))}}}
      startMiniLoop();return o})()""")
    ok = (r["s1a"] == "bread" and r["s1"] == 1 and r["noFriends"] and r["s2a"] == "gate" and r["s2"] == 2 and r["gate"] == 1 and r["noMoths"] and r["s3a"] == "tab" and r["won"] and not any(r["views"]))
    kit.add(G, "garden_stage_ends", ok, f"I {r['s1a']} -> stage {r['s1']}; II with no friends seated ended: {not r['noFriends']}, then {r['s2a']} -> stage {r['s2']}, gate {r['gate']}; III with no cures ended: {not r['noMoths']}, then {r['s3a']}, win {r['won']}; view errors {[v for v in r['views'] if v]}")

    # 6. a human-like play: waits 0.6 to 1.2 s before each move, drags for 0.8 s, and once per stage serves a pleasant dish to the same guest twice and drops one dish in the stream; each stage 40 to 75 s, 2 or 3 lanterns
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);s.autoN=16;let sd=99;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
      const T=[];let last=0,t0=0,res=null,did=-1;
      const idle=()=>s.au&&!s.au.m&&s.au.cool===0&&!s.hold;
      for(let i=0;i<5600&&res!=='win';i++){
        if(did!==s.st&&s.stT>8&&idle()&&!s.out&&(s.st!==1||s.occ[2])){did=s.st;const ep=s.occ[2];
          s.dishes.length=0;ep.want='f';dish(s,'honey',200);L.tap(s,200,DY);L.tap(s,SX[2],420);ep.want='f';dish(s,'grapes',200);L.tap(s,200,DY);L.tap(s,SX[2],420);
          dish(s,'bread',200);L.tap(s,200,DY);L.tap(s,180,300)}
        s.autoCool=12+((rn()*13)|0);const inp=L.inp();g.auto(s,inp);res=L.step(s,inp,.05);
        if(s.st!==last){T.push(+(s.t-t0).toFixed(1));t0=s.t;last=s.st}}
      T.push(+(s.t-t0).toFixed(1));startMiniLoop();return {T,win:res==='win',rate:g.rate(s),e:s.empty,b:s.bought,w:s.wrong}})()""")
    kit.add(G, "garden_paced", r["win"] and len(r["T"]) == 3 and all(40 <= t <= 75 for t in r["T"]) and r["rate"] in (2, 3),
            f"human-like play: stage seconds {r['T']} (want 40 to 75 each), win {r['win']}, lanterns {r['rate']} (empty {r['e']}, bought {r['b']}, wrong {r['w']})")

    # 6b. mashing: 120 s of seeded random taps, drags and keys from Stage I; the guard holds if the mistake counts reach 3 (1 lantern) or no stage after Stage I was reached
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const out=[];
      for(const seed of [11,23]){const s=L.mk(0);let sd=seed,res=null,dr=null,err=null;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},cx=v=>Math.max(0,Math.min(360,v)),cy=v=>Math.max(0,Math.min(780,v));
        try{for(let i=0;i<2400&&res!=='win';i++){const p=L.inp();
          if(dr){dr.k++;if(dr.k>dr.n){p.ups=[{x:dr.x1,y:dr.y1,t:dr.n*50}];dr=null}else{const k=dr.k/dr.n,x=dr.x0+(dr.x1-dr.x0)*k,y=dr.y0+(dr.y1-dr.y0)*k;p.down={x,y};p.drag={x,y,dx:x-dr.px,dy:y-dr.py};p.fingers=1;dr.px=x;dr.py=y}}
          else if(rn()<.6){const tp={x:rn()*360,y:rn()*780};p.taps=[tp];p.tap=tp;if(rn()<.15){dr={x0:tp.x,y0:tp.y,x1:cx(tp.x+(rn()-.5)*160),y1:cy(tp.y+(rn()-.5)*160),n:3+(rn()*4|0),k:0,px:tp.x,py:tp.y};p.down={x:tp.x,y:tp.y};p.fingers=1}else p.ups=[{x:tp.x,y:tp.y,t:50}]}
          p.aTap=rn()<.2;p.bTap=rn()<.05;if(rn()<.1){p.dx=rn()<.5?-1:1;p[p.dx<0?'lTap':'rTap']=true}res=L.step(s,p,.05)}}catch(e){err=String(e).slice(0,200)}
        out.push({seed,st:s.st,won:res==='win',n:s.empty+s.bought+s.wrong,e:s.empty,b:s.bought,w:s.wrong,err})}
      startMiniLoop();return out})()""")
    kit.add(G, "garden_mash_counts", all(not x["err"] and (x["n"] >= 3 or (x["st"] == 0 and not x["won"])) for x in r),
            f"120 s of random mashing, two seeds: " + "; ".join(f"seed {x['seed']}: stage {x['st']+1}, won {x['won']}, empty {x['e']} bought {x['b']} wrong {x['w']}, error {x['err'] or 'none'}" for x in r) + " (want 3 or more mistakes, or still in Stage I)")

    # 7. miniTry: every third mistake (grand dish, food to a lonely guest, a moth at the wrong lantern) counts a try, so Walk on can show after a struggle
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const keep=window.miniTry;let n=0;window.miniTry=()=>{n++};const o={};
      const s=L.mk(0);for(let i=0;i<2;i++){s.calm=40;serveTo(s,1,"pie","f")}o.two=n;s.calm=40;serveTo(s,1,"pie","f");o.three=n;
      for(let i=0;i<3;i++){s.calm=40;serveTo(s,3,"tower","f")}o.six=n;window.miniTry=keep;startMiniLoop();return o})()""")
    kit.add(G, "garden_try", r == {"two": 0, "three": 1, "six": 2}, f"miniTry calls after 2, 3 and 6 mistakes: {r} (want 0, 1, 2)")

    # 8. the lantern table: 3 = no grand dish, nothing bought, wrong lanterns at most 1; 2 = empty <= 2 and bought <= 1; else 1
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({empty:0,bought:0,wrong:0},o));return [f({}),f({wrong:1}),f({wrong:2}),f({empty:1}),f({empty:2,bought:1}),f({bought:1}),f({empty:3}),f({bought:2}),f({wrong:5})]})()")
    kit.add(G, "garden_lanterns", rt == [3, 3, 2, 2, 2, 2, 1, 1, 2], f"rate for clean / 1 wrong / 2 wrong / 1 empty / 2 empty + 1 bought / 1 bought / 3 empty / 2 bought / 5 wrong = {rt} (want 3,3,2,2,2,2,1,1,2)")

    # 9. the view draws every path once: a held friend mid-drag, a sticky pick, a flying moth, a cloud, a lonely guest, the pad cursor on each zone
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const errs=[];const D=(s,t)=>{const e=draw(s);if(e)errs.push(t+': '+e)};
      {const s=L.mk(1);for(let i=0;i<260;i++)L.step(s);D(s,'lonely');const f=s.fr[0];if(f){const inp=L.inp();inp.tap={x:f.x,y:f.y-46};inp.taps=[inp.tap];inp.down={x:f.x,y:f.y-46};s.t+=.05;g.step(s,.05,inp);D(s,'friend held');
        for(let z=0;z<4;z++){L.key(s,'uTap');D(s,'cursor '+z)}}}
      {const s=L.mk(0);s.dishes.length=0;dish(s,"pie",200);L.tap(s,200,DY);D(s,'sticky');for(const k of ['uTap','dTap','lTap','rTap'])L.key(s,k);D(s,'pad')}
      {const s=L.mk(2);s.stT=9;s.calm=20;for(let i=0;i<400&&!(s.moth&&s.moth.st==='hover');i++){L.step(s);if(i===10)D(s,'moth in')}D(s,'moth hover');
        L.key(s,'uTap');L.key(s,'uTap');for(let i=0;i<4;i++)L.key(s,'rTap');D(s,'cursor lanterns');
        const m=s.moth,ri=s.lo.indexOf(m.k);L.drag(s,m.x,m.y,LX[ri],135,.5);D(s,'moth fly');settle(s,8);D(s,'moth fly 2');
        s.occ[1].cloudT=5;s.occ[3].lonely=true;s.occ[4].want='d';D(s,'states')}
      startMiniLoop();return errs})()""")
    kit.add(G, "garden_paths_view", not r, f"view errors: {r}")

