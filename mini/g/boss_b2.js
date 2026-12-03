/* The Still Center (boss_b2): the Level II boss round against Fortune. Plan 6 take-over run (Phase 54), brief C.14 of examined-life-build-plan-6.md.
   A boss round: no thinker, no artifact, no lanterns, no plate, saves nothing, cannot be lost. Three waves = the three stages, by hub time (30 s wins, cumulative).
   The Wanderer stands on Fortune's wheel. Ground units g: x = HUB + u*K, y = HUB + v*K*KY. Hub radius 14 g. Push (outward) = .2 x (d - 14) x spin, zero in the hub; he always drifts outward a little (DRIFT).
   Controls (one touch at a time): HOLD the left or right half of the lower screen (the hold of mean.js, ramp .2 s): he walks to the left or right edge of the hub (a hold also dodges: it moves him 22 g side to side).
   TAP (a press shorter than TAP_MAX, anywhere): the hands close (closeHands of yours.js): .6 s closed, .3 s rest; the push drops to 30%, but a gift that touches him is caught and tugs 2.2 times harder.
   Pad: arrows walk freely; A (Z) braces. Wave I The Turning (hub 0-10 s): the wheel spins up. Wave II Her Gifts (10-20): Fortune throws coins, a laurel, a mask, a crown at the hub; a gift that touches tugs him outward.
   Wave III The Storm (20-30): faster spin, rain, more gifts; a golden citadel rises round the hub in 3 parts (hub time 25.5, 26.8, 28.1): inside it the push is zero and gifts bounce off its walls.
   Fixed camera, tight cover (art/FRAMES-l1.md). Art handoff: tools/kits/p54/boss_b2.art.md */
(function(){const P=window.PAINT,W=360,H=780;
const ART={wup:"1977c8c3eee30ebb3b5a0b53209c24c4.png",back:"a6a657080808fa59ed48ca992474b76b.webp",fort:"7c7d36b761461f6e74f77ccc28767ff9.webp",gifts:"3d7eb420e156fa204c8da7d11d845a67.webp",cit:"fec53303cda290cc1c2057493ef73b99.webp"}; /* back: tight-cover painting; fort, gifts, cit: atlases drawn at 0.5 px per unit (rects FP, GP, CP below); the code stand-ins stay as the fallback */
/* ---------- constants (design units 360 x 780) ---------- */
const COVER=[-54,-26,468,832]; /* tight cover: x, y, w, h of the back painting */
const HOR=338; /* sea horizon y (painted: fy .437) */
const HUB=[180,520],K=2,KY=.5; /* hub centre on screen; screen units per ground unit across (K) and down (K x KY): the wheel is a 340 x 170 ellipse */
const WR=80,HR=14,CR=26; /* wheel radius, hub radius, citadel radius (ground units) */
const WALK=34,DRIFT=3,SIDE=11,HOLDT=.2,TAP_MAX=.22,HALF=390,THUMB=660; /* walk speed g/s, outward drift g/s, hub edge a hold walks to, hold ramp s (mean.js), longest tap s (yours.js), lower-half y, corner limit */
const RUB=.35,PUSHK=.2,BRK=.3,CLOSE=.6,REST=.3; /* extra walk speed far out, factor at the rim (so no one is stuck there), push per unit of (d - 14) per unit of spin, push while braced, hands closed s, hands rest s */
const WIN=30,WH=[10,20]; /* hub seconds to win, hub seconds where Waves II and III begin */
const SPIN0=[.9,1.6],SPIN=[2,3.1],SPINR=.4; /* Wave I spin from-to over its 10 hub seconds, Waves II and III spin, spin change per second */
const TUG=60,TUGB=2.2,TUGT=.3,GUARD=1.4; /* tug distance g when unbraced (the walk takes some back), factor when braced, decay s, s after a tug when the next gift passes through (no stacking) */
const WIND=[.5,.35],GV=[0,105,140],GAPS=[[0,0],[2.4,3.2],[1.2,1.7]],AIMW=[0,56,64],FIRSTG=1.3; /* windup s per wave, gift speed u/s, gap between throws s (min, max) per wave, aim spread in screen units either side of the hub, first throw s after a wave opens */
const GH=30,GR=14,BODY=[20,40,38]; /* gift flight height above the ground, gift touch radius, body ellipse half-width and half-height and centre height above the feet (screen units) */
const CT=[25.5,26.8,28.1],CRISE=1.5,CHT=[104,40,40]; /* citadel parts: hub second each begins, rise s, wall height of each part in screen units (far, right-near, left-near) */
const FORT_X=180,HEAD=[180,128],HEADS=[64,84],ROBE=[180,176,270,250],SHO=[[112,210],[248,210]],HANDR=[[80,262],[280,262]],HANDW=[[62,214],[298,214]]; /* Fortune: centre x, head centre and size, robe (x, top y, w, h), shoulders, hands at rest and at the top of a windup */
const FPS=[5,5]; /* gift spin: coin flips per second */
const TRK=[344,150,420]; /* progress track: x, top y, bottom y (clear of the wheel and the pad) */
const GOLD=0xF5C66A,LEAD=0x100B15,TEAL=0x2F7470,PALE=0xFFE3D8,CITC=0xD9A93A,CITL=0xFFE9A8;
const GN=["coin","laurel","mask","crown"],GSZ={coin:[40,40],laurel:[46,38],mask:[38,46],crown:[46,36]}; /* the four gifts and their game sizes */
/* painted sheets (when they arrive): [x,y,w,h] in px, drawn at game size; the lead fits these */
const FP={wheel:[458,2,640,640],robe:[2,2,454,660],head:[1100,2,260,294],hand_open:[1670,2,124,78],hand_throw:[1540,2,128,90],sleeve:[1362,2,176,166]}; /* fort atlas, px */
const PF={robe:[180,176,227,330],head:[180,140,130,147],glow:[180,205,330,430],hand:[62,39],handT:[64,45],sleeve:[88,83],sleeveP:[40/516,110/488],sleeveC:[74,21],sleeveA:16*Math.PI/180,handP:[.05,.72]}; /* painted Fortune: robe (x, top y, w, h), head (centre x, y, w, h), soft glow behind the figure, hand sizes, sleeve size, its shoulder pivot and cuff vector (units at size 88), the cuff direction, hand wrist pivot */
const GP={coin:[170,2,80,80],coin_edge:[252,2,18,80],laurel:[76,2,92,84],mask:[2,2,72,92],crown:[272,2,92,58],glint:[366,2,44,48]}; /* gifts atlas, px */
const GSZP={coin:[40,40],laurel:[46,42],mask:[36,46],crown:[46,29]},EDGEP=[9,40]; /* painted gift sizes in units (own aspect) */
const CP={far:[2,2,196,290],rb:[200,2,105,95],lb:[307,2,103,95],rf:[412,2,105,43],lf:[519,2,103,43]}; /* cit atlas, px: far wall, right and left ring halves (back part behind the Wanderer, front part before him) */
const CPU={far:[98,145,0,4],rb:[52.5,47.5,2,0],lb:[51.5,47.5,-2,0],rf:[52.5,21.5,2,21.5],lf:[51.5,21.5,-2,21.5]}; /* units: w, h, x offset of the near edge from the hub, base y offset from the hub */
const WUP=[4,1,4,7]; /* Wanderer back-view sheet: cols, rows, count, fps; cell 100 x 200 px drawn at .47 (about 92 units) */
const LANT_S=[14,-44],LANT_A=[-10,-26]; /* lantern offset from the feet: stand-in figure, painted figure */
let LANT=LANT_S;
const _pl=new Array(52);
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-cl(k,0,1),3);
const snd=n=>{if(typeof sfx==="function")try{sfx("b2_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.b2_brace){Object.assign(SFX,{
  b2_wheel:()=>{aTone(AN(-31),1.3,{v:.045,type:"triangle",lp:190});aNoise(1.1,{type:"lowpass",f:220,to:330,q:.5,a:.3,v:.03})}, /* wheel rumble (Wave I) + the wheel turning */
  b2_wheelb:()=>{aTone(AN(-28),1.2,{to:AN(-26),v:.05,type:"triangle",lp:260});aNoise(1,{type:"bandpass",f:300,to:620,q:.6,a:.25,v:.04})}, /* a higher, faster rumble (Waves II, III) */
  b2_brace:()=>{aTone(AN(12),.05,{v:.04,type:"square",lp:1800});aTone(AN(19),.16,{v:.04,type:"triangle",lp:3000,at:.03})}, /* grip click + hands glow */
  b2_tug:()=>{aTone(AN(28),.1,{v:.045,type:"triangle",lp:4200});aTone(AN(33),.12,{v:.04,type:"triangle",lp:4200,at:.06});aTone(AN(36),.18,{v:.03,type:"triangle",lp:4200,at:.12});aNoise(.3,{type:"highpass",f:1800,to:4200,q:.5,a:.05,v:.025})}, /* coin jingle + pull streak */
  b2_throw:()=>aNoise(.3,{type:"bandpass",f:600,to:1500,q:.8,a:.1,v:.03}), /* Fortune's hand: a soft whoosh */
  b2_hub:()=>{aTone(AN(-17),1.6,{v:.04,type:"triangle",lp:600});aTone(AN(-10),1.4,{v:.022,lp:700,at:.1})}, /* calm hum + the hub ring pulse */
  b2_cit:()=>{aNoise(1.2,{type:"lowpass",f:240,to:120,q:.6,a:.2,v:.06});aArp([0,7,12],.2,{d:1.4,v:.04,lp:2400,at:.3})}, /* stone rising + gold walls */
  b2_bounce:()=>aTone(AN(24),.14,{to:AN(19),v:.04,type:"triangle",lp:3600}), /* a gift bounces: a ting + a spark */
  b2_tick:()=>aTone(AN(9),.05,{v:.022,type:"triangle",lp:2200})}); /* a hold begins: a small footfall */
  if(typeof GAP!=="undefined"){GAP.b2_wheel=1.2;GAP.b2_wheelb=1.2;GAP.b2_brace=.2;GAP.b2_tug=.3;GAP.b2_throw=.3;GAP.b2_hub=2;GAP.b2_cit=1;GAP.b2_bounce=.1;GAP.b2_tick=.2}}
/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const rmOn=s=>P.rm||!!s.rm;
const pushFx=(s,e)=>{if(s.fx.length<64)s.fx.push(e)};
const sx=s=>HUB[0]+s.u*K,sy=s=>HUB[1]+s.v*K*KY; /* the Wanderer's feet on screen */
const dist=s=>Math.hypot(s.u,s.v);
function mkGifts(){const a=[];for(let i=0;i<10;i++)a.push({on:false,x:0,y:0,vx:0,vy:0,n:0,t:0,b:false,ph:0,end:0});return a}
function setStage(s,n){s.st=n;s.stT=0;s.gT=FIRSTG;s.th=null}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) shows the banner and the stage line; a boss round gives no artifact */
/* THE CONTROL THE LEVEL II BOSS COPIES FROM yours.js: a tap closes the hands for CLOSE s, then they rest REST s; taps while closed or resting are ignored */
function closeHands(s){if(s.out||s.hc>0||s.hr>0)return false;s.hc=CLOSE;s.sq=1;s.braces++;snd("brace");pushFx(s,["brace",sx(s),sy(s)-30,0]);return true}
function spinOf(s){return s.st===0?lerp(SPIN0[0],SPIN0[1],cl(s.ht/WH[0],0,1)):SPIN[s.st-1]}
/* the push at distance d (ground units): zero in the hub and inside the citadel (once its first part has risen) */
function pushAt(s,d,braced){if(d<=HR||(s.cit[0]>=.5&&d<CR))return 0;return PUSHK*(d-HR)*s.spin*(braced?BRK:1)}
function partOf(u,v){const a=Math.atan2(v,u)*180/Math.PI;return a>=-150&&a<-30?0:a>=-30&&a<90?1:2} /* citadel part by ground angle: far, right-near, left-near */
function throwGift(s,hi,tx){const g=s.gifts.find(q=>!q.on);if(!g)return;const hx=HANDW[hi][0],hy=HANDW[hi][1];
  const ty=HUB[1]-BODY[2],dx=tx-hx,dy=ty-hy,dd=Math.hypot(dx,dy)||1,v=GV[s.st];
  g.on=true;g.x=hx;g.y=hy;g.vx=dx/dd*v;g.vy=dy/dd*v;g.n=Math.floor(rnd(s)*4);g.t=0;g.b=false;g.ph=rnd(s)*6;g.end=0;s.thrown++;s.hf[hi]=.25;snd("throw");pushFx(s,["throw",hx,hy,hi])}
/* a gift touches the Wanderer: it tugs him outward from the hub (along its flight at the very centre); braced, it is caught and tugs harder */
function touch(s,g){const br=s.hc>0,d=dist(s);let nx=d>1?s.u/d:0,ny=d>1?s.v/d:0;
  if(d<6){const gx=g.vx/K,gy=g.vy/(K*KY),l=Math.hypot(gx,gy)||1,w=d<=1?1:.5;nx=lerp(nx,gx/l,w);ny=lerp(ny,gy/l,w);const q=Math.hypot(nx,ny)||1;nx/=q;ny/=q}
  const v0=TUG/TUGT*(br?TUGB:1);s.tu+=nx*v0;s.tv+=ny*v0;s.guard=GUARD;s.tugs++;if(br)s.caught++;else s.passed++;g.on=false;g.end=0;snd("tug");pushFx(s,["tug",g.x,g.y,br?1:0])}
function stepGifts(s,dt){const bx=sx(s),by=sy(s)-BODY[2];
  for(const g of s.gifts){if(!g.on)continue;
    if(g.end>0){g.end-=dt;if(g.end<=0)g.on=false;g.x+=g.vx*dt;g.y+=g.vy*dt;continue}
    g.t+=dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
    if(!g.b&&g.vy>0){/* the citadel's risen walls: a gift entering the ring's silhouette (its far wall faces Fortune) bounces back up */
      const u=(g.x-HUB[0])/K;if(Math.abs(u)<CR+3){const vm=Math.sqrt((CR+3)*(CR+3)-u*u),k=partOf(u,-vm),hh=CHT[k]*eo(s.cit[k]);
        if(s.cit[k]>=.5&&g.y>HUB[1]-vm*K*KY-hh&&g.y<HUB[1]+vm*K*KY){g.vy=-g.vy*.7;g.vx=g.vx*.7+(u>0?30:-30);g.b=true;g.end=.9;s.bounced++;snd("bounce");pushFx(s,["bounce",g.x,g.y,0]);continue}}}
    const dx=(g.x-bx)/(BODY[0]+GR),dy=(g.y-by)/(BODY[1]+GR);
    if(dx*dx+dy*dy<1&&s.guard<=0){touch(s,g);continue}
    if(g.y>740||g.x<-50||g.x>410||g.y<-40||g.t>8)g.on=false}}
function step(s,dt,inp){if(s.won)return"win";inp=inp||{};s.gt+=dt;s.stT+=dt;s.guard=Math.max(0,s.guard-dt);
  /* input first: a press is a tap if it ends within TAP_MAX (the hands close, like yours.js); a hold in the lower half walks (like mean.js) */
  for(const tp of inp.taps||[]){if(!tp||!isFinite(tp.x)||!isFinite(tp.y))continue;const cor=tp.y>THUMB&&(tp.x<110||tp.x>250);s.pend={held:0,ign:cor}}
  const dn=inp.down&&isFinite(inp.down.x)&&isFinite(inp.down.y)?inp.down:null,p=s.pend;
  if(p){if(dn)p.held+=dt;else{if(!p.ign&&p.held<=TAP_MAX)closeHands(s);s.pend=null}}
  if(inp.aTap)closeHands(s);
  let mx=inp.dx||(inp.lTap?-1:inp.rTap?1:0),my=inp.dy||(inp.uTap?-1:inp.dTap?1:0);const pad=!!(mx||my);const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}
  const side=!pad&&dn&&dn.y>HALF?(dn.x<W/2?-1:1):0;
  if(side!==s.hd){s.hd=side;s.hT=0;if(side){snd("tick");pushFx(s,["tick",sx(s),sy(s),0])}}if(side)s.hT+=dt;
  s.walking=pad||!!side;
  /* the wheel: spin eases to its wave's value; the disc turns */
  const sp=spinOf(s);s.spin+=cl(sp-s.spin,-SPINR*dt,SPINR*dt);s.wa+=dt*s.spin*(rmOn(s)?.15:.42);
  s.wsT-=dt;if(s.wsT<=0){s.wsT=2.4;snd(s.st?"wheelb":"wheel")}
  /* the Wanderer on the wheel: drift outward, push, tug, walk */
  const d=dist(s),nx=d>.05?s.u/d:0,ny=d>.05?s.v/d:1;let vx=nx*DRIFT,vy=ny*DRIFT;
  const push=pushAt(s,d,s.hc>0);s.push=push;vx+=nx*push;vy+=ny*push;
  const dk=Math.exp(-dt/TUGT);vx+=s.tu;vy+=s.tv;s.tu*=dk;s.tv*=dk;
  if(pad){vx+=mx*WALK;vy+=my*WALK}
  else if(side){const tx=side*SIDE-s.u,ty=-s.v,td=Math.hypot(tx,ty),w=WALK*(1+RUB*cl((d-40)/40,0,1))*Math.min(1,td/8)*Math.min(1,s.hT/HOLDT);if(td>1e-6){vx+=tx/td*w;vy+=ty/td*w}}
  s.u+=vx*dt;s.v+=vy*dt;const d2=dist(s);if(d2>WR){s.u*=WR/d2;s.v*=WR/d2}
  /* hub time counts only inside the hub, cumulative, never reset */
  const was=s.inHub;s.inHub=dist(s)<=HR;if(s.inHub){s.ht=Math.min(WIN,s.ht+dt);s.away=0;if(!was){snd("hub");pushFx(s,["hub",sx(s),sy(s),0])}}else s.away+=dt;
  /* tries: thrown to the rim, or 20 s away from the hub, count once per episode (Walk on can come after a struggle) */
  const dd=dist(s);if(dd>=WR-.5&&!s.rimTry){s.rimTry=true;if(typeof miniTry==="function")miniTry()}if(dd<WR*.6)s.rimTry=false;
  if(s.away>=20&&!s.awayTry){s.awayTry=true;if(typeof miniTry==="function")miniTry()}if(s.away<1)s.awayTry=false;
  /* hands: closed CLOSE s, then rest REST s */
  if(s.hc>0){s.hc=Math.max(0,s.hc-dt);if(s.hc<=0)s.hr=REST}else if(s.hr>0)s.hr=Math.max(0,s.hr-dt);s.sq=Math.max(0,s.sq-dt*3);
  /* waves */
  if(s.st===0&&s.ht>=WH[0])goStage(s,1);
  if(s.st===1&&s.ht>=WH[1])goStage(s,2);
  /* the citadel rises in 3 parts */
  if(s.st===2)for(let k=0;k<3;k++){if(s.ht>=CT[k]){if(!s.citOn[k]){s.citOn[k]=true;snd("cit");pushFx(s,["cit",HUB[0],HUB[1],k])}s.cit[k]=Math.min(1,s.cit[k]+dt/CRISE)}}
  s.citUp=s.cit[0]>=1&&s.cit[1]>=1&&s.cit[2]>=1;
  /* Fortune throws (Waves II and III): a windup, then the gift; the hand flicks */
  if(s.hf[0]>0)s.hf[0]=Math.max(0,s.hf[0]-dt);if(s.hf[1]>0)s.hf[1]=Math.max(0,s.hf[1]-dt);
  if(s.st>=1){if(s.th){s.th.t+=dt;if(s.th.t>=WIND[s.st-1]){throwGift(s,s.th.i,s.th.tx);s.th=null;const g=GAPS[s.st];s.gT=g[0]+rnd(s)*(g[1]-g[0])}}
    else{s.gT-=dt;if(s.gT<=0)s.th={i:rnd(s)<.5?0:1,t:0,tx:HUB[0]+(rnd(s)*2-1)*AIMW[s.st]}}}
  stepGifts(s,dt);
  if(s.ht>=WIN){s.won=true;return"win"}}

PAINT.game({id:"boss_b2",who:"b2",land:"l2",title:"The Still Center",boss:"b2",nofl:true,
  setup:["Fortune’s wheel turns under your feet. Find the one place it can’t move you."],
  how:"Hold left or right to walk toward the center. Tap to brace, but braced hands catch what Fortune throws.",
  goal:"Stay at the still center of Fortune’s wheel.",
  ctl:"Hold left or right to walk; tap to brace (arrows, Z).",
  stages:["The Turning","Her Gifts","The Storm"],
  lines:[null,"Fortune begins to throw her gifts. Reach for them, and they pull you off your center.","The storm breaks over the wheel. A citadel rises at the hub."],
  win:"The wheel spins on without you. Fortune scowls.",
  walk:["You find your footing. Fortune looks away.","You find your footing. Fortune looks away.","You find your footing. Fortune looks away."],
  art:ART,
  init(s){Object.assign(s,{gt:0,seed:2718,fx:[],st:0,stT:0,u:0,v:62,hd:0,hT:0,walking:false,pend:null,hc:0,hr:0,sq:0,braces:0,ht:0,inHub:false,away:0,rimTry:false,awayTry:false,spin:SPIN0[0],wa:0,wsT:.6,push:0,tu:0,tv:0,
    th:null,gT:FIRSTG,hf:[0,0],gifts:mkGifts(),thrown:0,tugs:0,guard:0,al:0,as:0,caught:0,passed:0,bounced:0,cit:[0,0,0],citOn:[false,false,false],citUp:false,out:null})},
  toStage(s,n){goStage(s,n);s.ht=n===0?0:WH[n-1];s.u=0;s.v=40;s.spin=spinOf(s);s.tu=s.tv=0;s.cit=[0,0,0];s.citOn=[false,false,false];s.citUp=false;s.gifts.forEach(g=>g.on=false);s.th=null},
  step,
  rate(){return 1}, /* a boss round gives no lanterns */
  /* auto: holds the side that dodges the nearest incoming gift; braces (lift, tap, hold again) when over 40 g from the hub with nothing about to touch it */
  auto(s,inp){let sd=s.as||s.hd||(s.u<0?-1:1);const bx0=HUB[0]+sd*SIDE*K;let near=false;
    for(const g of s.gifts){if(!g.on||g.b||g.end>0||g.vy<=0)continue;const t=(HUB[1]-BODY[2]-g.y)/g.vy;if(t<-.3||t>1.8)continue;near=true;const ax=g.x+g.vx*t;
      if(Math.abs(ax-bx0)<46)sd=Math.abs(ax-(HUB[0]-SIDE*K))>Math.abs(ax-(HUB[0]+SIDE*K))?-1:1}
    /* one thumb: to brace, lift, tap in the upper half, and press the hold again .15 s later */
    s.as=sd;if(s.al>0){s.al--;return}
    inp.down={x:sd<0?90:270,y:560};
    if(dist(s)>HR+40&&!near&&s.hc<=0&&s.hr<=0){s.al=3;inp.down=null;inp.taps=[{x:180,y:300}];inp.tap=inp.taps[0]}},

  /* ---------- view ---------- */
  build(s){const V={T:{},gs:[],gg:[]};s.V=V;P.world.sortableChildren=true;const ART_ON=!!P.tex("back");V.art=ART_ON;
    V.scene=P.scene({land:"l2",layers:[{key:"back",depth:.15}],fallback:{sky:["#cfdcd8","#f3dcb4"]}});
    for(const L of V.scene.layers){const n=L.node;if(!n)continue;n.width=COVER[2];n.height=COVER[3];n.x=COVER[0];n.y=COVER[1];if(!ART_ON&&L.c)L.c.visible=false}
    V.bk=ART_ON&&V.scene.layers[0]&&V.scene.layers[0].node||null;
    V.grade=P.grade&&P.grade("l2");P.vignette&&P.vignette({strength:.3});V.bloom=P.bloom&&P.bloom({strength:.4});
    const pr=P.tex("fort");V.fort=!!pr;V.gif=!!P.tex("gifts");
    /* stand-in sea and sky (painted when the back painting arrives) */
    if(!ART_ON){V.sky=P.sprite(T(V,"sky"),{x:W/2,y:(HOR-26)/2,w:COVER[2],h:HOR+26,parent:P.world});V.sky.zIndex=-700;
      V.sea=P.sprite(T(V,"sea"),{x:W/2,y:(HOR+806)/2,w:COVER[2],h:806-HOR,parent:P.world});V.sea.zIndex=-690;
      V.sun=P.sprite(T(V,"sun"),{x:300,y:80,w:300,h:300,parent:P.world,alpha:.4});V.sun.zIndex=-695;V.sun.blendMode="add";
      const shT=T(V,"shim");shT.source&&shT.source.style&&(shT.source.style.addressMode="repeat");V.shim=new PIXI.TilingSprite({texture:shT,width:COVER[2],height:806-HOR});V.shim.x=COVER[0];V.shim.y=HOR;V.shim.alpha=.5;V.shim.zIndex=-680;P.world.addChild(V.shim)}
    V.key=P.light({x:300,y:90,r:240,color:0xFFD9A0,intensity:.18,flicker:.2});
    V.rain=P.particles&&P.particles("rain",{x:-20,y:0,w:W+40,h:H,parent:P.over,rate:0});
    /* Fortune: a puppet of rigid parts (halo, robe, head, two sleeves, two hands) standing in the sea behind the wheel */
    const fc=V.fc=new PIXI.Container();fc.zIndex=-600;P.world.addChild(fc);
    V.halo=P.sprite(T(V,"halo"),{x:PF.glow[0],y:PF.glow[1],w:PF.glow[2],h:PF.glow[3],parent:fc,alpha:.3}); /* a soft storm-sky glow behind the whole figure, no ring */V.halo.blendMode="add";
    const RB=V.fort?PF.robe:ROBE;V.robe=P.sprite(fpart(V,"robe"),{x:RB[0],y:RB[1],ay:0,w:RB[2],h:RB[3],parent:fc});
    V.arms=new PIXI.Graphics();fc.addChild(V.arms);
    if(V.fort){V.arm=[0,1].map(i=>{const c=new PIXI.Container();c.position.set(SHO[i][0],SHO[i][1]);c.scale.x=i?1:-1;fc.addChild(c);
      const sl=P.sprite(fpart(V,"sleeve"),{x:0,y:0,ax:PF.sleeveP[0],ay:PF.sleeveP[1],w:PF.sleeve[0],h:PF.sleeve[1],parent:c});
      const hd=P.sprite(fpart(V,"hand_open"),{x:0,y:0,ax:PF.handP[0],ay:PF.handP[1],w:PF.hand[0],h:PF.hand[1],parent:c});return{c,sl,hd,thr:false}});V.hands=V.arm.map(a=>a.hd)}
    else V.hands=[0,1].map(i=>{const h=P.sprite(fpart(V,"hand_open"),{x:HANDR[i][0],y:HANDR[i][1],w:46,h:56,parent:fc});if(i===1)h.scale.x*=-1;return h});
    const HD=V.fort?PF.head:[HEAD[0],HEAD[1],HEADS[0],HEADS[1]];V.head=P.sprite(fpart(V,"head"),{x:HD[0],y:HD[1],w:HD[2],h:HD[3],parent:fc});
    V.fl=P.light({x:HEAD[0],y:HEAD[1]+30,r:150,color:0xFFEBDD,intensity:.05});
    V.mist=P.sprite(T(V,"mist"),{x:W/2,y:HOR+10,w:COVER[2],h:150,parent:P.world,alpha:.6});V.mist.zIndex=-570;
    /* the wheel: one disc, squashed to an ellipse and turned in code; its edge and a soft shadow on the sea */
    const wc=V.wc=new PIXI.Container();wc.position.set(HUB[0],HUB[1]);wc.scale.set(1,KY);wc.zIndex=-400;P.world.addChild(wc);
    V.wsh=P.sprite(T(V,"wshadow"),{x:0,y:44,w:WR*K*2+40,h:WR*K*2+40,parent:wc,alpha:.3});
    V.wedge=new PIXI.Graphics();V.wedge.circle(0,20,WR*K).fill({color:0x4A3016,alpha:.95});V.wedge.circle(0,10,WR*K).fill({color:0x7A5226,alpha:1});wc.addChild(V.wedge);
    V.wheel=P.sprite(V.fort?P.frameTex("fort",FP.wheel):T(V,"wheel"),{x:0,y:0,w:WR*K*2,h:WR*K*2,parent:wc});
    V.wblur=P.sprite(T(V,"wblur"),{x:0,y:0,w:WR*K*2,h:WR*K*2,parent:wc,alpha:0});
    V.hubg=new PIXI.Graphics();V.hubg.zIndex=-390;P.world.addChild(V.hubg);
    V.push=new PIXI.Graphics();V.push.zIndex=-380;P.world.addChild(V.push);
    V.cb=new PIXI.Graphics();V.cb.zIndex=40;P.world.addChild(V.cb);V.cf=new PIXI.Graphics();V.cf.zIndex=60;P.world.addChild(V.cf);
    /* the painted citadel: the far wall and the back parts of the two ring halves stand behind the Wanderer, the low front parts before him */
    if(P.tex("cit")){V.cs={};const zs={far:40.3,rb:40.1,lb:40.1,rf:60,lf:60};for(const n of["far","rb","lb","rf","lf"]){const u=CPU[n],t=P.frameTex("cit",CP[n]);
      if(!t)continue;const sp=P.sprite(t,{x:HUB[0]+u[2],y:HUB[1]+u[3],ax:n==="lb"||n==="lf"?1:n==="far"?.5:0,ay:1,w:u[0],h:u[1],parent:P.world,alpha:0});sp.zIndex=zs[n];sp.visible=false;V.cs[n]=sp}if(!V.cs.far)V.cs=null}
    V.cl=P.light({x:HUB[0],y:HUB[1]-20,r:10,color:GOLD,intensity:0});
    /* the Wanderer: back view when the sheet loads (it does), shadow, lantern, brace shell */
    V.figs=new PIXI.Container();V.figs.zIndex=50;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    const art=!!P.tex("wup");LANT=art?LANT_A:LANT_S;
    V.hero=P.frames({tex:"wup",cols:WUP[0],rows:WUP[1],count:WUP[2],fps:WUP[3],anchor:[.5,1],clips:{idle:[0,0],walk:[0,3]},style:{kind:"wanderer",height:90}},{x:HUB[0],y:HUB[1],scale:art?.47:1,parent:V.figs});
    V.shadow=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.45});
    V.lamp=P.light({r:80,color:GOLD,intensity:.5,flicker:.25});V.lampC=P.sprite(T(V,"glint"),{w:16,h:16,parent:V.figs,z:30});V.lampC.tint=0xFFE9B0;
    V.shell=new PIXI.Graphics();V.shell.zIndex=70;P.world.addChild(V.shell);
    /* gifts (pooled, each with a soft glow) */
    for(let i=0;i<10;i++){const g=P.sprite(gtex(V,"coin"),{w:40,h:40,parent:P.world,alpha:0});g.zIndex=65;g.visible=false;V.gs.push(g);const q=P.sprite(T(V,"glint"),{w:62,h:62,parent:P.world,alpha:0});q.zIndex=64;q.blendMode="add";q.visible=false;q.tint=0xFFD98A;V.gg.push(q)}
    if(V.gif){V.spk=[0,1,2,3].map(()=>{const q=P.sprite(gtex(V,"glint"),{w:26,h:28,parent:P.world,alpha:0});q.zIndex=67;q.blendMode="add";q.visible=false;return{q,t:-9,x:0,y:0}})} /* the painted four-point sparkle: a glint where a gift tugs or bounces */
    V.aim=new PIXI.Graphics();V.aim.zIndex=63;P.world.addChild(V.aim);
    V.pg=new PIXI.Graphics();V.pg.zIndex=66;P.world.addChild(V.pg);
    V.bg=new PIXI.Graphics();V.bg.zIndex=72;V.bg.blendMode="add";P.world.addChild(V.bg);
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:180,tx:180,y:390,ty:390,k:3,zoom:1});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,tt=s.gt||0;
    P.camTo(180,390);
    if(V.shim&&!rm)V.shim.tilePosition.x=tt*3;
    const win=s.won;
    /* the wheel turns; its ring, the hub ring that fills, and the push marks */
    V.wheel.rotation=s.wa;V.wblur.rotation=-s.wa*1.7;V.wblur.alpha=cl((s.spin-1.4)/3,0,.55);
    const bx=sx(s),by=sy(s),d=dist(s);
    const hg=V.hubg;hg.clear();const hrx=HR*K,hry=HR*K*KY,pr=s.ht/WIN;
    hg.ellipse(HUB[0],HUB[1],hrx,hry).fill({color:GOLD,alpha:s.inHub?.28:.12});hg.ellipse(HUB[0],HUB[1],hrx,hry).stroke({width:2.5,color:0xFFE9A8,alpha:s.inHub?.95:.6});
    if(pr>0){hg.moveTo(HUB[0],HUB[1]-hry*1.28);for(let i=1;i<=48;i++){const a=-Math.PI/2+Math.PI*2*pr*i/48;hg.lineTo(HUB[0]+Math.cos(a)*hrx*1.28,HUB[1]+Math.sin(a)*hry*1.28)}hg.stroke({width:3.5,color:GOLD,alpha:.95})}
    const pm=V.push;pm.clear();const tl=Math.hypot(s.tu,s.tv);if(tl>25&&!win){const tx=s.tu*K,ty=s.tv*K*KY,tn=Math.hypot(tx,ty)||1,al=Math.min(.8,tl/160);for(let i=0;i<4;i++){const o=(i-1.5)*9,x0=bx-tx/tn*8+(-ty/tn)*o,y0=by-30-ty/tn*8+(tx/tn)*o*.5,len=Math.min(60,tl*.3);pm.moveTo(x0,y0).lineTo(x0-tx/tn*len,y0-ty/tn*len).stroke({width:2.5,color:0xFFE9A8,alpha:al*(1-i*.15)})}}
    if(s.push>1&&!win){const nx=d>.05?s.u/d:0,ny=d>.05?s.v/d:1,al=Math.min(.7,s.push/16)*(s.hc>0?.4:1),ph=rm?0:(tt*1.4)%1;
      for(let i=0;i<3;i++){const o=(i+ph)/3*34+8,x0=bx+nx*K*o,y0=by+ny*K*KY*o,x1=x0+nx*K*7,y1=y0+ny*K*KY*7;pm.moveTo(x0,y0).lineTo(x1,y1).stroke({width:3,color:0xFFF1C8,alpha:al*(1-i*.2)})}}
    /* Fortune: she sways a little; her hands rise to throw; the sleeves follow */
    const sway=rm?0:Math.sin(tt*.6)*1.5,fy=win?cl((s.winT||0)/2,0,1):0;V.fc.position.set(sway,0);
    V.head.rotation=win?.28*eo(fy):(rm?0:Math.sin(tt*.5)*.03);V.head.x=(V.fort?PF.head[0]:HEAD[0])+(win?12*eo(fy):0);V.halo.alpha=(.3+(rm?0:.05*Math.sin(tt*.8)))*(1-.6*eo(fy));
    const ar=V.arms;ar.clear();
    for(let i=0;i<2;i++){const w=s.th&&s.th.i===i?cl(s.th.t/WIND[Math.max(0,s.st-1)],0,1):0,fl=s.hf[i]>0?s.hf[i]/.25:0,hx=lerp(HANDR[i][0],HANDW[i][0],eo(w))+(i?-1:1)*18*fl,hy=lerp(HANDR[i][1],HANDW[i][1],eo(w))+30*fl+(rm?0:Math.sin(tt*.9+i*2)*2);
      const h=V.hands[i];
      if(V.arm){const A=V.arm[i],sg=i?1:-1,sh=SHO[i],tx=(hx-sh[0])*sg,ty=hy-sh[1],dd=Math.hypot(tx,ty),sc=cl(dd/77,.72,1.15),th=Math.atan2(ty,tx)-PF.sleeveA;
        A.sl.width=PF.sleeve[0]*sc;A.sl.height=PF.sleeve[1]*sc;A.sl.rotation=th;
        const cx=(PF.sleeveC[0]*Math.cos(th)-PF.sleeveC[1]*Math.sin(th))*sc,cy=(PF.sleeveC[0]*Math.sin(th)+PF.sleeveC[1]*Math.cos(th))*sc;
        const thr=w>.6||fl>0;if(thr!==A.thr){A.thr=thr;h.texture=fpart(V,thr?"hand_throw":"hand_open");const z=thr?PF.handT:PF.hand;h.width=z[0];h.height=z[1]}
        h.position.set(cx,cy);h.rotation=th+PF.sleeveA-.3-.3*eo(w)+.45*fl;continue}
      h.position.set(hx,hy);h.rotation=(i?-1:1)*(-.4*eo(w)+.5*fl);
      const sh=SHO[i];ar.moveTo(sh[0],sh[1]).quadraticCurveTo((sh[0]+hx)/2+(i?18:-18),(sh[1]+hy)/2+16,hx,hy-8).stroke({width:30,color:0xE8C8D0,alpha:.5,cap:"round"});
      ar.moveTo(sh[0],sh[1]).quadraticCurveTo((sh[0]+hx)/2+(i?18:-18),(sh[1]+hy)/2+16,hx,hy-8).stroke({width:25,color:0x3A1630,alpha:1,cap:"round"})}
    /* the citadel: three wall parts rise round the hub (far part behind the Wanderer, near parts in front and light) */
    const cb=V.cb,cf=V.cf;cb.clear();cf.clear();let cA=0;
    if(V.cs){const cm=[["far"],["rb","rf"],["lb","lf"]];for(let k=0;k<3;k++){const r=eo(s.cit[k]);cA=Math.max(cA,r);for(const n of cm[k]){const sp=V.cs[n];if(!sp)continue;sp.visible=r>0;if(r>0){sp.height=CPU[n][1]*r;sp.alpha=Math.min(1,r*2.5)*(n==="rf"||n==="lf"?.95:1)}}}}
    else for(let k=0;k<3;k++){const r=eo(s.cit[k]);if(r<=0)continue;cA=Math.max(cA,r);const g=k===0?cb:cf,a0=k===0?-150:k===1?-30:90,a1=a0+120,hh=CHT[k]*r;
      const n=12,rx=CR*K,ry=CR*K*KY;let q=0;for(let i=0;i<=n;i++){const a=(a0+120*i/n)*Math.PI/180;_pl[q++]=HUB[0]+Math.cos(a)*rx;_pl[q++]=HUB[1]+Math.sin(a)*ry}
      for(let i=n;i>=0;i--){const a=(a0+120*i/n)*Math.PI/180;_pl[q++]=HUB[0]+Math.cos(a)*rx;_pl[q++]=HUB[1]+Math.sin(a)*ry-hh}
      g.poly(_pl,true).fill({color:CITC,alpha:k===0?.9:.5});
      for(let i=0;i<=n;i++){const a=(a0+120*i/n)*Math.PI/180,x=HUB[0]+Math.cos(a)*rx,y=HUB[1]+Math.sin(a)*ry-hh;if(i)g.lineTo(x,y);else g.moveTo(x,y)}g.stroke({width:2.5,color:CITL,alpha:.95});
      for(let i=0;i<=n;i+=3){const a=(a0+120*i/n)*Math.PI/180,x=HUB[0]+Math.cos(a)*rx,y=HUB[1]+Math.sin(a)*ry;g.moveTo(x,y).lineTo(x,y-hh).stroke({width:1.5,color:CITL,alpha:.5})}}
    V.cl.set({x:HUB[0],y:HUB[1]-24,r:80+40*cA,intensity:(s.citUp?(V.cs?.3:.5):(V.cs?.15:.25)*cA)*(rm?1:.9+.1*Math.sin(tt*2))});
    /* the Wanderer on the wheel */
    V.hero.c.position.set(bx,by);V.hero.play(s.walking?"walk":"idle");
    if(V.hero.squash&&s.sq>.97)V.hero.squash(.35);
    const L={x:bx+LANT[0],y:by+LANT[1]};V.lamp.set({x:L.x,y:L.y,intensity:(s.hc>0?.85:.5)*(V.art?.7:1),r:s.hc>0?100:80});V.lampC.position.set(L.x,L.y);
    const sh=V.shell;sh.clear();if(s.hc>0){const k=s.hc/CLOSE,e=eo(1-k*.0);sh.ellipse(bx,by-44,27+6*(1-k),50+6*(1-k)).stroke({width:3,color:GOLD,alpha:.35+.5*k});sh.ellipse(bx,by-44,27+6*(1-k),50+6*(1-k)).fill({color:GOLD,alpha:.12*k});
      sh.circle(bx-12,by-34,6).fill({color:0xFFF1C8,alpha:.8*k});sh.circle(bx+12,by-34,6).fill({color:0xFFF1C8,alpha:.8*k})}
    else if(s.hr>0){sh.ellipse(bx,by-44,27,50).stroke({width:1.5,color:0xB8AFD0,alpha:.3*(s.hr/REST)})}
    /* gifts in flight, with a faint line ahead of each (so the throw can be read and dodged) */
    const ag=V.aim;ag.clear();if(s.th){const hi=s.th.i,w=cl(s.th.t/WIND[Math.max(0,s.st-1)],0,1);ag.moveTo(HANDW[hi][0],HANDW[hi][1]).lineTo(s.th.tx,HUB[1]-BODY[2]).stroke({width:2,color:0xFFF1C8,alpha:.1+.22*w})}
    for(let i=0;i<10;i++){const g=s.gifts[i],sp=V.gs[i],gl=V.gg[i];if(!g.on){sp.visible=false;gl.visible=false;continue}
      const a=g.end>0?Math.max(0,g.end/.9):1;sp.visible=gl.visible=a>0;if(!sp.visible)continue;const nm=GN[g.n],z=(V.gif?GSZP:GSZ)[nm];
      let ts=gtex(V,nm);if(nm==="coin"&&!rm&&Math.cos((tt+g.ph)*FPS[0]*Math.PI)<.25)ts=gtex(V,"coin_edge");if(sp.texture!==ts)sp.texture=ts;
      const sw=ts===gtex(V,"coin_edge")?(V.gif?EDGEP:[18,40]):z;sp.width=sw[0]*(1+.12*cl((g.y-250)/300,0,1));sp.height=sw[1]*(1+.12*cl((g.y-250)/300,0,1));sp.rotation=rm?0:Math.sin((tt+g.ph)*3)*.35;
      sp.position.set(g.x,g.y);sp.alpha=a;gl.position.set(g.x,g.y);gl.alpha=.55*a;
      if(!g.b&&g.end<=0){const l=Math.hypot(g.vx,g.vy)||1;ag.moveTo(g.x,g.y).lineTo(g.x+g.vx/l*70,g.y+g.vy/l*70).stroke({width:1.5,color:0xFFF1C8,alpha:.22})}}
    if(V.spk)for(const k of V.spk){const a=(tt-k.t)/.5;if(a<0||a>=1){k.q.visible=false;continue}k.q.visible=true;k.q.position.set(k.x,k.y);const z=rm?1.2:.5+a*1.5;k.q.scale.set(26/44*z,28/48*z);k.q.alpha=1-a;k.q.rotation=rm?0:a*.9}
    /* progress track: a hairline with the wave borders and a gold dot */
    const pg=V.pg;pg.clear();const ty=TRK[2]-(TRK[2]-TRK[1])*pr;pg.moveTo(TRK[0],TRK[1]).lineTo(TRK[0],TRK[2]).stroke({width:3,color:LEAD,alpha:.5});pg.moveTo(TRK[0],TRK[1]).lineTo(TRK[0],TRK[2]).stroke({width:1.2,color:0xEDE6DA,alpha:.5});
    pg.moveTo(TRK[0],TRK[2]).lineTo(TRK[0],ty).stroke({width:2.5,color:GOLD,alpha:.9});
    for(const q of [0,1/3,2/3,1]){const y=TRK[2]-(TRK[2]-TRK[1])*q;pg.circle(TRK[0],y,3).fill({color:LEAD,alpha:.6}).stroke({width:1,color:0xEDE6DA,alpha:.7})}
    pg.circle(TRK[0],ty,6).fill({color:GOLD,alpha:.95}).stroke({width:2,color:LEAD});
    V.key.set({intensity:.18+(s.st>=2?-.06:0),r:240});if(V.rain)V.rain.set({rate:s.st>=2&&!win?44:0});
    /* the storm darkens the sky a little in Wave III */
    if(V.sky)V.sky.tint=s.st>=2&&!win?0xB9C0CC:0xFFFFFF;
    if(V.bk)V.bk.tint=s.st>=2&&!win?0xB6B4B8:0xFFFFFF; /* the painted sky darkens in the storm */
    for(const e of s.fx)fxEvent(V,s,e);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;s.winT=(P.rm||s.rm)?2:k*3;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function fxEvent(V,s,e){if(V.spk&&(e[0]==="tug"||e[0]==="bounce")){const k=V.spk.find(q=>s.gt-q.t>.5)||V.spk[0];k.t=s.gt;k.x=e[1];k.y=e[2]}
  if(!P.burst)return;const rm=P.rm||!!s.rm,x=e[1],y=e[2];
  if(e[0]==="brace"){P.pulse(x,y,{color:GOLD,r:46,dur:.5});if(!rm)P.burst(x,y,{preset:"sparks",n:6,color:GOLD})}
  else if(e[0]==="tug"){P.pulse(x,y,{color:0xFFD98A,r:50,dur:.5});if(!rm){P.burst(x,y,{preset:"sparks",n:e[3]?14:8,color:GOLD});P.burst(sx(s),sy(s)-30,{preset:"dust",n:4,color:0xEDE6DA})}}
  else if(e[0]==="throw"){P.pulse(x,y,{color:PALE,r:34,dur:.4})}
  else if(e[0]==="bounce"){P.pulse(x,y,{color:CITL,r:34,dur:.35});if(!rm)P.burst(x,y,{preset:"sparks",n:7,color:CITL})}
  else if(e[0]==="hub"){P.pulse(HUB[0],HUB[1],{color:GOLD,r:60,dur:.9})}
  else if(e[0]==="cit"){P.pulse(HUB[0],HUB[1]-20,{color:CITL,r:110,dur:1});if(!rm)P.burst(HUB[0],HUB[1],{preset:"dust",n:12,color:0xEDE6DA})}
  else if(e[0]==="tick"){P.pulse(x,y,{color:0xEDE6DA,r:20,dur:.25})}}
/* a Fortune part: painted (fort sheet) or its code stand-in */
function fpart(V,n){const r=FP[n];const t=V.fort&&r&&P.frameTex("fort",r);return t||T(V,n)}
function gtex(V,n){const r=GP[n];const t=V.gif&&r&&P.frameTex("gifts",r);return V.T["g"+n]||(V.T["g"+n]=t||T(V,"g_"+n))}
/* code-painted stand-ins: soft gradients and translucent layers in the Marble Coast palette */
function T(V,n){if(V.T[n])return V.T[n];const lg=(c,h,st)=>{const g=c.createLinearGradient(0,0,0,h);st.forEach(a=>g.addColorStop(a[0],a[1]));return g};let tx;
  if(n==="sky")tx=P.make("b2-sky",4,128,(c,w,h)=>{c.fillStyle=lg(c,h,[[0,"#a9c8c6"],[.55,"#e3dcc6"],[1,"#f6dcae"]]);c.fillRect(0,0,w,h)});
  else if(n==="sea")tx=P.make("b2-sea",4,128,(c,w,h)=>{c.fillStyle=lg(c,h,[[0,"#8fbfba"],[.2,"#4f9692"],[.6,"#2f7470"],[1,"#1c5558"]]);c.fillRect(0,0,w,h)});
  else if(n==="sun")tx=P.make("b2-sun",128,128,(c,w)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,226,170,.9)");g.addColorStop(.5,"rgba(255,214,150,.3)");g.addColorStop(1,"rgba(255,214,150,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  else if(n==="shim")tx=P.make("b2-shim",256,64,(c,w,h)=>{let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const x=r()*w,y=r()*h,l=8+r()*26;c.fillStyle="rgba(240,248,240,"+(.08+r()*.14)+")";for(const dx of[-w,0,w]){c.beginPath();c.ellipse(x+dx,y,l,1.2+r()*1.4,0,0,7);c.fill()}}});
  else if(n==="mist")tx=P.make("b2-mist",4,64,(c,w,h)=>{c.fillStyle=lg(c,h,[[0,"rgba(236,240,230,0)"],[.5,"rgba(236,240,230,.8)"],[1,"rgba(236,240,230,0)"]]);c.fillRect(0,0,w,h)});
  else if(n==="halo")tx=P.make("b2-halo",128,128,(c,w)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,246,226,.7)");g.addColorStop(.45,"rgba(255,246,226,.3)");g.addColorStop(1,"rgba(255,246,226,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  else if(n==="wshadow")tx=P.make("b2-wsh",128,128,(c,w)=>{const g=c.createRadialGradient(64,64,40,64,64,64);g.addColorStop(0,"rgba(10,30,36,.7)");g.addColorStop(1,"rgba(10,30,36,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  else if(n==="wblur")tx=P.make("b2-wblur",256,256,(c,w)=>{c.translate(128,128);for(let r=30;r<126;r+=9){c.strokeStyle="rgba(255,244,214,"+(.1+.1*((r/9|0)%3))+")";c.lineWidth=3+((r/9|0)%2)*3;c.beginPath();c.arc(0,0,r,(r%5)*.4,(r%5)*.4+2.2+(r%3));c.stroke()}});
  else if(n==="glint")tx=P.make("b2-glint",32,32,(c,w)=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.35,"rgba(255,255,255,.7)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,w);c.fillStyle="#FFF";c.beginPath();c.moveTo(16,3);c.lineTo(19,16);c.lineTo(16,29);c.lineTo(13,16);c.closePath();c.fill();c.beginPath();c.moveTo(3,16);c.lineTo(16,13);c.lineTo(29,16);c.lineTo(16,19);c.closePath();c.fill()});
  else if(n==="wheel")tx=P.make("b2-wheel",512,512,(c,w)=>{c.translate(256,256);let g=c.createRadialGradient(0,0,0,0,0,252);g.addColorStop(0,"#C99A52");g.addColorStop(1,"#8A5A2A");c.fillStyle=g;c.beginPath();c.arc(0,0,252,0,7);c.fill();
    c.fillStyle="#6E4620";c.beginPath();c.arc(0,0,250,0,6.2832);c.moveTo(232,0);c.arc(0,0,232,0,6.2832,true);c.fill();c.strokeStyle="rgba(255,220,150,.6)";c.lineWidth=3;c.beginPath();c.arc(0,0,249,0,7);c.stroke();
    g=c.createRadialGradient(0,0,190,0,0,232);g.addColorStop(0,"#F4EEE2");g.addColorStop(1,"#D8CFBE");c.fillStyle=g;c.beginPath();c.arc(0,0,232,0,6.2832);c.moveTo(196,0);c.arc(0,0,196,0,6.2832,true);c.fill();
    c.strokeStyle="#2F7470";c.lineWidth=5;c.lineCap="round";for(let i=0;i<24;i++){const a=i/24*Math.PI*2;c.beginPath();c.moveTo(Math.cos(a)*204,Math.sin(a)*204);c.lineTo(Math.cos(a)*222,Math.sin(a)*222);c.stroke()}
    g=c.createRadialGradient(0,0,100,0,0,196);g.addColorStop(0,"#3C8782");g.addColorStop(1,"#276460");c.fillStyle=g;c.beginPath();c.arc(0,0,196,0,7);c.fill();
    c.strokeStyle="#D9A93A";c.lineWidth=5;c.beginPath();c.arc(0,0,165,0,7);c.stroke();c.lineWidth=2.5;c.beginPath();c.arc(0,0,130,0,7);c.stroke();
    for(let i=0;i<8;i++){c.save();c.rotate(i/8*Math.PI*2);c.fillStyle="#EDE6DA";c.fillRect(40,-9,158,18);c.fillStyle="#D9A93A";c.fillRect(40,-2,158,4);c.fillStyle="#A8743A";c.beginPath();c.arc(150,0,8,0,7);c.fill();c.restore()}
    c.fillStyle="#F5C66A";c.beginPath();c.arc(214,0,13,0,7);c.fill();c.fillStyle="#B23A48";c.beginPath();c.arc(214,0,6,0,7);c.fill();
    g=c.createRadialGradient(-8,-8,4,0,0,46);g.addColorStop(0,"#FFE9A8");g.addColorStop(1,"#D9A93A");c.fillStyle=g;c.beginPath();c.arc(0,0,44,0,7);c.fill();c.strokeStyle="#8A5A1E";c.lineWidth=3;c.stroke()});
  else if(n==="robe")tx=P.make("b2-robe",300,280,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#4A1F38");g.addColorStop(.55,"#3A1630");g.addColorStop(1,"#2A1024");c.fillStyle=g;c.beginPath();c.moveTo(150,4);c.quadraticCurveTo(116,8,92,34);c.quadraticCurveTo(60,50,54,100);c.quadraticCurveTo(46,190,10,276);c.lineTo(290,276);c.quadraticCurveTo(254,190,246,100);c.quadraticCurveTo(240,50,208,34);c.quadraticCurveTo(184,8,150,4);c.fill();
    c.strokeStyle="rgba(255,214,225,.85)";c.lineWidth=4;c.stroke();c.strokeStyle="rgba(240,170,190,.28)";c.lineWidth=2;for(const x of[110,150,190]){c.beginPath();c.moveTo(x,60);c.quadraticCurveTo(x+(x-150)*.7,160,x+(x-150)*1.6,270);c.stroke()}
    c.globalCompositeOperation="destination-out";g=c.createLinearGradient(0,h*.55,0,h);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,1)");c.fillStyle=g;c.fillRect(0,h*.55,w,h*.45)});
  else if(n==="head")tx=P.make("b2-head",64,84,(c,w,h)=>{c.fillStyle="#3A1630";c.beginPath();c.ellipse(32,42,31,41,0,0,7);c.fill();c.strokeStyle="rgba(255,214,225,.8)";c.lineWidth=2;c.stroke();let g=c.createRadialGradient(32,40,4,32,42,38);g.addColorStop(0,"rgba(255,244,214,.95)");g.addColorStop(.7,"rgba(238,214,170,.6)");g.addColorStop(1,"rgba(220,190,140,0)");c.fillStyle=g;c.beginPath();c.ellipse(32,42,22,30,0,0,7);c.fill();
    c.fillStyle="#EAD9C0";c.beginPath();c.ellipse(32,44,17,23,0,0,7);c.fill();c.strokeStyle="#4A3A38";c.lineWidth=1.8;c.lineCap="round";c.beginPath();c.moveTo(22,40);c.quadraticCurveTo(26,43,30,40);c.moveTo(34,40);c.quadraticCurveTo(38,43,42,40);c.stroke();
    c.strokeStyle="#9A6A5A";c.beginPath();c.moveTo(27,55);c.quadraticCurveTo(32,57,37,55);c.stroke();c.fillStyle="rgba(58,22,48,.9)";c.beginPath();c.ellipse(32,16,22,12,0,Math.PI,0);c.fill()});
  else if(n==="hand_open")tx=P.make("b2-hand",46,56,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#F2E6D2");g.addColorStop(1,"#D8C2A0");c.fillStyle=g;c.beginPath();c.ellipse(23,36,15,17,0,0,7);c.fill();for(let i=0;i<4;i++){c.beginPath();c.ellipse(11+i*8,14+Math.abs(i-1.5)*3,3.6,12,(i-1.5)*.1,0,7);c.fill()}c.beginPath();c.ellipse(6,34,4,10,.6,0,7);c.fill();c.strokeStyle="rgba(120,90,70,.5)";c.lineWidth=1.2;c.beginPath();c.ellipse(23,36,15,17,0,0,7);c.stroke()});
  else if(n==="g_coin")tx=P.make("b2-coin",40,40,(c,w)=>{let g=c.createRadialGradient(15,15,2,20,20,19);g.addColorStop(0,"#FFE9A8");g.addColorStop(1,"#C8932E");c.fillStyle=g;c.beginPath();c.arc(20,20,18,0,7);c.fill();c.strokeStyle="#8A5A1E";c.lineWidth=2;c.stroke();c.strokeStyle="rgba(255,240,190,.8)";c.lineWidth=1.6;c.beginPath();c.arc(20,20,12,0,7);c.stroke();c.fillStyle="rgba(138,90,30,.7)";c.fillRect(18,12,4,16)});
  else if(n==="g_coin_edge")tx=P.make("b2-coine",18,40,(c,w,h)=>{let g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,"#C8932E");g.addColorStop(.5,"#FFE9A8");g.addColorStop(1,"#A8741E");c.fillStyle=g;c.beginPath();c.ellipse(9,20,7,18,0,0,7);c.fill();c.strokeStyle="#8A5A1E";c.lineWidth=1.5;c.stroke()});
  else if(n==="g_laurel")tx=P.make("b2-laurel",46,38,(c,w,h)=>{c.lineCap="round";c.strokeStyle="#5A7A3A";c.lineWidth=2.4;c.beginPath();c.arc(23,20,15,.6,Math.PI*2-.6-Math.PI*0,false);c.stroke();for(let i=0;i<9;i++){const a=.8+i*(Math.PI*2-1.6)/8,x=23+Math.cos(a)*15,y=20+Math.sin(a)*15;c.fillStyle=i%2?"#7FA04A":"#A5BE5C";c.beginPath();c.ellipse(x,y,6,2.8,a+Math.PI/2+.5,0,7);c.fill()}c.fillStyle="#D9A93A";c.beginPath();c.arc(23,35,2.6,0,7);c.fill()});
  else if(n==="g_mask")tx=P.make("b2-mask",38,46,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#F6EEDD");g.addColorStop(1,"#D9CCB0");c.fillStyle=g;c.beginPath();c.moveTo(19,3);c.quadraticCurveTo(36,6,34,24);c.quadraticCurveTo(30,42,19,44);c.quadraticCurveTo(8,42,4,24);c.quadraticCurveTo(2,6,19,3);c.fill();c.strokeStyle="#8A7A5A";c.lineWidth=1.6;c.stroke();
    c.strokeStyle="#3A3028";c.lineWidth=2;c.lineCap="round";c.beginPath();c.moveTo(9,19);c.quadraticCurveTo(13,22,17,19);c.moveTo(21,19);c.quadraticCurveTo(25,22,29,19);c.stroke();c.strokeStyle="#9A5A4A";c.beginPath();c.moveTo(14,32);c.quadraticCurveTo(19,35,24,32);c.stroke()});
  else if(n==="g_crown")tx=P.make("b2-crown",46,36,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#FFE9A8");g.addColorStop(1,"#C8932E");c.fillStyle=g;c.beginPath();c.moveTo(4,30);c.lineTo(2,8);c.lineTo(14,18);c.lineTo(23,4);c.lineTo(32,18);c.lineTo(44,8);c.lineTo(42,30);c.closePath();c.fill();c.strokeStyle="#8A5A1E";c.lineWidth=1.8;c.stroke();
    for(const [x,col] of[[12,"#B23A48"],[23,"#2F7470"],[34,"#B23A48"]]){c.fillStyle=col;c.beginPath();c.arc(x,24,3,0,7);c.fill()}});
  return V.T[n]=tx}
/* bloom 3 s: the wheel spins on, a gold ring opens from the hub, Fortune turns her head away, the sky warms; Reduce Motion: a still of the last frame */
function bloomView(s,V,k){const rm=P.rm||!!s.rm,e=rm?1:eo(k),g=V.bg;g.clear();
  if(!rm){const r=20+e*150;g.ellipse(HUB[0],HUB[1],r*K/2,r*K*KY/2).stroke({width:3,color:0xFFE9A8,alpha:(1-e)*.9});g.ellipse(HUB[0],HUB[1],r*K/2*.7,r*K*KY/2*.7).stroke({width:2,color:GOLD,alpha:(1-e)*.7})}
  if(V.sun)V.sun.alpha=.4+.3*e;V.lamp.set({intensity:.5+.4*e,r:100});V.fl.set({intensity:.05*(1-.7*e)});
  V.hubg.alpha=1;V.push.clear();V.aim.clear()}
})();
