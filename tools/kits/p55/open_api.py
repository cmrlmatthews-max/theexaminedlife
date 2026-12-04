# Phase 55 WP0: the startMini open API. startMini(id,{replay,stage,from}) applies opt.stage and opt.from once MS exists,
# so they reach a painted game that paintOpen loads first (the gallery used to lose both). Run by group p55 (tools/kit.py).
WAIT = """const sleep=ms=>new Promise(r=>setTimeout(r,ms));const up=async id=>{for(let k=0;k<300&&!(MS&&MS.id===id&&MS.s);k++)await sleep(50);return !!(MS&&MS.id===id)};"""

async def run(kit, b, pg, G):
    # 1. a painted game whose file is not loaded yet, from the gallery at Stage III
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l2');await sleep(80);const id='gadfly',o={};
      o.loadedBefore=!!MINI[id].ready;openPanel('gallery','world');galleryPlay(id,2);o.msAtCall=!!MS;o.up=await up(id);
      o.from=MS.from;o.st=MS.s.st;o.practice=MS.practice;o.replay=MS.replay;o.pips=document.querySelectorAll('#mTitle .mpips i.on').length;
      miniAct('mbegin');miniPause();o.leave=(document.querySelector('#mCard [data-act="mleave"]')||{}).textContent;
      miniAct('mleave');await sleep(60);o.afterLeave={screen,panel:panelView};
      galleryPlay(id,2);await up(id);miniAct('mbegin');miniWin();miniResult();await sleep(40);
      const c=document.querySelector('#mCard [data-act="mcontinue"]');o.resultCard=(document.querySelector('#mCard')||{}).innerText||'';if(c)c.click();await sleep(60);
      o.afterResult={screen,panel:panelView};o.savedNothing=!P.g[id];return o})()""")
    ok = (not r["loadedBefore"] and not r["msAtCall"] and r["up"] and r["from"] == "gallery" and r["st"] == 2 and r["practice"] == 2 and r["replay"]
          and r["leave"] == "Back to the gallery" and r["afterLeave"] == {"screen": "panel", "panel": "gallery"} and r["afterResult"] == {"screen": "panel", "panel": "gallery"} and r["savedNothing"])
    kit.add(G, "open_api_gallery", ok, f"gadfly not loaded ({not r['loadedBefore']}), MS null at the call ({not r['msAtCall']}); once open: from {r['from']!r}, stage {r['st']}, practice {r['practice']}, replay {r['replay']}, pips lit {r['pips']}; "
            f"pause card says {r['leave']!r}; leave -> {r['afterLeave']}; win, result card, Continue -> {r['afterResult']}; practice saved no lanterns {r['savedNothing']}")
    # 2. the Arcade start (a fresh page: the game is not loaded)
    r = await pg.evaluate("""(async()=>{""" + WAIT + """const id='mean';closeMini();const nl=!MINI[id].ready;startMini(id,{replay:true,stage:1,from:'arcade'});await up(id);
      const o={notLoaded:nl,from:MS.from,st:MS.s.st,practice:MS.practice,replay:MS.replay};closeMini();return o})()""")
    kit.add(G, "open_api_arcade", r["notLoaded"] and r["from"] == "arcade" and r["st"] == 1 and r["practice"] == 1 and r["replay"],
            f"startMini('mean',{{replay:true,stage:1,from:'arcade'}}) on a game not yet loaded ({r['notLoaded']}): {r}")
    # 3. a plain world start is unchanged: paintStartStage picks the first stage whose artifact is not found; no from, no practice set by the API
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l1');await sleep(60);const o={};
      for(const [tag,f] of [['none',{}],['first',{'camus:0':1}],['two',{'camus:0':1,'camus:1':1}]]){P.f=Object.assign({},f);startMini('sisyphus');await up('sisyphus');
        o[tag]={st:MS.s.st,practice:MS.practice,from:MS.from===undefined?null:MS.from,replay:MS.replay};closeMini();await sleep(30)}
      P.f={};startMini('goalkeeper');o.old={st:(MS.s&&MS.s.st)||0,practice:MS.practice===undefined?null:MS.practice,from:MS.from===undefined?null:MS.from};closeMini();return o})()""")
    ok = (r["none"]["st"] == 0 and not r["none"]["practice"] and r["none"]["from"] is None and not r["none"]["replay"]
          and r["first"]["st"] == 1 and r["first"]["practice"] == 1 and r["first"]["from"] is None
          and r["two"]["st"] == 2 and r["two"]["practice"] == 2 and r["old"] == {"st": 0, "practice": None, "from": None})
    kit.add(G, "open_api_plain", ok, f"world start of Sisyphus with no artifact {r['none']}, with camus:0 {r['first']}, with camus:0-1 {r['two']}; old Goalkeeper {r['old']}")
    # 4. the same gallery replay for a game whose file is already loaded
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l2');await sleep(60);const id='gadfly';if(!MINI[id].ready){startMini(id);await up(id);closeMini()}
      openPanel('gallery','world');galleryPlay(id,2);const sync=!!(MS&&MS.id===id);await up(id);const o={loaded:!!MINI[id].ready,sync,from:MS.from,st:MS.s.st,practice:MS.practice};
      miniAct('mleave');await sleep(40);o.back=panelView;galleryPlay(id,0);await up(id);o.zero={st:MS.s.st,practice:MS.practice,from:MS.from};closeMini();return o})()""")
    kit.add(G, "open_api_loaded", r["loaded"] and r["from"] == "gallery" and r["st"] == 2 and r["practice"] == 2 and r["back"] == "gallery" and r["zero"] == {"st": 0, "practice": 0, "from": "gallery"},
            f"gadfly file loaded ({r['loaded']}); galleryPlay(id,2) (opened at once: {r['sync']}; the engine reopens the game after a close): from {r['from']!r}, stage {r['st']}, practice {r['practice']}; leave -> {r['back']}; galleryPlay(id,0): {r['zero']}")
