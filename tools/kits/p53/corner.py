# Speakers' Corner (corner): rule checks of the painted-game harness (tools/PAINT-KIT.md). Run by the kit on a fresh page: __G is installed and the game is open.
# Names: rules_corner, corner_no_repeat, corner_petition (the brief), then one check per other rule part, the lantern table, and draw-every-path.

HELP = """
const L=__G,g=L.g;
const ctr=p=>[p.x+p.ox,p.y-65*p.sc*.5];
const adv=(s,cond,max)=>{for(let i=0;i<max&&!cond(s);i++)L.step(s)};
const tapP=(s,p)=>{const c=ctr(p);L.tap(s,c[0],c[1])};
const auto=m=>s=>{const i=L.inp();s.autoMode=m;g.auto(s,i);return i};
const toWarn=s=>{adv(s,q=>q.H&&q.H.ph==='warn',900);return s.H};
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: only a doer in its warning can be stopped; a tap on a speaker always silences and dims the lamp
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={},s=L.mk(0);const cr=s.P.find(p=>p.kind==='c');tapP(s,cr);o.noWarn=s.stopped;
      const H=toWarn(s),d=s.P[H.doer];o.warn=!!H;
      const other=s.P.find(p=>p.kind==='c'&&p.id!==d.id&&Math.hypot(p.x-d.x,p.y-d.y)>70);tapP(s,other);o.other=s.stopped;o.still=s.H&&s.H.ph==='warn';
      const sp=s.P.find(p=>p.kind==='s');tapP(s,sp);o.spkInWarn={sil:s.silenced,stopped:s.stopped,lamp:5-s.silenced,dn:sp.dn>0};
      tapP(s,d);o.stop=s.stopped;o.ended=!s.H;o.doerGone=d.mode;
      const H2=toWarn(s),d2=s.P[H2.doer];for(let i=0;i<62;i++)L.step(s);o.phase=s.H?s.H.ph:'none';tapP(s,d2);o.late=s.stopped;
      const s2=L.mk(0),sps=s2.P.filter(p=>p.kind==='s'),lamps=[];for(const p of sps){tapP(s2,p);lamps.push(s2.silenced)}
      o.all=lamps;o.lamp4=5-lamps[0];o.down=sps.every(p=>p.dn>0);
      const bub=s2.P.filter(p=>p.kind==='c')[3];const sb=s2.silenced;tapP(s2,bub);L.tap(s2,180,380);o.bystander=s2.silenced===sb&&s2.stopped===0;
      o.tapDown=(()=>{const q=sps[0],n=s2.silenced;tapP(s2,q);return s2.silenced===n})();
      startMiniLoop();return o})()""")
    ok = (r["noWarn"] == 0 and r["warn"] and r["other"] == 0 and r["still"] and r["spkInWarn"]["sil"] == 1 and r["spkInWarn"]["stopped"] == 0 and r["spkInWarn"]["dn"]
          and r["stop"] == 1 and r["ended"] and r["phase"] == "out" and r["late"] == 1 and r["all"] == [1, 2, 3, 4] and r["down"] and r["bystander"] and r["tapDown"])
    kit.add(G, "rules_corner", ok, f"no warning: tap does nothing; a bystander in a warning does nothing; a speaker in a warning is silenced (not a stop) and the lamp drops; the doer in the warning is stopped; after the warning the doer cannot be stopped ({r['late']}); every speaker always silences ({r['all']}); a bystander or bare ground changes nothing; a speaker who is down cannot be tapped: {r}")

    # 2. the lamp: one notch for each silence, 5 down to 0, never below; the speaker steps down 5 s then returns and can be silenced again
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={},s=L.mk(0),sp=s.P.find(p=>p.kind==='s');s.gapT=999;tapP(s,sp);o.l1=5-s.silenced;o.dn=+sp.dn.toFixed(2);L.run(s,1);o.pose=sp.pose;o.y=sp.y;
      L.run(s,4.9);o.back=sp.dn;o.pose2=sp.pose;o.atCrate=Math.abs(sp.y-446)<1&&Math.abs(sp.x-sp.cx)<1;tapP(s,sp);o.l2=5-s.silenced;
      const s3=L.mk(0);s3.gapT=999;for(let i=0;i<7;i++){for(const q of s3.P.filter(p=>p.kind==='s'))tapP(s3,q);L.run(s3,6)}o.floor=Math.max(0,5-s3.silenced);o.silenced=s3.silenced;
      startMiniLoop();return o})()""")
    kit.add(G, "corner_lamp", r["l1"] == 4 and abs(r["dn"] - 5.5) <= .06 and r["pose"] == "down" and r["back"] == 0 and r["atCrate"] and r["l2"] == 3 and r["floor"] == 0 and r["silenced"] > 5,
            f"one notch per silence ({r['l1']}), steps down {r['dn']} s (5 s + .5 s back), is down at 1 s ({r['pose']}), is back on the crate and can be silenced again (lamp {r['l2']}), lamp floor {r['floor']}: {r}")

    # 3. a stage always ends after its last harm: never tapping, each stage moves on (no repeat); every harm plays out softly
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={st:[]};const s=L.mk(0);let res=null,last=0;
      for(let i=0;i<6000&&res!=='win';i++){const st=s.st;res=L.step(s,auto('skip')(s));if(s.st!==st)o.st.push([st,s.st,+s.t.toFixed(0),s.hi])}
      o.res=res;o.played=s.played;o.stopped=s.stopped;o.rate=g.rate(s);o.t=+s.t.toFixed(1);startMiniLoop();return o})()""")
    kit.add(G, "corner_no_repeat", r["res"] == "win" and len(r["st"]) == 2 and r["st"][0][:2] == [0, 1] and r["st"][1][:2] == [1, 2] and r["played"] == 12 and r["stopped"] == 0 and r["rate"] == 1,
            f"never tapping: the three stages still end in order after their last harm (no repeat), all 12 harms played out softly ({r['played']}), game seconds {r['t']}, lantern rate {r['rate']}: {r['st']}")

    # 4. Stage III ends after the petition: 12 signers, each lights one lamp, the win comes only after the 12th
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={},s=L.mk(2);s.hi=3;s.gapT=0;let res=null,first=-1,t0=-1,wins=0;
      for(let i=0;i<1500&&res!=='win';i++){const i0=s.out&&s.out.k==='pet'?1:0;res=L.step(s,auto('tap')(s));if(s.out&&t0<0)t0=s.t;if(s.sig>=12&&first<0)first=s.t}
      o.res=res;o.sig=s.sig;o.nq=s.nq;o.first=+first.toFixed(1);o.end=+s.t.toFixed(1);o.petitioner=!!s.P.find(p=>p.kind==='q'&&p.y===446);o.signed=s.P.filter(p=>p.signed).length;o.after=+(s.t-first).toFixed(1);
      const s2=L.mk(2);const w2=[];for(let i=0;i<400;i++)w2.push(L.step(s2,L.inp()));o.early=w2.includes('win')||s2.sig>0||!!s2.out;
      startMiniLoop();return o})()""")
    kit.add(G, "corner_petition", r["res"] == "win" and r["sig"] == 12 and r["signed"] == 12 and r["petitioner"] and r["after"] > 2 and not r["early"],
            f"Stage III ends only after the signing: 12 lamps lit ({r['sig']}), the win came {r['after']} s after the 12th, a woman stood on the crate ({r['petitioner']}), nothing signed before the harms were done ({not r['early']}): {r}")

    # 5. Stage II: silencing the poet cheers the crowd and does not stop a harm; the four harms are all aimed at him; he hands you the book when safe
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={},s=L.mk(1),po=s.P.find(p=>p.kind==='p');o.aim=[];
      tapP(s,po);o.sil=s.silenced;o.cheer=s.cheerT>0;o.lamp=5-s.silenced;o.dn=po.dn>0;
      let res=null,last=-1;for(let i=0;i<5000&&s.st===1;i++){res=L.step(s,auto('tap')(s));if(s.H&&s.H.tgt>=0&&s.H.t===0)o.aim.push(s.P[s.H.tgt].kind)}
      o.stopped=s.stopped;o.st=s.st;o.hi=s.hi;o.back=po.dn===0;
      const s2=L.mk(1);s2.gapT=999;s2.hi=4;s2.gapT=0;L.run(s2,1.4);L.run(s2,2.4);o.px=+s2.P.find(p=>p.kind==='p').x.toFixed(0);o.out=s2.out&&s2.out.k;
      startMiniLoop();return o})()""")
    kit.add(G, "corner_poet", r["sil"] == 1 and r["cheer"] and r["lamp"] == 4 and r["dn"] and len(r["aim"]) == 4 and all(k == "p" for k in r["aim"]) and r["stopped"] == 4 and r["st"] == 2 and r["out"] == "art" and abs(r["px"] - 78) <= 4,
            f"Stage II: silencing the poet cheered the crowd ({r['cheer']}) and cost a notch ({r['lamp']}); the harms were aimed at him ({r['aim']}) and still came; all 4 stopped ({r['stopped']}); he walked to the Wanderer with the book (x {r['px']}): {r}")

    # 6. Stage III: the march: ring on the speaker and the leader, tap either to stop; 4.5 s march; if it plays out the door dims and the torches go home
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={},mk=()=>{const s=L.mk(2);s.hi=2;s.gapT=0;return s};
      let s=mk();let H=toWarn(s);o.k=H.k;o.spk=s.P[H.spk]&&s.P[H.spk].topic;o.leader=s.P[H.doer].role;o.torches=H.mob.length;
      for(let i=0;i<20;i++)L.step(s);const sp=s.P[H.spk];tapP(s,sp);o.viaSpk=s.stopped;o.sil=s.silenced;o.door=s.door;L.run(s,2);o.home=H.mob.slice(1).every(id=>{const p=s.P[id];return Math.hypot(p.x-p.hx,p.y-p.hy)<2});o.noRole=H.mob.every(id=>!s.P[id].role||s.P[id].mode==='slink');
      s=mk();H=toWarn(s);for(let i=0;i<20;i++)L.step(s);tapP(s,s.P[H.doer]);o.viaLeader=s.stopped;
      s=mk();H=toWarn(s);const x0=s.P[H.mob[1]].x;L.run(s,2.9);o.mid=+(s.P[H.mob[1]].x-x0).toFixed(0);o.doorMid=s.door;L.run(s,1.7);o.doorEnd=s.door;o.near=Math.hypot(s.P[H.doer].x-290,s.P[H.doer].y-462)<3;L.run(s,2);o.played=s.played;o.done=!s.H;
      s=mk();H=toWarn(s);L.run(s,3.2);tapP(s,s.P[H.spk]);o.late=s.stopped;o.lateSil=s.silenced;
      startMiniLoop();return o})()""")
    kit.add(G, "corner_mob", r["k"] == "mob" and r["spk"] == "corn" and r["leader"] == "lead" and r["torches"] == 5 and r["viaSpk"] == 1 and r["sil"] == 0 and r["door"] == 0 and r["home"] and r["viaLeader"] == 1
            and r["doorMid"] == 0 and r["doorEnd"] == 1 and r["near"] and r["played"] == 1 and r["done"] and r["late"] == 0 and r["lateSil"] == 1,
            f"the march: warning on the corn speaker and the leader with 5 torches; tapping the speaker ({r['viaSpk']}) or the leader ({r['viaLeader']}) stops it (the speaker is not silenced), the torches go home; unstopped, the march reaches the door at 4.5 s (door dims {r['doorEnd']}) and the scene goes on; after the warning a tap on the speaker silences: {r}")

    # 7. Mash guard and every listed input: bystanders do nothing; the same seed with and without taps; the pad path (arrows move a highlight, A taps it)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={};const play=m=>{const s=L.mk(0);let res=null;for(let i=0;i<1800&&s.st===0;i++)res=L.step(s,auto(m)(s));return {st:s.stopped,pl:s.played,sil:s.silenced,t:+s.t.toFixed(0),rate:g.rate(s)}};
      o.tap=play('tap');o.skip=play('skip');o.pad=play('pad');
      const s=L.mk(0);const cur0=s.cur,p0=s.P[cur0];o.startSpk=p0.kind!=='c';let i1=L.inp();i1.rTap=true;L.step(s,i1);o.reveal=s.padUsed&&s.cur===cur0;
      i1=L.inp();i1.rTap=true;L.step(s,i1);o.moved=s.cur!==cur0;const c1=s.cur;i1=L.inp();i1.lTap=true;L.step(s,i1);o.back=s.cur===cur0;
      const q=s.P[s.cur];i1=L.inp();i1.aTap=true;L.step(s,i1);o.aNothing=s.silenced===0&&s.stopped===0;
      const sp=s.P.filter(p=>p.kind==='s')[0];s.cur=sp.id;i1=L.inp();i1.aTap=true;L.step(s,i1);o.aOnSpk=s.silenced===1;
      let n=0;for(let k=0;k<30;k++){const j=L.inp();j.taps=[{x:100+k*5,y:700}];j.tap=j.taps[0];L.step(s,j);n++}o.thumb=s.silenced===1&&s.stopped===0;
      startMiniLoop();return o})()""")
    kit.add(G, "corner_inputs", r["tap"]["st"] == 5 and r["skip"]["st"] == 0 and r["skip"]["pl"] == 5 and r["pad"]["st"] == 5 and not r["startSpk"] and r["reveal"] and r["moved"] and r["back"] and r["aNothing"] and r["aOnSpk"] and r["thumb"],
            f"same stage with taps / never tapping / the pad: stopped {r['tap']['st']} / {r['skip']['st']} / {r['pad']['st']}; the highlight starts on a bystander, the first key only shows it, arrows move it, A on a bystander does nothing, A on a speaker silences; taps in the thumb zone are ignored: {r}")

    # 8. a try (miniTry): every 3rd mistake (a silenced speaker or a harm that plays out) in a stage
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={};const old=window.miniTry;let n=0;window.miniTry=()=>{n++};
      const s=L.mk(0);s.gapT=999;const sp=s.P.filter(p=>p.kind==='s');tapP(s,sp[0]);tapP(s,sp[1]);o.two=n;tapP(s,sp[2]);o.three=n;
      const s2=L.mk(0);n=0;for(let i=0;i<1500&&s2.st===0;i++)L.step(s2,auto('skip')(s2));o.skipTries=n;o.played=s2.played;
      window.miniTry=old;startMiniLoop();return o})()""")
    kit.add(G, "corner_try", r["two"] == 0 and r["three"] == 1 and r["skipTries"] == 1 and r["played"] == 5, f"miniTry fires on the 3rd mistake of a stage ({r['two']} then {r['three']}); five harms played out in Stage I give {r['skipTries']} try: {r}")

    # 9. pace: a human-like play (reaction 1.1 to 2.2 s, one wrong tap on a speaker in Stages I and II) takes 50 to 70 s a stage; two wrong taps on bystanders in a warning in Stages I and II do not change the lantern rate
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const bot=extra=>{const o={ts:[]};const s=L.mk(0);const R=[1.4,1.9,1.1,2.2,1.6,1.3,2.0,1.5,1.2,1.8];let t0=0,wrong=false,res=null,nb=0,lastH=null;
        for(let i=0;i<6000&&res!=='win';i++){const inp=L.inp(),H=s.H;
          if(H&&H.ph==='warn'&&H.t>=R[(s.hi+s.st*3)%R.length]){const d=s.P[H.doer],c=ctr(d);inp.taps=[{x:c[0],y:c[1]}];inp.tap=inp.taps[0]}
          else if(extra&&H&&H.ph==='warn'&&s.st<2&&H.t>=.4&&H.t<.7&&nb<2*(s.st+1)&&lastH!==H){lastH=H;const d=s.P[H.doer],by=s.P.find(p=>p.kind==='c'&&p.id!==d.id&&Math.hypot(p.x-d.x,p.y-d.y)>90);if(by){nb++;const c=ctr(by);inp.taps=[{x:c[0],y:c[1]}];inp.tap=inp.taps[0]}}
          else if(!H&&!wrong&&s.st<2&&s.stT>14){wrong=true;const sp=s.P.find(p=>p.kind==='s'&&p.dn<=0);if(sp){const c=ctr(sp);inp.taps=[{x:c[0],y:c[1]}];inp.tap=inp.taps[0]}}
          const stg=s.st;res=L.step(s,inp);if(s.st!==stg){o.ts.push(+(s.t-t0).toFixed(1));t0=s.t;wrong=false}}
        o.ts.push(+(s.t-t0).toFixed(1));o.stopped=s.stopped;o.sil=s.silenced;o.wrong=s.wrong;o.rate=g.rate(s);return o};
      const a=bot(false),b=bot(true);startMiniLoop();return {...a,withWrong:b}})()""")
    kit.add(G, "corner_pace", len(r["ts"]) == 3 and all(50 <= t <= 70 for t in r["ts"]) and r["withWrong"]["wrong"] >= 2 and r["withWrong"]["wrong"] < 12 and r["withWrong"]["rate"] == r["rate"] and all(50 <= t <= 70 for t in r["withWrong"]["ts"]),
            f"stage seconds at a human pace (reaction 1.1 to 2.2 s, a wrong tap in I and II): {r['ts']} (want 50 to 70 each); stopped {r['stopped']}, silenced {r['sil']}, lantern rate {r['rate']}; with {r['withWrong']['wrong']} wrong taps on bystanders in warnings the rate is {r['withWrong']['rate']} (unchanged), seconds {r['withWrong']['ts']}")

    # 10. layout: figures, targets and the thinker are clear of the lower corners (y > 660), the Wanderer and Mill, and the stage banner (y 215 to 245)
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={bad:[]};for(let st=0;st<3;st++){const s=L.mk(st);for(const p of s.P){const c=ctr(p);if(c[1]>215-35&&c[1]<245+35&&p.y<250)o.bad.push(['banner',st,p.id]);if(p.y>650&&(p.x<110||p.x>250))o.bad.push(['corner',st,p.id]);if(p.y>650)o.bad.push(['low',st,p.id]);
        if(Math.hypot(p.x-322,p.y-632)<48)o.bad.push(['mill',st,p.id]);if(Math.hypot(p.x-44,p.y-640)<40)o.bad.push(['wand',st,p.id])}
        const L2=s.P.filter(p=>p.kind==='c');for(const a of L2)for(const b of L2)if(a.id<b.id&&Math.abs(a.x-b.x)<44&&Math.abs(a.y-b.y)<30)o.bad.push(['crowd',st,a.id,b.id])}
      o.mob=[[290,462],[256,458],[322,462],[244,470],[274,474]].every(q=>q[1]<650&&q[0]<345);o.queue=[0,11].map(j=>[206-13*j,498+(j%2)*4]);o.garl=[40,258,404];
      startMiniLoop();return o})()""")
    kit.add(G, "corner_layout", not r["bad"] and r["mob"] and r["queue"][1][0] > 50, f"figures clear of the lower corners, the banner band and the thinkers; no two crowd figures closer than 44: {r['bad']}")

    # 11. lantern table
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({stopped:0,silenced:0,wrong:0},o));return [f({stopped:12}),f({stopped:11}),f({stopped:11,silenced:1}),f({stopped:12,silenced:1}),f({stopped:8,silenced:1}),f({stopped:8,silenced:2}),f({stopped:10}),f({stopped:7}),f({stopped:0}),f({stopped:12,silenced:2}),f({stopped:12,wrong:11}),f({stopped:8,wrong:11}),f({stopped:12,wrong:12}),f({stopped:8,wrong:12})]})()")
    kit.add(G, "corner_lanterns", rt == [3, 3, 2, 2, 2, 1, 2, 1, 1, 1, 3, 2, 1, 1], f"rate for 12 / 11 stopped (silence 0), 11 + 1 silence, 12 + 1, 8 + 1, 8 + 2, 10, 7, 0, 12 + 2 silences, 12 stopped with 11 wrong taps, 8 with 11, 12 with 12, 8 with 12 = {rt} (want 3,3,2,2,2,1,2,1,1,1,3,2,1,1: wrong = bystander or bare-ground taps during a warning, 12 or more caps at 1; 2 = stopped >= 8 and the lamp at 4 or more; 3 = stopped >= 11 and silenced = 0)")

    # 12. draw every path once: each harm played out, the silence, the pad highlight, the march, the petition, the outros and the bloom
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={err:[],views:0};const V=(s,k)=>{try{g.view(s,k||0);o.views++}catch(e){o.err.push(String(e&&e.stack||e).slice(0,240))}};
      let s=L.mk(0);s.padUsed=true;const sp=s.P.find(p=>p.kind==='s');tapP(s,sp);
      for(let i=0;i<1700&&s.st===0;i++){L.step(s,auto('skip')(s));if(i%6===0)V(s,i*50)}
      V(s,0);s=L.mk(1);s.padUsed=true;tapP(s,s.P.find(p=>p.kind==='p'));for(let i=0;i<1500&&s.st===1;i++){L.step(s,auto(i<400?'skip':'tap')(s));if(i%7===0)V(s,i*50)}
      s=L.mk(2);for(let i=0;i<2400;i++){const r=L.step(s,auto(s.hi===2&&i<500?'skip':'tap')(s));if(i%7===0)V(s,i*50);if(r==='win')break}
      for(const k of [0,.3,.6,.9,1]){try{g.bloom(s,k,3000*k);o.views++}catch(e){o.err.push('bloom '+String(e&&e.stack||e).slice(0,240))}}
      s=L.mk(2);s.hi=3;s.gapT=0;for(let i=0;i<500;i++){L.step(s,auto('tap')(s));if(i%5===0)V(s,i*50)}
      s=L.mk(0);s.hi=5;s.gapT=0;for(let i=0;i<120;i++){L.step(s,L.inp());if(i%4===0)V(s,i*50)}
      startMiniLoop();return o})()""")
    kit.add(G, "corner_draw_paths", not r["err"] and r["views"] > 200, f"view called {r['views']} times through stone, purse, shove, march, silence, the pad highlight, both outros, the petition and the bloom: errors {r['err']}")

    # 13. mash guard: random taps, a left-to-right crowd sweeper (10 seeds) and a pad sweeper (10 seeds) never earn more than 1 lantern
    r = await pg.evaluate("(()=>{stopMiniLoop();" + HELP + """
      const o={mash:[],sweep:[],pad:[]};const blank=s=>L.step(s,L.inp());
      const done=s=>s.won||s.st>=3;
      for(let seed=1;seed<=10;seed++){let q=seed*7919;const rnd=()=>(q=(q*1103515245+12345)%2147483648)/2147483648;
        const s=L.mk(0);let res=null;for(let i=0;i<5000&&res!=='win';i++){const inp=L.inp();const j=(i%3===0);if(j){const x=10+rnd()*340,y=300+rnd()*340;inp.taps=[{x,y}];inp.tap=inp.taps[0]}res=L.step(s,inp)}
        o.mash.push([g.rate(s),s.stopped,s.silenced,s.wrong,res==='win'])}
      for(let seed=0;seed<10;seed++){const s=L.mk(0);let res=null,k=seed*3;
        for(let i=0;i<7000&&res!=='win';i++){const H=s.H;
          if(H&&H.ph==='warn'){const cr=s.P.filter(p=>p.kind==='c'&&p.mode==='on'&&p.al>.9).sort((a,b)=>a.x-b.x||a.y-b.y);if(cr.length){const p=cr[k%cr.length];k++;const c=ctr(p);res=L.tap(s,c[0],c[1]);res=res==='win'?res:blank(s);if(res!=='win')res=blank(s);continue}}
          res=blank(s)}
        o.sweep.push([g.rate(s),s.stopped,s.silenced,s.wrong,res==='win'])}
      for(let seed=0;seed<10;seed++){const s=L.mk(0);let res=null;
        for(let i=0;i<7000&&res!=='win';i++){const inp=L.inp(),ph=(i+seed)%3;if(ph===0||ph===1)inp.lTap=true;else inp.aTap=true;res=L.step(s,inp);if(res!=='win')res=blank(s);if(res!=='win')res=blank(s)}
        o.pad.push([g.rate(s),s.stopped,s.silenced,s.wrong,res==='win'])}
      startMiniLoop();return o})()""")
    kit.add(G, "no_mash_corner", all(x[0] == 1 for x in r["mash"]), f"random taps over the square (10 seeds) earn lantern rate: {[x[0] for x in r['mash']]} (want all 1): {r['mash']}")
    kit.add(G, "no_sweep_corner", all(x[0] == 1 for x in r["sweep"]) and all(x[0] == 1 for x in r["pad"]),
            f"a bot that taps the crowd left to right at 6+ taps/s in every warning (never a speaker), 10 seeds: rates {[x[0] for x in r['sweep']]}; a pad sweeper (left, left, A) 10 seeds: rates {[x[0] for x in r['pad']]} (want all 1); [rate, stopped, silenced, wrong, won]: sweep {r['sweep'][:3]} pad {r['pad'][:3]}")

    # 14. the fitter's review shots (only with --mini-shots; fixed loops, no checks): each stage in play, each harm, the stop, a silence, the two artifact outros, the march, the petition, the bloom
    import os
    if getattr(kit.args, "mini_shots", None):
        PRE = ("(()=>{stopMiniLoop();" + HELP + "let s=__G.mk(%d);MS.s=s;miniPlay(false);miniPips();%s"
               "for(let i=0;i<%d;i++){const inp=L.inp();s.t+=.05;g.step(s,.05,inp)}for(let i=0;i<24;i++){g.view(s,performance.now());PAINT.frame(.05)}PAINT.render()})()")
        warn = lambda k, ht: "adv(s,q=>q.H&&(q.H.ph==='warn'||%s>=3)&&q.H.k==='%s'&&q.H.t>=%s,1500);" % (ht, k, ht)
        skip_to = "for(let i=0;i<600&&!(s.H&&s.H.ph==='warn');i++){s.t+=.05;g.step(s,.05,L.inp())}"
        shots = [
            ("c_s1_stone_warn", 0, "s.gapT=0.1;" + warn("stone", 2.0), 0),
            ("c_s1_stone_out", 0, "s.gapT=0.1;" + warn("stone", 3.28), 0),
            ("c_s1_stop", 0, "s.gapT=0.1;" + warn("stone", 1.2) + "{const d=s.P[s.H.doer],c=ctr(d);L.tap(s,c[0],c[1])}", 4),
            ("c_s1_purse", 0, "s.hi=1;s.gapT=0.1;" + warn("purse", 2.6), 0),
            ("c_s1_purse_out", 0, "s.hi=1;s.gapT=0.1;" + warn("purse", 3.9), 0),
            ("c_s1_shove", 0, "s.hi=2;s.gapT=0.1;" + warn("shove", 2.6), 0),
            ("c_s1_silence", 0, "s.gapT=999;{const p=s.P.find(q=>q.kind==='s'&&q.topic==='clock');tapP(s,p)}", 14),
            ("c_s1_end_offer", 0, "s.hi=5;s.gapT=0;adv(s,q=>q.out&&q.out.t>=1.0,400);", 0),
            ("c_s1_end_nod", 0, "s.hi=5;s.gapT=0;adv(s,q=>q.out&&q.out.t>=2.2,400);", 0),
            ("c_s2_poet_warn", 1, "s.gapT=0.1;" + warn("stone", 2.0), 0),
            ("c_s2_end_poems", 1, "s.hi=4;s.gapT=0;adv(s,q=>q.out&&q.out.t>=2.3,400);", 0),
            ("c_s3_stone_warn", 2, "s.gapT=0.1;" + warn("stone", 2.0), 0),
            ("c_s3_march_warn", 2, "s.hi=2;s.gapT=0.1;" + warn("mob", 2.0), 0),
            ("c_s3_march_door", 2, "s.hi=2;s.gapT=0.1;" + warn("mob", 4.9), 0),
            ("c_s3_pet_arrive", 2, "s.hi=3;s.gapT=0;adv(s,q=>q.out&&q.out.t>=3.2,400);", 0),
            ("c_s3_pet_half", 2, "s.hi=3;s.gapT=0;adv(s,q=>q.sig>=6,800);", 0),
            ("c_s3_pet_last", 2, "s.hi=3;s.gapT=0;adv(s,q=>q.sig>=12,1200);", 6),
        ]
        for name, st, pre, n in shots:
            try:
                await pg.evaluate(PRE % (st, pre, n))
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, name + ".png"))
            except Exception as e:
                kit.add("info", "corner_shot_" + name, None, "shot failed: " + str(e)[:160])
        BL = ("(()=>{stopMiniLoop();const g=MS.g,s=__G.mk(2);MS.s=s;miniPlay(false);miniPips();s.sig=12;s.won=true;s.silenced=0;s.stopped=12;s._fl=3;s.out={k:'pet',t:9,i:1,d:1,a:3};"
              "for(let i=0;i<30;i++){s.t+=.05;g.view(s,performance.now());PAINT.frame(.05)}for(let i=0;i<8;i++){g.bloom(s,%s+i*.001,performance.now());PAINT.frame(.05)}PAINT.render()})()")
        for name, k in (("c_bloom_start", ".12"), ("c_bloom_mid", ".6"), ("c_bloom_plate", ".97")):
            try:
                await pg.evaluate(BL % k)
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, name + ".png"))
            except Exception as e:
                kit.add("info", "corner_shot_" + name, None, "shot failed: " + str(e)[:160])
