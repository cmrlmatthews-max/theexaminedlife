# The Well-Tended Rose (rose): rule checks of the painted-game harness (tools/PAINT-KIT.md).
# Fresh states from __G.mk(stage), driven with step/tap/key/run; "paths" checks also call g.view.

HELP = """const L=__G,g=__G.g;
const give=(s,pi,k,side)=>{const p=s.plants[pi];p.sg.push({k,side:side||0,t:0});p.gap=99;return p};
const quiet=s=>{for(const p of s.plants)p.gap=99};
const BX=k=>g.LAY.TOOLS.find(b=>b.k===k).x,BYY=g.LAY.BY;
const press=(s,k)=>{L.tap(s,BX(k),BYY);L.run(s,.5)};
const view=s=>{try{g.view(s,0);return null}catch(e){return String(e&&e.stack||e).slice(0,160)}};"""

async def run(kit, b, pg, G):
    # 1. the defining rule: only the matching tool grows a plant; the urn and the frame always cost steps
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);quiet(s);give(s,0,'water');press(s,'prune');o.wrongStep=s.plants[0].step;o.wrongOver=s.over;press(s,'shade');press(s,'water');o.rightStep=s.plants[0].step;o.signGone=s.plants[0].sg.length;
      s=L.mk(0);quiet(s);s.plants[0].step=4;L.key(s,'aTap');o.aNone=s.floods;L.key(s,'bTap');L.key(s,'aTap');o.aFlood=s.floods;s=L.mk(0);quiet(s);s.plants[0].step=4;L.tap(s,52,500);o.urnStep=s.plants[0].step;o.floods=s.floods;o.urnRest=s.rest;
      s=L.mk(1);quiet(s);s.plants[0].step=4;s.shoots[1].on=true;s.shoots[1].g=1;s.frame={t:0,slot:1};const tp=g.LAY;
      const tp2=g.LAY.strayTip(s,1);L.tap(s,tp2.x,tp2.y);o.frStep=s.plants[0].step;o.forced=s.forced;o.frameGone=s.frame===null;
      s=L.mk(1);quiet(s);L.run(s,2);s.frT=0;L.run(s,.3);s.plants[0].step=4;const fl=!!s.frame;press(s,'prune');o.shears=[fl,s.forced,s.over,s.plants[0].step,s.frame===null];
      s=L.mk(1);quiet(s);L.run(s,2);s.frT=0;L.run(s,.3);give(s,0,'prune');s.plants[0].step=4;press(s,'prune');o.leafFirst=[s.forced,s.plants[0].step];
      startMiniLoop();return o})()""")
    kit.add(G, "rules_rose", r["wrongStep"] == 0 and r["wrongOver"] == 1 and r["rightStep"] == 1 and r["signGone"] == 0 and r["urnStep"] == 2 and r["floods"] == 1 and r["aNone"] == 0 and r["aFlood"] == 1 and 4.9 <= r["urnRest"] <= 5.0 and r["shears"] == [True, 1, 0, 3, True] and r["leafFirst"] == [0, 5] and r["frStep"] == 3 and r["forced"] == 1 and r["frameGone"], f"{r}")
    # 2. the stool: sitting rests the tools 1.5 s, then every sign shows its icon at once for 10 s
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};const s=L.mk(0);quiet(s);const p=s.plants[0];give(s,0,'water');p.sg[0].t=.1;o.before=g.iconOn(s,p.sg[0]);
      L.key(s,'dTap');L.run(s,.5);const ov=s.over;L.tap(s,BX('water'),BYY);o.restIgnored=s.over===ov&&p.step===0;L.run(s,1.2);o.attn=s.attn>0;
      p.sg.length=0;give(s,0,'shade');p.sg[0].t=.1;o.at1=g.iconOn(s,p.sg[0]);L.run(s,4.5);p.sg.length=0;give(s,0,'prune');p.sg[0].t=.1;o.at2=g.iconOn(s,p.sg[0]);
      L.run(s,5.6);p.sg.length=0;give(s,0,'prune');p.sg[0].t=.1;o.after=g.iconOn(s,p.sg[0]);o.attnEnd=s.attn;
      const s2=L.mk(0);quiet(s2);give(s2,0,'water');L.run(s2,1.4);const a=g.iconOn(s2,s2.plants[0].sg[0]);L.run(s2,.2);o.icon15=[a,g.iconOn(s2,s2.plants[0].sg[0])];
      startMiniLoop();return o})()""")
    kit.add(G, "rose_stool", (not r["before"]) and r["restIgnored"] and r["attn"] and r["at1"] and r["at2"] and not r["after"] and r["icon15"] == [False, True], f"{r}")
    # 3. Stage III ends only when all three plants bloom; a window lights for each; lanterns rise at the end
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};const s=L.mk(2);quiet(s);const ks=['water','shade','prune'];
      for(const p of s.plants)p.step=p.need-1;o.out=[];
      for(let i=0;i<3;i++){s.cur=i;give(s,i,ks[i]);press(s,ks[i]);o.out.push(!!s.out)}
      o.win=s.win.slice();o.blooms=s.plants.map(p=>p.bloom);const r=L.run(s,6);o.won=r==='win';o.lant=s.lant;startMiniLoop();return o})()""")
    kit.add(G, "rose_three_plants", r["out"] == [False, False, True] and r["win"] == [1, 1, 1] and all(r["blooms"]) and r["won"] and r["lant"] > .99, f"{r}")
    # 4. signs: answered grows a step, fades after 5 s (missed++), stage I needs 8 steps then the urn tips and Stage II opens
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};let s=L.mk(0);quiet(s);give(s,0,'prune');L.run(s,4.7);o.still=s.plants[0].sg.length;L.run(s,.5);o.fade=[s.plants[0].sg.length,s.missed];
      s=L.mk(0);quiet(s);s.plants[0].step=7;give(s,0,'shade');press(s,'shade');o.bloom=s.plants[0].bloom&&!!s.out;L.run(s,3);o.st=s.st;o.need=[8,10,6].join();
      s=L.mk(1);o.need2=s.plants[0].need;s=L.mk(2);o.need3=s.plants.map(p=>p.need);
      startMiniLoop();return o})()""")
    kit.add(G, "rose_signs", r["still"] == 1 and r["fade"] == [0, 1] and r["bloom"] and r["st"] == 1 and r["need2"] == 10 and r["need3"] == [6, 6, 6], f"{r}")
    # 5. over-watering and wrong tools: puddle (over++), a second within 8 s droops and costs a step; a wrong tool is a nope mark
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};let s=L.mk(0);quiet(s);const p=s.plants[0];p.step=3;press(s,'water');o.one=[s.over,p.step,p.drp>0,p.mark&&p.mark.k];
      press(s,'water');o.two=[s.over,p.step,p.drp>0];L.run(s,9);p.drp=0;press(s,'water');o.late=[s.over,p.step,p.drp>0];press(s,'shade');o.nope=[s.over,p.mark&&p.mark.k];
      startMiniLoop();return o})()""")
    kit.add(G, "rose_over", r["one"] == [1, 3, False, "pud"] and r["two"] == [2, 2, True] and r["late"] == [3, 2, False] and r["nope"] == [4, "nope"], f"{r}")
    # 6. Stage II: the game's own spawn gives two signs on opposite sides; the frame appears and expires; healthy shoots are left alone
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};let s=L.mk(1);const p=s.plants[0];o.dbl=null;
      for(let i=0;i<300;i++){p.sg.length=0;p.gap=0;L.step(s,L.inp());if(p.sg.length===2){o.dbl=p.sg.map(g=>g.side);break}}
      s=L.mk(1);quiet(s);L.run(s,2);s.frT=0;L.run(s,.3);o.frame=!!s.frame;L.run(s,7);o.gone=s.frame===null;o.forced=s.forced;
      L.tap(s,180,480);o.healthy=s.forced===0&&s.plants[0].step===0;o.shoots=s.shoots.filter(x=>x.on).length;startMiniLoop();return o})()""")
    kit.add(G, "rose_stage2", r["dbl"] is not None and r["dbl"][0] == -r["dbl"][1] and r["frame"] and r["gone"] and r["forced"] == 0 and r["healthy"] and r["shoots"] >= 2, f"{r}")
    # 7. mash guard: tools rest .4 s after a press
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};const s=L.mk(0);quiet(s);const p=s.plants[0];give(s,0,'water');give(s,0,'water');L.tap(s,BX('water'),BYY);L.run(s,.2);L.tap(s,BX('water'),BYY);o.fast=p.step;L.run(s,.5);L.tap(s,BX('water'),BYY);o.slow=p.step;
      let n=0;const keep=window.miniTry;window.miniTry=()=>{n++};const t=L.mk(0);quiet(t);for(let i=0;i<7;i++){L.run(t,.5);L.tap(t,BX('shade'),BYY)}o.over=t.over;o.tries=n;window.miniTry=keep;startMiniLoop();return o})()""")
    kit.add(G, "rose_mash_guard", r["fast"] == 1 and r["slow"] == 2 and r["over"] == 7 and r["tries"] == 2, f"{r}  (rest .4 s; every 3rd wrong tool calls miniTry)")
    # 8. Stage III signs are fainter: the icon waits 2.5 s
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(2);quiet(s);give(s,1,'water');L.run(s,2.0);const a=g.iconOn(s,s.plants[1].sg[0]);L.run(s,.6);startMiniLoop();return [a,g.iconOn(s,s.plants[1].sg[0])]})()""")
    kit.add(G, "rose_faint_icons", r == [False, True], f"icon at 2.0 s / 2.6 s in Stage III = {r}")
    # 9. lanterns
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({floods:0,forced:0,over:0,missed:0},o));return [f({}),f({over:1,missed:1}),f({over:2}),f({missed:3}),f({missed:4}),f({floods:1}),f({forced:1}),f({forced:1,missed:4}),f({over:6}),f({over:7})]})()")
    kit.add(G, "rose_lanterns", rt == [3, 3, 2, 2, 1, 1, 2, 1, 2, 1], f"rate for clean / over1+missed1 / over2 / missed3 / missed4 / flood / forced / forced+missed4 / over6 / over7 = {rt} (want 3,3,2,2,1,1,2,1,2,1)")
    # 10. paced first play: a human answers about 0.8 s after the icon shows; each stage should take 50-70 s
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o=[];for(const st of [0,1,2]){const s=L.mk(st);let t0=s.t;
      for(let i=0;i<2400&&!s.out;i++){const inp=L.inp();if(!s.rest&&!(s.sitT>=0)){let b=null;for(const p of s.plants)if(!p.bloom)for(const q of p.sg)if(q.t>=g.LAY.ICD+.8&&(!b||q.t>b.t))b=q;if(b)PAINT.autoTap(inp,BX(b.k),BYY)}L.step(s,inp)}o.push(+(s.t-t0).toFixed(1))}
      startMiniLoop();return o})()""".replace("g.LAY.ICD", "(st===2?2.5:1.5)"))
    kit.add(G, "rose_pace", all(50 <= x <= 70 for x in r), f"paced stage times (s): {r} (want 50-70)")
    # 11. every path drawn once: urn flood, tipped urn, frame cut, wrong tool, puddle + droop, stool, fade, bloom, outros, win/bloom view
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const e={};const note=(n,s)=>{const x=view(s);if(x)e[n]=x};
      let s=L.mk(0);quiet(s);s.plants[0].step=3;L.tap(s,52,500);L.run(s,.4);note('urn',s);s=L.mk(0);quiet(s);L.key(s,'bTap');note('cur',s);L.key(s,'aTap');L.run(s,.5);note('aurn',s);L.run(s,2);note('urn2',s);
      s=L.mk(0);quiet(s);give(s,0,'water');L.key(s,'lTap');L.run(s,.3);note('water',s);press(s,'water');note('water2',s);press(s,'shade');note('nope',s);L.key(s,'dTap');L.run(s,.8);note('sit',s);L.run(s,3);note('sit2',s);
      s=L.mk(0);quiet(s);give(s,0,'prune');L.run(s,4.6);note('fade',s);s=L.mk(0);quiet(s);s.plants[0].step=7;give(s,0,'shade');press(s,'shade');note('bloom0',s);L.run(s,1);note('purse1',s);L.run(s,1.3);note('stage1',s);
      s=L.mk(1);quiet(s);L.run(s,2);s.frT=0;L.run(s,.4);note('frame',s);press(s,'prune');note('cut',s);L.run(s,.3);note('cut1',s);L.run(s,2);note('cut2',s);L.key(s,'bTap');note('kbd',s);s.plants[0].step=9;give(s,0,'prune',-1);give(s,0,'water',1);press(s,'prune');press(s,'water');note('bloom1',s);L.run(s,1.5);note('rose',s);
      s=L.mk(2);quiet(s);for(const p of s.plants)p.step=5;s.cur=0;give(s,0,'water');give(s,1,'shade');give(s,2,'prune');L.key(s,'bTap');note('b',s);press(s,'water');L.run(s,.5);note('w0',s);press(s,'shade');press(s,'prune');note('all',s);L.run(s,1.5);note('lant',s);const r=L.run(s,4);note('win',s);
      try{g.bloom(s,.5,0);g.bloom(s,1,0)}catch(x){e.bloom=String(x).slice(0,160)}
      for(const st of [0,1,2]){const q=L.mk(st);note('s'+st,q);const ok=q.V&&q.V.fromm&&q.V.fromm.c.visible&&q.V.fromm.c.x>0&&q.V.fromm.c.x<360;if(!ok)e['fromm'+st]='not drawn'}
      startMiniLoop();return e})()""")
    kit.add(G, "rose_paths_view", not r, f"errors by path: {r}")
    # 12. a masher of the four tool buttons (one press every 0.4 s for 60 s) never earns 2 or 3 lanterns
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(0);let n=0;const rr=PAINT.rng(11);L.run(s,60,s=>{const inp=L.inp();if((n++)%8===0){const k=g.LAY.TOOLS[(rr()*4)|0];PAINT.autoTap(inp,k.x,BYY)}return inp});
      const o={rate:g.rate(s),over:s.over,st:s.st};startMiniLoop();return o})()""")
    kit.add(G, "no_mash_rose_buttons", r["rate"] == 1, f"60 s of random tool-button presses every 0.4 s: {r} (want rate 1)")
    # 13. polish: one late Stage III night screenshot (windows lit); the file is only a review shot
    try:
        import os
        os.makedirs("/home/claude/shots/rose", exist_ok=True)
        await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(2);quiet(s);s.sky=1;s.stT=60;for(const i of [0,1,2]){s.win[i]=1;s.winK[i]=1}
          s.plants[0].step=s.plants[0].need;s.plants[0].bloom=true;s.plants[1].step=s.plants[1].need;s.plants[1].bloom=true;s.plants[2].step=3;
          MS.s=s;for(let i=0;i<40;i++){s.t+=.05;g.view(s,performance.now());PAINT.frame(.05)}PAINT.render()})()""")
        await pg.screenshot(path="/home/claude/shots/rose/rose_night.png")
        await pg.evaluate("(()=>{startMiniLoop()})()")
    except Exception as e:
        kit.add(G, "info_rose_night_shot", None, f"night shot skipped: {str(e)[:120]}")
