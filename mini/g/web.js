/* The Web (web): the Weaver (Carol Gilligan's research), Level IV. Plan 6, brief C.24 of examined-life-build-plan-6.md (take-over run).
   Gilligan is never drawn: the game shows "the Weaver", a hooded figure seen from behind (code stand-in: no face). Fixed camera, tight cover (FRAMES-l1.md).
   The web: four sources (lamp-maker = light, library = quiet, tea house = company, your lantern = warmth), each with one knot. A knot holds a thread to its
   source and to every home whose need it meets. A thread goes taut at 85% of reach and red beyond it; letting go with a red thread snaps it (snaps++, the knot
   lies loose 3 s, then glides back). A home is met when its knot rests in reach (and you have listened to it): the window lights. Tap a window to listen (shows its need); a knot moved
   toward a home you have not listened to counts (unheard++). moves = knot pick-ups over all stages.
   Stage I: eight homes, windows dark, needs unknown; ends when all are met (a book on the bench).
   Stage II: the baby falls asleep (quiet) and the old man wakes (company), reach changes (a spool). Stage III: your house joins (rest, the warmth knot):
   its thread stretched past a limit dims your window and shrinks every reach; four more needs change; all met and held 5 s: the web glows gold (a notebook).
   Lanterns: 2 = snaps 0 and moves < 26; 3 = snaps 0, moves < 18, unheard 0. Art handoff: tools/kits/p53/web.art.md (back, atl, wv, plate). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back:"0e889d6c64bd7d6034c949b028ff7d6a.webp",atl:"8bea06452015ed90c7d313a6e2330719.webp",plate:"09555add9cb6f475c7475a524a92782e.webp",wv:"cff1eee9828b38144ca61b9d2bb214d9.webp"}; /* back (1280 x 2293 night courtyard), atl (8 lit-window busts + book, spool, notebook, knot, 988 x 120 px, drawn at .5). Later, one entry each: plate:"<md5>.webp", wv:"<md5>.webp" (Weaver poses, WV_CELL) */
const COV0=[468,832,-54,-26]; /* tight cover of the code stand-in back painting: node w,h,x,y in units (FRAMES-l1.md) */
const COVA=[372,832,-6,-46]; /* the painted back: its homes stand at x/360 of the picture, so it is shown 372 wide (x -6..366) and 20 up; then the top windows land on the order (52,139,226,313 at y 128) */
const WIN=[[52,128],[139,128],[226,128],[313,128],[42,360],[318,360],[52,600],[312,600],[181,549]]; /* window centres: parent, student, elder, worker, old man, musician, child, family, YOURS */
const WS=[52,60]; /* tap target of a window w,h (painted window 44 x 56) */
const ATT=[[0,30],[0,30],[0,30],[0,30],[24,0],[-24,0],[0,-30],[0,-30],[0,-30]]; /* where a thread ends on a window (offset from its centre) */
const BAD=[[22,34],[22,34],[22,34],[22,34],[32,24],[-32,24],[22,-34],[22,-34],[22,-36]]; /* where a home's need badge sits (offset from its window) */
const SRC=[[114,300],[258,298],[266,494],[180,456]]; /* stalls = knot start: lamp-maker, library, tea house, your lantern */
const SRCI=[[0,-40],[0,-40],[0,-40],[-24,-26]]; /* source icon offset above a stall (the lantern post: beside its lamp) */
const KREG=[24,150,336,584]; /* where a knot may be dragged x0,y0,x1,y1 */
const KR=30,LIFT=14,CV=150,THUMB=660; /* knot grab radius; a held knot hovers LIFT above the thumb; cursor speed u/s; taps below y 660 are the thumb zone */
const WVX=[112,486],BENCH=[272,335],BOOKP=[270,326],NBP=[152,496]; /* Weaver feet; bench; book on the bench; notebook set down */
const RCH=[160,195,205],DIM=.8,YLIM=.75,TAUT=.85,LOOSE=3,HOLDT=5; /* reach per stage; dimmed reach factor; your thread limit (x reach); taut share; loose s; hold s */
const CHT=[[],[10,34],[7,19,31,43]]; /* seconds into the stage when each need changes */
const CHG=[[],[[0,1],[4,2]],[[1,1],[3,0],[6,3],[7,3]]]; /* [home, new need]: Stage II the parent's baby asleep (quiet), the old man awake (company); Stage III four more */
const N0=[0,0,1,1,3,3,2,2]; /* needs of the eight homes in Stage I (0 light, 1 quiet, 2 company, 3 warmth; yours = rest, met by the warmth knot) */
const NC=[0xF5C66A,0x8FA8F0,0xF08FA6,0xF08A3C,0xB79AF0],LEAD=0x100B15,GOLD=0xF5C66A,RED=0xE5483F; /* need colours (4 = rest), lead line, gold, warning red */
const PIT=[0,2,4,5,7,9,11,12,-5]; /* listen pitch of each home, semitones */
const ANN=[[42,360,0x9A7E66],[318,360,0xA0805E]]; /* the two side homes: painted windows lie outside the order (x 18 and 342); a small wall panel carries each lit window at its game centre */
const R={bust0:[2,2,84,115],bust3:[88,2,84,115],bust1:[174,2,84,114],bust2:[260,2,84,114],bust4:[346,2,84,114],bust5:[432,2,84,114],bust6:[518,2,84,114],bust7:[604,2,84,114],
  spool:[690,2,54,80],notebook:[746,2,88,68],knot:[836,2,68,65],book:[906,2,80,62]}; /* px in atl (2 px per unit: busts 42 x 57, book 40 x 31, spool 27 x 40, notebook 44 x 34, knot 34 x 32.5); bust8 (your window) is code only */
const WV_CELL=[160,220],WV_S=.5; /* Weaver pose sheet "wv": 4 cells in a row; drawn at .5 */
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const snd=(n,a,b)=>{if(typeof sfx==="function")try{sfx("wb_"+n,a,b)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.wb_pick){Object.assign(SFX,{
  wb_pick:()=>aTone(AN(7),.07,{v:.04,type:"triangle",lp:2200}), /* knot squashes, ring */
  wb_drop:()=>{aTone(AN(-5),.1,{to:AN(-9),v:.05,lp:800});aNoise(.06,{f:900,q:.8,v:.03})}, /* dust puff */
  wb_listen:h=>{const f=PIT[h==null?0:h]||0;aTone(AN(f-5),.55,{v:.05,type:"triangle",lp:900});aTone(AN(f+2),.5,{v:.028,lp:1100,at:.07})}, /* voice bubble opens */
  wb_taut:()=>aNoise(.2,{type:"bandpass",f:1100,to:1500,q:3,a:.06,v:.03}), /* thread brightens */
  wb_red:()=>aTone(AN(24),.28,{v:.03,lp:3600}), /* thread glows red */
  wb_snap:()=>{aNoise(.05,{type:"highpass",f:3500,q:.6,v:.055});aTone(AN(12),.4,{to:AN(4),v:.055,type:"triangle",lp:1800})}, /* thread flies, knot falls */
  wb_met:()=>aArp([7,12],.07,{d:.55,v:.05,lp:3000}), /* window lights */
  wb_dim:()=>aTone(AN(-17),.9,{to:AN(-20),v:.05,type:"triangle",lp:300}), /* your window fades */
  wb_change:h=>{const f=PIT[h==null?0:h]||0;aTone(AN(f),.32,{v:.035,lp:1400});aTone(AN(f-3),.42,{v:.022,lp:1100,at:.12})}, /* the window pulses */
  wb_item:()=>aArp([12,16,19],.09,{d:.5,v:.045,lp:3200}), /* the artifact glows */
  wb_hold:()=>{aArp([0,4,7,12,16],.18,{d:2.2,v:.05,lp:2800});aNoise(.9,{type:"highpass",f:2400,to:4800,q:.5,a:.5,v:.02})}}); /* gold sweep */
  if(typeof GAP!=="undefined"){GAP.wb_taut=.35;GAP.wb_red=.4;GAP.wb_dim=.8;GAP.wb_listen=.12;GAP.wb_met=.1}}

/* ---------- rules ---------- */
const nh=s=>s.st===2?9:8;
function needsOf(n){const a=N0.slice();if(n===2)for(const c of CHG[1])a[c[0]]=c[1];a.push(n===2?3:-1);return a}
function setStage(s,n,prog){s.st=n;s.stT=0;s.out=null;s.allT=0;s.hold=0;s.chI=0;s.dim=false;s.dimK=0;s.kh=-1;s.padH=false;s.look=0;s.lookH=-1;s.calm=0;s.nv=(s.nv||0)+1;s.need=needsOf(n);s.pend.fill(0);
  for(let k=0;k<4;k++){s.at[k]=null;if(!prog||s.kl[k]>0||s.kg[k]>0){s.kx[k]=SRC[k][0];s.ky[k]=SRC[k][1];s.kl[k]=0;s.kg[k]=0}}
  if(!prog){for(let h=0;h<8;h++)s.known[h]=n>0;s.rb=RCH[n];s.lit.fill(0)}
  s.known[8]=false;if(n===2)s.pend[8]=1;s.reach=s.rb*(1-(1-DIM)*s.dimK)}
function goStage(s,n,prog){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n,prog)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
/* distances, zones and met flags of every thread: thread i = knot k * 10 + (0 source | home + 1) */
function evalThreads(s){const rch=s.reach,N=nh(s),R0=RCH[s.st];
  for(let k=0;k<4;k++){const kx=s.kx[k],ky=s.ky[k],rest=s.kh!==k&&s.kl[k]<=0&&!s.kg[k],i0=k*10;
    const ds=dist(kx,ky,SRC[k][0],SRC[k][1]);s.td[i0]=ds;s.ta[i0]=1;s.tm[i0]=0;
    for(let h=0;h<9;h++){const i=i0+h+1;
      if(h>=N||s.need[h]!==k){s.ta[i]=0;s.tm[i]=0;continue}
      const d=dist(kx,ky,WIN[h][0],WIN[h][1]);s.td[i]=d;
      const inr=d<=(h===8?R0*YLIM:rch),m=rest&&inr&&ds<=rch&&s.known[h];s.tm[i]=m?1:0;s.ta[i]=s.known[h]?1:0}}}
const zoneOf=(s,d)=>d>s.reach+.001?2:d>s.reach*TAUT?1:0;
function listen(s,h){if(s.out||h<0||h>=nh(s))return;s.known[h]=true;s.pend[h]=0;const i=s.bn=(s.bn+1)%3;s.bh[i]=h;s.bt[i]=0;s.look=1.5;s.lookH=h;s.nv++;snd("listen",h);s.fx.push(["listen",WIN[h][0],WIN[h][1],h])}
/* a press at (x,y) with no knot held: a knot within KR (free and resting) is picked up; else a window is listened to */
function press(s,x,y,pad){let b=-1,bd=KR+1;
  for(let k=0;k<4;k++){if(s.kl[k]>0||s.kg[k]>0)continue;const d=dist(s.kx[k],s.ky[k],x,y);if(d<bd){bd=d;b=k}}
  if(b>=0){s.kh=b;s.padH=!!pad;s.ko[0]=pad?0:s.kx[b]-x;s.ko[1]=pad?0:s.ky[b]-y-LIFT;s.kpx=s.kx[b];s.kpy=s.ky[b];s.moves++;snd("pick");s.fx.push(["pick",s.kx[b],s.ky[b],b]);return}
  for(let h=0;h<nh(s);h++)if(Math.abs(x-WIN[h][0])<=WS[0]/2&&Math.abs(y-WIN[h][1])<=WS[1]/2){listen(s,h);return}}
/* let go of the held knot: a red thread snaps (snaps++, loose LOOSE s); a move toward an unheard home counts */
function drop(s){const k=s.kh;if(k<0)return;s.kh=-1;s.padH=false;evalThreads(s);let red=false;
  for(let e=0;e<10;e++){const i=k*10+e;if(s.ta[i]&&s.td[i]>s.reach+.001)red=true}
  for(let h=0;h<nh(s);h++)if(s.need[h]===k&&!s.known[h]&&dist(s.kx[k],s.ky[k],WIN[h][0],WIN[h][1])<dist(s.kpx,s.kpy,WIN[h][0],WIN[h][1])-6)s.unheard++;
  if(red){s.snaps++;s.kl[k]=LOOSE;snd("snap");s.fx.push(["snap",s.kx[k],s.ky[k],k]);if(typeof miniTry==="function")miniTry()}
  else{snd("drop");s.fx.push(["drop",s.kx[k],s.ky[k],k])}}
function stepDim(s,dt){let want=s.dim;
  if(s.st===2){const d=dist(s.kx[3],s.ky[3],WIN[8][0],WIN[8][1]),lim=RCH[2]*YLIM;
    if(!s.dim&&d>lim&&s.kl[3]<=0&&!s.kg[3])want=true;else if(s.dim&&(d<lim-8||s.kl[3]>0))want=false}else want=false;
  if(want!==s.dim){s.dim=want;if(want){snd("dim");s.fx.push(["dim",WIN[8][0],WIN[8][1],8])}}
  s.dimK=cl(s.dimK+(s.dim?1:-1)*dt*2.2,0,1);s.rb+=cl(RCH[s.st]-s.rb,-25*dt,25*dt);s.reach=s.rb*(1-(1-DIM)*s.dimK)}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="book"){if(o.t>=.5&&!o.s){o.s=1;snd("item")}if(o.t>=2.2){goStage(s,1,true);return}}
  else if(o.k==="spool"){if(o.t>=.6&&!o.s){o.s=1;snd("item")}if(o.t>=2.4){goStage(s,2,true);return}}
  else{if(o.t>=.1&&!o.s){o.s=1;snd("hold")}if(o.t>=1.4&&!o.s2){o.s2=1;snd("item")}if(o.t>=3)return"win"}}
function runStep(s,dt,inp){
  if(!s.out){
    const c=s.cur;if(inp.dx||inp.dy){c.on=1;c.x=cl(c.x+(inp.dx||0)*CV*dt,16,344);c.y=cl(c.y+(inp.dy||0)*CV*dt,52,650)}
    if(inp.lTap){c.on=1;c.x=cl(c.x-10,16,344)}if(inp.rTap){c.on=1;c.x=cl(c.x+10,16,344)}if(inp.uTap){c.on=1;c.y=cl(c.y-10,52,650)}if(inp.dTap){c.on=1;c.y=cl(c.y+10,52,650)}
    for(const tp of inp.taps||[]){if(tp.y>THUMB||s.kh>=0)continue;c.on=0;press(s,tp.x,tp.y,false)}
    if(inp.aTap){c.on=1;if(s.kh>=0)drop(s);else press(s,c.x,c.y,true)}
    if(inp.bTap&&s.kh>=0){c.on=1;drop(s)}
    const k=s.kh;if(k>=0){let tx,ty;
      if(s.padH){tx=c.x;ty=c.y}else if(inp.down){tx=inp.down.x+s.ko[0];ty=inp.down.y+s.ko[1]}else{tx=s.kx[k];ty=s.ky[k]}
      s.kx[k]=cl(tx,KREG[0],KREG[2]);s.ky[k]=cl(ty,KREG[1],KREG[3]);
      if(!s.padH&&((inp.ups&&inp.ups.length)||!inp.down))drop(s)}
  }else if(s.kh>=0){s.kh=-1;s.padH=false}
  for(let k=0;k<4;k++){ /* loose knots lie 3 s, then glide home */
    if(s.kl[k]>0&&s.kh!==k){s.kl[k]-=dt;if(s.kl[k]<=0){s.kl[k]=0;s.kg[k]=1e-4;s.kgx[k]=s.kx[k];s.kgy[k]=s.ky[k]}}
    if(s.kg[k]>0){s.kg[k]+=dt/.7;const e=eio(Math.min(1,s.kg[k]));s.kx[k]=lerp(s.kgx[k],SRC[k][0],e);s.ky[k]=lerp(s.kgy[k],SRC[k][1],e);if(s.kg[k]>=1){s.kg[k]=0;s.kx[k]=SRC[k][0];s.ky[k]=SRC[k][1]}}}
  /* needs change on a timer (Stage II, III): the window pulses and sounds; its need is unheard again */
  const ct=CHT[s.st];if(s.chI>=1&&s.chI<ct.length&&s.calm>=3||s.chI<ct.length&&s.stT>=ct[s.chI]){s.calm=0;const c=CHG[s.st][s.chI++];s.need[c[0]]=c[1];s.known[c[0]]=false;s.pend[c[0]]=1;s.nv++;snd("change",c[0]);s.fx.push(["change",WIN[c[0]][0],WIN[c[0]][1],c[0]])}
  stepDim(s,dt);evalThreads(s);
  const N=nh(s);let all=true;
  for(let h=0;h<9;h++){const m=h<N&&s.tm[s.need[h]*10+h+1]===1,was=s.met[h];s.met[h]=m?1:0;
    if(h<N&&!m)all=false;
    if(m&&!was){s.fx.push(["met",WIN[h][0],WIN[h][1],h]);snd("met")}
    s.lit[h]=cl(s.lit[h]+(m?1:-1)*dt*2.5,0,1)}
  for(let i=0;i<40;i++){ /* taut and red cues while a knot is held */
    if(!s.ta[i]){s.tz[i]=0;continue}const z=zoneOf(s,s.td[i]);if(z>s.tz[i]&&s.kh===(i/10|0)){if(z===1)snd("taut");else snd("red")}s.tz[i]=z}
  s.look=Math.max(0,s.look-dt);for(let i=0;i<3;i++)if(s.bh[i]>=0){s.bt[i]+=dt;if(s.bt[i]>2.6)s.bh[i]=-1}
  s.calm=all&&s.chI>=1&&s.chI<CHT[s.st].length?s.calm+dt:0;
  const done=s.chI>=CHT[s.st].length;
  if(!s.out){
    if(s.st<2){s.allT=all&&done?s.allT+dt:0;if(s.allT>=.5)s.out={k:s.st?"spool":"book",t:0}}
    else{if(all&&done&&!s.dim)s.hold=Math.min(HOLDT,s.hold+dt);else s.hold=Math.max(0,s.hold-dt*1.5);
      if(s.hold>=HOLDT)s.out={k:"gold",t:0}}}
  if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}}
/* the best spot for knot k: most room to every reach (source, its homes, your limit); a grid search with a fixed number of cells */
function solve(s,k){const R0=RCH[s.st],N=nh(s);let bx=SRC[k][0],by=SRC[k][1],bm=-1e9;
  for(let x=KREG[0];x<=KREG[2];x+=6)for(let y=KREG[1];y<=KREG[3];y+=6){let m=R0-dist(x,y,SRC[k][0],SRC[k][1]);
    for(let h=0;h<N;h++)if(s.need[h]===k){const q=(h===8?R0*YLIM:R0)-dist(x,y,WIN[h][0],WIN[h][1]);if(q<m)m=q}
    if(m>bm){bm=m;bx=x;by=y}}
  return[bx,by,bm]}
const spotOk=(s,k)=>{const R0=RCH[s.st],N=nh(s);if(dist(s.kx[k],s.ky[k],SRC[k][0],SRC[k][1])>R0-4)return false;
  for(let h=0;h<N;h++)if(s.need[h]===k&&dist(s.kx[k],s.ky[k],WIN[h][0],WIN[h][1])>(h===8?R0*YLIM:R0)-4)return false;return true};

P.game({id:"web",who:"gilligan",land:"l4",title:"The Web",
  setup:["Each knot holds threads to homes that need it. Pull one too far, and a thread snaps.","This is the web Carol Gilligan’s research kept pointing to."],
  how:"Tap a window to hear what it needs. Drag the knots so every home is met, without snapping a thread.",
  goal:"Listen to each home, then link every need, your own included.",
  ctl:"Tap a window to listen; drag a knot to move it (arrows, Z listens and picks up, X drops).",
  stages:["Listening","Needs Change","Your Own Home"],
  lines:["She listened before she judged. Start there.","Needs change. The baby’s asleep now, and the old man is awake. Keep listening.","Your own home is in the web too. A dark home can’t light anyone else’s."],
  win:"Everyone held, and no thread snapped. That’s what care looks like from above.",
  walk:["Take the book. It asked who gets heard when we talk about right and wrong.","Keep the spool. You’ll notice threads everywhere now.","Take the notebook. Her research began with listening to people tell their own stories."],
  fl:["Every home was held.","The web held, and not one thread snapped.","You listened first, and moved each knot with care."],
  flNext:["Keep every thread whole, and move the knots a little less.","Listen to every window first, and make fewer moves."],
  pad:true,ab:true,bloomT:3.4,art:ART,
  init(s){Object.assign(s,{moves:0,snaps:0,unheard:0,seed:4217,fx:[],kx:[0,0,0,0],ky:[0,0,0,0],kl:[0,0,0,0],kg:[0,0,0,0],kgx:[0,0,0,0],kgy:[0,0,0,0],kh:-1,padH:false,ko:[0,-LIFT],kpx:0,kpy:0,
      td:new Float32Array(40),ta:new Uint8Array(40),tm:new Uint8Array(40),tz:new Uint8Array(40),known:[0,0,0,0,0,0,0,0,0].map(()=>false),pend:new Uint8Array(9),lit:new Float32Array(9),met:new Uint8Array(9),
      cur:{x:180,y:380,on:0},bh:[-1,-1,-1],bt:[0,0,0],bn:0,rb:RCH[0],reach:RCH[0],dim:false,dimK:0,at:[null,null,null,null],A:null,nv:0,look:0,lookH:-1,need:[]});setStage(s,0,false)},
  toStage(s,n){goStage(s,n,false)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;return runStep(s,dt,inp)},
  rate(s){return s.snaps===0&&s.moves<18&&s.unheard===0?3:s.snaps===0&&s.moves<26?2:1},
  /* auto: listens to every window whose need is unheard, then drags each knot that is out of place to the best spot, at a calm pace */
  auto(s,inp){if(s.out)return;const A=s.A||(s.A={k:-1,f:0,next:0,fx:0,fy:0,tx:0,ty:0});
    if(A.k>=0){A.f++;const p=A.f/22;if(p<=1)P.autoDrag(inp,{x:A.fx,y:A.fy},{x:A.tx,y:A.ty},p);else{P.autoDrag(inp,{x:A.fx,y:A.fy},{x:A.tx,y:A.ty},1.5);A.k=-1;A.next=s.t+.4}return}
    if(s.t<A.next)return;
    for(let h=0;h<nh(s);h++)if(!s.known[h]){P.autoTap(inp,WIN[h][0],WIN[h][1]);A.next=s.t+1.1;return}
    for(let k=0;k<4;k++){if(s.kl[k]>0||s.kg[k]>0||spotOk(s,k))continue;
      if(!s.at[k]||s.at[k].v!==s.nv)s.at[k]={v:s.nv,p:solve(s,k)};const p=s.at[k].p;
      A.k=k;A.f=0;A.fx=s.kx[k];A.fy=s.ky[k];A.tx=p[0];A.ty=p[1]+LIFT;P.autoTap(inp,A.fx,A.fy);inp.down={x:A.fx,y:A.fy};inp.ups=[];return}},
  T:{WIN,SRC,RCH,KREG,YLIM,DIM,CHT,CHG,solve,setStage,evalThreads,spotOk,press,drop,needsOf,LIFT},

  /* ---------- view ---------- */
  build(s){const V={T:{},ic:[]};s.V=V;
    V.scene=P.scene({land:"l4",layers:[{key:"back",depth:1}]});V.L=V.scene.layers[0];if(!P.tex("back"))V.scene.setLayer("back",backTex());
    const cv=P.tex("back")?COVA:COV0,n=V.L.node;n.width=cv[0];n.height=cv[1];n.x=cv[2];n.y=cv[3];
    V.grade=P.grade&&P.grade("l4");P.vignette&&P.vignette({strength:.4});V.bloomF=P.bloom&&P.bloom({strength:.42});
    V.key=P.light({x:70,y:70,r:300,color:0xE0A040,intensity:.2,flicker:.2});
    V.dust=P.particles&&P.particles("dust",{x:0,y:0,w:W,h:H,parent:P.over,rate:6});
    const C=V.C=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
    V.wl=WIN.map(w=>P.light({x:w[0],y:w[1],r:72,color:0xFFC070,intensity:0,flicker:.15}));
    if(P.tex("back")){const an=new PIXI.Graphics();an.zIndex=1;C.addChild(an);V.an=an;paintAnnex(an)}
    V.bs=WIN.map((w,i)=>spr(V,"bust"+i,{x:w[0],y:w[1],parent:C,z:2,alpha:0}));if(P.tex("atl")){V.bs[8].scale.x*=.9;V.bs[8].scale.y*=.9}
    V.bd=WIN.map((w,i)=>P.sprite(icTex(V,0),{x:w[0]+BAD[i][0],y:w[1]+BAD[i][1],w:22,h:22,parent:C,z:6,alpha:0}));
    V.sb=SRC.map((p,k)=>P.sprite(icTex(V,k),{x:p[0]+SRCI[k][0],y:p[1]+SRCI[k][1],w:26,h:26,parent:C,z:4,alpha:.95}));
    V.g2=new PIXI.Graphics();V.g2.zIndex=5;C.addChild(V.g2);V.g=new PIXI.Graphics();V.g.zIndex=20;C.addChild(V.g);V.gr=new PIXI.Graphics();V.gr.zIndex=26;C.addChild(V.gr);
    V.wv=P.sprite(wvTex(V,0),{x:WVX[0],y:WVX[1],ax:.5,ay:.99,w:WV_CELL[0]*WV_S,h:WV_CELL[1]*WV_S,parent:C,z:3});
    V.wvSx=V.wv.scale.x;V.wvSy=V.wv.scale.y;
    V.it={book:spr(V,"book",{x:BOOKP[0],y:BOOKP[1],ay:.8,parent:C,z:8,alpha:0}),spool:spr(V,"spool",{x:WVX[0],y:WVX[1]-60,parent:C,z:41,alpha:0}),notebook:spr(V,"notebook",{x:NBP[0],y:NBP[1],ay:.8,parent:C,z:8,alpha:0})};
    V.itL=P.light({x:BOOKP[0],y:BOOKP[1],r:50,color:GOLD,intensity:0});
    V.kn=SRC.map((p,k)=>{const c=new PIXI.Container();c.zIndex=30;C.addChild(c);
      const halo=P.sprite(P.radial("wb-halo",64),{x:0,y:0,w:62,h:62,tint:NC[k],blend:"add",parent:c,alpha:.55}),body=spr(V,"knot",{x:0,y:0,parent:c}),ic=P.sprite(icTex(V,k),{x:0,y:-22,w:16,h:16,parent:c});
      return{c,halo,body,ic}});
    V.kl=SRC.map((p,k)=>P.light({x:p[0],y:p[1],r:34,color:NC[k],intensity:.4}));
    V.bb=[0,1,2].map(()=>{const c=new PIXI.Container();c.zIndex=70;C.addChild(c);const b=P.sprite(bubTex(),{x:0,y:0,ax:.5,ay:1,w:84,h:62,parent:c}),ic=P.sprite(icTex(V,0),{x:0,y:-36,w:34,h:34,parent:c});c.alpha=0;return{c,b,ic}});
    V.cur=new PIXI.Graphics();V.cur.zIndex=80;C.addChild(V.cur);
    V.gs=new PIXI.Graphics();V.gs.blendMode="add";V.gs.zIndex=24;C.addChild(V.gs);
    V.plate=P.sprite(P.tex("plate")||P.make("wb-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:H/2,ty:H/2,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;viewAll(s,V,null)},
  bloom(s,k,t){const V=s.V;if(!V)return;viewAll(s,V,k);V.plate.alpha=P.rm||s.rm?1:cl((k-(3.4-1)/3.4)/(1/3.4),0,1)},
  release(){}});

/* ---------- view helpers ---------- */
const tex=(V,n)=>{if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex("atl",r):null;if(!T)T=fbTex(n);return V.T[n]=T};
const szOf=n=>R[n]?[R[n][2]/2,R[n][3]/2]:[52,60];
function spr(V,n,o){const z=szOf(n);return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:z[0],h:z[1],parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint})}
/* need icons: one generated strip, five frames (light, quiet, company, warmth, rest) */
function icTex(V,i){if(V.ic[i])return V.ic[i];const T=P.make("wb-icons",240,48,paintIcons);return V.ic[i]=new PIXI.Texture({source:T.source,frame:new PIXI.Rectangle(i*48,0,48,48)})}
function wvTex(V,i){const k="wv"+i;if(V.T[k])return V.T[k];let T=P.tex("wv")?P.frameTex("wv",[i*WV_CELL[0],0,WV_CELL[0],WV_CELL[1]]):null;if(!T){const S=P.make("wb-wv",640,220,paintWeaver);T=new PIXI.Texture({source:S.source,frame:new PIXI.Rectangle(i*160,0,160,220)})}return V.T[k]=T}
const iconOf=(s,h)=>h===8?4:s.need[h];
function fxEvent(V,e){if(!P.burst)return;const x=e[1],y=e[2],k=e[3];
  if(e[0]==="pick"){P.pulse(x,y,{color:NC[k],r:34,dur:.35});P.burst(x,y,{preset:"sparks",n:5,color:NC[k]})}
  else if(e[0]==="drop"){P.burst(x,y+6,{preset:"dust",n:8,color:0xD8C8A8})}
  else if(e[0]==="snap"){P.burst(x,y,{preset:"sparks",n:16,color:RED});P.pulse(x,y,{color:RED,r:50,dur:.5})}
  else if(e[0]==="met"){P.pulse(x,y,{color:0xFFC070,r:60,dur:.6});P.burst(x,y,{preset:"sparks",n:8,color:0xFFD98A})}
  else if(e[0]==="listen"){P.pulse(x,y,{color:0xBFD0FF,r:44,dur:.55})}
  else if(e[0]==="change"){P.pulse(x,y,{color:0xFFE3A0,r:56,dur:.8})}
  else if(e[0]==="dim"){P.pulse(x,y,{color:0x6A5A8A,r:44,dur:.7})}}
/* a thread from (x0,y0) to (x1,y1): sags when slack, straight when taut, red past reach */
function thread(g,x0,y0,x1,y1,d,s,col,gold,rm,fl){const rch=s.reach,z=zoneOf(s,d);if(d<3)return;const sag=z===2?0:Math.max(0,1-d/rch)*22*(rm?.6:1);
  const cx=(x0+x1)/2,cy=(y0+y1)/2+sag,c=z===2?RED:gold>0?lerpC(col,GOLD,gold):col;
  g.moveTo(x0,y0).quadraticCurveTo(cx,cy,x1,y1).stroke({width:z?7:5,color:c,alpha:(z===2?.4:z?.34:.2)+gold*.2,cap:"round"});
  g.moveTo(x0,y0).quadraticCurveTo(cx,cy,x1,y1).stroke({width:z?2.8:2,color:z===2?0xFFB0A8:z?0xFFFFFF:c,alpha:z?.95:.85,cap:"round"})}
const lerpC=(a,b,k)=>{const r=lerp(a>>16,b>>16,k)|0,g=lerp((a>>8)&255,(b>>8)&255,k)|0,bl=lerp(a&255,b&255,k)|0;return(r<<16)|(g<<8)|bl};
function viewAll(s,V,bk){const rm=P.rm||!!s.rm,N=nh(s),tt=s.t,o=s.out,gold=o&&o.k==="gold"?eo(Math.min(1,o.t/1.4)):0;
  /* windows: bust, light, badge, hint ring */
  const g2=V.g2;g2.clear();
  for(let h=0;h<9;h++){const live=h<N||h===8&&s.st<2,lit=bk!=null&&h<9?(rm?1:cl(bk/.55*(N+1)-h,0,1)*.75+.25):s.lit[h],dm=h===8?1-.85*s.dimK:1,wl=V.wl[h],L=lit*dm;
    V.bs[h].alpha=h===8&&s.st<2?0:L;wl.set({intensity:(.62*L)*(1+(gold?.4*gold:0)),r:72+14*gold});
    const bd=V.bd[h],kn=h<N&&s.known[h];bd.alpha=kn?1:0;if(kn){const ix=iconOf(s,h);if(bd.ix!==ix){bd.ix=ix;bd.texture=icTex(V,ix)}}
    if(h<N&&!s.known[h]&&!s.out){const a=(s.pend[h]?.7:.38)+(rm?0:.18*Math.sin(tt*3+h)),w=WIN[h];g2.roundRect(w[0]-WS[0]/2-3,w[1]-WS[1]/2-3,WS[0]+6,WS[1]+6,14).stroke({width:2.5,color:s.pend[h]?0xFFE3A0:0xBFD0FF,alpha:a})}}
  /* threads */
  const g=V.g;g.clear();const gl=bk!=null?1:gold;
  for(let k=0;k<4;k++){const kx=s.kx[k],ky=s.ky[k],loose=s.kl[k]>0;
    if(loose){const sx=SRC[k][0],sy=SRC[k][1],a=Math.atan2(sy-ky,sx-kx);g.moveTo(kx,ky).quadraticCurveTo(kx+Math.cos(a)*14,ky+Math.sin(a)*14+12,kx+Math.cos(a+.6)*26,ky+Math.sin(a+.6)*26).stroke({width:2,color:NC[k],alpha:.5,cap:"round"});continue}
    for(let e=0;e<10;e++){const i=k*10+e;if(!s.ta[i])continue;
      if(e===0)thread(g,kx,ky,SRC[k][0],SRC[k][1]-6,s.td[i],s,NC[k],gl,rm);
      else{const h=e-1,w=WIN[h];thread(g,kx,ky,w[0]+ATT[h][0],w[1]+ATT[h][1],s.td[i],s,NC[k],gl,rm)}}}
  /* knots */
  for(let k=0;k<4;k++){const K=V.kn[k],held=s.kh===k,loose=s.kl[k]>0,wob=rm?0:Math.sin(tt*2+k)*.03;K.c.position.set(s.kx[k],s.ky[k]+(loose?8:0));
    const sq=held?1.18:1;K.c.scale.set(sq,sq);K.c.rotation=loose?.5:wob;K.halo.alpha=loose?.1:held?.9:.5;K.body.alpha=loose?.75:1;K.ic.alpha=loose?.4:Math.hypot(s.kx[k]-SRC[k][0],s.ky[k]-SRC[k][1])<24?0:1;
    V.kl[k].set({x:s.kx[k],y:s.ky[k],intensity:loose?.08:held?.7:.38})}
  /* the Weaver: listen, lift, set, or idle */
  const p=bk!=null?2:o&&o.k==="spool"?2:o&&o.k==="gold"?3:s.look>0?1:0;if(V.wv.pp!==p){V.wv.pp=p;V.wv.texture=wvTex(V,p)}
  V.wv.scale.x=V.wvSx*(s.look>0&&WIN[s.lookH]&&WIN[s.lookH][0]<WVX[0]?-1:1);V.wv.scale.y=V.wvSy*(rm?1:1+.01*Math.sin(tt*1.96));
  /* items: book, spool, notebook */
  const bo=s.st===0&&o&&o.k==="book"?eo(Math.min(1,o.t/1.1)):s.st>0?1:0,I=V.it;I.book.alpha=bo;I.book.y=BOOKP[1]-(1-bo)*(rm?0:14);
  const so=s.st===1&&o?eo(Math.min(1,o.t/1.2)):s.st>1?0:0;I.spool.alpha=(bk!=null?.9:so);I.spool.y=WVX[1]-60-(rm?0:8*Math.sin(tt*2))-so*8;
  const no=s.st===2&&o?eo(cl((o.t-.5)/1.0,0,1)):0;I.notebook.alpha=no;I.notebook.y=NBP[1]-(1-no)*(rm?0:14);
  V.itL.set({x:s.st===0?BOOKP[0]:s.st===1?WVX[0]:NBP[0],y:s.st===0?BOOKP[1]-10:s.st===1?WVX[1]-60:NBP[1]-10,intensity:bk!=null?.7:Math.max(bo*(s.st===0&&o?.5:0),so*.6,no*.5)});
  /* bubbles */
  for(let i=0;i<3;i++){const B=V.bb[i],h=s.bh[i];if(h<0){B.c.alpha=0;continue}const bt=s.bt[i],a=bt<.2?bt/.2:bt>2.2?Math.max(0,(2.6-bt)/.4):1,w=WIN[h],top=h<4;
    B.c.alpha=a;B.c.position.set(cl(w[0],58,302),top?w[1]+36+66:w[1]-34);B.b.scale.y=(top?-1:1)*Math.abs(B.b.scale.y);B.b.y=top?-66:0;B.ic.y=top?-30:-36;B.ic.x=0;
    const ix=iconOf(s,h);if(B.ix!==ix){B.ix=ix;B.ic.texture=icTex(V,ix)}B.c.scale.set(rm?1:.85+.15*eo(Math.min(1,bt/.25)))}
  /* hold ring at your window (Stage III) */
  const gr=V.gr;gr.clear();if(s.st===2&&(s.hold>0||bk!=null)){const f=bk!=null?1:s.hold/HOLDT,w=WIN[8];gr.circle(w[0],w[1],38).stroke({width:5,color:LEAD,alpha:.55});
    if(f>0)gr.arc(w[0],w[1],38,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(.999,f)).stroke({width:4,color:GOLD,alpha:.95,cap:"round"})}
  /* gold web over the courtyard (the end of Stage III and the bloom) */
  const gs=V.gs;gs.clear();if(gl>0){const a=gl*(bk!=null?.55+.15*Math.sin(tt*2):.55);
    for(let k=0;k<4;k++)for(let e=1;e<10;e++){const i=k*10+e;if(!s.ta[i])continue;const h=e-1,w=WIN[h];gs.moveTo(s.kx[k],s.ky[k]).lineTo(w[0]+ATT[h][0],w[1]+ATT[h][1]).stroke({width:8,color:GOLD,alpha:.18*a});}
    const sw=bk!=null?bk:o?Math.min(1,o.t/1.4):0;for(let h=0;h<8;h++){const q=(h+1)%8,w=WIN[h],v=WIN[q];if(sw*9>h)gs.moveTo(w[0],w[1]+(h<4?30:-30)).quadraticCurveTo(180,h<4?250:470,v[0],v[1]+(q<4?30:-30)).stroke({width:2.4,color:0xFFE9B0,alpha:.4*a})}}
  /* the pad cursor */
  const cu=V.cur;cu.clear();if(s.cur.on&&!s.out&&bk==null){const c=s.cur,r=s.kh>=0?9:14;cu.circle(c.x,c.y,r).stroke({width:3,color:LEAD,alpha:.7});cu.circle(c.x,c.y,r).stroke({width:1.8,color:GOLD,alpha:.95});cu.circle(c.x,c.y,2).fill({color:GOLD})}
  V.key.set({intensity:.2+.12*gl});
  for(const e of s.fx)fxEvent(V,e);s.fx.length=0;
  if(bk!=null&&!V.bf){V.bf=1;if((s._fl||1)>=2&&P.shafts)V.sh=P.shafts({x:250,y:-220,angle:16,count:5,length:900,width:80,color:GOLD,alpha:.14});if((s._fl||1)>=3&&P.particles)V.mo=P.particles("fireflies",{x:20,y:60,w:320,h:600,parent:P.fx,rate:9})}}

/* the wall panel behind each side-home window (painted back only): plaster, bronze trim, a small eave, a soft shadow */
function paintAnnex(g){for(const a of ANN){const x=a[0],y=a[1],c=a[2];
  g.ellipse(x,y+46,40,7).fill({color:0x0A0A1A,alpha:.35});
  g.roundRect(x-34,y-42,68,86,3).fill({color:c});g.roundRect(x-34,y-42,68,34,3).fill({color:0xFFD9A0,alpha:.10});
  g.roundRect(x-34,y-42,68,86,3).stroke({width:3,color:0x7A4B2A,alpha:.95});
  g.rect(x-34,y+38,68,6).fill({color:0x5A3A2A});
  g.moveTo(x-14,y+20).lineTo(x-14,y-6).arc(x,y-6,14,Math.PI,0).lineTo(x+14,y+20).closePath().fill({color:0x0C1228}).stroke({width:2.5,color:0x8A5A30});
  g.rect(x-14,y+20,28,3).fill({color:0x8A5A30});g.moveTo(x,y-20).lineTo(x,y+20).stroke({width:1.5,color:0x8A5A30,alpha:.8});
  g.poly([x-40,y-41,x+40,y-41,x+35,y-52,x-35,y-52]).fill({color:0x5A3A2A});g.poly([x-40,y-41,x+40,y-41,x+39,y-38,x-39,y-38]).fill({color:0x3A2418,alpha:.7})}}
/* ---------- code stand-ins (used only when the art is missing) ---------- */
function paintIcons(c,w,h){const cols=["#F5C66A","#8FA8F0","#F08FA6","#F08A3C","#B79AF0"];
  for(let i=0;i<5;i++){const x=i*48+24,y=24;c.fillStyle="rgba(14,11,26,.86)";c.beginPath();c.arc(x,y,22,0,7);c.fill();c.strokeStyle=cols[i];c.lineWidth=3;c.beginPath();c.arc(x,y,21,0,7);c.stroke();c.fillStyle=cols[i];c.strokeStyle=cols[i];c.lineWidth=2.4;
    if(i===0){c.beginPath();c.arc(x,y-3,8,0,7);c.fill();c.fillRect(x-4,y+6,8,5);c.fillRect(x-2,y+11,4,2)}
    else if(i===1){c.beginPath();c.arc(x,y,10,0,7);c.fill();c.fillStyle="#120F26";c.beginPath();c.arc(x+5,y-3,9,0,7);c.fill();c.fillStyle=cols[i]}
    else if(i===2){c.beginPath();c.moveTo(x-10,y-5);c.lineTo(x+7,y-5);c.lineTo(x+5,y+8);c.quadraticCurveTo(x-2,y+13,x-8,y+8);c.closePath();c.fill();c.beginPath();c.arc(x+9,y,4,-1.6,1.6);c.stroke()}
    else if(i===3){c.beginPath();c.moveTo(x,y-13);c.quadraticCurveTo(x+12,y,x+8,y+7);c.quadraticCurveTo(x,y+14,x-8,y+7);c.quadraticCurveTo(x-11,y-2,x,y-13);c.fill()}
    else{c.fillRect(x-12,y+1,24,6);c.fillRect(x-12,y-6,4,13);c.beginPath();c.arc(x-5,y-1,4,0,7);c.fill();c.fillRect(x-1,y-4,12,5)}}}
function bubTex(){return P.make("wb-bub",84,62,(c,w,h)=>{c.fillStyle="rgba(24,32,62,.9)";c.strokeStyle="#F5C66A";c.lineWidth=3;c.beginPath();c.moveTo(14,2);c.lineTo(w-14,2);c.quadraticCurveTo(w-2,2,w-2,14);c.lineTo(w-2,h-22);c.quadraticCurveTo(w-2,h-12,w-14,h-12);c.lineTo(w/2+8,h-12);c.lineTo(w/2,h-2);c.lineTo(w/2-8,h-12);c.lineTo(14,h-12);c.quadraticCurveTo(2,h-12,2,h-22);c.lineTo(2,14);c.quadraticCurveTo(2,2,14,2);c.closePath();c.fill();c.stroke()})}
function paintWeaver(c,w,h){const pose=[{},{tilt:-.14,hx:-5},{up:1},{bow:1}];
  for(let i=0;i<4;i++){const q=pose[i],ox=i*160,cx=ox+80,bow=q.bow?10:0;c.save();
    let g=c.createLinearGradient(0,40,0,h);g.addColorStop(0,"#2E4478");g.addColorStop(1,"#121C3C");c.fillStyle=g;
    c.beginPath();c.moveTo(cx-18,52+bow);c.quadraticCurveTo(cx-48,130,cx-56,h-6);c.lineTo(cx+56,h-6);c.quadraticCurveTo(cx+48,130,cx+18,52+bow);c.closePath();c.fill();
    c.strokeStyle="#A0612E";c.lineWidth=4;c.beginPath();c.moveTo(cx-56,h-8);c.lineTo(cx+56,h-8);c.stroke();
    c.strokeStyle="rgba(245,198,106,.55)";c.lineWidth=1.4;for(let t=-1;t<=1;t+=2){c.beginPath();c.moveTo(cx+t*30,120);c.quadraticCurveTo(cx+t*44,170,cx+t*38+(q.up?-t*14:0),h-14);c.stroke()}
    c.translate(cx+(q.hx||0),48+bow);c.rotate(q.tilt||0);g=c.createLinearGradient(0,-30,0,16);g.addColorStop(0,"#34508A");g.addColorStop(1,"#18244A");c.fillStyle=g;
    c.beginPath();c.moveTo(-24,16);c.quadraticCurveTo(-30,-14,0,-34);c.quadraticCurveTo(30,-14,24,16);c.quadraticCurveTo(0,26,-24,16);c.fill();c.restore();
    c.fillStyle="#2A3A6A";if(q.up){c.fillRect(cx-40,92,14,26);c.fillRect(cx+26,92,14,26)}else if(q.tilt){c.fillRect(cx-34,70,14,22)}}}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#142040");g.addColorStop(.6,"#1E2E55");g.addColorStop(1,"#0E0B1A");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#2A3A68";for(let i=0;i<4;i++)c.fillRect(8+i*20,22,16,22);for(let i=0;i<3;i++)c.fillRect(10+i*30,150,22,22);c.fillRect(2,80,14,22);c.fillRect(w-16,80,14,22);
  c.fillStyle="#FFC070";for(let i=0;i<4;i++)c.fillRect(13+i*20,28,6,8);for(let i=0;i<3;i++)c.fillRect(18+i*30,158,6,8);c.fillRect(6,86,5,7);c.fillRect(w-11,86,5,7);
  c.strokeStyle="rgba(255,226,150,.9)";c.lineWidth=1.2;for(let i=0;i<9;i++){c.beginPath();c.moveTo(16+(i%4)*20,40);c.quadraticCurveTo(45,100,12+(i%3)*30,156);c.stroke()}
  c.fillStyle="#18244A";c.beginPath();c.moveTo(20,172);c.lineTo(32,172);c.lineTo(28,140);c.lineTo(24,140);c.fill();c.fillStyle="#F5C66A";c.beginPath();c.arc(30,138,3,0,7);c.fill()}
function fbTex(n){const z=szOf(n),w=z[0]*2,h=z[1]*2;return P.make("wb-fb-"+n,w,h,(c)=>{
  if(/^bust/.test(n)){const i=+n.slice(4),sk=["#F0D2B4","#E8C9A8","#DDBB98","#C99A78","#E8CBA8","#E3C09C","#F2D6BA","#E6C6A0"][i]||"#E8C9A8",cl2=["#B8697A","#6A8AB8","#7A6AA0","#8A6A48","#9A8A78","#5A9A7A","#E0A060","#B88A5A"][i]||"#6A8AB8",hr=["#4A3A2A","#3A2A22","#C8C8D0","#4A3A2A","#F0F0F4","#2A2A30","#7A5A3A","#4A3A2A"][i]||"#3A2A22";
    const gg=c.createRadialGradient(w/2,h/2,4,w/2,h/2,w*.7);gg.addColorStop(0,"rgba(255,214,140,1)");gg.addColorStop(1,"rgba(255,160,70,.15)");c.fillStyle=gg;c.beginPath();c.moveTo(w/2-44,h/2+56);c.lineTo(w/2-44,h/2-14);c.arc(w/2,h/2-14,44,Math.PI,0);c.lineTo(w/2+44,h/2+56);c.closePath();c.fill();
    c.strokeStyle="#6A4020";c.lineWidth=5;c.stroke();
    if(i===8){c.fillStyle="rgba(200,120,60,.5)";c.fillRect(w/2-44,h/2-20,16,76);c.fillRect(w/2+28,h/2-20,16,76);c.fillStyle="#FFE9B0";c.beginPath();c.arc(w/2,h/2+10,8,0,7);c.fill();return}
    const fam=i===7;for(let p=0;p<(fam?3:1);p++){const px=w/2+(fam?(p-1)*24:0),sc=fam&&p===1?.78:1,py=h/2+(fam&&p===1?10:0);
      c.fillStyle=cl2;c.beginPath();c.ellipse(px,py+40,26*sc,22*sc,0,Math.PI,0);c.fill();c.fillRect(px-26*sc,py+40,52*sc,16);
      c.fillStyle=sk;c.beginPath();c.arc(px,py+6,15*sc,0,7);c.fill();c.fillStyle=hr;c.beginPath();c.arc(px,py+2,15*sc,Math.PI,0);c.fill();
      c.fillStyle="#3A2A22";c.fillRect(px-6*sc,py+7,3,3);c.fillRect(px+3*sc,py+7,3,3)}
    if(i===0){c.fillStyle="#F4E8D4";c.beginPath();c.arc(w/2+18,h/2+30,9,0,7);c.fill()}
    if(i===1){c.fillStyle="#F0E6CC";c.fillRect(w/2-14,h/2+34,28,10)}
    if(i===3){c.fillStyle="#7A5A38";c.fillRect(w/2-18,h/2-10,36,7)}}
  else{const grd=(a,b)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
    if(n==="book"){c.fillStyle=grd("#EADBB8","#B89A68");c.fillRect(6,8,w-12,h-16);c.fillStyle="#8A6A3A";c.fillRect(6,8,8,h-16);c.strokeStyle="#C8962E";c.lineWidth=3;c.beginPath();c.arc(w/2+4,h/2,10,0,5);c.stroke()}
    else if(n==="spool"){c.fillStyle=grd("#9A6A3A","#5A3A1E");c.fillRect(8,6,w-16,10);c.fillRect(8,h-16,w-16,10);c.fillStyle=grd("#FFE9A0","#E0A040");c.fillRect(w*.25,16,w*.5,h-32);c.strokeStyle="rgba(255,255,255,.5)";c.lineWidth=1.5;for(let y=22;y<h-20;y+=7){c.beginPath();c.moveTo(w*.25,y);c.lineTo(w*.75,y+3);c.stroke()}}
    else if(n==="notebook"){c.fillStyle=grd("#8A5A38","#4A2E1C");c.fillRect(6,6,w-12,h-12);c.fillStyle="#2A1A10";c.fillRect(w*.7,6,6,h-12);c.fillStyle="#EADBB8";c.fillRect(w*.3,h-14,20,12)}
    else{const g=c.createRadialGradient(w*.4,h*.38,3,w/2,h/2,w*.42);g.addColorStop(0,"#F0C078");g.addColorStop(1,"#6A3E1A");c.fillStyle=g;c.beginPath();c.arc(w/2,h/2,w*.3,0,7);c.fill();c.strokeStyle="#C98A4A";c.lineWidth=4;c.beginPath();c.ellipse(w/2,h/2,w*.4,w*.2,.5,0,7);c.stroke()}}})}
/* the stand-in back painting: 1 unit = 1 px of a 468 x 832 canvas (x + 54, y + 26) */
function backTex(){return P.make("wb-back",468,832,(c,w,h)=>{
  const X=x=>x+54,Y=y=>y+26,lg=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,Y(y0),0,Y(y1));g.addColorStop(0,a);g.addColorStop(1,b);return g};
  c.fillStyle=lg(-26,200,"#0E1630","#22346A");c.fillRect(0,0,w,Y(200));
  c.fillStyle="rgba(120,90,60,.35)";for(const gx of [60,170,300,380]){c.beginPath();c.arc(X(gx),Y(40),26,0,7);c.fill()}
  c.fillStyle="#141C3C";for(let x=-50;x<420;x+=34){c.fillRect(X(x),Y(30+(x*7)%22),30,60)}
  c.fillStyle=lg(200,548,"#5A5E78","#3E4668");c.fillRect(0,Y(200),w,Y(548)-Y(200));
  const g=c.createRadialGradient(X(180),Y(380),10,X(180),Y(380),210);g.addColorStop(0,"rgba(224,160,64,.28)");g.addColorStop(1,"rgba(224,160,64,0)");c.fillStyle=g;c.fillRect(0,Y(200),w,Y(548)-Y(200));
  c.strokeStyle="rgba(255,255,255,.06)";c.lineWidth=2;c.beginPath();c.arc(X(180),Y(380),70,0,7);c.stroke();
  const win=(x,y)=>{c.fillStyle="#0C1228";c.beginPath();c.moveTo(X(x-22),Y(y+28));c.lineTo(X(x-22),Y(y-6));c.arc(X(x),Y(y-6),22,Math.PI,0);c.lineTo(X(x+22),Y(y+28));c.closePath();c.fill();c.strokeStyle="#8A5A30";c.lineWidth=3;c.stroke()};
  const house=(cx,top,bot,wd,col,roof)=>{c.fillStyle=col;c.fillRect(X(cx-wd/2),Y(top+36),wd,bot-top-36);c.fillStyle=roof;c.beginPath();c.moveTo(X(cx-wd/2-6),Y(top+38));c.lineTo(X(cx),Y(top));c.lineTo(X(cx+wd/2+6),Y(top+38));c.closePath();c.fill()};
  for(const x of [52,139,226,313])house(x,56,200,80,"#7A5A4E","#4A2E3A");
  house(-4,305,424,120,"#6E5A52","#46303A");house(364,305,424,120,"#6E5A52","#46303A");
  for(const x of [60,300])house(x,548,656,80,"#7A5A4E","#4A2E3A");house(180,546,656,88,"#8A6A52","#563640");
  c.fillStyle=lg(656,806,"#2A2438","#0E0B1A");c.fillRect(0,Y(656),w,h-Y(656));
  for(const q of WIN)win(q[0],q[1]);
  const stall=(x,gy,col)=>{c.fillStyle="rgba(10,10,26,.35)";c.beginPath();c.ellipse(X(x),Y(gy),30,7,0,0,7);c.fill();c.fillStyle=col;c.fillRect(X(x-24),Y(gy-30),48,30);c.fillStyle="#4A2E3A";c.beginPath();c.moveTo(X(x-30),Y(gy-30));c.lineTo(X(x),Y(gy-50));c.lineTo(X(x+30),Y(gy-30));c.closePath();c.fill()};
  stall(96,300,"#8A6A48");stall(264,300,"#5A6A8A");stall(264,516,"#8A5A5A");
  c.fillStyle="#6A4A28";c.fillRect(X(178),Y(480),4,52);c.fillStyle="#3A2A18";c.fillRect(X(172),Y(478),16,10);c.fillStyle="rgba(10,10,26,.35)";c.beginPath();c.ellipse(X(180),Y(532),14,5,0,0,7);c.fill();
  c.fillStyle="#6A4A28";c.fillRect(X(225),Y(388),60,6);c.fillRect(X(229),Y(394),4,8);c.fillRect(X(277),Y(394),4,8)})}
})();
