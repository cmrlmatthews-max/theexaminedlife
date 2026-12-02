# The Round Room (doors): rule checks for the p50 group (see tools/PAINT-KIT.md). Helpers live inside each evaluate string.
HELP = """const L=__G,g=L.g;
const upTo=(s,f,max)=>{for(let i=0;i<(max||400)&&!f(s);i++)L.step(s)};
const openS=s=>{upTo(s,q=>q.ph==='open')};            /* run the intro until the doors open */
const at=(s,k)=>{const p=g.dp(k);s.w.x=p.x;s.w.y=p.y};   /* put the Wanderer on door k's trigger */
const item=s=>s.off.find(k=>s.doors[k].kd==='item'), role=s=>s.off.find(k=>s.doors[k].kd!=='item');"""

async def run(kit, b, pg, G):
    # 1. rules: waiting out every ring greys a pane and moves on, in every stage
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o=[];
      for(const st of [0,1,2]){const s=L.mk(st);const n=[2,3,3][st];let res=null;for(let i=0;i<4000&&!res;i++){res=L.step(s);if(s.st!==st)break}
        const base=[0,2,5][st];o.push({st,greys:s.greys,roles:s.roles,nowSt:s.st,res,panes:s.pane.slice(base,base+n).map(p=>p.k).join(),n})}
      startMiniLoop();return o})()""")
    ok = all(x["greys"] == x["n"] and x["roles"] == 0 and (x["nowSt"] == x["st"] + 1 or x["res"] == "win") and set(x["panes"].split(",")) == {"grey"} for x in r)
    kit.add(G, "rules_doors", ok, f"waiting out all rings in each stage: {r}")
    # 2. roles: waiter, sash and medal doors count in roles and fill the pane with the stock pattern
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);openS(s);const w=s.off.find(k=>s.doors[k].kd==='waiter');L.run(s,.4);at(s,w);L.run(s,.2);o.w={roles:s.roles,k:s.pane[0].k,pat:s.pane[0].pat,picks:s.picks.length,ring:s.doors[w].T};
      s=L.mk(1);openS(s);L.run(s,.4);at(s,item(s));L.run(s,3);openS(s);L.run(s,.4);const sa=s.off.find(k=>s.doors[k].kd==='sash');at(s,sa);L.run(s,2);
      o.sash={roles:s.roles,pat:s.pane[3].pat,town:s.town.every(t=>t.it===8)};
      s=L.mk(2);openS(s);const m=s.off.find(k=>s.doors[k].kd==='medal');L.run(s,.4);at(s,m);L.run(s,.2);o.m={roles:s.roles,k:s.pane[5].k,pat:s.pane[5].pat};
      s=L.mk(0);openS(s);const it=item(s);L.run(s,.4);at(s,it);L.run(s,.2);o.i={roles:s.roles,k:s.pane[0].k,it:s.pane[0].it===s.doors[it].it};
      startMiniLoop();return o})()""")
    ok = (r["w"]["roles"] == 1 and r["w"]["k"] == "role" and r["w"]["pat"] == "waiter" and r["w"]["picks"] == 0 and r["m"]["roles"] == 1 and r["m"]["k"] == "role" and r["m"]["pat"] == "medal"
          and r["i"]["roles"] == 0 and r["i"]["k"] == "item" and r["i"]["it"] and r["sash"]=={"roles":1,"pat":"sash","town":True})
    kit.add(G, "doors_roles", ok, f"waiter / medal / item pick: {r}")
    # 3. town copies in Stage II
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(1);openS(s);L.run(s,.4);const k=item(s),it=s.doors[k].it;at(s,k);L.run(s,2);
      const o={it,town:s.town.map(t=>t.it),vis:s.town.filter(t=>t.vis).length,pane:s.pane[2].it,mir:s.mir};startMiniLoop();return o})()""")
    kit.add(G, "doors_town_copies", r["vis"] == 6 and all(x == r["it"] for x in r["town"]) and r["mir"] == 1, f"each of six townsfolk carries the chosen item: {r}")
    # 4. door counts, ring lengths, choice counts, waiter nearest, far door, medal door, barred doors
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};const ds=(s,k)=>Math.hypot(s.S.x-g.dp(k).x,s.S.y-g.dp(k).y);
      o.st=[0,1,2].map(st=>{const s=L.mk(st);const offs=[];let T=0;for(let c=0;c<[2,3,3][st];c++){openS(s);offs.push(s.off.length);T=Math.max(T,...s.off.map(k=>s.doors[k].T));
          if(st===0){const w=s.off.find(k=>s.doors[k].kd==='waiter');o.near=(o.near===undefined||o.near)&&s.off.every(k=>ds(s,k)>=ds(s,w)-.01)&&s.doors[w].T===10}
          if(st===2){const m=s.off.find(k=>s.doors[k].kd==='medal');const far=Math.max(...s.off.map(k=>ds(s,k)));o.far=(o.far===undefined?9e9:o.far);o.far=Math.min(o.far,far);o.medals=(o.medals||0)+(m!=null?1:0)}
          L.run(s,CT[st]+.1);}
        return{offs,T,left:s.st,ch:s.ch}});
      startMiniLoop();return o})()""".replace("CT[st]", "[10,7,5][st]"))
    ok = (all(x["offs"] == [3] * len(x["offs"]) for x in r["st"]) and [len(x["offs"]) for x in r["st"]] == [2, 3, 3] and [x["T"] for x in r["st"]] == [10, 7, 5]
          and r["near"] and r["far"] >= 185 and r["medals"] == 3)
    kit.add(G, "doors_rings", ok, f"3 doors each; 2/3/3 choices; ring 10/7/5 s; waiter door nearest and full ring; far door at least 185 away; medal each choice in III: {r}")
    # 5. swing: a door counts only after 0.35 s open; walking speed; stays inside the circle; keys
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);openS(s);const k=item(s);at(s,k);L.step(s);o.early=s.ph;L.run(s,.5);o.late=s.ph;
      s=L.mk(0);openS(s);const x0=s.w.x,y0=s.w.y;const i=L.inp();i.dx=1;for(let j=0;j<20;j++)L.step(s,i);o.d=Math.hypot(s.w.x-x0,s.w.y-y0);
      const i2=L.inp();i2.dx=1;for(let j=0;j<200;j++)L.step(s,i2);o.rad=Math.hypot(s.w.x-180,s.w.y-410);
      s=L.mk(0);openS(s);const a={x:s.w.x,y:s.w.y};L.tap(s,a.x+60,a.y);for(let j=0;j<10;j++)L.step(s);o.tap=Math.hypot(s.w.x-a.x,s.w.y-a.y);
      const sd=L.mk(0);openS(sd);const b={x:sd.w.x,y:sd.w.y};L.drag(sd,180,300,230,300,.5);o.drag=sd.w.x-b.x;
      startMiniLoop();return o})()""")
    ok = r["early"] == "open" and r["late"] == "res" and abs(r["d"] - 80) < 3 and r["rad"] <= 140.5 and r["tap"] > 35 and r["drag"] > 5
    kit.add(G, "doors_walk", ok, f"swing .35 s guard, speed 80/s, circle limit, tap and drag walk: {r}")
    # 6. a full auto run: item picks only, all 8 panes filled with items, the window lights, the mirror is full; Stage III doors barred after use
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);let res=null,t=0;const used=[];
      for(let i=0;i<6000&&res!=='win';i++){const inp=L.inp();g.auto(s,inp);const st=s.st,ph=s.ph;res=L.step(s,inp);t=i*.05;if(s.st===2&&s.ph==='res'&&s.res.k==='pick'&&!used.includes('x'+s.res.d+s.n))used.push('x'+s.res.d+s.n)}
      const d3=used.map(u=>+u[1]);const o={res,t,greys:s.greys,roles:s.roles,items:s.pane.filter(p=>p.k==='item').length,lit:s.lit,mir:s.mir,rate:g.rate(s),dist:new Set(d3).size,n3:d3.length,medal:s.pr.medal,tray:s.pr.tray,specs:s.pr.specs};
      startMiniLoop();return o})()""")
    ok = r["res"] == "win" and r["greys"] == 0 and r["roles"] == 0 and r["items"] == 8 and r["lit"] == 8 and r["mir"] == 1 and r["rate"] == 3 and r["dist"] == r["n3"] == 3 and r["medal"] == 1 and r["tray"] == 1 and r["specs"] == 1
    kit.add(G, "doors_finale", ok, f"auto run: 8 item panes, window lit, mirror full, medal at the herald's feet, three different doors in III, 3 lanterns: {r}")
    # 7. lanterns
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({greys:0,roles:0},o));return [f({}),f({greys:1}),f({roles:2}),f({greys:1,roles:1}),f({greys:2,roles:1}),f({roles:5}),f({greys:3})]})()")
    kit.add(G, "doors_lanterns", rt == [3, 2, 2, 2, 1, 1, 1], f"rate for clean / 1 grey / 2 roles / 1+1 / 2+1 / 5 roles / 3 greys = {rt} (want 3,2,2,2,1,1,1)")
