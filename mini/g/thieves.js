/* Time Thieves (thieves): Seneca, Level II. Plan 6 Phase 51, brief C.11 of examined-life-build-plan-6.md.
   Fixed camera (180,390), tight cover 468 x 832 (art/FRAMES-l1.md). World units = screen units (360 x 780).
   The day is a heap of 100 plain grains under a cracked hourglass. Thieves (imp, moth, glutton, sloth) slip in at two doors and the window
   and steal 5-7 plain grains if they reach the heap; visitors (book, letter, friend, lyre) turn 5-7 plain grains gold. Tap a thief to shoo it;
   tapping a visitor shoos it by mistake (shooed++). Arrivals come from a shuffled bag. No threshold: each day stage ends at its time.
   Stage I Morning: 46 s, 8 visitors, 14 thieves. Stage II Afternoon: 50 s, flatterers (thieves in a visitor's clothes, gold mask at the edge),
   busy people (tapping does nothing), a letter-carrier (+8 gold). Stage III Evening: the day's moments rise one at a time; tap gold to keep
   (it mends the crack), let grey pass, a tapped grey floats back (regrets++); then hold the seal 1.2 s.
   Art handoff: tools/kits/p51/thieves.art.md (4 images: back, atlas, Seneca poses, plate). Stand-ins are painted in code (fbTex, backTex). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back:"fa098063f554610abbcbd0fe0a4951ec.webp",atl:"2d8b114b1e4bad766ce8fe932b90e455.png",sen:"434f2389095bfff299bbfd12900d3fdc.png",plate:"4df1272acc988bbb380fd9b59e4dad6b.webp"};
/* ---- constants (design units 360 x 780; atlas rects R are [x,y,w,h] px in "atl", drawn at half size = game size) ---- */
const COVER=[468,832,-54,-52]; /* the painting is shifted up 26 units: its floor is lower than ordered */ /* tight cover: node width, height, x, y (FRAMES-l1.md) */
const CAM=[180,390]; /* fixed camera */
const WAXS=[34,24]; /* wax sprite on the narrow desk top */
const FLOOR_Y=487,HORIZON=207; /* wall meets floor; sea horizon seen in the window */
const WIN=[114,25,246,330]; /* window: x0, arch top y, x1, sill y */
const DOORS=[[-35,189,68,487],[288,189,395,487]]; /* door arches: x0, top y, x1, threshold y */
const DAIS=[180,628,112,26],HEAP=[180,634]; /* marble dais ellipse (cx, cy, rx, ry); heap base centre on it */
const EN=[[32,490],[180,334],[328,490]]; /* entries: left door, window sill, right door (feet) */
const TG=[180,596]; /* where arrivals reach the heap (feet) */
const HG=[180,560,92,143],HG_AY=1; /* hourglass: feet x, y, sprite w, h; anchor y */
const CRACK_F=[[.63,.168],[.559,.259],[.526,.413],[.5,.503],[.576,.566],[.576,.671],[.391,.832]]; /* crack path in fractions of the hourglass sprite */
const LAMP=[14,392]; /* lamp bowl */
const SEN=[286,632],SEN_SC=.5,SEN_CELL=[240,220]; /* Seneca + desk sprite: feet x, y; scale; cell px */
const SEAL=[324,573],SEAL_R=48; /* the wax on the desk: centre, touch radius */
const R={imp:[0,0,128,128],moth:[128,0,128,128],glutton:[256,0,128,128],sloth:[384,0,128,128],mask:[512,0,56,56],ring:[576,0,72,72],bundle:[656,0,120,84],wax:[784,0,112,80],
  book:[0,136,112,160],letter:[112,136,112,160],friend:[224,136,112,160],lyre:[336,136,112,160],carrier:[448,136,112,160],busy0:[560,136,112,160],busy1:[672,136,112,160],
  hg:[4,410,184,286],hgc:[204,410,184,286]};
const SP=["imp","moth","glutton","sloth","book","letter","friend","lyre","carrier","busy0","busy1"]; /* sprite index of an actor */
const LABS=["Reading","A letter","A friend","Music"]; /* gold moment names by visitor kind */
const DUR=[46,50],T0=1.5,GAPS=[1.62,1.85]; /* day stages: seconds, first arrival, seconds between arrivals */
const THD=[4.4,3.9,5.4,6.2],VD=5.4,FD=5.2,BD=4.6; /* crossing seconds: thieves by kind, visitor/carrier, flatterer, busy person */
const FLEE=.7,HITR=38,THUMB=660; /* flee seconds, tap radius, taps below y 660 belong to the pad */
const MING=4,GREYMAX=7,MGAP=2.6,MLIFE=[3.8,3.4],MY0=596,MY1=392,MX=66,MR=40,CK=[180,488]; /* Stage III: min gold moments, most grey shown, seconds between rises, life (gold, grey), rise path, tap radius, crack target */
const SEALT=1.2,CURV=210,CUR0=[180,640]; /* hold seconds; cursor speed; cursor start (never on a target) */
const BT=3.8; /* bloom seconds */
const TINT=[0xFFF1DC,0xFFFFFF,0xB7A8CC]; /* back painting tint: morning, afternoon, evening (the painting is neutral daylight) */
const GOLD=0xF5C66A,LEAD=0x100B15,GREY=0x9A96A8;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const snd=n=>{if(typeof sfx==="function")try{sfx("tt_"+n)}catch(e){}};
const tryOne=()=>{if(typeof miniTry==="function")miniTry()};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.tt_enter){Object.assign(SFX,{
  tt_enter:()=>{aNoise(.16,{type:"bandpass",f:900,to:500,q:1.2,a:.02,v:.03});aTone(AN(-22),.1,{v:.03,type:"triangle",lp:500})}, /* thief: soft patter, a shadow at the door */
  tt_guest:()=>aTone(AN(14),.25,{v:.03,type:"triangle",lp:2600}), /* visitor: one warm note, a glow at the door */
  tt_shoo:()=>{aNoise(.22,{type:"bandpass",f:1800,to:600,q:.6,a:.03,v:.05});aTone(AN(5),.08,{to:AN(-3),v:.03,lp:1600})}, /* whisk, dust puff */
  tt_gild:()=>{aArp([0,4,7,12],.045,{d:.5,v:.05,lp:2800});aNoise(.3,{f:600,to:2600,q:.5,a:.06,v:.035})}, /* bright trickle, grains turn gold */
  tt_steal:()=>{aNoise(.35,{type:"highpass",f:2200,to:900,q:.4,a:.01,v:.04});aTone(AN(-12),.22,{to:AN(-18),v:.04,lp:500})}, /* dry hiss, grains vanish */
  tt_oops:()=>aTone(AN(-6),.2,{to:AN(-11),v:.045,type:"triangle",lp:800}), /* a guest shooed by mistake: low sag, grey puff */
  tt_tick:()=>aTone(AN(19),.05,{v:.02,type:"triangle",lp:2000}), /* an empty tap: faint tick, small ring */
  tt_pick:()=>aTone(AN(16),.08,{v:.04,type:"triangle",lp:2400}), /* a gold moment tapped: chime, it flies to the crack */
  tt_keep:()=>{aTone(AN(12),1.3,{v:.06,type:"triangle",lp:2200});aTone(AN(12)*2.76,.7,{v:.02,lp:3000})}, /* kept: bell, gold line grows */
  tt_back:()=>aTone(AN(-2),.25,{to:AN(-8),v:.035,type:"triangle",lp:900}), /* a grey tapped: it floats back */
  tt_press:()=>aTone(AN(-14),.25,{to:AN(-18),v:.04,type:"triangle",lp:500}), /* seal pressed: warm press, ring fills */
  tt_seal:()=>{aTone(AN(-12),.7,{v:.06,type:"triangle",lp:700});aArp([7,12,16,19],.08,{d:1.2,v:.04,lp:3000,at:.1})}, /* sealed: warm press, seal glow */
  tt_noon:()=>aTone(AN(-9),1.2,{v:.04,type:"triangle",lp:900}), /* noon: the crack shows */
  tt_dusk:()=>aArp([12,7,4],.18,{d:.9,v:.035,lp:2400})});
  if(typeof GAP!=="undefined"){GAP.tt_enter=.35;GAP.tt_tick=.12;GAP.tt_pick=.1;GAP.tt_guest=.4}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
function shuffle(s,a){for(let i=a.length-1;i>0;i--){const j=(rnd(s)*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
/* one stage's bag of arrivals: v visitor, t thief, f flatterer, b busy person, c letter-carrier */
function bagOf(s,n){const a=[],add=(k,c)=>{for(let i=0;i<c;i++)a.push(k)};
  if(n===0){add("v",8);add("t",14)}else{add("v",5);add("c",1);add("t",7);add("f",5);add("b",5)}
  shuffle(s,a);if(a[0]==="b"){const j=a.findIndex(k=>k!=="b");a[0]=a[j];a[j]="b"}return a}
function mkAct(s,k){const sub=(rnd(s)*4)|0,a={id:s.nid++,k,sub,tsub:sub,vi:sub,ent:(rnd(s)*3)|0,n:5+((rnd(s)*3)|0),t:0,st:"walk",ft:0,x:0,y:0,px:0,face:1,bow:0,fx0:0,fy0:0,dur:5};
  if(k==="t")a.dur=THD[sub];
  else if(k==="v"){a.vi=4+sub;a.dur=VD}
  else if(k==="c"){a.vi=8;a.sub=1;a.n=8;a.dur=VD}
  else if(k==="f"){a.vi=4+((rnd(s)*4)|0);a.dur=FD}
  else{a.vi=9+(sub&1);a.n=0;a.dur=BD;a.ent=rnd(s)<.5?0:2}
  if(a.ent===1&&k!=="b")a.bow=(rnd(s)<.5?-1:1)*64;else if(a.ent===2&&k!=="b")a.bow=-44; /* the right door curves left, round Seneca */
  place(a);a.px=a.x;a.face=a.k==="b"?(a.ent===0?1:-1):(a.bow?(a.bow>0?1:-1):(TG[0]>EN[a.ent][0]?1:-1));return a}
function place(a){const e=EN[a.ent],k=a.t>=a.dur?1:a.t/a.dur;
  if(a.k==="b"){const ex=EN[a.ent===0?2:0];a.x=lerp(e[0],ex[0],k);a.y=lerp(e[1],ex[1],k)+40*Math.sin(Math.PI*k)}
  else{a.x=lerp(e[0],TG[0],k)+a.bow*Math.sin(Math.PI*k);a.y=lerp(e[1],TG[1],k)}}
function setStage(s,n){s.st=n;s.stT=0;s.out=null;s.act=[];s.sched=[];s.sp=0;s.stShooed=0;s.stTheft=0;s.stReg=0;s.cur.x=CUR0[0];s.cur.y=CUR0[1];s.hold=false;
  s.mom=[];s.q3=[];s.qi=0;s.kept=0;s.mendN=0;s.mendV=0;s.G=1;s.ph="day";s.sealT=0;s.gapT=2;s.mside=1;
  if(n<2){const bag=bagOf(s,n);s.sched=bag.map((k,i)=>({t:T0+i*GAPS[n],k}))}
  else{const golds=s.log.filter(e=>e.g),greys=s.log.filter(e=>!e.g),gs=[];
    if(greys.length<=GREYMAX)gs.push(...greys);else for(let j=0;j<GREYMAX;j++)gs.push(greys[(j*greys.length/GREYMAX)|0]);
    const q=golds.concat(gs);for(let k=golds.length;k<MING;k++)q.push({g:1,sub:0,i:1000+k,lab:"A quiet hour"});
    q.sort((a,b)=>a.i-b.i);s.q3=q;s.G=q.filter(e=>e.g).length;s.ph="review"}}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
function spawn(s,k){const a=mkAct(s,k);s.act.push(a);s.fx.push(["enter",a.ent,k==="t"||k==="f"?0:k==="b"?2:1]);snd(k==="t"||k==="f"?"enter":k==="b"?"tick":"guest");return a}
/* a tap (screen point, or the pad cursor) on the day or the evening */
function press(s,x,y){if(s.out)return;if(s.st<2)tapAt(s,x,y);else tapMoment(s,x,y)}
function tapAt(s,x,y){let best=null,bd=HITR*HITR;
  for(const a of s.act){if(a.st!=="walk")continue;const dx=a.x-x,dy=a.y-26-y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=a}}
  if(!best){s.fx.push(["empty",x,y]);snd("tick");return}
  if(best.k==="b"){s.fx.push(["busy",best.x,best.y-26]);snd("tick");return} /* busy people hurry by: nothing happens */
  shoo(s,best)}
function shoo(s,a){a.st="flee";a.ft=0;a.fx0=a.x;a.fy0=a.y;
  if(a.k==="v"||a.k==="c"){s.shooed++;s.stShooed++;snd("oops");s.fx.push(["oops",a.x,a.y-26]);if(s.stShooed%2===0)tryOne()}
  else{s.shoos++;snd("shoo");s.fx.push(["shoo",a.x,a.y-26])}}
function arrive(s,a){a.st="done";const m=Math.min(a.n,s.plain);
  if(a.k==="t"||a.k==="f"){s.plain-=m;s.stolen+=m;s.log.push({g:0,sub:a.tsub,i:s.log.length});s.hv++;s.fx.push(["steal",TG[0],TG[1]]);snd("steal");if(++s.stTheft%3===0)tryOne()}
  else{s.plain-=m;s.gold+=m;s.log.push({g:1,sub:a.sub,i:s.log.length});s.hv++;s.fx.push(["gild",TG[0],TG[1]]);snd("gild")}}
function stepDay(s,dt){
  while(s.sp<s.sched.length&&s.stT>=s.sched[s.sp].t){spawn(s,s.sched[s.sp].k);s.sp++}
  for(const a of s.act){
    if(a.st==="walk"){a.t+=dt;a.px=a.x;place(a);if(a.t>=a.dur){if(a.k==="b")a.st="done";else arrive(s,a)}}
    else if(a.st==="flee"){a.ft+=dt;a.px=a.x;const k=eo(cl(a.ft/FLEE,0,1)),e=EN[a.ent];a.x=lerp(a.fx0,e[0],k);a.y=lerp(a.fy0,e[1],k);if(a.ft>=FLEE)a.st="done"}}
  let j=0;for(const a of s.act)if(a.st!=="done")s.act[j++]=a;s.act.length=j;
  if(!s.out&&s.stT>=DUR[s.st]&&s.sp>=s.sched.length&&!s.act.length){if(s.st===1)s.goldDusk=s.gold;s.out={k:s.st?"dusk":"noon",t:0};snd(s.st?"dusk":"noon")}}
function momPos(m){const life=m.g?MLIFE[0]:MLIFE[1];
  if(m.st==="rise"||m.st==="fade"){const k=cl((m.st==="fade"?life:m.t)/life,0,1);if(m.st==="rise"){m.x=180+m.side*MX*Math.sin(Math.PI*k);m.y=lerp(MY0,MY1,k)}}
  else if(m.st==="kept"){const k=eio(cl(m.ft/.7,0,1));m.x=lerp(m.x0,CK[0],k);m.y=lerp(m.y0,CK[1],k)}
  else if(m.st==="back"){const k=eio(cl(m.ft/.6,0,1));m.x=lerp(m.x0,180,k);m.y=lerp(m.y0,MY0,k)}}
function tapMoment(s,x,y){let best=null,bd=MR*MR;
  for(const m of s.mom){if(m.st!=="rise")continue;const dx=m.x-x,dy=m.y-y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=m}}
  if(!best){s.fx.push(["empty",x,y]);snd("tick");return}
  best.x0=best.x;best.y0=best.y;best.ft=0;
  if(best.g){best.st="kept";s.kept++;snd("pick");s.fx.push(["pick",best.x,best.y])}
  else{best.st="back";s.regrets++;s.stReg++;snd("back");s.fx.push(["floatback",best.x,best.y]);if(s.stReg%2===0)tryOne()}}
function stepEve(s,dt){
  s.gapT=Math.max(0,s.gapT-dt);
  for(const m of s.mom){m.t+=dt;
    if(m.st==="rise"){const life=m.g?MLIFE[0]:MLIFE[1];momPos(m);if(m.t>=life){if(m.g){s.missed++;s.q3.push(m.e)}m.st="fade";m.ft=0}} /* a gold moment that passes comes round again */
    else{m.ft+=dt;momPos(m);
      if(m.st==="kept"&&m.ft>=.7){m.st="gone";s.mendN++;snd("keep");s.fx.push(["mend",CK[0],CK[1]])}
      else if(m.st==="back"&&m.ft>=.6)m.st="gone";
      else if(m.st==="fade"&&m.ft>=.5)m.st="gone"}}
  let j=0;for(const m of s.mom)if(m.st!=="gone")s.mom[j++]=m;s.mom.length=j;
  s.mendV+=(s.mendN/s.G-s.mendV)*Math.min(1,dt*4);
  if(s.ph==="review"){
    if(s.kept<s.G&&s.mom.length<2&&s.gapT<=0&&s.qi<s.q3.length){const e=s.q3[s.qi++];s.mside=-s.mside;
      const m={e,g:e.g,sub:e.sub,lab:e.lab||"",t:0,st:"rise",ft:0,side:s.mside,x:180,y:MY0,x0:0,y0:0};s.mom.push(m);s.gapT=MGAP;s.fx.push(["rise",180,MY0])}
    if(s.mendN>=s.G){s.ph="seal";for(const m of s.mom)if(m.st==="rise"){m.st="fade";m.ft=0}s.cur.x=SEAL[0];s.cur.y=SEAL[1];s.fx.push(["whole",HG[0],CK[1]])}
    else if(s.kept>=s.G)for(const m of s.mom)if(m.st==="rise"&&!m.g){m.st="fade";m.ft=0}}
  else if(s.ph==="seal"){
    if(s.hold){s.sealT+=dt;if(s.sealT>=SEALT){s.ph="sealed";s.out={k:"ring",t:0};snd("seal");s.fx.push(["seal",SEAL[0],SEAL[1]])}}
    else s.sealT=Math.max(0,s.sealT-dt*2)}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="noon"){if(o.t>=2.4)goStage(s,1)}
  else if(o.k==="dusk"){if(o.t>=2.4)goStage(s,2)}
  else if(o.k==="ring"){if(o.t>=3)return"win"}}

PAINT.game({id:"thieves",who:"seneca",land:"l2",title:"Time Thieves",
  setup:["This pile is your day. Thieves will come for it, very politely.","Shoo them off. Spend your sand on what deserves it."],
  how:"Tap the thieves away. Let good visitors through.",
  goal:"Guard the day’s sand from thieves, then look back over what you kept.",
  ctl:"Tap thieves to shoo them; tap gold moments to keep them; hold the seal (arrow keys and Z).",
  stages:["Morning","Afternoon","Evening"],
  lines:[null,"Careful. Flatterers wear friendly faces. Look for the mask.","Evening. Let’s look back over the day, the way I do every night."],
  win:"Look how long that day was. It was never too short. It only needed guarding.",
  walk:["Keep the hourglass. Watch it on your worst days.","Take the letters. I wrote to my friend Lucilius about exactly this.","Take the ring. I sealed many orders with it. The best seal was on a day well spent."],
  fl:["You saw the day through to its seal.","You guarded most of the day, and kept what mattered.","Every guest welcomed, and only the good hours kept."],
  flNext:["Shoo more thieves, and let the guests through.","Shoo more thieves, let every guest through, and keep only the gold moments."],
  art:ART,
  init(s){Object.assign(s,{shooed:0,shoos:0,regrets:0,missed:0,gold:0,plain:100,stolen:0,log:[],seed:7919,fx:[],hv:0,nid:0,goldDusk:null,cur:{x:CUR0[0],y:CUR0[1],on:false}});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    /* input first: taps (press), the pad cursor (arrows, A), the held seal */
    for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;s.cur.on=false;press(s,tp.x,tp.y)}
    const dx=inp.dx||0,dy=inp.dy||0;if(dx||dy){s.cur.on=true;s.cur.x=cl(s.cur.x+dx*CURV*dt,16,344);s.cur.y=cl(s.cur.y+dy*CURV*dt,56,650)}
    if(inp.aTap){s.cur.on=true;press(s,s.cur.x,s.cur.y)}
    s.hold=false;if(s.st===2&&s.ph==="seal"){const d=inp.down&&Math.hypot(inp.down.x-SEAL[0],inp.down.y-SEAL[1])<=SEAL_R,k=inp.a&&Math.hypot(s.cur.x-SEAL[0],s.cur.y-SEAL[1])<=SEAL_R+8;
      s.hold=!!(d||k);if(s.hold&&!s.held)snd("press");s.held=s.hold}
    if(s.st<2)stepDay(s,dt);else stepEve(s,dt);
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  rate(s){const g=s.goldDusk!=null?s.goldDusk:s.gold;return g>=70&&s.shooed===0&&s.regrets===0?3:g>=55&&s.shooed<=1?2:1},
  /* auto: shoos thieves and flatterers in the middle of their walk, keeps each gold moment, holds the seal. Hooks: s.autoIdle (no shooing), s.autoGreys (taps grey moments too) */
  auto(s,inp){
    if(s.st<2){if(s.autoIdle)return;for(const a of s.act){if(a.st!=="walk"||(a.k!=="t"&&a.k!=="f"))continue;const k=a.t/a.dur;if(k>.2&&k<.85){P.autoTap(inp,a.x,a.y-26);return}}}
    else if(s.ph==="review"){for(const m of s.mom)if(m.st==="rise"&&m.t>.7&&(m.g||s.autoGreys)){P.autoTap(inp,m.x,m.y);return}}
    else if(s.ph==="seal")inp.down={x:SEAL[0],y:SEAL[1]}},
  /* test hooks (the kit): add an actor of kind k with fields o; place it */
  T:{geo:{SEN,SEAL,SEAL_R,cell:[SEN_CELL[0]*SEN_SC,SEN_CELL[1]*SEN_SC]},add(s,k,o){const a=mkAct(s,k);Object.assign(a,o||{});place(a);s.act.push(a);return a},setStage,press},

  /* ---------- view ---------- */
  build(s){const V={T:{},pool:[],mp:[],hv:-1,mv:-1,cr:-1};s.V=V;
    V.scene=P.scene({land:"l2",layers:[{key:"back",depth:1}]});V.L=V.scene.layers[0];
    if(!P.tex("back")){V.scene.setLayer("back",backTex())}
    fit(V);
    V.grade=P.grade&&P.grade("l2");P.vignette&&P.vignette({strength:.36});V.bloomF=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:215,y:150,r:300,color:0xFFD9A0,intensity:.3});
    V.lamp=P.light({x:LAMP[0],y:LAMP[1]-6,r:130,color:0xFFC070,intensity:0,flicker:.5});
    V.dust=P.particles&&P.particles("dust",{x:0,y:60,w:W,h:560,parent:P.over,rate:5});
    V.mid=new PIXI.Container();V.mid.zIndex=50;V.mid.sortableChildren=true;P.world.addChild(V.mid);
    const soft=P.radial("th-soft",64,[[0,"rgba(255,255,255,1)"],[.5,"rgba(255,255,255,.4)"],[1,"rgba(255,255,255,0)"]]);V.soft=soft;
    V.hg=spr(V,"hg",{x:HG[0],y:HG[1],ay:HG_AY,parent:V.mid,z:10,w:HG[2],h:HG[3]});V.hgc=spr(V,"hgc",{x:HG[0],y:HG[1],ay:HG_AY,parent:V.mid,z:11,w:HG[2],h:HG[3],alpha:0});
    V.hgG=new PIXI.Graphics();V.hgG.zIndex=12;V.mid.addChild(V.hgG);V.hgL=P.light({x:HG[0],y:HG[1]-72,r:110,color:GOLD,intensity:0});
    V.heap=new PIXI.Graphics();V.heap.position.set(HEAP[0],HEAP[1]);V.heap.zIndex=20;V.mid.addChild(V.heap);V.heapL=P.light({x:HEAP[0],y:HEAP[1]-18,r:80,color:GOLD,intensity:0});
    V.gp=[];{let q=1234;const r=()=>{q=(q*16807)%2147483647;return q/2147483647};for(let i=0;i<100;i++){const hh=Math.pow(i/100,.75),hw=56*(1-hh*.85);V.gp.push([(r()*2-1)*hw,-hh*42+r()*4,r()])}}
    V.dsh=[0,1,2].map(i=>P.sprite(soft,{x:EN[i][0],y:EN[i][1]-12,w:i===1?90:80,h:i===1?70:60,parent:V.mid,z:2,alpha:0,tint:0x1A1228}));
    V.dgl=[0,1,2].map(i=>P.sprite(soft,{x:EN[i][0],y:EN[i][1]-24,w:90,h:90,parent:V.mid,z:2,alpha:0,tint:GOLD,blend:"add"}));V.dp=[0,0,0];V.dk=[0,0,0];
    for(let i=0;i<10;i++){const c=new PIXI.Container(),sh=P.sprite(soft,{x:0,y:2,w:50,h:14,parent:c,tint:0x120C1C,alpha:.5}),b=P.sprite(null,{ax:.5,ay:.95,parent:c}),mk=P.sprite(tex(V,"mask"),{ax:.5,ay:.5,parent:c,w:R.mask[2]/2,h:R.mask[3]/2});
      c.visible=false;mk.visible=false;V.mid.addChild(c);V.pool.push({c,sh,b,mk,vi:-1})}
    for(let i=0;i<3;i++){const c=new PIXI.Container(),orb=P.sprite(soft,{parent:c,w:92,h:92,alpha:.9}),ic=P.sprite(null,{ax:.5,ay:.9,parent:c,y:26}),
        lab=new PIXI.Text({text:"",style:{fontFamily:"Georgia, 'Times New Roman', serif",fontSize:16,fill:0xFFF2CC,stroke:{color:LEAD,width:4,join:"round"}}});
      lab.anchor.set(.5,0);lab.y=36;lab.resolution=2;c.addChild(lab);c.zIndex=900;c.visible=false;V.mid.addChild(c);V.mp.push({c,orb,ic,lab,vi:-1,tx:""})}
    const art=!!P.tex("sen");V.sen=P.frames({tex:"sen",cols:2,rows:2,count:4,fps:1,anchor:[.5,.99],clips:{idle:[0,0],write:[1,1],seal:[2,2],nod:[3,3]},style:{kind:"thinker",height:100,palette:{cloak:"#EDE6DA",skin:"#E3CDB4",trim:"#A8743A"}}},
      {x:art?SEN[0]:SEN[0]-50,y:SEN[1],scale:art?SEN_SC:1,parent:V.mid});V.sen.c.zIndex=110;V.senArt=art;
    if(!art){const d=new PIXI.Graphics();d.rect(SEN[0]-14,SEAL[1]+6,76,6).fill({color:0x8A5A38});d.rect(SEN[0]-8,SEAL[1]+12,5,SEN[1]-SEAL[1]-12).fill({color:0x5A3A24});d.rect(SEN[0]+48,SEAL[1]+12,5,SEN[1]-SEAL[1]-12).fill({color:0x5A3A24});d.zIndex=109;V.mid.addChild(d)}
    V.shadow=P.shadow&&P.shadow(V.sen.c,{w:46,h:11,alpha:.4});
    V.wax=spr(V,"wax",{x:SEAL[0],y:SEAL[1]+2,ay:.5,parent:V.mid,z:112,alpha:0,w:WAXS[0],h:WAXS[1]});V.sealG=new PIXI.Graphics();V.sealG.zIndex=113;V.mid.addChild(V.sealG);V.sealL=P.light({x:SEAL[0],y:SEAL[1],r:70,color:0xFF9A60,intensity:0});
    V.art1=spr(V,"ring",{x:SEAL[0],y:SEAL[1],ay:.5,parent:V.mid,z:960,alpha:0});V.art2=spr(V,"bundle",{x:SEAL[0],y:SEAL[1],ay:.5,parent:V.mid,z:960,alpha:0});
    V.cur=new PIXI.Graphics();V.cur.zIndex=950;V.mid.addChild(V.cur);
    V.hint=P.glass&&P.glass({x:50,y:62,w:260,h:44,parent:P.ui,seed:51});if(V.hint){V.hint.c.alpha=0;V.hint.tx=""}
    V.plate=P.sprite(P.tex("plate")||P.make("th-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:CAM[0],tx:CAM[0],y:CAM[1],ty:CAM[1],k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,T=s.t,st=s.st;
    P.camTo(CAM[0],CAM[1]);
    /* the painting is neutral daylight: tint it for the hour, crossfading over the first seconds of a stage */
    const k=eio(cl(s.stT/2.5,0,1)),c0=TINT[Math.max(0,st-1)],c1=TINT[st];if(V.L&&V.L.node)V.L.node.tint=mixC(c0,c1,k);
    const ev=st===2?1:st===1?.15:0;
    V.key.set({intensity:(.22+.26*cl(s.gold/86,0,1))*(1-.55*ev),r:300});V.lamp.set({intensity:(st===2?.78:st===1?.12:0)*k+(st===1?0:0),r:130});
    if(V.heap&&V.hv!==s.hv){V.hv=s.hv;drawHeap(V,s)}
    const gl=cl(s.gold/86,0,1);V.heapL.set({intensity:.06+.5*gl*(s.st===2?1:.8)+(V.gildK>0?.25*V.gildK:0)});V.gildK=Math.max(0,(V.gildK||0)-.03);
    /* the hourglass: whole until noon, then cracked; in the evening a gold seam grows along the crack */
    const crack=st===0?(s.out&&s.out.k==="noon"?eo(cl((s.out.t-.3)/.6,0,1)):0):1;V.hgc.alpha=crack;V.hg.alpha=1;
    const mv=s.mendV;if(V.mv!==mv||V.cr!==crack){V.mv=mv;V.cr=crack;drawSeam(V,mv,crack)}
    V.hgL.set({intensity:(st===2?.15+.55*mv:0)+(s.out&&s.out.k==="noon"?.5*Math.sin(Math.PI*cl(s.out.t/2,0,1)):0)});
    for(let i=0;i<3;i++){V.dk[i]=Math.max(0,V.dk[i]-.025);const a=V.dk[i];V.dsh[i].alpha=V.dp[i]===0?.55*a:0;V.dgl[i].alpha=V.dp[i]===1?.7*a:0}
    /* thieves, visitors, flatterers, busy people */
    for(let i=0;i<V.pool.length;i++){const v=V.pool[i],a=s.act&&s.act[i];if(!a||st>1){v.c.visible=false;continue}viewAct(V,v,a,T,rm)}
    /* the evening's moments */
    for(let i=0;i<V.mp.length;i++){const v=V.mp[i],m=st===2&&s.mom[i];if(!m){v.c.visible=false;continue}viewMom(V,v,m,T,rm)}
    /* Seneca: idle, writes in the evening, presses the seal, nods when a stage ends */
    const o=s.out,pose=st===2&&s.ph==="seal"&&s.hold||(o&&o.k==="ring"&&o.t<1.8)?"seal":o&&o.t>.2&&o.t<2.2&&o.k!=="ring"||o&&o.k==="ring"&&o.t>=1.8?"nod":st===2&&s.ph!=="day"&&s.ph!=="seal"?"write":"idle";
    if(V.pose!==pose){V.pose=pose;V.sen.play(pose)}
    /* the letter, its wax and the seal */
    V.wax.alpha=st===2?1:0;const sg=V.sealG;sg.clear();
    if(st===2&&s.ph==="seal"){const pr=cl(s.sealT/SEALT,0,1),pul=rm?.6:.55+.3*Math.sin(T*4);
      sg.circle(SEAL[0],SEAL[1],SEAL_R-18).stroke({width:3,color:GOLD,alpha:pul});if(pr>0){sg.moveTo(SEAL[0],SEAL[1]-(SEAL_R-12));sg.arc(SEAL[0],SEAL[1],SEAL_R-12,-Math.PI/2,-Math.PI/2+pr*Math.PI*2).stroke({width:6,color:0xFFE9A8,alpha:.95,cap:"round"})}}
    V.sealL.set({intensity:s.ph==="sealed"?.5+.3*Math.sin(cl((o?o.t:0)/1.5,0,1)*Math.PI):(s.hold?.18+.25*cl(s.sealT/SEALT,0,1):0)});
    /* artifacts: the outros show them */
    V.art1.alpha=0;V.art2.alpha=0;
    if(o&&o.k==="dusk"){const f=eio(cl(o.t/1.4,0,1));V.art2.alpha=o.t>2?1-(o.t-2)/.4:cl(o.t/.4,0,1);V.art2.position.set(lerp(SEAL[0],180,f),lerp(SEAL[1],440,f)-(rm?0:30*Math.sin(Math.PI*f)))}
    if(o&&o.k==="ring"){const f=eio(cl((o.t-1.2)/1.2,0,1));V.art1.alpha=cl((o.t-.4)/.4,0,1);V.art1.position.set(lerp(SEAL[0],180,f),lerp(SEAL[1]-6,430,f)-(rm?0:30*Math.sin(Math.PI*f)))}
    /* pad cursor */
    const g=V.cur;g.clear();if(s.cur.on&&!s.out){g.circle(s.cur.x,s.cur.y,17).stroke({width:5,color:LEAD,alpha:.8});g.circle(s.cur.x,s.cur.y,17).stroke({width:3,color:GOLD,alpha:.95});g.circle(s.cur.x,s.cur.y,3).fill({color:GOLD})}
    /* the hint pill */
    const hx=hintOf(s);if(V.hint){if(hx&&V.hint.tx!==hx){V.hint.tx=hx;V.hint.setText(hx,undefined,18)}V.hint.c.alpha+=((hx?1:0)-V.hint.c.alpha)*.15}
    for(const e of s.fx)fxEvent(V,e,rm);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function mixC(a,b,k){const r=lerp(a>>16&255,b>>16&255,k),g=lerp(a>>8&255,b>>8&255,k),bl=lerp(a&255,b&255,k);return(r<<16)|(g<<8)|(bl|0)}
function fit(V){for(const L of V.scene.layers){const n=L.node;if(!n)continue;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3]}}
function hintOf(s){if(s.out)return null;if(s.st===0&&s.stT<9)return"Shoo the thieves. Let guests in.";if(s.st===1&&s.stT<9)return"Look for the gold mask.";
  if(s.st===2){if(s.ph==="seal")return"Hold the seal.";if(s.ph==="review"&&s.stT<10)return"Keep the gold moments."}return null}
/* atlas sprite (game size = rect / 2) or a code-painted stand-in */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex("atl",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const r=R[n]||[0,0,80,80];return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:o.w||r[2]/2,h:o.h||r[3]/2,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint})}
function setBody(V,sp,vi){const n=SP[vi],r=R[n];sp.texture=tex(V,n);sp.width=r[2]/2;sp.height=r[3]/2}
const BOB=[4.5,7,3.5,2.5]; /* hover or hop height by thief kind */
function viewAct(V,v,a,T,rm){const c=v.c;c.visible=true;if(v.vi!==a.vi){v.vi=a.vi;setBody(V,v.b,a.vi)}
  const walk=a.st==="walk",k=walk?cl(a.t/a.dur,0,1):1,sway=rm?.5:1,thief=a.k==="t"||a.k==="f";
  const dxm=a.x-a.px;if(dxm>.02)a.face=1;else if(dxm<-.02)a.face=-1;if(!walk)a.face=a.x>=a.fx0?1:-1;
  let by=0,rot=0;
  if(a.k==="t"){const w=T*(a.vi===1?3:a.vi===3?2.4:6)+a.id;by=a.vi===1?-10-6*Math.sin(w)*sway:-Math.abs(Math.sin(w))*BOB[a.vi]*sway;rot=.12*a.face}
  else if(a.k==="f"){by=-Math.abs(Math.sin(T*6+a.id))*2.5*sway;rot=.1*a.face}
  else if(a.k==="b"){by=-Math.abs(Math.sin(T*9+a.id))*4*sway;rot=.08*a.face}
  else{by=-Math.abs(Math.sin(T*4.5+a.id))*2.5*sway;rot=.035*Math.sin(T*2.2+a.id)*sway}
  const al=walk?cl((1-k)/.1,0,1)*cl(a.t/.35,0,1):1-eo(cl(a.ft/FLEE,0,1)),sc=walk&&k>.9?1-.5*(k-.9)/.1:1;
  c.position.set(a.x,a.y);c.zIndex=100+a.y;c.alpha=al;c.scale.set(sc);v.b.y=by;v.b.rotation=rot;v.b.scale.x=Math.abs(v.b.scale.x)*(a.face<0?-1:1);
  v.sh.scale.set(1);v.sh.alpha=.45*(1+by/30);
  v.mk.visible=a.k==="f";if(a.k==="f"){v.mk.position.set(a.face*15,-40+by);v.mk.rotation=.28*a.face}
  /* a thief or flatterer that is shooed hops back; a shooed guest turns away */
  if(!walk){v.b.rotation=-.18*a.face;v.b.y=by-Math.sin(Math.PI*cl(a.ft/FLEE,0,1))*8}}
function viewMom(V,v,m,T,rm){const c=v.c;c.visible=true;const life=m.g?MLIFE[0]:MLIFE[1],pu=m.g&&!rm?1+.08*Math.sin(T*5+m.side):1;
  const vi=m.g?4+m.sub:m.sub;if(v.vi!==vi){v.vi=vi;setBody(V,v.ic,vi)}
  let al=1,sc=1;
  if(m.st==="rise")al=cl(m.t/.35,0,1)*cl((life-m.t)/.5,0,1);else if(m.st==="kept"){al=1;sc=1-.45*cl(m.ft/.7,0,1)}else if(m.st==="back")al=1-cl(m.ft/.6,0,1);else al=1-cl(m.ft/.5,0,1);
  c.position.set(m.x,m.y);c.alpha=al;c.scale.set(sc*pu);
  v.orb.tint=m.g?GOLD:0x6C6880;v.orb.alpha=m.g?.95:.7;v.ic.tint=m.g?0xFFFFFF:0x2A2438;v.ic.alpha=m.g?1:.75;v.ic.scale.set(m.g?.7:.7);
  const tx=m.g?(m.lab||LABS[m.sub]):"A stolen hour";if(v.tx!==tx){v.tx=tx;v.lab.text=tx}v.lab.tint=m.g?0xFFFFFF:0xB8B4C8;
  v.ic.scale.x=Math.abs(v.ic.scale.x);v.ic.width=R[SP[vi]][2]/2*.7;v.ic.height=R[SP[vi]][3]/2*.7}
function drawHeap(V,s){const g=V.heap;g.clear();const n=s.plain+s.gold;if(n<=0)return;const f=n/100,bw=56*(.35+.65*Math.sqrt(f)),th=42*Math.pow(f,.75)+3;
  g.moveTo(-bw-4,2).bezierCurveTo(-bw*.6,-th*1.35,bw*.6,-th*1.35,bw+4,2).closePath().fill({color:0xC9A46A});
  g.moveTo(-bw*.7,0).bezierCurveTo(-bw*.4,-th*1.1,bw*.4,-th*1.1,bw*.7,0).closePath().fill({color:0xDDBF86,alpha:.7});
  const gf=s.gold/n,sx=bw/56,sy=th/42;
  for(let i=0;i<n&&i<100;i++){const p=V.gp[i],gold=p[2]<gf,x=p[0]*sx,y=p[1]*sy-1;
    if(gold){g.circle(x,y,3.3).fill({color:0xE0A834});g.circle(x-.7,y-.8,1.6).fill({color:0xFFE9A8})}else{g.circle(x,y,2.8).fill({color:i%3?0xB8935A:0xE4C998,alpha:.9})}}}
function drawSeam(V,mv,crack){const g=V.hgG;g.clear();if(crack<=0||mv<=0)return;const x0=HG[0]-HG[2]/2,y0=HG[1]-HG[3]*HG_AY,P2=CRACK_F.map(p=>[x0+p[0]*HG[2],y0+p[1]*HG[3]]);
  let tot=0;const L=[];for(let i=1;i<P2.length;i++){const l=Math.hypot(P2[i][0]-P2[i-1][0],P2[i][1]-P2[i-1][1]);L.push(l);tot+=l}
  let rem=cl(mv,0,1)*tot;g.moveTo(P2[0][0],P2[0][1]);const pts=[P2[0]];
  for(let i=1;i<P2.length&&rem>0;i++){const f=Math.min(1,rem/L[i-1]);pts.push([lerp(P2[i-1][0],P2[i][0],f),lerp(P2[i-1][1],P2[i][1],f)]);rem-=L[i-1]}
  for(const w of [[9,.22],[3.6,.95]]){g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.stroke({width:w[0],color:w[0]>5?0xFFD98A:0xFFF0C0,alpha:w[1],cap:"round",join:"round"})}}
function fxEvent(V,e,rm){if(!P.burst)return;const k=e[0],x=e[1],y=e[2];
  if(k==="enter"){V.dp[x]=y===0?0:1;V.dk[x]=1}
  else if(k==="shoo"){P.burst(x,y,{preset:"dust",n:12,color:0xD8CBB0});P.pulse(x,y,{color:0xFFF0C0,r:38,dur:.35})}
  else if(k==="oops"){P.burst(x,y,{preset:"dust",n:8,color:0x9A96A8});P.pulse(x,y,{color:GREY,r:34,dur:.45})}
  else if(k==="steal"){P.burst(x,y-20,{preset:"dust",n:14,color:0x8A7A66});P.pulse(x,y-14,{color:0x6A5A4A,r:50,dur:.5})}
  else if(k==="gild"){P.burst(x,y-14,{preset:"sparks",n:20,color:GOLD});P.pulse(x,y-14,{color:GOLD,r:60,dur:.6});V.gildK=1}
  else if(k==="empty"||k==="busy"){P.pulse(x,y,{color:0xFFF0C0,r:22,dur:.3})}
  else if(k==="pick"){P.burst(x,y,{preset:"sparks",n:10,color:GOLD});P.pulse(x,y,{color:GOLD,r:40,dur:.4})}
  else if(k==="floatback"){P.pulse(x,y,{color:GREY,r:30,dur:.4})}
  else if(k==="mend"){P.burst(x,y,{preset:"sparks",n:16,color:GOLD});P.pulse(x,y,{color:GOLD,r:60,dur:.6})}
  else if(k==="whole"){P.pulse(x,y,{color:0xFFE9A8,r:90,dur:1})}
  else if(k==="seal"){P.burst(x,y,{preset:"sparks",n:22,color:0xFFB070});P.pulse(x,y,{color:0xFF9A60,r:70,dur:.8})}}
/* bloom 3.8 s: the mended hourglass glows, gold sand rises through the window into stars over the sea. 2 lanterns add shafts, 3 add motes. The plate fades in over the last second. */
function bloomView(s,V,k){const fl=s._fl||1,rm=P.rm||!!s.rm;if(s.st!==2)return;
  if(!V.bl){V.bl={g:new PIXI.Graphics(),win:P.light({x:180,y:170,r:150,color:0xFFE0A0,intensity:0})};V.bl.g.zIndex=960;V.mid.addChild(V.bl.g);
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:200,y:60,angle:12,count:4,length:700,width:70,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:90,y:100,w:180,h:480,parent:P.fx,rate:8});
    V.sen.play("nod")}
  const B=V.bl,g=B.g;g.clear();
  for(let j=0;j<36;j++){const ph=j/36,kk=rm?.85:cl(k*1.5-ph*.6,0,1),y=lerp(HEAP[1]-30,150,eo(kk)),x=180+Math.sin(j*2.1+kk*6)*(26*(1-kk)+8),al=rm?.5:Math.sin(Math.PI*kk);
    if(al>.02){g.circle(x,y,3.2).fill({color:0xFFE9A8,alpha:al});g.circle(x,y,7).fill({color:GOLD,alpha:al*.25})}}
  for(let j=0;j<18;j++){const sx=WIN[0]+14+((j*47)%(WIN[2]-WIN[0]-28)),sy=WIN[1]+30+((j*31)%(HORIZON-WIN[1]-40)),a=rm?.9:cl(k*2.2-j*.05,0,1)*(.7+.3*Math.sin(s.t*3+j));
    g.circle(sx,sy,1.8).fill({color:0xFFF4D6,alpha:a});g.moveTo(sx-5,sy).lineTo(sx+5,sy).stroke({width:1,color:0xFFF4D6,alpha:a*.7});g.moveTo(sx,sy-5).lineTo(sx,sy+5).stroke({width:1,color:0xFFF4D6,alpha:a*.7})}
  B.win.set({intensity:.5*Math.min(1,k*2)});V.hgL.set({intensity:.7});if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  V.plate.alpha=rm?1:cl((k-(BT-1)/BT)*BT,0,1)}

/* ---------- code-painted stand-ins (used only when the art is missing) ---------- */
function backTex(){return P.make("th-back",234,416,(c,w,h)=>{
  const WIN=[118,96,242,300],DOORS=[[22,262,92,440],[268,262,338,440]],DAIS=[180,602,70,22],LAMP=[34,490]; /* the stand-in keeps the order's layout, shifted to the painting's floor */
  c.fillStyle="#efe3cb";c.fillRect(0,0,w,h);c.fillStyle="#986a48";c.fillRect(0,h*.6,w,h);c.translate(0,(FLOOR_Y-440+26)/2);
  const X=x=>(x+54)/2,Y=y=>(y+26)/2,S=v=>v/2,lg=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,Y(y0),0,Y(y1));g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const arch=(x0,x1,yt,yb)=>{const r=(x1-x0)/2,cx=(x0+x1)/2;c.beginPath();c.moveTo(X(x0),Y(yb));c.lineTo(X(x0),Y(yt+r));c.arc(X(cx),Y(yt+r),S(r),Math.PI,0);c.lineTo(X(x1),Y(yb));c.closePath()};
  c.fillStyle=lg(-26,440,"#f0e4cb","#d2bd97");c.fillRect(0,0,w,Y(440));
  c.fillStyle="rgba(120,90,60,.12)";c.fillRect(0,Y(396),w,S(44));c.fillStyle="rgba(47,116,112,.4)";c.fillRect(0,Y(392),w,S(6));
  for(let i=0;i<5;i++){c.fillStyle="rgba(255,255,255,.07)";c.fillRect(X(-40+i*100),Y(40),S(30),S(340))}
  c.fillStyle=lg(440,806,"#dbb68e","#986a48");c.fillRect(0,Y(440),w,h-Y(440));
  c.strokeStyle="rgba(90,60,40,.22)";c.lineWidth=1;for(let i=-8;i<=8;i++){c.beginPath();c.moveTo(X(180+i*18),Y(440));c.lineTo(X(180+i*70),Y(806));c.stroke()}
  for(let j=0;j<9;j++){const y=440+Math.pow(j/8,1.6)*366;c.beginPath();c.moveTo(0,Y(y));c.lineTo(w,Y(y));c.stroke()}
  c.fillStyle="rgba(60,40,30,.35)";c.fillRect(0,Y(438),w,S(4));
  /* window onto the sea */
  c.save();arch(WIN[0],WIN[2],WIN[1],WIN[3]);c.clip();c.fillStyle=lg(WIN[1],HORIZON,"#bfe2ea","#f1f4ea");c.fillRect(X(WIN[0]),Y(WIN[1]),S(124),S(HORIZON-WIN[1]));
  c.fillStyle=lg(HORIZON,WIN[3],"#4f9a96","#2F7470");c.fillRect(X(WIN[0]),Y(HORIZON),S(124),S(WIN[3]-HORIZON));
  c.fillStyle="#b9663e";for(const q of [[124,238,22,10],[150,242,26,12],[134,252,30,12]]){c.fillRect(X(q[0]),Y(q[1]),S(q[2]),S(q[3]))}c.fillStyle="#3d5a3a";c.beginPath();c.ellipse(X(214),Y(228),S(5),S(20),0,0,7);c.fill();
  const sg=c.createRadialGradient(X(225),Y(135),0,X(225),Y(135),S(60));sg.addColorStop(0,"rgba(255,235,190,.8)");sg.addColorStop(1,"rgba(255,235,190,0)");c.fillStyle=sg;c.fillRect(X(WIN[0]),Y(WIN[1]),S(124),S(210));c.restore();
  arch(WIN[0]-6,WIN[2]+6,WIN[1]-6,WIN[3]+6);arch(WIN[0],WIN[2],WIN[1],WIN[3]);c.fillStyle="#EDE6DA";c.fill("evenodd");c.fillStyle="#d8cfbf";c.fillRect(X(WIN[0]-12),Y(WIN[3]),S(148),S(10));
  /* the two doors */
  for(const d of DOORS){c.save();arch(d[0],d[2],d[1],d[3]);c.clip();c.fillStyle=lg(d[1],d[3],"#2c4a52","#5d7e80");c.fillRect(X(d[0]),Y(d[1]),S(d[2]-d[0]),S(d[3]-d[1]));c.restore();
    arch(d[0]-5,d[2]+5,d[1]-5,d[3]);arch(d[0],d[2],d[1],d[3]);c.fillStyle="#EDE6DA";c.fill("evenodd")}
  /* window light on the floor */
  c.fillStyle="rgba(255,244,215,.2)";c.beginPath();c.moveTo(X(130),Y(440));c.lineTo(X(230),Y(440));c.lineTo(X(300),Y(700));c.lineTo(X(90),Y(700));c.closePath();c.fill();
  /* the dais */
  c.fillStyle="#b9ad98";c.beginPath();c.ellipse(X(DAIS[0]),Y(DAIS[1]+9),S(DAIS[2]),S(DAIS[3]),0,0,7);c.fill();c.fillStyle="#EDE6DA";c.beginPath();c.ellipse(X(DAIS[0]),Y(DAIS[1]),S(DAIS[2]),S(DAIS[3]),0,0,7);c.fill();
  c.fillStyle="rgba(180,165,140,.35)";c.beginPath();c.ellipse(X(DAIS[0]),Y(DAIS[1]),S(DAIS[2]-12),S(DAIS[3]-6),0,0,7);c.fill();
  /* the lamp stand and a basket of scrolls */
  c.fillStyle="#7a5530";c.fillRect(X(LAMP[0]-3),Y(LAMP[1]+14),S(6),S(150));c.beginPath();c.ellipse(X(LAMP[0]),Y(640),S(18),S(6),0,0,7);c.fill();
  c.fillStyle="#a8743a";c.beginPath();c.moveTo(X(LAMP[0]-14),Y(LAMP[1]));c.quadraticCurveTo(X(LAMP[0]),Y(LAMP[1]+22),X(LAMP[0]+14),Y(LAMP[1]));c.closePath();c.fill();
  c.fillStyle="#9a7a4a";c.fillRect(X(55),Y(626),S(30),S(24));c.fillStyle="#efe3c3";for(let i=0;i<3;i++)c.fillRect(X(58+i*8),Y(616),S(6),S(14));
  const vg=c.createRadialGradient(w/2,h/2,h*.25,w/2,h/2,h*.75);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(40,25,20,.28)");c.fillStyle=vg;c.fillRect(0,0,w,h)})}
function fbTex(n){const r=R[n]||[0,0,80,80],w=r[2],h=r[3];return P.make("th-fb-"+n,w,h,(c)=>{
  const lg=(a,b,y0,y1)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g},
    fig=(o)=>{const cx=w/2,fy=h*.94,fh=h*o.fh,bw=w*o.bw,hr=fh*o.hr,hx=cx+o.lean*w,hy=fy-fh+hr;
      c.fillStyle="rgba(0,0,0,.18)";c.beginPath();c.ellipse(cx,fy,bw*.55,h*.03,0,0,7);c.fill();
      c.fillStyle=lg(o.c0,o.c1,hy,fy);c.beginPath();c.moveTo(cx-bw*.5,fy);c.quadraticCurveTo(cx-bw*.62,fy-fh*.5,hx-hr*.7,hy+hr*.6);c.lineTo(hx+hr*.7,hy+hr*.6);c.quadraticCurveTo(cx+bw*.62,fy-fh*.5,cx+bw*.5,fy);c.closePath();c.fill();
      c.fillStyle="rgba(255,255,255,.2)";c.beginPath();c.ellipse(cx-bw*.18,fy-fh*.42,bw*.12,fh*.2,0,0,7);c.fill();
      c.fillStyle=o.skin;c.beginPath();c.arc(hx,hy,hr,0,7);c.fill();if(o.hair){c.fillStyle=o.hair;c.beginPath();c.arc(hx-hr*.1,hy-hr*.25,hr*.95,Math.PI,0);c.fill()}
      c.fillStyle="#2a1c18";c.beginPath();c.arc(hx+hr*.38,hy-hr*.05,hr*.1,0,7);c.fill();c.strokeStyle="#6a3a30";c.lineWidth=Math.max(1.5,hr*.1);c.beginPath();c.arc(hx+hr*.3,hy+hr*.3,hr*(o.mouth||.28),.1,Math.PI-.5);c.stroke();return{cx,fy,fh,hx,hy,hr,bw}},
    P_={fh:.5,bw:.34,hr:.2,lean:0,skin:"#EBD3B8",hair:"#7a6a58",c0:"#cfc3a8",c1:"#8f8268"};
  if(n==="imp"){const f=fig({...P_,fh:.46,bw:.36,hr:.24,lean:.07,skin:"#c8b4cf",hair:null,c0:"#7e6a96",c1:"#3e3250",mouth:.6});c.fillStyle="#c8b4cf";c.beginPath();c.moveTo(f.hx-f.hr*.6,f.hy-f.hr*.7);c.lineTo(f.hx-f.hr*1.1,f.hy-f.hr*1.7);c.lineTo(f.hx-f.hr*.1,f.hy-f.hr*.95);c.fill();c.beginPath();c.moveTo(f.hx+f.hr*.5,f.hy-f.hr*.9);c.lineTo(f.hx+f.hr*1.2,f.hy-f.hr*1.6);c.lineTo(f.hx+f.hr*.9,f.hy-f.hr*.5);c.fill();c.fillStyle="#c8b4cf";c.fillRect(f.cx+f.bw*.35,f.fy-f.fh*.7,w*.05,f.fh*.22)}
  else if(n==="glutton"){fig({...P_,fh:.46,bw:.5,hr:.2,lean:.03,skin:"#E8C9A8",hair:"#5a3a24",c0:"#d8b890",c1:"#8a6a48"});c.fillStyle="#caa064";c.beginPath();c.ellipse(w*.7,h*.52,w*.07,h*.05,0,0,7);c.fill();c.fillStyle="#9a9aa4";c.fillRect(w*.3,h*.48,w*.03,h*.18)}
  else if(n==="sloth"){fig({...P_,fh:.44,bw:.42,hr:.22,lean:.1,skin:"#b9a58c",hair:"#8a7860",c0:"#a8987c",c1:"#5e5442",mouth:.22});c.strokeStyle="#6a5a46";c.lineWidth=w*.03;c.beginPath();c.moveTo(w*.62,h*.55);c.quadraticCurveTo(w*.78,h*.6,w*.72,h*.82);c.stroke()}
  else if(n==="moth"){const cx=w/2,cy=h*.5;for(const sd of [-1,1]){c.fillStyle=lg("#cfcad8","#8d879f",cy-h*.3,cy+h*.3);c.beginPath();c.ellipse(cx+sd*w*.2,cy-h*.06,w*.22,h*.28,sd*.5,0,7);c.fill();c.fillStyle="rgba(60,50,80,.55)";c.beginPath();c.arc(cx+sd*w*.25,cy-h*.08,w*.06,0,7);c.fill();c.fillStyle="#f0e8c8";c.beginPath();c.arc(cx+sd*w*.25,cy-h*.08,w*.025,0,7);c.fill()}
    c.fillStyle="#5a5068";c.beginPath();c.ellipse(cx,cy+h*.04,w*.05,h*.2,0,0,7);c.fill();c.beginPath();c.arc(cx+w*.03,cy-h*.16,w*.045,0,7);c.fill()}
  else if(n==="book"||n==="letter"||n==="friend"||n==="lyre"||n==="carrier"){const col={book:["#f1e6cf","#b8a888"],letter:["#d58f6a","#8a4c36"],friend:["#c89a5c","#7a5530"],lyre:["#4f9a96","#2f5a58"],carrier:["#c8c0a8","#7a705a"]}[n];
    const f=fig({...P_,fh:.78,bw:.42,hr:.13,c0:col[0],c1:col[1],hair:n==="friend"?"#cfcfd4":"#5a4430"});c.fillStyle="#EDE6DA";c.strokeStyle="#6a5a3a";c.lineWidth=2;
    if(n==="book"){c.fillStyle="#7a3a2a";c.fillRect(f.cx+w*.1,f.fy-f.fh*.5,w*.3,h*.13);c.fillStyle="#f1e6cf";c.fillRect(f.cx+w*.12,f.fy-f.fh*.48,w*.26,h*.09)}
    else if(n==="letter"||n==="carrier"){c.fillStyle="#f6efdc";c.fillRect(f.cx+w*.14,f.fy-f.fh*.5,w*.22,h*.12);c.fillStyle="#a83a2a";c.beginPath();c.arc(f.cx+w*.25,f.fy-f.fh*.44,w*.03,0,7);c.fill();if(n==="carrier"){c.fillStyle="#8a6a44";c.fillRect(f.cx-w*.3,f.fy-f.fh*.55,w*.16,h*.14)}}
    else if(n==="friend"){c.strokeStyle="#6a4a28";c.lineWidth=w*.04;c.beginPath();c.moveTo(f.cx+w*.3,f.fy);c.lineTo(f.cx+w*.3,f.fy-f.fh*.95);c.stroke()}
    else{c.strokeStyle="#c89a3a";c.lineWidth=w*.03;c.beginPath();c.moveTo(f.cx+w*.12,f.fy-f.fh*.34);c.quadraticCurveTo(f.cx+w*.3,f.fy-f.fh*.7,f.cx+w*.34,f.fy-f.fh*.38);c.stroke();for(let i=0;i<3;i++){c.beginPath();c.moveTo(f.cx+w*(.17+i*.05),f.fy-f.fh*.4);c.lineTo(f.cx+w*(.2+i*.045),f.fy-f.fh*.6);c.stroke()}}}
  else if(n==="busy0"||n==="busy1"){fig({...P_,fh:.76,bw:.4,hr:.13,lean:.06,c0:n==="busy0"?"#9a98a4":"#b89aa0",c1:n==="busy0"?"#5c5a68":"#745a64",hair:"#4a3a30"});c.fillStyle="#efe3c3";c.fillRect(w*.58,h*.5,w*.2,h*.05)}
  else if(n==="mask"){c.fillStyle=lg("#FFE9A8","#C9902C",0,h);c.beginPath();c.ellipse(w/2,h/2,w*.4,h*.46,0,0,7);c.fill();c.fillStyle="#3a2a18";for(const sd of [-1,1]){c.beginPath();c.ellipse(w/2+sd*w*.16,h*.42,w*.08,h*.06,0,0,7);c.fill()}c.strokeStyle="#7a5418";c.lineWidth=2;c.beginPath();c.arc(w/2,h*.58,w*.17,.2,Math.PI-.2);c.stroke()}
  else if(n==="ring"){c.strokeStyle=lg("#FFE9A8","#C9902C",0,h);c.lineWidth=w*.12;c.beginPath();c.arc(w/2,h*.56,w*.28,0,7);c.stroke();c.fillStyle="#FFE9A8";c.beginPath();c.ellipse(w/2,h*.2,w*.16,h*.12,0,0,7);c.fill()}
  else if(n==="bundle"){for(let i=0;i<3;i++){c.fillStyle=["#f1e6cf","#e8dcc0","#f6efdc"][i];c.save();c.translate(w/2,h/2);c.rotate((i-1)*.18);c.fillRect(-w*.34,-h*.22,w*.68,h*.34);c.restore()}c.strokeStyle="#8a4a2a";c.lineWidth=3;c.beginPath();c.moveTo(w*.5,h*.1);c.lineTo(w*.5,h*.86);c.stroke()}
  else if(n==="wax"){c.fillStyle="#f3ead2";c.fillRect(w*.08,h*.2,w*.84,h*.6);c.strokeStyle="rgba(120,90,60,.3)";c.strokeRect(w*.08,h*.2,w*.84,h*.6);const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w*.2);g.addColorStop(0,"#c44a30");g.addColorStop(1,"#7a2418");c.fillStyle=g;c.beginPath();c.arc(w/2,h/2,w*.17,0,7);c.fill()}
  else if(n==="hg"||n==="hgc"){const cx=w/2;c.fillStyle=lg("#7a5a38","#3e2a18",0,h);c.fillRect(cx-w*.46,h*.03,w*.92,h*.05);c.fillRect(cx-w*.46,h*.9,w*.92,h*.06);for(const sd of [-1,1])c.fillRect(cx+sd*w*.4-w*.025,h*.05,w*.05,h*.88);
    c.fillStyle="rgba(214,236,238,.55)";c.beginPath();c.moveTo(cx-w*.34,h*.1);c.lineTo(cx+w*.34,h*.1);c.quadraticCurveTo(cx+w*.34,h*.4,cx+w*.03,h*.5);c.quadraticCurveTo(cx+w*.34,h*.6,cx+w*.34,h*.88);c.lineTo(cx-w*.34,h*.88);c.quadraticCurveTo(cx-w*.34,h*.6,cx-w*.03,h*.5);c.quadraticCurveTo(cx-w*.34,h*.4,cx-w*.34,h*.1);c.closePath();c.fill();c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=2;c.stroke();
    c.fillStyle="#E4C27A";c.beginPath();c.moveTo(cx-w*.3,h*.86);c.quadraticCurveTo(cx,h*.62,cx+w*.3,h*.86);c.closePath();c.fill();c.fillRect(cx-1.5,h*.5,3,h*.2);c.fillStyle="rgba(228,194,122,.7)";c.beginPath();c.moveTo(cx-w*.2,h*.14);c.lineTo(cx+w*.2,h*.14);c.lineTo(cx+w*.04,h*.28);c.lineTo(cx-w*.04,h*.28);c.closePath();c.fill();
    if(n==="hgc"){c.strokeStyle="#3a3040";c.lineWidth=2.5;c.beginPath();CRACK_F.forEach((p,i)=>i?c.lineTo(cx-w*.5+p[0]*w*1.0,p[1]*h*.98):c.moveTo(cx-w*.5+p[0]*w*1.0,p[1]*h*.98));c.stroke()}}
  else{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,Math.max(w,h)/2);g.addColorStop(0,"rgba(220,216,232,.9)");g.addColorStop(1,"rgba(220,216,232,0)");c.fillStyle=g;c.fillRect(0,0,w,h)}})}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#1c1a3a");g.addColorStop(.5,"#3a2a40");g.addColorStop(1,"#1a1418");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#17264a";c.beginPath();c.moveTo(w*.34,h*.5);c.lineTo(w*.34,h*.22);c.arc(w*.5,h*.22,w*.16,Math.PI,0);c.lineTo(w*.66,h*.5);c.closePath();c.fill();
  c.fillStyle="#fff4d6";for(let i=0;i<12;i++)c.fillRect(w*(.38+((i*37)%24)/100),h*(.12+((i*17)%30)/100),1,1);
  c.fillStyle="rgba(255,214,130,.9)";c.fillRect(w*.47,h*.52,w*.06,h*.2);c.strokeStyle="rgba(255,226,150,.9)";c.lineWidth=1.5;c.beginPath();c.moveTo(w*.5,h*.54);c.lineTo(w*.53,h*.6);c.lineTo(w*.48,h*.66);c.stroke();
  c.fillStyle="#6a4a30";c.fillRect(w*.64,h*.72,w*.26,h*.03);c.fillStyle="#c44a30";c.beginPath();c.arc(w*.77,h*.71,3,0,7);c.fill()}
})();
