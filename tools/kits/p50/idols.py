# Sounding the Idols (idols): rule checks of the painted-game harness (tools/PAINT-KIT.md). Rule checks use fresh states and step only (no rendering).
# Helpers inside each JS: pos(s,it) is the game's test hook (where to tap an item); the 0.45 s breath is waited out with run(s,.6).

HELP = """const L=__G,g=L.g,tapIt=(s,it)=>{const c=g.pos(s,it);return L.tap(s,c[0],c[1])},wait=(s,t)=>L.run(s,t||.6),
  hit=(s,it)=>{tapIt(s,it);wait(s);tapIt(s,it);wait(s,.3)},mkH=(st,i,hol)=>{const s=L.mk(st),n=s.it.length;s.it.forEach((it,j)=>it.hol=(j===i)?hol:(j===(i+1)%n));if(st===1)s.pr=i;return s};"""


async def run(kit, b, pg, G):
    # 1. the defining rule: a true idol never breaks (a strike = clang, wrong++); a struck hollow idol always does. All three stages, every idol.
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={hol:[],tru:[]};
      for(const st of [0,1,2]){const n=[5,7,6][st];for(let i=0;i<n;i++){
        let s=mkH(st,i,true);hit(s,s.it[i]);o.hol.push(s.it[i].m==="gone"&&s.wrong===0&&s.strikes===1);
        s=mkH(st,i,false);hit(s,s.it[i]);o.tru.push(s.it[i].m==="stand"&&s.wrong===1&&s.strikes===1)}}
      startMiniLoop();return o""" + "})()")
    kit.add(G, "rules_idols", all(r["hol"]) and all(r["tru"]) and len(r["hol"]) == 18,
            f"a struck hollow idol broke {sum(r['hol'])}/{len(r['hol'])} and a struck true idol stood (wrong+1) {sum(r['tru'])}/{len(r['tru'])} over all idols of the three stages")

    # 2. sounding: true rings (ring timer), hollow buzzes (crack 2 s); the same sounding never breaks anything
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=mkH(0,0,true);s.it[1].hol=false;tapIt(s,s.it[0]);const a={crack:s.it[0].crack,ring:s.it[0].ring,ev:s.fx.map(e=>e[0]).join()};
      wait(s);tapIt(s,s.it[1]);const b={ring:s.it[1].ring,crack:s.it[1].crack,ev:s.fx.map(e=>e[0]).join(),stand:s.it.filter(q=>q.m==='stand').length};
      startMiniLoop();return{a,b}""" + "})()")
    a, bb = r["a"], r["b"]
    kit.add(G, "idols_sounding", a["crack"] > 1.9 and a["ring"] == 0 and "buzz" in a["ev"] and bb["ring"] > 1 and bb["crack"] == 0 and "ring" in bb["ev"] and bb["stand"] == 5,
            f"hollow {a}; true {bb} (hollow: crack 2 s + buzz, true: ring; no sounding breaks anything)")

    # 3. mash guard: taps inside the 0.45 s breath are ignored; a strike needs a sounding within 1.5 s (an older sounding is only heard again)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();let s=mkH(0,0,true);for(let i=0;i<8;i++)tapIt(s,s.it[0]);const a={sounds:s.sounds,strikes:s.strikes,m:s.it[0].m};
      s=mkH(0,0,true);tapIt(s,s.it[0]);wait(s,1.7);tapIt(s,s.it[0]);const b={sounds:s.sounds,strikes:s.strikes,m:s.it[0].m};
      s=mkH(0,0,true);tapIt(s,s.it[0]);wait(s,1.4);tapIt(s,s.it[0]);const c={strikes:s.strikes,m:s.it[0].m};
      s=mkH(0,0,true);tapIt(s,s.it[0]);L.step(s);L.step(s);tapIt(s,s.it[0]);const d={strikes:s.strikes,sounds:s.sounds};
      startMiniLoop();return{a,b,c,d}""" + "})()")
    kit.add(G, "idols_mash_guard", r["a"] == {"sounds": 1, "strikes": 0, "m": "stand"} and r["b"]["sounds"] == 2 and r["b"]["strikes"] == 0 and r["c"] == {"strikes": 1, "m": "gone"} and r["d"] == {"strikes": 0, "sounds": 1},
            f"8 taps in the breath {r['a']}; a tap 1.7 s later only sounds {r['b']}; 1.4 s later strikes {r['c']}; a tap .1 s after a sounding is ignored {r['d']}")

    # 4. the hitstop: the world stands still for exactly .07 s after a shatter (2 steps of .05 s, moving again on the 3rd); none under Reduce Motion
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const f=rm=>{const s=mkH(1,0,true);s.rm=rm;s.pr=0;tapIt(s,s.it[0]);wait(s);tapIt(s,s.it[0]);const p0=s.pr,hs=s.hs,gone=s.it[0].m==='gone';
        const p=[];for(let i=0;i<3;i++){L.step(s);p.push(s.pr)}return{hs:+hs.toFixed(2),gone,d:p.map(v=>+(v-p0).toFixed(4))}};
      const a=f(false),b=f(true);startMiniLoop();return{a,b}""" + "})()")
    a_, b_ = r["a"], r["b"]
    kit.add(G, "idols_hitstop", a_["gone"] and a_["hs"] == 0.02 and a_["d"][0] == 0 and a_["d"][1] > 0 and b_["hs"] == 0 and b_["d"][0] > 0,
            f"after a shatter hitstop {a_['hs']} s; (.07 set, .05 spent by the striking step) the procession moved by {a_['d']} over the next 3 steps (0, then moving); under Reduce Motion hitstop {b_['hs']} and it moves at once {b_['d']}")

    # 5. B / X: a strike with no sounding counts unsounded; sounded first does not
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();let s=mkH(0,0,true);s.it[1].hol=true;L.key(s,'bTap');const a={un:s.unsounded,gone:s.it[0].m==='gone',rate:g.rate(s)};
      s=mkH(0,0,true);s.it[1].hol=true;L.key(s,'aTap');wait(s);L.key(s,'bTap');const b={un:s.unsounded,gone:s.it[0].m==='gone',rate:g.rate(s)};
      s=mkH(0,0,true);hit(s,s.it[0]);const c={un:s.unsounded};
      s=mkH(0,0,false);s.it[1].hol=true;L.key(s,'aTap');const cur=s.curRef===s.it[0];L.key(s,'rTap');const moved=s.curRef!==s.it[0];
      startMiniLoop();return{a,b,c,cur,moved}""" + "})()")
    kit.add(G, "idols_pad", r["a"] == {"un": 1, "gone": True, "rate": 2} and r["b"] == {"un": 0, "gone": True, "rate": 3} and r["c"]["un"] == 0 and r["cur"] and r["moved"],
            f"X without sounding {r['a']}; Z then X {r['b']}; touch strike {r['c']}; the cursor starts on the first idol ({r['cur']}) and an arrow moves it ({r['moved']})")

    # 6. Stage I and II end when no hollow idol stands, and give the next stage
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};
      let s=L.mk(0);const hs=s.it.filter(q=>q.hol);hit(s,hs[0]);o.s1mid=!s.out&&s.st===0;hit(s,hs[1]);o.s1out=s.out&&s.out.k;L.run(s,2.6);o.s1next=s.st;
      s=L.mk(1);const h2=s.it.filter(q=>q.hol);o.n2=h2.length;let k=0;for(const it of h2){s.pr=it.i;hit(s,it);k++;if(k<h2.length&&s.out)o.early=1}
      o.s2out=s.out&&s.out.k;L.run(s,2.6);o.s2next=s.st;
      s=L.mk(2);o.holl=s.it.filter(q=>q.hol).length;
      startMiniLoop();return o""" + "})()")
    kit.add(G, "idols_stage_ends", r["s1mid"] and r["s1out"] == "hammer" and r["s1next"] == 1 and r["n2"] == 4 and not r.get("early") and r["s2out"] == "page" and r["s2next"] == 2 and r["holl"] == 3,
            f"Stage I stays until the 2nd hollow idol falls then the hammer outro and Stage II ({r['s1next']}); Stage II has {r['n2']} hollow of 7, ends on the last ({r['s2out']}), then Stage III ({r['s2next']}); Stage III has {r['holl']} hollow of 6")

    # 7. brief check: an idol not sounded comes round again (the procession is a loop of 7 slots, 4 s each)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(1);s.pr=2;const x0=g.pos(s,s.it[2])[0],r0=s.pr;
      L.run(s,14);const xHalf=g.pos(s,s.it[2])[0];L.run(s,14);const x1=g.pos(s,s.it[2])[0];
      const o={x0,xHalf:Math.round(xHalf),x1,slots:+(s.pr-r0).toFixed(2),m:s.it[2].m,sounded:s.it[2].sd};
      const t=L.mk(1);t.pr=-.5;const seen=[];for(let i=0;i<1700;i++){L.step(t);const r=((Math.round(t.pr)%7)+7)%7;if(seen[seen.length-1]!==r)seen.push(r)}
      o.seen=seen.join('');startMiniLoop();return o""" + "})()")
    kit.add(G, "idols_procession_loops", abs(r["x0"] - 180) < 1 and abs(r["x1"] - 180) < 1 and abs(r["slots"] - 7) < .05 and r["m"] == "stand" and not r["sounded"] and r["seen"].startswith("0123456012"),
            f"idol 2 stood at the spot (x {r['x0']}), after 28 s ({r['slots']} slots) it is back at x {r['x1']}, unbroken and unsounded; reach order {r['seen']}")

    # 8. one idol in reach at a time, 4 s each
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(1);s.pr=-.49;let last=-1,run=0,runs=[];
      for(let i=0;i<100;i++){L.step(s);const r=((Math.round(s.pr)%7)+7)%7;if(r!==last){if(last>=0)runs.push(run);last=r;run=0}run++}
      const inReach=s.it.filter(q=>Math.abs(g.pos(s,q)[0]-180)<60).length;startMiniLoop();return{runs,inReach}""" + "})()")
    kit.add(G, "idols_procession_reach", r["inReach"] <= 1 and all(abs(x - 80) <= 2 for x in r["runs"]) and len(r["runs"]) >= 1, f"steps each idol stays in reach {r['runs']} (80 = 4 s), idols near the spot {r['inReach']}")

    # 9. brief check: the stage ends only when all three true pieces are set (touch drag); a drop off the sockets sends the piece back
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const S=[[222,543],[250,543],[277,543]],o={};
      const s=L.mk(2);s.it.forEach((it,i)=>it.hol=i<3);const hl=s.it.filter(q=>q.hol);for(const it of hl)hit(s,it);
      o.p3a=s.p3;L.run(s,3);o.p3b=s.p3;const tr=s.it.filter(q=>q.m==='tray');o.tray=tr.length;o.noHollowLeft=!s.it.some(q=>q.hol&&q.m==='stand');
      L.drag(s,tr[0].x,tr[0].y,100,300,.4);L.run(s,.5);o.back=tr[0].m==='tray'&&s.sk.every(v=>v<0);
      L.drag(s,tr[0].x,tr[0].y,S[0][0]+5,S[0][1]-4,.4);o.one=s.sk.filter(v=>v>=0).length;
      L.drag(s,tr[1].x,tr[1].y,S[2][0],S[2][1],.4);o.two=s.sk.filter(v=>v>=0).length;o.mid=s.p3===2&&!s.out;
      L.run(s,.5);const t2=tr[2];L.drag(s,t2.x,t2.y,S[0][0],S[0][1],.4);o.full=s.sk.filter(v=>v>=0).length;
      L.drag(s,t2.x,t2.y,S[1][0],S[1][1],.4);o.three=s.sk.filter(v=>v>=0).length;o.end=s.p3===3&&s.out&&s.out.k;
      const r2=L.run(s,5);o.win=r2==='win';
      const q=L.mk(2);q.it.forEach((it,i)=>it.hol=i<3);for(const it of q.it.filter(x=>x.hol))hit(q,it);L.run(q,3);for(let i=0;i<3;i++){L.key(q,'aTap');L.key(q,'aTap')}o.pad=q.sk.every(v=>v>=0)&&q.p3===3;
      startMiniLoop();return o""" + "})()")
    kit.add(G, "idols_tablet", r["p3a"] == 1 and r["p3b"] == 2 and r["tray"] == 3 and r["noHollowLeft"] and r["back"] and r["one"] == 1 and r["two"] == 2 and r["mid"] and r["three"] == 3 and r["end"] == "eagle" and r["win"] and r["pad"],
            f"last hollow piece fell -> float ({r['p3a']}) -> drag step ({r['p3b']}), 3 true pieces on the tray ({r['tray']}); a drop off the sockets returns the piece ({r['back']}); 1 set -> {r['one']}, 2 set -> {r['two']} and still playing ({r['mid']}), 3 set -> {r['three']} then {r['end']} outro, win {r['win']}; pad A/A path {r['pad']}")

    # 10. each true piece rings at its own pitch (six distinct ring sounds), hollow pieces do not
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(2);s.it.forEach((it,i)=>it.hol=false);const names=[];const old=window.sfx;window.sfx=n=>names.push(n);
      try{for(let i=0;i<6;i++){tapIt(s,s.it[i]);wait(s,.5)}}finally{window.sfx=old}startMiniLoop();return names""" + "})()")
    kit.add(G, "idols_pieces_pitch", len(set(r)) == 6 and all(n.startswith("id6_ring") for n in r), f"ring sounds heard for the six pieces: {r}")

    # 11. the lantern table (wrong, unsounded)
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({wrong:0,unsounded:0},o));return [f({}),f({wrong:1}),f({unsounded:1}),f({wrong:2}),f({wrong:1,unsounded:2}),f({wrong:5}),f({wrong:0,unsounded:0,sounds:9})]})()")
    kit.add(G, "idols_lanterns", rt == [3, 2, 2, 1, 2, 1, 3], f"rate for clean / 1 wrong / 1 unsounded / 2 wrong / 1 wrong + unsounded / 5 wrong / clean with many soundings = {rt} (want 3,2,2,1,2,1,3)")

    # 12. tries: every 2nd wrong strike of a stage; in Stage II each full loop with a hollow idol still standing; none once the stage is cleared
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};let n=0;window.miniTry=()=>n++;
      try{let s=mkH(0,0,false);const t=[];for(let i=0;i<4;i++){hit(s,s.it[0]);t.push(n)}o.w=t;
        s=L.mk(1);n=0;L.run(s,29);o.l1=n;L.run(s,28);o.l2=n;
        s=L.mk(1);n=0;for(const it of s.it.filter(q=>q.hol)){s.pr=it.i;hit(s,it)}o.cleared=s.out&&s.out.k;L.run(s,40);o.afterClear=n}
      finally{delete window.miniTry}startMiniLoop();return o""" + "})()")
    kit.add(G, "idols_tries", r["w"] == [0, 1, 1, 2] and r["l1"] == 1 and r["l2"] == 2 and r["afterClear"] == 0,
            f"tries after 1,2,3,4 wrong strikes {r['w']}; Stage II with a hollow idol standing: after 29 s {r['l1']}, after 57 s {r['l2']}; none after the stage is cleared ({r['afterClear']})")

    # 13. the procession with broken idols: an empty slot in reach runs 4x faster, a standing idol still comes round and holds its 4 s
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=L.mk(1);s.it.forEach((it,i)=>{if(i!==3){it.m='gone';it.gt=9}});s.it[3].hol=true;
      let st=0,seen=[],last=-1,run=0,runs={};
      for(let i=0;i<1400&&st<2;i++){L.step(s);const r=((Math.round(s.pr)%7)+7)%7;if(r!==last){if(last>=0)runs[last]=run;last=r;run=0;if(r===3)st++}run++;seen.push(r)}
      const loop=[];const t=L.mk(1);t.it.forEach((it,i)=>{if(i!==3){it.m='gone';it.gt=9}});t.it[3].hol=true;t.pr=3.5;let n=0;while(t.pr<10.5&&n<2000){L.step(t);n++}
      startMiniLoop();return{runs,n,stand:s.it[3].m}""" + "})()")
    kit.add(G, "idols_procession_gone", r["stand"] == "stand" and abs(r["n"] - 200) <= 3 and abs(r["runs"].get("3", 0) - 80) <= 5 and abs(r["runs"].get("4", 0) - 20) <= 2,
            f"6 idols gone, 1 standing: a full loop takes {r['n']} steps (200 = 10 s: 4 s for the idol, 1 s per empty slot), the standing idol holds its slot {r['runs'].get('3')} steps (80), an empty slot {r['runs'].get('4')} (20)")

    # 14. the hollow set changes from try to try (fresh states), with the right counts per stage
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const o={};for(const st of [0,1,2]){const pats=new Set(),cnt=new Set();for(let i=0;i<24;i++){const s=L.mk(st);const h=s.it.map(q=>q.hol?1:0).join('');pats.add(h);cnt.add(s.it.filter(q=>q.hol).length)}o[st]={pats:pats.size,cnt:[...cnt].join()}}
      startMiniLoop();return o""" + "})()")
    kit.add(G, "idols_random_hollow", all(r[str(i)]["pats"] >= 2 and r[str(i)]["cnt"] == c for i, c in enumerate(["2", "4", "3"])),
            f"hollow patterns over 24 fresh tries: Stage I {r['0']}, II {r['1']}, III {r['2']} (want counts 2/4/3 and at least 2 different patterns each)")

    # 15. B / X ignores the breath: sound an idol, then strike at once with B/X (no wait)
    r = await pg.evaluate("(()=>{" + HELP + """stopMiniLoop();const s=mkH(0,0,true);L.key(s,'aTap');const br=s.breath>0;L.key(s,'bTap');const o={br,gone:s.it[0].m==='gone',un:s.unsounded,strikes:s.strikes};
      const t=mkH(0,0,true);tapIt(t,t.it[0]);const br2=t.breath>0;tapIt(t,t.it[0]);o.touchBlocked=br2&&t.strikes===0;startMiniLoop();return o""" + "})()")
    kit.add(G, "idols_pad_breath", r["br"] and r["gone"] and r["un"] == 0 and r["strikes"] == 1 and r["touchBlocked"],
            f"B/X right after a sounding (inside the breath: {r['br']}) strikes at once {r['gone']} (unsounded {r['un']}); a touch tap in the same breath does not {r['touchBlocked']}")
