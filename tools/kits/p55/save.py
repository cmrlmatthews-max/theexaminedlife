# Phase 55 WP5: saved results. A painted game kept the id of the old game, so an old P.g/P.m entry of that id is stale: it counts only if
# v===6 or at>=P6_SINCE[id]. Writers start a fresh {...,v:6} entry over a stale one; merge: painted beats stale. Cut ids and P.f are untouched.
# Run by group p55 (tools/kit.py).
WAIT = """const sleep=ms=>new Promise(r=>setTimeout(r,ms));const up=async id=>{for(let k=0;k<300&&!(MS&&MS.id===id&&MS.s);k++)await sleep(50);return !!(MS&&MS.id===id)};
  const J=JSON.stringify,F=()=>J(P.f),before=id=>P6_SINCE[id]-86400000,after=id=>P6_SINCE[id]+60000;
  const win=async(id,fl)=>{startMini(id,{replay:true,stage:0});await up(id);const g=MS.g,k=g.rate;g.rate=()=>fl;miniAct('mbegin');miniWin();g.rate=k;closeMini();await sleep(40)};
  const talkLabel=async(who)=>{const n=npcs.find(x=>x.id===who);startTalk(n);for(let i=0;i<200&&TK&&(TK.typing||!(TK.steps[TK.i]&&TK.steps[TK.i].t==='choice'));i++){if(TK.typing)finishType();else advance()}
    const s=TK&&TK.steps[TK.i],o=s&&s.opts?s.opts.map(x=>x.l).filter(l=>/^Play /.test(l)):null;if(s&&s.opts)choose(s.opts.findIndex(x=>x.a==='bye'));for(let i=0;i<50&&TK;i++){if(TK.typing)finishType();else advance()}return o};
  const dev=(g,m)=>({c:{},f:{},a:{},w:{},g:g||{},m:m||{},ts:Object.assign({},P.ts)});"""

async def run(kit, b, pg, G):
    # 1. an old pixel-game entry of a painted id shows nothing and counts nothing
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l1');await sleep(80);const o={};P.f={'nietzsche:0':1};const f0=F();P.c.nietzsche=1;
      P.g={idols:{fl:3,at:before('idols')}};P.m={idols:{best:3,plays:3,won:true,at:before('idols')}};const g0=J(P.g),m0=J(P.m);
      o.rec=[gRec('idols'),mRec('idols')];o.tot=miniTotals();o.gal=galState('idols');openPanel('journal','world');await sleep(30);
      const t=document.querySelector('#panelBody').innerText;o.jLine=/Mini-game: Sounding the Idols\\s*\\n?\\s*Not played yet on this journey/.test(t)||t.includes('Not played yet on this journey');o.head=t.includes('Lanterns: 0 of '+o.tot.of);
      o.won=t.includes('Won in Sounding the Idols');closePanel();await sleep(20);o.talk=await talkLabel('nietzsche');o.same=J(P.g)===g0&&J(P.m)===m0;o.f=F()===f0;return o})()""")
    ok = r["rec"] == [None, None] and r["tot"]["got"] == 0 and r["gal"] == "locked" and r["head"] and not r["won"] and r["talk"] == ["Play Sounding the Idols"] and r["same"] and r["f"]
    kit.add(G, "save_old_entry_ignored", ok, f"old P.g.idols={{fl:3}} and P.m.idols={{best:3,plays:3}} saved before {kit_iso('idols')}: gRec/mRec {r['rec']}; lanterns {r['tot']['got']} of {r['tot']['of']}; "
            f"Journal head 0 lit={r['head']}, 'Won in' shown={r['won']}; gallery {r['gal']!r}; talk menu {r['talk']}; reading left P.g/P.m as they were={r['same']}; P.f unchanged={r['f']}")
    # 2. the first painted win over a stale entry writes a fresh entry with v:6; an old higher best does not carry over
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l1');await sleep(80);const o={};P.f={};const f0=F();
      P.g={idols:{fl:3,at:before('idols')}};P.m={idols:{best:3,plays:3,won:true,at:before('idols')},leap:{best:3,plays:7,won:true,at:before('leap')}};
      const C=x=>JSON.parse(J(x));await win('idols',2);o.g=C(P.g.idols);o.m=C(P.m.idols);await win('idols',1);o.g2=C(P.g.idols);o.m2=C(P.m.idols);
      await win('leap',1);o.leap=P.m.leap;o.best=galBest('leap');o.tot=miniTotals().got;o.f=F()===f0;return o})()""")
    g, m, g2, m2, lp = r["g"], r["m"], r["g2"], r["m2"], r["leap"]
    ok = (g.get("v") == 6 and g["fl"] == 2 and m.get("v") == 6 and m["best"] == 2 and m["plays"] == 1 and m["won"]
          and g2["fl"] == 2 and g2.get("v") == 6 and m2["best"] == 2 and m2["plays"] == 2 and m2.get("v") == 6
          and lp.get("v") == 6 and lp["best"] == 1 and lp["plays"] == 1 and r["best"] == "Best: your lantern is lit." and r["tot"] == 3 and r["f"])
    kit.add(G, "save_first_win_v6", ok, f"stale idols (fl 3, best 3, plays 3), painted win at 2: P.g {g}, P.m {m}; then a win at 1: P.g {g2}, P.m {m2}; "
            f"old P.m.leap.best=3 (plays 7), painted win at 1: {lp}, gallery {r['best']!r}; lanterns counted {r['tot']} (want 3); P.f unchanged={r['f']}")
    # 3. merge: a painted entry beats a stale one either way; two painted entries follow today's rules; a painted result saved after the release without v counts
    r = await pg.evaluate("""(async()=>{""" + WAIT + """const o={};P.f={'camus:0':1};const f0=F(),now=Date.now();
      P.g={idols:{fl:1,at:now,v:6},cages:{fl:3,at:before('cages')}};P.m={idols:{best:1,plays:1,won:true,at:now,v:6},cages:{best:3,plays:9,won:true,at:before('cages')}};
      merge(dev({idols:{fl:3,at:before('idols')},cages:{fl:1,at:now,v:6}},{idols:{best:3,plays:9,won:true,at:before('idols')},cages:{best:1,plays:1,won:true,at:now,v:6}}));
      o.keep={g:P.g.idols,m:P.m.idols};o.take={g:P.g.cages,m:P.m.cages};
      P.g={rose:{fl:1,at:now,v:6}};P.m={rose:{best:1,plays:2,won:true,at:now,v:6}};
      merge(dev({rose:{fl:2,at:after('rose')}},{rose:{best:2,plays:1,won:true,at:after('rose')}}));o.both={g:P.g.rose,m:P.m.rose};
      P.g={rose:{fl:2,at:0,v:6}};P.m={};merge(dev({},{rose:{best:0,plays:1,won:false,at:0,v:6}}));o.vOnly={m:P.m.rose,rec:!!mRec('rose')};
      P.g={sisyphus:{fl:2,at:after('sisyphus')}};P.m={sisyphus:{best:2,plays:1,won:true,at:after('sisyphus')}};o.noV={g:!!gRec('sisyphus'),tot:miniTotals().got,gal:galState('sisyphus'),best:galBest('sisyphus')};
      merge(dev({sisyphus:{fl:3,at:before('sisyphus')}},{sisyphus:{best:3,plays:5,won:true,at:before('sisyphus')}}));o.noVmerge={g:P.g.sisyphus,m:P.m.sisyphus};o.f=F()===f0;return o})()""")
    k, t, bo, nv = r["keep"], r["take"], r["both"], r["noV"]
    ok = (k["g"] == {"fl": 1, "at": k["g"]["at"], "v": 6} and k["m"]["best"] == 1 and k["m"]["plays"] == 1 and k["m"].get("v") == 6
          and t["g"]["fl"] == 1 and t["g"].get("v") == 6 and t["m"]["best"] == 1 and t["m"]["plays"] == 1 and t["m"].get("v") == 6
          and bo["g"]["fl"] == 2 and bo["m"]["best"] == 2 and bo["m"]["plays"] == 2 and bo["m"].get("v") == 6
          and r["vOnly"]["rec"] and r["vOnly"]["m"].get("v") == 6
          and nv == {"g": True, "tot": 2, "gal": "won", "best": "Best: the lantern burns brighter."} and r["noVmerge"]["g"]["fl"] == 2 and r["noVmerge"]["m"]["best"] == 2 and r["noVmerge"]["m"]["plays"] == 1 and r["f"])
    kit.add(G, "save_merge_painted_wins", ok, f"painted device vs old device: kept {k}; old device vs painted device: took {t}; two painted entries (today's rules): {bo}; "
            f"a v:6 entry with at 0 merged in: {r['vOnly']}; painted result saved after the release without v: {nv}, after a merge with an old device: {r['noVmerge']}; P.f unchanged={r['f']}")
    # 4. cut ids: P.m.voices / P.g.voices byte-equal after a painted play and a merge
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l1');await sleep(60);const o={};P.f={};const f0=F();
      P.g={voices:{fl:2,at:1}};P.m={voices:{best:2,plays:1,won:true,at:1},goalkeeper:{best:1,plays:2,won:true,at:1}};const v0=J([P.m.voices,P.g.voices]);
      await win('idols',3);o.play=J([P.m.voices,P.g.voices])===v0;
      merge(dev({voices:{fl:1,at:1},idols:{fl:1,at:before('idols')}},{voices:{best:1,plays:1,won:true,at:1},idols:{best:3,plays:4,won:true,at:before('idols')}}));o.merge=J([P.m.voices,P.g.voices])===v0;
      merge(dev({},{}));o.empty=J([P.m.voices,P.g.voices])===v0;o.v=[!('v' in P.m.voices),!('v' in P.g.voices),!('v' in P.m.goalkeeper)];o.idols=P.g.idols;o.f=F()===f0;return o})()""")
    ok = r["play"] and r["merge"] and r["empty"] and all(r["v"]) and r["idols"]["fl"] == 3 and r["f"]
    kit.add(G, "save_cut_ids_untouched", ok, f"P.m.voices/P.g.voices byte-equal after a painted play={r['play']}, after a merge with an older device={r['merge']}, after an empty merge={r['empty']}; "
            f"no v on cut or old ids={r['v']}; painted idols after the play and the merge {r['idols']}; P.f unchanged={r['f']}")


def kit_iso(id):
    return {"leap": "2026-11-09T21:12Z", "idols": "2026-12-03T10:31:41Z"}.get(id, "its release")
