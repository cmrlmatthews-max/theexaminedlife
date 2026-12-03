# The Shared Table (shared): rule checks for the painted-game harness (tools/PAINT-KIT.md). Fresh states from __G.mk, driven with step/drag/tap/run.

JS_HELP = """
const L=__G,SP={6:52,7:46,8:40},sx=(s,i)=>180+(i-(s.n-1)/2)*SP[s.n],ix=(s,id)=>s.pp.findIndex(p=>p.id===id);
const settle=(s,n)=>{for(let i=0;i<(n||40);i++)L.step(s,L.inp())};
const seat=(s,id,i)=>{const p=s.pp[ix(s,id)];L.drag(s,p.x,p.y-44,sx(s,i),430+18,.5);settle(s,30)};
const pour=(s,id)=>{const p=s.pp[ix(s,id)];L.drag(s,180,566,sx(s,p.seat),440+18,.5);settle(s,20)};
const seatAll=(s,ids)=>{ids.forEach((id,k)=>seat(s,id,k))};
"""

async def run(kit, b, pg, G):
    # 1. rules_shared: the seat of honour takes only the eldest waiting; a younger one bows back (order++) and returns to the bench
    r = await pg.evaluate("(()=>{" + JS_HELP + """stopMiniLoop();const o={};
      const s=L.mk(0);seat(s,'fa',0);o.a={occ:s.occ[0],order:s.order,st:s.pp[ix(s,'fa')].st,seat:s.pp[ix(s,'fa')].seat};
      seat(s,'gm',0);o.b={occ:s.occ[0],order:s.order};
      seat(s,'gf',0);o.c={occ:s.occ[0],who:s.occ[0]>=0?s.pp[s.occ[0]].id:null,order:s.order};
      seat(s,'fa',0);o.d={order:s.order};            // seat taken: no penalty, returns
      seat(s,'mo',1);o.e={who:s.pp[s.occ[1]]&&s.pp[s.occ[1]].id,order:s.order};   // ordinary seats are free
      // a drop on nothing returns the piece with no penalty
      const p=s.pp[ix(s,'ch')];L.drag(s,p.x,p.y-44,180,300,.5);settle(s,30);o.f={st:p.st,seat:p.seat,order:s.order};
      // view after the bow
      try{L.g.view(s,0)}catch(e){o.err=String(e)}
      // a younger one placed while an elder waits when the eldest has already sat: allowed
      const s2=L.mk(0);seat(s2,'gf',3);seat(s2,'gm',0);o.g={who:s2.pp[s2.occ[0]]&&s2.pp[s2.occ[0]].id,order:s2.order};
      startMiniLoop();return o})()""")
    ok = (r["a"] == {"occ": -1, "order": 1, "st": "bench", "seat": -1} and r["b"] == {"occ": -1, "order": 2} and r["c"]["who"] == "gf" and r["c"]["order"] == 2
          and r["d"]["order"] == 2 and r["e"]["who"] == "mo" and r["f"] == {"st": "bench", "seat": -1, "order": 2} and "err" not in r and r["g"] == {"who": "gm", "order": 0})
    kit.add(G, "rules_shared", ok, f"honour seat: father refused (order 1, back on the bench), grandmother refused (2), grandfather seated; no penalty for a taken seat or a drop on nothing; once the eldest sits elsewhere the next may take it: {r}")

    # 2. pouring order, you last, the family serves you (ret++), tea then rice; pouring past an empty higher cup returns the pot (order++)
    r = await pg.evaluate("(()=>{" + JS_HELP + """stopMiniLoop();const o={};
      const s=L.mk(0);seatAll(s,['gf','gm','fa','mo','ch','me']);L.run(s,2);o.ph=s.ph;
      pour(s,'fa');o.wrong={order:s.order,cups:s.cup.filter(v=>v===2).length};
      for(const id of ['gf','gm','fa','mo','ch']){pour(s,id)}o.five={cups:s.cup.filter(v=>v===2).length,ret:s.ret};
      pour(s,'me');o.early={cups:s.cup.filter(v=>v===2).length,ret:s.ret};   // you are next now: a drop on your own cup is poured by the family: ret 1, as waiting
      startMiniLoop();
      stopMiniLoop();const t=L.mk(0);seatAll(t,['gf','gm','fa','mo','ch','me']);L.run(t,2);
      for(const id of ['gf','gm','fa','mo','ch']){pour(t,id)}
      L.run(t,2.6);o.ret={ret:t.ret,cups:t.cup.filter(v=>v===2).length,ph:t.ph};
      L.run(t,2);o.rice=t.ph;try{L.g.view(t,0)}catch(e){o.err=String(e)}
      startMiniLoop();return o})()""")
    ok = (r["ph"] == "tea" and r["wrong"] == {"order": 1, "cups": 0} and r["five"] == {"cups": 5, "ret": 0} and r["early"] == {"cups": 6, "ret": 1} and r["ret"]["ret"] == 1
          and r["ret"]["cups"] == 6 and r["rice"] == "rice" and "err" not in r)
    kit.add(G, "shared_pour", ok, f"pouring for the father first: pot refused, order 1; five poured in order; a drop on your own last cup gives ret 1, the same as waiting; waiting 1.2 s: the family pours yours (ret 1), then the rice round opens: {r}")

    # 3. shared_self_test: holding a person over a seat shows the inset (shiver at a draft seat, squint at the smoke seat, smile elsewhere), and it is drawn
    r = await pg.evaluate("(()=>{" + JS_HELP + """stopMiniLoop();const o={};
      const s=L.mk(1);L.run(s,2);const p=s.pp[ix(s,'fa')];
      const probe=i=>{const i1=L.inp();i1.taps=[{x:p.x,y:p.y-44}];i1.tap=i1.taps[0];i1.down={x:p.x,y:p.y-44};L.step(s,i1);
        const i2=L.inp();i2.down={x:sx(s,i),y:430+18};i2.drag={x:sx(s,i),y:448,dx:0,dy:0};L.step(s,i2);L.step(s,i2);const f=s.inset&&s.inset.feel;try{L.g.view(s,0)}catch(e){o.err=String(e)}
        const i3=L.inp();i3.ups=[{x:0,y:0,t:300}];L.step(s,i3);settle(s,40);return f};
      o.draft=probe(6);o.draft2=probe(5);o.smoke=probe(4);o.fine=probe(2);o.none=(()=>{const i1=L.inp();L.step(s,i1);return s.inset})();
      o.imposing=s.imposing;
      startMiniLoop();return o})()""")
    ok = r["draft"] == "shiver" and r["draft2"] == "shiver" and r["smoke"] == "squint" and r["fine"] == "smile" and r["none"] is None and "err" not in r
    kit.add(G, "shared_self_test", ok, f"held over seat 7 / 6 / 5 / 3 shows {r['draft']}/{r['draft2']}/{r['smoke']}/{r['fine']}; nothing held shows {r['none']}; view ok: {'err' not in r}")

    # 4. Stage II: door tap, brazier drag, imposing++ for a bad seat (not you), none for you; the imposing path is drawn
    r = await pg.evaluate("(()=>{" + JS_HELP + """stopMiniLoop();const o={};
      const s=L.mk(1);L.run(s,2);seat(s,'gf',0);seat(s,'fa',6);o.bad={imposing:s.imposing,seat:s.pp[ix(s,'fa')].seat};try{L.g.view(s,0)}catch(e){o.err1=String(e)}
      seat(s,'me',5);o.me={imposing:s.imposing};try{L.g.view(s,0)}catch(e){o.err2=String(e)}
      L.tap(s,320,350);o.door=s.door;seat(s,'mo',2);seat(s,'ch',3);o.ok={imposing:s.imposing};
      seat(s,'gm',4);o.smoke=s.imposing;      // seat 5 of 7 is the smoke seat: brazier still there
      const q=L.mk(1);L.run(q,2);const b=q.brz;L.drag(q,b.x,b.y-26,116,410-26+18,.5);settle(q,20);o.brz={moved:q.brz.moved,x:q.brz.x};
      const w=L.mk(1);L.run(w,2);const b2=w.brz;L.drag(w,b2.x,b2.y-26,60,200,.5);settle(w,30);o.brzBack={moved:w.brz.moved,x:w.brz.x};
      L.tap(w,100,100);o.tapOff=w.door;
      startMiniLoop();return o})()""")
    ok = (r["bad"] == {"imposing": 1, "seat": 6} and r["me"]["imposing"] == 1 and r["door"] == 0 and r["ok"]["imposing"] == 1 and r["smoke"] == 2 and r["brz"]["moved"] == 1
          and r["brzBack"]["moved"] == 0 and r["tapOff"] == 1 and "err1" not in r and "err2" not in r)
    kit.add(G, "shared_imposing", ok, f"a bad seat for someone else counts, for you it does not; the door tap shuts it; the brazier moves only onto the window spot: {r}")

    # 5. shared_harmony: a zither tap counts only in a rest, once per rest; a tap on a note clashes and the phrase plays again
    r = await pg.evaluate("(()=>{" + JS_HELP + """stopMiniLoop();const o={};
      const mkh=()=>{const s=L.mk(1);s.ph='harm';s.hm={ph:'lead',t:0,ld:.1,pi:0,pt:0,used:[0,0,0,0,0,0,0,0],n:0,bi:-1,gl:[0,0,0]};return s};
      const toBeat=(s,b,f)=>{let g=0;while(s.hm.ph!=='play'&&g++<200)L.step(s,L.inp());g=0;while(s.hm.pt<b*0.5+0.15+f&&g++<400&&s.hm.ph==='play')L.step(s,L.inp())};
      // phrase 0: notes on beats 0,2,4,6; rests 1,3,5,7
      let s=mkh();toBeat(s,1,.2);L.tap(s,180,500);o.rest={n:s.hm.n,clash:s.clash};L.tap(s,180,500);o.twice={n:s.hm.n,clash:s.clash};   // twice in one rest: counts once
      toBeat(s,3,.2);L.tap(s,180,500);o.second=s.hm.n;
      let g=0;while(s.hm.ph==='play'&&g++<400)L.step(s,L.inp());o.pass=s.hm.ph;
      s=mkh();toBeat(s,2,.2);L.tap(s,180,500);o.clash={ph:s.hm.ph,clash:s.clash,n:s.hm.n};try{L.g.view(s,0)}catch(e){o.err=String(e)}
      g=0;while(s.hm.ph!=='lead'&&g++<100)L.step(s,L.inp());o.again={ph:s.hm.ph,pi:s.hm.pi};
      s=mkh();toBeat(s,1,.2);L.tap(s,180,500);g=0;while(s.hm.ph==='play'&&g++<400)L.step(s,L.inp());o.few={ph:s.hm.ph,pi:s.hm.pi};   // only one note: the phrase plays again
      s=mkh();g=0;while(s.hm.ph!=='play')L.step(s,L.inp());s.hm.pt=0.01;const i1=L.inp();L.tap(s,180,500);o.lead={n:s.hm.n,clash:s.clash};
      s=mkh();L.tap(s,180,500);o.inLead={ph:s.hm.ph,clash:s.clash};
      startMiniLoop();return o})()""")
    ok = (r["rest"] == {"n": 1, "clash": 0} and r["twice"] == {"n": 1, "clash": 0} and r["second"] == 2 and r["pass"] == "gap" and r["clash"] == {"ph": "fail", "clash": 1, "n": 0}
          and r["again"] == {"ph": "lead", "pi": 0} and r["few"]["ph"] in ("fail",) and r["few"]["pi"] == 0 and r["inLead"]["clash"] == 0 and "err" not in r)
    kit.add(G, "shared_harmony", ok, f"a tap in a rest counts once; a tap on a note is a clash and the phrase plays again; one note is too few: {r}")

    # 6. Stage III: offerings go only to their own outline, incense to the burner, you sit last (order++), then rice in order
    r = await pg.evaluate("(()=>{" + JS_HELP + """stopMiniLoop();const o={};
      const s=L.mk(2);const TR=[[52,568],[116,568],[180,568],[244,568],[308,568]],OS=[[186,307],[218,307],[274,307],[306,307]];
      const dr=(k,tx,ty)=>{L.drag(s,TR[k][0],TR[k][1],tx,ty+18,.4);settle(s,12)};
      dr(0,274,307);o.wrong=s.off.join('');dr(0,186,307);o.one=s.off.join('');dr(1,218,307);dr(2,274,307);dr(3,306,307);o.all=s.off.join('');o.ph1=s.ph;
      L.run(s,.8);dr(4,246,396);o.inc={inc:s.inc,ph:s.ph};try{L.g.view(s,0)}catch(e){o.err=String(e)}
      L.run(s,3);o.seat=s.ph;seat(s,'me',7);o.meFirst={seat:s.pp[ix(s,'me')].seat,order:s.order};
      seat(s,'gm',0);o.gm={seat:s.pp[ix(s,'gm')].seat,order:s.order};
      seat(s,'gf',0);seat(s,'gm',1);seat(s,'fa',2);o.fa={seat:s.pp[ix(s,'fa')].seat,order:s.order};   // seat 3 of 8 is for a guest while one waits
      seat(s,'ca',2);seat(s,'cb',3);seat(s,'fa',4);seat(s,'mo',5);seat(s,'ch',6);seat(s,'me',7);o.n=s.pp.filter(p=>p.seat>=0).length;
      L.run(s,2);o.rice=s.ph;
      startMiniLoop();return o})()""")
    ok = (r["wrong"] == "0000" and r["one"] == "1000" and r["all"] == "1111" and r["ph1"] == "incense" and r["inc"]["inc"] == 1 and r["seat"] == "seat" and r["meFirst"] == {"seat": -1, "order": 1}
          and r["gm"] == {"seat": -1, "order": 2} and r["fa"] == {"seat": -1, "order": 3} and r["n"] == 8 and r["rice"] == "rice" and "err" not in r)
    kit.add(G, "shared_hall", ok, f"offerings snap only to their own outline; incense to the burner; you cannot sit before the others, a grandmother cannot take the head seat while the grandfather waits, a father cannot take a guest seat: {r}")

    # 7. input matters: without the door tap, drafts keep bad seats (imposing rises for the same seating); without the zither taps no phrase passes; pad play works
    r = await pg.evaluate("(()=>{" + JS_HELP + """stopMiniLoop();const o={};
      const play=(door)=>{const s=L.mk(1);L.run(s,2);if(door)L.tap(s,320,350);seat(s,'gf',0);seat(s,'gu',1);seat(s,'gm',5);seat(s,'fa',6);return s.imposing};
      o.withDoor=play(true);o.noDoor=play(false);
      const s=L.mk(1);s.ph='harm';s.hm={ph:'lead',t:0,ld:.1,pi:0,pt:0,used:[0,0,0,0,0,0,0,0],n:0,bi:-1,gl:[0,0,0]};L.run(s,12);o.silent={pi:s.hm.ph==='play'||s.hm.ph==='fail'||s.hm.ph==='lead'?s.hm.pi:-1};
      const q=L.mk(0);L.run(q,.5);const i0=L.inp();o.cur0={x:q.cx,y:q.cy};
      const a=L.inp();a.aTap=true;L.step(q,a);o.pad1=q.hd&&q.hd.k;     // A picks the piece under the cursor
      for(let i=0;i<10;i++){const m=L.inp();m.dy=-1;L.step(q,m)}
      const bB=L.inp();bB.bTap=true;L.step(q,bB);o.cancel=q.hd;settle(q,40);o.back=q.pp.filter(p=>p.st==='bench').length;
      startMiniLoop();return o})()""")
    ok = r["withDoor"] == 0 and r["noDoor"] >= 1 and r["silent"]["pi"] == 0 and r["pad1"] == "p" and r["cancel"] is None and r["back"] == 6
    kit.add(G, "shared_inputs", ok, f"same seating: imposing {r['withDoor']} with the door tap, {r['noDoor']} without; silence passes no phrase ({r['silent']}); pad A picks, B cancels (back on bench {r['back']}): {r['cur0']}")

    # 8. a human-paced play of each stage (pauses, a few mistakes): each stage should take about 50 to 70 s
    r = await pg.evaluate("(()=>{" + JS_HELP + """stopMiniLoop();const o={};
      const think=(s,sec)=>L.run(s,sec);
      const dragSlow=(s,x0,y0,x1,y1)=>{L.drag(s,x0,y0,x1,y1,.7)};
      const seatH=(s,id,i)=>{const p=s.pp[ix(s,id)];dragSlow(s,p.x,p.y-44,sx(s,i),448);settle(s,30)};
      const pourH=(s,id)=>{const p=s.pp[ix(s,id)];dragSlow(s,180,566,sx(s,p.seat),458);L.run(s,.8)};
      const upTo=(s,fn,max)=>{let g=0;while(!fn()&&g++<(max||400))L.step(s,L.inp())};
      // stage I
      let s=L.mk(0);let t0=s.t;
      think(s,3);const wrong=s.pp[ix(s,'fa')];dragSlow(s,wrong.x,wrong.y-44,sx(s,0),448);settle(s,30);   // one mistake
      ['gf','gm','fa','mo','ch','me'].forEach((id,k)=>{think(s,1.2);seatH(s,id,k)});
      upTo(s,()=>s.ph==='tea');for(const id of ['gf','gm','fa','mo','ch']){think(s,1.1);pourH(s,id)}upTo(s,()=>s.ph==='rice',200);
      for(const id of ['gf','gm','fa','mo','ch']){think(s,1.1);pourH(s,id)}upTo(s,()=>s.st===1,300);o.s1=+(s.t-t0).toFixed(1);o.s1st=s.st;
      // stage II
      t0=s.t;think(s,2);L.tap(s,320,350);think(s,1);{const b=s.brz;dragSlow(s,b.x,b.y-26,116,402);settle(s,20)}
      upTo(s,()=>s.pp.every(p=>p.arr>=1),100);
      ['gf','gu','gm','fa','mo','ch','me'].forEach((id,k)=>{think(s,1.2);seatH(s,id,k)});
      upTo(s,()=>s.ph==='tea');for(const id of ['gu','gf','gm','fa','mo','ch']){think(s,1.1);pourH(s,id)}upTo(s,()=>s.ph==='harm',200);
      let g=0;while(s.ph==='harm'&&g++<1500){const h=s.hm;if(h.ph==='play'){let k=0;for(let b=0;b<8&&k<2;b++)if(!([0,0,0,0,0,0,0,0].length&&0)){}
        const OCm=[[1,0,2,0,1,0,2,0],[1,2,0,1,0,2,1,0],[1,4,2,1,0,2,4,0],[1,2,1,0,2,1,0,4]][h.pi];let cnt=0;for(let b=0;b<8;b++)if(!OCm[b]){if(cnt<2&&h.pt>=b*.5+.15+.2&&!h.used[b]){L.tap(s,180,500);cnt++;break}else if(h.used[b])cnt++;}}
        L.step(s,L.inp())}
      upTo(s,()=>s.st===2,200);o.s2=+(s.t-t0).toFixed(1);o.s2st=s.st;
      // stage III
      t0=s.t;const TR=[[52,568],[116,568],[180,568],[244,568],[308,568]],OS=[[186,307],[218,307],[274,307],[306,307]];
      think(s,3);for(let k=0;k<4;k++){think(s,1);dragSlow(s,TR[k][0],TR[k][1],OS[k][0],OS[k][1]+18);settle(s,12)}think(s,1);dragSlow(s,TR[4][0],TR[4][1],246,414);
      upTo(s,()=>s.ph==='seat'&&s.pp.every(p=>p.arr>=1),300);
      ['gf','gm','ca','cb','fa','mo','ch','me'].forEach((id,k)=>{think(s,1.1);seatH(s,id,k)});
      upTo(s,()=>s.ph==='rice');for(const id of ['ca','cb','gf','gm','fa','mo','ch']){think(s,1);pourH(s,id)}
      let r3=null;g=0;while(r3!=='win'&&g++<600)r3=L.step(s,L.inp());o.s3=+(s.t-t0).toFixed(1);o.won=r3;o.counts={order:s.order,imposing:s.imposing,ret:s.ret,clash:s.clash};o.rate=L.g.rate(s);
      startMiniLoop();return o})()""")
    ok = all(45 <= r[k] <= 75 for k in ("s1", "s2", "s3")) and r["won"] == "win"
    kit.add(G, "shared_pace", ok, f"human-paced play (pauses, one mistake): Stage I {r['s1']} s, II {r['s2']} s, III {r['s3']} s (want 45 to 75 each, about 50 to 70); won={r['won']}; counts {r['counts']}; lanterns {r['rate']}")

    # 9. the lantern rate table: order <= 2 and imposing <= 1 -> 2; order 0, imposing 0, ret 4, no clash -> 3
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({order:0,imposing:0,ret:4,clash:0},o));return [f({}),f({ret:3}),f({clash:1}),f({order:1}),f({imposing:1}),f({order:2,imposing:1}),f({order:3}),f({imposing:2}),f({order:2,ret:0})]})()")
    kit.add(G, "shared_lanterns", rt == [3, 2, 2, 2, 2, 2, 1, 1, 2], f"rate for clean / ret 3 / 1 clash / order 1 / imposing 1 / order 2 + imposing 1 / order 3 / imposing 2 / order 2 + ret 0 = {rt} (want 3,2,2,2,2,2,1,1,2)")

    # 10. mash guard: ten seeded mashes (taps, drags, keys): every run that wins must rate 1 (none is expected to win)
    res = []
    for seed in range(11, 21):
        res.append(await pg.evaluate(f"(()=>{{const r=__G.mash(100,{seed});return {{fl:r.fl,won:r.won,err:r.err}}}})()"))
    bad = [x for x in res if x.get("err") or (x["won"] and x["fl"] != 1)]
    kit.add(G, "shared_mash10", not bad, f"10 seeded mashes of 100 s: {sum(1 for x in res if x['won'])} won, every win rated 1: {not bad}; {res[:3]}")
