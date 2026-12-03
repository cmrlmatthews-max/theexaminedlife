/* The View from Above (above): Marcus Aurelius, Level II. Brief C.13 of examined-life-build-plan-6.md (take-over run, December 2026).
   Fixed camera (180,390), tight cover 468 x 832 (art/FRAMES-l1.md). Three back paintings (b1 camp, b2 land, b3 earth) shown with code zooms and crossfades over five levels:
   L0 tent (b1 x1.45), L1 camp (b1), L2 river (b2 x1.5), L3 roads (b2), L4 earth (b3). Altitude s.alt runs 0..4.
   Stage I Rising: press and hold low on the screen (or hold up) to rise; at each level one detail glows; tap it to take it in (a line writes in the notebook); only then can you rise further. Wrong tap = wasted++.
   Stage II The Quiet: hold to stay (four breaths of 4 s; lifting pauses). Six worries and four fame things drift up. Tap a worry: it shrinks to a drop of rain. Tap fame: grasp++ (it fades anyway).
   Stage III The Return: swipe down (or hold down) to descend three levels to the camp, then five duties: letter, oats, rope (drags), guard (tap), soldier (tap, then Yes). A tap or drop on nothing = miss++. Dawn at the end.
   Lanterns: 2 = wasted <= 1 and grasp <= 1; 3 = wasted 0, grasp 0 and miss 0. Art handoff: tools/kits/p51/above.art.md. Stand-ins are painted in code (fbTex, paintB1..3). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={b1:"c4ec9a8b4e003de36851ce01f5a5d7c2.webp",b2:"1fdfba82f4d281b972517f45b879a032.webp",b3:"68ef522362a5119dcd0e404417a88307.webp",sh:"175214ef742a47d8e18263b03c696829.png",mar:"f529cea6f614dbc3cd78d1521ba623cb.png",plate:"77c1e3e99f899905bc93f126c04fc585.webp"}; /* keys when the art arrives: b1, b2, b3 (back paintings, 9:16), sh (sheet S), mar (Marcus poses), plate */
/* ---- constants (design units 360 x 780; atlas rects R = [x,y,w,h] in px on sheet "sh", game size = w/2 x h/2) ---- */
const R={"glow-lamp":[0,0,96,96],"glow-fire":[112,0,96,96],"glow-river":[224,0,96,96],"glow-road":[336,0,96,96],"glow-star":[448,0,96,96],laurel:[560,0,104,104],statue:[680,0,104,136],banner:[800,0,120,120],leaf:[936,0,80,80],stone:[1032,0,88,64],
  "notebook-open":[1136,0,168,116],"notebook-shut":[1320,0,88,116],"cloud-big":[0,152,400,240],"cloud-small":[416,152,176,104],guard:[0,408,100,184],messenger:[116,408,100,184],soldier:[232,408,100,184],horse:[348,408,224,168],
  letter:[588,408,72,56],oats:[676,408,80,80],"rope-end":[772,408,72,48],peg:[860,408,32,52],table:[908,408,240,88]};
const COVER=[468,832,-54,-26]; /* tight cover: node width, height, x, y */
const CAMXY=[180,390]; /* fixed camera */
const LV=[{b:0,z:1.45,f:[50,470]},{b:0,z:1,f:[170,470]},{b:1,z:1.5,f:[180,430]},{b:1,z:1,f:[180,430]},{b:2,z:1,f:[180,390]}]; /* the five levels: back painting, zoom, zoom focus (base coords) */
const FROM=[1.45,1.9,1.35]; /* zoom of back 1 at its start (level 0), of back 2 on arrival, of back 3 on arrival */
const GLOW=[[114,445],[302,590],[121,430],[250,542],[262,210]]; /* base coords of the five glows: lamp in the tent flap, sentry fire, river, crossroads, star */
const GK=["glow-lamp","glow-fire","glow-river","glow-road","glow-star"];
const HIT=36,ZONE=500,THUMB=660; /* glow tap radius; presses below ZONE (Stage I) are the rise hold; taps below THUMB are ignored in Stage III */
const RISE=.09,RAMP=2.5; /* levels per second while holding (11 s a level, so Stage I takes about a minute at a human pace); ramp rate */
const MAR_G=[52,548],MAR_C=[150,548],TABLE=[150,546]; /* Marcus: guide feet (Stage I, II), camp feet (Stage III), table top centre */
const NB=[120,360],NBW=84,NBH=58; /* notebook centre and size */
const ORD="wfwwfwfwfw",FK=["laurel","statue","banner","laurel"],SX=[260,200,300,230,185,285,215,310,245,195],HY=[250,300,210,300,300,170,300,250,300,200]; /* Stage II: things in order (w worry, f fame), fame kinds, x, worry hover y */
const BREATH=4,FIRST=1,GAP2=4,SY0=600,VH=40,VL=12,TAPR=38; /* breath s, first spawn (hover s), seconds between things, spawn y, rise speed held and lifted, tap radius */
const DESC=3.5; /* seconds for one descent (a slow, calm fall) */
const GUARD=[328,462],MESS=[296,560],MSPOT=[296,520,48],SOLD=[46,548],HORSE=[240,600],HSPOT=[240,596,40],PEG=[190,552],PSPOT=[190,552,32],TA=[272,496]; /* Stage III spots: guard feet, messenger feet and hand-over, soldier feet, horse centre and feeding spot, peg and spot, tent rope anchor */
const LET=[52,600],OAT=[120,596],ROP=[170,616]; /* start of the letter, oats, rope end */
const GB=[328,416,30,52],SB=[46,502,30,52],YES=[96,412,42,22]; /* tap boxes: centre x, y, half w, half h (guard, soldier, yes button) */
const GOLD=0xF5C66A,LEAD=0x100B15,TEAL=0x2F7470,DAWN=0xFFC98A;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,sm=(x,a,b)=>{const k=cl((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const GS=GLOW.map((p,i)=>{const l=LV[i];return[l.f[0]+(p[0]-l.f[0])*l.z,l.f[1]+(p[1]-l.f[1])*l.z]}); /* glow positions on the screen at their own level */
const snd=n=>{if(typeof sfx==="function")try{sfx("va_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.va_rise){Object.assign(SFX,{
  va_rise:()=>{aNoise(.9,{type:"lowpass",f:300,to:1800,q:.4,a:.4,v:.035});aTone(AN(3),.8,{v:.02,a:.4,to:AN(10),lp:2200})},
  va_take:()=>{aNoise(.35,{type:"highpass",f:3000,to:5200,q:.5,a:.06,v:.03});aTone(AN(19),.5,{v:.04,lp:3000});aTone(AN(24),.4,{v:.025,at:.08,lp:3200})},
  va_miss:()=>aTone(AN(-5),.1,{v:.03,type:"triangle",lp:500}),
  va_shrink:()=>{aTone(AN(12),.5,{to:AN(-2),v:.05,lp:1800});aNoise(.3,{f:2000,to:700,q:.6,a:.05,v:.02})},
  va_drop:()=>aTone(AN(26),.25,{v:.03,lp:2600,to:AN(22)}),
  va_fade:()=>{aTone(AN(31),1,{v:.025,lp:3600,a:.02});aTone(AN(36),.8,{v:.015,at:.05,lp:3800})},
  va_breath:()=>{aTone(AN(7),1.3,{v:.03,type:"triangle",a:.5,lp:900});aTone(AN(14),1.3,{v:.018,type:"triangle",a:.5,at:.1,lp:1200})},
  va_desc:()=>aNoise(1.1,{type:"bandpass",f:1600,to:500,q:.5,a:.25,v:.045}),
  va_duty:()=>{aNoise(.07,{type:"bandpass",f:700,q:.8,v:.05});aTone(AN(12),.5,{v:.045,lp:2400});aTone(AN(19),.45,{v:.03,at:.07,lp:2600})},
  va_dawn:()=>aArp([0,4,7,12,16],.18,{d:2.2,v:.05,lp:2600}),
  va_close:()=>{aNoise(.15,{type:"lowpass",f:600,q:.5,v:.04});aTone(AN(-5),.2,{v:.04,type:"triangle",lp:500})}});
  if(typeof GAP!=="undefined"){GAP.va_rise=.8;GAP.va_desc=.8;GAP.va_take=.3;GAP.va_duty=.2;GAP.va_miss=.12;GAP.va_drop=.1;GAP.va_fade=.3;GAP.va_shrink=.2}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d),inR=(x,y,b)=>Math.abs(x-b[0])<=b[2]&&Math.abs(y-b[1])<=b[3];
function setStage(s,n){s.st=n;s.stT=0;s.out=null;s.hold=false;s.th=false;s.rz=0;s.pose="stand";s.poseT=0;s.pill="";s.pillT=0;s.hd=0;s.desc=null;s.rsT=0;s.idle=0;s.cur={x:180,y:300};s.kb=false;s.drift=0;
  s.alt=n===0?0:4;s.tk=[0,0,0,0,0];s.nT=0;s.nw=[0,0,0,0,0];s.nbShut=0;s.hp=null;
  s.hv=0;s.bt=0;s.br=0;s.sp=0;s.worries=0;s.it=[];for(let i=0;i<10;i++)s.it.push({k:ORD[i],st:0,x:SX[i],y:SY0,t:0,hy:HY[i],fk:0});
  s.dn=[0,0,0,0,0];s.dC=0;s.req=0;s.reqT=0;s.D=null;s.au=null;
  if(n===2)s.D=P.drag({pieces:[{id:0,x:LET[0],y:LET[1],w:44,h:44},{id:1,x:OAT[0],y:OAT[1],w:44,h:44},{id:2,x:ROP[0],y:ROP[1],w:44,h:44}],
    spots:[{id:0,x:MSPOT[0],y:MSPOT[1],r:MSPOT[2]},{id:1,x:HSPOT[0],y:HSPOT[1],r:HSPOT[2]},{id:2,x:PSPOT[0],y:PSPOT[1],r:PSPOT[2]}],snap:false,back:false});
  }
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
const say=(s,t,d)=>{s.pill=t;s.pillT=d};
const tryN=(s,k)=>{if(++s[k]%3===0&&typeof miniTry==="function")miniTry()};
/* Stage I: a tap (touch at x,y, or the A key at the cursor) */
function tap1(s,x,y,touch){if(s.out)return;const k=s.nT;
  if(k<5&&s.alt>=k-.55&&dist(x,y,GS[k][0],GS[k][1])<=HIT){s.tk[k]=1;s.nT++;s.nw[k]=0;s.pose="raise";s.poseT=1.5;s.fx.push(["take",GS[k][0],GS[k][1]]);snd("take");s.idle=0;say(s,"",0);
    if(s.nT>=5){s.out={k:"book",t:0}}return}
  const onG=touch&&k<5&&dist(x,y,GS[k][0],GS[k][1])<=HIT; /* glow first: a press that starts on the glow is judged as a tap on it when it ends quick */
  if(touch&&y>=ZONE){s.th=true;if(onG)s.hp={t:0,x,y,m:0,h:0,z:1};return}
  if(touch){s.hp={t:0,x,y,m:0,h:0};return} /* a press above the rise zone that misses the glow: decided when it ends (quick tap = wasted; held = free, with a hint) */
  wasted1(s,x,y)}
function wasted1(s,x,y){s.wasted++;tryN(s,"wn");s.fx.push(["miss",x,y]);snd("miss")}
function step1(s,dt,inp){for(const tp of inp.taps||[])tap1(s,tp.x,tp.y,true);if(inp.aTap)tap1(s,s.cur.x,s.cur.y,false);
  const hp=s.hp;if(hp){if(!inp.down){s.hp=null;if(hp.t<.35&&hp.m<12)wasted1(s,hp.x,hp.y)}
    else{hp.m=Math.max(hp.m,dist(inp.down.x,inp.down.y,hp.x,hp.y));hp.t+=dt;if(hp.t>=.35&&!hp.h){hp.h=1;if(!hp.z)say(s,"Hold low on the screen to rise.",4)}}}
  if(!inp.down)s.th=false;const key=inp.dy<0;s.hold=!s.out&&((s.th&&!!inp.down)||key);
  s.cur.x=cl(s.cur.x+(inp.dx||0)*150*dt,20,340);s.cur.y=s.nT<5?GS[s.nT][1]:300;
  const ceil=Math.min(4,s.nT),rising=s.hold&&s.alt<ceil-1e-4;
  s.rz=rising?Math.min(1,s.rz+dt*RAMP):Math.max(0,s.rz-dt*4);
  if(s.rz>0)s.alt=Math.min(ceil,s.alt+RISE*s.rz*dt);
  if(s.rz>.3){s.rsT+=dt;if(s.rsT>=.9){s.rsT=0;s.fx.push(["rise",0,0]);snd("rise")}}else s.rsT=.9;
  for(let i=0;i<5;i++)if(s.tk[i])s.nw[i]+=dt;
  if(!s.out){const wait=s.alt>=ceil-1e-3;s.idle=wait||!s.hold?s.idle+dt:0;
    if(s.idle>6&&s.pillT<=0){say(s,wait&&s.nT<5?"Tap the glow to take it in.":"Hold low on the screen to rise.",4);s.idle=0}}
  else{const o=s.out;o.t+=dt;s.nbShut=cl((o.t-.2)/.8,0,1);if(o.t>=.2&&!o.snd){o.snd=1;snd("close")}if(o.t>=.8){s.pose="nod";s.poseT=1}if(o.t>=2){goStage(s,1)}}}
/* Stage II: any press that is not on a thing holds (a breath); a tap on a worry shrinks it, on fame it is a grasp */
function pickIt(s,x,y,rx){let b=null,bd=1e9;for(const o of s.it){if(o.st!==1&&o.st!==2)continue;const d=rx?Math.abs(o.x-x):dist(o.x,o.y,x,y);if(d<(rx||TAPR)&&d<bd){bd=d;b=o}}return b}
function tap2(s,x,y,touch){if(s.out)return;const o=touch?pickIt(s,x,y):pickIt(s,x,0,46);
  if(!o){if(touch)s.th=true;return}
  if(o.k==="w"){o.st=3;o.t=0;s.worries++;s.fx.push(["shrink",o.x,o.y]);snd("shrink")}
  else{o.st=5;o.t=0;s.grasp++;tryN(s,"gn");s.fx.push(["grasp",o.x,o.y]);snd("fade");say(s,"Let fame drift by. It fades on its own.",4)}}
function step2(s,dt,inp){for(const tp of inp.taps||[])tap2(s,tp.x,tp.y,true);if(inp.aTap)tap2(s,s.cur.x,s.cur.y,false);
  if(!inp.down)s.th=false;const key=inp.dy<0,held=!s.out&&((s.th&&!!inp.down)||key);s.hold=held;
  s.cur.x=cl(s.cur.x+(inp.dx||0)*150*dt,20,340);const nb=pickIt(s,s.cur.x,0,9999);s.cur.y=nb?nb.y:300;
  if(s.stT<.1&&!s.pill)say(s,"Let fame drift by. It fades on its own.",6);
  if(held){s.hv+=dt;s.drift=Math.min(1,s.drift+dt*.1);if(s.br<4){s.bt+=dt;if(s.bt>=BREATH){s.bt=0;s.br++;s.fx.push(["breath",0,0]);snd("breath")}}
    while(s.sp<10&&s.hv>=FIRST+GAP2*s.sp){const o=s.it[s.sp];o.st=1;o.y=SY0;o.t=0;o.fk=ORD.slice(0,s.sp).split("f").length-1;s.sp++}}
  const vy=held?VH:VL;
  for(const o of s.it){if(!o.st||o.st>=6)continue;
    if(o.st===1){o.y-=vy*dt;if(o.k==="w"&&o.y<=o.hy){o.y=o.hy;o.st=2}else if(o.k==="f"&&o.y<120)o.st=6}
    else if(o.st===3){o.t+=dt;if(o.t>=.7){o.st=4;o.t=0;snd("drop");s.fx.push(["drop",o.x,o.y])}}
    else if(o.st===4){o.t+=dt;o.y+=90*dt;if(o.t>=.9)o.st=6}
    else if(o.st===5){o.t+=dt;if(o.t>=.8)o.st=6}}
  if(!s.out){if(s.br>=4&&s.worries>=6){s.out={k:"leaf",t:0};s.pose="nod";s.poseT=2.4;snd("fade")}}
  else{s.out.t+=dt;if(s.out.t>=2.4)goStage(s,2)}}
/* Stage III: descend with a swipe down, a down tap or a held down arrow; then the five duties */
function descend(s){if(s.desc||s.alt<=1.001)return;s.desc={t:0,from:s.alt,to:Math.max(1,s.alt-1)};s.fx.push(["desc",0,0]);snd("desc");say(s,"",0)}
function duty(s,i,x,y){s.dn[i]=1;s.dC++;s.fx.push(["duty",x,y]);snd("duty")}
function miss3(s,x,y){s.miss++;tryN(s,"mn");s.fx.push(["miss",x,y]);snd("miss")}
function tap3(s,x,y,touch){if(s.alt>1.001||s.desc||s.out||(touch&&y>THUMB))return;
  if(s.req&&inR(x,y,YES)){s.req=0;duty(s,4,SOLD[0],SOLD[1]-40);return}
  if(inR(x,y,GB)){if(!s.dn[3])duty(s,3,GUARD[0],GUARD[1]-40);return}
  if(inR(x,y,SB)){if(!s.dn[4]&&!s.req){s.req=1;s.reqT=0;s.fx.push(["ask",SOLD[0],SOLD[1]-70])}return}
  for(const p of s.D.pieces)if(!p.fixed&&Math.abs(x-p.x)<=30&&Math.abs(y-p.y)<=30)return;
  miss3(s,x,y)}
function step3(s,dt,inp){const d=s.desc;
  if(d){d.t+=dt;const k=Math.min(1,d.t/DESC);s.alt=lerp(d.from,d.to,eio(k));if(k>=1){s.alt=d.to;s.desc=null;if(s.alt<=1.001){s.alt=1;say(s,"Do each small duty.",5)}}}
  if(s.alt>1.001||s.desc){if(inp.swipe==="down"||inp.dTap)descend(s);if(inp.dy>0)s.hd+=dt;else s.hd=Math.min(0,s.hd+dt);if(s.hd>=.35){s.hd=-.6;descend(s)}
    if(!d&&!s.desc&&s.stT>3&&s.pillT<=0&&s.pill===""){say(s,"Swipe down to go back down.",5)}
    if(s.stT<.1&&!s.pill)say(s,"Swipe down to go back down.",6)}
  else if(!s.out){for(const tp of inp.taps||[])tap3(s,tp.x,tp.y,true);
    const D=s.D;if(inp.aTap&&!D.held&&!D.touch&&!D.pieces.some(p=>!p.fixed&&Math.abs(D.cur.x-p.x)<=24&&Math.abs(D.cur.y-p.y)<=24))tap3(s,D.cur.x,D.cur.y,false);
    const ev=D.step(dt,inp);
    if(ev){const p=ev.piece,sp=ev.spot;if(sp&&sp.id===p.id){p.fixed=true;if(p.id===2){p.x=PSPOT[0];p.y=PSPOT[1]}duty(s,p.id,sp.x,sp.y)}else{p.x=p.x0;p.y=p.y0;if(sp)s.fx.push(["miss",p.x,p.y]);else miss3(s,p.x,p.y)}}
    if(s.dC>=5){s.out={k:"dawn",t:0};s.fx.push(["dawn",0,0]);snd("dawn")}}
  if(s.req)s.reqT+=dt;
  if(s.out){const o=s.out;o.t+=dt;s.drift=0;if(o.t>=1&&s.pose!=="write"){s.pose="write"}if(o.t>=3.8){s.won=true;return"win"}}}

PAINT.game({id:"above",who:"marcus",land:"l2",title:"The View from Above",
  setup:["This trouble looks enormous from inside the tent.","Come up with me. Higher."],
  how:"Hold to rise. Tap what glows. Then come back down and do your work.",
  goal:"Rise until your worry looks small, then come back and do your duties.",
  ctl:"Hold to rise; tap what glows; swipe down to descend; tap or drag to do each duty (arrows and Z).",
  stages:["Rising","The Quiet","The Return"],
  lines:[null,"Stay a moment. Look how small it is from here.","Now back down. There’s work waiting, and it’s good work."],
  win:"Same trouble. Smaller than a grain of sand from up there. Now, the letters won’t answer themselves.",
  walk:["Take the notebook. I wrote these notes only to myself.","Take the laurel. Wear it lightly.","Take the stone. I wrote some of those notes by this river."],
  fl:["You went up, looked, and came back to the work.","You took in what glowed and let fame drift by.","Not one wasted reach, from the tent to the stars and back."],
  flNext:["Tap only what glows, and let fame drift by.","Tap only what glows and the worries, never the fame, and do each duty cleanly."],
  art:ART,
  init(s){Object.assign(s,{wasted:0,grasp:0,miss:0,wn:0,gn:0,mn:0,seed:7919,fx:[]});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    if(s.poseT>0){s.poseT-=dt;if(s.poseT<=0&&s.pose!=="write"&&!(s.out&&s.out.k==="book"&&s.out.t>=.8))s.pose="stand"}
    if(inp.dx||inp.dy||inp.aTap)s.kb=true;else if(inp.taps&&inp.taps.length)s.kb=false;
    if(s.pillT>0)s.pillT=Math.max(0,s.pillT-dt);
    if(s.st===0)step1(s,dt,inp);else if(s.st===1)step2(s,dt,inp);else return step3(s,dt,inp)},
  rate(s){return s.wasted===0&&s.grasp===0&&s.miss===0?3:s.wasted<=1&&s.grasp<=1?2:1},
  /* auto: holds up to rise (the key path), taps each glow, taps only worries in Stage II, swipes down and does the duties with drags and taps */
  auto(s,inp){if(s.out)return;
    if(s.st===0){const k=s.nT;if(k<5&&s.alt>=k-.02){P.autoTap(inp,GS[k][0],GS[k][1]);return}inp.dy=-1;return}
    if(s.st===1){inp.dy=-1;for(const o of s.it)if(o.k==="w"&&(o.st===1||o.st===2)&&o.y<560&&o.y>150){P.autoTap(inp,o.x,o.y);inp.dy=-1;break}return}
    const q=s.au||(s.au={n:0,w:0});if(s.desc)return;
    if(s.alt>1.001){inp.swipe="down";return}
    if(++q.w<4)return;const D=s.D,dn=s.dn;
    const drag=i=>{const p=D.pieces[i],sp=D.spots[i];if(q.n<=14)P.autoDrag(inp,{x:p.x0,y:p.y0},{x:sp.x,y:sp.y},q.n/14);else{P.autoDrag(inp,{x:p.x0,y:p.y0},{x:sp.x,y:sp.y},2);q.n=-1}q.n++};
    if(!dn[0])drag(0);else if(!dn[1])drag(1);else if(!dn[2])drag(2);
    else if(!dn[3])P.autoTap(inp,GB[0],GB[1]);
    else if(!dn[4]){if(!s.req)P.autoTap(inp,SB[0],SB[1]);else P.autoTap(inp,YES[0],YES[1])}},

  /* ---------- view ---------- */
  build(s){const V={T:{},lt:0,al1:0,al2:0};s.V=V;
    V.scene=P.scene({land:"l2",layers:[{key:"b1",depth:1},{key:"b2",depth:1},{key:"b3",depth:1}],fallback:{sky:["#0d1430","#2a4660"]}});
    if(!P.tex("b1"))V.scene.setLayer("b1",P.make("va-b1",234,416,paintB1));if(!P.tex("b2"))V.scene.setLayer("b2",P.make("va-b2",234,416,paintB2));if(!P.tex("b3"))V.scene.setLayer("b3",P.make("va-b3",234,416,paintB3));
    V.lay=V.scene.layers;P.grade&&P.grade("l2");P.vignette&&P.vignette({strength:.4});P.bloom&&P.bloom({strength:.4});
    V.top=new PIXI.Container();V.top.zIndex=50;V.top.sortableChildren=true;P.world.addChild(V.top);
    V.stars=new PIXI.Graphics();V.stars.zIndex=3;V.top.addChild(V.stars);{const r=P.rng(11);for(let i=0;i<30;i++)V.stars.circle(14+r()*332,24+r()*190,.8+r()*1.3).fill({color:0xFFF4D6,alpha:.5+r()*.5})}
    V.dawnS=P.sprite(P.make("va-dawn",8,64,paintDawn),{x:W/2,y:H/2,w:W+20,h:H+20,parent:P.world,alpha:0});V.dawnS.zIndex=40;V.dawnS.blendMode="add";
    V.key=P.light({x:262,y:120,r:200,color:0xCFE0FF,intensity:.18,flicker:0});V.gl=P.light({r:64,color:GOLD,intensity:0});V.dl=P.light({x:150,y:420,r:300,color:DAWN,intensity:0});
    V.dust=P.particles&&P.particles("dust",{x:0,y:0,w:W,h:H,parent:P.over,rate:0});
    const sp=(n,o)=>{o.parent=V.top;const q=spr(V,n,o);q.bs=q.scale.x;q.bt=q.scale.y;return q};
    V.cloud=sp("cloud-big",{x:160,y:130,z:42});V.gs=GK.map((n,i)=>sp(n,{x:GS[i][0],y:GS[i][1],z:30,alpha:0}));
    V.gh=[0,1,4].map(i=>P.sprite(P.make("va-halo",64,64,(g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,"rgba(255,226,160,.85)");r.addColorStop(.55,"rgba(255,206,120,.4)");r.addColorStop(1,"rgba(255,196,110,0)");g.fillStyle=r;g.fillRect(0,0,w,h)}),{x:GS[i][0],y:GS[i][1],w:62,h:62,parent:V.top,z:29,alpha:0}));for(const h of V.gh)h.bs=h.scale.x;
    V.nb=sp("notebook-open",{x:NB[0],y:NB[1],z:44});V.nbs=sp("notebook-shut",{x:NB[0],y:NB[1],z:44,alpha:0});V.nbg=new PIXI.Graphics();V.nbg.zIndex=45;V.top.addChild(V.nbg);
    V.it=[];for(let i=0;i<10;i++){const n=ORD[i]==="w"?"cloud-small":FK[ORD.slice(0,i).split("f").length-1];V.it.push(sp(n,{x:SX[i],y:SY0,z:35,alpha:0}))}
    V.dr=new PIXI.Graphics();V.dr.zIndex=36;V.top.addChild(V.dr);
    V.lau=sp("laurel",{x:180,y:330,z:46,alpha:0,sc:1.6});V.leaf=sp("leaf",{x:180,y:330,z:47,alpha:0,sc:1.4});
    V.guard=sp("guard",{x:GUARD[0],y:GUARD[1],ay:1,z:20,alpha:0});V.mess=sp("messenger",{x:MESS[0],y:MESS[1],ay:1,z:26,alpha:0});V.sold=sp("soldier",{x:SOLD[0],y:SOLD[1],ay:1,z:25,alpha:0});
    V.horse=sp("horse",{x:HORSE[0],y:HORSE[1],z:28,alpha:0});V.peg=sp("peg",{x:PEG[0],y:PEG[1],ay:1,z:24,alpha:0});V.rope=new PIXI.Graphics();V.rope.zIndex=23;V.top.addChild(V.rope);
    V.pc=[sp("letter",{x:LET[0],y:LET[1],z:48,alpha:0}),sp("oats",{x:OAT[0],y:OAT[1],z:48,alpha:0}),sp("rope-end",{x:ROP[0],y:ROP[1],z:48,alpha:0})];
    V.table=sp("table",{x:TABLE[0],y:TABLE[1],ay:0,z:30,alpha:0});V.stone=sp("stone",{x:TABLE[0]+22,y:TABLE[1]+2,ay:1,z:31,alpha:0});V.nb3=sp("notebook-open",{x:TABLE[0]-26,y:TABLE[1]+2,ay:1,z:31,alpha:0,sc:.6});
    const art=!!P.tex("mar");V.mar=P.frames({tex:"mar",cols:4,rows:1,count:4,fps:1,anchor:[.5,.99],clips:{stand:[0,0],raise:[1,1],write:[2,2],nod:[3,3]},style:{kind:"thinker",height:100,palette:{cloak:"#6a2f4a",skin:"#E3CDB4",trim:"#cfc7b8"}}},{x:MAR_G[0],y:MAR_G[1],scale:art?.5:1,parent:V.top});V.mar.c.zIndex=27;V.art=art;V.mpose="stand";
    V.mshadow=P.sprite(P.make("va-shadow",64,20,(g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,"rgba(6,4,14,.9)");r.addColorStop(.5,"rgba(6,4,14,.45)");r.addColorStop(1,"rgba(6,4,14,0)");g.save();g.translate(0,h/2);g.scale(1,h/w);g.translate(0,-h/2);g.fillStyle=r;g.fillRect(0,-w/2,w,w*2);g.restore()}),{x:0,y:0,w:70,h:16,parent:V.top,z:2,alpha:.5});
    V.cu=new PIXI.Graphics();V.cu.zIndex=90;V.top.addChild(V.cu);V.rg=new PIXI.Graphics();V.rg.zIndex=88;V.top.addChild(V.rg);V.rain=new PIXI.Graphics();V.rain.zIndex=60;V.top.addChild(V.rain);
    const gl=(x,y,w,h)=>{const g=P.glass&&P.glass({x,y,w,h,color:TEAL,glow:.6});if(g){g.c.alpha=0;g.c.zIndex=70;g.txt=""}return g};
    V.pill=gl(30,96,300,36);V.rq=gl(14,350,270,40);V.yes=gl(YES[0]-YES[2],YES[1]-YES[3],YES[2]*2,YES[3]*2);setTxt(V.yes,"Yes",20);setTxt(V.rq,"May my squad rest by the fire an hour, sir?",18);
    V.plate=P.sprite(P.tex("plate")||P.make("va-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:CAMXY[0],tx:CAMXY[0],y:CAMXY[1],ty:CAMXY[1],k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,dt=cl((t-V.lt)/1000,0,.1);V.lt=t;viewAll(s,V,t,rm,dt)},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k,t)},
  release(){}});

/* ---------- view helpers ---------- */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex("sh",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const r=R[n]||[0,0,80,80],sc=o.sc||1;return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:r[2]/2*sc,h:r[3]/2*sc,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint})}
function setTxt(g,txt,size){if(g&&g.txt!==txt){g.txt=txt;g.setText(txt,null,size||18)}}
const sset=(q,x,y,sc)=>{q.position.set(x,y);q.scale.set(q.bs*sc,q.bt*sc)};
function fxEvent(V,e){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="take"){P.burst(x,y,{preset:"sparks",n:16,color:GOLD});P.pulse(x,y,{color:GOLD,r:50,dur:.5})}
  else if(e[0]==="miss"){P.burst(x,y,{preset:"dust",n:6,color:0xB8AFC4});P.pulse(x,y,{color:0x9AA0B8,r:26,dur:.35})}
  else if(e[0]==="shrink"){P.pulse(x,y,{color:0xB8C4DC,r:44,dur:.6});P.burst(x,y,{preset:"dust",n:8,color:0xA8B4CC})}
  else if(e[0]==="drop"){P.burst(x,y,{preset:"sparks",n:6,color:0xAEDCFF})}
  else if(e[0]==="grasp"){P.pulse(x,y,{color:GOLD,r:36,dur:.8});P.burst(x,y,{preset:"dust",n:8,color:GOLD})}
  else if(e[0]==="breath"){P.pulse(180,640,{color:0xCFE8FF,r:70,dur:1.2})}
  else if(e[0]==="rise"){P.pulse(180,600,{color:0xCFE8FF,r:60,dur:.8})}
  else if(e[0]==="desc"){P.pulse(180,300,{color:0xCFE8FF,r:90,dur:.9})}
  else if(e[0]==="duty"){P.burst(x,y,{preset:"sparks",n:14,color:GOLD});P.pulse(x,y,{color:GOLD,r:50,dur:.5})}
  else if(e[0]==="ask"){P.pulse(x,y,{color:GOLD,r:30,dur:.5})}
  else if(e[0]==="dawn"){P.pulse(180,350,{color:DAWN,r:200,dur:1.6})}}
/* the three paintings: zoom about a focus (base coords), crossfade by altitude (Reduce Motion: fixed zoom per level, slow crossfade) */
function layerView(s,V,rm,dt){const a=s.alt,lv=Math.round(a);let z0,z1,z2;
  if(rm){ /* Reduce Motion: five fixed copies (painting x zoom), alpha only; the zoom never changes on a visible node */
    if(!V.rmN){V.rmN=[];V.rmA=null;for(let i=0;i<5;i++){const L=V.lay[LV[i].b],n=new PIXI.Sprite(L.node.texture),f=LV[i].f,z=LV[i].z;n.width=COVER[0]*z;n.height=COVER[1]*z;n.x=f[0]+(COVER[2]-f[0])*z;n.y=f[1]+(COVER[3]-f[1])*z;n.alpha=0;L.c.addChild(n);V.rmN.push(n)}}
    const tg=[0,1,2,3,4].map(i=>i<=lv?1:0);if(!V.rmA)V.rmA=tg.slice();
    for(let i=0;i<5;i++){V.rmA[i]=V.rmA[i]<tg[i]?Math.min(tg[i],V.rmA[i]+dt/.8):Math.max(tg[i],V.rmA[i]-dt/.8);V.rmN[i].alpha=V.rmA[i]}
    for(let i=0;i<3;i++)V.lay[i].node.alpha=0;return}
  if(V.rmN)for(const n of V.rmN)n.alpha=0;
  {z0=a<1?lerp(FROM[0],1,sm(a,0,1)):1;z1=a<2?lerp(FROM[1],1.5,sm(a,1,2)):a<3?lerp(1.5,1,sm(a,2,3)):1;z2=(a<4?lerp(FROM[2],1,sm(a,3,4)):1)+.04*s.drift;V.al1=sm(a,1.2,1.85);V.al2=sm(a,3.2,3.85)}
  const Z=[z0,z1,z2],AL=[1,V.al1,V.al2];
  for(let i=0;i<3;i++){const n=V.lay[i].node,f=LV[[0,2,4][i]].f,z=Z[i];n.width=COVER[0]*z;n.height=COVER[1]*z;n.x=f[0]+(COVER[2]-f[0])*z;n.y=f[1]+(COVER[3]-f[1])*z;n.alpha=AL[i]}}
/* pen strokes in the notebook: one wavy line for each glow taken in */
function nbDraw(s,V){const g=V.nbg;g.clear();if(s.st===2)return;const rm=P.rm||!!s.rm;
  for(let k=0;k<5;k++){if(!s.tk[k])continue;const p=cl((s.nw[k]-.3)/1.6,0,1),n=Math.max(1,(p*14)|0),y0=NB[1]-24+k*10,x0=NB[0]-30;
    for(let i=0;i<n;i++){g.moveTo(x0+i*4.3,y0+Math.sin(i*1.7+k*2)*1.8).lineTo(x0+(i+1)*4.3,y0+Math.sin((i+1)*1.7+k*2)*1.8)}
    g.stroke({width:1.7,color:0x2a2030,alpha:.85*(1-.25*s.nbShut)});
    if(p>0&&p<1&&!rm)g.circle(x0+n*4.3,y0+Math.sin(n*1.7+k*2)*1.8,2.6).fill({color:GOLD,alpha:.9})}}
function viewAll(s,V,t,rm,dt){const st=s.st,a=s.alt,out=s.out;layerView(s,V,rm,dt);
  V.stars.alpha=(.12+.7*a/4)*(rm?1:.85+.15*Math.sin(t/900));
  /* Marcus: a guide at the left in Stages I and II; at the camp in Stage III; seated at the table at the end */
  let mx=MAR_G[0],my=MAR_G[1];if(st===2){const mk=eio(1-cl(a-1,0,1));mx=lerp(MAR_G[0],MAR_C[0],mk);my=lerp(MAR_G[1],MAR_C[1],mk)}
  const seated=st===2&&out&&out.t>=1,pz=seated?"write":s.pose;if(seated){mx=MAR_C[0];my=TABLE[1]+16}
  const M=V.mar;if(V.art&&V.mpose!==pz){V.mpose=pz;M.play(pz)}
  M.c.position.set(mx,my+(V.art?0:(pz==="write"?12:0)));M.c.zIndex=st===2?my/10+20:27;M.face(1);M.c.rotation=!V.art&&pz==="nod"&&!rm?.07:0;
  V.mshadow.position.set(mx,my);V.mshadow.alpha=.5;
  /* the worry cloud: huge over the tent, a speck from the earth, small beside Marcus in Stage III */
  let cw,cx,cy,ca=1;
  if(st<2){const k=st===0?cl(a/4,0,1):1;cw=lerp(420,16,Math.pow(k,.6));cx=lerp(160,150,k);cy=lerp(130,300,k)}
  else{cw=46;cx=mx+16;cy=my-122;if(a>1.001)cw=lerp(46,16,sm(a,3.2,4));if(out)ca=1-sm(out.t,1.5,2.3)}
  const e3=Math.min(1,dt*3);V.cw=V.cw==null?cw:V.cw+(cw-V.cw)*e3;V.cx=V.cx==null?cx:V.cx+(cx-V.cx)*e3;V.cy=V.cy==null?cy:V.cy+(cy-V.cy)*e3;
  const cb=V.cloud;cb.width=V.cw;cb.height=V.cw*.6;cb.position.set(V.cx+(rm?0:Math.sin(t/2200)*2),V.cy);cb.alpha=ca;
  /* the five glows: each fades in as you arrive; a taken one flies into the notebook */
  let gx=0,gy=0,gi=0;
  for(let i=0;i<5;i++){const g=V.gs[i];let al=0,sc=1,px=GS[i][0],py=GS[i][1];
    if(st===0){if(!s.tk[i]){if(i===s.nT)al=sm(a,i-.55,i-.05);sc=1+(a>=i-.03&&!rm?.12*Math.sin(t/260):0);if(al>.2){gx=px;gy=py;gi=al}}
      else if(s.nw[i]<.9){const k=eio(s.nw[i]/.9);px=lerp(px,NB[0],k);py=lerp(py,NB[1],k);al=1-k;sc=1-.6*k}}
    g.alpha=al;sset(g,px,py,sc);const hi=[0,1,4].indexOf(i);if(hi>=0){const h=V.gh[hi];h.alpha=al*.7;h.position.set(px,py);h.scale.set(h.bs*sc)}}
  V.gl.set({x:gx,y:gy,intensity:gi*.7});
  /* notebook (Stages I, II); the shut one while it closes */
  const nbA=st===2?0:1,sh=s.nbShut,ny=NB[1]+(rm?0:Math.sin(t/900)*2);V.nb.alpha=nbA*(1-sh);V.nbs.alpha=nbA*sh;sset(V.nb,NB[0],ny,1);sset(V.nbs,NB[0],ny,1);nbDraw(s,V);
  /* Stage II things: worries are small clouds, fame is a laurel, a statue, a banner */
  const dg=V.dr;dg.clear();
  for(let i=0;i<10;i++){const q=V.it[i],o=s.it[i];if(st!==1||o.st===0||o.st>=6){q.alpha=0;continue}
    let al=1,sc=1;const x=o.x+(rm?0:Math.sin(t/1300+i*1.9)*5),y=o.y+(o.k==="w"&&o.st===2&&!rm?Math.sin(t/900+i)*4:0);
    if(o.k==="f"){al=cl((o.y-120)/150,0,1);if(o.st===5){al*=1-o.t/.8;sc=1+.15*o.t}}
    else if(o.st===3)sc=1-.88*eio(o.t/.7);
    else if(o.st===4){al=0;dg.ellipse(o.x,o.y,3,5).fill({color:0xAEDCFF,alpha:.9*(1-o.t/.9*.7)})}
    if(out&&out.k==="leaf"&&o.st!==4)al*=1-sm(out.t,0,1);
    q.alpha=al;sset(q,x,y,sc)}
  const lk=st===1&&out?out.t:0;V.lau.alpha=lk>0?1-sm(lk,.4,1.7):0;V.leaf.alpha=lk>0?sm(lk,.5,1.8):0;sset(V.lau,180,330,1);sset(V.leaf,180,330-(rm?0:10*sm(lk,.5,2)),1);
  /* Stage III: the camp */
  const cA=st===2?1-sm(a,1,1.5):0;
  V.guard.alpha=cA;V.mess.alpha=cA;V.sold.alpha=cA;V.horse.alpha=cA;V.peg.alpha=cA;
  sset(V.guard,GUARD[0],GUARD[1]-(s.dn[3]&&!rm?3:0),1);sset(V.sold,SOLD[0],SOLD[1]-(s.dn[4]&&!rm?3:0),1);sset(V.horse,HORSE[0],HORSE[1]-(s.dn[1]&&!rm?4:0),1);sset(V.mess,MESS[0]+(s.dn[0]&&!rm?6:0),MESS[1],1);sset(V.peg,PEG[0],PEG[1],1);
  const rg=V.rope;rg.clear();
  if(st===2&&cA>.01){const p=s.D.pieces[2],ex=s.dn[2]?PEG[0]:p.x,ey=s.dn[2]?PEG[1]-6:p.y;
    rg.moveTo(TA[0],TA[1]).quadraticCurveTo((TA[0]+ex)/2+8,Math.max(TA[1],ey)+(s.dn[2]?-6:16),ex,ey).stroke({width:3.2,color:0x7a5a3a,alpha:.9*cA});rg.circle(TA[0],TA[1],2.5).fill({color:0x4a3220,alpha:cA})}
  for(let i=0;i<3;i++){const q=V.pc[i],p=st===2?s.D.pieces[i]:null;if(!p||(i<2&&p.fixed)||cA<.01){q.alpha=0;continue}q.alpha=cA;sset(q,p.x,p.y-(s.D.held===p?10:0),1);q.zIndex=s.D.held===p||p.fixed?70:60}
  /* the table, the notebook and the stone at the end */
  const ot=st===2&&out?out.t:0;V.table.alpha=sm(ot,.8,1.4);V.stone.alpha=sm(ot,2.2,2.8);V.nb3.alpha=sm(ot,1.4,2);
  /* dawn and the last rain */
  const dawn=st===2&&out?sm(ot,0,2.4):0;V.dawnS.alpha=dawn*.55;V.dl.set({intensity:.6*dawn});
  const rn=V.rain;rn.clear();if(st===2&&out&&ot>.5&&ot<2.4&&!rm){for(let i=0;i<6;i++){const q=cl((ot-.5-i*.12)/.7,0,1);if(q>0&&q<1){const x=V.cx-14+i*6,y=V.cy+10+q*60;rn.moveTo(x,y).lineTo(x-1,y+7).stroke({width:1.6,color:0xBFD8F0,alpha:.8*(1-q)})}}}
  /* hint pill, the soldier's request and the Yes button */
  if(V.pill){if(s.pill)setTxt(V.pill,s.pill,18);V.pill.c.alpha=s.pill?cl(s.pillT*2,0,1):0}
  if(V.rq){const o=st===2&&s.req&&a<=1.001?1:0;V.rq.c.alpha=o;V.yes.c.alpha=o}
  /* hold ring: Stage I pulse; Stage II four breaths; Stage III a chevron that points down */
  const g=V.rg;g.clear();
  if(st===0&&!out&&a<Math.min(4,s.nT)-1e-3){g.circle(180,640,28).stroke({width:6,color:LEAD,alpha:.4});g.circle(180,640,28).stroke({width:3.4,color:0xCFE8FF,alpha:s.hold?.95:.45+(rm?0:.3*Math.sin(t/300))})}
  else if(st===1){for(let i=0;i<4;i++){const p=i<s.br?1:i===s.br?s.bt/BREATH:0,a0=-Math.PI/2+i*Math.PI/2+.12,a1=a0+Math.PI/2-.24;g.arc(180,640,28,a0,a1).stroke({width:7,color:LEAD,alpha:.4});
      if(p>0)g.arc(180,640,28,a0,a0+(a1-a0)*Math.min(.999,p)).stroke({width:4,color:0xCFE8FF,alpha:.95})}}
  else if(st===2&&a>1.001&&!s.desc){const al=.35+(rm?0:.3*Math.sin(t/350));for(let i=0;i<2;i++){const y=560+i*16;g.moveTo(160,y).lineTo(180,y+14).lineTo(200,y).stroke({width:4,color:0xCFE8FF,alpha:al*(1-i*.4),cap:"round",join:"round"})}}
  /* keyboard cursor (shown after arrow keys or A) */
  const cu=V.cu;cu.clear();if(s.kb&&!out&&(st!==2||a<=1.001)){const c=st===2?s.D.cur:s.cur;for(const [w,col] of [[5,LEAD],[2.5,GOLD]])cu.moveTo(c.x-16,c.y).lineTo(c.x-6,c.y).moveTo(c.x+6,c.y).lineTo(c.x+16,c.y).moveTo(c.x,c.y-16).lineTo(c.x,c.y-6).moveTo(c.x,c.y+6).lineTo(c.x,c.y+16).stroke({width:w,color:col,cap:"round"})}
  V.key.set({intensity:.18+.25*dawn});if(V.dust)V.dust.set({rate:!rm&&s.rz>.3?26:0});
  for(const e of s.fx)fxEvent(V,e);s.fx.length=0}
/* bloom 3.4 s: dawn through the tent flap, the cloud's last drops run down the canvas, Marcus writes at his table; in the last second the plate fades in and holds */
function bloomView(s,V,k,t){const rm=P.rm||!!s.rm,T=3.4,fl=s._fl||1;if(s.st!==2)return;
  if(!V.bl){V.bl={sh:P.shafts?P.shafts({x:140,y:380,angle:-14,count:4,length:620,width:60,color:DAWN,alpha:0}):null,g:new PIXI.Graphics()};V.bl.g.zIndex=61;V.top.addChild(V.bl.g);
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:20,y:300,w:320,h:340,parent:P.fx,rate:8})}
  const B=V.bl,g=B.g;g.clear();V.dawnS.alpha=.55;V.dl.set({intensity:.6+.2*Math.sin(k*3)});if(B.sh)B.sh.set({alpha:(.12+(fl>=2?.1:0))*Math.min(1,k*2)});
  for(let i=0;i<9;i++){const x=24+i*39+(i%2)*9,y0=-40+(i%3)*30,y=rm?200+i*40:y0+k*(560+i*14);g.moveTo(x,y).lineTo(x-1,y+22).stroke({width:2,color:0xBFD8F0,alpha:.5*(1-k*.6)})}
  if(!rm)V.mar.c.y=TABLE[1]+16+(V.art?0:12)+Math.sin(t/260)*1.2;
  V.plate.alpha=rm?1:cl((k-(T-1)/T)/(1/T),0,1)}
/* ---------- code stand-ins (used only when the art is missing) ---------- */
const PX=x=>(x+54)/2,PY=y=>(y+26)/2; /* base units -> pixels of a 234 x 416 back painting */
function blobC(c,x,y,rx,ry,col,a){c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore()}
function vgrad(c,w,h,stops){const g=c.createLinearGradient(0,0,0,h);for(const [k,col] of stops)g.addColorStop(k,col);c.fillStyle=g;c.fillRect(0,0,w,h)}
/* back 1: Marcus's camp on the Danube at night: far shore y 320-345, river y 348-386, tent apex (140,300) base y 505, flap, unlit fire pit (262,480), small tents at the right */
function paintB1(c,w,h){const r=P.rng(5);vgrad(c,w,h,[[0,"#0b1230"],[.34,"#1b2c52"],[.5,"#2b4560"],[.52,"#5d7f96"],[.55,"#7c9bb0"],[.58,"#243a3a"],[.75,"#33483f"],[1,"#0e1a1a"]]);
  for(let i=0;i<40;i++){c.fillStyle=`rgba(255,244,214,${.3+r()*.5})`;c.fillRect(r()*w,r()*PY(300),1,1)}blobC(c,PX(300),PY(80),26,26,"255,246,220",.8);
  c.fillStyle="#0f1c30";c.beginPath();c.moveTo(0,PY(345));for(let x=0;x<=w;x+=8)c.lineTo(x,PY(330)+Math.sin(x*.07)*3+Math.sin(x*.19)*1.5);c.lineTo(w,PY(348));c.lineTo(0,PY(348));c.fill();
  for(let i=0;i<10;i++){c.fillStyle=`rgba(230,240,250,${.1+r()*.12})`;c.fillRect(r()*w,PY(352)+r()*(PY(384)-PY(352)),10+r()*20,1)}
  blobC(c,w/2,PY(570),w*.5,PY(150),"96,110,84",.55);
  c.fillStyle="#7b8396";c.beginPath();c.moveTo(PX(-30),PY(505));c.lineTo(PX(140),PY(300));c.lineTo(PX(250),PY(505));c.closePath();c.fill();
  const tg=c.createLinearGradient(PX(20),0,PX(250),0);tg.addColorStop(0,"rgba(190,196,214,.5)");tg.addColorStop(1,"rgba(40,50,80,.5)");c.fillStyle=tg;c.fill();
  c.fillStyle="#0c0e18";c.beginPath();c.moveTo(PX(110),PY(505));c.lineTo(PX(140),PY(372));c.lineTo(PX(170),PY(505));c.closePath();c.fill();
  c.strokeStyle="rgba(150,140,120,.7)";c.lineWidth=1;for(const [a,b] of [[[40,470],[-10,520]],[[240,470],[290,520]],[[140,300],[236,498]]]){c.beginPath();c.moveTo(PX(a[0]),PY(a[1]));c.lineTo(PX(b[0]),PY(b[1]));c.stroke()}
  c.fillStyle="#6b6a66";for(let i=0;i<9;i++){const a=i/9*6.28;c.beginPath();c.arc(PX(262)+Math.cos(a)*10,PY(480)+Math.sin(a)*4,2.4,0,7);c.fill()}
  c.fillStyle="#1a2230";for(const x of [305,330,350]){c.beginPath();c.moveTo(PX(x-14),PY(470));c.lineTo(PX(x),PY(425));c.lineTo(PX(x+14),PY(470));c.fill()}c.fillRect(PX(300),PY(430),2,PY(470)-PY(430));c.fillRect(PX(352),PY(430),2,PY(470)-PY(430));
  c.save();c.globalCompositeOperation="source-atop";for(let i=0;i<500;i++){c.fillStyle=r()<.5?"rgba(0,0,10,.06)":"rgba(255,250,235,.04)";c.fillRect(r()*w,r()*h,2+r()*8,1)}c.restore()}
/* back 2: the land from high above at dusk: river centre line (320,250) (240,380) (150,470) (60,600) (-20,700), crossroads (250,540), tiny camp (215,345) */
function paintB2(c,w,h){const r=P.rm?P.rng(6):P.rng(6);vgrad(c,w,h,[[0,"#c9c5b8"],[.3,"#98aea4"],[.5,"#6f8f7c"],[1,"#33493a"]]);
  for(let i=0;i<46;i++){const x=r()*w,y=PY(200)+r()*(h-PY(200)),rx=14+r()*30,ry=6+r()*14,col=["88,120,86","160,140,80","70,104,92","118,138,84"][i%4];blobC(c,x,y,rx,ry,col,.55)}
  const pl=[[320,250],[240,380],[150,470],[60,600],[-20,700]];c.lineCap="round";c.lineJoin="round";
  for(const [lw,col] of [[40,"rgba(60,86,104,.8)"],[32,"#7f9fb0"],[20,"#a9c2cc"]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();pl.forEach((p,i)=>i?c.lineTo(PX(p[0]),PY(p[1])):c.moveTo(PX(p[0]),PY(p[1])));c.stroke()}
  c.strokeStyle="#dccca4";c.lineWidth=2.2;for(const rd of [[[250,540],[360,430]],[[250,540],[330,780]],[[250,540],[150,500],[30,430]]]){c.beginPath();rd.forEach((p,i)=>i?c.lineTo(PX(p[0]),PY(p[1])):c.moveTo(PX(p[0]),PY(p[1])));c.stroke()}
  c.fillStyle="#cdbf99";c.fillRect(PX(142),PY(492),9,4);c.fillStyle="#3a3a40";for(let i=0;i<12;i++){c.beginPath();c.arc(PX(205)+(i%4)*5,PY(340)+((i/4)|0)*5,1.4,0,7);c.fill()}
  blobC(c,w/2,PY(60),w*.7,PY(120),"240,236,224",.5);vgrad(c,w,h,[[0,"rgba(0,0,0,0)"],[.8,"rgba(0,0,0,0)"],[1,"rgba(8,14,12,.6)"]])}
/* back 3: the whole earth under the stars; the earth's top limb crosses x 180 at y about 520 */
function paintB3(c,w,h){const r=P.rng(7);vgrad(c,w,h,[[0,"#05061a"],[.6,"#0b1030"],[1,"#101a40"]]);
  for(let i=0;i<150;i++){c.fillStyle=`rgba(255,246,222,${.25+r()*.6})`;const s=r()<.1?2:1;c.fillRect(r()*w,r()*PY(500),s,s)}blobC(c,w*.4,PY(260),w*.7,PY(60),"120,130,180",.14);
  const cx=PX(180),cy=PY(520)+PX(430)*0+215,R0=PX(600)-PX(180)+60;const g=c.createRadialGradient(cx-30,cy-60,10,cx,cy,R0);g.addColorStop(0,"#4aa6b0");g.addColorStop(.7,"#1d5a74");g.addColorStop(1,"#0a2540");
  c.save();c.beginPath();c.arc(cx,PY(520)+R0,R0,0,7);c.clip();c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<14;i++)blobC(c,r()*w,PY(560)+r()*120,12+r()*22,6+r()*10,r()<.5?"150,150,92":"96,132,84",.6);for(let i=0;i<16;i++)blobC(c,r()*w,PY(540)+r()*140,16+r()*26,3+r()*4,"250,250,255",.55);c.restore();
  c.strokeStyle="rgba(150,214,240,.55)";c.lineWidth=2.5;c.beginPath();c.arc(cx,PY(520)+R0,R0,Math.PI*1.1,Math.PI*1.9);c.stroke();c.strokeStyle="rgba(150,214,240,.18)";c.lineWidth=7;c.stroke()}
function paintDawn(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(255,170,140,0)");g.addColorStop(.38,"rgba(255,200,140,.75)");g.addColorStop(.5,"rgba(255,226,170,.9)");g.addColorStop(.7,"rgba(255,190,130,.25)");g.addColorStop(1,"rgba(255,180,120,0)");c.fillStyle=g;c.fillRect(0,0,w,h)}
function paintPlate(c,w,h){vgrad(c,w,h,[[0,"#4a4a7a"],[.3,"#e9a878"],[.42,"#f6d49a"],[.5,"#9db8c4"],[.6,"#4a5a48"],[1,"#1a241e"]]);
  c.fillStyle="#d8caa4";c.beginPath();c.moveTo(w*.05,h*.78);c.lineTo(w*.45,h*.38);c.lineTo(w*.9,h*.78);c.fill();c.fillStyle="#3a2a24";c.beginPath();c.moveTo(w*.34,h*.78);c.lineTo(w*.45,h*.52);c.lineTo(w*.56,h*.78);c.fill();
  c.fillStyle="#ffe6a0";c.fillRect(w*.43,h*.66,3,4);c.fillStyle="#6a4a30";c.fillRect(w*.58,h*.76,w*.3,3);c.fillStyle="#efe6cc";c.fillRect(w*.62,h*.74,10,3)}
/* each atlas sprite painted in code, at the size of its rect */
function fbTex(n){const r=R[n]||[0,0,80,80],w=r[2],h=r[3];return P.make("va-fb-"+n,w,h,(c)=>{
  const lg=(a,b)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g};const hw=w/2,hh=h/2;
  if(/^glow/.test(n)){blobC(c,hw,hh,w*.5,w*.5,"255,214,130",.9);c.fillStyle="#fff4d0";
    if(n==="glow-star"){c.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283,rr=i%2?7:w*.3;c.lineTo(hw+Math.cos(a)*rr,hh+Math.sin(a)*rr)}c.fill()}
    else if(n==="glow-lamp"){c.fillStyle="#7a5a30";c.fillRect(hw-8,hh-6,16,18);c.fillStyle="#fff0b8";c.beginPath();c.arc(hw,hh,8,0,7);c.fill()}
    else if(n==="glow-fire"){c.fillStyle="#ff9a3a";c.beginPath();c.moveTo(hw-12,hh+14);c.quadraticCurveTo(hw-8,hh-4,hw,hh-22);c.quadraticCurveTo(hw+10,hh-4,hw+12,hh+14);c.fill();c.fillStyle="#ffe08a";c.beginPath();c.arc(hw,hh+8,6,0,7);c.fill()}
    else{c.strokeStyle="rgba(230,244,255,.85)";c.lineWidth=3;c.beginPath();c.ellipse(hw,hh,w*.22,w*.12,0,0,7);c.stroke();c.beginPath();c.ellipse(hw,hh,w*.12,w*.06,0,0,7);c.stroke();c.beginPath();c.arc(hw,hh,5,0,7);c.fill()}}
  else if(/^cloud/.test(n)){for(let i=0;i<12;i++){const x=w*(.18+.64*((i*37%11)/10)),y=h*(.4+.2*Math.sin(i*1.9)),rr=w*(.14+.08*((i*7)%3)/2);blobC(c,x,y,rr,rr*.8,i%3?"122,126,142":"96,100,118",.85)}}
  else if(n==="laurel"){c.strokeStyle="#b88a3a";c.lineWidth=5;c.lineCap="round";for(let i=0;i<20;i++){const a=.8+i/19*4.7,x=hw+Math.cos(a)*w*.34,y=hh+Math.sin(a)*w*.34;c.save();c.translate(x,y);c.rotate(a+1.57);c.fillStyle=i%2?"#c99a46":"#a97c34";c.beginPath();c.ellipse(0,0,4,9,0,0,7);c.fill();c.restore()}}
  else if(n==="statue"){c.fillStyle="#bdb6a6";c.fillRect(8,h-28,w-16,24);c.fillStyle="#e8e1d2";c.beginPath();c.moveTo(w*.28,h-28);c.lineTo(w*.34,h*.42);c.lineTo(w*.66,h*.42);c.lineTo(w*.72,h-28);c.fill();c.beginPath();c.arc(hw,h*.3,w*.14,0,7);c.fill()}
  else if(n==="banner"){c.fillStyle="#6a4a30";c.fillRect(hw-2,6,4,h-10);c.fillStyle="#8a4a6a";c.fillRect(16,14,w-32,h*.6);c.strokeStyle="#d9a93a";c.lineWidth=4;c.strokeRect(16,14,w-32,h*.6)}
  else if(n==="leaf"){c.fillStyle="#f0c050";c.beginPath();c.ellipse(hw,hh,w*.14,h*.36,.5,0,7);c.fill();blobC(c,hw,hh,w*.5,w*.5,"255,220,120",.4)}
  else if(n==="stone"){c.fillStyle=lg("#b4b4b8","#6a6a72");c.beginPath();c.ellipse(hw,hh,w*.44,h*.4,0,0,7);c.fill()}
  else if(n==="notebook-open"){blobC(c,hw,hh,w*.5,h*.5,"255,226,160",.12);c.fillStyle="#b9ab86";c.fillRect(10,12,hw-12,h-24);c.fillRect(hw+2,12,hw-12,h-24);c.fillStyle="#6a4a30";c.fillRect(hw-2,10,4,h-20)}
  else if(n==="notebook-shut"){c.fillStyle=lg("#7a5a3a","#4a3220");c.fillRect(12,8,w-24,h-16);c.strokeStyle="#d9c9a0";c.lineWidth=3;c.beginPath();c.moveTo(w*.7,8);c.lineTo(w*.7,h-8);c.stroke()}
  else if(n==="guard"||n==="messenger"||n==="soldier"){const col=n==="guard"?"#6a3a3a":n==="messenger"?"#3a5a6a":"#7a6a4a";c.fillStyle="rgba(0,0,0,.25)";c.beginPath();c.ellipse(hw,h-6,w*.34,6,0,0,7);c.fill();
    c.fillStyle=col;c.beginPath();c.moveTo(w*.24,h-8);c.lineTo(w*.32,h*.34);c.lineTo(w*.68,h*.34);c.lineTo(w*.76,h-8);c.fill();c.fillStyle="#e0c8ae";c.beginPath();c.arc(hw,h*.24,w*.13,0,7);c.fill();
    if(n==="guard"){c.fillStyle="#8a8a92";c.beginPath();c.arc(hw,h*.21,w*.15,Math.PI,0);c.fill();c.fillStyle="#5a4630";c.fillRect(w*.8,h*.1,3,h*.85)}else if(n==="messenger"){c.fillStyle="#6a4a30";c.fillRect(w*.58,h*.5,w*.2,h*.16);c.fillStyle=col;c.fillRect(w*.74,h*.4,w*.2,5)}}
  else if(n==="horse"){c.fillStyle="#6a4630";c.beginPath();c.ellipse(w*.58,h*.45,w*.3,h*.2,0,0,7);c.fill();c.beginPath();c.moveTo(w*.34,h*.4);c.lineTo(w*.18,h*.3);c.lineTo(w*.1,h*.52);c.lineTo(w*.2,h*.56);c.lineTo(w*.34,h*.5);c.fill();
    c.fillRect(w*.36,h*.55,9,h*.4);c.fillRect(w*.5,h*.58,9,h*.37);c.fillRect(w*.7,h*.58,9,h*.37);c.fillRect(w*.8,h*.55,9,h*.4);c.strokeStyle="#2a1a10";c.lineWidth=5;c.beginPath();c.moveTo(w*.86,h*.38);c.quadraticCurveTo(w*.96,h*.5,w*.9,h*.7);c.stroke()}
  else if(n==="letter"){c.fillStyle="#efe3c4";c.fillRect(6,8,w-12,h-16);c.fillStyle="#a83a3a";c.beginPath();c.arc(hw,hh,6,0,7);c.fill()}
  else if(n==="oats"){c.fillStyle="#b89a5a";c.beginPath();c.moveTo(14,h-8);c.lineTo(18,h*.34);c.lineTo(w-18,h*.34);c.lineTo(w-14,h-8);c.fill();c.fillStyle="#e0c070";c.beginPath();c.ellipse(hw,h*.32,w*.26,8,0,0,7);c.fill()}
  else if(n==="rope-end"){c.strokeStyle="#7a5a3a";c.lineWidth=7;c.lineCap="round";c.beginPath();c.moveTo(8,h*.7);c.bezierCurveTo(w*.3,h*.1,w*.5,h*.9,w*.74,h*.4);c.stroke();c.beginPath();c.arc(w*.82,h*.42,7,0,7);c.stroke()}
  else if(n==="peg"){c.fillStyle="#7a5a3a";c.fillRect(hw-5,6,10,h-14);c.fillStyle="#5a4a38";c.beginPath();c.ellipse(hw,h-6,12,6,0,0,7);c.fill()}
  else if(n==="table"){c.fillStyle="#d8caa8";c.fillRect(4,4,w-8,14);c.fillStyle=lg("#cdbf99","#8a7a58");c.fillRect(10,18,w-20,h*.4);c.fillStyle="#4a3a2a";c.fillRect(16,h*.55,8,h*.45);c.fillRect(w-24,h*.55,8,h*.45)}
  else blobC(c,hw,hh,hw,hh,"220,216,232",.9)})}
})();
