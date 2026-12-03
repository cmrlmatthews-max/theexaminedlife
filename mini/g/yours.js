/* Only What's Yours (yours): Epictetus, Level II. Plan 6 take-over run, brief C.12 of examined-life-build-plan-6.md.
   Fixed camera (180,390), tight cover 468 x 832 (art/FRAMES-l1.md). World units = screen units (360 x 780). Art order: tools/kits/p51/yours.art.md.
   Rules: gold things are yours, grey are not. Hands are open (everything passes through). A tap closes them for 0.6 s, then they rest 0.3 s (closeHands).
   A grey thing caught = touched++ (it slips away, energy dips, 2 s at half speed when empty). Hold on a falling thing (or hold B) = test: time slows to a third,
   true edges show (smooth gold = yours, jagged grey = not, a fake's gilt cracks); it spends a calm meter (2.5 s). Lanterns: touched 0 = 3, <= 1 = 2.
   Stage I: catch 7 gold; a chain link glows for each; the chain breaks. Stage II: fakes (grey painted gold); catch 8 gold; a thief takes the iron lamp; catch the clay lamp.
   Stage III: storm, only grey debris falls; where it lands it glows 2 s: tap it then and it becomes a step (8 steps); the Wanderer climbs to the door. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back:"238d4e2634b3dbc8f47bd86fa5d85c39.webp",atl:"0e5d61b52b4c4318d43d61e389436027.png",wan:"db2b43d37445383418e5b2fe82d037d2.png",epi:"0273c2bc204d071fd125d2368939a8d8.png",plate:"b96d9ae7c0fdea61070519d66af51395.webp",man:"87715277a01b7d4ee9bd9562ca9a933c.webp"}; /* back atl wan epi plate; man = the shared thief walk sheet; no near image (a soft code shade) */
/* ---- constants (design units 360 x 780) ---- */
const COVER=[468,832,-84,-52]; /* tight cover: node width, height, x, y */
const CAM=[180,390]; /* fixed camera */
const GY=610,FLOOR_EDGE=575,LEDGE_Y=392; /* feet line of the courtyard floor; far edge of the floor; top of the cliff ledge */
const DOOR=[313,390],NICHE=[312,548],STAPLE_L=[-14,150],STAPLE_R=[274,178],EPI=[44,610]; /* door (centre x, base y); iron lamp spot in the niche; chain staples; Epictetus feet */
const XMIN=84,XMAX=328,THUMB=660; /* Wanderer x range; presses in the lower corners below this y are ignored for taps */
const HAND_UP=38,HAND_DN=52,HV_UP=54,HV_DN=61,WAN_SC=1/2.2,EPI_SC=1/2.2; /* hand height above the feet open and closed; sheet px to units */
const CATCH_W=28,BOX_T=-34,BOX_B=30; /* closed hands catch a thing whose centre is within CATCH_W of x and BOX_T..BOX_B of the hands (y = GY - HAND_DN) */
const CLOSE=.6,REST=.3,HOLD_T=.22,MOVE_T=10,TAP_MAX=.45,SPEED=190; /* hands closed s, rest s, hold before a test s, drag units before it is a move, longest tap s, key speed u/s */
const CALM=2.5,DRAIN=1,REFILL=.35,TEST_K=1/3,EN_HIT=.34,SLOW_T=2,GLOW=2; /* calm meter s, drain per s, refill per s, time factor in a test, energy lost per grey, half-speed s, glow window s */
const NEED=[7,8,8]; /* gold to catch in Stage I and II; steps to use in Stage III */
const GAPS=[2.6,1.6,4.2],V0=[95,100,85],FIRST=[1.8,1.8,1.6],GSH=[.40,.42],FSH=[0,.28]; /* spawn gap s, fall speed u/s, first spawn s, gold share, fake share (Stages I-II) */
const STAIR=[];for(let i=0;i<8;i++)STAIR.push([140+i*96/7,590-i*180/7]); /* Stage III step centres from (140,590) up the rock foot to (236,410), the lip of the ledge */
const GOLDN=["key","hammer","scroll","bread","flame"],GREYN=["cloud","laurel","wisp","dice","purse","crown"],FAKEN=["crown-g","dice-g","purse-g"],DEBN=["tile","branch","crutch"];
/* props sheet: 6 columns x 4 rows of 144 px cells; name, game w, game h (rect = 2x, centred in its cell) */
/* props sheet (atlas 864 x 576): rect = painted bounds in px (game size = rect/2). SZ = the rule size of a thing (unchanged); AZ = the size it is drawn at */
const R={"key":[51,28,41,88],"hammer":[189,28,53,88],"scroll":[327,36,66,72],"bread":[462,40,83,64],"flame":[620,44,56,55],"lamp-clay":[748,46,88,51],"cloud":[16,183,112,66],"laurel":[173,176,86,80],"wisp":[342,168,36,96],"dice":[472,184,63,64],"purse":[612,176,72,80],"crown":[748,183,88,65],
 "crown-g":[28,327,88,65],"dice-g":[184,328,63,64],"purse-g":[324,320,72,79],"lamp-iron":[474,340,60,40],"tile":[620,338,56,44],"branch":[766,338,52,44],"crutch":[50,460,44,87],"link":[186,486,59,36],"door-open":[309,436,101,136]};
const SZ={key:[24,44],hammer:[32,44],scroll:[40,36],bread:[44,32],flame:[28,40],"lamp-clay":[44,30],cloud:[56,34],laurel:[46,40],wisp:[36,48],dice:[32,32],purse:[36,40],crown:[44,36],"crown-g":[44,36],"dice-g":[32,32],"purse-g":[36,40],"lamp-iron":[30,36],tile:[56,22],branch:[70,22],crutch:[22,68],link:[32,18],"door-open":[52,68]};
const AZ={};for(const n in R){const r=R[n],b=SZ[n],k=Math.min(b[0]/r[2],b[1]/r[3]);AZ[n]=[+(r[2]*k).toFixed(1),+(r[3]*k).toFixed(1)]}
Object.assign(AZ,{tile:[44,35],branch:[56,47],crutch:[34,68],wisp:[24,64],"door-open":[60,124],link:[46,28]});
const CH=[];for(let i=0;i<7;i++){const t=(i+.5)/7;CH.push([STAPLE_L[0]+(STAPLE_R[0]-STAPLE_L[0])*t,STAPLE_L[1]+(STAPLE_R[1]-STAPLE_L[1])*t+46*4*t*(1-t)])} /* 7 chain link centres on the swag */
const GOLD=0xF5C66A,LEAD=0x100B15,POOL=14;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const HY=GY-HAND_DN;
const snd=n=>{if(typeof sfx==="function")try{sfx("yr_"+n)}catch(e){}};
const say=t=>{if(typeof miniSay==="function")try{miniSay(t,0)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.yr_close){Object.assign(SFX,{
  yr_close:()=>{aNoise(.14,{type:"bandpass",f:900,to:400,q:.6,a:.03,v:.04});aTone(AN(-5),.1,{v:.04,type:"triangle",lp:900})},
  yr_gold:()=>{aArp([0,4,7,12],.05,{d:.5,v:.055,lp:2600});aNoise(.25,{f:600,to:2600,q:.5,a:.05,v:.04})},
  yr_link:()=>aTone(AN(19),.3,{v:.04,type:"triangle",lp:3000}),
  yr_grey:()=>{aTone(AN(-14),.16,{to:AN(-20),v:.06,type:"triangle",lp:600});aNoise(.2,{type:"lowpass",f:700,to:250,q:.4,v:.045})},
  yr_test:()=>{aNoise(.7,{type:"bandpass",f:300,to:1100,q:.8,a:.2,v:.045});aTone(AN(-9),.6,{to:AN(-14),v:.035,lp:700})},
  yr_fake:()=>{aNoise(.12,{type:"highpass",f:2400,to:4800,q:.6,a:.005,v:.05});aTone(AN(-7),.1,{v:.04,type:"square",lp:900})},
  yr_knock:()=>{aTone(AN(-17),.12,{to:AN(-24),v:.09,type:"triangle",lp:700});aNoise(.05,{f:800,q:1,v:.04})},
  yr_land:()=>aTone(AN(-12),.12,{to:AN(-17),v:.05,type:"triangle",lp:700}),
  yr_break:()=>{aNoise(.5,{type:"highpass",f:2000,to:3600,q:.5,a:.01,v:.04});aArp([12,7,3,-2],.07,{d:.5,v:.04,lp:2200})},
  yr_lamp:()=>aArp([0,7,12,16],.09,{d:.9,v:.05,lp:2800}),
  yr_door:()=>{aArp([0,4,7,12,16],.14,{d:1.8,v:.05,lp:2600});aNoise(.8,{type:"lowpass",f:500,to:1800,q:.3,a:.3,v:.03})},
  yr_pass:()=>aTone(AN(-19),.3,{v:.04,type:"triangle",lp:500})});
  if(typeof GAP!=="undefined"){GAP.yr_close=.1;GAP.yr_land=.1;GAP.yr_grey=.1}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
function mkPool(){const a=[];for(let i=0;i<POOL;i++)a.push({on:false,k:"",n:"",x:0,y:0,v:0,rot:0,sp:0,hh:10,tst:0,tk:0,st:0,t:0,vx:0,jr:new Array(10).fill(1)});return a}
function setStage(s,n){s.st=n;s.stT=0;s.out=null;s.pend=null;s.gold=0;s.stTouch=0;s.sp=FIRST[n];s.nonGold=0;s.ph=0;s.thief=null;s.steps=0;s.missed=0;s.lastX=-99;s.testing=false;s.tLock=false;s.mvAcc=0;
  for(const q of s.th)q.on=false;for(const a of s.stairs)a.on=false;
  s.w.x=cl(s.w.x,XMIN,XMAX);s.w.hc=s.w.hr=0;s.w.pose="open";s.w.y=GY;s.doorK=0;s.lampK=0;s.brk=0;s.ep="stand"}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
const handsClosed=s=>s.w.hc>0;
/* THE CONTROL THE LEVEL II BOSS COPIES: a tap closes the hands for CLOSE s, then they rest REST s; taps while closed or resting are ignored (the mash guard) */
function closeHands(s){const w=s.w;s.taps++;if(s.out||w.hc>0||w.hr>0)return false;w.hc=CLOSE;w.sq=1;snd("close");pushFx(s,["close",w.x,GY-HAND_DN]);return true}
function pushFx(s,e){if(s.fx.length<64)s.fx.push(e)}
function moveBy(s,d){if(s.out||!d)return;const w=s.w;w.x=cl(w.x+d*(s.slowT>0?.5:1),XMIN,XMAX);w.face=d>0?1:-1;s.mvAcc+=Math.abs(d);if(s.mvAcc>=46){s.mvAcc=0;pushFx(s,["dust",w.x,GY])}}
function liveAir(s){let n=0;for(const q of s.th)if(q.on&&q.st===0&&q.y>44)n++;return n}
function nearAir(s,x,y){for(const q of s.th)if(q.on&&q.st===0&&q.y>44&&Math.hypot(q.x-x,q.y-y)<=60)return true;return false}
function glowAt(s,x,y){for(const q of s.th)if(q.on&&q.st===3&&q.k==="deb"&&q.t<=GLOW){const hw=Math.max(34,SZ[q.n][0]/2+10);if(Math.abs(x-q.x)<=hw&&y>=q.y-56&&y<=q.y+34)return q}return null}
function glowNear(s,x,r){let b=null,bd=r+1;for(const q of s.th)if(q.on&&q.st===3&&q.k==="deb"&&q.t<=GLOW){const d=Math.abs(q.x-x);if(d<bd){bd=d;b=q}}return b}
function useThing(s,q){if(!q||q.st!==3||q.t>GLOW||s.steps>=8)return false;q.on=false;const i=s.steps++;const a=s.stairs[i];a.on=true;a.n=q.n;a.t=0;a.x0=q.x;a.y0=q.y;a.r0=q.rot;snd("knock");pushFx(s,["step",q.x,q.y]);
  if(s.steps>=NEED[2]&&!s.out){s.out={k:"climb",t:0};fadeAll(s)}return true}
function fadeAll(s){for(const q of s.th)if(q.on&&(q.st===0||q.st===3)){q.st=5;q.t=0}}
function input(s,dt,inp){const w=s.w;
  for(const tp of inp.taps||[]){const cor=tp.y>THUMB&&(tp.x<110||tp.x>250);
    if(s.st===2&&!s.out&&!cor){const q=glowAt(s,tp.x,tp.y);if(q){s.taps++;useThing(s,q);s.pend=null;continue}}
    s.pend={x:tp.x,y:tp.y,held:0,sx:0,mv:false,test:false,ign:cor||!!s.out}}
  const p=s.pend;
  if(p){if(inp.down){p.held+=dt;if(inp.drag){p.sx+=inp.drag.dx;if(!p.mv&&Math.abs(p.sx)>=MOVE_T){p.mv=true;moveBy(s,p.sx)}else if(p.mv)moveBy(s,inp.drag.dx)}
      if(!p.ign&&!p.mv&&!p.test&&s.st>=1&&p.held>=HOLD_T&&nearAir(s,p.x,p.y))p.test=true}
    else{if(!p.ign&&!p.mv&&!p.test&&p.held<=TAP_MAX)closeHands(s);s.pend=null}}
  else if(inp.down&&inp.drag)moveBy(s,inp.drag.dx);
  if(inp.dx)moveBy(s,inp.dx*SPEED*dt);
  if(inp.aTap){if(s.st===2&&!s.out){const q=glowNear(s,w.x,80);if(q){s.taps++;useThing(s,q)}else closeHands(s)}else closeHands(s)}
  const tt=!!(s.pend&&s.pend.test&&inp.down);
  const want=(tt||!!inp.b)&&s.st>=1&&!s.out;
  if(s.calm<=0)s.tLock=true;else if(s.calm>=.5)s.tLock=false;
  const was=s.testing;s.testing=want&&s.calm>0&&!s.tLock;
  if(s.testing&&!was){snd("test");pushFx(s,["test",w.x,HY])}}
function spawn(s,k,n,x){const q=s.th.find(a=>!a.on);if(!q)return null;q.on=true;q.k=k;q.n=n;q.x=x;q.y=56;q.v=V0[s.st]*(.92+.16*rnd(s));q.rot=(rnd(s)-.5)*.4;q.sp=(rnd(s)-.5)*.8;q.hh=SZ[n][1]/2;q.tst=0;q.tk=0;q.st=0;q.t=0;q.vx=0;
  for(let i=0;i<10;i++)q.jr[i]=.8+rnd(s)*.45;return q}
function pickX(s){let x=0;for(let i=0;i<4;i++){x=XMIN+8+rnd(s)*(XMAX-XMIN-8);if(Math.abs(x-s.lastX)>38)break}s.lastX=x;return x}
const pick=(s,a)=>a[Math.min(a.length-1,(rnd(s)*a.length)|0)];
function doSpawn(s){const st=s.st;
  if(st===2){let x=pickX(s);if(rnd(s)<.4)x=cl(s.w.x+(rnd(s)-.5)*70,XMIN+8,XMAX);s.lastX=x;spawn(s,"deb",pick(s,DEBN),x);return}
  const r=rnd(s),g=s.nonGold>=(st?5:4)||r<GSH[st],f=!g&&r<GSH[st]+FSH[st]&&st===1;
  if(g){s.nonGold=0;spawn(s,"gold",pick(s,GOLDN),pickX(s))}else{s.nonGold++;if(f)spawn(s,"fake",pick(s,FAKEN),pickX(s));else spawn(s,"grey",pick(s,GREYN),pickX(s))}}
function startLamp(s){const w=s.w;let x=w.x<180?w.x+70+rnd(s)*50:w.x-70-rnd(s)*50;x=cl(x,XMIN+8,XMAX);const q=spawn(s,"clay","lamp-clay",x);if(q){q.v=120}}
function catchIt(s,q){const w=s.w;pushFx(s,[q.k==="gold"||q.k==="clay"?"gold":"grey",q.x,q.y]);
  if(q.k==="gold"){s.gold++;s.catches++;q.st=1;q.t=0;snd("gold");if(s.st===0)snd("link");
    if(s.st===0&&s.gold>=NEED[0]&&!s.out){s.out={k:"chain",t:0};fadeAll(s)}
    else if(s.st===1&&s.gold>=NEED[1]&&s.ph===0){s.ph=1;s.thief={t:0,x:400,face:-1,pose:"idle",took:false};say("Someone’s after my iron lamp. Let him. Watch what falls next.")}}
  else if(q.k==="clay"){q.st=1;q.t=0;snd("lamp");s.out={k:"lamp",t:0};fadeAll(s)}
  else{s.touched++;s.stTouch++;q.st=2;q.t=0;q.vx=(q.x>w.x?1:-1)*55;q.tst=1;q.tk=Math.max(q.tk,.6);snd("grey");
    if(q.k==="fake"){snd("fake");pushFx(s,["crack",q.x,q.y])}
    s.en-=EN_HIT;s.enT=1.2;if(s.en<=0){s.slowT=SLOW_T;s.en=EN_HIT}
    if(s.stTouch%3===0&&typeof miniTry==="function")miniTry()}}
function stepThings(s,dt){const w=s.w,ts=s.testing?TEST_K:1,dw=dt*ts;
  for(const q of s.th){if(!q.on)continue;
    if(q.st===0){q.y+=q.v*dw;q.rot+=q.sp*dw*.5;if(s.testing&&q.y>44)q.tst=1;
      if(w.hc>0&&Math.abs(q.x-w.x)<=CATCH_W&&q.y>=HY+BOX_T&&q.y<=HY+BOX_B){catchIt(s,q);continue}
      if(q.y>=GY-q.hh){q.y=GY-q.hh;q.t=0;q.vx=0;if(q.k==="deb"){q.st=3;snd("land");pushFx(s,["land",q.x,GY])}else if(q.k==="clay")q.st=3;else q.st=5}}
    else if(q.st===1){q.t+=dt;if(q.t>=.7)q.on=false}
    else if(q.st===2){q.t+=dt;q.x+=q.vx*dt;q.y+=40*dt;if(q.t>=.8)q.on=false}
    else if(q.st===3){q.t+=dt;if(q.k==="clay"){if(q.t>=1.2){q.st=0;q.y=56;q.x=cl(w.x<180?w.x+90:w.x-90,XMIN+8,XMAX)}}
      else if(q.t>=GLOW+.4){q.on=false;if(!s.out&&++s.missed%3===0&&typeof miniTry==="function")miniTry()}}
    else if(q.st===5){q.t+=dt;if(q.t>=.5)q.on=false}
    if(q.tst&&q.tk<1)q.tk=Math.min(1,q.tk+dt*4)}
  for(const a of s.stairs)if(a.on&&a.t<.6)a.t+=dt}
function stepThief(s,dw){const f=s.thief;f.t+=dw;const t=f.t;
  if(t<2.2){f.x=400-94*t/2.2;f.face=-1;f.pose="walk"}
  else if(t<3){f.x=306;f.face=-1;f.pose="idle";if(t>=2.6&&!f.took){f.took=true;snd("pass")}}
  else if(t<3.5){f.pose="idle";f.face=1}
  else if(t<6){f.x=306+94*(t-3.5)/2.5;f.face=1;f.pose="walk"}
  else{s.thief=null;s.ph=2;startLamp(s)}}
const CP=[]; /* climb path points, filled when a climb starts: base, 8 steps, ledge lip, door */
function climbPts(s){const p=[[STAIR[0][0]-26,GY]];for(let i=0;i<8;i++)p.push([STAIR[i][0]-4,STAIR[i][1]-10]);p.push([258,LEDGE_Y]);p.push([DOOR[0]-22,LEDGE_Y]);return p}
function stepOut(s,dt){const o=s.out,w=s.w;o.t+=dt;
  if(o.k==="chain"){if(o.t>=.5&&!o.b){o.b=1;s.brk=.001;snd("break")}if(s.brk>0)s.brk+=dt;s.ep=o.t>.5&&o.t<1.8?"nod":"stand";if(o.t>=2.4)goStage(s,1)}
  else if(o.k==="lamp"){s.lampK=Math.min(1,o.t/.6);s.ep=o.t>.5&&o.t<1.8?"nod":"stand";if(o.t>=2.4)goStage(s,2)}
  else if(o.k==="climb"){if(!o.p){o.p=climbPts(s);const d=Math.abs(w.x-o.p[0][0]);o.d0=.25+d/230;o.dur=[o.d0];for(let i=1;i<=8;i++)o.dur.push(.42);o.dur.push(.45,.55);o.tot=o.dur.reduce((a,b)=>a+b,0);o.x0=w.x;o.y0=w.y}
    let t=o.t,i=0;while(i<o.dur.length-1&&t>=o.dur[i]){t-=o.dur[i];i++}
    const a=i===0?[o.x0,o.y0]:o.p[i-1],b=o.p[i],k=o.t>=o.tot?1:cl(t/o.dur[i],0,1),e=eio(k);const arc=(i>=1&&i<=9)?4*12*k*(1-k):0;
    if(o.t<o.tot){w.x=lerp(a[0],b[0],e);w.y=lerp(a[1],b[1],e)-arc;w.face=b[0]>=a[0]?1:-1;w.pose=(i>=1&&i<=9&&k<.85)?"climb":"open";if(i===0&&k<1)w.pose="open"}
    else{w.x=o.p[10][0];w.y=LEDGE_Y;w.face=1;w.pose="open";const u=o.t-o.tot;if(u>=.3&&!o.dr){o.dr=1;snd("door")}s.doorK=cl((u-.3)/1.1,0,1);s.ep=u>1.2?"nod":"stand";if(u>=2.9)return"win"}}}
function timers(s,dt){const w=s.w;
  if(w.hc>0){w.hc-=dt;if(w.hc<=0){w.hc=0;w.hr=REST}}else if(w.hr>0)w.hr=Math.max(0,w.hr-dt);
  w.sq=Math.max(0,w.sq-dt*4);
  if(s.slowT>0)s.slowT=Math.max(0,s.slowT-dt);
  if(s.enT>0)s.enT-=dt;else if(s.en<1&&s.slowT<=0)s.en=Math.min(1,s.en+.1*dt);
  if(s.testing)s.calm=Math.max(0,s.calm-DRAIN*dt);else s.calm=Math.min(CALM,s.calm+REFILL*dt);
  s.tk+=((s.testing?1:0)-s.tk)*Math.min(1,dt*6);
  const sk=s.st===2&&!(s.won)?1:0;s.storm+=(sk-s.storm)*Math.min(1,dt*(s.st===2?.8:2))}

PAINT.game({id:"yours",who:"epictetus",land:"l2",title:"Only What’s Yours",
  setup:["Some of what falls is yours. Most of it isn’t.","Only close your hands on what’s yours. Let the rest fall through you."],
  how:"Move, and tap to close your hands. Hold on something to see what it really is.",
  goal:"Catch only what is yours, test what looks gold, and use what falls.",
  ctl:"Drag to move; tap to close your hands; hold to test (arrows, Z closes, hold X tests).",
  stages:["Up to Us","Test the Impression","Use What Falls"],
  lines:[null,"Some of these are painted gold. Test them before you grab.","None of this is yours. What you do with it is."],
  win:"Rain, rumors, a broken stair. You let them fall, and climbed them anyway. That’s freedom.",
  walk:["Take the chain. I was born a slave. My mind never was.","The clay lamp is yours. It gives the same light as the iron one.","Take the crutch. I was lame. My judgment never was."],
  fl:["You let most of it fall through.","You closed your hands only on what was yours, almost every time.","Your hands closed only on what was yours."],
  flNext:["Look before you close your hands.","Let the grey things pass."],
  art:ART,
  init(s){Object.assign(s,{touched:0,catches:0,taps:0,en:1,enT:0,slowT:0,calm:CALM,tk:0,storm:0,seed:7919,fx:[],th:mkPool(),stairs:Array.from({length:8},()=>({on:false,n:"tile",t:0,x0:0,y0:0,r0:0})),w:{x:180,y:GY,face:1,pose:"open",hc:0,hr:0,sq:0}});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;const w=s.w;
    input(s,dt,inp);timers(s,dt);
    const dw=dt*(s.testing?TEST_K:1),st=s.st;
    if(!s.out&&(st===0?s.gold<NEED[0]:st===1?s.ph===0:s.steps<NEED[2])){s.sp-=dw;if(s.sp<=0){s.sp+=GAPS[st];doSpawn(s)}}
    stepThings(s,dt);if(s.thief)stepThief(s,dw);
    if(!(s.out&&s.out.k==="climb"))w.pose=w.hc>0?"closed":s.testing?"test":"open";
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;s.ep="sit";return"win"}}},
  rate(s){return s.touched===0?3:s.touched<=1?2:1},
  /* auto: slides under the next gold thing (the clay lamp in Stage II), holds B to test gold-looking things first, taps when no grey thing would be caught; Stage III taps each landed thing while it glows.
     hooks: s.autoNoTest (catch fakes too), s.autoStill, s.autoNoUse */
  auto(s,inp){if(s.out)return;const w=s.w;
    if(s.st===2){if(s.autoNoUse)return;for(const q of s.th)if(q.on&&q.st===3&&q.k==="deb"&&q.t>.3&&q.t<1.6){P.autoTap(inp,q.x,q.y-6);return}return}
    const noT=!!s.autoNoTest,looks=q=>q.k==="gold"||q.k==="clay"||(noT&&q.k==="fake");
    if(s.st===1&&!noT)for(const q of s.th)if(q.on&&q.st===0&&q.y>60&&(q.k==="gold"||q.k==="fake")&&!q.tst){inp.b=true;break}
    let tg=null;for(const q of s.th)if(q.on&&q.st===0&&looks(q)&&q.y<HY+BOX_B-6&&(!tg||q.y>tg.y))tg=q;
    if(!tg)return;if(s.autoStill)return;
    inp.dx=cl((tg.x-w.x)/(SPEED*.05),-1,1);
    if(Math.abs(tg.x-w.x)<=10&&tg.y>=HY-60&&!w.hc&&!w.hr){
      for(const q of s.th)if(q.on&&q.st===0&&q!==tg&&!looks(q)&&Math.abs(q.x-w.x)<=CATCH_W+2&&q.y<=HY+BOX_B+4&&q.y+q.v*CLOSE>=HY+BOX_T-4)return;
      inp.aTap=true}},

  /* ---------- view ---------- */
  build(s){const V={T:{},bk:0,bl:null};s.V=V;
    V.Z=P.tex("atl")?AZ:SZ;V.scene=P.scene({land:"l2",layers:[{key:"back",depth:.15},{key:"near",depth:1.35}],fallback:{sky:["#cfe3df","#f2e2c4"]}});
    if(!P.tex("back"))V.scene.setLayer("back",P.make("yr-back",468,832,paintBack));
    if(!P.tex("near"))V.scene.setLayer("near",P.make("yr-near",234,416,paintNear));
    for(const L of V.scene.layers){const n=L.node;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3]}
    V.grade=P.grade&&P.grade("l2");P.vignette&&P.vignette({strength:.34});V.bloom=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:300,y:120,r:240,color:0xFFD9A0,intensity:.3,flicker:.15});
    V.rain=P.particles&&P.particles(Object.assign({},P.PRESETS.rain,{colors:[0x3E5072,0x52668A,0x32436A],scale:[.42,.75],alpha:[0,.8,.8,.25],angle:[99,105]}),{x:-20,y:0,w:W+40,h:H,parent:P.over,rate:0});
    V.haze=P.particles&&P.particles("dust",{x:0,y:100,w:W,h:520,parent:P.over,rate:5});
    V.bg=new PIXI.Container();V.bg.zIndex=10;V.bg.sortableChildren=true;P.world.addChild(V.bg);
    V.figs=new PIXI.Container();V.figs.zIndex=50;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    V.lk=CH.map((p,i)=>P.sprite(tex(V,"link"),{x:p[0],y:p[1],w:V.Z.link[0],h:V.Z.link[1],parent:V.bg,z:12}));
    V.bolt=new PIXI.Graphics();V.bolt.zIndex=11;V.bg.addChild(V.bolt);V.bolt.circle(STAPLE_R[0],STAPLE_R[1]-2,8).stroke({width:3.5,color:0x3A3A46});V.bolt.rect(STAPLE_R[0]-3,STAPLE_R[1]-16,6,8).fill({color:0x3A3A46});
    V.lg=new PIXI.Graphics();V.lg.blendMode="add";V.lg.zIndex=13;V.bg.addChild(V.lg);
    V.il=P.sprite(tex(V,"lamp-iron"),{x:NICHE[0],y:NICHE[1],ax:.5,ay:1,w:V.Z["lamp-iron"][0],h:V.Z["lamp-iron"][1],parent:V.bg,z:14});V.nl=P.light({x:NICHE[0],y:NICHE[1]-18,r:60,color:0xFFC870,intensity:.4,flicker:.3});
    V.dr=P.sprite(tex(V,"door-open"),{x:DOOR[0],y:DOOR[1],ax:.5,ay:1,w:V.Z["door-open"][0],h:V.Z["door-open"][1],parent:V.bg,z:13,alpha:0});V.dl=P.light({x:DOOR[0],y:DOOR[1]-34,r:150,color:0xFFD28A,intensity:0});
    V.cr=P.sprite(tex(V,"crutch"),{x:DOOR[0]-34,y:LEDGE_Y,ax:.5,ay:1,w:V.Z.crutch[0]*.9,h:V.Z.crutch[1]*.9,parent:V.bg,z:14,alpha:0});V.cr.rotation=.16;
    V.stp=STAIR.map(()=>P.sprite(tex(V,"tile"),{parent:V.figs,z:15,alpha:0}));
    V.ths=[];for(let i=0;i<POOL;i++){const sb=P.sprite(tex(V,"dice"),{parent:V.figs,z:19,alpha:0}),sp=P.sprite(tex(V,"dice"),{parent:V.figs,z:20,alpha:0});sb.visible=sp.visible=false;V.ths.push({sp,sb,n:""})}
    V.gt=new PIXI.Graphics();V.gt.zIndex=26;V.figs.addChild(V.gt);
    const ea=!!P.tex("epi");V.ea=ea;V.epi=P.frames({tex:"epi",cols:4,rows:1,count:4,fps:1,anchor:[.5,.99],clips:{idle:[0,0],nod:[1,1],gest:[2,2],sit:[3,3]},style:{kind:"thinker",height:100,palette:{cloak:"#7A6A58",skin:"#E3CDB4",trim:"#4A3A2A"}}},{x:EPI[0],y:EPI[1],scale:ea?EPI_SC:1,parent:V.figs});V.epi.c.zIndex=27;V.epi.face(1);
    const ma=!!P.tex("man");V.thf=P.frames({tex:"man",cols:6,rows:2,count:12,fps:8.4,anchor:[.5,.99],clips:{idle:[0,0],walk:[0,11]},style:{kind:"thinker",height:85,palette:{cloak:"#3A3844",skin:"#C9B8A8",trim:"#24222C"}}},{x:420,y:GY,scale:ma?.45:1,parent:V.figs});V.thf.c.zIndex=28;V.thf.c.visible=false;if(ma)V.thf.set({tint:0x55525F});
    const wa=!!P.tex("wan");V.wa=wa;V.hero=P.frames({tex:"wan",cols:4,rows:1,count:4,fps:1,anchor:[.5,.99],clips:{idle:[0,0],closed:[1,1],test:[2,2],climb:[3,3]},style:{kind:"wanderer",height:90}},{x:s.w.x,y:s.w.y,scale:wa?WAN_SC:1,parent:V.figs});V.hero.c.zIndex=30;
    V.shadow=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.4});
    V.hd=new PIXI.Graphics();V.hd.zIndex=40;V.figs.addChild(V.hd);
    V.hud=new PIXI.Graphics();V.hud.zIndex=15;P.ui.addChild(V.hud);
    V.cool=P.sprite(PIXI.Texture.WHITE,{x:W/2,y:H/2,w:W+40,h:H+40,tint:0x2A4A78,parent:P.ui,alpha:0,z:-6});
    V.storm=P.sprite(P.make("yr-storm",8,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(22,32,58,.6)");g.addColorStop(.37,"rgba(22,32,58,.35)");g.addColorStop(.55,"rgba(22,32,58,.2)");g.addColorStop(1,"rgba(22,32,58,.2)");c.fillStyle=g;c.fillRect(0,0,w,h)}),{x:W/2,y:H/2,w:W+40,h:H+40,parent:P.ui,alpha:0,z:-7});
    V.sc=[[40,92,1.5,9],[200,150,1.2,6],[330,70,1.7,12]].map(a=>({a,sp:P.sprite(P.make("yr-scloud",256,96,(c,w,h)=>{for(const p of [[.3,.55,.26],[.5,.45,.32],[.72,.55,.26],[.5,.62,.3]]){const r=h*p[2]*1.9,gr=c.createRadialGradient(w*p[0],h*p[1],0,w*p[0],h*p[1],r);gr.addColorStop(0,"rgba(30,40,66,.55)");gr.addColorStop(1,"rgba(30,40,66,0)");c.fillStyle=gr;c.fillRect(0,0,w,h)}}),{x:a[0],y:a[1],w:230*a[2],h:86*a[2],parent:P.ui,alpha:0,z:-6})}));
    V.plate=P.sprite(P.tex("plate")||P.make("yr-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:CAM[0],tx:CAM[0],y:CAM[1],ty:CAM[1],zoom:1,tz:1,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,w=s.w,bk=V.bk||0,st=s.st;
    V.storm.alpha=s.storm*(1-bk);V.sc.forEach(o=>{o.sp.alpha=.8*s.storm*(1-bk);o.sp.x=rm?o.a[0]:((o.a[0]+60+(t/1000)*o.a[3])%(W+300))-150});V.cool.alpha=.26*s.tk*(rm?.6:1);if(V.rain)V.rain.set({rate:130*s.storm*(1-bk)});
    P.camTo&&P.camTo(CAM[0],CAM[1]);if(P.cam){P.cam.rot=0}
    /* the Wanderer */
    const pz=w.pose;V.hero.c.position.set(w.x,w.y);V.hero.face(w.face);if(V.wa)V.hero.play(pz==="open"?"idle":pz);
    if(V.shadow)V.shadow.set({alpha:w.y<GY-4?.12:.4});
    /* Epictetus */
    const th=s.thief,gest=th&&th.t>2.2&&th.t<3.4,ep=s.won?"sit":gest?"gest":s.ep==="nod"?"nod":"idle";
    if(V.ea)V.epi.play(ep);if(s.won)V.epi.c.position.set(STAIR[0][0]-14,STAIR[0][1]-10);else V.epi.c.position.set(EPI[0],EPI[1]);
    /* thief and lamps */
    V.thf.c.visible=!!th;if(th){V.thf.c.position.set(th.x,GY);V.thf.face(th.face);V.thf.play(th.pose==="walk"?"walk":"idle")}
    const lampIn=st===0||(st===1&&s.ph===0)||(st===1&&th&&!th.took);
    V.il.visible=lampIn||!!(th&&th.took);
    if(th&&th.took)V.il.position.set(th.x+th.face*10,GY-50);else V.il.position.set(NICHE[0],NICHE[1]);
    V.nl.set({intensity:lampIn?.45:.1});
    V.dr.alpha=s.doorK;V.dl.set({intensity:.85*s.doorK});V.cr.alpha=s.doorK;
    /* chain links */
    const g2=V.lg;g2.clear();const chain=st===0,brk=s.brk;V.bolt.visible=chain&&!(brk>1.3);
    V.lk.forEach((q,i)=>{q.visible=chain&&!(brk>1.3);if(!q.visible)return;const lit=i<s.gold||!!s.out;let x=CH[i][0],y=CH[i][1];
      if(brk>0){x+=(i-3)*14*brk;y+=70*brk*brk*(1+i*.08);q.alpha=Math.max(0,1-brk/1.3)}else q.alpha=1;
      q.position.set(x,y);q.rotation=(i%2?1.57:0)+(i-3)*.05;q.tint=lit?0xFFE2A0:0x8A8896;
      if(lit&&q.alpha>0)g2.circle(x,y,15+(rm?0:2*Math.sin(t/260+i))).fill({color:0xFFD27A,alpha:.35*q.alpha})});
    /* things */
    const gt=V.gt;gt.clear();
    for(let i=0;i<POOL;i++){const q=s.th[i],T=V.ths[i];if(!q.on){T.sp.visible=T.sb.visible=false;continue}
      if(T.n!==q.n){T.n=q.n;T.sp.texture=tex(V,q.n);T.sp.width=V.Z[q.n][0];T.sp.height=V.Z[q.n][1];const bn=q.n.endsWith("-g")?q.n.slice(0,-2):q.n;T.sb.texture=tex(V,bn);T.sb.width=V.Z[bn][0];T.sb.height=V.Z[bn][1]}
      let a=1,x=q.x,y=q.y,sc=1,z=20;
      if(q.st===0)a=cl((q.y-44)/30,0,1);
      else if(q.st===1){const k=cl(q.t/.7,0,1);x=lerp(q.x,w.x,eo(k));y=lerp(q.y,HY,eo(k));sc=1-.4*k;a=1-k*k;z=45}
      else if(q.st===2){a=1-q.t/.8}
      else if(q.st===3&&q.k==="deb"){a=q.t>GLOW?1-(q.t-GLOW)/.4:1}
      else if(q.st===5)a=1-q.t/.5;
      const fk=q.k==="fake"?q.tk:0;
      T.sp.visible=true;T.sp.position.set(x,y);T.sp.rotation=rm?0:q.rot;T.sp.scale.set(sc*V.Z[q.n][0]/(T.sp.texture.width||1),sc*V.Z[q.n][1]/(T.sp.texture.height||1));T.sp.alpha=a*(1-.8*fk);T.sp.zIndex=z;
      T.sb.visible=q.k==="fake";if(q.k==="fake"){T.sb.position.set(x,y);T.sb.rotation=rm?0:q.rot;T.sb.scale.set(sc*V.Z[q.n.slice(0,-2)][0]/(T.sb.texture.width||1),sc*V.Z[q.n.slice(0,-2)][1]/(T.sb.texture.height||1));T.sb.alpha=a*fk;T.sb.zIndex=z-1}
      const hw=V.Z[q.n][0]/2+4,hh=V.Z[q.n][1]/2+4;
      if(q.tk>0&&q.st<3){const e=q.tk;
        if(q.k==="gold"||q.k==="clay"){gt.circle(x,y,Math.max(hw,hh)+2).stroke({width:2,color:0xFFE08A,alpha:.85*e})}
        else{gt.moveTo(x+Math.cos(0)*hw*q.jr[0],y+Math.sin(0)*hh*q.jr[0]);for(let j=1;j<=10;j++){const an=j*Math.PI/5,r=q.jr[j%10];gt.lineTo(x+Math.cos(an)*hw*r*1.05,y+Math.sin(an)*hh*r*1.05)}gt.stroke({width:2,color:0xE4E9F4,alpha:.85*e});
          if(q.k==="fake"){for(let c2=-1;c2<=1;c2++){gt.moveTo(x+c2*hw*.5,y-hh).lineTo(x+c2*hw*.5+4,y-hh*.3).lineTo(x+c2*hw*.5-3,y+hh*.2).lineTo(x+c2*hw*.5+2,y+hh).stroke({width:1.5,color:0x3C3F4C,alpha:.9*e})}}}}
      if(q.st===3&&q.k==="deb"&&q.t<=GLOW){const pul=.55+(rm?0:.25*Math.sin(t/160));gt.ellipse(q.x,q.y,hw+10,hh+10).fill({color:0xFFE29A,alpha:.28*pul*a});gt.ellipse(q.x,q.y,hw+4,hh+4).stroke({width:2.5,color:0xFFE29A,alpha:.9*pul*a})}}
    /* stair steps */
    V.stp.forEach((sp,i)=>{const a=s.stairs[i];if(!a.on){sp.alpha=0;return}const k=cl(a.t/.5,0,1),e=eo(k),n=a.n,wd=V.Z[n][0],ht=V.Z[n][1],long=Math.max(wd,ht),f=54/long,flat=n==="crutch";
      if(sp.tn!==n){sp.tn=n;sp.texture=tex(V,n)}
      sp.position.set(lerp(a.x0,STAIR[i][0],e),lerp(a.y0,STAIR[i][1],e)-(rm?0:30*Math.sin(Math.PI*k)));sp.rotation=flat?lerp(a.r0,1.5708,e):lerp(a.r0,0,e);sp.width=wd*f;sp.height=ht*f;sp.alpha=1;
      if(k>=1&&a.t<1.1)g2.ellipse(STAIR[i][0],STAIR[i][1],34,14).fill({color:0xFFE29A,alpha:.35*(1-(a.t-.5)/.6)})});
    /* hands and catch zone */
    const hd=V.hd;hd.clear();if(!s.out||s.out.k!=="climb"){const cx=w.x+w.face*10,closed=w.hc>0,rest=w.hr>0,hy=w.y-(closed?HV_DN:HV_UP);
      const bx=CATCH_W,y0=HY+BOX_T,y1=HY+BOX_B,al=closed?.75:rest?.1:.28;
      for(const sd of [-1,1]){hd.moveTo(w.x+sd*bx,y0+9).lineTo(w.x+sd*bx,y0).lineTo(w.x+sd*(bx-9),y0).stroke({width:2,color:GOLD,alpha:al});hd.moveTo(w.x+sd*bx,y1-9).lineTo(w.x+sd*bx,y1).lineTo(w.x+sd*(bx-9),y1).stroke({width:2,color:GOLD,alpha:al})}
      if(closed){hd.circle(cx,hy,10).fill({color:0xFFF0C0,alpha:.9}).stroke({width:2.5,color:GOLD});hd.circle(cx,hy,16+(rm?0:4*Math.sin(w.hc*14))).stroke({width:2,color:GOLD,alpha:.5})}
      else{hd.moveTo(cx+10*Math.cos(.2),hy+10*Math.sin(.2));hd.arc(cx,hy,10,.2,Math.PI-.2).stroke({width:3,color:rest?0x8A8896:0xFFE9B0,alpha:rest?.5:.8,cap:"round"})}}
    /* meters and beads (top corners and the chain row) */
    const hu=V.hud;hu.clear();
    if(s.en<1||s.slowT>0){hu.roundRect(16,62,84,10,5).fill({color:LEAD,alpha:.6});hu.roundRect(18,64,80*cl(s.en,0,1),6,3).fill({color:s.slowT>0?0xA9A8B6:0xE9B8A0,alpha:.95})}
    if(st>=1){hu.roundRect(W-100,62,84,10,5).fill({color:LEAD,alpha:.6});hu.roundRect(W-98,64,80*s.calm/CALM,6,3).fill({color:0x9FD0E6,alpha:s.testing?1:.75})}
    if(st===1){for(let i=0;i<NEED[1];i++){const x=84+i*27.4,on=i<s.gold;hu.circle(x,124,8).fill({color:on?GOLD:LEAD,alpha:on?.95:.45}).stroke({width:2,color:LEAD,alpha:.7})}}
    for(const e of s.fx)fxEvent(V,e);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;V.bk=Math.min(1,k*3);this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function fxEvent(V,e){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="gold"){P.burst(x,y,{preset:"sparks",n:16,color:GOLD});P.pulse(x,y,{color:GOLD,r:46,dur:.45})}
  else if(e[0]==="grey"){P.burst(x,y,{preset:"dust",n:12,color:0x9A98A8});P.pulse(x,y,{color:0xA9A8B6,r:36,dur:.5})}
  else if(e[0]==="close"){P.pulse(x,y,{color:GOLD,r:30,dur:.35});if(V.hero)V.hero.squash(.25)}
  else if(e[0]==="dust"){P.burst(x,y,{preset:"dust",n:6,color:0xD8CBB0})}
  else if(e[0]==="land"){P.burst(x,y-4,{preset:"dust",n:8,color:0xD8CBB0});P.pulse(x,y-10,{color:0xFFE29A,r:36,dur:.5})}
  else if(e[0]==="crack"){P.burst(x,y,{preset:"sparks",n:12,color:0xE4C060})}
  else if(e[0]==="step"){P.burst(x,y,{preset:"dust",n:8,color:0xC8A878});P.pulse(x,y,{color:0xFFE29A,r:40,dur:.5})}
  else if(e[0]==="test"){P.pulse(x,y,{color:0x9FD0E6,r:70,dur:.6})}}
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex("atl",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
/* bloom 3.6 s: the storm passes and the grey things fall away; your gold things circle the glowing clay lamp by the door; Epictetus sits on the stair.
   2 lanterns add light shafts, 3 add motes. In the last second the plate fades in and holds. */
function bloomView(s,V,k){const fl=s._fl||1,rm=P.rm||!!s.rm;
  if(!V.bl){const cx=DOOR[0]-26,cy=LEDGE_Y-46;V.bl={cx,cy,or:GOLDN.map(n=>P.sprite(tex(V,n),{w:V.Z[n][0]*.8,h:V.Z[n][1]*.8,parent:V.figs,z:46,alpha:0})),lamp:P.sprite(tex(V,"lamp-clay"),{x:cx,y:LEDGE_Y-2,ax:.5,ay:1,w:V.Z["lamp-clay"][0],h:V.Z["lamp-clay"][1],parent:V.figs,z:44,alpha:0}),lt:P.light({x:cx,y:LEDGE_Y-18,r:90,color:0xFFD28A,intensity:0})};
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:250,y:-220,angle:16,count:5,length:900,width:80,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:40,y:80,w:280,h:520,parent:P.fx,rate:9})}
  const B=V.bl,a=cl(k*2.5,0,1);B.lamp.alpha=a;B.lt.set({intensity:.85*a});
  B.or.forEach((q,i)=>{const an=(rm?0:k*5)+i*Math.PI*2/5;q.position.set(B.cx+Math.cos(an)*38,B.cy-14+Math.sin(an)*22);q.alpha=a;q.rotation=rm?0:an*.3});
  if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  V.plate.alpha=rm?1:cl((k-(3.6-1)/3.6)/(1/3.6),0,1)}

/* ---------- code stand-ins: painted look, drawn when the art is missing ---------- */
const GG=(c,h,a,b,m)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);if(m)g.addColorStop(.55,m);g.addColorStop(1,b);return g};
const GLD=(c,h)=>GG(c,h,"#FFE9A8","#C38E2A","#F0C050"),GRY=(c,h)=>GG(c,h,"#C4CAD6","#6E768A","#9AA2B4");
const ink=(c,col,wd)=>{c.strokeStyle=col;c.lineWidth=wd||3;c.lineJoin="round";c.stroke()};
const SHP={
 crown:(c,w,h,f,o)=>{c.beginPath();c.moveTo(w*.08,h*.9);c.lineTo(w*.08,h*.35);c.lineTo(w*.3,h*.6);c.lineTo(w*.5,h*.12);c.lineTo(w*.7,h*.6);c.lineTo(w*.92,h*.35);c.lineTo(w*.92,h*.9);c.closePath();c.fillStyle=f;c.fill();ink(c,o)},
 dice:(c,w,h,f,o)=>{c.beginPath();c.roundRect?c.roundRect(w*.1,h*.1,w*.8,h*.8,w*.16):c.rect(w*.1,h*.1,w*.8,h*.8);c.fillStyle=f;c.fill();ink(c,o);c.fillStyle=o;for(const p of [[.3,.3],[.5,.5],[.7,.7]]){c.beginPath();c.arc(w*p[0],h*p[1],w*.07,0,7);c.fill()}},
 purse:(c,w,h,f,o)=>{c.beginPath();c.ellipse(w/2,h*.64,w*.4,h*.32,0,0,7);c.fillStyle=f;c.fill();ink(c,o);c.beginPath();c.moveTo(w*.36,h*.34);c.lineTo(w*.42,h*.12);c.lineTo(w*.58,h*.12);c.lineTo(w*.64,h*.34);c.fillStyle=f;c.fill();ink(c,o);c.beginPath();c.moveTo(w*.34,h*.3);c.lineTo(w*.66,h*.3);ink(c,o,4)}};
const FB={
 key:(c,w,h)=>{c.beginPath();c.arc(w/2,h*.2,w*.3,0,7);c.arc(w/2,h*.2,w*.12,0,7,true);c.fillStyle=GLD(c,h);c.fill("evenodd");ink(c,"#7a5518");c.fillRect(w*.44,h*.38,w*.12,h*.55);c.fillRect(w*.56,h*.72,w*.2,h*.08);c.fillRect(w*.56,h*.84,w*.14,h*.07)},
 hammer:(c,w,h)=>{c.fillStyle="#9A6A3A";c.fillRect(w*.42,h*.3,w*.16,h*.66);c.fillStyle=GLD(c,h);c.fillRect(w*.08,h*.06,w*.84,h*.28);ink(c,"#7a5518",3);c.strokeRect(w*.08,h*.06,w*.84,h*.28)},
 scroll:(c,w,h)=>{c.fillStyle=GLD(c,h);c.fillRect(w*.12,h*.2,w*.76,h*.6);c.fillStyle="#E6C46A";c.beginPath();c.ellipse(w*.12,h/2,w*.06,h*.3,0,0,7);c.ellipse(w*.88,h/2,w*.06,h*.3,0,0,7);c.fill();c.fillStyle="#A87A22";c.fillRect(w*.46,h*.2,w*.08,h*.6)},
 bread:(c,w,h)=>{c.beginPath();c.ellipse(w/2,h*.55,w*.44,h*.38,0,0,7);c.fillStyle=GLD(c,h);c.fill();ink(c,"#7a5518");c.strokeStyle="#A87A22";c.lineWidth=3;for(const x of [.3,.5,.7]){c.beginPath();c.moveTo(w*x-6,h*.38);c.lineTo(w*x+6,h*.7);c.stroke()}},
 flame:(c,w,h)=>{c.fillStyle="#C38E2A";c.fillRect(w*.15,h*.84,w*.7,h*.1);c.beginPath();c.moveTo(w/2,h*.04);c.quadraticCurveTo(w*.95,h*.5,w/2,h*.84);c.quadraticCurveTo(w*.05,h*.5,w/2,h*.04);c.fillStyle=GG(c,h,"#FFF3C0","#F09A30","#FFD060");c.fill();ink(c,"#B87020",2)},
 "lamp-clay":(c,w,h)=>{c.beginPath();c.ellipse(w*.56,h*.62,w*.36,h*.28,0,0,7);c.fillStyle=GG(c,h,"#D88A5A","#8A4A2A");c.fill();ink(c,"#5a2e18");c.beginPath();c.moveTo(w*.22,h*.55);c.lineTo(w*.02,h*.4);c.lineTo(w*.2,h*.7);c.fillStyle="#B8683E";c.fill();ink(c,"#5a2e18",2)},
 cloud:(c,w,h)=>{c.fillStyle=GRY(c,h);for(const p of [[.28,.6,.2],[.5,.4,.26],[.74,.58,.22],[.5,.68,.28]]){c.beginPath();c.arc(w*p[0],h*p[1],h*p[2]*1.2,0,7);c.fill()}},
 laurel:(c,w,h)=>{c.fillStyle="#7E8F86";for(let i=0;i<9;i++){const a=.7+i*.6;c.save();c.translate(w/2+Math.cos(a)*w*.34,h*.52+Math.sin(a)*h*.34);c.rotate(a+1.57);c.beginPath();c.ellipse(0,0,w*.06,h*.14,0,0,7);c.fill();c.restore()}},
 wisp:(c,w,h)=>{c.strokeStyle="#C4CAD6";c.lineWidth=6;c.lineCap="round";c.beginPath();c.moveTo(w*.5,h*.92);c.bezierCurveTo(w*.1,h*.7,w*.9,h*.5,w*.4,h*.3);c.bezierCurveTo(w*.2,h*.2,w*.5,h*.06,w*.7,h*.16);c.stroke()},
 crown:(c,w,h)=>SHP.crown(c,w,h,GRY(c,h),"#4A5060"),dice:(c,w,h)=>SHP.dice(c,w,h,GRY(c,h),"#4A5060"),purse:(c,w,h)=>SHP.purse(c,w,h,GRY(c,h),"#4A5060"),
 "crown-g":(c,w,h)=>SHP.crown(c,w,h,GLD(c,h),"#7a5518"),"dice-g":(c,w,h)=>SHP.dice(c,w,h,GLD(c,h),"#7a5518"),"purse-g":(c,w,h)=>SHP.purse(c,w,h,GLD(c,h),"#7a5518"),
 "lamp-iron":(c,w,h)=>{c.beginPath();c.ellipse(w/2,h*.66,w*.4,h*.24,0,0,7);c.fillStyle=GG(c,h,"#6A6A78","#26262E");c.fill();ink(c,"#14141a",2);c.beginPath();c.arc(w/2,h*.28,w*.2,0,7);ink(c,"#3A3A46",3)},
 tile:(c,w,h)=>{c.beginPath();c.moveTo(w*.06,h*.9);c.lineTo(w*.2,h*.1);c.lineTo(w*.94,h*.16);c.lineTo(w*.84,h*.92);c.closePath();c.fillStyle=GG(c,h,"#A88A86","#6A5A5E");c.fill();ink(c,"#3a3036",2)},
 branch:(c,w,h)=>{c.strokeStyle="#6E5A48";c.lineWidth=7;c.lineCap="round";c.beginPath();c.moveTo(w*.04,h*.7);c.lineTo(w*.96,h*.36);c.stroke();c.fillStyle="#7E8A70";for(const x of [.35,.62,.8]){c.beginPath();c.ellipse(w*x,h*.3,w*.06,h*.2,.6,0,7);c.fill()}},
 crutch:(c,w,h)=>{c.fillStyle="#B98A52";c.fillRect(w*.42,h*.1,w*.16,h*.88);c.fillRect(w*.1,h*.04,w*.8,h*.08);c.fillRect(w*.3,h*.46,w*.4,h*.06);ink(c,"#5a3a1c",1.5)},
 link:(c,w,h)=>{c.strokeStyle="#4A4A56";c.lineWidth=h*.3;c.beginPath();c.ellipse(w/2,h/2,w*.38,h*.32,0,0,7);c.stroke();c.strokeStyle="#9A9AA8";c.lineWidth=2;c.beginPath();c.ellipse(w/2,h/2-1,w*.38,h*.3,0,3.3,5.8);c.stroke()},
 "door-open":(c,w,h)=>{c.fillStyle=GG(c,h,"#FFE2A0","#E09A48");c.fillRect(0,0,w,h);c.fillStyle="#6A4020";c.beginPath();c.moveTo(0,0);c.lineTo(w*.2,h*.06);c.lineTo(w*.2,h*.94);c.lineTo(0,h);c.fill();c.fillStyle="#8A5A30";c.fillRect(w*.5,h*.66,w*.34,h*.06);c.fillRect(w*.56,h*.72,w*.04,h*.28);c.fillRect(w*.76,h*.72,w*.04,h*.28)}};
function fbTex(n){const sz=SZ[n]||[40,40],w=sz[0]*2,h=sz[1]*2;return P.make("yr-fb-"+n,w,h,c=>{(FB[n]||FB.dice)(c,w,h)})}
function paintBack(c,w,h){c.setTransform(1,0,0,1,54,26);
  const lin=(y0,y1,st)=>{const g=c.createLinearGradient(0,y0,0,y1);st.forEach(s=>g.addColorStop(s[0],s[1]));return g};
  c.fillStyle=lin(-26,380,[[0,"#b4cdd2"],[.6,"#e6e1cf"],[1,"#f4e6c8"]]);c.fillRect(-54,-26,468,420);
  c.fillStyle="rgba(255,255,255,.35)";for(const p of [[60,80,70,14],[250,40,90,16],[150,190,100,12],[300,230,60,10]]){c.beginPath();c.ellipse(p[0],p[1],p[2],p[3],0,0,7);c.fill()}
  c.fillStyle=lin(380,548,[[0,"#8cbab6"],[1,"#2f7470"]]);c.fillRect(-54,380,468,170);c.fillStyle="rgba(255,240,210,.55)";c.fillRect(-54,372,468,18);
  c.fillStyle="#e9e2d2";for(const x of [74,92,110,130,150,172,190])c.fillRect(x,358+((x*7)%9),10+x%7,22);
  c.fillStyle=lin(480,548,[[0,"#efe8da"],[1,"#c6bca8"]]);c.fillRect(54,480,190,12);c.fillRect(54,536,190,12);c.fillStyle="#e0d8c8";for(let x=60;x<240;x+=16){c.fillRect(x,492,9,44);c.fillStyle="rgba(120,110,90,.25)";c.fillRect(x+6,492,3,44);c.fillStyle="#e0d8c8"}
  c.beginPath();c.moveTo(300,-26);c.lineTo(308,104);c.lineTo(284,200);c.lineTo(262,268);c.lineTo(250,336);c.lineTo(244,548);c.lineTo(414,548);c.lineTo(414,-26);c.closePath();
  const cg=c.createLinearGradient(244,0,414,0);cg.addColorStop(0,"#b2a690");cg.addColorStop(1,"#dccfb4");c.fillStyle=cg;c.fill();
  c.strokeStyle="rgba(110,92,64,.14)";c.lineWidth=3;for(let y=20;y<548;y+=44){c.beginPath();c.moveTo(250+(y%30),y);c.quadraticCurveTo(330,y+10,414,y-6);c.stroke()}
  c.fillStyle="#cbbd9f";c.fillRect(246,336,126,14);c.fillStyle="#efe2c2";c.fillRect(246,336,126,3);c.fillStyle="rgba(60,50,40,.18)";c.fillRect(246,350,126,10);
  c.fillStyle="#d8cdb8";c.fillRect(284,262,60,74);const dg=c.createLinearGradient(288,0,340,0);dg.addColorStop(0,"#8a5a32");dg.addColorStop(1,"#5e3b20");c.fillStyle=dg;c.fillRect(288,268,52,68);
  c.strokeStyle="rgba(30,18,10,.5)";c.lineWidth=1.5;for(const x of [301,314,327]){c.beginPath();c.moveTo(x,268);c.lineTo(x,336);c.stroke()}c.fillStyle="#2c2a30";for(const p of [[294,280],[334,280],[294,324],[334,324]]){c.beginPath();c.arc(p[0],p[1],2.5,0,7);c.fill()}
  c.beginPath();c.moveTo(262,548);c.lineTo(262,500);c.arc(287,500,25,Math.PI,0);c.lineTo(312,548);c.closePath();c.fillStyle=lin(470,548,[[0,"#2a1c14"],[1,"#5a3a24"]]);c.fill();c.strokeStyle="#e4d8c0";c.lineWidth=4;c.stroke();c.fillStyle="#cfc2a6";c.fillRect(262,540,50,8);
  const cc=c.createLinearGradient(14,0,54,0);cc.addColorStop(0,"#97a3ab");cc.addColorStop(1,"#5f6c78");c.fillStyle=cc;c.fillRect(14,-26,40,586);c.fillStyle="rgba(30,40,50,.25)";for(const x of [24,34,44])c.fillRect(x,-26,2,586);c.fillStyle="#7d8a94";c.fillRect(8,548,52,14);
  c.strokeStyle="#2c2a30";c.lineWidth=4;for(const p of [STAPLE_L,STAPLE_R]){c.beginPath();c.arc(p[0],p[1],7,0,7);c.stroke();c.fillStyle="#2c2a30";c.fillRect(p[0]-3,p[1]-14,6,6)}
  c.fillStyle=lin(548,806,[[0,"#e6dcc8"],[1,"#bdb198"]]);c.fillRect(-54,548,468,260);c.fillStyle="rgba(255,246,225,.22)";c.fillRect(-54,590,468,40);
  c.strokeStyle="rgba(90,80,60,.09)";c.lineWidth=2;for(const y of [572,640,700,760]){c.beginPath();c.moveTo(-54,y);c.lineTo(414,y);c.stroke()}for(let x=-40;x<414;x+=70){c.beginPath();c.moveTo(x,548);c.lineTo(x*1.25-45,806);c.stroke()}
  c.fillStyle=lin(548,566,[[0,"rgba(47,116,112,.28)"],[1,"rgba(47,116,112,0)"]]);c.fillRect(-54,548,468,18)}
function paintNear(c,w,h){c.setTransform(.5,0,0,.5,27,13);const g=c.createLinearGradient(0,700,0,806);g.addColorStop(0,"rgba(30,40,50,0)");g.addColorStop(1,"rgba(30,40,50,.5)");c.fillStyle=g;c.fillRect(-54,700,468,110);
  c.fillStyle="rgba(40,72,52,.8)";for(const p of [[360,-6,0],[330,10,.5],[388,26,.9],[-4,-6,0],[26,12,-.5]])for(let i=0;i<4;i++){c.save();c.translate(p[0]+i*-12*Math.sign(p[0]-180),p[1]+i*10);c.rotate(p[2]+i*.3);c.beginPath();c.ellipse(0,0,10,24,0,0,7);c.fill();c.restore()}}
function paintPlate(c,w,h){c.setTransform(1,0,0,1,0,0);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#9fc0c4");g.addColorStop(.5,"#d8cfb4");g.addColorStop(1,"#4a5e60");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#b0a48e";c.fillRect(w*.3,0,w*.7,h*.8);c.fillStyle="#ffd28a";c.fillRect(w*.5,h*.2,w*.22,h*.16);c.fillStyle="#fff2c0";c.beginPath();c.arc(w*.58,h*.3,3,0,7);c.fill();
  c.strokeStyle="rgba(255,226,150,.9)";c.lineWidth=2;c.beginPath();c.moveTo(w*.12,h*.92);for(let i=1;i<8;i++)c.lineTo(w*(.12+i*.07),h*(.92-i*.07));c.stroke()}
})();
