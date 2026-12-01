# The Leap (leap): the sample test module of the painted-game harness (tools/PAINT-KIT.md). Copy this file for a new game.
# The kit runs it as tools/kits/<group>/<id>.py on a fresh page: __G is installed, P.f is empty and the game is open.
# Add each result with kit.add(G, name, ok, note). Name the rules check rules_<id> and the lantern table <id>_lanterns.
# Rule checks: fresh states from __G.mk(stage), driven with __G.step/tap/key/run only (no rendering).

async def run(kit, b, pg, G):
    # 1. the rules: outside the gold never advances; inside always does; on the last leap any tap leaps
    r = await pg.evaluate("""(()=>{const L=__G,o={};stopMiniLoop();
      const bead=(s,v)=>{s.q=v},settle=s=>{for(let i=0;i<80&&(s.w.a||s.out);i++)L.step(s)};  /* game-specific helpers live in the module */
      o.out=[];o.ing=[];for(const st of [0,1,2]){const gz=[.30,.24,.20][st];
        for(const v of [0,.1,.5-gz/2-.03,.5+gz/2+.03,.95]){const s=L.mk(st);s.lastTap=-9;bead(s,v);L.tap(s);settle(s);o.out.push(s.ci===0&&s.shorts===1)}
        for(const v of [.5,.5-gz/2+.01,.5+gz/2-.01]){const s=L.mk(st);s.lastTap=-9;bead(s,v);L.tap(s);settle(s);o.ing.push(s.ci===1&&s.shorts===0)}}
      {const s=L.mk(2);for(let i=0;i<5;i++){bead(s,.5);s.lastTap=-9;L.tap(s);settle(s)}o.lastMode=s.lastMode&&s.ci===5;const sh=s.shorts;
        L.run(s,1.2);bead(s,0);s.lastTap=s.t-.1;L.tap(s);const r=L.run(s,10);o.last={ci:s.ci,won:r==='win',shorts:s.shorts-sh,gold:+s.goldK.toFixed(2)}}
      startMiniLoop();return o})()""")
    lt = r["last"]
    kit.add(G, "rules_leap", all(r["out"]) and all(r["ing"]) and r["lastMode"] and lt["ci"] == 6 and lt["won"] and lt["shorts"] == 0 and lt["gold"] == 0,
            f"a tap outside the gold never advanced ({sum(r['out'])}/{len(r['out'])} hops back) and in the gold always did ({sum(r['ing'])}/{len(r['ing'])}) in all three stages; "
            f"on the last leap the gold faded ({lt['gold']}) and a tap at the end of the arc landed on the headland ({lt['ci']}) and won ({lt['won']})")
    # 2. the brief's extra check: waver (each change of lean after the first adds .3 dizziness), by keys and by a slide (raw input frames from __G.inp())
    wv = await pg.evaluate("""(()=>{const L=__G;stopMiniLoop();const s=L.mk(1);L.key(s,'lTap');const a={w:s.waver,d:+s.d.toFixed(2)};L.key(s,'rTap');const b={w:s.waver,d:+s.d.toFixed(2)};
      L.key(s,'lTap');const c={w:s.waver,d:+s.d.toFixed(2)};L.key(s,'lTap');
      const sl=L.mk(1),i1=L.inp();i1.down={x:180,y:300};i1.drag={x:193,y:300,dx:13,dy:0};L.step(sl,i1);const i2=L.inp();i2.down={x:170,y:300};i2.drag={x:170,y:300,dx:-26,dy:0};L.step(sl,i2);
      startMiniLoop();return {first:a,second:b,third:c,same:s.waver,slide:{lean:sl.lean,waver:sl.waver}}})()""")
    kit.add(G, "leap_waver", wv["first"] == {"w": 0, "d": 0} and wv["second"]["w"] == 1 and abs(wv["second"]["d"] - 0.3) < .01 and wv["third"]["w"] == 2 and abs(wv["third"]["d"] - 0.6) < .01
            and wv["same"] == 2 and wv["slide"] == {"lean": -1, "waver": 1},
            f"first lean free {wv['first']}; change 2 {wv['second']}; change 3 {wv['third']}; the same side again {wv['same']} (no change); a 13-unit slide then a slide back: {wv['slide']}")
    # 3. the lantern table: g.rate on states with set counters
    rt = await pg.evaluate("(()=>{const g=__G.g,f=o=>g.rate(Object.assign({shorts:0,nudges:0,downs:0,waver:0},o));return [f({}),f({shorts:1,waver:1}),f({shorts:2}),f({nudges:1}),f({shorts:4,downs:1}),f({shorts:5}),f({downs:2})]})()")
    kit.add(G, "leap_lanterns", rt == [3, 3, 2, 2, 2, 1, 1], f"rate for clean / 1 short + 1 waver / 2 shorts / 1 nudge / 4 shorts + 1 down / 5 shorts / 2 downs = {rt} (want 3,3,2,2,2,1,1)")
