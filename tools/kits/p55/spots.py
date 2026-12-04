# Phase 55 WP3: artifact spots. Every item of the 21 game thinkers in ARTI has g:"<painted id>" (Fromm's Purse gets g:"rose");
# Frankl stays a plain read. Run by group p55 (tools/kit.py).
WAIT = """const sleep=ms=>new Promise(r=>setTimeout(r,ms));const up=async id=>{for(let k=0;k<300&&!(MS&&MS.id===id&&MS.s);k++)await sleep(50);return !!(MS&&MS.id===id)};
  const touch=a=>{if(signState)closeSign();interactTarget={t:'art',a};pressA()};
  const games=()=>{const o={};for(const id in MINI){const g=MINI[id];if(g.engine==='paint'&&!g.boss&&!g.hidden)o[g.who]=id}return o};"""

async def run(kit, b, pg, G):
    # 1. each spot of each game thinker: P.f empty -> opens its thinker's game at Stage I; with <who>:0 found -> Stage II
    r = await pg.evaluate("""(async()=>{""" + WAIT + """const GM=games(),out={n:0,bad:[],second:0,thinkers:Object.keys(GM).length};
      for(const land of Object.keys(LEVEL_DEFS)){__kitEnter(land);await sleep(80);
        for(const st of CUR.stations){const who=st.id,gid=GM[who];if(!gid||!ARTI[who])continue;
          for(let i=0;i<ARTI[who].items.length;i++){
            for(const pre of i>0?[{},{[who+':0']:1}]:[{}]){
              const keep=P.f;P.f=Object.assign({},pre);const a=arts.find(x=>x.id===who&&x.i===i);const label=a&&artLabel(a);
              if(a)touch(a);const ok=a&&await up(gid);const want=pre[who+':0']?1:0;
              const rec={who,i,gid,g:a&&a.g,label,open:MS&&MS.id,st:MS&&MS.s?MS.s.st:null,replay:MS&&MS.replay,spot:MS&&MS.art&&MS.art.i,fAfter:Object.keys(P.f).length};
              if(!(a&&a.g===gid&&label==='Play'&&ok&&rec.st===want&&!rec.replay&&rec.spot===i&&rec.fAfter===Object.keys(pre).length))out.bad.push(rec);
              out.n++;if(want)out.second++;if(MS)closeMini();await sleep(30);P.f=keep}}}}
      return out})()""")
    kit.add(G, "spots_open_game", r["thinkers"] == 21 and r["n"] == 105 and r["second"] == 42 and not r["bad"],
            f"{r['thinkers']} game thinkers; {r['n']} touches ({r['n']-r['second']} spots with P.f empty -> Stage I, {r['second']} with <who>:0 found -> Stage II); "
            f"each says 'Play' and opens its thinker's painted game at the first unfound stage, sets no artifact by the touch: faults {r['bad'][:4] or 'none'}")
    # 2. Fromm: the Purse spot opens rose; Rose Stage I gives fromm:0; an old save with fromm:0 keeps it and rose opens at Stage II
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l1');await sleep(80);const o={};const keep=P.f;P.f={};
      const A=i=>arts.find(x=>x.id==='fromm'&&x.i===i),purse=A(0);o.name=purse.n;o.label=artLabel(purse);o.examine=artLabel(arts.find(x=>x.id==='frankl'&&x.i===0));
      touch(purse);o.open=await up('rose');o.st=MS.s.st;o.sign=!document.querySelector('#signbox').classList.contains('hide');
      MS.i=MS.g.setup.length;miniAct('mbegin');MS.auto=true;stopMiniLoop();let k=0;for(;k<8000&&MS&&(MS.mode==='play'||MS.mode==='over')&&MS.s.st<1;k++){if(MS.mode==='over'){miniAct('mtry');MS.auto=true}miniTick(.05)}
      o.stageI={st:MS.s.st,secs:+(k*.05).toFixed(1),f0:!!P.f['fromm:0'],f1:!!P.f['fromm:1'],f2:!!P.f['fromm:2']};closeMini();await sleep(40);
      P.f={'fromm:0':1};const before=JSON.stringify(P.f);o.purseFound=artLabel(purse);
      touch(A(2));o.old={open:await up('rose'),st:MS.s.st,startSt:MS.startSt,practice:MS.practice};closeMini();await sleep(40);o.old.kept=JSON.stringify(P.f)===before;
      touch(purse);await sleep(60);o.lookAgain={screen,sign:!document.querySelector('#signbox').classList.contains('hide')};if(signState)closeSign();
      P.f=keep;return o})()""")
    ok = (r["name"] == "A Spilled Purse of Coins" and r["label"] == "Play" and r["examine"] == "Examine" and r["open"] and r["st"] == 0 and not r["sign"]
          and r["stageI"]["st"] == 1 and r["stageI"]["f0"] and not r["stageI"]["f1"] and not r["stageI"]["f2"]
          and r["old"]["open"] and r["old"]["st"] == 1 and r["old"]["kept"] and r["purseFound"] == "Look again" and r["lookAgain"]["screen"] == "world" and r["lookAgain"]["sign"])
    kit.add(G, "fromm_purse_from_rose", ok, f"{r['name']!r} says {r['label']!r} (a plain read says {r['examine']!r}); touch opens rose={r['open']} at stage {r['st']}, no sign={not r['sign']}; "
            f"Stage I cleared (auto, {r['stageI']['secs']} s): {r['stageI']}; old save with fromm:0: Purse says {r['purseFound']!r}, the Zen letter spot opens rose {r['old']}; found Purse -> {r['lookAgain']}")
    # 3. Frankl stays a plain read
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l1');await sleep(80);const keep=P.f;P.f={};const o={g:ARTI.frankl.items.map(it=>it.g===undefined),res:[]};
      for(let i=0;i<3;i++){const a=arts.find(x=>x.id==='frankl'&&x.i===i);const label=artLabel(a);touch(a);await sleep(60);
        o.res.push({label,screen,ms:!!MS,sign:!document.querySelector('#signbox').classList.contains('hide'),found:!!P.f['frankl:'+i]});if(signState)closeSign();if(MS)closeMini()}
      P.f=keep;return o})()""")
    ok = all(r["g"]) and all(x == {"label": "Examine", "screen": "world", "ms": False, "sign": True, "found": True} for x in r["res"])
    kit.add(G, "frankl_plain_read", ok, f"Frankl items without g: {r['g']}; each touch: {r['res']}")
