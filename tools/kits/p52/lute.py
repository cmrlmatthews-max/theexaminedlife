# Tune the Lute (lute), Level III, kit group p52. Each check is plain JavaScript that runs on the open page through __G (tools/PAINT-KIT.md);
# the bodies below were also run without a browser against the game's step function (scratch/lute/runchecks.js).
CHECKS_JS = r"""
const E=(s,i)=>s.p[i]-s.n[i];
const CH={};
// each entry: [name, function(L,P) -> {ok, note}] ; L is the __G helper object. Runs in node (sim) and in the kit page.
CH.rules_lute=L=>{const o={};
  // a string sets only within +-4 held 2 s
  {const s=L.mk(0);s.p[1]=s.n[1]+3.9;L.run(s,1.85);const a=s.set[1];L.run(s,.3);o.setNear=[a,s.set[1]]}
  {const s=L.mk(0);s.p[1]=s.n[1]-4.6;L.run(s,6);o.far=s.set[1]}
  {const s=L.mk(0);s.p[1]=s.n[1]+2;L.run(s,1.5);s.p[1]=s.n[1]+6;L.run(s,.2);const t=s.setT[1];s.p[1]=s.n[1]+1;L.run(s,1.5);o.reset=[t,s.set[1]]}
  // a set string pushed out unsets
  {const s=L.mk(2);s.seaT=999;L.run(s,2.3);const s0=s.set.slice();s.sel=0;s.p[0]=s.n[0]+9;L.step(s,L.inp());o.unset=[s0,s.set.slice()]}
  // a fast flick overshoots; a slow drag of the same length does not; plucking never moves the peg
  const run=(sec)=>{const s=L.mk(0);s.p[1]=s.n[1]-8;L.drag(s,180,420,180,280,sec);L.run(s,3);return +E(s,1).toFixed(1)};
  o.flick=run(.1);o.slow=run(1.5);o.mid=run(.5);
  {const s=L.mk(1);const p0=s.p.slice();for(let i=0;i<30;i++){L.tap(s,270,[499,526,553][i%3])}for(let i=0;i<10;i++)L.key(s,'aTap');o.pluckMove=s.p.some((v,i)=>Math.abs(v-p0[i])>1e-9)}
  {const s=L.mk(0);s.p[1]=s.n[1]+30;const e0=E(s,1);L.drag(s,180,300,180,420,.8);L.run(s,2);const dn=E(s,1);L.drag(s,180,420,180,300,.8);L.run(s,2);const up=E(s,1);o.dir=[+e0.toFixed(1),+dn.toFixed(1),+up.toFixed(1)]}
  const ok=o.setNear[0]===0&&o.setNear[1]===1&&!o.far&&o.reset[0]===0&&o.reset[1]===0&&o.unset[0].join('')==='111'&&o.unset[1][0]===0&&o.unset[1][1]===1&&o.flick>20&&Math.abs(o.slow)<8&&Math.abs(o.mid)<14&&!o.pluckMove&&o.dir[1]<o.dir[0]&&o.dir[2]>o.dir[1];
  return{ok,note:`set at 3.9 held 1.85 s ${o.setNear[0]} then after 2.15 s ${o.setNear[1]}; at -4.6 for 6 s set=${o.far}; a break resets the timer (${o.reset}); a set string pushed to +9 unsets (${o.unset[1]}); a flick of 140 units in .1 s ends ${o.flick} past the note, the same drag in 1.5 s ends ${o.slow}, in .5 s ${o.mid}; 40 plucks moved the peg: ${o.pluckMove}; drag down lowers, up raises (${o.dir})`}};
CH.lute_coupled=L=>{const s=L.mk(1);for(let i=0;i<3;i++)s.p[i]=s.n[i]+25;s.sel=0;const e0=[0,1,2].map(i=>E(s,i));
  L.run(s,1.2,()=>{const i=L.inp();i.dy=1;return i});L.run(s,2);const d=[0,1,2].map(i=>+(E(s,i)-e0[i]).toFixed(2));
  const s3=L.mk(0);const q0=s3.p.slice();s3.sel=1;L.run(s3,1,()=>{const i=L.inp();i.dy=-1;return i});L.run(s3,2);const dormant=[0,2].some(i=>s3.p[i]!==q0[i]);
  const t3=L.mk(2);const r0=t3.p.slice();t3.sel=0;t3.seaT=999;L.run(t3,1,()=>{const i=L.inp();i.dy=-1;return i});L.run(t3,2);const ind3=[1,2].every(i=>t3.p[i]===r0[i]);
  const ok=d[0]<-5&&Math.abs(d[1]-(-.3*d[0]))<.05*Math.abs(d[0])&&Math.abs(d[2]-(-.3*d[0]))<.05*Math.abs(d[0])&&!dormant&&ind3;
  return{ok,note:`Stage II: turning string 1 down by ${-d[0]} moved the other two by ${d[1]} and ${d[2]} (want +0.3 of it each); Stage I dormant strings moved: ${dormant}; Stage III strings independent: ${ind3}`}};
CH.lute_drift=L=>{const o={};const s=L.mk(2);s.seaT=999;
  L.run(s,2.2);o.allSet=s.set.join('');const l0=s.lamps;L.run(s,4.1);o.lamp1=s.lamps-l0;o.sing=s.sing;
  // one string out: lamps stop, the bird waits
  s.p[2]=s.n[2]+14;L.run(s,.1);const lT=s.lamps;L.run(s,12);o.stopped=s.lamps===lT;o.waits=!s.sing;
  s.p[2]=s.n[2]+1;L.run(s,2.2);o.back=s.set.join('');L.run(s,4.2);o.lamp2=s.lamps-lT;
  // a season turns after 8-10 s: one or two strings drift 8-20 over 3 s
  const d=L.mk(2);const n0=d.n.slice();let turned=-1,mx=[0,0,0],cnt=0;
  for(let i=0;i<260;i++){const k=d.sea;L.step(d,L.inp());if(d.sea!==k&&turned<0){turned=d.t;cnt=d.dr.length}for(let j=0;j<3;j++)mx[j]=Math.max(mx[j],Math.abs(E(d,j)))}
  o.turn=+turned.toFixed(1);o.cnt=cnt;o.mx=mx.map(v=>+v.toFixed(1));
  // five lamps: the big moment, then a win
  const w=L.mk(2);w.seaT=999;let r=null,lamps=[];L.run(w,200,x=>{if(w.lamps!==lamps[lamps.length-1])lamps.push(w.lamps);return null});o.five=[w.lamps,w.out&&w.out.k];const rr=L.run(w,8);o.won=rr==='win'||w.won;
  const ok=o.allSet==='111'&&o.lamp1===1&&o.sing&&o.stopped&&o.waits&&o.back==='111'&&o.lamp2===1&&o.turn>=8&&o.turn<=10.1&&(o.cnt===1||o.cnt===2)&&Math.max(...o.mx)>=8&&Math.max(...o.mx)<=20.5&&o.five[0]===5&&o.five[1]==='wheel'&&o.won;
  return{ok,note:`all set after 2 s (${o.allSet}); one lamp per 4 s while all set (${o.lamp1}); the bird sings (${o.sing}); with a string out for 12 s the lamps stopped (${o.stopped}) and the bird waited (${o.waits}); after the fix a lamp came again (${o.lamp2}); the first season turned at ${o.turn} s and moved ${o.cnt} string(s), largest error ${o.mx}; five lamps ${o.five}, then a win ${o.won}`}};
CH.lute_far=L=>{const s=L.mk(0);s.p[1]=s.n[1]+30;s.sel=1;L.run(s,2);const a=s.farT;s.p[1]=s.n[1]+10;L.run(s,2);const b=s.farT;
  const t=L.mk(1);for(let i=0;i<3;i++)t.p[i]=t.n[i]+30;t.sel=0;L.run(t,2);const c=t.farT;t.sel=1;L.run(t,2);const d=t.farT;
  const u=L.mk(0);u.p[1]=u.n[1]+1;L.run(u,2.2);const e=u.farT;
  return{ok:Math.abs(a-2)<.15&&b===a&&Math.abs(c-2)<.15&&Math.abs(d-4)<.15&&e===0,note:`farT: 2 s at +30 = ${a.toFixed(2)}; 2 s at +10 added ${(b-a).toFixed(2)}; Stage II counts only the selected string (${c.toFixed(2)} then ${d.toFixed(2)}); a set string adds ${e}`}};
CH.lute_lanterns=L=>{const g=L.g,f=(a,b)=>g.rate({farT:a,ov3:b});const r=[f(0,0),f(5.9,20),f(6,0),f(5,21),f(17.9,0),f(18,0),f(40,0)];
  return{ok:JSON.stringify(r)==='[3,3,2,2,2,1,1]',note:`rate for farT/overshoot 0/0, 5.9/20, 6/0, 5/21, 17.9/0, 18/0, 40/0 = ${r} (want 3,3,2,2,2,1,1)`}};
CH.lute_inputs=L=>{const o={};
  {const s=L.mk(1);s.sel=0;L.tap(s,40,566);o.peg=s.sel===1;L.tap(s,28,452);const a=s.sel===2;L.tap(s,70,472);o.peg=o.peg&&a&&s.sel===0}
  {const s=L.mk(1);s.sel=0;L.key(s,'rTap');const a=s.sel;L.key(s,'rTap');const b=s.sel;L.key(s,'rTap');const c=s.sel;L.key(s,'lTap');o.pick=[a,b,c,s.sel]}
  {const s=L.mk(1);s.sel=2;L.key(s,'aTap');o.a=s.pl[2].t<.1&&s.plucks===1}
  {const s=L.mk(1);s.sel=0;L.tap(s,270,526);o.tapStr=s.pl[1].t<.1&&s.sel===1}
  {const s=L.mk(1);const e=E(s,0);s.sel=0;L.drag(s,60,150,60,260,.6);L.run(s,1.5);o.dragAny=Math.abs(E(s,0)-e)>3}
  {const s=L.mk(1);const e=E(s,0);s.sel=0;L.run(s,1,()=>{const i=L.inp();i.dy=-1;return i});o.key=E(s,0)>e+3}
  {const s=L.mk(1);s.sel=0;L.tap(s,200,700);o.thumb=s.plucks===0}
  // drag that starts on a string does not pluck it
  {const s=L.mk(1);s.sel=0;L.drag(s,270,526,270,420,.5);o.noPluckOnDrag=s.plucks===0}
  const ok=o.peg&&o.pick.join()==='1,2,2,1'&&o.a&&o.tapStr&&o.dragAny&&o.key&&o.thumb&&o.noPluckOnDrag;
  return{ok,note:`tap a peg picks it (${o.peg}); right/left keys pick (${o.pick}); A plucks (${o.a}); a tap on a string plucks and picks it (${o.tapStr}); a drag anywhere turns (${o.dragAny}); held up/down turns (${o.key}); a tap in the thumb zone does nothing (${o.thumb}); a drag that begins on a string does not pluck (${o.noPluckOnDrag})`}};
// the pluck matters: the same seeds, a player who reads the rings against one who never plucks
CH.lute_pluck_matters=L=>{const rng=sd=>{let x=sd;return()=>{x=x*16807%2147483647;return x/2147483647}};const res={a:[],b:[]};
  for(let seed=1;seed<=6;seed++){for(const mode of ['a','b']){const R=rng(seed*31+(mode==='a'?1:2)),s=L.mk(0);s.seed=seed*977+11;L.g.toStage(s,0);let t0=s.t,done=false;
    for(let k=0;k<30&&!done;k++){
      if(mode==='a'){L.tap(s,270,526);L.run(s,1.4);const e=s.pl[1].e,ae=Math.abs(e);if(ae>4){const need=Math.min(ae,45),sp=need<9?150:need<20?220:320,vv=.065*sp*(1+sp*sp/202500),dur=Math.max(.12,Math.min(1.4,need/vv));L.drag(s,180,300,180,300+(e>0?1:-1)*sp*dur,dur);L.run(s,.5)}else L.run(s,2.2)}
      else{const d=R()<.5?1:-1,sp=220,dur=.4;L.drag(s,180,300,180,300+d*sp*dur,dur);L.run(s,.8)}
      if(s.st>0||s.out)done=true;if(s.t-t0>60)break}
    res[mode].push(done?+(s.t-t0).toFixed(1):99)}}
  const A=res.a.filter(x=>x<99).length,B=res.b.filter(x=>x<99).length,ma=res.a.reduce((x,y)=>x+y)/6,mb=res.b.reduce((x,y)=>x+y)/6;
  return{ok:A>=5&&B<=A-2&&mb>ma+10,note:`Stage I in 60 s over 6 seeds: reading the rings finished ${A}/6 (mean ${ma.toFixed(0)} s), never plucking finished ${B}/6 (mean ${mb.toFixed(0)} s)`}};
CH.lute_stall=L=>{const s=L.mk(0);s.p[1]=s.n[1]+30;L.run(s,26);const a=s.tryN;L.run(s,26);const b=s.tryN;
  const t=L.mk(2);t.seaT=999;t.sel=0;t.flicks=2;for(let i=0;i<1;i++){t.p[0]=t.n[0]-6;L.drag(t,180,420,180,280,.1);L.run(t,3)}
  return{ok:a===1&&b===2&&t.flicks===3&&t.tryN>=1,note:`26 s with no set = ${a} try, 52 s = ${b}; a third flick past the note by more than 20 counted a try (flicks ${t.flicks}, tries ${t.tryN}, overshoot ${t.ov3.toFixed(1)})`}};

// a careful first-time player: pluck the unset strings, listen 1.5 s, turn each by what the rings said (the size is guessed within 25%), some wrong turns and a few flicks
CH.lute_pace=L=>{const rng=sd=>{let x=sd;return()=>{x=x*16807%2147483647;return x/2147483647}};const T={0:[],1:[],2:[]};let fail=0;
  for(let st=0;st<3;st++)for(let seed=1;seed<=5;seed++){const R=rng(seed*13+st),s=L.mk(st);const q=[];let drag=null,w=0,t0=s.t,done=false;
    q.push({k:'wait',d:3+R()*2});if(st===0){q.push({k:'pluck',i:1});q.push({k:'wait',d:1.5})}
    const live=()=>[0,1,2].filter(i=>s.live[i]);
    const plan=i=>{const e=E(s,i);if(Math.abs(e)<=4)return;let dir=e>0?1:-1;if(R()<.06)dir=-dir;const es=Math.abs(e)*(.75+.5*R()),flick=R()<.04,sp=flick?1000+R()*500:(es<9?150:es<20?220:320)*(.85+.3*R());
      const need=Math.min(es,45),vv=.065*sp*(1+sp*sp/202500),dur=flick?.15:Math.max(.12,Math.min(1.4,need/vv*(.8+.4*R())));
      q.push({k:'drag',dy:dir*sp*dur,d:dur});q.push({k:'wait',d:.5+R()*.4})};
    for(let n=0;n<4800&&!done;n++){let inp=L.inp(),r;
      if(drag){drag.n++;const per=drag.dy/drag.steps;if(drag.n===1){inp.taps=[{x:180,y:300}];inp.down={x:180,y:300}}else if(drag.n<=drag.steps){inp.down={x:180,y:300};inp.drag={x:180,y:300,dx:0,dy:per}}else{inp.ups=[{x:180,y:300,t:300}];drag=null}}
      else if(w>0)w-=.05;
      else{if(!q.length){const uns=live().filter(i=>!s.set[i]),off=uns.filter(i=>Math.abs(E(s,i))>4);
          if(!off.length)q.push({k:'wait',d:.4});else{uns.forEach((i,j)=>{q.push({k:'pluck',i});if(j<uns.length-1)q.push({k:'wait',d:.35})});q.push({k:'wait',d:1.5});q.push({k:'snap',L:uns})}}
        const a=q.shift();
        if(a.k==='wait')w=a.d;else if(a.k==='pluck'){inp.taps=[{x:270,y:[499,526,553][a.i]}];inp.ups=[{x:270,y:[499,526,553][a.i],t:50}]}
        else if(a.k==='peg'){inp.taps=[{x:[70,40,28][a.i],y:[472,566,452][a.i]}];inp.ups=[{x:[70,40,28][a.i],y:[472,566,452][a.i],t:50}]}
        else if(a.k==='drag')drag={dy:a.dy,steps:Math.max(1,Math.round(a.d/.05)),n:0};
        else if(a.k==='snap'){let cs=s.sel;a.L.slice().sort((x,y)=>Math.abs(E(s,y))-Math.abs(E(s,x))).forEach(i=>{if(Math.abs(E(s,i))>4){if(i!==cs){q.push({k:'peg',i});q.push({k:'wait',d:.3});cs=i}plan(i)}})}}
      r=L.step(s,inp);if(r==='win'||s.st>st&&st<2||s.out&&st<2&&s.out.t>2.4){done=true}}
    if(done)T[st].push(+(s.t-t0).toFixed(1));else fail++}
  const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:999};const m=[0,1,2].map(i=>med(T[i]));
  return{ok:fail===0&&m[0]>=8&&m[0]<=120&&m[1]>=15&&m[1]<=150&&m[2]>=40&&m[2]<=150,note:`a careful first-time player (5 seeds per stage): median seconds Stage I ${m[0]}, II ${m[1]}, III ${m[2]} (all ${T[0].concat(T[1],T[2]).join(',')}); ${fail} plays did not finish in 240 s`}};


// seeded mash (taps, held drags, keys) played to a win or 590 s on 10 seeds: lanterns stay 1 or the game does not finish
CH.lute_mash_long=L=>{const rng=sd=>{let x=sd;return()=>{x=x*16807%2147483647;return x/2147483647}};let won=0,bad=0,maxst=0;const fin=[];
  for(let seed=1;seed<=10;seed++){const R=rng(seed*101+7),s=L.mk(0);let held=0,hx=0,hy=0,hdy=0,r=null;
    for(let n=0;n<11800;n++){const i=L.inp();
      if(held>0){held--;hy+=hdy;i.down={x:hx,y:hy};i.drag={x:hx,y:hy,dx:0,dy:hdy};if(held===0){i.down=null;i.drag=null;i.ups=[{x:hx,y:hy,t:300}]}}
      else{const k=R();if(k<.25){const x=R()*360,y=60+R()*600;i.taps=[{x,y}];i.tap=i.taps[0];i.ups=[{x,y,t:60}]}
        else if(k<.35){held=2+(R()*14|0);hx=R()*360;hy=100+R()*500;hdy=(R()-.5)*(R()<.3?60:12);i.taps=[{x:hx,y:hy}];i.down={x:hx,y:hy}}
        else if(k<.42)i[['aTap','lTap','rTap','uTap','dTap'][R()*5|0]]=true;
        else if(k<.5)i.dy=R()<.5?-1:1}
      r=L.step(s,i);if(r==='win')break}
    maxst=Math.max(maxst,s.st);if(r==='win'){won++;if(L.g.rate(s)>1)bad++}fin.push(s.st)}
  return{ok:bad===0,note:`10 seeded mashes of up to 590 s: ${won} reached the win, ${bad} of them with more than 1 lantern; furthest stage reached ${maxst+1}; stage per seed ${fin.map(x=>x+1).join(',')}`}};
CH.lute_taps=L=>{const o={};
  {const s=L.mk(1);s.sel=2;L.tap(s,100,518);o.keep=s.sel===2&&s.pl[2].t<.1&&s.pl[1].t>1}
  {const s=L.mk(1);s.sel=0;L.tap(s,270,553);o.pick=s.sel===2&&s.pl[2].t<.1}
  {const s=L.mk(1);s.sel=0;L.tap(s,60,566);o.k1=s.sel===1;L.tap(s,28,475);o.k2=s.sel===2;L.tap(s,70,472);o.k0=s.sel===0}
  {const s=L.mk(1);s.sel=0;L.tap(s,270,540);o.mid=s.sel===2||s.sel===1}
  return{ok:o.keep&&o.pick&&o.k1&&o.k2&&o.k0&&o.mid,note:`two strings within 10 of a tap: the selected one is plucked and stays (${o.keep}); a tap on the wide fan picks the nearest string (${o.pick}); a tap within 24 of a knob picks its peg (${o.k1},${o.k2},${o.k0})`}};
// every path once, drawn: dormant string, each ring class, flick, unset, the three outros, all four seasons, the bloom (1, 2 and 3 lanterns), with and without Reduce Motion
CH.lute_paths=L=>{const g=L.g,o={err:[],n:0};const V=(s,tag,t)=>{o.n++;try{g.view(s,t||0)}catch(e){o.err.push(tag+': '+String(e&&e.message||e).slice(0,100))}};
  for(const rm of [false,true]){const tg=rm?'rm ':'';
    {const s=L.mk(0);s.rm=rm;V(s,tg+'init');L.tap(s,270,499);V(s,tg+'dormant');L.tap(s,70,472);V(s,tg+'dormant peg');
      s.p[1]=s.n[1]+22;L.tap(s,270,526);for(let k=0;k<8;k++){L.run(s,.35);V(s,tg+'tight rings '+k,k*350)}
      s.p[1]=s.n[1]-22;L.tap(s,270,526);for(let k=0;k<10;k++){L.run(s,.4);V(s,tg+'loose rings '+k)}
      s.p[1]=s.n[1]+1;L.tap(s,270,526);for(let k=0;k<8;k++){L.run(s,.4);V(s,tg+'clear ring '+k)}
      s.p[1]=s.n[1]+30;L.drag(s,180,420,180,280,.1);for(let k=0;k<6;k++){L.run(s,.3);V(s,tg+'flick '+k)}
      s.p[1]=s.n[1]+2;L.run(s,1);V(s,tg+'set arc');L.run(s,1.2);V(s,tg+'set');for(let k=0;k<10;k++){L.run(s,.3);V(s,tg+'leaf '+k)}
      s.p[1]=s.n[1]+9;V(s,tg+'pushed out')}
    {const s=L.mk(1);s.rm=rm;V(s,tg+'II init');L.key(s,'rTap');L.key(s,'rTap');L.run(s,.8,()=>{const i=L.inp();i.dy=-1;return i});V(s,tg+'II turning');L.tap(s,70,472);V(s,tg+'II peg');
      for(let i=0;i<3;i++)s.p[i]=s.n[i]+1;for(let k=0;k<26;k++){L.run(s,.15);V(s,tg+'bowl '+k)}L.run(s,1.2);V(s,tg+'bowl end')}
    {const s=L.mk(2);s.rm=rm;V(s,tg+'III init');L.run(s,2.3);V(s,tg+'III set');
      for(let k=0;k<600&&!s.out;k++){L.run(s,.25);if(k%4===0)V(s,tg+'III '+k,k*250);
        // keep the strings in tune so the lamps come (a little late is fine)
        for(let i=0;i<3;i++){if(Math.abs(s.p[i]-s.n[i])>3&&k%6===0)s.p[i]=s.n[i]}}
      for(let k=0;k<30;k++){L.run(s,.2);V(s,tg+'wheel '+k)}
      L.run(s,4);o['won'+(rm?'rm':'')]=!!s.won;
      const q=L.mk(2);q.rm=rm;const seen={};for(let k=0;k<4;k++){q.seaT=.01;L.run(q,.3);seen[q.sea]=1;for(let j=0;j<8;j++){L.run(q,.4);V(q,tg+'season '+q.sea)}}
      o['seasons'+(rm?'rm':'')]=Object.keys(seen).length;
      for(const fl of [1,2,3]){const b=L.mk(2);b.rm=rm;b.won=true;b.lamps=5;b.got=[1,1,1];b._fl=fl;for(const k of [0,.1,.3,.5,.7,.9,1]){try{g.bloom(b,k,0);o.n++}catch(e){o.err.push(tg+'bloom '+fl+' '+k+': '+String(e&&e.message||e).slice(0,100))}}}}}
  return{ok:o.err.length===0&&o.seasons===4&&o.won&&o.wonrm&&o.seasonsrm===4,note:`${o.n} draws of the dormant string, the three ring classes, flick, set, push-out, the three outros, ${o.seasons} seasons and the bloom (1-3 lanterns), with and without Reduce Motion; won ${o.won}/${o.wonrm}; errors: ${o.err.slice(0,3).join(' | ')||'none'}`}};
"""

NAMES = ["rules_lute", "lute_coupled", "lute_drift", "lute_far", "lute_lanterns", "lute_inputs", "lute_pluck_matters", "lute_stall", "lute_pace", "lute_mash_long", "lute_taps", "lute_paths"]


async def run(kit, b, pg, G):
    for name in NAMES:
        try:
            r = await pg.evaluate("(()=>{stopMiniLoop();try{" + CHECKS_JS + "return CH['" + name + "'](__G)}finally{startMiniLoop()}})()")
            kit.add(G, name, bool(r["ok"]), r["note"])
        except Exception as e:  # a failing check must not skip the others
            kit.add(G, name, False, "check crashed: " + (str(e).splitlines()[0][:200] if str(e) else repr(e)))
    import os
    if getattr(kit.args, "mini_shots", None):  # the fitter's review shots (fixed loops): Stage III in autumn, the three outros, the bloom
        set3 = "for(let i=0;i<3;i++){s.p[i]=s.n[i];s.set[i]=1;s.setT[i]=2;s.thr[i]=1}"
        shots = [
            ("lute_stage3_autumn", "s.sea=1;s.sea0=0;s.seaP=1;s.seaT=99;s.lamps=3;s.la=[3,3,3,99,99];s.sing=true;s.birdT=1;" + set3, 2, "null", 36, "s.lampT=1;"),
            ("lute_end1_leaf", "s.p[1]=s.n[1];s.set[1]=1;s.setT[1]=2;s.thr[1]=1;", 0, "{k:'leaf',t:1.0,a:1}", 20, ""),
            ("lute_end2_bowl", set3, 1, "{k:'bowl',t:.9,a:1}", 20, ""),
            ("lute_end3_wheel", "s.lamps=5;s.la=[9,9,9,9,9];s.sing=true;" + set3, 2, "{k:'wheel',t:2.5,a:1,b:1}", 20, ""),
        ]
        for name, pre, st, out, n, post in shots:
            try:
                await pg.evaluate("(()=>{stopMiniLoop();const g=MS.g,s=__G.mk(%d);MS.s=s;miniPlay(false);miniPips();%s%s;for(let i=0;i<%d;i++){const inp=miniBlankInp();s.t+=.05;g.step(s,.05,inp);%sg.view(s,performance.now());PAINT.frame(.05)}PAINT.render()})()" % (st, pre, ("s.out=" + out) if out != "null" else "", n, post))
                await pg.screenshot(path=os.path.join(kit.args.mini_shots, name + ".png"))
            except Exception as e:
                kit.add("info", "lute_shot_" + name, None, "shot failed: " + str(e)[:120])
        try:
            await pg.evaluate("(()=>{stopMiniLoop();const g=MS.g,b=__G.mk(2);MS.s=b;miniPlay(false);miniPips();b.won=true;b.lamps=5;b.got=[1,1,1];b._fl=3;for(let i=0;i<8;i++){g.bloom(b,.3+i*.01,performance.now());PAINT.frame(.05)}PAINT.render()})()")
            await pg.screenshot(path=os.path.join(kit.args.mini_shots, "lute_bloom.png"))
        except Exception as e:
            kit.add("info", "lute_shot_bloom", None, "shot failed: " + str(e)[:120])
