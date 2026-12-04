/* The Three Lenses (boss_b4): the Level IV boss round against the Dilemma Engine. Plan 6 take-over run (Phase 54), brief C.25 of examined-life-build-plan-6.md.
   A boss round: no thinker of its own, no artifact, no lanterns, no plate, saves nothing, cannot be lost. Three waves = the three stages.
   Idea check: "Playing this, you feel the fog clear only when you look through outcomes, duties, and care together, and see a third way the Engine's two tracks hid, which is Level IV's idea that no single lens sees the whole of a moral choice."
   Controls (the round copies two controls): DRAG a lens (The Web's knot drag: press -> press(), follow inp.down with an offset and a lift, release -> drop()) over the scene; TAP the third way when it shows
   (Speakers' Corner's tap: tapPerson()/hit(), taps below y 660 ignored). Pad: arrows move a cursor; A picks up and drops a lens (or taps the third way when the cursor is on it); B drops.
   Each lens (gold = outcomes, silver = duties, bronze = care) shows one kind of mark under it: gold glows over people, silver threads between people, bronze warm lines that point where people depend on each other.
   The third way (bell / signal lamp / siding switch) is hidden at a place T. It shows only where all three lenses overlap: T inside all three lens discs (radius LR). Tap it to solve the wave.
   The train (30 s from the fog line to its polite stop): if the time runs out it stops, backs into the fog and the scene repeats with the lens places kept (Wave II's lamp moves to another place on each try).
   Nobody is ever on or near the tracks: people stand only in the yard, 40 units or more from every rail. Fixed camera, tight cover (art/FRAMES-l1.md). Art handoff: tools/kits/p54/boss_b4.art.md */
(function(){const P=window.PAINT,W=360,H=780;
const ART={wup:"1977c8c3eee30ebb3b5a0b53209c24c4.png",back:"b694f96b0297097ec079ae4603c57d24.webp",atl:"d76595a7dfd6a94a3f1bf03040c3b8a1.webp",aq:"3317a974bebe0d7eeccfca1fc64c5944.png",kant:"f1c95dc7c17825acbf76603570228595.png",ml:"80f60d5f3417654075b907d9aaaacbb4.webp",wv:"cff1eee9828b38144ca61b9d2bb214d9.webp"}; /* the shared Wanderer back-view sheet; back (1280 x 2293, one layer); atl (one atlas, 1400 x 616 px, 2 px per unit, rects R, own aspect); aq, kant, ml (idle cells of lights, rule, corner, reused); wv (the painted Weaver, 4 cells of 160 x 220, idle cell 0, seen from behind; same file as web.js; weaverTex() is the code fallback) */
/* ---------- constants (design units 360 x 780) ---------- */
const COVER=[-54,-26,468,832]; /* tight cover: x, y, w, h of the back painting */
const ENG=[180,252,200,196]; /* the Engine: feet x, feet y, width, height (top at y 56); the painted body keeps its own aspect: 155.5 x 196 */
const EYES=[180,104,56,22]; /* furnace eyes: centre x, y, width, height (painted: 56 x 22.3, on the chimney head) */
const GEARS=[[180,158,30,1],[136,176,11,-1],[224,176,11,-1]]; /* gears: x, y, radius, turn direction (the big one turns over the painted chest plate) */
const CHEST=[180,158]; /* the Engine's chest: where the three beams meet */
const BEAMY=140; /* y of the scale beam; it leaves the Engine by the two shoulder sockets */
const SOCK=[[108,141],[254,139]]; /* the empty sockets of the painted body, where the beam arms leave */
const PANS=[[46,190],[314,190]],PANSZ=[80,43]; /* scale pan centres (left = straight on, right = right branch) and size */
const FIGF=[[32,187],[328,187]],FIGH=56; /* thinker feet on each pan; thinker height in units (idle only, no words) */
const ICONP=[[66,184],[294,184]]; /* where the stop icon (what waits at that end) sits on a pan */
const TRK={main:[[180,262],[180,388]],straight:[[180,388],[180,550]],right:[[182,392],[192,404],[216,426],[232,438],[248,450],[263,462],[277,474],[293,498],[306,522],[315,544]],siding:[[178,392],[168,404],[144,426],[128,438],[112,450],[97,462],[83,474],[67,498],[54,522],[45,544]]}; /* rails (polylines), measured on the painting (the fork sits at y 388, the three buffer blocks at y 540-566) */
const JUNC=[180,388]; /* the junction */
const FOGY=252; /* where the train comes out from behind the Engine */
const START=252,STOP=360,TRAVEL=30,GLIDE=452; /* train front y at the fog line, at its polite stop, run seconds (brief: 30 s), where a solved train rests in Waves I and II */
const TE=[28,66],TC=[26,52],TG=4; /* train engine and car sizes, gap between them */
const CARP=[[180,100],[180,390],[168,404],[144,426],[112,450],[83,474],[67,498],[61,508]]; /* Wave III: the last car's path onto the siding */
const ENGP=[[180,100],[180,392],[192,404],[216,426],[232,438],[248,450],[263,462],[277,474],[293,498],[299,506]]; /* Wave III: the engine goes on along the right branch */
const SOLVET=[2.4,2.4,3.8]; /* outro seconds after the third way is tapped, per wave */
const LR=46,GRAB=38,TAPR=28,LIFT=26,THUMB=660,CV=150; /* lens radius (units); grab radius of a lens by touch; tap radius of the third way; held lens hovers LIFT above the thumb; taps below y 660 are the pad zone; cursor speed u/s */
const KREG=[34,150,326,612]; /* where a lens centre may be dragged x0,y0,x1,y1 */
const LREST=[[64,598],[180,598],[296,598]]; /* lens rests on the tray: gold (outcomes), silver (duties), bronze (care) */
const BACK=.7; /* seconds a lens takes to glide back to its rest at a new wave */
const WAVES=[{T:[116,356],kind:"bell"},{c:[[100,342],[140,356],[260,342],[220,356]],kind:"lamp"},{T:[120,396],kind:"switch"}]; /* where the third way hides (Wave II picks one of four places, never the same twice in a row) */
const OFFL=[[-64,-30],[-74,14],[-52,52]],OFF3=[[-64,-40],[-72,-4],[-30,-70]]; /* people around T (offsets from T, x mirrored when T is on the right) */
const PEOPLE_Y=14; /* height above the feet where a person's marks sit */
const WAND=[180,735],LANT_S=[14,-44],LANT_A=[-10,-26]; /* the Wanderer's feet; lantern offset: stand-in figure, painted figure */
const EYEA=[1,.78,.52,.28]; /* eye glow after 0, 1, 2, 3 waves solved */
const FOG=[[60,300,70],[180,290,90],[300,300,70],[40,380,70],[130,360,70],[230,360,70],[320,380,70],[60,450,70],[150,440,80],[250,440,80],[330,460,60],[90,520,70],[180,540,80],[280,520,70]]; /* fog blobs: x, y, radius */
const LC=[0xE9B84A,0xCBD3E6,0xD18E58],LEAD=0x100B15,GOLD=0xF5C66A,PALE=0xCFE0FF; /* lens colours, lead line, gold, pale */
/* painted sheets (when they arrive): [x,y,w,h] in px, drawn at game size = rect / 2; the lead fits these */
const R={engine_body:[2,2,311,392],pan:[317,2,160,86],gear:[481,2,128,128],eyes:[613,2,112,45],train_engine:[729,2,50,132],train_car:[783,2,46,104],lens_gold:[833,2,193,215],lens_silver:[1030,2,193,216],lens_bronze:[2,398,193,216],bell:[199,398,67,72],signal_lamp:[270,398,42,80],switch:[316,398,73,80]}; /* painted atlas, px; every part keeps its own aspect, game size = rect / 2 */
const LENSC=[[47.9,59.5],[48.1,59.5],[47.9,59.8]]; /* where the glass disc centre lies inside each lens rect, game units (the bail loop sits above; the glass is cut out of the sprite) */
const FB={engine_body:[200,196],pan:[80,34],eyes:[56,22],train_engine:[28,66],train_car:[26,52],bell:[36,36],signal_lamp:[30,40],switch:[40,40]}; /* stand-in sizes (art blocked) */
const FIG={aq:{cols:4,clip:[0,0],sc:.28,pal:{cloak:"#1b1a26",skin:"#E3CDB4",trim:"#EDE6DA"}},kant:{cols:4,clip:[0,0],sc:.28,pal:{cloak:"#2A2A30",skin:"#E3CDB4",trim:"#D8D2C0"}},ml:{cols:4,clip:[0,0],sc:.28,pal:{cloak:"#232028",skin:"#E3CDB4",trim:"#5A4A3A"}},wv:{cols:4,clip:[0,0],sc:.28}}; /* thinker sheets: cells per row, idle cell, scale (cell px), stand-in palette */
const SIDES=[["ml","wv"],["kant","aq"],["wv","kant"]]; /* who stands on the left and right pan in Waves I, II, III (the Weaver is a symbolic figure, never a portrait) */
const ICONS=[["stall","clinic"],["letter","parcel"],["hut","hut2"]]; /* what waits at each end */
const WUP=[4,1,4,7]; /* Wanderer back-view sheet: cols, rows, count, fps; cell 100 x 200 px drawn at .47 */
const LINES=["The train is late. The Engine says one stop gets its delivery, and the other goes without.","Two promises and one train. The Engine says one promise has to break.","Two groups wait for each other. The Engine says only one can be met."],SOLVE=["The bell rings out. Both stops hear the train coming.","Word goes ahead down the line. The promise will be kept, a little late.","The last car rolls onto the siding. Both groups are met."]; /* Wave lines (kept) and solve lines (kept, not voiced) */
const _pl=new Array(44),_pa=[0,0,0];
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-cl(k,0,1),3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const snd=(n,a,b)=>{if(typeof sfx==="function")try{sfx("b4_"+n,a,b)}catch(e){}};
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.b4_slide){Object.assign(SFX,{
  b4_slide:()=>{aNoise(.2,{type:"bandpass",f:2400,to:3600,q:2,a:.1,v:.02});aTone(AN(19),.14,{v:.022,type:"triangle",lp:3600})}, /* glass slide + the lens rim glows */
  b4_drop:()=>aTone(AN(2),.12,{to:AN(-3),v:.04,type:"triangle",lp:1200}), /* a lens set down: dust ring */
  b4_two:()=>{aTone(AN(0),.9,{v:.04,type:"triangle",lp:900});aTone(AN(7),.9,{v:.03,type:"triangle",lp:1100,at:.1})}, /* two-note hum + overlap tint */
  b4_three:()=>{aArp([0,4,7],.1,{d:1.3,v:.045,lp:2600});aNoise(.8,{type:"highpass",f:3000,to:5200,q:.5,a:.4,v:.015})}, /* three-note chord + the third way shimmers */
  b4_bell:()=>{aTone(AN(24),1.4,{v:.05,lp:4200});aTone(AN(36),1.1,{v:.02,lp:4200,at:.02})}, /* the bell rings + light pulse */
  b4_lamp:()=>{aArp([12,16,19],.12,{d:.9,v:.04,lp:3200});aTone(AN(-5),.5,{v:.03,type:"triangle",lp:700})}, /* the signal lamp glows + a pulse runs down the line */
  b4_switch:()=>{aTone(AN(-7),.07,{v:.05,type:"square",lp:900});aTone(AN(-12),.1,{v:.04,type:"square",lp:700,at:.07})}, /* the switch clacks + the line lights */
  b4_brake:()=>{aNoise(1,{type:"lowpass",f:1400,to:320,q:.6,a:.3,v:.04});aNoise(.9,{type:"highpass",f:2600,to:1800,q:.5,a:.4,v:.012})}, /* the train stops politely: soft brake + steam */
  b4_grind:()=>{aNoise(2.4,{type:"lowpass",f:300,to:70,q:.7,a:.25,v:.06});aTone(AN(-22),2.4,{to:AN(-38),v:.05,type:"triangle",lp:400})}, /* the Engine's gears grind down and halt */
  b4_tick:()=>aTone(AN(9),.05,{v:.02,type:"triangle",lp:2200})}); /* an empty tap */
  if(typeof GAP!=="undefined"){GAP.b4_slide=.3;GAP.b4_drop=.2;GAP.b4_two=1.2;GAP.b4_three=1.5;GAP.b4_bell=1;GAP.b4_lamp=1;GAP.b4_switch=.5;GAP.b4_brake=2;GAP.b4_grind=3;GAP.b4_tick=.12}}
/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
let PLAYN=0; /* plays so far in this page: each new round starts from another seed */
const rmOn=s=>P.rm||!!s.rm;
const pushFx=(s,e)=>{if(s.fx.length<64)s.fx.push(e)};
const inLens=(s,i,x,y)=>dist(x,y,s.lx[i],s.ly[i])<=LR+1e-6;
/* the rule of the round: the third way shows only where all three lenses overlap (its place T lies inside all three lens discs) */
function calcShown(s){return inLens(s,0,s.T[0],s.T[1])&&inLens(s,1,s.T[0],s.T[1])&&inLens(s,2,s.T[0],s.T[1])}
/* the places of the third way and of the people for the wave (Wave II: one of four, never the same twice in a row) */
function pickT(s){const w=WAVES[s.st];let T;
  if(s.st===1){let i=Math.floor(rnd(s)*(s.tIdx<0?4:3));if(s.tIdx>=0&&i>=s.tIdx)i++;s.tIdx=i;T=w.c[i]}else T=w.T;
  s.T=T;const sg=T[0]<180?1:-1,off=s.st===2?OFF3:OFFL;for(let k=0;k<3;k++){s.pp[k][0]=T[0]+sg*off[k][0];s.pp[k][1]=T[1]+off[k][1]}}
function setWave(s,n){s.st=n;s.stT=0;s.mode="run";s.modeT=0;s.tt=0;s.tp=START;s.tp0=START;s.solved=false;s.ok=0;s.sv=0;s.kh=-1;s.padH=false;s.tIdx=-1;s.tries=0;s.shown=false;s.twA=0;s.ovL=0;s.tc=null;pickT(s)}
function toRest(s,glide){for(let i=0;i<3;i++){s.gx[i]=s.lx[i];s.gy[i]=s.ly[i];if(!glide){s.lx[i]=LREST[i][0];s.ly[i]=LREST[i][1]}}s.gl=glide?1e-4:0}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setWave(s,n);toRest(s,true)} /* stageUp (page) shows the banner and the wave line; a boss round gives no artifact */
/* ---- THE DRAG THE THIRD WAVE COPIES FROM web.js: press() picks up the nearest free lens in reach; the held lens follows the finger with its offset and a lift; drop() lets go ---- */
function press(s,x,y,pad){
  if(calcShown(s)&&dist(x,y,s.T[0],s.T[1])<=TAPR){tapThird(s);return} /* the tap (Speakers' Corner): the third way, when it shows */
  let b=-1,bd=(pad?LR:GRAB)+1e-6;
  if(!(s.gl>0))for(let i=0;i<3;i++){const d=dist(s.lx[i],s.ly[i],x,y);if(d<bd){bd=d;b=i}}
  if(b>=0){s.kh=b;s.padH=!!pad;s.ko[0]=pad?0:s.lx[b]-x;s.ko[1]=pad?0:s.ly[b]-y-LIFT;if(pad){s.cx=s.lx[b];s.cy=s.ly[b]}s.moves++;snd("slide");pushFx(s,["pick",s.lx[b],s.ly[b],b]);return}
  s.misses++;snd("tick");pushFx(s,["miss",x,y,0])}
function drop(s){const k=s.kh;if(k<0)return;s.kh=-1;s.padH=false;snd("drop");pushFx(s,["drop",s.lx[k],s.ly[k],k])}
/* the third way is tapped: the wave is solved; the train goes on (a polite stop in Waves I and II, the last car onto the siding in Wave III) */
function tapThird(s){if(s.solved)return;s.solved=true;s.ok=SOLVET[s.st];s.sv=0;s.tp0=s.tp;s.kh=-1;s.padH=false;s.taps++;snd(["bell","lamp","switch"][s.st]);pushFx(s,["third",s.T[0],s.T[1],s.st]);
  if(typeof miniSay==="function"&&typeof MS!=="undefined"&&MS&&MS.s===s)miniSay(SOLVE[s.st],0)}
/* overlaps: pairs of lens discs that touch, and the common region of all three (its centre s.tc, or null) */
function evalOv(s){let any=false,sx=0,sy=0,c=0;const X=s.lx,Y=s.ly;
  const cx=(X[0]+X[1]+X[2])/3,cy=(Y[0]+Y[1]+Y[2])/3;
  if(inLens(s,0,cx,cy)&&inLens(s,1,cx,cy)&&inLens(s,2,cx,cy)){sx+=cx;sy+=cy;c++}
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const d=dist(X[i],Y[i],X[j],Y[j]);if(d<2*LR){any=true;if(d<1e-6)continue;const mx=(X[i]+X[j])/2,my=(Y[i]+Y[j])/2,h=Math.sqrt(LR*LR-d*d/4),nx=-(Y[j]-Y[i])/d,ny=(X[j]-X[i])/d,k=3-i-j;
    for(let q=-1;q<=1;q+=2){const px=mx+nx*h*q,py=my+ny*h*q;if(dist(px,py,X[k],Y[k])<=LR+.01){sx+=px;sy+=py;c++}}}}
  s.tc=c>0?[sx/c,sy/c]:null;const lv=s.tc?3:any?2:0;
  if(lv>s.ovL&&!s.solved&&!(s.gl>0)){if(lv===3){snd("three");pushFx(s,["three",s.tc[0],s.tc[1],0])}else{snd("two");pushFx(s,["two",(X[0]+X[1]+X[2])/3,(Y[0]+Y[1]+Y[2])/3,0])}}
  s.ovL=lv;s.shown=calcShown(s)}
function step(s,dt,inp){if(s.won)return"win";inp=inp||{};s.gt+=dt;s.stT+=dt;
  if(!s.said){s.said=1;if(typeof miniSay==="function"&&typeof MS!=="undefined"&&MS&&MS.s===s&&MS.mode==="play")miniSay(LINES[0],1500)} /* Wave I's line (the page shows the others on each wave change) */
  /* input first. Touch: a press on the third way (when it shows) taps it, else picks up the nearest lens; the lens follows the finger until release. Pad: arrows move a cursor, A picks up or drops (or taps), B drops */
  if(!s.solved){
    let mx=inp.dx||0,my=inp.dy||0;const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
    if(mx||my){s.cOn=1;s.cx=cl(s.cx+mx*CV*dt,16,344);s.cy=cl(s.cy+my*CV*dt,52,650)}
    if(inp.lTap){s.cOn=1;s.cx=cl(s.cx-10,16,344)}if(inp.rTap){s.cOn=1;s.cx=cl(s.cx+10,16,344)}if(inp.uTap){s.cOn=1;s.cy=cl(s.cy-10,52,650)}if(inp.dTap){s.cOn=1;s.cy=cl(s.cy+10,52,650)}
    for(const tp of inp.taps||[]){if(!tp||!isFinite(tp.x)||!isFinite(tp.y)||tp.y>THUMB||s.kh>=0)continue;s.cOn=0;press(s,tp.x,tp.y,false)}
    if(inp.aTap){s.cOn=1;if(s.kh>=0)drop(s);else press(s,s.cx,s.cy,true)}
    if(inp.bTap&&s.kh>=0){s.cOn=1;drop(s)}
    const k=s.kh;if(k>=0){let tx,ty;
      if(s.padH){tx=s.cx;ty=s.cy}else if(inp.down&&isFinite(inp.down.x)&&isFinite(inp.down.y)){tx=inp.down.x+s.ko[0];ty=inp.down.y+s.ko[1]}else{tx=s.lx[k];ty=s.ly[k]}
      s.lx[k]=cl(tx,KREG[0],KREG[2]);s.ly[k]=cl(ty,KREG[1],KREG[3]);
      if(!s.padH&&((inp.ups&&inp.ups.length)||!inp.down))drop(s)}
  }else if(s.kh>=0){s.kh=-1;s.padH=false}
  /* lenses glide back to the tray at a new wave */
  if(s.gl>0){s.gl+=dt/BACK;const e=eio(Math.min(1,s.gl));for(let i=0;i<3;i++){s.lx[i]=lerp(s.gx[i],LREST[i][0],e);s.ly[i]=lerp(s.gy[i],LREST[i][1],e)}if(s.gl>=1){s.gl=0;for(let i=0;i<3;i++){s.lx[i]=LREST[i][0];s.ly[i]=LREST[i][1]}}}
  evalOv(s);
  s.twA=cl(s.twA+((s.shown||s.solved)?1:-1)*dt*4,0,1);
  s.gr+=dt*(rmOn(s)?.12:.5)*(1-.12*s.done)*(s.won?0:1);
  const eT=EYEA[Math.min(3,s.done+(s.solved?1:0))];s.eyes+=cl(eT-s.eyes,-dt*.5,dt*.5);
  /* the third way is tapped: the train goes on, then the next wave (or the win) */
  if(s.solved){s.ok-=dt;s.sv=cl(1-s.ok/SOLVET[s.st],0,1);
    if(s.ok<=0){s.done++;if(s.done>=3){s.won=true;snd("grind");return"win"}goStage(s,s.done)}
    return}
  /* the train: 30 s from the fog line to its polite stop; if the time runs out it stops (soft brake, steam), backs into the fog, and the scene repeats (lens places kept; the lamp moves in Wave II) */
  if(s.mode==="run"){s.tt+=dt;s.tp=START+(STOP-START)*cl(s.tt/TRAVEL,0,1);if(s.tt>=TRAVEL){s.mode="stop";s.modeT=0;s.tries++;snd("brake");pushFx(s,["brake",180,s.tp,0]);if(typeof miniTry==="function")miniTry()}}
  else if(s.mode==="stop"){s.modeT+=dt;if(s.modeT>=2.4){s.mode="back";s.modeT=0}}
  else{s.modeT+=dt;s.tp=Math.max(START,s.tp-24*dt);if(s.tp<=START){s.mode="run";s.tt=0;s.tp=START;if(s.st===1)pickT(s);s.shown=calcShown(s)}}}

PAINT.game({id:"boss_b4",who:"b4",land:"l4",title:"The Three Lenses",boss:"b4",nofl:true,
  setup:["The Engine offers two tracks and calls it a choice. Look through every lens first."],
  how:"Drag the three lenses over the scene. Where they all overlap, a third way appears: tap it.",
  goal:"Overlap the three lenses to find the third way.",
  ctl:"Drag the lenses; tap the third way (arrows, Z picks up and taps).",
  stages:["The Late Delivery","The Broken Promise","Waiting for Each Other"],
  lines:LINES,
  win:"Three lenses, one clear view. The Engine’s gears grind and slow.",
  walk:["You look again, and a third way appears.","You look again, and a third way appears.","You look again, and a third way appears."],
  art:ART,
  init(s){PLAYN++;Object.assign(s,{gt:0,seed:4217+PLAYN*7919,fx:[],st:0,stT:0,lx:[LREST[0][0],LREST[1][0],LREST[2][0]],ly:[LREST[0][1],LREST[1][1],LREST[2][1]],gx:[0,0,0],gy:[0,0,0],gl:0,kh:-1,padH:false,ko:[0,0],cx:180,cy:450,cOn:0,
    T:[0,0],tIdx:-1,pp:[[0,0],[0,0],[0,0]],shown:false,twA:0,solved:false,ok:0,sv:0,mode:"run",modeT:0,tt:0,tp:START,tp0:START,done:0,tries:0,moves:0,taps:0,misses:0,ovL:0,tc:null,eyes:1,gr:0,winT:0,said:0,won:false,A:null});
    setWave(s,0)},
  toStage(s,n){goStage(s,n);s.done=n;s.eyes=EYEA[Math.min(3,n)];toRest(s,false)},
  step,
  rate(){return 1}, /* a boss round gives no lanterns */
  /* auto: drags each lens to a spot round the third way's place (the three discs then overlap on it), waits for it to show, taps it. One touch at a time. */
  auto(s,inp){if(s.solved||s.won||s.gl>0||s.mode!=="run")return;const A=s.A||(s.A={k:-1,f:0,next:0,fx:0,fy:0,tx:0,ty:0,w:0,n:-1});
    if(A.k>=0){A.f++;const p=A.f/22;if(p<=1)P.autoDrag(inp,{x:A.fx,y:A.fy},{x:A.tx,y:A.ty},p);else{P.autoDrag(inp,{x:A.fx,y:A.fy},{x:A.tx,y:A.ty},1.5);A.k=-1;A.next=s.t+.35}return}
    if(s.t<A.next)return;
    if(s.shown){if(s.t>=A.next+.3)P.autoTap(inp,s.T[0],s.T[1]);return}
    const ang=[-150,-30,90];for(let k=0;k<3;k++){const tx=s.T[0]+20*Math.cos(ang[k]*Math.PI/180),ty=s.T[1]+20*Math.sin(ang[k]*Math.PI/180);
      if(dist(s.lx[k],s.ly[k],tx,ty)<8||inLens(s,k,s.T[0],s.T[1])&&dist(s.lx[k],s.ly[k],s.T[0],s.T[1])<LR-6)continue;
      A.k=k;A.f=0;A.fx=s.lx[k];A.fy=s.ly[k];A.tx=tx;A.ty=ty+LIFT;P.autoTap(inp,A.fx,A.fy);inp.down={x:A.fx,y:A.fy};inp.ups=[];return}},
  T:{WAVES,TRK,OFFL,OFF3,LR,LREST,KREG,press,drop,calcShown,evalOv,pickT,setWave,PEOPLE_Y},

  /* ---------- view ---------- */
  build(s){const V={T:{},fg:[],pe:[],fb:[],ln:[],gs:[]};s.V=V;P.world.sortableChildren=true;const ART_ON=!!P.tex("back");V.art=ART_ON;V.atl=!!P.tex("atl");
    V.scene=P.scene({land:"l4",layers:[{key:"back",depth:.15}],fallback:{sky:["#101a36","#4a4a62"]}});
    for(const L of V.scene.layers){const n=L.node;if(!n)continue;n.width=COVER[2];n.height=COVER[3];n.x=COVER[0];n.y=COVER[1];if(!ART_ON&&L.c)L.c.visible=false}
    V.grade=P.grade&&P.grade("l4");P.vignette&&P.vignette({strength:.3});V.bloom=P.bloom&&P.bloom({strength:.4});
    if(!ART_ON){V.bk=P.sprite(T(V,"back"),{x:COVER[0]+COVER[2]/2,y:COVER[1]+COVER[3]/2,w:COVER[2],h:COVER[3],parent:P.world});V.bk.zIndex=-700}
    V.key=P.light({x:20,y:330,r:280,color:0xFFD9A0,intensity:.2,flicker:.15});
    /* the Engine: a puppet of rigid parts (body, eyes, gears, beam, two pans) */
    const ec=V.ec=new PIXI.Container();ec.zIndex=-600;P.world.addChild(ec);
    const bz=sz(V,"engine_body");V.body=P.sprite(atx(V,"engine_body"),{x:ENG[0],y:ENG[1],ay:1,w:bz[0],h:bz[1],parent:ec});
    V.gears=GEARS.map(g=>P.sprite(atx(V,"gear"),{x:g[0],y:g[1],w:g[2]*2,h:g[2]*2,parent:ec}));
    const ez=sz(V,"eyes");V.eyes=P.sprite(atx(V,"eyes"),{x:EYES[0],y:EYES[1],w:ez[0],h:ez[1],parent:ec});V.eyeg=P.sprite(T(V,"glow"),{x:EYES[0],y:EYES[1],w:120,h:60,parent:ec,alpha:.4});V.eyeg.blendMode="add";
    V.eyel=P.light({x:EYES[0],y:EYES[1]+20,r:150,color:0xFF9A3A,intensity:.25});
    V.chain=new PIXI.Graphics();V.chain.zIndex=-595;P.world.addChild(V.chain);
    V.pans=[0,1].map(i=>{const pz=sz(V,"pan"),p=P.sprite(atx(V,"pan"),{x:PANS[i][0],y:PANS[i][1],w:pz[0],h:pz[1],parent:P.world});p.zIndex=-590;return p});
    V.pg=new PIXI.Graphics();V.pg.zIndex=-588;P.world.addChild(V.pg); /* stop icons and the two choice marks on the pans */
    V.fgs={};for(const k of ["aq","kant","ml","wv"])V.fgs[k]=thinker(V,k);
    /* tracks: glow lines and the two choices (a circle on the straight line, a triangle on the right branch) */
    V.tg=new PIXI.Graphics();V.tg.zIndex=-480;P.world.addChild(V.tg);
    /* people (in the fog), the train, the fog, the marks, the third way */
    for(let i=0;i<3;i++){const p=P.sprite(T(V,i===1?"personw":"personm"),{ax:.5,ay:1,w:22,h:36,parent:P.world,alpha:.4});p.zIndex=-440;V.pe.push(p)}
    const tez=sz(V,"train_engine"),tcz=sz(V,"train_car");V.te=P.sprite(atx(V,"train_engine"),{w:tez[0],h:tez[1],parent:P.world,alpha:0});V.tc=P.sprite(atx(V,"train_car"),{w:tcz[0],h:tcz[1],parent:P.world,alpha:0});
    V.te.zIndex=V.atl?-611:-450;V.tc.zIndex=V.atl?-612:-451; /* painted: the train rolls out from behind the Engine's feet */
    V.th=P.sprite(T(V,"glow"),{w:34,h:34,parent:P.world,alpha:0});V.th.blendMode="add";V.th.zIndex=V.atl?-610:-449;V.th.tint=0xFFE9A8;
    for(let i=0;i<FOG.length;i++){const f=P.sprite(T(V,"fog"),{x:FOG[i][0],y:FOG[i][1],w:FOG[i][2]*2.6,h:FOG[i][2]*1.6,parent:P.world,alpha:.5});f.zIndex=-300;V.fb.push(f)}
    V.mk=new PIXI.Graphics();V.mk.zIndex=-200;P.world.addChild(V.mk);
    V.tw=new PIXI.Container();V.tw.zIndex=-190;P.world.addChild(V.tw);
    V.twg=P.sprite(T(V,"glow"),{w:110,h:110,parent:V.tw,alpha:0});V.twg.blendMode="add";V.twg.tint=0xFFE9A0;
    const bsz=sz(V,"bell"),lsz=sz(V,"signal_lamp"),ssz=sz(V,"switch");V.twb=P.sprite(atx(V,"bell"),{w:bsz[0],h:bsz[1],parent:V.tw});V.twl=P.sprite(atx(V,"signal_lamp"),{w:lsz[0],h:lsz[1],parent:V.tw});V.tws=P.sprite(atx(V,"switch"),{w:ssz[0],h:ssz[1],parent:V.tw});
    V.tl=P.light({x:124,y:404,r:10,color:0xFFE9A0,intensity:0});
    V.sfx=new PIXI.Graphics();V.sfx.zIndex=-185;V.sfx.blendMode="add";P.world.addChild(V.sfx);
    /* the Wanderer watches from the tray's foot, back to us */
    const art=!!P.tex("wup");V.lant=art?LANT_A:LANT_S;
    V.figs=new PIXI.Container();V.figs.zIndex=10;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    V.hero=P.frames({tex:"wup",cols:WUP[0],rows:WUP[1],count:WUP[2],fps:WUP[3],anchor:[.5,1],clips:{idle:[0,0],walk:[0,3]},style:{kind:"wanderer",height:90}},{x:WAND[0],y:WAND[1],scale:art?.47:1,parent:V.figs});
    V.shadow=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.45});
    V.lamp=P.light({r:70,color:GOLD,intensity:.4,flicker:.25});
    /* the three lenses: shadow, tinted glass, painted rim; a soft light each */
    for(let i=0;i<3;i++){const c=new PIXI.Container();c.zIndex=30+i;P.world.addChild(c);
      const sh=P.sprite(T(V,"glow"),{x:6,y:12,w:LR*2.4,h:LR*2.4,parent:c,alpha:.25});sh.tint=0x000000;
      const gl=new PIXI.Graphics();c.addChild(gl);const lr=R["lens_"+["gold","silver","bronze"][i]],rim=V.atl?P.sprite(P.frameTex("atl",lr),{ax:LENSC[i][0]/(lr[2]/2),ay:LENSC[i][1]/(lr[3]/2),w:lr[2]/2,h:lr[3]/2,parent:c}):P.sprite(T(V,"lens"+i),{w:(LR+2)*2,h:(LR+2)*2,parent:c});
      const halo=P.sprite(T(V,"glow"),{w:LR*3,h:LR*3,parent:c,alpha:.2});halo.blendMode="add";halo.tint=LC[i];
      V.ln.push({c,gl,rim,halo,lt:P.light({x:LREST[i][0],y:LREST[i][1],r:70,color:LC[i],intensity:.2})})}
    V.ov=new PIXI.Graphics();V.ov.zIndex=26;V.ov.blendMode="add";P.world.addChild(V.ov);
    V.og=P.sprite(T(V,"glow"),{w:120,h:120,parent:P.world,alpha:0});V.og.zIndex=27;V.og.blendMode="add";V.og.tint=0xFFFFFF;
    V.cu=new PIXI.Graphics();V.cu.zIndex=70;P.world.addChild(V.cu);
    V.bg=new PIXI.Graphics();V.bg.zIndex=80;V.bg.blendMode="add";P.world.addChild(V.bg);
    V.sun=P.sprite(T(V,"glow"),{x:180,y:340,w:420,h:420,parent:P.world,alpha:0});V.sun.zIndex=-650;V.sun.blendMode="add";V.sun.tint=0xFFC878;
    V.dawn=P.sprite(T(V,"dawn"),{x:W/2,y:H/2,w:W+40,h:H+40,parent:P.world,alpha:0});V.dawn.zIndex=85;V.dawn.blendMode="add";
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:180,tx:180,y:390,ty:390,k:3,zoom:1});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,tt=s.gt||0,won=s.won,wk=won?(s.winT||0):0;
    P.camTo(180,390);
    const solved=s.solved||won,sv=won?1:s.sv;
    /* the Engine: gears turn, eyes glow (dim a little after each wave), the pans swing a little and level when solved */
    for(let i=0;i<GEARS.length;i++)V.gears[i].rotation=s.gr*GEARS[i][3]*(i?1.7:1)+i*.4;
    const ea=s.eyes*(rm?1:.93+.07*Math.sin(tt*2.3));V.eyes.alpha=ea;V.eyeg.alpha=.4*ea;V.eyel.set({intensity:.25*ea});
    V.body.tint=0xFFFFFF;
    const sw=rm||solved?0:Math.sin(tt*.8);for(let i=0;i<2;i++){const p=V.pans[i],dy=sw*(i?-1:1)*2;p.y=PANS[i][1]+dy;p.rotation=sw*(i?-1:1)*.03}
    const ch=V.chain;ch.clear();
    const BS=V.atl?[[PANS[0][0],BEAMY,SOCK[0][0],SOCK[0][1]],[SOCK[1][0],SOCK[1][1],PANS[1][0],BEAMY]]:[[PANS[0][0],BEAMY,PANS[1][0],BEAMY]];
    for(const b of BS){ch.moveTo(b[0],b[1]).lineTo(b[2],b[3]).stroke({width:4,color:LEAD,alpha:.7});ch.moveTo(b[0],b[1]).lineTo(b[2],b[3]).stroke({width:2,color:0xB8743A,alpha:.9})}
    for(let i=0;i<2;i++){const px=PANS[i][0],pn=V.pans[i],py=V.atl?pn.y-pn.height/2+3:pn.y-8,tops=V.atl?[[-25,0],[0,4],[26,0]]:[[-30,0],[30,0]];for(const t of tops){ch.moveTo(px,BEAMY).lineTo(px+t[0],py+t[1]).stroke({width:2.6,color:LEAD,alpha:.6});ch.moveTo(px,BEAMY).lineTo(px+t[0],py+t[1]).stroke({width:1.2,color:0xE0A040,alpha:.7})}ch.circle(px,BEAMY,4).fill({color:0xE0A040}).stroke({width:1.2,color:LEAD})}
    /* the pans: what waits at each end (an icon) and who stands there (a thinker, idle only), and the two choices marked */
    const pg=V.pg;pg.clear();const pu=rm?.8:.8+.2*Math.sin(tt*2);
    for(let i=0;i<2;i++){icon(pg,ICONS[s.st][i],ICONP[i][0],V.pans[i].y-6);const mx=PANS[i][0]+(i?-22:22),my=V.pans[i].y+4,col=i?0xC9A6FF:0x7FE3E0;
      pg.circle(mx,my,9).fill({color:col,alpha:.25*pu});if(i===0)pg.circle(mx,my,4.4).stroke({width:2.6,color:LEAD,alpha:.9}).stroke({width:1.3,color:col});
      else{pg.poly([mx,my-5,mx+4.6,my+3.4,mx-4.6,my+3.4]).stroke({width:2.6,color:LEAD,alpha:.9});pg.poly([mx,my-5,mx+4.6,my+3.4,mx-4.6,my+3.4]).stroke({width:1.3,color:col})}}
    for(const k in V.fgs)V.fgs[k].c.visible=false;
    for(let i=0;i<2;i++){const f=V.fgs[SIDES[s.st][i]];f.c.visible=true;f.c.x=FIGF[i][0];f.c.y=V.pans[i].y+FIGF[i][1]-PANS[i][1];f.face(i?-1:1)}
    /* the tracks: a soft glow on the two choices, line lights when solved */
    const tg=V.tg;tg.clear();
    for(const k of ["straight","right"]){const pl=TRK[k];tg.moveTo(pl[0][0],pl[0][1]);for(let i=1;i<pl.length;i++)tg.lineTo(pl[i][0],pl[i][1]);tg.stroke({width:10,color:k==="straight"?0x7FE3E0:0xC9A6FF,alpha:.08*pu})}
    if(solved){const u=cl(sv*1.6,0,1);for(const k of ["main","straight","right","siding"]){const pl=TRK[k];if(k==="siding"&&s.st!==2)continue;tg.moveTo(pl[0][0],pl[0][1]);const n=pl.length;for(let i=1;i<n;i++){const a=cl(u*(n-1)-(i-1),0,1);tg.lineTo(lerp(pl[i-1][0],pl[i][0],a),lerp(pl[i-1][1],pl[i][1],a))}tg.stroke({width:5,color:0xFFE9A0,alpha:.5*(won?1-cl(wk,0,1)*.5:1)})}}
    /* people: faint in the fog, clear under a lens; marks per lens: gold glows over people, silver threads between them, bronze warm lines toward where they depend on each other */
    const mk=V.mk;mk.clear();let maxc=0;
    const cv=(i,x,y)=>solved?1:cvr(s,i,x,y);
    for(let k=0;k<3;k++){const p=s.pp[k],pe=V.pe[k],y=p[1]-PEOPLE_Y;pe.x=p[0];pe.y=p[1];const c0=cv(0,p[0],y),c1=cv(1,p[0],y),c2=cv(2,p[0],y),cm=Math.max(c0,c1,c2);maxc=Math.max(maxc,cm);pe.alpha=.34+.6*cm;
      if(c0>0){mk.circle(p[0],y,26).fill({color:LC[0],alpha:.16*c0});mk.circle(p[0],y,15).fill({color:LC[0],alpha:.3*c0});mk.circle(p[0],y,15).stroke({width:1.5,color:0xFFE9A8,alpha:.7*c0});
        if(k!==2){mk.circle(p[0]-6,y-26,2.6).fill({color:0xFFE9A8,alpha:.9*c0});mk.circle(p[0]+2,y-30,2.6).fill({color:0xFFE9A8,alpha:.9*c0});mk.circle(p[0]+9,y-25,2.6).fill({color:0xFFE9A8,alpha:.9*c0})}}
      if(c1>0)mk.circle(p[0],y,4).fill({color:LC[1],alpha:.9*c1}).stroke({width:1,color:LEAD,alpha:.6*c1})}
    const sg=6;
    for(const pr of [[0,1],[1,2],[0,2]]){const a=s.pp[pr[0]],b=s.pp[pr[1]];for(let i=0;i<sg;i++){const u0=i/sg,u1=(i+1)/sg,x0=lerp(a[0],b[0],u0),y0=lerp(a[1],b[1],u0)-PEOPLE_Y,x1=lerp(a[0],b[0],u1),y1=lerp(a[1],b[1],u1)-PEOPLE_Y,al=cv(1,(x0+x1)/2,(y0+y1)/2);
      if(al>0){mk.moveTo(x0,y0).lineTo(x1,y1).stroke({width:3.6,color:LEAD,alpha:.5*al});mk.moveTo(x0,y0).lineTo(x1,y1).stroke({width:1.8,color:LC[1],alpha:.95*al})}}}
    for(let k=0;k<3;k++){const a=s.pp[k],dx=s.T[0]-a[0],dy=s.T[1]-a[1],dl=Math.hypot(dx,dy)||1,ex=s.T[0]-dx/dl*26,ey=s.T[1]-dy/dl*26;
      for(let i=0;i<sg;i++){if(i%2)continue;const u0=i/sg,u1=(i+1)/sg,x0=lerp(a[0],ex,u0),y0=lerp(a[1]-PEOPLE_Y,ey,u0),x1=lerp(a[0],ex,u1),y1=lerp(a[1]-PEOPLE_Y,ey,u1),al=cv(2,(x0+x1)/2,(y0+y1)/2);
        if(al>0){mk.moveTo(x0,y0).lineTo(x1,y1).stroke({width:4,color:LEAD,alpha:.5*al});mk.moveTo(x0,y0).lineTo(x1,y1).stroke({width:2.2,color:LC[2],alpha:.95*al})}}
      const ae=cv(2,ex,ey);if(ae>0)mk.circle(ex,ey,3.4).fill({color:0xF0709A,alpha:.85*ae}).stroke({width:1,color:LEAD,alpha:.6*ae})}
    /* the train: it comes out of the fog; the last car rolls onto the siding in Wave III */
    trainPose(s,sv,solved);const te=V.te,tc=V.tc;
    te.x=_tp.ex;te.y=_tp.ey;te.rotation=_tp.er;te.alpha=_tp.ea;tc.x=_tp.cx;tc.y=_tp.cy;tc.rotation=_tp.cr;tc.alpha=_tp.ca;
    const bl=s.mode==="stop"&&!rm?(Math.floor(tt*2.6)%2?.35:1):1;V.th.x=_tp.ex;V.th.y=_tp.ey+TE[1]/2;V.th.alpha=.75*_tp.ea*bl;
    /* the fog: thins under each lens, clears where they overlap, drifts a little */
    for(let i=0;i<FOG.length;i++){const f=FOG[i],b=V.fb[i];let c=0;for(let q=0;q<3;q++){const d=dist(f[0],f[1],s.lx[q],s.ly[q]);c+=cl((LR+f[2]*.55-d)/(f[2]*.8),0,1)}
      b.alpha=cl(.62-.28*c,0,.62)*(solved?1-.7*sv:1)*(won?1-cl(wk,0,1):1);b.x=f[0]+(rm?0:Math.sin(tt*.2+i*1.7)*7);b.y=f[1]+(rm?0:Math.sin(tt*.15+i)*3)}
    /* the third way: hidden until all three lenses overlap on it; then it shimmers; tapped, it rings, glows or clacks */
    const twA=cl(s.twA,0,1),tw=V.tw;tw.x=s.T[0];tw.y=s.T[1];tw.visible=twA>.01;
    V.twb.visible=s.st===0;V.twl.visible=s.st===1;V.tws.visible=s.st===2;
    const pz=rm?.7:.55+.35*Math.sin(tt*5),ob=s.st===0?V.twb:s.st===1?V.twl:V.tws;
    tw.alpha=twA;ob.rotation=0;if(s.st===0&&!rm)ob.rotation=solved?Math.sin(tt*16)*.3*(1-sv):Math.sin(tt*4)*.1;else if(s.st===2)ob.rotation=solved?-.55:0;
    V.twg.alpha=(.5*pz+(solved?.4:0))*twA;V.twg.width=V.twg.height=90+(solved?30*sv:0);
    V.tl.set({x:s.T[0],y:s.T[1],r:90,intensity:.5*twA*(.7+.3*pz)});
    const sf=V.sfx;sf.clear();if(solved){for(let i=0;i<3;i++){const uu=cl(sv*1.4-i*.18,0,1);if(uu>0&&uu<1)sf.circle(s.T[0],s.T[1],8+uu*60).stroke({width:2,color:0xFFE9A0,alpha:.6*(1-uu)})}}
    /* the lenses: glass tint, rim, glow; held one lifts a little */
    const gcl=V.ln;for(let i=0;i<3;i++){const o=gcl[i],held=s.kh===i,x=s.lx[i],y=s.ly[i];o.c.position.set(x,y);o.c.scale.set(held?1.07:1);
      o.gl.clear();o.gl.circle(0,0,LR).fill({color:LC[i],alpha:V.atl?(held?.3:.2):(held?.2:.13)});o.gl.circle(0,0,LR).stroke({width:1.5,color:LC[i],alpha:held?.9:.5});
      o.halo.alpha=held?.5:.2+(rm?0:.04*Math.sin(tt*2+i));o.lt.set({x,y,r:80,intensity:held?.55:.22})}
    /* overlap tint: each pair's lens-shaped common area; where all three meet it is brightest, with a glow */
    const ov=V.ov;ov.clear();
    for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const n=lensPoly(s.lx[i],s.ly[i],s.lx[j],s.ly[j]);if(n>0){const col=mixc(LC[i],LC[j]);ov.poly(_pl,true).fill({color:col,alpha:.2});}}
    V.og.visible=!!s.tc;if(s.tc){V.og.x=s.tc[0];V.og.y=s.tc[1];V.og.alpha=(.32+(rm?0:.08*Math.sin(tt*5)))*(solved?1:1);V.og.width=V.og.height=70+(s.shown?30:0)}
    /* the pad's cursor */
    const cu=V.cu;cu.clear();if(s.cOn&&!solved){cu.circle(s.cx,s.cy,16).stroke({width:4,color:LEAD,alpha:.6});cu.circle(s.cx,s.cy,16).stroke({width:2,color:GOLD});cu.poly([s.cx-6,s.cy-26,s.cx+6,s.cy-26,s.cx,s.cy-18]).fill({color:GOLD}).stroke({width:1.5,color:LEAD})}
    /* the Wanderer */
    V.hero.c.position.set(WAND[0],WAND[1]);V.hero.play("idle");const L={x:WAND[0]+V.lant[0],y:WAND[1]+V.lant[1]};V.lamp.set({x:L.x,y:L.y,intensity:.4*(V.art?.7:1),r:70});
    if(won)bloomLook(s,V,wk);else{V.bg.clear();V.dawn.alpha=0;V.sun.alpha=0}
    for(const e of s.fx)fxEvent(V,s,e);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;s.winT=(P.rm||s.rm)?1:k;s.won=true;this.view(s,t)},
  release(){}});

/* ---------- view helpers ---------- */
const _tp={ex:0,ey:0,er:0,ea:0,cx:0,cy:0,cr:0,ca:0};
function plen(P3){let d=0;for(let i=1;i<P3.length;i++)d+=dist(P3[i][0],P3[i][1],P3[i-1][0],P3[i-1][1]);return d}
/* the point and heading at distance d along a polyline (scratch array _pa) */
function pat(P3,d){for(let i=1;i<P3.length;i++){const l=dist(P3[i][0],P3[i][1],P3[i-1][0],P3[i-1][1]);if(d<=l||i===P3.length-1){const u=cl(d/(l||1),0,1);_pa[0]=lerp(P3[i-1][0],P3[i][0],u);_pa[1]=lerp(P3[i-1][1],P3[i][1],u);_pa[2]=Math.atan2(P3[i][1]-P3[i-1][1],P3[i][0]-P3[i-1][0]);return _pa}d-=l}_pa[0]=P3[P3.length-1][0];_pa[1]=P3[P3.length-1][1];_pa[2]=Math.PI/2;return _pa}
const CARL=plen(CARP),ENGL=plen(ENGP);
/* the train's pose: engine front at s.tp; when solved it goes on (Waves I, II: to GLIDE; Wave III: the engine along the right branch, the last car onto the siding) */
function trainPose(s,sv,solved){const o=_tp;let fe=s.tp;
  const fade=f=>cl((f-FOGY)/30,0,1);
  if(!solved||s.st<2){if(solved)fe=lerp(s.tp0,GLIDE,eo(sv));o.ex=180;o.ey=fe-TE[1]/2;o.er=0;o.ea=fade(fe);o.cx=180;o.cy=fe-TE[1]-TG-TC[1]/2;o.cr=0;o.ca=fade(fe-TE[1]-TG)}
  else{const e=eo(cl(sv/.8,0,1)),de0=Math.max(0,s.tp0-TE[1]/2-100),de=lerp(de0,ENGL-4,e),a=pat(ENGP,de);o.ex=a[0];o.ey=a[1];o.er=a[2]-Math.PI/2;o.ea=fade(a[1]+TE[1]/2);
    const d0=Math.max(0,s.tp0-TE[1]-TG-TC[1]/2-100),dc=lerp(d0,CARL,eo(cl((sv-.1)/.9,0,1))),b=pat(CARP,dc);o.cx=b[0];o.cy=b[1];o.cr=b[2]-Math.PI/2;o.ca=fade(b[1]+TC[1]/2)}}
/* how much a lens covers the point (x,y): 0 outside, 1 well inside, soft at the rim */
function cvr(s,i,x,y){const d=dist(x,y,s.lx[i],s.ly[i]);return d>=LR+6?0:d<=LR-4?1:(LR+6-d)/10}
/* the common area of two lens discs as a polygon in _pl (returns the number of points, 0 if they do not touch) */
function lensPoly(ax,ay,bx,by){const d=dist(ax,ay,bx,by);if(d>=2*LR||d<1e-6)return 0;const th=Math.atan2(by-ay,bx-ax),hf=Math.acos(d/(2*LR)),n=10;let q=0;
  for(let i=0;i<=n;i++){const a=th-hf+2*hf*i/n;_pl[q++]=ax+Math.cos(a)*LR;_pl[q++]=ay+Math.sin(a)*LR}
  for(let i=0;i<=n;i++){const a=th+Math.PI-hf+2*hf*i/n;_pl[q++]=bx+Math.cos(a)*LR;_pl[q++]=by+Math.sin(a)*LR}return q/2}
const mixc=(a,b)=>(((a>>16&255)+(b>>16&255))>>1)<<16|(((a>>8&255)+(b>>8&255))>>1)<<8|(((a&255)+(b&255))>>1);
function fxEvent(V,s,e){if(!P.burst)return;const rm=P.rm||!!s.rm,x=e[1],y=e[2],k=e[0];
  if(k==="pick"){P.pulse(x,y,{color:LC[e[3]],r:60,dur:.45})}
  else if(k==="drop"){P.pulse(x,y,{color:LC[e[3]],r:50,dur:.4});if(!rm)P.burst(x,y+30,{preset:"dust",n:4,color:0xEDE6DA})}
  else if(k==="miss"){P.pulse(x,y,{color:0xEDE6DA,r:22,dur:.25})}
  else if(k==="two"){P.pulse(x,y,{color:0xFFE9A8,r:70,dur:.6})}
  else if(k==="three"){P.pulse(x,y,{color:0xFFFFFF,r:90,dur:.8});if(!rm)P.burst(x,y,{preset:"sparks",n:8,color:0xFFF1C8})}
  else if(k==="third"){P.pulse(x,y,{color:0xFFE9A0,r:100,dur:.9});if(!rm)P.burst(x,y,{preset:"sparks",n:14,color:GOLD})}
  else if(k==="brake"){P.pulse(x,y,{color:0xEDE6DA,r:46,dur:.7});if(!rm)P.burst(x,y,{preset:"dust",n:10,color:0xEDE6DA})}}
/* bloom 3 s: three beams from the lenses meet in one white point at the Engine's chest, the gears grind and stop, the eyes go dark, the fog clears, dawn rises; Reduce Motion: a still of the last frame */
function bloomLook(s,V,k){const rm=P.rm||!!s.rm,e=rm?1:eo(k),g=V.bg;g.clear();
  const b=rm?1:eo(cl(k/.45,0,1)),w=rm?1:eo(cl((k-.35)/.4,0,1));
  for(let i=0;i<3;i++){const x=s.lx[i],y=s.ly[i],ex=lerp(x,CHEST[0],b),ey=lerp(y,CHEST[1],b);g.moveTo(x,y).lineTo(ex,ey).stroke({width:9,color:LC[i],alpha:.35*(1-.4*w)});g.moveTo(x,y).lineTo(ex,ey).stroke({width:3.5,color:0xFFFFFF,alpha:.7*(1-.4*w)})}
  if(w>0){g.circle(CHEST[0],CHEST[1],8+22*w).fill({color:0xFFFFFF,alpha:.5*w});g.circle(CHEST[0],CHEST[1],4+8*w).fill({color:0xFFFFFF,alpha:.95*w})}
  const ex=rm?0:.375*(1-Math.pow(1-cl(k,0,1),4)); /* the turn eases out to a halt (the integral of the slowing speed) */
  for(let i=0;i<GEARS.length;i++)V.gears[i].rotation=(s.gr+ex)*GEARS[i][3]*(i?1.7:1)+i*.4;
  V.eyes.alpha=s.eyes*(1-.85*e);V.eyeg.alpha=.4*V.eyes.alpha;
  V.dawn.alpha=.5*e;V.sun.alpha=.7*e;V.sun.y=lerp(360,282,e);V.lamp.set({intensity:.4+.4*e,r:100})}
/* a thinker on a pan: painted frames (idle only) or the toolkit's stand-in figure; the Weaver is a faceless hooded figure (never a likeness) */
function thinker(V,k){const f=FIG[k];
  if(k==="wv"&&!P.tex("wv")){const c=new PIXI.Container();c.zIndex=-585;P.world.addChild(c);const sp=P.sprite(weaverTex(V),{ax:.5,ay:.99,w:160*.28,h:220*.28,parent:c});c.visible=false;
    return {c,face(d){sp.scale.x=Math.abs(sp.scale.x)*(d<0?-1:1);return this}}}
  const art=!!P.tex(k),h=P.frames({tex:k,cols:f.cols,rows:1,count:f.cols,fps:1,anchor:[.5,.99],clips:{idle:f.clip},style:{kind:"thinker",height:FIGH,palette:f.pal||{cloak:"#1E2E55",skin:"#E3CDB4",trim:"#EDE6DA"}}},{x:0,y:0,scale:art?f.sc:1,parent:P.world});
  h.c.zIndex=-585;h.c.visible=false;return h}
/* the Weaver on a pan, idle: the same painting as web.js draws her now (cell 0 of its stand-in sheet: a hooded figure seen from behind, no face). One function, easy to swap for the painted sheet "wv" (then FIG.wv.sc and the cell are used instead). */
function weaverTex(V){if(V.T.wvi)return V.T.wvi;const S=P.make("b4-wv",160,220,(c,w,h)=>{const cx=80;let g=c.createLinearGradient(0,40,0,h);g.addColorStop(0,"#2E4478");g.addColorStop(1,"#121C3C");c.fillStyle=g;
  c.beginPath();c.moveTo(cx-18,52);c.quadraticCurveTo(cx-48,130,cx-56,h-6);c.lineTo(cx+56,h-6);c.quadraticCurveTo(cx+48,130,cx+18,52);c.closePath();c.fill();
  c.strokeStyle="#A0612E";c.lineWidth=4;c.beginPath();c.moveTo(cx-56,h-8);c.lineTo(cx+56,h-8);c.stroke();
  c.strokeStyle="rgba(245,198,106,.55)";c.lineWidth=1.4;for(let t=-1;t<=1;t+=2){c.beginPath();c.moveTo(cx+t*30,120);c.quadraticCurveTo(cx+t*44,170,cx+t*38,h-14);c.stroke()}
  c.translate(cx,48);g=c.createLinearGradient(0,-30,0,16);g.addColorStop(0,"#34508A");g.addColorStop(1,"#18244A");c.fillStyle=g;
  c.beginPath();c.moveTo(-24,16);c.quadraticCurveTo(-30,-14,0,-34);c.quadraticCurveTo(30,-14,24,16);c.quadraticCurveTo(0,26,-24,16);c.fill()});return V.T.wvi=S}
/* a stop icon on a pan: what waits at that end (code drawn, small and calm) */
function icon(g,k,x,y){const r=(a,b,w,h,c)=>g.rect(x+a,y+b,w,h).fill({color:c});
  if(k==="stall"){for(let i=0;i<4;i++)r(-8+i*4,-14,4,4,i%2?0xF0E6D0:0xC0503A);r(-8,-10,1.6,10,0x6A4A2A);r(6.4,-10,1.6,10,0x6A4A2A);r(-8,-4,16,4,0x9A7040);r(-4,-8,4,3,0xD8A860);r(1,-8,4,3,0xD8A860)}
  else if(k==="clinic"){r(-8,-12,16,12,0xE8E0D0);g.poly([x-10,y-12,x,y-19,x+10,y-12]).fill({color:0x8A5A4A});r(-1.5,-10,3,8,0x4FB070);r(-4,-7,8,3,0x4FB070)}
  else if(k==="letter"){r(-8,-12,16,11,0xF0E8D0);g.poly([x-8,y-12,x,y-6,x+8,y-12]).stroke({width:1,color:0xB8A880});r(-1.5,-7,4,4,0xC0503A)}
  else if(k==="parcel"){r(-8,-12,16,12,0xB08050);r(-1.5,-12,3,12,0xE8688A);r(-8,-7,16,2,0xE8688A);r(-4,-15,4,3,0xE8688A);r(1,-15,4,3,0xE8688A)}
  else{r(-8,-10,16,10,k==="hut"?0x6A7A9A:0x8A6A5A);g.poly([x-10,y-10,x,y-18,x+10,y-10]).fill({color:k==="hut"?0x3E7A80:0x9A5A3A});r(-2,-7,4,4,0xF5C66A)}}
/* size of a part in units: painted (rect / 2, own aspect) or the stand-in size */
function sz(V,n){const r=R[n];return V.atl&&r?[r[2]/2,r[3]/2]:FB[n]||[64,64]}
/* a part of the Engine or a prop: painted (atl sheet) or its code stand-in */
function atx(V,n){const r=R[n],t=V.atl&&r&&P.frameTex("atl",r);return t||T(V,n)}
/* code-painted stand-ins: soft gradients and translucent layers in the Clockwork City palette */
function T(V,n){if(V.T[n])return V.T[n];const lg=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(a=>g.addColorStop(a[0],a[1]));return g};let tx;
  const rg=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach(a=>g.addColorStop(a[0],a[1]));return g};
  if(n==="glow")tx=P.make("b4-glow",64,64,(c,w)=>{c.fillStyle=rg(c,32,32,0,32,[[0,"rgba(255,255,255,1)"],[.4,"rgba(255,255,255,.45)"],[1,"rgba(255,255,255,0)"]]);c.fillRect(0,0,w,w)});
  else if(n==="fog")tx=P.make("b4-fog",128,80,(c,w,h)=>{c.save();c.translate(64,40);c.scale(1,h/w);c.fillStyle=rg(c,0,0,0,64,[[0,"rgba(176,188,216,.85)"],[.55,"rgba(176,188,216,.4)"],[1,"rgba(176,188,216,0)"]]);c.fillRect(-64,-64,128,128);c.restore()});
  else if(n==="dawn")tx=P.make("b4-dawn",4,128,(c,w,h)=>{c.fillStyle=lg(c,0,0,0,h,[[0,"rgba(255,170,120,0)"],[.5,"rgba(255,190,130,.2)"],[.78,"rgba(255,206,140,.7)"],[1,"rgba(255,230,170,.9)"]]);c.fillRect(0,0,w,h)});
  else if(n==="back")tx=P.make("b4-back",234,416,(c,w,h)=>{c.scale(.5,.5);c.translate(54,26);
    c.fillStyle=lg(c,0,-26,0,FOGY,[[0,"#0f1832"],[.55,"#1f2d54"],[1,"#5a5468"]]);c.fillRect(-54,-26,468,FOGY+26);
    let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
    for(let i=0;i<24;i++){const x=-54+i*20,bh=36+r()*96,bw=18+r()*8;c.fillStyle=`rgba(${20+r()*14|0},${30+r()*16|0},${64+r()*22|0},.92)`;c.fillRect(x,FOGY-bh,bw,bh);
      if(r()<.4){c.beginPath();c.moveTo(x-1,FOGY-bh);c.lineTo(x+bw/2,FOGY-bh-14);c.lineTo(x+bw+1,FOGY-bh);c.fill()}
      for(let j=0;j<4;j++)if(r()<.5){c.fillStyle="rgba(240,190,100,.55)";c.fillRect(x+3+(j%2)*8,FOGY-bh+8+(j>>1)*14,4,6)}}
    for(const q of [[40,170,13],[320,150,12]]){c.fillStyle="#C9B58C";c.beginPath();c.arc(q[0],q[1],q[2],0,7);c.fill();c.strokeStyle="#4A3A20";c.lineWidth=1.4;c.stroke();for(let i=0;i<12;i++){const a=i/12*6.283;c.beginPath();c.moveTo(q[0]+Math.cos(a)*(q[2]-3),q[1]+Math.sin(a)*(q[2]-3));c.lineTo(q[0]+Math.cos(a)*(q[2]-1),q[1]+Math.sin(a)*(q[2]-1));c.stroke()}}
    c.fillStyle=lg(c,0,FOGY,0,806,[[0,"#3a3a4c"],[.4,"#262838"],[1,"#12131e"]]);c.fillRect(-54,FOGY,468,806-FOGY);
    c.fillStyle=rg(c,20,420,0,320,[[0,"rgba(224,160,64,.2)"],[1,"rgba(224,160,64,0)"]]);c.fillRect(-54,FOGY,468,544);
    c.fillStyle="rgba(8,10,20,.45)";c.fillRect(-54,556,468,94);c.strokeStyle="rgba(224,160,64,.25)";c.lineWidth=1.5;c.beginPath();c.moveTo(-54,556);c.lineTo(414,556);c.stroke();
    for(const k in TRK){const pl=TRK[k];
      for(let i=1;i<pl.length;i++){const a=pl[i-1],b=pl[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=-uy,ny=ux;
        c.strokeStyle="#5b4a3e";c.lineWidth=3;for(let d=0;d<=l;d+=12){const x=a[0]+ux*d,y=a[1]+uy*d;c.beginPath();c.moveTo(x-nx*13,y-ny*13);c.lineTo(x+nx*13,y+ny*13);c.stroke()}
        for(const o of [-8,8]){c.strokeStyle="#B8743A";c.lineWidth=2.6;c.beginPath();c.moveTo(a[0]+nx*o,a[1]+ny*o);c.lineTo(b[0]+nx*o,b[1]+ny*o);c.stroke();c.strokeStyle="rgba(240,192,112,.5)";c.lineWidth=1;c.stroke()}}
      if(k!=="main"){const e=pl[pl.length-1];c.fillStyle="#4a4a58";c.fillRect(e[0]-12,e[1]-2,24,10);c.fillStyle="#6a6a7a";c.fillRect(e[0]-12,e[1]-2,24,3)}}
    c.fillStyle=lg(c,0,660,0,806,[[0,"rgba(6,8,16,0)"],[1,"rgba(6,8,16,.55)"]]);c.fillRect(-54,660,468,146)});
  else if(n==="engine_body")tx=P.make("b4-eng",200,196,(c,w,h)=>{
    c.fillStyle=lg(c,0,0,200,0,[[0,"#6a4220"],[.5,"#B8743A"],[1,"#6a4220"]]);
    c.beginPath();c.moveTo(48,196);c.lineTo(36,102);c.lineTo(164,102);c.lineTo(152,196);c.closePath();c.fill();c.strokeStyle="rgba(255,214,150,.5)";c.lineWidth=2;c.stroke();
    for(const x of [14,150]){c.fillStyle=lg(c,0,94,0,134,[[0,"#C98A48"],[1,"#7a4a24"]]);c.beginPath();c.roundRect(x,94,36,40,10);c.fill();c.strokeStyle="rgba(255,214,150,.45)";c.stroke()}
    c.fillStyle="#1E2E55";for(const x of [22,178]){c.beginPath();c.arc(x,114,8,0,7);c.fill()}
    c.fillStyle=lg(c,0,8,0,100,[[0,"#C98A48"],[1,"#8a5428"]]);c.beginPath();c.roundRect(52,10,96,92,14);c.fill();c.strokeStyle="rgba(255,214,150,.5)";c.lineWidth=2;c.stroke();
    c.fillStyle="#7a4a24";c.fillRect(82,0,36,16);c.fillStyle="#A0612E";c.fillRect(78,0,44,6);
    c.fillStyle="#141C38";c.beginPath();c.roundRect(64,34,72,44,10);c.fill();
    c.fillStyle="#6a4220";c.beginPath();c.arc(100,122,38,0,7);c.fill();c.fillStyle=rg(c,100,122,0,32,[[0,"#2a3c70"],[1,"#141C38"]]);c.beginPath();c.arc(100,122,31,0,7);c.fill();c.strokeStyle="#E0A040";c.lineWidth=3;c.stroke();
    c.fillStyle="#4a2e16";c.fillRect(54,184,32,12);c.fillRect(114,184,32,12)});
  else if(n==="pan")tx=P.make("b4-pan",80,34,(c,w,h)=>{c.fillStyle=lg(c,0,0,0,h,[[0,"#E0A040"],[1,"#8a5428"]]);c.beginPath();c.ellipse(40,14,38,10,0,0,7);c.fill();c.fillStyle=lg(c,0,10,0,h,[[0,"#B8743A"],[1,"#5a3818"]]);c.beginPath();c.moveTo(4,14);c.quadraticCurveTo(40,44,76,14);c.quadraticCurveTo(40,22,4,14);c.fill();c.strokeStyle="rgba(255,226,170,.6)";c.lineWidth=1.4;c.beginPath();c.ellipse(40,14,38,10,0,0,7);c.stroke()});
  else if(n==="gear")tx=P.make("b4-gear",64,64,(c,w)=>{c.translate(32,32);c.fillStyle="#E2B24E";for(let i=0;i<12;i++){c.save();c.rotate(i*Math.PI/6);c.fillRect(-4,-31,8,10);c.restore()}c.fillStyle="#C8932E";c.beginPath();c.arc(0,0,25,0,7);c.fill();c.fillStyle="#E2B24E";c.beginPath();c.arc(0,0,21,0,7);c.fill();c.fillStyle="#6a4a1c";c.beginPath();c.arc(0,0,17,0,7);c.fill();c.strokeStyle="#8a5a1c";c.lineWidth=3;for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI/3);c.beginPath();c.moveTo(-17,0);c.lineTo(17,0);c.stroke();c.restore()}c.fillStyle="#E2B24E";c.beginPath();c.arc(0,0,6,0,7);c.fill()});
  else if(n==="eyes")tx=P.make("b4-eyes",56,22,(c,w,h)=>{for(const x of [10,46]){c.fillStyle=rg(c,x,11,0,11,[[0,"rgba(255,230,160,1)"],[.5,"rgba(255,150,50,.9)"],[1,"rgba(255,110,30,0)"]]);c.fillRect(x-11,0,22,22)}});
  else if(n.indexOf("lens")===0&&n.length===5)tx=P.make("b4-"+n,96,96,(c,w)=>{const i=+n[4],col=["#E9B84A","#CBD3E6","#D18E58"][i],tint=["rgba(233,184,74,.14)","rgba(203,211,230,.14)","rgba(209,142,88,.14)"][i];
    c.fillStyle=tint;c.beginPath();c.arc(48,48,41,0,7);c.fill();c.lineWidth=6;c.strokeStyle="#100B15";c.beginPath();c.arc(48,48,44,0,7);c.stroke();c.lineWidth=4.4;c.strokeStyle=col;c.beginPath();c.arc(48,48,44,0,7);c.stroke();
    c.lineWidth=1.4;c.strokeStyle="rgba(255,255,255,.55)";c.beginPath();c.arc(48,48,46,3.6,4.9);c.stroke();c.strokeStyle="rgba(255,255,255,.5)";c.lineWidth=3;c.beginPath();c.arc(48,48,33,3.7,4.5);c.stroke();
    c.fillStyle="#100B15";c.beginPath();c.roundRect(41,0,14,9,3);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(43,1,10,6,2);c.fill()});
  else if(n==="train_engine")tx=P.make("b4-te",28,66,(c,w,h)=>{c.fillStyle=lg(c,0,0,w,0,[[0,"#1E2E55"],[.5,"#3a5090"],[1,"#1E2E55"]]);c.beginPath();c.roundRect(2,2,24,62,8);c.fill();c.strokeStyle="#A0612E";c.lineWidth=2;c.stroke();c.fillStyle="#B8743A";c.beginPath();c.arc(14,24,8,0,7);c.fill();c.fillStyle="#3a2a1a";c.beginPath();c.arc(14,24,4,0,7);c.fill();c.fillStyle="#FFE9A8";c.beginPath();c.ellipse(14,60,6,3,0,0,7);c.fill()});
  else if(n==="train_car")tx=P.make("b4-tc",26,52,(c,w,h)=>{c.fillStyle="#6a4a30";c.beginPath();c.roundRect(2,2,22,48,5);c.fill();c.strokeStyle="#A0612E";c.lineWidth=2;c.stroke();c.fillStyle="#B8935A";c.fillRect(6,10,14,12);c.fillStyle="#D8B880";c.fillRect(7,11,12,3);c.fillStyle="#4a3420";c.fillRect(5,30,16,14)});
  else if(n==="bell")tx=P.make("b4-bell",36,36,(c,w)=>{c.fillStyle="#4a3420";c.fillRect(16,1,4,8);c.fillStyle=lg(c,0,8,0,32,[[0,"#F2D27A"],[1,"#B07A22"]]);c.beginPath();c.moveTo(6,30);c.quadraticCurveTo(7,8,18,8);c.quadraticCurveTo(29,8,30,30);c.closePath();c.fill();c.strokeStyle="#6a4a14";c.lineWidth=1.4;c.stroke();c.fillStyle="#8a5a14";c.beginPath();c.arc(18,32,3,0,7);c.fill()});
  else if(n==="signal_lamp")tx=P.make("b4-lamp",30,40,(c,w,h)=>{c.fillStyle="#3a3a48";c.fillRect(13,16,4,24);c.fillStyle="#2a2a38";c.beginPath();c.roundRect(5,2,20,18,4);c.fill();c.fillStyle=rg(c,15,11,0,8,[[0,"rgba(255,240,180,1)"],[1,"rgba(245,198,106,.6)"]]);c.beginPath();c.arc(15,11,7,0,7);c.fill();c.strokeStyle="#A0612E";c.lineWidth=1.4;c.beginPath();c.roundRect(5,2,20,18,4);c.stroke()});
  else if(n==="switch")tx=P.make("b4-sw",40,40,(c,w)=>{c.fillStyle="#6a6a7a";c.beginPath();c.roundRect(6,26,28,12,3);c.fill();c.fillStyle="#8a8a9a";c.fillRect(6,26,28,3);c.fillStyle="#4a4a58";c.fillRect(18,8,4,20);c.fillStyle="#C0503A";c.beginPath();c.arc(20,8,6,0,7);c.fill();c.strokeStyle="#100B15";c.lineWidth=1.2;c.stroke()});
  else if(n==="personm"||n==="personw")tx=P.make("b4-"+n,22,36,(c,w,h)=>{const m=n==="personm",rb=m?"#4A5A7A":"#7A4A5A";c.fillStyle="rgba(0,0,0,.28)";c.beginPath();c.ellipse(11,34,8,2.4,0,0,7);c.fill();
    c.fillStyle=lg(c,0,12,0,34,[[0,rb],[1,"#1E2036"]]);c.beginPath();if(m){c.moveTo(5,34);c.lineTo(7,13);c.lineTo(15,13);c.lineTo(17,34)}else{c.moveTo(3,34);c.lineTo(8,13);c.lineTo(14,13);c.lineTo(19,34)}c.closePath();c.fill();
    c.fillStyle="#D8B090";c.beginPath();c.arc(11,8,5.4,0,7);c.fill();c.fillStyle=m?"#4a3426":"#3a2a2a";c.beginPath();c.arc(11,6.4,5.6,3.14,6.28);c.fill()});
  else if(n==="weaver")tx=P.make("b4-weaver",72,100,(c,w,h)=>{c.fillStyle="rgba(0,0,0,.25)";c.beginPath();c.ellipse(36,96,22,4,0,0,7);c.fill();
    c.fillStyle=lg(c,0,10,0,98,[[0,"#2a3c78"],[1,"#141C38"]]);c.beginPath();c.moveTo(36,6);c.quadraticCurveTo(18,10,16,34);c.quadraticCurveTo(12,70,6,96);c.lineTo(66,96);c.quadraticCurveTo(60,70,56,34);c.quadraticCurveTo(54,10,36,6);c.fill();
    c.strokeStyle="rgba(200,222,255,.55)";c.lineWidth=1.6;c.stroke();c.fillStyle="#0c1228";c.beginPath();c.ellipse(36,22,11,13,0,0,7);c.fill();
    c.strokeStyle="#A0612E";c.lineWidth=3;c.beginPath();c.moveTo(7,94);c.lineTo(65,94);c.stroke();c.strokeStyle="rgba(245,198,106,.8)";c.lineWidth=1.2;for(const x of [28,36,44]){c.beginPath();c.moveTo(x,50);c.quadraticCurveTo(x+(x-36)*.8,70,x+(x-36)*1.4,92);c.stroke()}});
  return V.T[n]=tx}
})();
