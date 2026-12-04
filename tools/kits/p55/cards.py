# Phase 55 WP2: the instruction cards. For each of the 25 painted games: the setup card shows the Goal row and the Controls row (miniHowHTML),
# goal one sentence and ctl one or two, curly quotes, and not a line of the voice table. Run by group p55 (tools/kit.py).
import json, os
WAIT = """const sleep=ms=>new Promise(r=>setTimeout(r,ms));const up=async id=>{for(let k=0;k<400&&!(MS&&MS.id===id&&MS.s);k++)await sleep(50);return !!(MS&&MS.id===id&&MS.s)};"""

def voice_table(kit):
    for p in (os.path.join(os.path.dirname(os.path.abspath(kit.path)), "voice", "lines.json"), "voice/lines.json", "/home/claude/el/voice/lines.json"):
        if os.path.exists(p):
            L = json.load(open(p, encoding="utf8"))
            return set(L) | {v.get("text") for v in L.values() if isinstance(v, dict)}, p
    return None, None

async def run(kit, b, pg, G):
    voice, vp = voice_table(kit)
    r = await pg.evaluate("""(async()=>{""" + WAIT + """__kitEnter('l1');await sleep(80);const ids=Object.keys(MINI).filter(id=>MINI[id].engine==='paint'&&!MINI[id].hidden);const out={};
      for(const id of ids){startMini(id,{replay:true});const up_=await up(id);await sleep(60);const g=MINI[id],card=document.querySelector('#mCard');
        const rows=card?[...card.querySelectorAll('p.mhow')].map(p=>({b:(p.querySelector('b')||{}).textContent,t:p.textContent})):[];
        out[id]={up:up_,mode:MS&&MS.mode,goal:g.goal,ctl:g.ctl,rows,html:card?card.innerHTML.includes(miniHowHTML(g)):false};
        closeMini();await sleep(40);if(!out[id].up)break}
      return {ids,out}})()""")
    import re
    for gid in r["ids"]:
        o = r["out"].get(gid)
        if not o:
            kit.add(G, f"instruction_card_{gid}", False, "the run stopped before this game"); continue
        probs = []
        if not o["up"]: probs.append("the game did not open")
        goal, ctl = o.get("goal"), o.get("ctl")
        if not goal: probs.append("no goal")
        if not ctl: probs.append("no ctl")
        names = [x["b"] for x in o["rows"]]
        if names != ["Goal", "Controls"]: probs.append(f"card rows {names}")
        if not o["html"]: probs.append("the card is not miniHowHTML(g)")
        for lab, t in (("goal", goal), ("ctl", ctl)):
            if not t: continue
            flat = re.sub(r"\([^)]*\)", "()", t)
            n = len(re.findall(r"[.!?](?:\s|$)", flat))
            if n != (1 if lab == "goal" else n) or n < 1 or n > 2 or not t.rstrip().endswith("."): probs.append(f"{lab} is {n} sentences (goal: one, ctl: one or two)")
            if "'" in t or '"' in t: probs.append(f"{lab} has a straight quote")
            if voice is not None and t in voice: probs.append(f"{lab} is a line of the voice table")
        kit.add(G, f"instruction_card_{gid}", not probs and len(r["ids"]) == 25,
                (f"Goal {goal!r}; Controls {ctl!r}; the setup card shows both rows; goal one sentence, ctl one or two, curly quotes, not in the voice table ({os.path.basename(os.path.dirname(vp)) if vp else 'table not found'})") if not probs else "; ".join(probs))
