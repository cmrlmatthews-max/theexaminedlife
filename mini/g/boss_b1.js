/* Carry It Anyway (boss_b1): the Level I boss round against the Void. Plan 6 take-over run (Phase 54), brief C.7 of examined-life-build-plan-6.md.
   A boss round: no thinker, no artifact, no lanterns, no plate, saves nothing, cannot be lost. Three waves = the three stages.
   Controls: drag anywhere to walk (forward, and sideways toward the finger); tap a wisp to send a light at it. The walk keeps going .5 s after the finger lifts,
   so a tap never stops you. Pad: up and sideways walk; A (Z) sends a light at the wisp nearest the lantern.
   Seven lights (Kierkegaard, Nietzsche, Camus, Sartre, Beauvoir, Frankl, Fromm) orbit the lantern. Each blocks one wisp, then needs 4 s to recover.
   A wisp that arrives with no ready light dims the lantern and slows you to 60% for 2 s (never stops you).
   I The Plain (p 0 to 1/3). II The Pull (1/3 to 2/3): the Void's face rises; standing still slips you back, never below the wave's start; walking is 80%;
   a used light drifts toward the Void and recovers only while you walk. III The Long Dark (2/3 to 1): wisps twice as thick, lights circle close, no pull, a dawn line grows.
   Win at p = 1: the bloom flares the seven lights into one star and the Void unravels into violet sparks.
   Fixed camera, tight cover (art/FRAMES-l1.md): the plain scrolls toward the player (tiling play layer), horizon y 180. Art handoff: tools/kits/p54/boss_b1.art.md */
(function(){const P=window.PAINT,W=360,H=780;
const ART={far:"2232e02d78aa495eabeb31d85dfb15fb.webp",play:"4a1f7045c54cca3e59780d5128adb500.webp",atl:"2d356ab99a3741b5db1cf795ef1a0175.webp",wup:"1977c8c3eee30ebb3b5a0b53209c24c4.png"}; /* far = sky + ridges + plain base (also hides mid, near); play = ground tile mirrored 2x2 (1024 px); atl = Void parts, wisps, core; wup = Wanderer back view, 4 cells */
/* atlas rects [x,y,w,h] in px, drawn at scale .5 (game size = rect / 2) */
const R={robe:[2,2,600,1033],swirl:[604,2,400,407],face:[1006,2,152,225],hand:[1160,2,140,195],wisp_0_a:[1302,2,65,106],wisp_0_b:[1369,2,94,87],wisp_0_c:[1465,2,114,81],core:[1581,2,48,58],wisp_1_b:[1631,2,146,50],wisp_1_a:[1779,2,114,44]};
const FACE_A=[58,86],SWS=[150,230],WK=1.25,BX=[0,97,211,40,157,263,71]; /* painted face size (sits in the hood), swirl size (stand-in, painted), wisp draw factor, per-band x shift in px so the mirrored tile does not line up across bands */
const TS=.5; /* ground tile scale factor when the painted 1024 tile is used (period = 1024 x band scale x TS units) */
const WUP=[4,1,4,7]; /* Wanderer back-view sheet: cols, rows, count, fps; cell 100 x 200 px drawn at .455 (90 units) */
const LANT_S=[14,-44],LANT_A=[-10,-26]; /* lantern offset from the feet: stand-in figure, painted figure (hip, his left) */
const WISP_FPS=[4,5]; /* pose swaps per second: slow wisp (a b c b), fast wisp (a b) */
/* ---------- constants (design units 360 x 780) ---------- */
const COVER=[-54,-26,468,832]; /* tight cover: x, y, w, h of each full-screen layer (far, mid, near) */
const HOR=180; /* horizon y: the plain ends here, the Void rises above it */
const WY=560; /* the Wanderer's feet y (he stays here; the plain scrolls) */
const XL=44,XR=316,STEER=120; /* walking x range and sideways speed, units per second */
let LANT=LANT_S;
const BANDS=[[180,215,.25],[215,255,.33],[255,305,.43],[305,370,.57],[370,455,.77],[455,570,1.05],[570,806,1.45]]; /* ground bands: y from, y to, tile scale (perspective) */
const SCR=3400; /* scroll distance of a scale-1 band over the whole walk, units */
const TILE=256; /* stand-in ground tile size, px; the painted play tile replaces it (key "play") */
const VOID_X=180,ROBE=[300,300],ROBE_TOP=40,FACE_Y=130,FACE_R=30,HANDS=[[-104,156],[104,156]]; /* the Void: robe size, robe top y, face centre y, face radius, hand rest offsets from x 180 */
const T1=1/3,T2=2/3,WALK=55,RECOV=4,FLY=.22,HITT=2,SLIP=.019,GRACE=.5,SEND_R=40,HIT_R=18,MAXW=16; /* wave borders, seconds of walking, recovery s, light flight s, hit slow s, slip per s, walk grace s, tap radius, arrival radius, wisp pool */
const RX=[46,46,36],RY=[27,27,21],OM=[.9,.9,1.4]; /* orbit radii and speed per wave: wide, wide, close */
const SPAWN=[[1.3,1.7],[1.0,1.4],[.65,.85]]; /* seconds between wisps per wave (Waves I, II); Wave III comes in bunches, see BUNCH */
const BUNCH=[8,.25,4.25]; /* Wave III: wisps per bunch, gap inside a bunch s, gap after a bunch s (mean .75 s = twice as thick as Wave I; a bunch is one more wisp than the seven lights) */
const COLS=[0x7A3E6E,0xB0283A,0xD9A93A,0xE08A2E,0xE8A59A,0xF5C66A,0x5FBF5A]; /* the seven lights: Kierkegaard plum, Nietzsche crimson, Camus gold, Sartre amber, Beauvoir rose, Frankl light gold, Fromm green */
const GLOW=[0xB07AA8,0xE05A66,0xF0C860,0xF0A850,0xF2C0B8,0xFFE090,0x8FE08A]; /* the same, lifted so each reads on the dark plain */
const NAMES=["Kierkegaard","Nietzsche","Camus","Sartre","Beauvoir","Frankl","Fromm"];
const STAR=[5,-124]; /* the star over the Wanderer in the bloom, offset from feet */
const TRK=[344,210,520]; /* progress track: x, top y, bottom y */
const VIOLET=0x8A5AD0,PALEV=0xE0C8FF,GOLD=0xF5C66A,LEAD=0x100B15;
const SAY1="The Void’s face rises and pulls at you. Keep walking.",SAY2="The wisps come thick. Hold your lights close. There’s a glow ahead.",WALKL="You keep walking. That’s enough.";
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-cl(k,0,1),3),eio=k=>{k=cl(k,0,1);return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2};
const snd=n=>{if(typeof sfx==="function")try{sfx("b16_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.b16_light){Object.assign(SFX,{
  b16_light:()=>{aTone(AN(24),.14,{v:.05,type:"triangle",lp:3800});aTone(AN(31),.2,{v:.03,type:"triangle",lp:4200,at:.04});aNoise(.18,{type:"highpass",f:3000,to:5200,q:.5,a:.05,v:.02})}, /* streak of light + pulse */
  b16_pop:()=>{aTone(AN(5),.1,{to:AN(-4),v:.06,type:"triangle",lp:1400});aNoise(.14,{f:1800,to:700,q:.6,a:.03,v:.04})}, /* violet sparks */
  b16_dim:()=>{aTone(AN(-24),.6,{v:.07,type:"triangle",lp:260});aTone(AN(-17),.5,{v:.03,lp:300,at:.05})}, /* lantern dims, edge pulse */
  b16_pull:()=>{aTone(AN(-31),1.4,{v:.06,type:"triangle",lp:200});aNoise(1.2,{type:"lowpass",f:260,to:140,q:.5,a:.3,v:.035})}, /* violet strands */
  b16_dawn:()=>{aArp([0,4,7,12,16,19],.16,{d:2,v:.05,lp:3000});aNoise(1.6,{type:"bandpass",f:900,to:3400,q:.5,a:.5,v:.03})}, /* star flare */
  b16_tick:()=>aTone(AN(17),.05,{v:.02,type:"triangle",lp:2400})}); /* a tap on empty ground: small ring */
  if(typeof GAP!=="undefined"){GAP.b16_pull=1.3;GAP.b16_dim=.6;GAP.b16_tick=.12;GAP.b16_light=.05;GAP.b16_pop=.05}}
/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const rmOn=s=>P.rm||!!s.rm;
const lc=s=>({x:s.x+LANT[0],y:WY+LANT[1]}); /* the Wanderer's lantern */
function mkLights(){const a=[];for(let i=0;i<7;i++)a.push({i,a:i/7*Math.PI*2,cool:0,fly:0,fx:0,fy:0,tx:0,ty:0,out:0,x:0,y:0,n:0,col:COLS[i]});return a}
function mkWisps(){const a=[];for(let i=0;i<MAXW;i++)a.push({on:false,x:0,y:0,vx:0,vy:0,sp:0,fast:false,dead:false,dying:0,wait:0,ph:0,col:0});return a}
function orbitPos(s,l,o){const c=lc(s);let dy=Math.sin(l.a)*s.ry;if(s.st===1&&dy<0)dy*=1.5;o.x=c.x+Math.cos(l.a)*s.rx;o.y=c.y+dy}
const _o={x:0,y:0};
function lightPos(s,l,o){orbitPos(s,l,o);if(!(l.out>0))return o;const fx=VOID_X-o.x,fy=FACE_Y+30-o.y,d=Math.hypot(fx,fy)||1,m=Math.min(d*.45,70)*l.out;o.x+=fx/d*m;o.y+=fy/d*m;return o}
function place(s){for(const l of s.lights){lightPos(s,l,_o);l.x=_o.x;l.y=_o.y}}
function setStage(s,n){s.st=n;s.stT=0}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) shows the banner and the stage line; a boss round gives no artifact */
/* send the nearest ready light at wisp w (it flies there; both vanish in sparks of its colour). false when no light is ready */
function send(s,w){let best=null,bd=1e9;for(const l of s.lights){if(l.cool>0)continue;const d=Math.hypot(l.x-w.x,l.y-w.y);if(d<bd){bd=d;best=l}}
  if(!best)return false;best.cool=RECOV;best.fly=FLY;best.fx=best.x;best.fy=best.y;best.tx=w.x;best.ty=w.y;best.n++;
  w.dead=true;w.dying=0;w.wait=FLY;w.col=best.i;s.blocked++;snd("light");s.fx.push(["send",best.x,best.y,best.i]);return true}
function hit(s,w){w.dead=true;w.dying=0;w.wait=0;s.dim=HITT;s.slow=HITT;s.hits++;snd("dim");s.fx.push(["hit",w.x,w.y,0])}
function spawn(s){const n=1;for(let i=0;i<n;i++){let w=null;for(const q of s.wisps)if(!q.on){w=q;break}if(!w)break;
  const L=lc(s);let x=0,y=0;for(let k=0;k<5;k++){if(rnd(s)<.65){x=50+rnd(s)*260;y=HOR+14+rnd(s)*30}else{x=rnd(s)<.5?10:350;y=HOR+60+rnd(s)*190}if(Math.hypot(x-L.x,y-L.y)>110)break}
  w.on=true;w.x=x;w.y=y;w.vx=w.vy=0;w.fast=false;w.dead=false;w.dying=0;w.wait=0;w.ph=s.st===2?s.bph+rnd(s)*.3:rnd(s)*6;s.spawned++}
  if(s.st===2){s.bn++;if(s.bn>=BUNCH[0]){s.bn=0;s.bph=rnd(s)*6;s.spT=BUNCH[2]}else s.spT=BUNCH[1]}
  else{const r=SPAWN[s.st];s.spT=r[0]+rnd(s)*(r[1]-r[0])}}
/* the nearest live wisp to a point within r (null if none) */
function wispAt(s,x,y,r){let best=null,bd=r;for(const w of s.wisps){if(!w.on||w.dead)continue;const d=Math.hypot(w.x-x,w.y-y);if(d<bd){bd=d;best=w}}return best}
/* wisp at a position the player taps: wisps are tracked in world = screen units (fixed camera) */
function stepWisps(s,dt,moving){const T=lc(s);
  for(const w of s.wisps){if(!w.on)continue;
    if(w.dead){if(w.wait>0){w.wait-=dt;if(w.wait<=0){s.fx.push(["pop",w.x,w.y,w.col])}}else{w.dying+=dt;if(w.dying>=.4)w.on=false}continue}
    const dx=T.x-w.x,dy=T.y-w.y,dd=Math.hypot(dx,dy)||1,surge=Math.max(0,Math.sin(s.gt*1.6+w.ph)),base=(40+s.st*7)*(1+1.2*surge)*(moving?1.12:1),sw=Math.sin(s.gt*2.1+w.ph*1.7)*20;
    w.vx=dx/dd*base-dy/dd*sw;w.vy=dy/dd*base+dx/dd*sw;w.sp=Math.hypot(w.vx,w.vy);w.fast=w.fast?w.sp>58:w.sp>70;w.x+=w.vx*dt;w.y+=w.vy*dt;
    if(dd<HIT_R&&!send(s,w))hit(s,w)}}
function step(s,dt,inp){if(s.won)return"win";inp=inp||{};s.gt+=dt;s.stT+=dt;
  /* input first: taps send a light at the wisp under the finger; A at the wisp nearest the lantern */
  if(!inp.down)s.ig=false;
  for(const tp of inp.taps||[]){if(!tp||!isFinite(tp.x)||!isFinite(tp.y))continue;const w=wispAt(s,tp.x,tp.y,SEND_R);
    if(w){send(s,w);s.ig=true}else{s.fx.push(["tap",tp.x,tp.y,0]);snd("tick")}}
  if(inp.aTap){const L=lc(s),w=wispAt(s,L.x,L.y,1e9);if(w)send(s,w)}
  /* walking: a finger down, the pad up or sideways; the walk goes on GRACE s after it stops, and a tap on a wisp never stops it */
  let mx=inp.dx||0;const dn=inp.down&&isFinite(inp.down.x)&&isFinite(inp.down.y)?inp.down:null;
  if(dn||(inp.taps&&inp.taps.length)||(inp.dy||0)<0||inp.dx||inp.lTap||inp.rTap||inp.uTap)s.walkT=GRACE;
  if(dn&&!s.ig){const e=dn.x-(s.x);mx=Math.abs(e)<6?0:Math.sign(e)}
  if(inp.lTap)mx=-1;if(inp.rTap)mx=1;
  const moving=s.walkT>0;s.walkT=Math.max(0,s.walkT-dt);s.walking=moving;
  s.x=cl(s.x+mx*STEER*dt,XL,XR);
  const hurt=s.slow>0;s.slow=Math.max(0,s.slow-dt);s.dim=Math.max(0,s.dim-dt);
  const f=Math.min(hurt?.6:1,s.st===1?.8:1);
  if(moving){s.p=Math.min(1,s.p+dt/WALK*f);if(s.slipped&&s.p>T1+.015)s.slipped=false;
    s.stepT-=dt;if(s.stepT<=0){s.stepT=.45;s.fx.push(["step",s.x,WY,0])}}
  else if(s.st===1){const p0=s.p;s.p=Math.max(T1,s.p-SLIP*dt);if(s.p<p0)s.slipped=true;
    s.pullT-=dt;if(s.pullT<=0&&s.p>T1){s.pullT=1.8;snd("pull")}
    if(s.p<=T1&&s.slipped&&!s.tried){s.tried=true;if(typeof miniTry==="function")miniTry()}} /* a full slip back to the wave's start with no progress counts as a try (Walk on can come) */
  if(s.p>T1+.02)s.tried=false;
  if(s.st===0&&s.p>=T1)goStage(s,1);
  if(s.st===1&&s.p>=T2)goStage(s,2);
  /* the Void's face rises in Wave II; the dawn line comes in Wave III */
  if(s.st>=1)s.sw=Math.min(1,s.sw+dt/2.5);
  const dT=s.st>=2?.3+.7*cl((s.p-T2)*3,0,1):0;s.dawn=rmOn(s)?dT:s.dawn+cl(dT-s.dawn,-dt*.5,dt*.5);
  const kk=Math.min(1,dt*2.2);s.rx+=(RX[s.st]-s.rx)*kk;s.ry+=(RY[s.st]-s.ry)*kk;s.om+=(OM[s.st]-s.om)*kk;
  /* the lights: recovery (in Wave II only while you walk); used ones drift toward the Void in Wave II */
  for(const l of s.lights){if(l.cool>0&&(s.st!==1||moving))l.cool=Math.max(0,l.cool-dt);l.fly=Math.max(0,l.fly-dt);
    const tg=s.st===1&&l.cool>0?eo(Math.min(1,l.cool/RECOV)):0;l.out+=cl(tg-l.out,-dt*(rmOn(s)?.5:1.6),dt*(rmOn(s)?.5:1.6));
    if(!rmOn(s))l.a+=dt*s.om}
  s.spT-=dt;if(s.spT<=0)spawn(s);
  place(s);stepWisps(s,dt,moving);
  if(s.p>=1){s.won=true;return"win"}}

PAINT.game({id:"boss_b1",who:"b1",land:"l1",title:"Carry It Anyway",boss:"b1",nofl:true,
  setup:["The Void pours itself across the plain. Walk through it."],
  how:"Drag to walk. Tap a dark wisp to send a light at it.",
  goal:"Walk through the dark to the dawn line.",
  ctl:"Drag to walk; tap a wisp to send a light (arrows walk, Z sends).",
  stages:["The Plain","The Pull","The Long Dark"],
  lines:[null,SAY1,SAY2],
  win:"You carried it anyway. The Void recoils.",
  walk:[WALKL,WALKL,WALKL],
  pad:true,ab:true,bloomT:3,art:ART,
  init(s){Object.assign(s,{gt:0,seed:4242,fx:[],st:0,stT:0,p:0,x:180,walkT:0,walking:false,ig:false,slow:0,dim:0,sw:0,dawn:0,blocked:0,hits:0,spawned:0,spT:1.2,bn:0,bph:0,pullT:0,slipped:false,tried:false,stepT:0,
    rx:RX[0],ry:RY[0],om:OM[0],lights:mkLights(),wisps:mkWisps()});place(s)},
  toStage(s,n){goStage(s,n);s.p=n/3;s.sw=n>=1?1:0;s.rx=RX[n];s.ry=RY[n];s.om=OM[n];s.dawn=n>=2?.3:0;place(s)},
  step,
  lant:lc, /* the lantern position (tests) */
  rate(){return 1}, /* a boss round gives no lanterns */
  /* auto: walks forward (pad up) and sends a light at the wisp nearest the lantern whenever one is ready and a wisp is near */
  auto(s,inp){inp.dy=-1;if(s.lights.some(l=>l.cool<=0)){const L=lc(s);if(wispAt(s,L.x,L.y,150))inp.aTap=true}},

  /* ---------- view ---------- */
  build(s){const V={T:{},bands:[],ws:[],ls:[],core:[]};s.V=V;P.world.sortableChildren=true;
    V.scene=P.scene({land:"l1",layers:P.tex("far")?[{key:"far",depth:.15}]:[{key:"far",depth:.15},{key:"mid",depth:.45},{key:"near",depth:1.35}],fallback:{sky:["#1c1430","#4a2a44"]}});
    const ART_ON=!!P.tex("atl");V.art=ART_ON;LANT=P.tex("wup")?LANT_A:LANT_S;
    for(const L of V.scene.layers){const n=L.node;if(n.tilePosition)continue;n.width=COVER[2];n.height=COVER[3];n.x=COVER[0];n.y=COVER[1];if(P.tex("far")&&L.key!=="far")L.c.visible=false}
    V.grade=P.grade&&P.grade("l1");P.vignette&&P.vignette({strength:.42});V.bloom=P.bloom&&P.bloom({strength:.45});
    V.key=P.light({x:300,y:90,r:240,color:GOLD,intensity:.2,flicker:.3});
    V.rain=P.particles&&P.particles("rain",{x:-20,y:0,w:W+40,h:H,parent:P.over,rate:40});
    /* the Void: a puppet of rigid parts (robe, swirl, face, two hands), behind the ground so it rises over the horizon */
    const vc=V.vc=new PIXI.Container();vc.zIndex=-500;P.world.addChild(vc);
    V.swirl=P.sprite(at(V,"swirl"),{x:0,y:FACE_Y-ROBE_TOP-10,w:SWS[ART_ON?1:0],h:SWS[ART_ON?1:0],parent:vc,alpha:.3});V.swirl.blendMode=ART_ON?"normal":"add";if(ART_ON)V.swirl.tint=0x6A3FB0; /* deep violet, behind the hood, slow turn */
    V.rim=ART_ON?P.sprite(at(V,"robe"),{x:0,y:-1,ax:.5,ay:0,w:R.robe[2]/2*1.04,h:R.robe[3]/2*1.01,parent:vc,alpha:.6}):null;if(V.rim){V.rim.tint=0xB58AE8;V.rim.blendMode="add"} /* a thin pale violet rim so the robe stands out from the sky */
    V.robe=P.sprite(at(V,"robe"),{x:0,y:0,ax:.5,ay:0,w:ART_ON?R.robe[2]/2:ROBE[0],h:ART_ON?R.robe[3]/2:ROBE[1],parent:vc});
    V.hands=[0,1].map(i=>P.sprite(at(V,"hand"),{x:HANDS[i][0],y:HANDS[i][1]-ROBE_TOP,w:ART_ON?R.hand[2]/2:64,h:ART_ON?R.hand[3]/2:52,parent:vc,alpha:.9}));V.hands[ART_ON?0:1].scale.x*=-1; /* the painted hand is a right hand: mirror the left */
    V.face=P.sprite(at(V,"face"),{x:0,y:FACE_Y-ROBE_TOP,w:ART_ON?FACE_A[0]:FACE_R*2,h:ART_ON?FACE_A[1]:FACE_R*2.3,parent:vc});if(ART_ON)V.face.tint=0xB4ACCB; /* the face sits in the hood opening, in front of the swirl, a little cool and dim */
    /* the plain: perspective bands that tile downward as you walk */
    const pt=P.tex("play")||T(V,"ground"),gs=P.tex("play")?TS:1;pt.source&&pt.source.style&&(pt.source.style.addressMode="repeat");
    for(const b of BANDS){const n=new PIXI.TilingSprite({texture:pt,width:COVER[2],height:b[1]-b[0]});n.x=COVER[0];n.y=b[0];n.tileScale.set(b[2]*gs);n.zIndex=-400;P.world.addChild(n);V.bands.push(n)}
    V.haze=P.sprite(T(V,"haze"),{x:180,y:HOR,ax:.5,ay:0,w:COVER[2],h:170,parent:P.world});V.hazeK=P.tex("far")?.2:1;V.vglow=P.light({x:VOID_X,y:FACE_Y,r:170,color:0x7A4ACA,intensity:.0});V.haze.zIndex=-390;
    V.dawnB=P.sprite(T(V,"band"),{x:180,y:HOR-6,ax:.5,ay:.5,w:COVER[2],h:90,parent:P.world,alpha:0});V.dawnB.zIndex=-380;V.dawnB.blendMode="add";
    V.dawnL=[40,180,320].map(x=>{const l=P.light({x,y:HOR,r:90,color:0xFFC070,intensity:0});return l});
    V.sky=P.sprite(T(V,"sky"),{x:180,y:HOR/2-13,w:COVER[2],h:HOR+26,parent:P.world,alpha:0});V.sky.zIndex=-360; /* the dawn sky of the bloom */
    V.mist=P.particles&&P.particles("mist",{x:-20,y:HOR-10,w:W+40,h:120,parent:P.over,rate:P.tex("far")?1.5:5});
    /* the Wanderer (back view when the art arrives), shadow, lantern */
    V.figs=new PIXI.Container();V.figs.zIndex=50;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    const art=!!P.tex("wup");V.hero=P.frames({tex:"wup",cols:WUP[0],rows:WUP[1],count:WUP[2],fps:WUP[3],anchor:[.5,1],clips:{idle:[0,0],walk:[0,3]},style:{kind:"wanderer",height:90}},{x:s.x,y:WY,scale:art?.47:1,parent:V.figs});
    V.shadow=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.45});
    V.lamp=P.light({r:90,color:0xF5C66A,intensity:.5,flicker:.25});V.lampC=P.sprite(at(V,"core"),{w:ART_ON?R.core[2]/3:18,h:ART_ON?R.core[3]/3:18,parent:V.figs,z:30});V.lampC.tint=0xFFE9B0;
    /* seven lights (glow + core), wisps (pooled), strands, streaks, progress track */
    for(let i=0;i<7;i++){V.ls.push(P.light({r:34,color:GLOW[i],intensity:.7}));const c=P.sprite(at(V,"core"),{w:ART_ON?R.core[2]/3.4:15,h:ART_ON?R.core[3]/3.4:15,parent:P.world});c.zIndex=58;c.tint=GLOW[i];V.core.push(c)}V.cw=V.core[0].width;
    V.wg=[];for(let i=0;i<MAXW;i++){const w=P.sprite(at(V,"wisp0"),{ay:.55,w:44,h:52,parent:P.world,alpha:0});w.zIndex=55;w.visible=false;V.ws.push(w);const g=P.sprite(T(V,"wglow"),{w:70,h:70,parent:P.world,alpha:0});g.zIndex=54;g.blendMode="add";g.visible=false;V.wg.push(g)} /* each wisp gets a faint violet glow under it */
    V.str=new PIXI.Graphics();V.str.zIndex=45;P.world.addChild(V.str);V.rg=new PIXI.Graphics();V.rg.zIndex=59;P.world.addChild(V.rg);
    V.pg=new PIXI.Graphics();V.pg.zIndex=62;P.world.addChild(V.pg);
    V.dz=P.sprite(P.make("b16-dz",128,128,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,w*.3,w/2,w/2,w*.72);g.addColorStop(0,"rgba(90,50,150,0)");g.addColorStop(1,"rgba(90,50,150,.95)");c.fillStyle=g;c.fillRect(0,0,w,w)}),{x:W/2,y:H/2,w:W+40,h:H+40,parent:P.ui,alpha:0,z:-5});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:180,tx:180,y:390,ty:390,k:3,zoom:1});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,tt=s.gt||0;
    P.camTo(180,390);
    /* the plain scrolls toward you with progress (and a little sideways with your steering) */
    for(let i=0;i<V.bands.length;i++){const b=V.bands[i],sc=BANDS[i][2];b.tilePosition.y=s.p*SCR*sc;b.tilePosition.x=(rm?0:-(s.x-180)*sc*.35)+BX[i]}
    /* the Void: rises in Wave II (sw), its swirl turns, the hands reach and sway */
    const rise=.15+.85*s.sw,vy=ROBE_TOP+(1-rise)*135,sway=rm?0:Math.sin(tt*.7)*3;V.vc.position.set(VOID_X+sway,vy);V.vc.alpha=1-.55*s.dawn*(s.st>=2?1:0);
    V.vglow.set({x:VOID_X+sway,y:vy+FACE_Y-ROBE_TOP,intensity:(.06+.14*s.sw)*(1-s.dawn*.7)});V.swirl.rotation=rm?0:tt*.25;V.swirl.alpha=V.art?.12+.26*s.sw:.25+.55*s.sw;const sa=.7+.5*s.sw;V.swirl.width=V.swirl.height=SWS[V.art?1:0]*sa;if(V.rim)V.rim.alpha=.25+.4*s.sw;
    V.face.alpha=.2+.8*s.sw;
    for(let i=0;i<2;i++){const h=V.hands[i],d=i?1:-1,r=eo(s.sw)*(s.st===1?1:.55);h.x=HANDS[i][0]+d*-14*r;h.y=HANDS[i][1]-ROBE_TOP+30*r+(rm?0:Math.sin(tt*.9+i*2)*4);h.rotation=d*(V.art?.35:-.35)*r;h.alpha=.5+.45*s.sw}
    /* dawn */
    const pl=rm?1:.9+.1*Math.sin(tt*1.1);V.dawnB.alpha=s.dawn*.9*pl;const dl=V.dawnL;dl[0].set({intensity:.55*s.dawn*pl});dl[1].set({intensity:.5*s.dawn*pl,r:70+110*s.dawn});dl[2].set({intensity:.55*s.dawn*pl});
    V.haze.alpha=V.hazeK*(1-.4*s.dawn);
    /* the Wanderer */
    V.hero.c.position.set(s.x,WY);V.hero.play(s.walking?"walk":"idle");const L=lc(s);
    V.lamp.set({x:L.x,y:L.y,intensity:(s.dim>0?.16:.5)*(V.art?.55:1),r:s.dim>0?60:(V.art?70:90)});V.lampC.position.set(L.x,L.y);V.lampC.alpha=s.dim>0?.35:1;
    /* the seven lights */
    for(let i=0;i<7;i++){const l=s.lights[i],ready=l.cool<=0,pul=rm?0:Math.sin(tt*3+i)*.08;
      if(l.fly>0){const e=eo(1-l.fly/FLY);V.ls[i].set({x:lerp(l.fx,l.tx,e),y:lerp(l.fy,l.ty,e),intensity:1,r:44});V.core[i].position.set(lerp(l.fx,l.tx,e),lerp(l.fy,l.ty,e));V.core[i].alpha=1;V.core[i].scale.set(1.2*V.cw/V.core[i].texture.width)}
      else{V.ls[i].set({x:l.x,y:l.y,intensity:ready?(s.st===2?.55:.7)+pul:.12,r:ready?(s.st===2?24:34):20});V.core[i].position.set(l.x,l.y);V.core[i].alpha=ready?1:.35;V.core[i].scale.set(V.cw/V.core[i].texture.width)}}
    /* recovery rings and streaks */
    const g=V.rg;g.clear();for(let i=0;i<7;i++){const l=s.lights[i];
      if(l.fly>0){const e=eo(1-l.fly/FLY),x=lerp(l.fx,l.tx,e),y=lerp(l.fy,l.ty,e);g.moveTo(l.fx,l.fy).lineTo(x,y).stroke({width:3,color:GLOW[i],alpha:.8*(l.fly/FLY)})}
      else if(l.cool>0){g.circle(l.x,l.y,9).stroke({width:1.5,color:0xFFFFFF,alpha:.18});g.moveTo(l.x,l.y-9).arc(l.x,l.y,9,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-l.cool/RECOV)).stroke({width:2.5,color:GLOW[i],alpha:.9})}}
    /* wisps */
    for(let i=0;i<MAXW;i++){const w=s.wisps[i],sp=V.ws[i];if(!w.on){sp.visible=false;V.wg[i].visible=false;continue}
      const a=w.dead?(w.wait>0?1:Math.max(0,1-w.dying/.4)):1;sp.visible=a>0;V.wg[i].visible=sp.visible;if(!sp.visible)continue;
      const sc=(.8+.55*cl((w.y-HOR)/380,0,1))*WK,bob=rm?0:Math.sin(tt*3.3+w.ph)*1.5;
      if(w.fast){const tx=wispTex(V,1,Math.floor((tt+w.ph)*WISP_FPS[1])%2);if(sp.texture!==tx){sp.texture=tx;sp.anchor.set(.5,.5)}const ang=Math.atan2(w.vy,w.vx),left=Math.cos(ang)<0,k=V.art?.5:1;sp.rotation=left?ang-Math.PI:ang;sp.scale.set((left?-1:1)*sc*k,sc*k)}
      else{const tx=wispTex(V,0,rm?0:[0,1,2,1][Math.floor((tt+w.ph)*WISP_FPS[0])%4]);if(sp.texture!==tx){sp.texture=tx;sp.anchor.set(.5,.55)}sp.rotation=0;const k=V.art?.5:1;sp.scale.set(sc*k,sc*k)}
      sp.position.set(w.x,w.y+bob);sp.alpha=a;const gl=V.wg[i];gl.position.set(w.x,w.y+bob);gl.alpha=.45*a;gl.width=gl.height=(w.fast?80:66)*sc}
    /* violet strands from the Void to the lantern and to drifting lights (Wave II) */
    const sg=V.str;sg.clear();if(s.st===1&&s.sw>.3){const k=cl((s.sw-.3)/.7,0,1),ph=rm?0:tt*1.2,fy=FACE_Y+vy-ROBE_TOP+10,al=s.walking?.18:.5;
      for(let i=0;i<3;i++){const sx=VOID_X+(i-1)*14,ex=L.x+(i-1)*4,ey=L.y-10,mx=lerp(sx,ex,.5)+Math.sin(ph+i*1.9)*18,my=lerp(fy,ey,.5);
        sg.moveTo(sx,fy).quadraticCurveTo(mx,my,ex,ey).stroke({width:2,color:VIOLET,alpha:al*k});sg.moveTo(sx,fy).quadraticCurveTo(mx,my,ex,ey).stroke({width:.8,color:PALEV,alpha:al*.5*k})}
      for(const l of s.lights)if(l.out>.2){sg.moveTo(VOID_X,fy).quadraticCurveTo((VOID_X+l.x)/2+Math.sin(ph+l.i)*8,(fy+l.y)/2,l.x,l.y).stroke({width:1.5,color:0xB58AE8,alpha:.45*l.out*k})}}
    /* progress track: a hairline with the wave borders and a gold dot (it slips back in Wave II) */
    const pg=V.pg;pg.clear();const ty=TRK[2]-(TRK[2]-TRK[1])*s.p;pg.moveTo(TRK[0],TRK[1]).lineTo(TRK[0],TRK[2]).stroke({width:3,color:LEAD,alpha:.5});pg.moveTo(TRK[0],TRK[1]).lineTo(TRK[0],TRK[2]).stroke({width:1.2,color:0xB8AFD0,alpha:.4});
    for(const q of [0,1/3,2/3,1]){const y=TRK[2]-(TRK[2]-TRK[1])*q;pg.circle(TRK[0],y,3).fill({color:LEAD,alpha:.6}).stroke({width:1,color:0xB8AFD0,alpha:.6})}
    pg.circle(TRK[0],ty,6).fill({color:GOLD,alpha:.95}).stroke({width:2,color:LEAD});
    V.dz.alpha=rm?(s.dim>0?.3:0):Math.min(.4,s.dim*.2);
    V.key.set({intensity:.2+.2*s.dawn,r:240+100*s.dawn});if(V.rain)V.rain.set({rate:40*(1-s.dawn)});
    for(const e of s.fx)fxEvent(V,s,e);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function fxEvent(V,s,e){if(!P.burst)return;const rm=P.rm||!!s.rm,x=e[1],y=e[2];
  if(e[0]==="send"){P.pulse(x,y,{color:GLOW[e[3]],r:40,dur:.4});if(!rm)P.burst(x,y,{preset:"sparks",n:6,color:GLOW[e[3]]})}
  else if(e[0]==="pop"){P.burst(x,y,{preset:"sparks",n:rm?4:12,color:VIOLET});P.pulse(x,y,{color:GLOW[e[3]],r:34,dur:.4})}
  else if(e[0]==="hit"){P.pulse(x,y,{color:0x4A2A78,r:60,dur:.6});if(!rm)P.burst(x,y,{preset:"dust",n:8,color:0x2A1840})}
  else if(e[0]==="tap"){P.pulse(x,y,{color:0xB8AFD0,r:22,dur:.3})}
  else if(e[0]==="step"){if(!rm)P.burst(x,y,{preset:"dust",n:3,color:0x8A7F9C})}}
/* a painted atlas sprite (game size = rect / 2) or its code stand-in (name without pose) */
function at(V,n){const r=R[n];const t=r&&P.frameTex("atl",r);return t||T(V,n==="wisp0"?"wisp0":n)}
function wispTex(V,kind,i){const n="wisp_"+kind+"_"+"abc"[i],r=R[n],t=r&&P.frameTex("atl",r);return V.T["w"+n]||(V.T["w"+n]=t||T(V,"wisp"+kind))}
/* code-painted stand-ins: soft gradients and translucent layers in the land palette */
function T(V,n){if(V.T[n])return V.T[n];const lg=(c,a,b,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g};let tx;
  if(n==="ground")tx=P.make("b16-ground",TILE,TILE,(c,w,h)=>{c.fillStyle=lg(c,"#3a3048","#2a2236",h);c.fillRect(0,0,w,h);let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
    for(let i=0;i<70;i++){const x=r()*w,y=r()*h,rw=3+r()*10,rh=1.5+r()*3.5,lt=r()<.45;c.fillStyle=lt?"rgba(110,92,128,.22)":"rgba(14,10,24,.3)";
      for(const dx of [-w,0,w])for(const dy of [-h,0,h]){c.beginPath();c.ellipse(x+dx,y+dy,rw,rh,0,0,7);c.fill()}}});
  else if(n==="haze")tx=P.make("b16-haze",4,128,(c,w,h)=>{c.fillStyle=lg(c,"rgba(96,78,126,.42)","rgba(60,46,86,0)",h);c.fillRect(0,0,w,h)});
  else if(n==="band")tx=P.make("b16-band",4,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(120,50,130,0)");g.addColorStop(.35,"rgba(150,64,138,.8)");g.addColorStop(.62,"rgba(255,190,96,.95)");g.addColorStop(1,"rgba(255,224,150,0)");c.fillStyle=g;c.fillRect(0,0,w,h)});
  else if(n==="sky")tx=P.make("b16-sky",4,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#2A1838");g.addColorStop(.45,"#6A2E5C");g.addColorStop(.8,"#C86A5C");g.addColorStop(1,"#F2B470");c.fillStyle=g;c.fillRect(0,0,w,h)});
  else if(n==="core")tx=P.make("b16-core",32,32,(c,w)=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.3,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,w);
    c.fillStyle="#FFF";c.beginPath();c.moveTo(16,4);c.lineTo(22,16);c.lineTo(16,28);c.lineTo(10,16);c.closePath();c.fill()});
  else if(n==="robe")tx=P.make("b16-robe",300,300,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#241638");g.addColorStop(.5,"#150E24");g.addColorStop(1,"#0B0716");
    c.fillStyle=g;c.beginPath();c.moveTo(150,4);c.quadraticCurveTo(104,14,92,70);c.quadraticCurveTo(70,150,20,296);c.lineTo(280,296);c.quadraticCurveTo(230,150,208,70);c.quadraticCurveTo(196,14,150,4);c.fill();
    c.strokeStyle="rgba(150,100,220,.45)";c.lineWidth=3;c.stroke();c.fillStyle="rgba(8,4,16,.8)";c.beginPath();c.ellipse(150,84,40,48,0,0,7);c.fill()});
  else if(n==="face")tx=P.make("b16-face",64,74,(c,w,h)=>{const g=c.createRadialGradient(32,36,2,32,37,34);g.addColorStop(0,"#C9BEDD");g.addColorStop(.65,"#7C6C9C");g.addColorStop(1,"rgba(60,40,96,0)");c.fillStyle=g;c.beginPath();c.ellipse(32,37,28,34,0,0,7);c.fill();
    c.fillStyle="#120A20";c.beginPath();c.ellipse(21,32,6,9,.15,0,7);c.fill();c.beginPath();c.ellipse(43,32,6,9,-.15,0,7);c.fill();c.fillStyle="#E8DCFF";c.fillRect(19,29,3,3);c.fillRect(41,29,3,3);
    c.strokeStyle="#241438";c.lineWidth=2;c.beginPath();c.moveTo(24,52);c.quadraticCurveTo(32,53,40,52);c.stroke()});
  else if(n==="swirl")tx=P.make("b16-swirl",160,160,(c,w)=>{c.translate(80,80);c.lineCap="round";for(let j=0;j<3;j++){for(const [lw,col] of [[7,"rgba(138,90,208,.18)"],[2.4,"rgba(224,200,255,.7)"]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();
      for(let i=0;i<=60;i++){const u=i/60,r=4+u*70,an=u*6+j*2.094;if(i)c.lineTo(Math.cos(an)*r,Math.sin(an)*r);else c.moveTo(Math.cos(an)*r,Math.sin(an)*r)}c.stroke()}}});
  else if(n==="hand")tx=P.make("b16-hand",64,52,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#2A1A44");g.addColorStop(1,"#120A22");c.fillStyle=g;c.beginPath();c.moveTo(6,10);c.quadraticCurveTo(30,0,52,14);
    for(let i=0;i<4;i++){c.lineTo(54-i*13,14+i*3);c.quadraticCurveTo(50-i*13,50-i*3,44-i*13,44-i*2)}c.lineTo(8,34);c.closePath();c.fill();c.strokeStyle="rgba(150,100,220,.4)";c.lineWidth=2;c.stroke()});
  else if(n==="wisp0")tx=P.make("b16-wisp0",44,52,(c,w,h)=>{const g=c.createRadialGradient(22,24,2,22,26,24);g.addColorStop(0,"rgba(120,90,180,.55)");g.addColorStop(1,"rgba(80,50,140,0)");c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle="#150E22";c.beginPath();c.moveTo(22,6);c.quadraticCurveTo(38,10,36,28);c.quadraticCurveTo(34,40,28,48);c.quadraticCurveTo(22,40,16,48);c.quadraticCurveTo(8,38,8,26);c.quadraticCurveTo(8,10,22,6);c.fill();
    c.strokeStyle="rgba(170,130,230,.7)";c.lineWidth=1.6;c.stroke();c.fillStyle="#E4D8FA";c.fillRect(15,22,4,5);c.fillRect(25,22,4,5)});
  else if(n==="wglow")tx=P.make("b16-wglow",64,64,(c,w)=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,"rgba(150,100,230,.7)");g.addColorStop(.5,"rgba(110,70,190,.3)");g.addColorStop(1,"rgba(90,60,160,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  else if(n==="wisp1")tx=P.make("b16-wisp1",60,30,(c,w,h)=>{const g=c.createRadialGradient(36,15,1,36,15,26);g.addColorStop(0,"rgba(130,90,200,.5)");g.addColorStop(1,"rgba(90,60,160,0)");c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle="#150E22";c.beginPath();c.moveTo(4,15);c.quadraticCurveTo(26,4,46,8);c.quadraticCurveTo(58,15,46,22);c.quadraticCurveTo(26,26,4,15);c.fill();c.strokeStyle="rgba(170,130,230,.7)";c.lineWidth=1.4;c.stroke();c.fillStyle="#E4D8FA";c.fillRect(40,11,3,4)});
  return V.T[n]=tx}
/* bloom 3 s: the seven lights rise from the orbit and flare into one star over the Wanderer; the Void unravels into violet sparks; dawn breaks plum, then gold.
   Reduce Motion: k is always 1, so this is a still of the last frame (star, no Void, dawn sky). */
function bloomView(s,V,k){const rm=P.rm||!!s.rm;
  if(!V.bl){V.bl={g:new PIXI.Graphics(),star:P.light({r:10,color:0xFFF6D0,intensity:0}),halo:P.light({r:10,color:0xFFD27A,intensity:0}),snd:false};V.bl.g.blendMode="add";V.bl.g.zIndex=63;P.world.addChild(V.bl.g)}
  const B=V.bl,g=B.g;g.clear();const e=rm?1:eo(k),sx=s.x+STAR[0],sy=WY+STAR[1];
  if(!B.snd&&k>.2&&!rm){B.snd=true;snd("dawn");if(P.burst){P.burst(VOID_X,FACE_Y,{preset:"sparks",n:20,color:VIOLET});P.pulse(sx,sy,{color:0xFFF1C8,r:120,dur:.9})}}
  /* the Void: it fades as the swirl spins out; sparks stream away from the face */
  const va=rm?0:1-eo((k-.15)/.5);V.vc.alpha=Math.max(0,va);V.swirl.width=V.swirl.height=SWS[V.art?1:0]*(1+e*.9);V.swirl.alpha*=Math.max(0,va);
  if(!rm){for(let i=0;i<40;i++){const age=cl((k-.15)/.55-i/40*.3,0,1);if(age<=0||age>=1)continue;const r=10+age*age*130+(i%3)*4,an=i*2.399+age*6;
      g.circle(VOID_X+Math.cos(an)*r,FACE_Y+Math.sin(an)*r*.8,i%4?1.8:2.6).fill({color:i%3?0xB58AE8:PALEV,alpha:(1-age)*.9})}}
  /* dawn: the plum-gold sky fades in over the whole sky, robe and all; the line brightens */
  V.sky.alpha=rm?.94:.94*eo((k-.3)/.5);V.dawnB.alpha=Math.max(V.dawnB.alpha,rm?1:Math.min(1,.9+eo((k-.2)/.4)*.1));
  V.dawnL[1].set({intensity:.6+.3*e,r:180+60*e});
  /* the seven lights rise and merge into the star */
  for(let i=0;i<7;i++){const l=s.lights[i],u=rm?1:eo(k*2.4-i*.04),x=lerp(l.x,sx,u)+(rm?0:Math.sin(u*Math.PI)*(i-3)*4),y=lerp(l.y,sy,u)-(rm?0:Math.sin(u*Math.PI)*8),al=1-eo((u-.55)/.45);
    V.ls[i].set({x,y,intensity:Math.max(0,al),r:34});V.core[i].position.set(x,y);V.core[i].alpha=Math.max(0,al)}
  const st=rm?1:eo((k-.22)/.25);B.star.set({x:sx,y:sy,intensity:st,r:22+34*st});B.halo.set({x:sx,y:sy,intensity:.5*st,r:60+60*st});
  if(st>0){g.moveTo(sx-26*st,sy).lineTo(sx+26*st,sy).stroke({width:2.5,color:0xFFF1C0,alpha:st});g.moveTo(sx,sy-26*st).lineTo(sx,sy+26*st).stroke({width:2.5,color:0xFFF1C0,alpha:st});
    g.moveTo(sx-14*st,sy-14*st).lineTo(sx+14*st,sy+14*st).stroke({width:1.5,color:0xFFF1C0,alpha:st*.8});g.moveTo(sx-14*st,sy+14*st).lineTo(sx+14*st,sy-14*st).stroke({width:1.5,color:0xFFF1C0,alpha:st*.8})}
  V.lamp.set({intensity:.5+.3*e,r:100});V.rg&&V.rg.clear();V.str&&V.str.clear()}
})();
