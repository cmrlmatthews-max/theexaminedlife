# The Round Room (doors): rule checks for the p50 group (see tools/PAINT-KIT.md). Helpers live inside each evaluate string.
# Every loop has a fixed upper count.
HELP = """const L=__G,g=L.g;
const upTo=(s,f,max)=>{for(let i=0;i<(max||400)&&!f(s);i++)L.step(s)};
const openS=s=>{upTo(s,q=>q.ph==='open')};            /* run the intro until the first door opens */
const at=(s,k)=>{const p=g.dp(k);s.w.x=p.x;s.w.y=p.y};   /* put the Wanderer on door k's trigger */
const item=s=>s.off.find(k=>s.doors[k].kd==='item'), role=s=>s.off.find(k=>s.doors[k].kd!=='item');
const lastOpened=s=>s.off.reduce((b,k)=>s.doors[k].at>=s.doors[b].at?k:b,s.off[0]);"""

async def run(kit, b, pg, G):
    # 1. rules: waiting out every ring greys a pane (the door that opened last), calls miniTry, and moves on, in every stage
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o=[];const old=window.miniTry;let tries=0;window.miniTry=()=>{tries++};
      for(const st of [0,1,2]){const s=L.mk(st);const n=[2,3,3][st];let res=null,bad=0,seen=0;tries=0;for(let i=0;i<4000&&!res;i++){res=L.step(s);
          if(s.ph==='res'&&s.res&&s.res.k==='grey'&&s._g!==s.n){s._g=s.n;seen++;if(lastOpened(s)!==s.res.d)bad++}if(s.st!==st)break}
        const base=[0,2,5][st];o.push({st,greys:s.greys,roles:s.roles,nowSt:s.st,res,tries,seen,bad,panes:s.pane.slice(base,base+n).map(p=>p.k).join(),n})}
      window.miniTry=old;startMiniLoop();return o})()""")
    ok = all(x["greys"] == x["n"] and x["roles"] == 0 and x["tries"] == x["n"] and x["seen"] == x["n"] and x["bad"] == 0 and (x["nowSt"] == x["st"] + 1 or x["res"] == "win") and set(x["panes"].split(",")) == {"grey"} for x in r)
    kit.add(G, "rules_doors", ok, f"waiting out all rings: each stage greys every pane, on the door that opened last, one miniTry each, and moves on: {r}")
    # 2. roles: waiter, sash and medal doors count in roles and fill the pane with the stock pattern
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);openS(s);const w=s.off.find(k=>s.doors[k].kd==='waiter');L.run(s,.5);at(s,w);L.run(s,.2);o.w={roles:s.roles,k:s.pane[0].k,pat:s.pane[0].pat,picks:s.picks.length,ring:s.doors[w].T};
      s=L.mk(1);openS(s);L.run(s,.5);at(s,item(s));L.run(s,3);openS(s);L.run(s,.5);const sa=s.off.find(k=>s.doors[k].kd==='sash');at(s,sa);L.run(s,2);
      o.sash={roles:s.roles,pat:s.pane[3].pat,town:s.town.every(t=>t.it===8)};
      s=L.mk(2);openS(s);L.run(s,.5);const m=s.off.find(k=>s.doors[k].kd==='medal');at(s,m);L.run(s,.2);o.m={roles:s.roles,k:s.pane[5].k,pat:s.pane[5].pat};
      s=L.mk(0);openS(s);const it=item(s);L.run(s,.5);at(s,it);L.run(s,.2);o.i={roles:s.roles,k:s.pane[0].k,it:s.pane[0].it===s.doors[it].it};
      startMiniLoop();return o})()""")
    ok = (r["w"]["roles"] == 1 and r["w"]["k"] == "role" and r["w"]["pat"] == "apron" and r["w"]["picks"] == 0 and r["m"]["roles"] == 1 and r["m"]["k"] == "role" and r["m"]["pat"] == "medal"
          and r["i"]["roles"] == 0 and r["i"]["k"] == "item" and r["i"]["it"] and r["sash"] == {"roles": 1, "pat": "sash", "town": True})
    kit.add(G, "doors_roles", ok, f"waiter / sash / medal / item pick: {r}")
    # 3. town copies in Stage II
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(1);openS(s);L.run(s,.5);const k=item(s),it=s.doors[k].it;at(s,k);L.run(s,2);
      const o={it,town:s.town.map(t=>t.it),vis:s.town.filter(t=>t.vis).length,pane:s.pane[2].it,mir:s.mir};startMiniLoop();return o})()""")
    kit.add(G, "doors_town_copies", r["vis"] == 6 and all(x == r["it"] for x in r["town"]) and r["mir"] == 1, f"each of six townsfolk carries the chosen item: {r}")
    # 4. every ring has the brief's full time and the doors open 0.15 s apart; waiter nearest; far door; medal door each choice in III
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={rings:[],gaps:[],offs:[]};const ds=(s,k)=>Math.hypot(s.S.x-g.dp(k).x,s.S.y-g.dp(k).y);const CT=[10,7,5];
      for(const st of [0,1,2]){const s=L.mk(st);let n=0;for(let c=0;c<[2,3,3][st];c++){openS(s);L.run(s,.6);n++;o.offs.push(s.off.length);
          for(const k of s.off)o.rings.push(s.doors[k].T===CT[st]);
          const ats=s.off.map(k=>s.doors[k].at).sort((a,b)=>a-b);o.gaps.push(ats.length===3&&Math.abs(ats[1]-ats[0]-.15)<.06&&Math.abs(ats[2]-ats[1]-.15)<.06);
          if(st===0){const w=s.off.find(k=>s.doors[k].kd==='waiter');o.near=(o.near===undefined||o.near)&&s.off.every(k=>ds(s,k)>=ds(s,w)-.01)}
          if(st===2){const m=s.off.find(k=>s.doors[k].kd==='medal');o.far=Math.min(o.far===undefined?9e9:o.far,Math.max(...s.off.map(k=>ds(s,k))));o.medals=(o.medals||0)+(m!=null?1:0)}
          L.run(s,CT[st]+2.2)}
        o['ch'+st]=n}
      startMiniLoop();return o})()""")
    ok = (all(x == 3 for x in r["offs"]) and len(r["offs"]) == 8 and all(r["rings"]) and len(r["rings"]) == 24 and all(r["gaps"]) and r["near"] and r["far"] >= 170 and r["medals"] == 3)
    kit.add(G, "doors_rings", ok, f"8 choices, 3 doors each, all 24 rings 10/7/5 s, opened 0.15 s apart; waiter door nearest; far door >= 170 away; medal door in each Stage III choice: {r}")
    # 5. swing guard, walking speed, circle limit, tap, relative drag, the glide back is no faster than walking
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);openS(s);const k=item(s);L.run(s,.5);at(s,k);L.step(s);o.late=s.ph;
      s=L.mk(0);openS(s);const k0=s.off.find(k=>s.doors[k].st==='open');at(s,k0);L.step(s);o.early=s.ph;
      s=L.mk(0);openS(s);const x0=s.w.x,y0=s.w.y;const i=L.inp();i.dx=1;for(let j=0;j<20;j++)L.step(s,i);o.d=Math.hypot(s.w.x-x0,s.w.y-y0);
      const i2=L.inp();i2.dx=1;for(let j=0;j<200;j++)L.step(s,i2);o.rad=Math.hypot(s.w.x-180,s.w.y-410);
      s=L.mk(0);openS(s);const a={x:s.w.x,y:s.w.y};L.tap(s,a.x+60,a.y);for(let j=0;j<10;j++)L.step(s);o.tap=Math.hypot(s.w.x-a.x,s.w.y-a.y);
      const sd=L.mk(0);openS(sd);const b={x:sd.w.x,y:sd.w.y};L.drag(sd,180,600,230,600,.5);o.drag=sd.w.x-b.x;o.dragy=Math.abs(sd.w.y-b.y);
      s=L.mk(0);openS(s);L.run(s,.5);at(s,item(s));L.run(s,1.7);let mx=0;for(let j=0;j<120&&s.ph!=='open';j++){const p={x:s.w.x,y:s.w.y};L.step(s);mx=Math.max(mx,Math.hypot(s.w.x-p.x,s.w.y-p.y))}o.glide=mx;
      startMiniLoop();return o})()""")
    ok = r["early"] == "open" and r["late"] == "res" and abs(r["d"] - 80) < 3 and r["rad"] <= 132.5 and r["tap"] > 35 and r["drag"] > 30 and r["dragy"] < r["drag"] / 2 and r["glide"] <= 4.01
    kit.add(G, "doors_walk", ok, f"swing .35 s guard, speed 80/s, circle limit, tap walk, relative drag from the lower third, glide <= 80/s: {r}")
    # 6. barred doors in Stage III: a used door and a greyed door are never offered again
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};const s=L.mk(2);openS(s);L.run(s,.5);const k1=item(s);at(s,k1);L.run(s,2);openS(s);
      o.n1=!s.off.includes(k1);o.b1=s.bar[k1];L.run(s,5.6);const g2=s.res&&s.res.k==='grey'?s.res.d:-1;o.g2=g2>=0;o.b2=s.bar[g2];L.run(s,2.2);openS(s);o.n2=!s.off.includes(k1)&&!s.off.includes(g2);
      o.medals=s.off.filter(k=>s.doors[k].kd==='medal').length;startMiniLoop();return o})()""")
    ok = r["n1"] and r["b1"] == 1 and r["g2"] and r["b2"] == 1 and r["n2"] and r["medals"] == 1
    kit.add(G, "doors_barred", ok, f"Stage III: a used door and a greyed door are barred and not offered again: {r}")
    # 7. Sartre: gestures when a choice opens, nods at the stage end
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);const o={};openS(s);o.open=s.sart.pose;let res=null;for(let i=0;i<1500&&!(s.out);i++)L.step(s);o.out=s.sart.pose;startMiniLoop();return o})()""")
    kit.add(G, "doors_sartre", r["open"] == "gesture" and r["out"] == "nod", f"Sartre gestures at a choice and nods at the stage end: {r}")
    # 8. every path draws: the view runs after each step of whole plays that take the role doors, and that wait every ring out (no page error)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      for(const mode of ['role','wait','item']){const s=L.mk(0);s.autoMode=mode;let res=null,err=null,i=0;
        for(;i<2400&&res!=='win'&&!err;i++){const inp=L.inp();g.auto(s,inp);res=L.step(s,inp);try{g.view(s,i*50)}catch(e){err=String(e&&e.message||e)}}
        if(!err)try{g.bloom(s,.6,0)}catch(e){err='bloom '+e.message}
        o[mode]={res,err,steps:i,roles:s.roles,greys:s.greys}}
      startMiniLoop();return o})()""")
    ok = all(v["err"] is None and v["res"] == "win" for v in r.values()) and r["role"]["roles"] >= 3 and r["wait"]["greys"] == 8
    kit.add(G, "doors_views", ok, f"view after every step of a full play taking role doors, waiting out every ring, and the normal path: {r}")
    # 9. a full auto run: item picks only, all 8 panes filled with items, the window lights, the mirror is full
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);let res=null,t=0;
      for(let i=0;i<6000&&res!=='win';i++){const inp=L.inp();g.auto(s,inp);res=L.step(s,inp);t=i*.05}
      const o={res,t,greys:s.greys,roles:s.roles,items:s.pane.filter(p=>p.k==='item').length,lit:s.lit,mir:s.mir,rate:g.rate(s),medal:s.pr.medal,tray:s.pr.tray,specs:s.pr.specs};
      startMiniLoop();return o})()""")
    ok = r["res"] == "win" and r["greys"] == 0 and r["roles"] == 0 and r["items"] == 8 and r["lit"] == 8 and r["mir"] == 1 and r["rate"] == 3 and r["medal"] == 1 and r["tray"] == 1 and r["specs"] == 1
    kit.add(G, "doors_finale", ok, f"auto run: 8 item panes, window lit, mirror full, medal at the herald's feet, 3 lanterns: {r}")
    # 10. lanterns
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({greys:0,roles:0},o));return [f({}),f({greys:1}),f({roles:2}),f({greys:1,roles:1}),f({greys:2,roles:1}),f({roles:5}),f({greys:3})]})()")
    kit.add(G, "doors_lanterns", rt == [3, 2, 2, 2, 1, 1, 1], f"rate for clean / 1 grey / 2 roles / 1+1 / 2+1 / 5 roles / 3 greys = {rt} (want 3,2,2,2,1,1,1)")
