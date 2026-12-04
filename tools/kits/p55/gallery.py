# Phase 55 WP4: the Journal and the gallery after the retire. 25 painted games, a boss row per land (open when P.c[boss] is set, a read only),
# the new plate thumb sheet (21 thinker games), the lantern total 60, and the stage picker from g.stages. Run by group p55 (tools/kit.py).
WAIT = """const sleep=ms=>new Promise(r=>setTimeout(r,ms));const up=async id=>{for(let k=0;k<300&&!(MS&&MS.id===id&&MS.s);k++)await sleep(50);return !!(MS&&MS.id===id)};
  const J=JSON.stringify,now=Date.now();
  const want=lids=>{const out=[];LEVELS.filter(L=>lids.includes(L.id)).forEach(L=>{L.ph.forEach(who=>Object.keys(MINI).filter(id=>MINI[id].who===who&&!MINI[id].boss).forEach(id=>out.push(id)));out.push('boss_'+L.boss)});return out};
  const cards=()=>[...document.querySelectorAll('#panelBody .gcard')].map(c=>c.dataset.g);"""

async def run(kit, b, pg, G):
    # 1. gallery_lists_games (port of p36): 25 cards with all lands open; the open lands' thinker games and boss rounds so far
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l1');await sleep(80);const o={},c0=J(P.c);
      o.ids=Object.keys(MINI).sort();P.g={};
      const run=async(c,lid,lids)=>{P.c=c;__kitEnter(lid);await sleep(60);openPanel('gallery','world');await sleep(30);const got=cards(),w=want(lids),
        head=document.querySelector('#panelBody').innerText,bossRows=[...document.querySelectorAll('#panelBody .ggrid')].filter(g=>/^b\\d$/.test(g.dataset.who)).length;
        const c2=J(P.c);closePanel();await sleep(20);return {n:got.length,order:J(got)===J(w),bossRows,lit:/Lanterns: 0 of 60/.test(head),cSame:c2===J(c),miss:w.filter(x=>!got.includes(x))}};
      o.l1=await run({},'l1',['l1']);o.l12=await run({b1:1},'l2',['l1','l2']);o.all=await run({b1:1,b2:1,b3:1},'l4',['l1','l2','l3','l4']);P.c=JSON.parse(c0);return o})()""")
    ids = ["above", "boss_b1", "boss_b2", "boss_b3", "boss_b4", "butterfly", "cages", "corner", "doors", "gadfly", "garden", "idols", "kitchen", "leap", "lights", "lute", "mean", "rose", "rule", "shared", "sisyphus", "thieves", "water", "web", "yours"]
    ok = (r["ids"] == ids and r["l1"]["n"] == 7 and r["l12"]["n"] == 14 and r["all"]["n"] == 25 and all(r[k]["order"] and r[k]["lit"] and r[k]["cSame"] for k in ("l1", "l12", "all"))
          and [r[k]["bossRows"] for k in ("l1", "l12", "all")] == [1, 2, 4])
    kit.add(G, "gallery_lists_games", ok, f"MINI = the 25 painted ids {r['ids'] == ids}; Level I open: {r['l1']}; Levels I-II: {r['l12']}; all four: {r['all']} (cards in land order: thinker games, then the boss round; header 'Lanterns: 0 of 60'; P.c unchanged)")
    # 2. journal_plate_thumbs (port of p36) and journal_total_60
    r = await pg.evaluate("""(async()=>{""" + WAIT + """const o={},T=PLATE_THUMBS;P.c={b1:1,b2:1,b3:1};__kitEnter('l4');await sleep(60);
      o.sheet={id:T.id,w:T.w,h:T.h,cols:T.cols,n:T.order.length,ext:BLOB_EXT[T.id],same:J([...T.order].sort())===J(Object.keys(MINI).filter(i=>!MINI[i].boss).sort())};
      P.g={idols:{fl:2,at:now,v:6},kitchen:{fl:0,at:now,v:6},cages:{fl:0,at:now,v:6,walk:1},rule:{fl:3,at:now,v:6},sisyphus:{fl:3,at:1}};P.m={sisyphus:{best:3,plays:2,won:true,at:now,v:6}};
      openPanel('journal','world');await sleep(40);const body=document.querySelector('#panelBody'),head=body.innerText;
      const sec=t=>[...body.querySelectorAll('.sec')].find(s=>s.querySelector('h4')&&s.querySelector('h4').textContent==='Mini-game: '+t);
      const th=t=>{const s=sec(t),p=s&&s.querySelector('.pth');if(!p)return null;const st=p.getAttribute('style');return {sheet:st.includes('a/'+T.id+'.webp'),pos:(st.match(/background-position:([^;"]+)/)||[])[1]}};
      const pos=id=>{const i=T.order.indexOf(id),c=T.cols,r=Math.ceil(T.order.length/c);return `${(i%c)/(c-1)*100}% ${Math.floor(i/c)/(r-1)*100}%`};
      o.won=th(MINI.idols.title);o.wonPos=pos('idols');o.rule=th(MINI.rule.title);o.rulePos=pos('rule');o.kitchen=th(MINI.kitchen.title);o.kLine=!!(sec(MINI.kitchen.title)&&sec(MINI.kitchen.title).innerText.includes(MINI.kitchen.noflLine));
      o.walk=th(MINI.cages.title);o.old=th(MINI.sisyphus.title);o.unplayed=th(MINI.leap.title);o.thumbs=body.querySelectorAll('.pth').length;
      o.head=(head.match(/Lanterns: (\\d+) of (\\d+)/)||[]).slice(1).map(Number);o.tot=miniTotals();closePanel();
      const img=new Image();img.src=BLOB(T.id);try{await img.decode();o.img=[img.naturalWidth,img.naturalHeight]}catch(e){o.img=String(e)}return o})()""")
    s = r["sheet"]
    ok = (s["id"] == "7b7b79d3fda7dcdaf05533492c262d60" and (s["w"], s["h"], s["cols"], s["n"]) == (120, 200, 6, 21) and s["ext"] == "webp" and s["same"] and r["img"] == [720, 800]
          and r["won"] and r["won"]["sheet"] and r["won"]["pos"].strip() == r["wonPos"] and r["rule"] and r["rule"]["pos"].strip() == r["rulePos"]
          and r["kitchen"] and r["kitchen"]["sheet"] and r["kLine"] and r["walk"] is None and r["old"] is None and r["unplayed"] is None and r["thumbs"] == 3)
    kit.add(G, "journal_plate_thumbs", ok, f"sheet {s}, loads {r['img']}; won idols {r['won']} (want {r['wonPos']}); won rule {r['rule']} (want {r['rulePos']}); Tenzo (no lanterns) {r['kitchen']}, its line kept {r['kLine']}; "
            f"walked on {r['walk']}, old pre-release entry {r['old']}, unplayed {r['unplayed']} (want none); thumbs on the page {r['thumbs']} (want 3)")
    ok = r["tot"] == {"got": 5, "of": 60} and r["head"] == [5, 60]
    kit.add(G, "journal_total_60", ok, f"miniTotals {r['tot']} (want of 60: 20 games x 3; kitchen and the 4 boss rounds give none); Journal header {r['head']}; the stale Sisyphus entry counts 0")
    # 3. gallery_boss_locked_then_open: a read of P.c only; no lanterns; a replay saves nothing and returns to the gallery
    r = await pg.evaluate("""(async()=>{""" + WAIT + """const o={};P.c={};P.g={};P.m={};__kitEnter('l1');await sleep(60);const f0=J(P.f);
      openPanel('gallery','world');await sleep(30);let c=document.querySelector('#panelBody .gcard[data-g="boss_b1"]');o.locked={cls:c&&c.className,act:c&&c.dataset.act,cap:c&&c.querySelector('.gcap').textContent,lan:!!(c&&c.querySelector('.gl'))};closePanel();
      P.c={b1:3};openPanel('gallery','world');await sleep(30);c=document.querySelector('#panelBody .gcard[data-g="boss_b1"]');o.open={cls:c.className,act:c.dataset.act,cap:c.querySelector('.gcap').textContent,lan:!!c.querySelector('.gl'),words:c.innerText};
      c.click();await sleep(30);const sh=document.querySelector('#panelBody');o.sheet={lan:!!sh.querySelector('.mlan,.gl svg'),stages:[...sh.querySelectorAll('[data-act="gplay"]')].map(x=>x.textContent),note:sh.innerText.includes('No lanterns here')};
      const c0=J(P.c),s0=localStorage.getItem(KEY);sh.querySelector('[data-act="gplay"][data-n="0"]').click();o.up=await up('boss_b1');o.ms={boss:MS.boss,replay:MS.replay,from:MS.from,st:MS.s.st};
      miniAct('mbegin');miniPause();o.leave=(document.querySelector('#mCard [data-act="mleave"]')||{}).textContent||null;miniResume();miniWin();miniResult();await sleep(40);
      const k=document.querySelector('#mCard [data-act="mcontinue"]');if(k)k.click();await sleep(60);o.after={screen,panel:panelView,ms:!!MS};
      o.saved={g:J(P.g),m:J(P.m),c:J(P.c)===c0,f:J(P.f)===f0,ls:localStorage.getItem(KEY)===s0};closePanel();return o})()""")
    ok = (r["locked"]["cls"] == "gcard locked" and r["locked"]["act"] == "glocked" and not r["locked"]["lan"]
          and r["open"]["cls"] == "gcard open" and r["open"]["act"] == "ggame" and r["open"]["cap"] == "Carry It Anyway" and not r["open"]["lan"]
          and not r["sheet"]["lan"] and r["sheet"]["note"] and len(r["sheet"]["stages"]) == 4 and r["up"] and r["ms"] == {"boss": True, "replay": True, "from": "gallery", "st": 0}
          and r["leave"] == "Back to the gallery" and r["after"] == {"screen": "panel", "panel": "gallery", "ms": False}
          and r["saved"] == {"g": "{}", "m": "{}", "c": True, "f": True, "ls": True})
    kit.add(G, "gallery_boss_locked_then_open", ok, f"P.c.b1 unset: {r['locked']}; P.c.b1 set: {r['open']}; sheet {r['sheet']}; replay opened {r['up']} {r['ms']}; pause offers {r['leave']!r}; "
            f"win, result, Continue -> {r['after']}; saved nothing {r['saved']}")
    # 4. gallery_stage_picker: a Stage III replay of a game whose file is not loaded yet opens at st 2 as practice
    r = await pg.evaluate("""(async()=>{""" + WAIT + """const o={},id='web';P.c={b1:1,b2:1,b3:1};P.g={};P.m={web:{best:2,plays:1,won:true,at:now,v:6}};__kitEnter('l4');await sleep(60);
      o.loaded=!!MINI[id].ready;o.toStage=typeof MINI[id].toStage;openPanel('gallery','world');await sleep(30);document.querySelector('#panelBody .gcard[data-g="web"]').click();await sleep(30);
      const bs=[...document.querySelectorAll('#panelBody [data-act="gplay"]')];o.btns=bs.map(x=>x.dataset.n+':'+x.textContent);bs.find(x=>x.dataset.n==='2').click();o.up=await up(id);
      o.ms={st:MS.s.st,practice:MS.practice,from:MS.from,replay:MS.replay};const b0=P.m.web.best,p0=P.m.web.plays;miniAct('mbegin');miniWin();miniResult();await sleep(30);o.same=P.m.web.best===b0&&!P.g.web;o.plays=P.m.web.plays-p0; /* a practice run saves no lantern and no best; its play is counted (Phase 36) */const k=document.querySelector('#mCard [data-act="mcontinue"]');if(k)k.click();await sleep(60);o.back=panelView;closePanel();return o})()""")
    ok = (not r["loaded"] and r["toStage"] == "undefined" and len(r["btns"]) == 4 and r["up"] and r["ms"] == {"st": 2, "practice": 2, "from": "gallery", "replay": True} and r["same"] and r["back"] == "gallery")
    kit.add(G, "gallery_stage_picker", ok, f"web not loaded {not r['loaded']} (toStage {r['toStage']}); sheet buttons {r['btns']}; Stage III -> {r['ms']}; practice saved no lantern and no best {r['same']} (plays +{r['plays']}); back to {r['back']}")
