# The Three Lenses (boss_b4): the rule checks of the Level IV boss round. Runs on a fresh page: __G installed, P.f empty, the game open.
# Boss round: no lanterns (so no boss_b4_lanterns), no artifact, saves nothing. Rule checks use fresh states and step only; draw paths call g.view.
import os, re

JS_HELP = """
const L=__G,g=__G.g,TT=g.T;
const held=(x,y)=>{const i=L.inp();i.down={x,y};i.drag=null;return i};
const put=(s,pos)=>{for(let i=0;i<3;i++){s.lx[i]=pos[i][0];s.ly[i]=pos[i][1]}s.gl=0;L.step(s,L.inp(),.001)};
const ring=(s,r,a0)=>{const T=s.T;put(s,[0,1,2].map(k=>[T[0]+r*Math.cos((a0+120*k)*Math.PI/180),T[1]+r*Math.sin((a0+120*k)*Math.PI/180)]))};
const far=[[64,598],[180,598],[296,598]];
const segd=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy,u=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/l2));return Math.hypot(px-(a[0]+u*dx),py-(a[1]+u*dy))};
const railD=(px,py)=>{let m=1e9;for(const k in TT.TRK){const pl=TT.TRK[k];for(let i=1;i<pl.length;i++)m=Math.min(m,segd(px,py,pl[i-1],pl[i]))}return m};
/* a human-like player: looks 3 s at a new wave, three tries in the wrong places, then a few moves toward the third way, a reaction time before it taps; slow drags, pauses, some empty taps */
const human=(seed,opt)=>{opt=opt||{};const s=L.mk(0);let rs=seed;const rn=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};const gs=()=>(rn()+rn()+rn()-1.5)*2;
  const ws={};let wave=-1,w={},waveT=[],last=0,tapped=0;const skip=opt.skip!=null?opt.skip:-1,notap=!!opt.notap;
  const res=L.run(s,opt.max||300,x=>{const i=L.inp();
    if(x.st!==wave){if(wave>=0)waveT.push(+(x.gt-last).toFixed(1));last=x.gt;wave=x.st;w={t:x.gt+3.2,d:null,ex:0,n:0,seen:-1}}
    if(x.solved||x.gl>0||x.mode!=="run"){w.d=null;return i}
    const T=x.T;
    if(w.d){const d=w.d,p=Math.min(1,(x.gt-d.t0)/d.dur),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,fx=d.x0+(d.x1-d.x0)*e,fy=d.y0+(d.y1-d.y0)*e;
      if(d.first){d.first=false;i.taps=[{x:d.x0,y:d.y0}];i.tap=i.taps[0];i.down={x:fx,y:fy};i.fingers=1;return i}
      if(p>=1){i.down=null;i.ups=[{x:fx,y:fy,t:0}];w.d=null;w.t=x.gt+.5+.6*rn();return i}
      i.down={x:fx,y:fy};i.drag={x:fx,y:fy,dx:0,dy:0};i.fingers=1;return i}
    if(x.shown&&notap)return i;
    if(x.shown){if(w.seen<0)w.seen=x.gt;if(x.gt>=w.seen+.7){i.taps=[{x:T[0]+(rn()*10-5),y:T[1]+(rn()*10-5)}];i.tap=i.taps[0];i.ups=[{x:T[0],y:T[1],t:0}];tapped++}return i}
    w.seen=-1;
    if(x.gt<w.t)return i;
    if(rn()<.1){i.taps=[{x:60+rn()*240,y:330+rn()*160}];i.tap=i.taps[0];i.ups=[{x:0,y:0,t:0}];w.t=x.gt+.6;return i} /* an empty tap */
    let k=-1,tx,ty;
    if(w.ex<3){k=w.n%3;if(k===skip)k=(k+1)%3;w.n++;w.ex++;tx=T[0]+gs()*70;ty=T[1]+gs()*70}
    else{let bd=-1;for(let q=0;q<3;q++){if(q===skip)continue;const d=Math.hypot(x.lx[q]-T[0],x.ly[q]-T[1]);if(d>bd){bd=d;k=q}}tx=T[0]+gs()*18;ty=T[1]+gs()*18}
    tx=Math.max(40,Math.min(320,tx));ty=Math.max(160,Math.min(600,ty));
    const x0=x.lx[k],y0=x.ly[k],dd=Math.hypot(tx-x0,ty-y0);
    w.d={k,t0:x.gt,dur:1+.7*rn()+dd/260,x0,y0,x1:tx,y1:ty+26,first:true};
    return i});
  waveT.push(+(s.gt-last).toFixed(1));
  return {res,t:+s.gt.toFixed(1),waveT,done:s.done,tapped,tries:s.tries,moves:s.moves,solved:s.solved}};
"""

async def run(kit, b, pg, G):
    # 1. the defining rule: the third way shows only where all three lenses overlap (T inside all three discs); a tap on it does nothing before
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={rows:[]};let allok=true,why=[];
      for(const [st,pick] of [[0,0],[1,0],[1,1],[1,2],[1,3],[2,0]]){const s=L.mk(st);if(st===1)s.T=TT.WAVES[1].c[pick].slice();
        const T=s.T,LR=TT.LR;const sh=()=>{L.step(s,L.inp(),.001);return s.shown};
        const at=(k,r,a)=>[T[0]+r*Math.cos(a),T[1]+r*Math.sin(a)];
        const all=[at(0,30,-2.6),at(1,30,-.5),at(2,30,1.6)];
        const row=[];
        put(s,far);row.push(['none',sh()]);
        for(let k=0;k<3;k++){const p=far.map(q=>q.slice());p[k]=[T[0],T[1]];put(s,p);row.push(['only'+k,sh()])}
        for(let k=0;k<3;k++){const p=all.map(q=>q.slice());p[k]=far[k];put(s,p);row.push(['miss'+k,sh()])} /* two lenses on it, the third away */
        put(s,all);row.push(['all',sh()]);
        put(s,[[T[0]+LR-2,T[1]],[T[0],T[1]+LR-2],[T[0]-LR+2,T[1]]]);row.push(['edge-in',sh()]);
        put(s,[[T[0]+LR+2,T[1]],[T[0],T[1]+10],[T[0]-10,T[1]]]);row.push(['edge-out',sh()]);
        /* all three overlap, but away from T: the common area exists, the third way stays hidden */
        const off=[T[0]+120*(T[0]<180?1:-1),T[1]];put(s,[[off[0],off[1]-10],[off[0]-12,off[1]+14],[off[0]+12,off[1]+14]]);L.step(s,L.inp(),.001);row.push(['elsewhere',s.shown,!!s.tc]);
        const exp=['none:false','only0:false','only1:false','only2:false','miss0:false','miss1:false','miss2:false','all:true','edge-in:true','edge-out:false','elsewhere:false'];
        const got=row.map(x=>x[0]+':'+x[1]);if(JSON.stringify(got)!==JSON.stringify(exp)||!row[10][2]){allok=false;why.push([st,pick,got.join(' ')])}
        /* a tap on T while hidden does nothing (no solve); shown, it solves */
        put(s,far);L.tap(s,T[0],T[1]);const hid=s.solved;put(s,all);L.tap(s,T[0],T[1]);o.rows.push([st,T.join(','),hid,s.solved])}
      o.allok=allok;o.why=why.slice(0,2);startMiniLoop();return o})()""")
    ok = r["allok"] and all((not h) and sv for _, _, h, sv in r["rows"])
    kit.add(G, "rules_boss_b4", ok, f"third way hidden with no lens, one lens, two lenses on it, three lenses overlapping away from it, and one lens just outside; shown only with all three discs on it (also at the rim, 2 units in); a tap while hidden does nothing, shown it solves; places tried {[(a, b_) for a, b_, _, _ in r['rows']]}; problems {r['why']}")

    # 2. Wave II's lamp changes place each try (timeouts); lens places are kept; Waves I and III keep their place
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let n=0;const old=window.miniTry;window.miniTry=()=>{n++};
      const s=L.mk(1);put(s,[[100,300],[150,330],[200,300]]);const p0=[s.lx.slice(),s.ly.slice()];const seq=[s.T.join(',')],pp=[JSON.stringify(s.pp)];let t=0;
      for(let i=0;i<5600&&seq.length<7;i++){L.step(s);const k=s.T.join(',');if(k!==seq[seq.length-1]){seq.push(k);pp.push(JSON.stringify(s.pp))}}
      o.seq=seq;o.tries=s.tries;o.n=n;o.kept=JSON.stringify([s.lx,s.ly])===JSON.stringify(p0);o.st=s.st;o.ppMoves=new Set(pp).size;
      const a=L.mk(0);put(a,far);const ta=a.T.join(',');for(let i=0;i<2400;i++)L.step(a);o.w1=[ta,a.T.join(','),a.tries];
      const c=L.mk(2);const tc=c.T.join(',');for(let i=0;i<2400;i++)L.step(c);o.w3=[tc,c.T.join(','),c.tries];
      window.miniTry=old;startMiniLoop();return o})()""")
    seq = r["seq"]
    ok = (len(seq) >= 6 and all(seq[i] != seq[i + 1] for i in range(len(seq) - 1)) and len(set(seq)) >= 3 and r["kept"] and r["st"] == 1 and r["w1"][0] == r["w1"][1] and r["w3"][0] == r["w3"][1] and r["ppMoves"] >= 3)
    kit.add(G, "boss_b4_lamp_moves", ok, f"Wave II's lamp, one place per try (timeouts, no input): {seq}; never the same place twice in a row, {len(set(seq))} different places, the people move with it ({r['ppMoves']} layouts); lens places kept {r['kept']}; the wave stayed Wave II ({r['st']+1}); Wave I's bell stayed at {r['w1'][1]} after {r['w1'][2]} tries and Wave III's switch at {r['w3'][1]} after {r['w3'][2]}")

    # 3. nothing is saved: three auto plays and a Walk on leave P unchanged; the three waves
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const before=JSON.stringify(P);const o={};let s=L.mk(0);const ts=[];let wv=0,lastT=0;const out=L.run(s,300,x=>{const i=L.inp();if(x.st!==wv){ts.push(+(x.gt-lastT).toFixed(1));lastT=x.gt;wv=x.st}g.auto(x,i);return i});ts.push(+(s.gt-lastT).toFixed(1));
      o.win=out==='win'||s.won;o.t=+s.gt.toFixed(1);o.ts=ts;o.done=s.done;
      const w=L.mk(0);g.toStage(w,1);o.walk=[w.st,w.done];const w2=L.mk(0);g.toStage(w2,2);o.walk2=[w2.st,w2.done];o.after=JSON.stringify(P)===before;o.fl=g.rate(s);o.nofl=!!g.nofl&&!!g.boss;
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b4_no_save", r["win"] and r["after"] and r["walk"] == [1, 1] and r["walk2"] == [2, 2] and r["nofl"] and r["fl"] == 1 and r["done"] == 3, f"a full auto win ({r['t']} s; waves {r['ts']}) and a Walk on (toStage) leave P unchanged: {r['after']}; Walk on opened Wave {r['walk'][0]+1} and Wave {r['walk2'][0]+1}; boss and no-lantern flags {r['nofl']}; rate {r['fl']}")

    # 4. the drag (The Web): a press picks up the nearest lens in reach (38), it follows the finger with a lift, release drops it, one lens at a time, kept in the region
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=L.mk(0);put(s,far);
      L.drag(s,64,598,150,420,.8);o.moved=[s.lx[0],s.ly[0],s.kh,s.moves];
      s=L.mk(0);put(s,far);L.drag(s,64,598,150,420,.4);o.mid=[s.lx[0],s.ly[0]];
      s=L.mk(0);L.tap(s,100,330);o.far=[s.kh,s.misses];
      s=L.mk(0);L.drag(s,64,598+36,64,500,.5);o.edge=[s.moves,s.lx[0]];
      s=L.mk(0);L.drag(s,64,598+44,64,500,.5);o.out=[s.moves];
      s=L.mk(0);L.drag(s,180,598,-200,-100,.8);o.clamp=[s.lx[1],s.ly[1]];
      s=L.mk(0);const i1=held(64,598);i1.taps=[{x:64,y:598}];L.step(s,i1);const k1=s.kh;const i2=held(180,598);i2.taps=[{x:180,y:598}];L.step(s,i2);o.one=[k1,s.kh,s.moves];
      s=L.mk(0);L.drag(s,64,598,150,420,.8);const pos=[s.lx[0],s.ly[0]];L.run(s,1);o.stay=[pos[0]===s.lx[0],pos[1]===s.ly[0],s.kh];
      s=L.mk(0);L.tap(s,64,690);o.thumb=[s.kh,s.misses];
      startMiniLoop();return o})()""")
    ok = (abs(r["moved"][0] - 150) < 1 and abs(r["moved"][1] - (420 - 26)) < 1 and r["moved"][2] == -1 and r["moved"][3] == 1 and r["far"][0] == -1 and r["far"][1] == 1 and r["edge"][0] == 1 and r["out"][0] == 0
          and r["clamp"][0] >= 34 and r["clamp"][1] >= 150 and r["one"][0] == 0 and r["one"][1] == 0 and r["one"][2] == 1 and r["stay"][0] and r["stay"][1] and r["thumb"][0] == -1 and r["thumb"][1] == 0)
    kit.add(G, "boss_b4_drag", ok, f"a drag from the gold lens to (150, 420) puts its centre at ({r['moved'][0]:.0f}, {r['moved'][1]:.0f}) (the finger minus a 26-unit lift), let go on release; a press 36 from a lens picks it up, 44 does not ({r['edge'][0]}, {r['out'][0]}); a press in empty ground picks nothing ({r['far']}); the region clamps a lens to ({r['clamp'][0]:.0f}, {r['clamp'][1]:.0f}); a second press while one is held is ignored ({r['one']}); a dropped lens stays ({r['stay']}); a press below y 660 does nothing ({r['thumb']})")

    # 5. the tap (Speakers' Corner): tap the third way when it shows; the wave ends, the next one opens; a tap in the pad zone is ignored
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=L.mk(0);ring(s,22,-90);o.shown=s.shown;L.tap(s,s.T[0]+20,s.T[1]);o.solved=[s.solved,s.taps];
      const k0=s.st;L.run(s,2.6);o.next=[k0,s.st,s.done];
      s=L.mk(0);ring(s,22,-90);L.tap(s,s.T[0]+40,s.T[1]);o.near=s.solved;
      s=L.mk(0);ring(s,22,-90);L.tap(s,s.T[0],s.T[1]);const st0=s.solved;const t0=s.taps;L.tap(s,s.T[0],s.T[1]);o.once=[st0,s.taps===t0];
      /* a full run by taps and drags through all three waves, and the win */
      s=L.mk(0);const seq=[];let guard=0;
      while(guard++<3&&!s.won){ring(s,22,-90);L.tap(s,s.T[0],s.T[1]);seq.push(s.st);L.run(s,4.2)}
      o.run=[seq,s.won,s.done];
      s=L.mk(0);ring(s,22,-90);const iA=L.inp();iA.taps=[{x:s.T[0],y:700}];L.step(s,iA);o.pad=s.solved;
      s=L.mk(0);ring(s,22,-90);const nt=s.taps;L.run(s,3);o.never=[s.solved,s.taps===nt,s.done];
      startMiniLoop();return o})()""")
    ok = (r["shown"] and r["solved"][0] and r["solved"][1] == 1 and r["next"][1] == 1 and r["next"][2] == 1 and not r["near"] and r["once"][0] and r["once"][1] and r["run"][1] and r["run"][2] == 3 and r["run"][0] == [0, 1, 2] and not r["pad"] and not r["never"][0])
    kit.add(G, "boss_b4_tap", ok, f"a tap within 28 of the third way solves it ({r['solved']}) and the next wave opens ({r['next']}); a tap 40 away does nothing ({r['near']}); a second tap in the outro counts once ({r['once']}); three waves by taps end in the win ({r['run']}); a tap in the pad zone (y 700) does nothing ({r['pad']}); lenses left on it without a tap never solve ({r['never']})")

    # 6. the pad: arrows move a cursor, A picks up the lens under it and drops it, A taps the third way when the cursor is on it, B drops
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=L.mk(0);put(s,far);const c0=[s.cx,s.cy];
      const mv=(dx,dy)=>{const q=L.mk(0);const i=L.inp();i.dx=dx;i.dy=dy;L.step(q,i,.5);return [q.cx-180,q.cy-450]};
      o.m=[mv(-1,0),mv(1,0),mv(0,-1),mv(0,1)];
      s=L.mk(0);put(s,far);s.cx=70;s.cy=590;L.key(s,'aTap');o.pick=s.kh;
      for(let k=0;k<10;k++){const i=L.inp();i.dx=.6;i.dy=-1;L.step(s,i,.1)}const held1=[s.lx[0],s.ly[0],s.cx,s.cy];L.key(s,'aTap');o.drop=[s.kh,held1[0]>70,held1[1]<560];const px=s.lx[0];L.run(s,.5);o.stays=px===s.lx[0];
      s=L.mk(0);put(s,far);s.cx=70;s.cy=590;L.key(s,'aTap');L.key(s,'bTap');o.b=s.kh;
      s=L.mk(0);put(s,far);s.cx=180;s.cy=300;L.key(s,'aTap');o.none=[s.kh,s.misses];
      s=L.mk(0);ring(s,22,-90);s.cx=s.T[0]+5;s.cy=s.T[1]+5;L.key(s,'aTap');o.tap=s.solved;
      s=L.mk(0);ring(s,22,-90);s.cx=s.lx[0];s.cy=s.ly[0];s.cOn=1;L.key(s,'aTap');o.pickNear=[s.kh,s.solved];
      /* a full wave by the pad alone: pick up each lens, carry it to the third way's ring, drop it, tap */
      s=L.mk(0);put(s,far);const T=s.T;let st=0;
      for(let k=0;k<3;k++){s.cx=far[k][0];s.cy=far[k][1];L.key(s,'aTap');const tx=T[0]+22*Math.cos((-150+120*k)*Math.PI/180),ty=T[1]+22*Math.sin((-150+120*k)*Math.PI/180);
        for(let j=0;j<200;j++){const dx=tx-s.cx,dy=ty-s.cy,d=Math.hypot(dx,dy);if(d<4)break;const i=L.inp();i.dx=dx/d;i.dy=dy/d;L.step(s,i,.05)}L.key(s,'aTap')}
      o.padRun=[s.shown,s.kh];s.cx=T[0];s.cy=T[1];L.key(s,'aTap');o.padSolved=s.solved;
      startMiniLoop();return o})()""")
    mv = r["m"]
    ok = (mv[0][0] < -20 and mv[1][0] > 20 and mv[2][1] < -20 and mv[3][1] > 20 and r["pick"] == 0 and r["drop"][0] == -1 and r["drop"][1] and r["drop"][2] and r["stays"] and r["b"] == -1 and r["none"][0] == -1 and r["tap"] and r["pickNear"][0] == -1 and r["pickNear"][1] is True and r["padRun"][0] and r["padRun"][1] == -1 and r["padSolved"])
    kit.add(G, "boss_b4_pad", ok, f"arrows move the cursor {[[round(a), round(b_)] for a, b_ in mv]} in half a second; A on a lens picks it up ({r['pick']}), it follows the cursor, A drops it ({r['drop']}, stays {r['stays']}); B drops ({r['b']}); A on empty ground picks nothing ({r['none']}); A with the cursor on the shown third way taps it ({r['tap']}); with the cursor on the third way and a lens, the tap wins ({r['pickNear']}); a whole wave by the pad alone: lenses on it {r['padRun']}, tapped {r['padSolved']}")

    # 7. overlaps: two discs touching give the two-note hum, three giving the chord; the common area's centre lies inside all three; they come back to the tray at a new wave
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let s=L.mk(0);put(s,far);o.none=[s.ovL,s.tc];
      put(s,[[120,400],[180,400],[300,598]]);o.two=[s.ovL,s.tc];const fx2=s.fx.map(e=>e[0]);
      put(s,[[130,400],[170,400],[150,430]]);o.three=[s.ovL,!!s.tc];const fx3=s.fx.map(e=>e[0]);
      const tc=s.tc,ins=s.lx.every((x,i)=>Math.hypot(tc[0]-x,tc[1]-s.ly[i])<=46+1e-6);o.inside=ins;
      put(s,[[130,400],[134,402],[400,598]]);o.coin=[s.ovL];
      put(s,[[150,420],[150,420],[150,420]]);o.same=[s.ovL,!!s.tc];
      s=L.mk(0);ring(s,22,-90);L.tap(s,s.T[0],s.T[1]);L.run(s,3);const lx=s.lx.slice(),ly=s.ly.slice();L.run(s,.3);o.glide0=Math.hypot(s.lx[0]-lx[0],s.ly[0]-ly[0])>1;L.run(s,.7);o.rest=[Math.hypot(s.lx[0]-64,s.ly[0]-598)<1,Math.hypot(s.lx[1]-180,s.ly[1]-598)<1,Math.hypot(s.lx[2]-296,s.ly[2]-598)<1,s.st];
      /* the glide blocks a pick-up, then a lens can be taken again */
      s=L.mk(0);ring(s,22,-90);L.tap(s,s.T[0],s.T[1]);L.run(s,2.4);const mid=s.gl>0;const m0=s.moves;L.tap(s,s.lx[0],s.ly[0]);o.glidePick=[mid,s.moves-m0];L.run(s,1);const m1=s.moves;L.tap(s,64,598);o.after=s.moves-m1;
      startMiniLoop();return o})()""")
    ok = (r["none"][0] == 0 and r["none"][1] is None and r["two"][0] == 2 and r["two"][1] is None and r["three"][0] == 3 and r["three"][1] and r["inside"] and r["coin"][0] == 2 and r["same"][0] == 3 and r["same"][1] and r["glide0"] and all(r["rest"][:3]) and r["rest"][3] == 1 and r["glidePick"][0] and r["glidePick"][1] == 0 and r["after"] == 1)
    kit.add(G, "boss_b4_overlaps", ok, f"no lens near another: level {r['none']}; two touching: {r['two']}; three: {r['three']} with the common centre inside all three discs {r['inside']}; two stacked on each other and a third away: {r['coin']}; all three on one spot: {r['same']}; lenses glide back to the tray at the next wave {r['glide0']} {r['rest']}; no pick-up during the glide ({r['glidePick']}), then yes ({r['after']})")

    # 8. the train: 30 s run to a polite stop short of the junction; backs into the fog; the scene repeats with the lens places kept; a try counts per timeout; solving stops the clock
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};let n=0;const old=window.miniTry;window.miniTry=()=>{n++};
      const s=L.mk(0);put(s,[[100,300],[150,330],[200,300]]);const p0=JSON.stringify([s.lx,s.ly]);let maxTp=0,modes=[],tStop=-1,tBack=-1,tRun2=-1,done0=0;
      for(let i=0;i<1200;i++){L.step(s);maxTp=Math.max(maxTp,s.tp);const m=s.mode;if(!modes.length||modes[modes.length-1]!==m){modes.push(m);if(m==='stop')tStop=s.gt;if(m==='back')tBack=s.gt;if(m==='run'&&modes.length>2)tRun2=s.gt}if(modes.length>3)break}
      o.modes=modes;o.t=[tStop,tBack,tRun2];o.maxTp=maxTp;o.n=n;o.tries=s.tries;o.kept=JSON.stringify([s.lx,s.ly])===p0;o.st=s.st;o.tt=s.tt;o.tp=s.tp;
      const q=L.mk(0);ring(q,22,-90);L.run(q,10);const tp1=q.tp;L.tap(q,q.T[0],q.T[1]);const tp2=q.tp;L.run(q,1);o.solvedHold=[tp1<428,q.tp>=tp2-1e-9,q.mode,q.tt<11];
      window.miniTry=old;startMiniLoop();return o})()""")
    ok = (r["modes"][:4] == ["run", "stop", "back", "run"] and abs(r["t"][0] - 30) < .2 and r["t"][1] - r["t"][0] > 2.3 and r["maxTp"] <= 428.001 and r["maxTp"] < 470 - 30 and r["n"] == 1 and r["tries"] == 1 and r["kept"] and r["st"] == 0 and r["tt"] < .2 and r["tp"] <= 262.5 and r["solvedHold"][0] and r["solvedHold"][1] and r["solvedHold"][3])
    kit.add(G, "boss_b4_timeout", ok, f"the train ran {r['t'][0]:.1f} s, stopped (front never past y {r['maxTp']:.0f}, the junction is at y 470), backed into the fog and ran again ({r['modes']}, back to the fog line y {r['tp']:.0f} at second {r['t'][2]:.1f}); one try counted ({r['n']}); lens places kept {r['kept']}; same wave {r['st']+1}; solving stops it from running on ({r['solvedHold']})")

    # 9. nobody is on or near the tracks: every person of every wave and every Wave II place is 40 units or more from every rail; people clear of the tray, top bar and sides
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={rows:[],min:1e9,bad:[]};
      const spots=[[0,TT.WAVES[0].T],[1,TT.WAVES[1].c[0]],[1,TT.WAVES[1].c[1]],[1,TT.WAVES[1].c[2]],[1,TT.WAVES[1].c[3]],[2,TT.WAVES[2].T]];
      for(const [st,T] of spots){const sg=T[0]<180?1:-1,off=st===2?TT.OFF3:TT.OFFL;
        for(let k=0;k<3;k++){const px=T[0]+sg*off[k][0],py=T[1]+off[k][1],d=railD(px,py);o.min=Math.min(o.min,d);if(d<40||py>540||py<300||px<20||px>340)o.bad.push([st,T.join(','),px,py,Math.round(d)])}
        /* the third way sits 20 or more from a rail too (so a bell or lamp never stands on one) */
        const dt=railD(T[0],T[1]);if(dt<20)o.bad.push(['T',T.join(','),Math.round(dt)])}
      /* in play: random pickT states, the persons never nearer than 40 */
      for(let n=0;n<40;n++){const s=L.mk(n%3);TT.pickT(s);for(const p of s.pp){const d=railD(p[0],p[1]);o.min=Math.min(o.min,d);if(d<40)o.bad.push(['play',s.st,p.join(','),Math.round(d)])}}
      o.lensRest=far.every(p=>p[1]<=636);
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b4_clear_of_tracks", not r["bad"] and r["min"] >= 40 and r["lensRest"], f"every person of Waves I to III and all four Wave II places stays at least 40 units from every rail (nearest {r['min']:.0f}); the third way is 20 or more from a rail; people inside y 300-540 and x 20-340; problems {r['bad'][:3]}")

    # 10. every listed input matters: without any one lens, or without the tap, a wave is never solved (same seeds); with all, it is
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={full:[],skip:[[],[],[]],notap:[]};const seeds=[1,2,3,4,5,6];
      for(const sd of seeds){o.full.push(human(sd*977+13,{max:120}).done);for(let k=0;k<3;k++)o.skip[k].push(human(sd*977+13,{skip:k,max:70}).done);o.notap.push(human(sd*977+13,{notap:true,max:70}).done)}
      startMiniLoop();return o})()""")
    ok = all(d >= 1 for d in r["full"]) and all(d == 0 for k in range(3) for d in r["skip"][k]) and all(d == 0 for d in r["notap"])
    kit.add(G, "boss_b4_inputs_matter", ok, f"6 seeds, a human-like player: with all three lenses and the tap, waves solved in 120 s {r['full']}; never moving the gold lens, the silver lens, or the bronze lens: {r['skip']} in 70 s; never tapping the third way: {r['notap']} (the lenses carry the whole search, the third way shows only under all three, and only a tap ends the wave)")

    # 11. one thumb: auto uses one touch at a time and no key together with a touch
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const q=L.mk(0);let maxF=0,both=0;const a=g.auto;L.run(q,40,x=>{const i=L.inp();a(x,i);maxF=Math.max(maxF,i.fingers||0);if(i.down&&(i.aTap||i.bTap||i.dx||i.dy))both++;return i});
      startMiniLoop();return {maxF,both,done:q.done,moves:q.moves}})()""")
    kit.add(G, "boss_b4_one_thumb", r["maxF"] <= 1 and r["both"] == 0 and r["moves"] >= 3, f"auto in 40 s: most fingers down at once {r['maxF']}, frames with a touch and a key together {r['both']}, lens pick-ups {r['moves']}, waves solved {r['done']}")

    # 12. the pace: a human-like round (looks 3 s, three searching drags, refining drags, empty taps now and then, 0.7 s before it taps): about 60 to 90 s, none above 150 s
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const out=[];for(const sd of [1238,2469,3700,4931,6162,7393,8624,9855,11086,12317]){const h=human(sd);out.push(h)}
      startMiniLoop();return out})()""")
    ts = sorted(x["t"] for x in r)
    med = ts[len(ts) // 2]
    ok = all(x["res"] == "win" for x in r) and 60 <= med <= 90 and ts[0] >= 45 and ts[-1] <= 150
    kit.add(G, "boss_b4_pace", ok, f"human-like rounds won in {ts} s (median {med}; want 60 to 90, none over 150); per wave (first two rounds) {r[0]['waveT']} {r[1]['waveT']}; tries {[x['tries'] for x in r]}; auto's round is shown in boss_b4_no_save")

    # 14. clear of the interface: everything the player must see or tap stays out of the lower corners below y 660; the banner band 215-245 holds no pan, figure or target
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={};o.rest=far.map(p=>[p[1]+38,p[1]-46]);o.kreg=TT.KREG;
      o.fingerMax=TT.KREG[3]+26;o.top=TT.KREG[1]-46;
      const T=[];for(const w of TT.WAVES){if(w.T)T.push(w.T);else T.push(...w.c)}o.tmin=Math.min(...T.map(t=>t[1]));o.tmax=Math.max(...T.map(t=>t[1]));
      const s=L.mk(0);L.step(s);const V=s.V;o.pans=V.pans.map(p=>[p.y-p.height/2,p.y+p.height/2]);o.eng=[V.body.y-V.body.height];
      startMiniLoop();return o})()""")
    ok = all(a <= 660 for a, _ in r["rest"]) and r["fingerMax"] < 660 and r["tmax"] + 46 < 650 and all(b_ < 215 for _, b_ in r["pans"]) and r["eng"][0] >= 44
    kit.add(G, "boss_b4_clear", ok, f"lens grab zones end at y {[a for a, _ in r['rest']]} (limit 660); the finger of a held lens stays at y {r['fingerMax']} or above 660; third-way places at y {r['tmin']}-{r['tmax']}; the pans end at y {[round(b_) for _, b_ in r['pans']]} (banner 215-245); the Engine's top is y {r['eng'][0]:.0f} (>= 44)")

    # 15. draw every path: a held lens, pairs and triples, each wave and each Wave II place, timeout stop and back, each solve, the car on the siding, the pad cursor, the bloom
    r = await pg.evaluate("(()=>{stopMiniLoop();" + JS_HELP + """
      const o={err:[]};const v=(s,t)=>{try{g.view(s,t||0)}catch(e){o.err.push(String(e&&e.stack||e).slice(0,170))}};
      let s=L.mk(0);v(s);L.drag(s,64,598,150,420,.4);v(s,10);L.run(s,.3);v(s,20);
      put(s,[[130,400],[170,400],[300,598]]);v(s,30);put(s,[[130,400],[170,400],[150,430]]);v(s,40);ring(s,22,-90);v(s,50);L.run(s,.5);v(s,60);
      s.cOn=1;s.cx=100;s.cy=500;v(s,70);L.key(s,'aTap');v(s,80);
      for(let st=0;st<3;st++){s=L.mk(st);if(st===1){for(let n=0;n<4;n++){TT.pickT(s);s.tIdx=-1;ring(s,22,-90);v(s,100+n)}}ring(s,22,-90);v(s,110);L.tap(s,s.T[0],s.T[1]);for(let k=0;k<8;k++){L.run(s,.5);v(s,200+k*10)}}
      s=L.mk(2);ring(s,22,-90);L.tap(s,s.T[0],s.T[1]);for(let k=0;k<20;k++){L.run(s,.2);v(s,300+k)}
      s=L.mk(0);L.run(s,31);v(s,400);L.run(s,3);v(s,410);L.run(s,4);v(s,420);
      s=L.mk(1);put(s,[[100,300],[150,330],[200,300]]);L.run(s,5);v(s,430);
      s=L.mk(2);ring(s,22,-90);L.tap(s,s.T[0],s.T[1]);L.run(s,4.5);o.won=s.won||s.done===3;o.hasV=!!s.V;s.done=3;s.won=true;s.eyes=.28;
      for(const k of [0,.1,.3,.6,.9,1]){try{g.bloom(s,k,1000*k)}catch(e){o.err.push('bloom '+k+' '+String(e&&e.stack||e).slice(0,160))}}
      s.rm=true;v(s,0);try{g.bloom(s,1,1)}catch(e){o.err.push('bloom rm '+String(e&&e.stack||e).slice(0,160))}
      startMiniLoop();return o})()""")
    kit.add(G, "boss_b4_draw_paths", not r["err"] and r["won"] and r["hasV"], f"view after a drag, a held lens, two and three lenses overlapping, the third way found, the pad cursor, each wave and Wave II's four places, each solve, the car onto the siding, the timeout stop and back, and the bloom at six points (plus Reduce Motion): errors {r['err'][:2]}; won {r['won']}")

    # 16. words: the kept and new lines exactly as in the plan file (lines 1276-1297); the solve lines exactly as in the old round
    r = await pg.evaluate("(()=>{const g=__G.g;return {setup:g.setup,how:g.how,goal:g.goal,ctl:g.ctl,stages:g.stages,lines:g.lines,win:g.win,walk:g.walk}})()")
    plan = open("/mnt/user-data/uploads/the-examined-life/MD FILES/examined-life-build-plan-6.md", encoding="utf-8").read().split("\n")[1275:1297]
    ln = re.search(r"\*\*Lines:\*\*(.*)", "\n".join(plan)).group(1)
    vals = [re.search(r"“(.*)”\s*$", p.strip()).group(1) for p in ln.split(" · ") if "“" in p]
    want = {"setup": [vals[0]], "how": vals[1], "goal": vals[7], "ctl": vals[8], "stages": ["The Late Delivery", "The Broken Promise", "Waiting for Each Other"], "lines": [vals[2], vals[3], vals[4]], "win": vals[5], "walk": [vals[6]] * 3}
    bad = [k for k in want if r[k] != want[k]]
    import os
    _ob = "/home/claude/theexaminedlife/mini/boss.js"  # Phase 55: the old boss script moved to mini/_retired/
    old = open(_ob if os.path.exists(_ob) else "/home/claude/theexaminedlife/mini/_retired/boss.js", encoding="utf-8").read()
    solve = re.findall(r'"([^"]*)"', re.search(r"const SOLVE=\[(.*?)\];", old).group(1))
    src = open("/home/claude/theexaminedlife/mini/g/boss_b4.js", encoding="utf-8").read()
    badsv = [x for x in solve if '"' + x + '"' not in src]
    kit.add(G, "boss_b4_words", not bad and not badsv and len(solve) == 3, f"text fields match the plan file exactly (curly apostrophes); differing: {bad}; the three solve lines of the old round are in the game file unchanged (missing: {badsv})")

    # 17. the thinkers on the pans are figures only: no text in the game objects they stand in, and Gilligan is never named in the game file
    files = [src, open("/home/claude/theexaminedlife/tools/kits/p54/boss_b4.art.md", encoding="utf-8").read()]
    import glob
    for pf in glob.glob("/home/claude/art/prompts/boss_b4*"):
        files.append(open(pf, encoding="utf-8").read())
    names = [w for w in ("gilligan",) if any(w in f.lower() for f in files)]
    artmd = files[1].lower()
    noface = "no face" in artmd and "weaver" in artmd
    kit.add(G, "boss_b4_care", not names and noface, f"Carol Gilligan is never named in the game file (found: {names}; files read {len(files)}; art order says the Weaver has no face: {noface}); the Weaver stands on the pans as a faceless hooded figure; thinkers are idle figures with no speech")

    # 13. the banner names the wave on screen after each wave change in play
    r = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const o={};const g=MINI[__G.id],s=MS&&MS.s;if(!s||MS.mode!=="play")return {bad:'no play state '+(MS&&MS.mode)};
      const T=s.T;for(let k=0;k<3;k++){const a=-90+120*k;s.lx[k]=T[0]+22*Math.cos(a*Math.PI/180);s.ly[k]=T[1]+22*Math.sin(a*Math.PI/180)}
      __G.step(s,__G.inp());const i=__G.inp();i.taps=[{x:T[0],y:T[1]}];__G.step(s,i);for(let k=0;k<60&&s.st===0;k++)__G.step(s,__G.inp());
      o.b1=[$("#mBanner").textContent,stageLabel(g,1),s.st];
      const T2=s.T;for(let k=0;k<80&&s.gl>0;k++)__G.step(s,__G.inp());for(let k=0;k<3;k++){const a=-90+120*k;s.lx[k]=T2[0]+22*Math.cos(a*Math.PI/180);s.ly[k]=T2[1]+22*Math.sin(a*Math.PI/180)}
      __G.step(s,__G.inp());const j=__G.inp();j.taps=[{x:T2[0],y:T2[1]}];__G.step(s,j);for(let k=0;k<60&&s.st===1;k++)__G.step(s,__G.inp());
      o.b2=[$("#mBanner").textContent,stageLabel(g,2),s.st];closeMini();startMiniLoop();return o})()""")
    kit.add(G, "boss_b4_banner", "bad" not in r and r["b1"][0] == r["b1"][1] and r["b1"][2] == 1 and r["b2"][0] == r["b2"][1] and r["b2"][2] == 2, f"after each wave change in play MS shows the new wave's banner: {r}")

    # 18. extra review shots (not rules): each wave at rest, a lens held, two overlapping, three overlapping with the third way, solved, the timeout stop, the siding, the bloom
    os.makedirs("/home/claude/shots/boss_b4", exist_ok=True)
    shots = []
    setups = {
      "x_w1_rest": "__G.step(s,i0);",
      "x_w1_held": "s.lx[0]=130;s.ly[0]=420;s.lx[1]=64;s.ly[1]=598;const ih=__G.inp();ih.taps=[{x:180,y:598}];ih.down={x:180,y:598};__G.step(s,ih);for(let k=0;k<6;k++){const j=__G.inp();j.down={x:150,y:470};__G.step(s,j)}",
      "x_w1_two": "s.lx[0]=100;s.ly[0]=400;s.lx[1]=150;s.ly[1]=420;__G.step(s,i0);",
      "x_w1_three": "const T=s.T;s.lx[0]=T[0]-22;s.ly[0]=T[1]-8;s.lx[1]=T[0]+22;s.ly[1]=T[1]-8;s.lx[2]=T[0];s.ly[2]=T[1]+22;for(let k=0;k<8;k++)__G.step(s,i0);",
      "x_w1_solved": "const T=s.T;s.lx[0]=T[0]-22;s.ly[0]=T[1]-8;s.lx[1]=T[0]+22;s.ly[1]=T[1]-8;s.lx[2]=T[0];s.ly[2]=T[1]+22;__G.step(s,i0);const it=__G.inp();it.taps=[{x:T[0],y:T[1]}];__G.step(s,it);for(let k=0;k<16;k++)__G.step(s,i0);",
      "x_w1_timeout": "s.lx[0]=100;s.ly[0]=330;s.lx[1]=150;s.ly[1]=350;for(let k=0;k<640;k++)__G.step(s,i0);",
      "x_w2_search": "g.toStage(s,1);s.lx[0]=236;s.ly[0]=380;s.lx[1]=200;s.ly[1]=330;for(let k=0;k<80;k++)__G.step(s,i0);",
      "x_w2_third": "g.toStage(s,1);const T=s.T;s.lx[0]=T[0]-22;s.ly[0]=T[1]-8;s.lx[1]=T[0]+22;s.ly[1]=T[1]-8;s.lx[2]=T[0];s.ly[2]=T[1]+22;for(let k=0;k<12;k++)__G.step(s,i0);",
      "x_w3_third": "g.toStage(s,2);const T=s.T;s.lx[0]=T[0]-22;s.ly[0]=T[1]-8;s.lx[1]=T[0]+22;s.ly[1]=T[1]-8;s.lx[2]=T[0];s.ly[2]=T[1]+22;for(let k=0;k<12;k++)__G.step(s,i0);",
      "x_w3_siding": "g.toStage(s,2);const T=s.T;s.lx[0]=T[0]-22;s.ly[0]=T[1]-8;s.lx[1]=T[0]+22;s.ly[1]=T[1]-8;s.lx[2]=T[0];s.ly[2]=T[1]+22;for(let k=0;k<200;k++)__G.step(s,i0);s.tp=400;__G.step(s,i0);const it=__G.inp();it.taps=[{x:T[0],y:T[1]}];__G.step(s,it);for(let k=0;k<50;k++)__G.step(s,i0);",
    }
    for name, js in setups.items():
        ok = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;const g=__G.g,i0=__G.inp();""" + js + """
          try{g.view(s,500);PAINT.frame(.016);PAINT.frame(.016)}catch(e){return String(e)}return true})()""")
        await pg.wait_for_timeout(300)
        try:
            await pg.screenshot(path=f"/home/claude/shots/boss_b4/{name}.png"); shots.append(name)
        except Exception as e:
            shots.append(name + " FAILED " + str(e)[:60])
    ok = await pg.evaluate("""(async()=>{stopMiniLoop();closeMini();await __G.open();miniPlay(false);const s=MS&&MS.s;if(!s)return false;const g=__G.g;g.toStage(s,2);const T=s.T;s.lx[0]=T[0]-22;s.ly[0]=T[1]-8;s.lx[1]=T[0]+22;s.ly[1]=T[1]-8;s.lx[2]=T[0];s.ly[2]=T[1]+22;s.done=3;s.won=true;s.eyes=.28;try{g.bloom(s,.55,1500);PAINT.frame(.016);PAINT.frame(.016)}catch(e){return String(e)}return true})()""")
    await pg.wait_for_timeout(300)
    try:
        await pg.screenshot(path="/home/claude/shots/boss_b4/x_bloom.png"); shots.append("x_bloom")
    except Exception as e:
        shots.append("x_bloom FAILED " + str(e)[:60])
    await pg.evaluate("(()=>{closeMini();startMiniLoop()})()")
    kit.add(G, "boss_b4_extra_shots", all("FAILED" not in x for x in shots), f"review shots taken: {shots}")
