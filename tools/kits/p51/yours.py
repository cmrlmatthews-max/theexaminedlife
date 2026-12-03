# Only What's Yours (yours): rule checks for the painted-game harness (tools/PAINT-KIT.md).
# Constants mirrored from the game: hands y = 558 (GY 610 - 52), catch box half width 28, box y -34..+30 around the hands.

PRE = """const L=__G,HY=558,put=(s,i,o)=>{const q=s.th[i];Object.assign(q,{on:true,k:'grey',n:'cloud',x:180,y:HY,v:95,rot:0,sp:0,hh:17,tst:0,tk:0,st:0,t:0,vx:0},o);return q},
 mid=(s)=>{s.sp=99;s.w.x=180};"""

async def run(kit, b, pg, G):
    # 1. rules_yours: open hands never catch; a closed hand catches gold (counts) and a caught grey thing always counts
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      {const s=L.mk(0);mid(s);const q=put(s,0,{k:'gold',n:'key',hh:22});for(let i=0;i<6;i++)L.step(s);o.openGold=s.gold;o.openAlive=q.on&&q.st===0;o.openPassed=q.y>HY}
      {const s=L.mk(0);mid(s);put(s,0,{k:'gold',n:'key',hh:22,y:HY-30});L.key(s,'aTap');o.closedGold=s.gold;o.link=s.catches}
      {const s=L.mk(0);mid(s);put(s,0,{k:'grey',y:HY-30});L.key(s,'aTap');o.grey=s.touched;o.en=+s.en.toFixed(2)}
      {const s=L.mk(1);mid(s);put(s,0,{k:'fake',n:'crown-g',y:HY-30});L.key(s,'aTap');o.fake=s.touched}
      {const s=L.mk(0);mid(s);for(let i=0;i<3;i++){const q=put(s,i,{k:'grey',y:HY-30});s.w.hc=0;s.w.hr=0;L.key(s,'aTap');for(let j=0;j<20;j++)L.step(s)}o.three=s.touched;o.slow=s.slowT>0||s.en>0}
      {const s=L.mk(0);s.sp=99;let n=0;for(let i=0;i<7;i++){s.w.hc=0;s.w.hr=0;put(s,i,{k:'gold',n:'key',y:HY-30});L.key(s,'aTap');n=s.gold}o.seven=n;o.out=s.out&&s.out.k}
      startMiniLoop();return o})()""")
    kit.add(G, "rules_yours", r["openGold"] == 0 and r["openAlive"] and r["openPassed"] and r["closedGold"] == 1 and r["grey"] == 1 and r["fake"] == 1
            and r["three"] == 3 and r["seven"] == 7 and r["out"] == "chain",
            f"open hands let a gold thing pass (caught {r['openGold']}, passed {r['openPassed']}); closed hands caught gold ({r['closedGold']}); a grey ({r['grey']}) and a fake ({r['fake']}) counted touched; three greys = {r['three']}; seven gold ended Stage I with {r['out']}")
    # 2. yours_test: testing slows things to a third and shows true edges; the calm meter drains
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      const a=L.mk(1);mid(a);const qa=put(a,0,{k:'fake',n:'crown-g',y:200,x:100});const ga=put(a,1,{k:'gold',n:'key',y:200,x:250});for(let i=0;i<10;i++)L.step(a);const dy0=qa.y-200;
      const b=L.mk(1);mid(b);const qb=put(b,0,{k:'fake',n:'crown-g',y:200,x:100});const gb=put(b,1,{k:'gold',n:'key',y:200,x:250});const c0=b.calm;
      for(let i=0;i<10;i++){const p=L.inp();p.b=true;L.step(b,p)}const dy1=qb.y-200;
      o.ratio=dy1/dy0;o.tst=[qb.tst,gb.tst];o.calm=+(c0-b.calm).toFixed(2);o.testing=b.testing;
      const c=L.mk(0);mid(c);const qc=put(c,0,{k:'grey',y:200});for(let i=0;i<5;i++){const p=L.inp();p.b=true;L.step(c,p)}o.stage1=[c.testing,qc.tst];
      const d=L.mk(1);mid(d);put(d,0,{k:'grey',y:200,x:100});let n=0;for(let i=0;i<80;i++){const p=L.inp();p.b=true;L.step(d,p);if(d.testing)n++}o.secs=n*.05;
      const e=L.mk(1);mid(e);const qe=put(e,0,{k:'grey',y:200,x:100});L.hold(e,100,200,.6);o.touch=[qe.tst,e.touched,e.w.hc];
      {const z=L.mk(1);mid(z);put(z,0,{k:'fake',n:'crown-g',y:300});const p=L.inp();p.b=true;L.step(z,p);try{L.g.view(z,0);o.view=true}catch(x){o.view=String(x)}}
      startMiniLoop();return o})()""")
    kit.add(G, "yours_test", abs(r["ratio"] - 1 / 3) < .02 and r["tst"] == [1, 1] and r["calm"] > .4 and r["stage1"] == [False, 0] and r["secs"] <= 2.6 and r["touch"][0] == 1 and r["touch"][1] == 0 and r["touch"][2] == 0 and r["view"] is True,
            f"fall in a test = {r['ratio']:.2f} of normal; both things showed true edges {r['tst']}; calm used {r['calm']}; no test in Stage I {r['stage1']}; one test lasted {r['secs']} s (calm 2.5); a held touch tested without closing the hands {r['touch']}; view {r['view']}")
    # 3. yours_use: a Stage III thing is used only while landed and glowing
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      const s=L.mk(2);s.sp=99;s.w.x=300;const q=put(s,0,{k:'deb',n:'tile',x:120,y:300,hh:11});L.tap(s,120,300);o.air=s.steps;
      for(let i=0;i<200&&q.st===0;i++)L.step(s);o.landed=q.st;L.tap(s,120,590);o.glow=s.steps;o.stair=s.stairs[0].on;
      const t=L.mk(2);t.sp=99;t.w.x=300;const q2=put(t,0,{k:'deb',n:'branch',x:120,y:300,hh:11});for(let i=0;i<200&&q2.st===0;i++)L.step(t);
      for(let i=0;i<46;i++)L.step(t);o.late=[q2.t>2,q2.on];L.tap(t,120,590);o.lateUse=t.steps;
      const u=L.mk(2);u.sp=99;u.w.x=300;const q3=put(u,0,{k:'deb',n:'crutch',x:120,y:300,hh:34});for(let i=0;i<300&&q3.st===0;i++)L.step(u);L.tap(u,300,590);o.far=u.steps;o.touched=u.touched;
      const a=L.mk(2);a.sp=99;a.w.x=140;const q4=put(a,0,{k:'deb',n:'tile',x:120,y:300,hh:11});for(let i=0;i<300&&q4.st===0;i++)L.step(a);L.key(a,'aTap');o.aKey=a.steps;
      const f=L.mk(2);f.sp=99;f.w.x=120;put(f,0,{k:'deb',n:'tile',x:120,y:HY-20,hh:11});L.key(f,'aTap');o.air2=[f.touched,f.steps];
      for(let i=0;i<8;i++){const w=L.mk(2);}
      {const z=L.mk(2);z.sp=99;put(z,0,{k:'deb',n:'tile',x:120,y:590,st:3,t:.5,hh:11});L.tap(z,120,590);try{L.g.view(z,0);o.view=true}catch(x){o.view=String(x)}}
      startMiniLoop();return o})()""")
    kit.add(G, "yours_use", r["air"] == 0 and r["landed"] == 3 and r["glow"] == 1 and r["stair"] and r["lateUse"] == 0 and r["far"] == 0 and r["aKey"] == 1 and r["air2"] == [1, 0] and r["view"] is True,
            f"a tap on a thing in the air used {r['air']}; landed and glowing used {r['glow']}; after the window ({r['late']}) used {r['lateUse']}; a tap far from it used {r['far']}; A near it used {r['aKey']}; closed hands on a thing in the air = touched/steps {r['air2']}; view {r['view']}")
    # 4. mash guard: closed 0.6 s, rest 0.3 s, taps in between ignored
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};const s=L.mk(0);mid(s);
      L.tap(s,180,300);o.t0=s.w.hc>0;let closed=0,rest=0,n=0;for(let i=0;i<40;i++){if(i%2===0)L.tap(s,180,300);else L.step(s);if(s.w.hc>0)closed++;else if(s.w.hr>0)rest++;}
      o.closed=closed*.05;o.rest=rest*.05;o.taps=s.taps;
      const c=L.mk(0);mid(c);let opens=0;for(let i=0;i<20;i++){L.tap(c,180,300);if(c.w.hc>0)opens++}o.duty=opens/20;
      const k=L.mk(0);mid(k);L.tap(k,40,720);o.corner=k.w.hc;
      startMiniLoop();return o})()""")
    kit.add(G, "yours_guard", r["t0"] and r["duty"] <= .7 and r["corner"] == 0 and r["taps"] > 10,
            f"a tap closes the hands (0.6 s) then they rest (0.3 s): in 20 s of tapping every 0.1 s the hands were closed {r['closed']:.1f} s and resting {r['rest']:.1f} s; closed {r['duty']:.0%} of taps' steps; taps counted {r['taps']}; a tap in the lower corner closed {r['corner']}")
    # 5. every listed input matters: same seed with and without tap, drag, test
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o={};
      const play=(st,sec,f)=>{const s=L.mk(st);f&&f(s);L.run(s,sec,s=>{const i=L.inp();L.g.auto(s,i);if(s.noTap){i.aTap=false;i.taps=[]}return i});return {gold:s.catches,touched:s.touched}};
      o.base=play(0,60);o.noTap=play(0,60,s=>s.noTap=true);o.still=play(0,60,s=>s.autoStill=true);
      o.t1=play(1,40);o.t0=play(1,40,s=>s.autoNoTest=true);
      startMiniLoop();return o})()""")
    kit.add(G, "yours_inputs", r["base"]["gold"] >= 4 and r["noTap"]["gold"] == 0 and r["still"]["gold"] <= r["base"]["gold"] - 3 and r["t1"]["touched"] == 0 and r["t0"]["touched"] >= 2,
            f"same seed, Stage I 60 s: with all inputs {r['base']}, never tapping {r['noTap']}, never moving {r['still']}; Stage II 40 s: testing {r['t1']}, never testing {r['t0']}")
    # 6. draw every path once
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const errs=[];const v=(s,n)=>{try{L.g.view(s,0);L.g.view(s,300)}catch(x){errs.push(n+':'+x)}};
      {const s=L.mk(0);mid(s);put(s,0,{k:'grey',y:HY-30});L.key(s,'aTap');v(s,'grey');for(let i=0;i<40;i++)L.step(s);v(s,'after');s.gold=7;s.out={k:'chain',t:0};for(let i=0;i<70;i++){L.step(s);if(i%10===0)v(s,'chain'+i)}}
      {const s=L.mk(1);mid(s);put(s,0,{k:'fake',n:'purse-g',y:HY-30});put(s,1,{k:'gold',n:'hammer',y:300,x:100});const p=L.inp();p.b=true;L.step(s,p);v(s,'test');L.key(s,'aTap');v(s,'fake');for(let i=0;i<20;i++){const q=L.inp();q.b=true;L.step(s,q)}v(s,'testing');
        s.en=.1;put(s,2,{k:'grey',y:HY-30});s.w.hc=0;s.w.hr=0;L.key(s,'aTap');v(s,'slow');s.gold=8;s.ph=1;s.thief={t:0,x:400,face:-1,pose:'idle',took:false};for(let i=0;i<140;i++){L.step(s);if(i%15===0)v(s,'thief'+i)}for(let i=0;i<60;i++)L.step(s);v(s,'lamp')}
      {const s=L.mk(1);mid(s);s.gold=8;s.ph=2;put(s,0,{k:'clay',n:'lamp-clay',y:HY-20,hh:15});s.w.hc=0;L.key(s,'aTap');for(let i=0;i<60;i++){L.step(s);if(i%10===0)v(s,'clay'+i)}}
      {const s=L.mk(2);s.sp=99;for(let i=0;i<8;i++){put(s,i,{k:'deb',n:['tile','branch','crutch'][i%3],x:100+i*20,y:590,st:3,t:.2,hh:11});L.tap(s,100+i*20,590);v(s,'step'+i)}
        for(let i=0;i<260;i++){const r=L.step(s);if(i%20===0)v(s,'climb'+i);if(r==='win'){s.won=true;break}}v(s,'won');try{L.g.bloom(s,.3,0);L.g.bloom(s,.95,0);L.g.bloom(s,1,0)}catch(x){errs.push('bloom:'+x)}}
      startMiniLoop();return {errs,n:errs.length}})()""")
    kit.add(G, "yours_paths", r["n"] == 0, f"view after a grey catch, a fake, a test, the thief, the clay lamp, steps, the climb and the bloom: errors {r['errs'][:3]}")
    # 7. miniTry: every third grey touched in a stage counts as a try (so Walk on can show after a struggle)
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const keep=window.miniTry;let n=0;window.miniTry=()=>{n++};
      const s=L.mk(0);mid(s);for(let i=0;i<6;i++){s.w.hc=0;s.w.hr=0;put(s,i,{k:'grey',y:HY-30});L.key(s,'aTap')}
      const t=L.mk(2);t.sp=99;t.w.x=300;for(let i=0;i<3;i++){put(t,i,{k:'deb',n:'tile',x:100+i*30,y:590,st:3,t:2.3,hh:11})}for(let i=0;i<4;i++)L.step(t);
      window.miniTry=keep;startMiniLoop();return {n,missed:t.missed}})()""")
    kit.add(G, "yours_tries", r["n"] == 3, f"6 grey touches and 3 unused landed things report {r['n']} tries (want 2 from touches + 1 from missed things = 3)")
    # 8. pace: a human-like bot (reaction delay, slower moves, forgets to test, misses taps) takes 40 to 80 s a stage, 3 seeds each
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o=[];
      for(const sd of [1234,7919,4567])for(let st=0;st<3;st++){const s=L.mk(st);s.seed=sd+st*77;let rs=99+sd%97,t0=s.t;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};let tg=null,dly=0,bh=0,bw=0,tt=0;
        for(let i=0;i<4400;i++){const p=L.inp();dly-=.05;
          if(s.out){}else if(st<2){
            if(dly<=0){dly=st===0?.75:.35;tg=null;for(const q of s.th)if(q.on&&q.st===0&&q.y>70&&(q.k==='gold'||q.k==='clay'||(st===1&&q.k==='fake'&&R()<.3))&&!(st===0&&q.k==='gold'&&R()<.15)&&q.y<HY+20&&(!tg||q.y>tg.y))tg=q}
            if(st===1){if(bh>0){p.b=true;bh-=.05}else{bw-=.05;if(bw<=0){for(const q of s.th)if(q.on&&q.st===0&&!q.tst&&q.y>120&&R()<.7){bh=.5;bw=1.4;break}}}}
            if(tg&&tg.on){const d=tg.x-s.w.x;p.dx=Math.max(-(st===0?.55:.8),Math.min(st===0?.55:.8,d/10));if(Math.abs(d)<16&&tg.y>HY-70&&R()<(st===0?.35:.5))p.aTap=true}
            if(R()<.006)p.aTap=true}
          else{ if(dly<=0){dly=.45+R()*.5;for(const q of s.th)if(q.on&&q.st===3&&q.k==='deb'&&q.t>.5&&q.t<1.9&&R()<.75){p.taps=[{x:q.x,y:q.y-6}];p.ups=[{x:q.x,y:q.y,t:50}];break}} }
          const r=L.step(s,p);if(r==='win'||(st<2&&s.st>st)){o.push({sd,st,t:+(s.t-t0).toFixed(1),touched:s.touched,gold:s.gold,steps:s.steps});break}
          if(i===4399)o.push({sd,st,t:999})}}
      startMiniLoop();return o})()""")
    ts = [x["t"] for x in r]
    kit.add(G, "yours_pace", len(r) == 9 and all(40 <= t <= 80 for t in ts), f"human-like bot, 3 seeds x 3 stages, first play times (s): {[(x['sd'],x['st'],x['t']) for x in r]}")
    # 8b. mash through Stage I: seeded random taps, holds, drags, A, B, arrows until Stage I ends or 300 s; touched must reach 2 (one lantern)
    r = await pg.evaluate("(()=>{" + PRE + """stopMiniLoop();const o=[];
      for(const sd of [424242,99,31337]){const s=L.mk(0);let rs=sd;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};let n=0;
        for(;n<6000&&s.st===0;n++){const p=L.inp(),r=R(),x=R()*360,y=60+R()*700;
          if(r<.25){p.taps=[{x,y}];p.tap=p.taps[0];p.ups=[{x,y,t:60}]}else if(r<.4){p.down={x,y};p.drag={x,y,dx:(R()-.5)*30,dy:0}}else if(r<.55)p.aTap=true;else if(r<.6)p.b=true;else if(r<.75)p.dx=R()<.5?-1:1;
          L.step(s,p)}
        o.push({sd,touched:s.touched,gold:s.gold,sec:+(n*.05).toFixed(0),stage:s.st,rate:L.g.rate(s)})}
      startMiniLoop();return o})()""")
    kit.add(G, "yours_mash_stage1", all(x["touched"] >= 2 and x["rate"] == 1 for x in r), f"seeded mashing of every input until Stage I ends or 300 s: {r}")
    # 9. the lantern table
    rt = await pg.evaluate("(()=>{const g=__G.g,f=t=>g.rate({touched:t});return [f(0),f(1),f(2),f(5)]})()")
    kit.add(G, "yours_lanterns", rt == [3, 2, 1, 1], f"rate for 0 / 1 / 2 / 5 touched = {rt} (want 3,2,1,1)")
    # 10. fit shots (only with --mini-shots): a tested fake, the thief, the storm, the climb, the open door and the bloom, for the fit review sheet
    sd = getattr(kit.args, "mini_shots", None)
    if sd:
        import os
        os.makedirs(sd, exist_ok=True)
        base = "stopMiniLoop();const L=__G,g=MS.g;" + PRE.replace("const L=__G,", "const ") + "const open=(st)=>{const s=L.mk(st);MS.s=s;miniPlay(false);miniPips();return s},show=(s)=>{for(let i=0;i<24;i++){g.view(s,performance.now());PAINT.frame(.05)}const bn=document.getElementById('mBanner');if(bn)bn.style.display='none';PAINT.render()};"
        shots = {
          "s1_play": "const s=open(0);mid(s);s.gold=3;put(s,0,{k:'gold',n:'key',x:120,y:430});put(s,1,{k:'grey',n:'cloud',x:240,y:300});put(s,2,{k:'gold',n:'bread',x:200,y:520});put(s,3,{k:'grey',n:'crown',x:80,y:250});put(s,4,{k:'gold',n:'scroll',x:290,y:420});put(s,5,{k:'grey',n:'purse',x:150,y:340});put(s,6,{k:'grey',n:'wisp',x:40,y:480});put(s,7,{k:'gold',n:'hammer',x:260,y:230});put(s,8,{k:'grey',n:'laurel',x:130,y:200});put(s,9,{k:'gold',n:'flame',x:60,y:340});show(s)",
          "s2_test": "const s=open(1);mid(s);s.gold=3;put(s,0,{k:'fake',n:'crown-g',x:120,y:430});put(s,1,{k:'gold',n:'key',x:230,y:400});put(s,2,{k:'fake',n:'purse-g',x:170,y:300});put(s,3,{k:'fake',n:'dice-g',x:280,y:300});put(s,4,{k:'grey',n:'dice',x:60,y:360});for(let i=0;i<8;i++){const p=L.inp();p.b=true;L.step(s,p)}show(s)",
          "s2_thief": "const s=open(1);mid(s);s.ph=1;s.gold=8;s.thief={t:2.8,x:306,face:-1,pose:'idle',took:true};put(s,0,{k:'gold',n:'key',x:90,y:300});show(s)",
          "s3_storm": "const s=open(2);s.sp=99;s.w.x=150;s.storm=1;put(s,0,{k:'deb',n:'tile',x:90,y:300,hh:11});put(s,1,{k:'deb',n:'branch',x:230,y:420,hh:11});put(s,2,{k:'deb',n:'crutch',x:300,y:200,hh:34});for(let i=0;i<3;i++){const q=put(s,3+i,{k:'deb',n:['tile','branch','crutch'][i],x:60+i*95,y:200,hh:[11,11,34][i]});for(let j=0;j<400&&q.st===0&&q.y<570;j++)L.step(s)}for(let j=0;j<30;j++)L.step(s);show(s)",
        }
        for name, js in shots.items():
            try:
                await pg.evaluate("(()=>{" + base + js + "})()"); await pg.wait_for_timeout(350)
                await pg.screenshot(path=os.path.join(sd, f"yours_fit_{name}.png"))
            except Exception as e:
                kit.add(G, f"yours_fitshot_{name}", None, f"shot failed: {str(e)[:140]}")
        # the climb, the door and the bloom: build 8 steps with real taps, then watch the climb
        try:
            await pg.evaluate("(()=>{" + base + """const s=open(2);window.__fs=s;s.sp=99;s.w.x=150;s.storm=1;for(let k=0;k<8;k++){const q=put(s,k,{k:'deb',n:['tile','branch','crutch','tile','branch','tile','crutch','tile'][k],x:60+(k%4)*70,y:300,hh:11});for(let j=0;j<400&&q.st===0;j++)L.step(s);L.tap(s,q.x,q.y-4);for(let j=0;j<12;j++)L.step(s)}
              for(let j=0;j<10;j++)L.step(s);show(s)})()""")
            await pg.wait_for_timeout(350); await pg.screenshot(path=os.path.join(sd, "yours_fit_s3_steps.png"))
            for name, n in (("s3_climb", 30), ("s3_door", 60)):
                await pg.evaluate("(()=>{" + base + f"const s=window.__fs;for(let j=0;j<{n};j++)L.step(s);show(s)}})()"); await pg.wait_for_timeout(350)
                await pg.screenshot(path=os.path.join(sd, f"yours_fit_{name}.png"))
            await pg.evaluate("(()=>{" + base + """const s=window.__fs;for(let j=0;j<40&&!s.won;j++)L.step(s);s.won=true;for(let i=0;i<24;i++){g.bloom(s,.6,performance.now());PAINT.frame(.05)}PAINT.render()})()""")
            await pg.wait_for_timeout(350); await pg.screenshot(path=os.path.join(sd, "yours_fit_bloom.png"))
        except Exception as e:
            kit.add(G, "yours_fitshot_climb", None, f"shot failed: {str(e)[:160]}")
