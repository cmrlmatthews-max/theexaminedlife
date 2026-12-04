/* Sisyphus’s Hill (sisyphus): Camus, Level I. Brief C.3 of examined-life-build-plan-6.md (take-over run, December 2026).
   Fixed camera (180,390), tight cover 468 x 832 (art/FRAMES-l1.md). The hill path is the polyline PATH in the Constants (the lead swaps in the traced path).
   Rules: draw circles with one finger on the lower half (each quarter turn = one push, at most 8 a second; arrow keys in turn around the circle).
   Stop: the boulder holds still 1.5 s, then slips back slowly (.03 of the path a second, never below .12 under its best). Moments drift down every 6 s; tap one (within 17 units) to notice it.
   Stage I Night: climb; at 92% the boulder wobbles and rolls back; notebook. Stage II The Walk Down: hold to walk (speed 0-30 by hold time); a moment opens (1.5 s) only below 15 u/s; six moments, each counts twice.
   Stage III Dawn: storm fades over 30 s; climb; children’s ball twice; the top always ends the stage: boulder rolls, he sits and smiles, ball and glove.
   Lanterns: 2 = missed <= 2, 3 = missed 0. Art handoff: tools/kits/p50/sisyphus.art.md. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={far:"34867c0173109d1bd6b130ade5ebcd82.webp",dawn:"80bb31873e0e0cb304071f43f841de55.webp",mid:"e9c44506ec057d7fec671c7ce7c451d4.webp",play:"b5030f371f78d8916901497218cb3d78.webp",near:"740ab8dcf6b35b88b26384dd577a2d30.webp",plate:"2168739e7f0322eb7177025987614009.webp",atl:"dd12f40d376887d05ff44224765cc68d.webp",wp:"71e62ef57083aa91d174acf0938458ee.webp",cam:"cab623fc6870449878e19114cc1f0c73.webp",kid:"9020b7ffab9d595332ffb56a48cddd67.webp",fr:"5499da1393c770d20638a1dddc956b89.webp",walk:"722a3398001272ffef27395bfcc9f0e9.webp"};
/* atlas rects [x,y,w,h] in px (game size = half); sheet key per name in RK (default atl) */
const R={"boulder-gold":[2,2,174,169],boulder:[178,2,160,157],lantern:[340,2,48,100],rock:[390,2,112,86],boat:[504,2,61,84],glove:[567,2,76,77],flower:[645,2,50,75],notebook:[697,2,100,65],gull:[799,2,96,58],ball:[897,2,56,55],lizard:[955,2,96,44],chip:[1053,2,56,43],friend:[0,0,84,148],friend2:[84,0,84,148]};
const RK={friend:"fr",friend2:"fr"},ALIAS={bird:"gull"};
/* ---------- constants (design units 360 x 780) ---------- */
const PATH=[[25,623],[169,544],[244,506],[283,465],[236,429],[159,407],[108,363],[155,317],[226,278],[293,235],[328,197],[329,156]]; /* the hill path, foot to summit: traced from the painted play layer (manifest.json) */
const CAMUS=[302,136]; /* Camus stands on the skyline by the summit (manifest summit_stand is (320,138); moved left so the seated Wanderer does not overlap him) */
const SCALE=1/2.2; /* sheet px to units for the character sheets (2.2 px per unit) */
const COVER=[468,832,-54,-26]; /* tight cover: w, h, x, y of each layer node (FRAMES-l1.md) */
const CAMXY=[180,390]; /* fixed camera */
const HORIZON=332; /* sea horizon y (code stand-in sea; the painted layers agree) */
const BOT=.1,TOP=1,RISE=.92; /* boulder rest progress at the foot; summit; Stage I roll-back threshold */
const STEP=.0035,HOLD=1.5,SLIP=.03,FLOOR=.12,MAXPUSH=8; /* progress per push; hold s; slip per s; slip floor under best; pushes per second */
const QUARTER=Math.PI/2,CORNER=1,SAMPLE=7,CIRCY=390,THUMB=660; /* quarter turn; min sample chord (units); circling zone top; taps below are ignored */
const TOUCH=17,EVERY=6,FIRST=2,FALLV=38; /* notice radius; seconds between moments; first moment time; fall speed u/s */
const U1=.97,END1=.16,U2=[.86,.74,.62,.5,.38,.26],RANGE=50,OPEN=1.5,SLOW=15,VMAX=30,RAMP=10,CLOSE=.4,SHOW=150; /* Stage II: start and end progress, moment positions, range, open s, slow limit, top speed, speed gain per s of hold */
const KIND0=["flower","boat","bird"],KIND1=["gull","lizard","friend","gull","lizard","friend2"],NMOM=[5,6,3],SMAX=22; /* moments by stage; smile slots */
const BALLT=[11,20],KID=[[112,528],[136,516]],BALLDUR=1.8,BACKDUR=.8; /* Stage III ball launch times, children, flight s, return s */
const BR=40,MX=32,BEHIND=76,BALLTOUCH=30; /* boulder radius; side offset; how far behind the boulder the Wanderer stands (path units); tap radius for the moving ball only */ /* boulder radius; Stage II moment side offset */
const METER=[180,70,8.4,14]; /* smile meter: centre x, y, slot spacing, curve depth */
const CLIP={push:"reach",walk:"walk",idle:"idle",sit:"kneel"}; /* hero clips (code figure now; the art sheet later) */
const GOLD=0xF5C66A,LEAD=0x100B15,DAWN=0xFFC98A;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const snd=n=>{if(typeof sfx==="function")try{sfx("sy6_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.sy6_push){Object.assign(SFX,{
  sy6_push:()=>{aNoise(.18,{type:"lowpass",f:260,to:140,q:.6,a:.02,v:.05});aTone(AN(-24),.14,{v:.05,type:"triangle",lp:300})},
  sy6_notice:()=>{aTone(AN(24),.9,{v:.05,lp:3000});aTone(AN(31),.7,{v:.025,at:.03,lp:3200})},
  sy6_roll:()=>{aNoise(1.6,{type:"lowpass",f:200,to:90,q:.5,a:.3,v:.08});aTone(AN(-30),1.4,{v:.05,type:"triangle",lp:200})},
  sy6_step:()=>aNoise(.07,{type:"lowpass",f:500,q:.5,v:.03}),
  sy6_open:()=>aArp([0,4,7],.07,{d:.9,v:.05,lp:2600}),
  sy6_ball:()=>{aTone(AN(-5),.1,{to:AN(-12),v:.06,lp:900});aNoise(.05,{f:900,q:.7,v:.03})},
  sy6_shout:()=>{aTone(AN(12),.18,{to:AN(17),v:.04,type:"triangle",lp:1800});aTone(AN(16),.16,{v:.03,at:.1,lp:2000})},
  sy6_summit:()=>{aArp([0,4,7,12,16],.1,{d:2,v:.055,lp:2800});aNoise(.8,{type:"highpass",f:1800,to:4000,q:.4,a:.2,v:.03})}});
  if(typeof GAP!=="undefined"){GAP.sy6_push=.09;GAP.sy6_step=.35}}

/* ---------- path helpers ---------- */
const CUM=[0];for(let i=1;i<PATH.length;i++)CUM.push(CUM[i-1]+Math.hypot(PATH[i][0]-PATH[i-1][0],PATH[i][1]-PATH[i-1][1]));
const LEN=CUM[CUM.length-1],A={x:0,y:0,tx:1,ty:0,nx:0,ny:-1},B={x:0,y:0,tx:1,ty:0,nx:0,ny:-1},CR={y:0,u:0};
/* pa(u,o): point, unit tangent and upward normal of the path at progress u (0..1) */
function pa(u,o){const d=cl(u,0,1)*LEN;let i=1;while(i<PATH.length-1&&CUM[i]<d)i++;const a=PATH[i-1],b=PATH[i],sl=CUM[i]-CUM[i-1],k=sl?(d-CUM[i-1])/sl:0;
  o.x=lerp(a[0],b[0],k);o.y=lerp(a[1],b[1],k);o.tx=(b[0]-a[0])/sl;o.ty=(b[1]-a[1])/sl;o.nx=o.ty;o.ny=-o.tx;if(o.ny>0){o.nx=-o.nx;o.ny=-o.ny}return o}
/* cross(x): the first crossing of the path from the top at column x -> CR.y, CR.u */
function cross(x){let by=1e9;for(let i=1;i<PATH.length;i++){const a=PATH[i-1],b=PATH[i],dx=b[0]-a[0];if(!dx||x<Math.min(a[0],b[0])||x>Math.max(a[0],b[0]))continue;
  const k=(x-a[0])/dx,y=a[1]+k*(b[1]-a[1]);if(y>110&&y<by){by=y;CR.y=y;CR.u=(CUM[i-1]+k*(CUM[i]-CUM[i-1]))/LEN}}return by<1e9}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
function mkMoms(s,n){const a=[];for(let i=0;i<n;i++)a.push({on:false,state:0,kind:"",x:0,y:0,ly:0,u:0,t:0,o:0,v:0});return a}
function setStage(s,n){s.st=n;s.stT=0;s.p=BOT;s.hold=0;s.hi=BOT;s.out=null;s.u=U1;s.hT=0;s.spd=0;s.stp=0;s.sec=-1;s.cd=false;s.hx=s.hy=0;s.hd=null;s.acc=0;s.nSp=0;s.nb=0;s.chip=0;s.sit=0;s.ball2=0;s.pushT=9;
  s.ball=null;s.bN=0;s.shout=0;s.fc=1;s.smb=0;s.mm=mkMoms(s,NMOM[n]);
  if(n===1)s.mm.forEach((m,i)=>{pa(U2[i],A);m.u=U2[i];m.kind=KIND1[i];m.on=true;m.x=cl(A.x+(i%2?MX:-MX),24,336);m.y=A.y-14});
  s.dawn=n===0?0:n===1?.15:.15;s.wu=n===1?U1:BOT-BEHIND/LEN}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
/* a push: at most MAXPUSH in any second (mash guard) */
function push(s){if(s.out||s.st===1)return false;if(s.t-s.pt[s.pi]<1)return false;s.pt[s.pi]=s.t;s.pi=(s.pi+1)%MAXPUSH;
  s.p=Math.min(TOP,s.p+STEP);s.hi=Math.max(s.hi,s.p);s.hold=0;s.pushT=0;s.pushes++;snd("push");pa(s.p,A);s.fx.push(["push",A.x-A.tx*6,A.y]);return true}
/* circling: heading turn between touch samples; each quarter turn (either way) is a push */
function circ(s,inp){const d=inp.down;
  if(!d||d.y<CIRCY){s.cd=false;return}
  if(!s.cd){s.cd=true;s.hx=d.x;s.hy=d.y;s.hd=null;s.acc=0;return}
  const dx=d.x-s.hx,dy=d.y-s.hy;if(dx*dx+dy*dy<SAMPLE*SAMPLE)return;
  const h=Math.atan2(dy,dx);if(s.hd!==null){let t=h-s.hd;if(t>Math.PI)t-=2*Math.PI;else if(t<-Math.PI)t+=2*Math.PI;
    if(Math.abs(t)>CORNER)s.acc=0; /* a sharp corner is no part of a circle */
    else{if(s.acc*t<0)s.acc=0;s.acc+=t;while(Math.abs(s.acc)>=QUARTER){s.acc-=Math.sign(s.acc)*QUARTER;push(s)}}}
  s.hd=h;s.hx=d.x;s.hy=d.y}
/* arrow keys in turn around the circle (R, D, L, U): each step to a neighbour direction is a push; also the ghost pad */
function keySec(s,k){if(s.sec>=0){const df=(k-s.sec+4)%4;if(df===1||df===3)push(s)}s.sec=k}
function keys(s,inp){let any=false;
  if(inp.rTap){keySec(s,0);any=true}if(inp.dTap){keySec(s,1);any=true}if(inp.lTap){keySec(s,2);any=true}if(inp.uTap){keySec(s,3);any=true}
  if(!any&&(inp.dx||inp.dy)){const k=((Math.round(Math.atan2(inp.dy,inp.dx)/QUARTER)%4)+4)%4;if(k!==s.sec)keySec(s,k)}}
function note(s,m,w){m.state=1;m.t=0;s.noticed++;s.smile=Math.min(SMAX,s.smile+w);s.lants.push(m.u);s.lta.push(s.t);snd("notice");s.fx.push(["note",m.x,m.y,s.smile-1])}
function missed(s,m){m.state=2;m.t=0;s.missed++}
/* a tap: notices the nearest moment within TOUCH units; a tap that hits nothing does nothing */
function tapAt(s,x,y){if(s.out)return;let best=null,bd=TOUCH*TOUCH+.01;
  for(const m of s.mm){if(!m.on||m.state!==0||(s.st===1&&m.o<1))continue;const d=(m.x-x)*(m.x-x)+(m.y-y)*(m.y-y);if(d<=bd){bd=d;best=m}}
  if(best){note(s,best,s.st===1?2:1);return}
  const b=s.ball;if(b&&b.ph===0&&b.k>.05){const d=(b.x-x)*(b.x-x)+(b.y-y)*(b.y-y);if(d<=BALLTOUCH*BALLTOUCH)ballBack(s,b)}} /* the ball is a moving target: it alone gets a 30-unit radius (all other moments keep 17) */
/* Z / A / B: notice the lowest moment (the lowest open one in Stage II) */
function noticeLow(s){if(s.out||s.pushT<.25)return; /* stop circling first: the last push must be 0.25 s ago */
  let best=null;for(const m of s.mm){if(!m.on||m.state!==0||(s.st===1&&m.o<1))continue;if(!best||m.y>best.y)best=m}
  const b=s.ball;if(b&&b.ph===0&&b.k>.05&&(!best||b.y>best.y)){ballBack(s,b);return}if(best)note(s,best,s.st===1?2:1)}
function ballBack(s,b){b.ph=1;b.t=0;b.x0=b.x;b.y0=b.y;s.noticed++;s.smile=Math.min(SMAX,s.smile+1);s.shout=.9;snd("shout");snd("ball");s.fx.push(["note",b.x,b.y,s.smile-1],["ball",b.x,b.y])}
function stepBall(s,dt){let b=s.ball;
  if(!b){if(s.st===2&&!s.out&&s.bN<2&&s.stT>=BALLT[s.bN]){const k=s.bN%2;pa(s.wu,A);b=s.ball={ph:0,t:0,k:0,kid:k,x:KID[k][0],y:KID[k][1],x0:KID[k][0],y0:KID[k][1],x1:Math.max(40,A.x+10),y1:Math.min(A.y-44,600)};s.bN++;snd("ball");s.fx.push(["ball",b.x,b.y])}return}
  b.t+=dt;
  if(b.ph===0){b.k=b.t/BALLDUR;if(b.k>=1){b.k=1;missed(s,{state:0});b.ph=2;b.t=0}
    const bo=Math.abs(Math.sin(b.k*Math.PI*3))*26*(1-b.k*.4);b.x=lerp(b.x0,b.x1,b.k);b.y=lerp(b.y0,b.y1,b.k)-bo;if(b.k>=1)s.fx.push(["ball",b.x,b.y])}
  else if(b.ph===1){const k=Math.min(1,b.t/BACKDUR);b.x=lerp(b.x0,KID[b.kid][0],k);b.y=lerp(b.y0,KID[b.kid][1],k)-30*k*(1-k)*4;if(k>=1){s.ball=null}}
  else{b.x-=dt*40;b.y+=dt*4;if(b.t>.9)s.ball=null}}
function stepMoms(s,dt){const st=s.st;
  if(st!==1&&!s.out){while(s.nSp<NMOM[st]&&s.stT>=FIRST+EVERY*s.nSp){const m=s.mm[s.nSp],x=110+rnd(s)*185;cross(x);m.on=true;m.state=0;m.kind=KIND0[s.nSp%3];m.x=x;m.y=70;m.ly=CR.y;m.u=CR.u;m.t=0;s.nSp++}}
  for(const m of s.mm){if(!m.on)continue;
    if(m.state===1){m.t+=dt;if(m.t>1.6&&st!==1)m.on=false;continue}
    if(m.state===2){m.t+=dt;if(m.t>1.0)m.on=false;continue}
    if(st!==1){if(!s.out){m.y+=FALLV*dt;if(m.y>=m.ly){m.y=m.ly;missed(s,m)}}continue}
    const da=(m.u-s.u)*LEN;if(da<-SHOW)continue;m.v=Math.min(1,m.v+dt*1.6);
    if(Math.abs(da)<=RANGE){if(s.spd<SLOW){if(m.o<1){m.o=Math.min(1,m.o+dt/OPEN);if(m.o>=1){snd("open");s.fx.push(["open",m.x,m.y])}}}else m.o=Math.max(0,m.o-dt/CLOSE)}
    if(da>RANGE)missed(s,m)}}
function walk(s,dt,inp){const hd=!!(inp.down||inp.dy>0);if(hd)s.hT+=dt;else s.hT=0;s.spd=hd?Math.min(VMAX,RAMP*s.hT):0;
  if(s.spd>0){s.u=Math.max(0,s.u-s.spd*dt/LEN);s.stp+=s.spd*dt;if(s.stp>=14){s.stp=0;snd("step");pa(s.u,A);s.fx.push(["step",A.x,A.y])}}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="roll"){if(o.t>=o.rs&&o.t<o.rs+o.rd){if(!o.sn){o.sn=1;snd("roll")}const k=(o.t-o.rs)/o.rd;s.p=BOT+(o.p0-BOT)*(1-k*k);}
    else if(o.t>=o.rs+o.rd){s.p=BOT;s.nb=Math.min(1,(o.t-o.rs-o.rd)/.8)}if(o.t>=2.7){goStage(s,1)}return}
  if(o.k==="chip"){s.chip=Math.min(1,o.t/.8);if(o.t>=1.8)goStage(s,2);return}
  if(o.k==="top"){if(o.t>=o.rs&&o.t<o.rs+o.rd){if(!o.sn){o.sn=1;snd("roll")}const k=(o.t-o.rs)/o.rd;s.p=BOT+(1-BOT)*(1-k*k)}else if(o.t>=o.rs+o.rd)s.p=BOT;
    if(o.t>=2.5&&!s.sit){s.sit=1;snd("summit");pa(s.wu,A);s.fx.push(["summit",A.x,A.y-40])}if(s.sit)s.smb=Math.min(1,(o.t-2.5)/1.2);
    if(o.t>=3.2)s.ball2=Math.min(1,(o.t-3.2)/.6);if(o.t>=4.4)return"win"}}

PAINT.game({id:"sisyphus",who:"camus",land:"l1",title:"Sisyphus’s Hill",
  setup:["Help me with this. It rolls back down near the top. It always does.","Push anyway, and keep your eyes open on the way up."],
  how:"Draw circles to push. Stop and tap the small things you notice.",
  goal:"Push the boulder up the hill, and notice the small things that fall.",
  ctl:"Circle a finger on the lower half to push, stop and tap what falls, and hold to walk down (arrow keys in turn; Z notices).",
  stages:["Night","The Walk Down","Dawn"],
  lines:[null,"Walk down slowly. This is the part I like best.","Again. The struggle itself is enough to fill a heart."],
  win:"There. You’re smiling, and it’s rolling back down again. That’s the whole secret.",
  walk:["Take the notebook. I wrote the absurd down before I could live with it.","Take the chip anyway. The hill will still be here tomorrow.","Take the glove. I learned more about people in goal than anywhere else."],
  fl:["You climbed, and the hill gave you something.","You noticed nearly everything on the way.","Not one small thing slipped past you."],
  flNext:["Stop pushing for a breath and tap what falls.","Walk down slowly and let each one open."],
  pad:true,ab:true,bloomT:4,art:ART,
  init(s){Object.assign(s,{missed:0,noticed:0,pushes:0,smile:0,lants:[],lta:[],seed:4241,fx:[],pt:[-9,-9,-9,-9,-9,-9,-9,-9],pi:0,ca:0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;const st=s.st;
    /* input first: taps, A / B / Z, then circling or walking, then the timers */
    for(const tp of inp.taps||[])if(tp.y<=THUMB)tapAt(s,tp.x,tp.y);
    if(inp.aTap||inp.bTap)noticeLow(s);
    if(!s.out){if(st===1)walk(s,dt,inp);else{circ(s,inp);keys(s,inp)}}else s.spd=0;
    s.pushT+=dt;
    if(st!==1&&!s.out){s.hold+=dt;if(s.hold>HOLD){const ov=Math.min(dt,s.hold-HOLD),fl=Math.max(BOT,s.hi-FLOOR);s.p=Math.max(fl,s.p-SLIP*ov)}}
    stepMoms(s,dt);if(st===2)stepBall(s,dt);if(s.shout>0)s.shout-=dt;
    if(st===0)s.dawn=0;else if(st===2)s.dawn=.15+.85*cl(s.stT/30,0,1);
    if(!s.out){
      if(st!==1)s.wu=Math.max(0,s.p-BEHIND/LEN);else s.wu=s.u;
      if(st===0&&s.p>=RISE)s.out={k:"roll",t:0,p0:s.p,rs:.6,rd:1.2};
      else if(st===1&&s.u<=END1)s.out={k:"chip",t:0};
      else if(st===2&&s.p>=TOP)s.out={k:"top",t:0,p0:s.p,rs:.4,rd:2,wu0:s.wu}}
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  rate(s){return s.missed===0?3:s.missed<=2?2:1},
  /* auto: taps the moment it can, else circles at about 6 pushes a second (Stage I and III); in Stage II walks, slowing near a moment and standing while it opens */
  auto(s,inp){if(s.out)return;
    if(s.st===1){let tg=null;for(const m of s.mm)if(m.on&&m.state===0){tg=m;break}
      if(tg){const da=(tg.u-s.u)*LEN;if(Math.abs(da)<=RANGE){if(tg.o>=1)P.autoTap(inp,tg.x,tg.y);return}
        if(da>-80&&da<0){if(s.hT<1.2)inp.down={x:180,y:500};return}}
      inp.down={x:180,y:500};return}
    let tg=null;for(const m of s.mm)if(m.on&&m.state===0&&(!tg||m.y>tg.y))tg=m;
    if(tg){P.autoTap(inp,tg.x,tg.y);return}
    const b=s.ball;if(b&&b.ph===0&&b.k>.08){P.autoTap(inp,b.x,b.y);return}
    s.ca+=.5;const x=180+40*Math.cos(s.ca),y=520+40*Math.sin(s.ca);inp.down={x,y};inp.drag={x,y,dx:0,dy:0};inp.fingers=1},

  /* ---------- view ---------- */
  build(s){const V={T:{}};s.V=V;
    V.scene=P.scene({land:"l1",layers:[{key:"far",depth:.15},Object.assign({key:"dawn",depth:.15,alpha:0},P.tex("dawn")?{}:{tint:DAWN}),{key:"mid",depth:.45},{key:"play",depth:1},{key:"near",depth:1.35}],fallback:{sky:["#1c1430","#4a2a44"]}});
    sizeNodes(V);V.lay={};for(const L of V.scene.layers)V.lay[L.key]=L;
    V.grade=P.grade&&P.grade("l1");P.vignette&&P.vignette({strength:.42});V.bloom=P.bloom&&P.bloom({strength:.45});
    V.key=P.light({x:300,y:110,r:260,color:GOLD,intensity:.28,flicker:.3});
    V.rain=P.particles&&P.particles("rain",{x:-20,y:0,w:W+40,h:H,parent:P.over,rate:70});
    const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
    const hill=new PIXI.Graphics();hill.zIndex=0;C.addChild(hill);if(!P.tex("play"))drawHill(hill);
    V.lan=[];for(let i=0;i<14;i++)V.lan.push(spr(V,"lantern",{ax:.5,ay:.9,parent:C,z:3,alpha:0}));
    V.mom=[];for(let i=0;i<6;i++){const c=new PIXI.Container();c.zIndex=6;c.visible=false;C.addChild(c);const g=P.sprite(P.radial("sy6-glow",128,[[0,"rgba(255,230,160,.95)"],[.4,"rgba(255,200,110,.35)"],[1,"rgba(255,190,90,0)"]]),{w:90,h:90,parent:c});g.blendMode="add";
      const b=spr(V,"flower",{parent:c});V.mom.push({c,g,b,k:""})}
    V.art=!!P.tex("atl");V.bo=P.sprite(T(V,"boulder"),{w:BR*2,h:BR*2,parent:C,z:8});V.boL=P.sprite(T(V,"boulderL"),{w:BR*2,h:BR*2,parent:C,z:9}); /* the painted boulder has its own light: the code overlay stays weak */
    {const z=SZ("boulder-gold");V.boGd=P.sprite(T(V,"boulder-gold"),{w:V.art?z[0]:BR*2,h:V.art?z[1]:BR*2,parent:C,z:8.5,alpha:0})}
    V.boG=P.sprite(P.radial("sy6-glow",128,[[0,"rgba(255,226,150,.9)"],[.5,"rgba(255,200,110,.3)"],[1,"rgba(255,190,90,0)"]]),{w:150,h:150,parent:C,z:7,alpha:0});V.boG.blendMode="add";
    V.hero=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:12,anchor:[.5,1],clips:{idle:[0,0],walk:[8,23]},style:{kind:"wanderer",height:90}},{x:0,y:600,scale:P.tex("walk")?.45:1,parent:C});V.hero.c.zIndex=10;
    V.shadow=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.45});
    if(P.tex("wp")){V.wp=P.frames({tex:"wp",cols:3,rows:1,count:3,anchor:[.5,.99],clips:{push:[0,0],sit:[1,1],kick:[2,2]}},{x:0,y:600,scale:SCALE,parent:C});V.wp.c.zIndex=10;V.wp.c.visible=false}
    V.rock=spr(V,"rock",{w:46,h:36,ax:.5,ay:.95,parent:C,z:9.5,alpha:0});
    V.cam=P.frames({tex:"cam",cols:3,rows:1,count:3,anchor:[.5,.99],clips:{idle:[0,0],smile:[1,1],nod:[2,2]},style:{kind:"thinker",height:92,palette:{cloak:"#7A5A38",skin:"#E3CDB4",trim:"#2A2420"}}},{x:CAMUS[0],y:CAMUS[1],scale:P.tex("cam")?SCALE:1,parent:C});V.cam.c.zIndex=5;V.cam.face(1); /* no squash on Camus */
    if(P.tex("kid")){V.kf=KID.map((k,i)=>{const f=P.frames({tex:"kid",cols:4,rows:1,count:4,anchor:[.5,.99],clips:{stand:[0,0],run:[1,1],kick:[2,2],cheer:[3,3]}},{x:k[0],y:k[1],scale:SCALE,parent:C});f.c.zIndex=5;if(i)f.set({tint:0xD8C8E8});return f})}
    else V.kids=KID.map((k,i)=>{const g=new PIXI.Graphics();g.zIndex=5;g.position.set(k[0],k[1]);drawKid(g,i);C.addChild(g);return g});
    V.ball=spr(V,"ball",{parent:C,z:11,alpha:0});V.bub=new PIXI.Graphics();V.bub.zIndex=40;C.addChild(V.bub);
    V.nb=spr(V,"notebook",{parent:C,z:4,alpha:0});V.chip=spr(V,"chip",{parent:C,z:4,alpha:0});
    V.gl=spr(V,"glove",{parent:C,z:4,alpha:0});V.b2=spr(V,"ball",{parent:C,z:4,alpha:0});
    V.pet=[];for(let i=0;i<6;i++){const p=P.sprite(T(V,"petal"),{w:22,h:22,parent:P.ui,alpha:0,z:20});p.blendMode="add";p.t=9;V.pet.push(p)}
    V.sm=new PIXI.Graphics();V.sm.zIndex=15;P.ui.addChild(V.sm);
    V.dawnL=P.light({x:340,y:-60,r:380,color:DAWN,intensity:0});
    V.plate=P.sprite(P.tex("plate")||P.make("sy6-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:CAMXY[0],y:CAMXY[1],tx:CAMXY[0],ty:CAMXY[1],zoom:1,tz:1,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,dn=s.dawn,o=s.out;
    V.lay.dawn.node.alpha=dn;V.key.set({intensity:.28+.3*dn,r:260+100*dn});V.dawnL.set({intensity:.45*dn});if(V.rain)V.rain.set({rate:70*(1-dn)});
    /* boulder: on the path at progress p; rolled by its texture, lit from the top right by a fixed overlay */
    let bp=s.p,ba=1;if(rm&&o&&o.rs!=null){const k=(o.t-o.rs)/o.rd;if(k>=0&&k<=1){bp=k<.5?o.p0:BOT;ba=k<.5?1-2*k:2*k-1}else if(k<0)bp=o.p0}
    pa(bp,B);const bx=B.x+B.nx*BR,by=B.y+B.ny*BR,wob=o&&o.k==="roll"&&o.t<o.rs&&!rm?Math.sin(o.t*38)*.06:0;
    V.bo.position.set(bx,by);V.bo.rotation=bp*LEN/BR*(V.art?.4:1)+wob;V.boL.position.set(bx,by);V.bo.alpha=ba;V.boL.alpha=ba*(V.art?.22:1);V.boG.position.set(bx,by);V.boG.alpha=ba*(V.gold||0)*.8;V.boGd.position.set(bx,by);V.boGd.rotation=V.bo.rotation;V.boGd.alpha=V.art?ba*(V.gold||0):0;
    /* the Wanderer: behind the boulder (Stages I, III) or walking down (Stage II) */
    pa(s.wu,A);const h=V.hero,wp=V.wp;h.c.position.set(A.x,A.y);
    let fc=A.tx>=0?1:-1;if(s.st===1)fc=A.tx>=0?-1:1;if(o&&o.k==="top")fc=s.sit?1:-1;h.face(fc);
    const want=s.sit?"sit":s.st!==1&&s.pushT<.3&&!o?"push":null,walking=s.st===1&&s.spd>0;
    if(wp){wp.c.visible=!!want;h.c.visible=!want;if(want){wp.play(want);wp.c.position.set(A.x,A.y);wp.face(fc)}else h.play(walking?"walk":"idle")}
    else h.play(want==="sit"?CLIP.sit:want==="push"?CLIP.push:walking?CLIP.walk:CLIP.idle);
    V.rock.alpha=s.sit?1:0;V.rock.position.set(A.x-12,A.y+3);
    if(P.tex("cam"))V.cam.play(s.sit?"smile":"idle");
    if(V.shadow)V.shadow.set({alpha:.45});
    /* moments */
    for(let i=0;i<6;i++){const m=s.mm[i],q=V.mom[i];if(!m||!m.on){q.c.visible=false;continue}
      q.c.visible=true;if(q.k!==m.kind){q.k=m.kind;q.b.texture=T(V,m.kind);q.b.anchor.set(.5,m.kind.indexOf("friend")===0?.8:.5)}const bob=rm?0:Math.sin(s.t*1.6+i*2)*3;let x=m.x,y=m.y+bob,sc=1,al=1,gl=.35;
      if(s.st===1){if(m.state===0){sc=.35+.65*m.o;al=m.v*(.3+.7*m.o);y+=(1-m.v)*14;gl=.12+.6*m.o}else if(m.state===1){sc=1.15;gl=1;al=1-cl((m.t-1)/.6,0,1)}else{sc=.4;al=Math.max(0,1-m.t)*.5;gl=0}}
      else{if(m.state===0)al=cl((m.y-60)/30,0,1);else if(m.state===1){const k=Math.min(1,m.t/1.2);y=lerp(m.y,m.ly,eio(k))+bob*0;sc=1.1-.7*k;gl=1;al=1-cl((m.t-1)/.6,0,1)}else{al=Math.max(0,1-m.t/.8)*.7;gl=0}}
      q.c.position.set(x,y);q.c.alpha=al;const td=SZ(m.kind);q.b.width=td[0]*sc;q.b.height=td[1]*sc;q.g.alpha=gl;q.g.scale.set(.7*(sc*.5+.5))}
    /* lanterns along the path (every moment you noticed) */
    for(let i=0;i<14;i++){const l=V.lan[i];if(i>=s.lants.length){l.alpha=0;continue}pa(s.lants[i],A);l.position.set(A.x,A.y+2);l.alpha=cl((s.t-s.lta[i]-1)/.6,0,1)*(.8+(rm?0:.2*Math.sin(t/500+i)))}
    /* Stage III: children and the ball */
    const b=s.ball;for(let i=0;i<2;i++){const kk=b&&b.kid===i&&b.ph===0&&b.k<.2;
      if(V.kf){const f=V.kf[i];f.c.visible=s.st===2;if(s.st===2)f.play(kk?"kick":s.shout>0?"cheer":"stand")}else{const g=V.kids[i];g.visible=s.st===2;g.y=KID[i][1]-(kk&&!rm?6:0)}}
    V.ball.alpha=b?(b.ph===2?Math.max(0,1-b.t/.9):1):0;if(b){V.ball.position.set(b.x,b.y);V.ball.rotation=s.t*6}
    const bg=V.bub;bg.clear();if(s.shout>0&&s.st===2){const k=KID[b&&b.kid!=null?b.kid:0],x=k[0]-18,y=k[1]-84;bg.roundRect(x-22,y-18,44,34,10).fill({color:0xFFF4D6,alpha:.92}).stroke({width:2,color:LEAD});bg.poly([x-4,y+16,x+6,y+16,x+10,y+26]).fill({color:0xFFF4D6}).stroke({width:2,color:LEAD});
      bg.roundRect(x-2.5,y-10,5,14,2).fill({color:LEAD});bg.circle(x,y+10,2.8).fill({color:LEAD})}
    /* artifacts at the end of each stage */
    pa(.34,A);V.nb.position.set(A.x,A.y-14-(1-Math.min(1,s.nb*2))*50*(rm?0:1));V.nb.alpha=s.st===0?s.nb:0;V.nb.rotation=rm?0:Math.sin(t/300)*.04*s.nb;
    pa(BOT,A);V.chip.position.set(A.x+38,A.y+18);V.chip.alpha=s.st===1?s.chip:0;
    pa(s.wu,A);const k2=s.st===2?s.ball2:0;V.b2.alpha=k2>0?1:0;V.b2.position.set(lerp(A.x+130,A.x+34,eo(k2)),A.y-14);V.b2.rotation=rm?0:(1-k2)*-9;V.gl.position.set(A.x+62,A.y-8);V.gl.alpha=cl((k2-.8)/.2,0,1);
    for(const e of s.fx)fxEvent(V,e);s.fx.length=0;
    /* petals fly to the smile meter */
    for(const p of V.pet){if(p.t>=9)continue;p.t+=.016;const k=Math.min(1,p.t/.7),e=eo(k);p.position.set(lerp(p.x0,p.x1,e),lerp(p.y0,p.y1,e)-(rm?0:30*Math.sin(Math.PI*k)));p.alpha=k>.85?(1-k)/.15:1;if(k>=1)p.t=9}
    drawMeter(V.sm,s,t,rm)},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function sizeNodes(V){for(const L of V.scene.layers){const n=L.node;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3]}}
function meterXY(i,o){const k=(i-(SMAX-1)/2)/((SMAX-1)/2);o.x=METER[0]+(i-(SMAX-1)/2)*METER[2];o.y=METER[1]+k*k*METER[3]}
const MP={x:0,y:0};
function drawMeter(g,s,t,rm){g.clear();const sc=1+(rm?0:.05*Math.sin(t/300))*s.smb;
  g.roundRect(METER[0]-100,METER[1]-22,200,56,22).fill({color:LEAD,alpha:.4}).stroke({width:2,color:GOLD,alpha:.55});
  for(let i=0;i<SMAX;i++){meterXY(i,MP);const on=i<s.smile;if(on){g.circle(MP.x,MP.y,6.5*sc).fill({color:GOLD,alpha:.28});g.circle(MP.x,MP.y,3.6*sc).fill({color:0xFFF0C0})}else g.circle(MP.x,MP.y,2.6).fill({color:0x56506A,alpha:.7})}}
function fxEvent(V,e){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="push"){P.burst(x,y,{preset:"dust",n:8,color:0xB8AFC4});V.hero.squash(.1)}
  else if(e[0]==="note"){P.burst(x,y,{preset:"sparks",n:12,color:GOLD});P.pulse(x,y,{color:GOLD,r:44,dur:.5});
    for(const p of V.pet)if(p.t>=9){meterXY(e[3]|0,MP);p.x0=x;p.y0=y;p.x1=MP.x;p.y1=MP.y;p.t=0;p.alpha=1;break}}
  else if(e[0]==="open")P.pulse(x,y,{color:0xFFE3A0,r:52,dur:.7});
  else if(e[0]==="step")P.burst(x,y,{preset:"dust",n:3,color:0xD8CBB0});
  else if(e[0]==="ball")P.burst(x,y,{preset:"dust",n:6,color:0xD8CBB0});
  else if(e[0]==="summit"){P.burst(x,y,{preset:"sparks",n:24,color:GOLD});P.pulse(x,y,{color:DAWN,r:120,dur:1.4})}}
/* atlas or sheet texture (art), else the code-painted stand-in; SZ gives its game size (rect / 2) */
function T(V,n){n=ALIAS[n]||n;if(V.T[n])return V.T[n];const r=R[n],k=RK[n]||"atl";let t=r&&P.tex(k)?P.frameTex(k,r):null;
  if(!t){const d=TEX[n]||TEX[n.replace(/2$/,"")];t=P.make("sy6-"+n.replace(/2$/,""),d[0],d[1],d[2])}return V.T[n]=t}
function SZ(n){n=ALIAS[n]||n;const r=R[n];if(r&&P.tex(RK[n]||"atl"))return[r[2]/2,r[3]/2];const d=TEX[n]||TEX[n.replace(/2$/,"")];return[d[0],d[1]]}
function spr(V,n,o){const z=SZ(n);return P.sprite(T(V,n),Object.assign({w:z[0],h:z[1]},o))}
function drawKid(g,i){const c=i?0x6E8F7A:0xB7616F;g.ellipse(0,0,13,4).fill({color:0x000000,alpha:.25});g.roundRect(-7,-36,14,26,6).fill({color:c});g.rect(-6,-12,5,12).fill({color:0x3A2A3A});g.rect(1,-12,5,12).fill({color:0x3A2A3A});g.circle(0,-44,8).fill({color:0xE3C4A6});g.circle(0,-47,8).fill({color:i?0x2A2020:0x6A3A24,alpha:.9})}
/* the hill, its path and the sea: code stand-ins for the painted layers */
function drawHill(g){const sea=[[0x2A3350,0],[0x35466A,.4],[0x4A5568,1]];
  g.rect(-60,HORIZON,480,150).fill({color:0x34436A,alpha:.9});g.rect(-60,HORIZON,480,16).fill({color:0xF5C66A,alpha:.35});g.rect(-60,HORIZON+16,480,10).fill({color:0xB23A48,alpha:.18});
  const top=PATH.map(p=>[p[0],p[1]-36]);let pts=[-60,820,-60,top[0][1]-10];for(const p of top)pts.push(p[0],p[1]);pts.push(300,112,430,150,430,820);
  g.poly(pts).fill({color:0x4E3350});
  const pts2=[-60,820,-60,top[0][1]+34];for(const p of top)pts2.push(p[0]+(p[0]>200?18:-6),p[1]+38);pts2.push(430,300,430,820);g.poly(pts2).fill({color:0x3A2742,alpha:.9});
  g.moveTo(PATH[0][0],PATH[0][1]);for(const p of PATH)g.lineTo(p[0],p[1]);g.stroke({width:26,color:0x2A1A28,alpha:.7,cap:"round",join:"round"});
  g.moveTo(PATH[0][0],PATH[0][1]);for(const p of PATH)g.lineTo(p[0],p[1]);g.stroke({width:20,color:0x8F6E5E,alpha:.95,cap:"round",join:"round"});
  g.moveTo(PATH[0][0],PATH[0][1]-3);for(const p of PATH)g.lineTo(p[0],p[1]-3);g.stroke({width:6,color:0xC9A184,alpha:.5,cap:"round",join:"round"});
  for(const r of [[330,700,50,24],[40,760,64,26],[260,640,30,14]])g.ellipse(r[0],r[1],r[2],r[3]).fill({color:0x2A1A2E,alpha:.8})}
/* bloom 4 s: the boulder at the foot turns gold, dawn floods the hill, the path lanterns glow in a line; 2 lanterns add shafts, 3 add motes; the plate fades in over the last second */
function bloomView(s,V,k){const fl=s._fl||1,rm=P.rm||!!s.rm;
  if(!V.bl){V.bl={};if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:330,y:-200,angle:24,count:5,length:900,width:80,color:GOLD,alpha:0});if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:20,y:120,w:320,h:560,parent:P.fx,rate:9})}
  const g=rm?1:cl(k/.45,0,1);V.gold=g;V.boG.alpha=g*.9;V.boGd.alpha=V.art?g:0;if(!V.art)V.bo.tint=lerpC(0xFFFFFF,0xFFD98A,g);
  V.lay.dawn.node.alpha=Math.max(s.dawn,g);V.dawnL.set({intensity:(.45+.12*fl)*g});V.key.set({intensity:.5+.1*fl});if(V.rain)V.rain.set({rate:0});
  const n=s.lants.length;for(let i=0;i<n&&i<14;i++){const a=rm?1:cl((k-.2)/.5*n-i,0,1);V.lan[i].alpha=Math.max(V.lan[i].alpha,a)}
  if(V.bl.sh)V.bl.sh.set({alpha:.2*g});
  V.plate.alpha=rm?1:cl((k-.75)/.25,0,1)}
function lerpC(a,b,k){const r=lerp(a>>16&255,b>>16&255,k),g=lerp(a>>8&255,b>>8&255,k),bl=lerp(a&255,b&255,k);return(r<<16)|(g<<8)|bl}
/* code-painted stand-ins (the game plays with no art): name -> [w,h,draw] */
const TEX={
  flower:[44,44,(c,w,h)=>{c.strokeStyle="#4F7E3E";c.lineWidth=3;c.beginPath();c.moveTo(22,42);c.quadraticCurveTo(24,30,22,22);c.stroke();for(let i=0;i<5;i++){const a=i*1.2566;c.fillStyle=i%2?"#B23A48":"#D9566A";c.beginPath();c.arc(22+Math.cos(a)*8,18+Math.sin(a)*8,6.5,0,7);c.fill()}c.fillStyle="#F5C66A";c.beginPath();c.arc(22,18,5,0,7);c.fill()}],
  boat:[56,44,(c)=>{c.strokeStyle="#8FB4D8";c.lineWidth=3;c.beginPath();c.moveTo(2,36);c.quadraticCurveTo(14,30,28,36);c.quadraticCurveTo(42,42,54,34);c.stroke();c.fillStyle="#6A3A2A";c.beginPath();c.moveTo(10,30);c.lineTo(46,30);c.lineTo(40,38);c.lineTo(16,38);c.fill();c.fillStyle="#F2E6C8";c.beginPath();c.moveTo(28,6);c.lineTo(28,28);c.lineTo(10,28);c.fill();c.fillStyle="#E8C890";c.beginPath();c.moveTo(31,10);c.lineTo(31,28);c.lineTo(44,28);c.fill()}],
  bird:[56,40,(c)=>{c.strokeStyle="#EDE6F0";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(6,24);c.quadraticCurveTo(18,6,28,22);c.quadraticCurveTo(38,6,50,24);c.stroke();c.fillStyle="#EDE6F0";c.beginPath();c.arc(28,23,4,0,7);c.fill()}],
  gull:[56,40,(c)=>{c.strokeStyle="#F4F0F6";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(6,22);c.quadraticCurveTo(18,8,28,22);c.quadraticCurveTo(38,8,50,22);c.stroke();c.strokeStyle="#6A6478";c.lineWidth=3;c.beginPath();c.moveTo(3,24);c.lineTo(8,21);c.moveTo(53,24);c.lineTo(48,21);c.stroke();c.fillStyle="#F4F0F6";c.beginPath();c.ellipse(28,24,7,4,0,0,7);c.fill()}],
  lizard:[52,34,(c)=>{c.fillStyle="#8F7A6A";c.beginPath();c.ellipse(26,26,24,8,0,0,7);c.fill();c.fillStyle="#C8A47E";c.beginPath();c.ellipse(26,23,20,5,0,0,7);c.fill();c.fillStyle="#6E9A4A";c.beginPath();c.ellipse(24,15,10,4,0,0,7);c.fill();c.strokeStyle="#6E9A4A";c.lineWidth=3;c.lineCap="round";c.beginPath();c.moveTo(14,15);c.quadraticCurveTo(6,12,3,16);c.moveTo(34,15);c.lineTo(42,12);c.stroke()}],
  friend:[36,64,(c)=>{c.fillStyle="#7A6AA8";c.beginPath();c.roundRect(10,22,16,30,6);c.fill();c.fillStyle="#3A2A3A";c.fillRect(11,50,6,12);c.fillRect(19,50,6,12);c.fillStyle="#E3C4A6";c.beginPath();c.arc(18,14,8,0,7);c.fill();c.fillStyle="#3A2A20";c.beginPath();c.arc(18,10,8,3.3,6.1);c.fill();c.strokeStyle="#7A6AA8";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(24,26);c.lineTo(32,10);c.stroke();c.fillStyle="#E3C4A6";c.beginPath();c.arc(32,8,3.5,0,7);c.fill()}],
  ball:[32,32,(c)=>{const g=c.createRadialGradient(12,11,2,16,16,16);g.addColorStop(0,"#FFF4E0");g.addColorStop(1,"#C9A47E");c.fillStyle=g;c.beginPath();c.arc(16,16,14,0,7);c.fill();c.fillStyle="#6A4A3A";c.beginPath();c.arc(16,16,5,0,7);c.fill();c.strokeStyle="#6A4A3A";c.lineWidth=2;c.beginPath();c.arc(16,16,14,0,7);c.stroke()}],
  glove:[44,40,(c)=>{c.fillStyle="#C8923E";c.beginPath();c.roundRect(10,18,24,18,7);c.fill();for(let i=0;i<4;i++){c.beginPath();c.roundRect(10+i*6,4+(i%3?0:3),6,18,3);c.fill()}c.beginPath();c.roundRect(2,18,10,7,3);c.fill();c.strokeStyle="#6A4A24";c.lineWidth=2;c.beginPath();c.moveTo(12,24);c.lineTo(32,24);c.stroke()}],
  notebook:[52,40,(c)=>{c.fillStyle="#5A3A2A";c.fillRect(2,6,48,30);c.fillStyle="#EFE4C4";c.beginPath();c.moveTo(4,8);c.lineTo(26,12);c.lineTo(26,34);c.lineTo(4,30);c.fill();c.beginPath();c.moveTo(48,8);c.lineTo(26,12);c.lineTo(26,34);c.lineTo(48,30);c.fill();c.strokeStyle="rgba(90,70,60,.55)";c.lineWidth=1.5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(8,13+i*5);c.lineTo(22,16+i*5);c.moveTo(30,16+i*5);c.lineTo(44,13+i*5);c.stroke()}}],
  chip:[40,34,(c)=>{const g=c.createLinearGradient(0,0,40,34);g.addColorStop(0,"#9A8EA0");g.addColorStop(1,"#4A3E52");c.fillStyle=g;c.beginPath();c.moveTo(4,26);c.lineTo(10,8);c.lineTo(26,4);c.lineTo(36,18);c.lineTo(30,30);c.closePath();c.fill();c.fillStyle="rgba(255,235,200,.3)";c.beginPath();c.moveTo(10,8);c.lineTo(26,4);c.lineTo(24,12);c.fill()}],
  lantern:[30,44,(c)=>{const g=c.createRadialGradient(15,20,1,15,20,15);g.addColorStop(0,"rgba(255,226,150,.9)");g.addColorStop(1,"rgba(255,190,90,0)");c.fillStyle=g;c.fillRect(0,0,30,40);c.fillStyle="#3A2A24";c.fillRect(12,32,6,10);c.fillStyle="#FFD98A";c.beginPath();c.roundRect(9,14,12,18,4);c.fill();c.strokeStyle="#100B15";c.lineWidth=2;c.strokeRect(9,14,12,18)}],
  petal:[22,22,(c)=>{const g=c.createRadialGradient(11,11,1,11,11,10);g.addColorStop(0,"rgba(255,244,214,1)");g.addColorStop(1,"rgba(255,200,110,0)");c.fillStyle=g;c.fillRect(0,0,22,22)}],
  boulder:[128,128,(c,w)=>{const g=c.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,"#8A7C94");g.addColorStop(1,"#4A3E58");c.fillStyle=g;c.beginPath();c.arc(64,64,62,0,7);c.fill();const r=P.rng(9);for(let i=0;i<26;i++){c.fillStyle=i%2?"rgba(40,30,50,.35)":"rgba(190,175,200,.25)";c.beginPath();c.arc(64+(r()-.5)*96,64+(r()-.5)*96,3+r()*9,0,7);c.fill()}c.strokeStyle="rgba(30,20,40,.5)";c.lineWidth=3;c.beginPath();c.moveTo(30,50);c.lineTo(58,70);c.lineTo(52,96);c.stroke()}],
  boulderL:[128,128,(c)=>{c.save();c.beginPath();c.arc(64,64,62,0,7);c.clip();let g=c.createRadialGradient(88,38,4,70,60,86);g.addColorStop(0,"rgba(255,226,160,.5)");g.addColorStop(.5,"rgba(255,226,160,0)");c.fillStyle=g;c.fillRect(0,0,128,128);g=c.createRadialGradient(92,36,40,60,70,100);g.addColorStop(0,"rgba(20,14,40,0)");g.addColorStop(1,"rgba(20,14,40,.7)");c.fillStyle=g;c.fillRect(0,0,128,128);c.restore()}]};
TEX.rock=TEX.chip;TEX["boulder-gold"]=TEX.boulder;
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#5A4A7A");g.addColorStop(.3,"#F2B070");g.addColorStop(.42,"#F8D890");g.addColorStop(.43,"#4A6A8A");g.addColorStop(1,"#2A2038");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#3A2742";c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.92);c.lineTo(w*.4,h*.75);c.lineTo(w*.6,h*.6);c.lineTo(w*.8,h*.32);c.lineTo(w,h*.3);c.lineTo(w,h);c.fill();
  c.strokeStyle="rgba(255,226,150,.9)";c.lineWidth=1.2;c.beginPath();c.moveTo(0,h*.9);c.lineTo(w*.4,h*.74);c.lineTo(w*.6,h*.6);c.lineTo(w*.78,h*.34);c.stroke();
  c.fillStyle="#FFD98A";for(let i=0;i<7;i++){c.fillRect(w*(.06+i*.1),h*(.88-i*.075),1.6,2.4)}c.fillStyle="#E8B050";c.beginPath();c.arc(w*.06,h*.9,5,0,7);c.fill();
  c.fillStyle="#1A1020";c.fillRect(w*.8,h*.28,4,7);c.beginPath();c.arc(w*.8+2,h*.275,2,0,7);c.fill()}
})();
