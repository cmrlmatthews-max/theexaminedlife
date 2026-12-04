# Phase 55 WP2: the Arcade (arcade.html, built by tools/build_arcade.py) and the plate thumb sheet. Run by group p55 (tools/kit.py).
# Each check runs on arcade.html, served beside index.html by the kit's own server.
import hashlib, os, re
WAIT = """const sleep=ms=>new Promise(r=>setTimeout(r,ms));const up=async id=>{for(let k=0;k<400&&!(MS&&MS.id===id&&MS.s);k++)await sleep(50);return !!(MS&&MS.id===id&&MS.s)};"""
CUT = ("goalkeeper having voices crowd tornpage oncemore absurd excuses medal becoming rosary zenletter hemlock cloak waxtablet peripatos gate cure letters sealring chain crutch morning danube "
       "bodhi alms slips buffalo ding claypot analects zither sitting sandal summa ox kantwalk citymap poems petition different tellmore").split()

async def run(kit, b, pg, G):
    root = os.path.dirname(os.path.abspath(kit.path))
    assert os.path.exists(os.path.join(root, "arcade.html")), "arcade.html is not built: python3 tools/build_arcade.py"
    # a real-looking save first, so that "nothing is saved" means something
    await pg.evaluate("""(()=>{P.c.kierkegaard=3;P.g.leap={fl:2,at:1,v:6};saveLocal()})()""")
    seed = await pg.evaluate("(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return JSON.stringify(o)})()")
    await pg.goto(kit.url.replace("index.html", "arcade.html"))
    await pg.wait_for_timeout(500)
    # 1. 25 rows, 4 boss rows, in order, no cut id, paint_demo hidden
    r = await pg.evaluate("""(()=>{const rows=[...document.querySelectorAll('#arcList .ag')].map(e=>e.dataset.id),bossRows=[...document.querySelectorAll('#arcList .ag.boss')].map(e=>e.dataset.id);
      const lands=[...document.querySelectorAll('#arcList section')].map(s=>s.dataset.land+':'+[...s.querySelectorAll('.ag')].map(e=>e.dataset.id).join(','));
      paintStub('paint_demo',{hidden:true,who:'kierkegaard',land:'l1',title:'Paint Demo'});__arcRender();
      const after=[...document.querySelectorAll('#arcList .ag')].map(e=>e.dataset.id);
      const stageBtns=[...document.querySelectorAll('#arcList .ag')].map(e=>e.querySelectorAll('button').length);
      const sc=document.querySelector('#arcList .ag .ab button');
      return {rows,bossRows,lands,after,stageBtns,shown:!document.querySelector('#arcade').classList.contains('hide'),title:document.title,
        vis:getComputedStyle(document.querySelector('#arcade')).display!=='none',stub:MINI.boss_b1&&MINI.boss_b1.stages.length}})()""")
    expect = {"l1": "leap idols sisyphus doors cages rose boss_b1", "l2": "gadfly mean garden thieves yours above boss_b2",
              "l3": "lute water butterfly shared kitchen boss_b3", "l4": "lights rule corner web boss_b4"}
    got = {x.split(":")[0]: " ".join(x.split(":")[1].split(",")) for x in r["lands"]}
    cut = [i for i in r["rows"] if i in CUT]
    ok = (len(r["rows"]) == 25 and len(r["bossRows"]) == 4 and got == expect and not cut and r["after"] == r["rows"] and "paint_demo" not in r["after"]
          and all(n >= 1 for n in r["stageBtns"]) and r["shown"] and r["vis"] and r["title"] == "Examined Life Arcade")
    kit.add(G, "arcade_lists_25", ok, f"{len(r['rows'])} rows, {len(r['bossRows'])} boss rows {r['bossRows']}; lands in order {got == expect}; cut ids shown {cut or 'none'}; "
            f"paint_demo added as a stub and hidden {'paint_demo' not in r['after']} (rows still {len(r['after'])}); arcade visible {r['shown']}")
    # 2. one game per land opens at Stage III (st 2) from the real button; a boss round opens at Stage I; leave returns to the Arcade
    r = await pg.evaluate("""(async()=>{""" + WAIT + """const out={};
      for(const [land,id] of [['l1','cages'],['l2','mean'],['l3','lute'],['l4','rule']]){
        const btn=document.querySelector(`#arcList .ag[data-id="${id}"] button[data-st="2"]`);const o={btn:!!btn,label:btn&&btn.textContent,h:btn&&Math.round(btn.getBoundingClientRect().height)};
        o.loadedBefore=!!MINI[id].ready;if(btn)btn.click();o.up=await up(id);
        if(o.up){o.from=MS.from;o.st=MS.s.st;o.practice=MS.practice;o.replay=MS.replay;o.mode=MS.mode;o.pips=document.querySelectorAll('#mTitle .mpips i.on').length;
          o.arcHidden=document.querySelector('#arcade').classList.contains('hide');miniAct('mleave');await sleep(80);o.back={screen,arc:!document.querySelector('#arcade').classList.contains('hide'),ms:!!MS}}
        out[land]=o}
      const bb=document.querySelector('#arcList .ag[data-id="boss_b1"] button[data-st="0"]');if(bb)bb.click();await up('boss_b1');
      out.boss={from:MS&&MS.from,st:MS&&MS.s&&MS.s.st,leave:!!document.querySelector('#mCard [data-act="mleave"]')};miniAct('mleave');await sleep(80);out.boss.back={screen,ms:!!MS};
      out.minBtn=Math.min(...[...document.querySelectorAll('#arcList button')].map(b=>Math.round(b.getBoundingClientRect().height)));
      return out})()""")
    lands = ["l1", "l2", "l3", "l4"]
    ok = all(r[k]["btn"] and r[k]["up"] and r[k]["from"] == "arcade" and r[k]["st"] == 2 and r[k]["practice"] == 2 and r[k]["replay"] and r[k]["arcHidden"]
             and r[k]["back"]["screen"] == "title" and r[k]["back"]["arc"] and not r[k]["back"]["ms"] for k in lands)
    ok = ok and r["boss"]["from"] == "arcade" and r["boss"]["st"] == 0 and r["boss"]["leave"] and r["boss"]["back"]["screen"] == "title" and not r["boss"]["back"]["ms"] and r["minBtn"] >= 44
    kit.add(G, "arcade_stage_start", ok, "Stage III button of cages/mean/lute/rule: " + "; ".join(
            f"{k} {r[k]['label']!r} -> from {r[k].get('from')!r}, st {r[k].get('st')}, practice {r[k].get('practice')}, back to the Arcade {r[k].get('back')}" for k in lands)
            + f"; boss_b1 Stage I: {r['boss']}; smallest button {r['minBtn']} px")
    # 3. a stage play (win and the result card) saves nothing: localStorage is byte-equal
    r = await pg.evaluate("""(async()=>{""" + WAIT + """const dump=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return JSON.stringify(o)};
      const before=dump();let tries=0;const cnt=Storage.prototype.setItem;
      const btn=document.querySelector('#arcList .ag[data-id="mean"] button[data-st="1"]');btn.click();await up('mean');
      miniAct('mbegin');await sleep(100);miniWin();miniResult();await sleep(80);const card=(document.querySelector('#mCard')||{}).innerText||'';
      const c=document.querySelector('#mCard [data-act="mcontinue"]');if(c)c.click();await sleep(80);
      if(MS){miniAct('mleave');await sleep(60)}
      const mem={voiceOn:VOICE_ON,sndOn:SND_ON,inMemoryResult:!!(P.m&&P.m.mean)};
      return {before,after:dump(),mem,card:card.slice(0,60),screen,hasMS:!!MS}})()""")
    ok = r["before"] == r["after"] == seed and r["mem"]["voiceOn"] is False and r["mem"]["sndOn"] is False and r["screen"] == "title" and not r["hasMS"]
    kit.add(G, "arcade_saves_nothing", ok, f"localStorage before = after = the seeded save ({len(r['after'])} bytes, equal {r['before'] == r['after']}, equal to the seed {r['after'] == seed}); after Mean Stage II was played to a win and the result card: voice on {r['mem']['voiceOn']}, sound on {r['mem']['sndOn']}; back at {r['screen']}; result card began {r['card']!r}")
    # 4. the thumb sheet: the file, its name, 21 cells in the order the tool writes
    rep = open("/home/claude/reports/p55-thumbs.txt", encoding="utf8").read() if os.path.exists("/home/claude/reports/p55-thumbs.txt") else ""
    m = re.search(r'PLATE_THUMBS=\{id:"([0-9a-f]{32})",w:(\d+),h:(\d+),cols:(\d+),order:\[(.*?)\]\}', rep)
    if not m:
        return kit.add(G, "plate_thumbs_sheet", False, "no PLATE_THUMBS line in /home/claude/reports/p55-thumbs.txt: run python3 tools/plate_thumbs.py")
    sid, w, h, cols, order = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4)), re.findall(r'"(\w+)"', m.group(5))
    f = os.path.join(root, "a", sid + ".webp")
    name_ok = os.path.exists(f) and hashlib.md5(open(f, "rb").read()).hexdigest() == sid
    r = await pg.evaluate("""(async([sid,w,h,cols,n])=>{const img=new Image();img.src='a/'+sid+'.webp';try{await img.decode()}catch(e){return {err:String(e)}}
      const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);
      const rows=Math.ceil(n/cols),cells=[];for(let i=0;i<cols*rows;i++){const d=x.getImageData((i%cols)*w,Math.floor(i/cols)*h,w,h).data;let s=0;for(let k=0;k<d.length;k+=4)s+=d[k]+d[k+1]+d[k+2];cells.push(Math.round(s/(d.length/4)/3))}
      const ids=Object.keys(MINI).filter(id=>MINI[id].engine==='paint'&&!MINI[id].boss&&!MINI[id].hidden);return {nw:img.naturalWidth,nh:img.naturalHeight,cells,ids}})""", [sid, w, h, cols, len(order)])
    if "err" in r:
        return kit.add(G, "plate_thumbs_sheet", False, f"the sheet a/{sid}.webp does not load: {r['err']}")
    filled = [i for i, v in enumerate(r["cells"][:len(order)]) if v > 12]
    empty_tail = all(v < 3 for v in r["cells"][len(order):])
    ok = (name_ok and len(order) == 21 and len(set(order)) == 21 and r["nw"] == cols * w and r["nh"] == -(-len(order) // cols) * h and len(filled) == 21 and empty_tail
          and sorted(order) == sorted(r["ids"]) and not set(order) & set(CUT))
    kit.add(G, "plate_thumbs_sheet", ok, f"a/{sid}.webp loads, {r['nw']} x {r['nh']} px (name = md5 {name_ok}); {len(order)} cells in the order of the tool {order[:3]}...{order[-2:]}; cells with art {len(filled)}; the 3 spare cells empty {empty_tail}; same 21 ids as the painted thinker games {sorted(order) == sorted(r['ids'])}")
