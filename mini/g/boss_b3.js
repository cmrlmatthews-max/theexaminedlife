/* Open Hands (boss_b3): the Level III boss round against the Grasping Mind. Plan 6 take-over run (Phase 54), brief C.20 of examined-life-build-plan-6.md.
   A boss round: no thinker, no artifact, no lanterns, no plate, saves nothing, cannot be lost. Three waves = the three stages, by treasures set down (8 and 17), then one last great treasure after the 25th.
   A mist spirit with six arms of mist gives treasures that land in eight cradles. TAP a landed light treasure to set it down (liftStone of water.js: a press on the thing lifts it, counts, and the cell opens).
   PRESS AND HOLD a heavy one 1.2 s, moving slowly: the ring fills while the hand is steady (slowHand and readHand of kitchen.js, FAST 110 units/s over the last 3 steps) and empties at once when it moves faster.
   Pad: arrows choose a treasure, A sets down, hold A for a heavy one (the cursor is always steady). B jumps to the next treasure.
   Wave I Full Hands (0-7 set down): light treasures (coins, jewels), one every 2 s. Wave II Heavy Things (8-16): one in three is heavy (a tablet, a feast). Wave III Open (17-25): two arms drop at once.
   When all eight cradles are full the spirit's arms slow to 55% (your hands stay full speed). After the 25th the spirit offers one last great treasure (a crown of light): a 3 s slow hold; the arms fall open and fade, fireflies rise.
   Fixed camera, tight cover (art/FRAMES-l1.md). Art handoff: tools/kits/p54/boss_b3.art.md */
(function(){const P=window.PAINT,W=360,H=780;
const ART={wup:"1977c8c3eee30ebb3b5a0b53209c24c4.png",back:"e679a89f14c150b02732225a80a61cb2.webp",spirit:"b20eb2dea6d3add0f8f2ccfc49daa617.webp",treasure:"bd92f9802281e5ec30bc8fe1fb13cf8a.webp"}; /* back: tight-cover painting (1280 x 2293); spirit, treasure: atlases drawn at 0.5 px per unit (rects SP, TP below); the code stand-ins stay as the fallback */
/* ---------- constants (design units 360 x 780) ---------- */
const COVER=[-54,-52,468,832]; /* tight cover: x, y, w, h of the back painting */
const HOR=364; /* valley floor mist line y (painted at fy .5 with the layer raised 26 units: .5*832-52) */
const CX=[54,138,222,306],CY=[430,520],TOFF=14; /* the eight cradle centres: columns, rows; a treasure sits TOFF above its cradle centre */
const CRA=[72,44]; /* cradle size */
const CROWN_AT=[180,475],CROWN_FROM=340,CROWN_SZ=[96,72]; /* the last great treasure: where it rests, the y it descends from, its size */
const WANDER=[180,716]; /* the Wanderer's feet (bottom centre, clear of the lower corners) */
const BODY=[180,245,150,250],HEAD=[180,142,58,70],BELLY=[180,292,90]; /* spirit body (centre, size), head (centre, size), belly glow (centre, size) */
const SHO=[[146,190],[142,212],[146,234],[214,190],[218,212],[214,234]]; /* the six shoulders: three left, three right */
const HANDR=[[62,168],[40,226],[62,290],[298,168],[320,226],[298,290]]; /* hands at rest */
const TSZ={coin:[40,40],jewel:[38,42],tablet:[56,64],feast:[68,52],crown:CROWN_SZ}; /* treasure game sizes */
const LIGHT=["coin","jewel"],HEAVY=["tablet","feast"];
const HOLD_T=1.2,FAST=110,CROWN_T=3,COOL=.35; /* heavy hold s, hand speed over which the ring empties (units/s), crown hold s, s a ring waits after it emptied */
const WAVE=[8,17],TOTAL=25; /* treasures set down when Waves II and III begin; when the last great treasure is offered */
const GG=[2,2.4,3.6],FIRST=1.2,BREATH=1.4; /* seconds between gives per wave (Wave III gives two at once), first give, pause when a wave opens */
const HEAVY_EVERY=3,SLOW=.55; /* one gift in three is heavy in Waves II and III; arm speed when all eight cradles are full */
const WIND=.35,FLY=.75,REACH=.42,RET=.6,TIPDY=16; /* windup s, flight s, how far an arm reaches to give (fraction of the way to the cradle), return s, treasure drop below the hand */
const HIT=46,CROWN_HIT=62,THUMB=660; /* tap radius round a treasure, round the crown, lower-corner limit (the ghost pad sits below it, x < 110 or x > 250) */
const RING_R=[30,54]; /* hold ring radius: heavy, crown */
const DOT0=34,DOTS=292/25,DOTY=62; /* progress dots: first x, spacing, y (26 dots: 25 set downs and the crown) */
const GOLD=0xF5C66A,LEAD=0x100B15,PALE=0xCFE3E4,MISTC=0xDCEBEA,WARM=0xFFE9A8,JADE=0x4F7E3E;
/* painted sheets (when they arrive): [x,y,w,h] in px, drawn at game size; the lead fits these */
const SP={body:[2,2,300,490],belly:[304,2,360,360],head:[666,2,110,146],hand_open:[778,2,80,95],hand_cup:[860,2,108,58]}; /* spirit atlas, px */
const SPU={body:[150,245],head:[55,73],hand_open:[40,47.5],hand_cup:[54,29]}; /* painted sizes in units (own aspect) */
const TP={crown:[2,2,192,130],feast:[196,2,136,92],cradle:[334,2,144,86],coin:[480,2,80,80],jewel:[562,2,80,80],tablet:[644,2,58,68],firefly:[704,2,48,48]}; /* treasure atlas, px */
const TSZP={coin:[40,40],jewel:[40,40],tablet:[29,34],feast:[68,46],crown:[96,65]}; /* painted treasure sizes in units; the tablet is small and its carved marks are softened so that nothing reads as text */
const WUP=[4,1,4,7]; /* Wanderer back-view sheet: cols, rows, count, fps; cell 100 x 200 px drawn at .47 (about 92 units) */
const LANT_S=[14,-44],LANT_A=[-10,-26]; /* lantern offset from the feet: stand-in figure, painted figure */
let LANT=LANT_S;
const ORD=[0,3,1,4,2,5]; /* arm order for single gives (left, right, ...) */
const ARMW=[[30,.10,0xCFE3E4],[18,.2,0xDCEBEA],[8,.38,0xF2F8F6]]; /* arm ribbon layers: width, alpha, colour */
const LAST_LINE="The last one is the heaviest. Breathe, and let it go."; /* (new) said when the crown is offered */
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-cl(k,0,1),3);
const dst=(a,b,c,d)=>Math.hypot(a-c,b-d);
const cx=i=>CX[i%4],cy=i=>CY[(i/4)|0],tx=i=>cx(i),ty=i=>cy(i)-TOFF;
const snd=n=>{if(typeof sfx==="function")try{sfx("b3_"+n)}catch(e){}};
if(P.PRESETS&&!P.PRESETS.b3_rise)P.PRESETS.b3_rise={tex:["glow"],life:[2.2,3.8],speed:[8,24],angle:[-115,-65],gravity:-7,drag:.5,wander:28,wf:1.2,scale:[.2,.4],alpha:[0,1,1,0],colors:[0xE8F58A,0xF5E26A,0xFFD98A,0xFFF4D0],blend:"add",blink:1,bf:[1.4,3],spawn:"area",rate:0,puff:{n:6}}; /* fireflies that rise from a set-down treasure */
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.b3_land){Object.assign(SFX,{
  b3_land:()=>{aTone(AN(24),.12,{v:.035,type:"triangle",lp:3400});aTone(AN(31),.2,{v:.03,type:"triangle",lp:3600,at:.05})}, /* soft clink + the cradle glows */
  b3_set:()=>{aArp([0,7,12],.07,{d:1.1,v:.04,lp:2800});aNoise(.3,{type:"highpass",f:2400,to:5200,q:.5,a:.08,v:.012})}, /* release chime + a firefly rises */
  b3_hum:()=>aTone(AN(-17),1.5,{to:AN(-9),v:.04,type:"triangle",lp:620}), /* low hum rising + the ring fills */
  b3_fast:()=>{aNoise(.22,{type:"bandpass",f:2600,to:900,q:.9,a:.03,v:.035});aTone(AN(30),.05,{v:.03,type:"square",lp:2400});aTone(AN(26),.06,{v:.03,type:"square",lp:2400,at:.06});aTone(AN(33),.05,{v:.025,type:"square",lp:2400,at:.12})}, /* clatter + the ring empties */
  b3_fall:()=>{aTone(AN(-5),2.6,{to:AN(-12),v:.035,type:"triangle",lp:900});aTone(AN(-1),2.6,{to:AN(-8),v:.025,type:"triangle",lp:900,at:.1});aTone(AN(4),2.4,{to:AN(-3),v:.02,type:"triangle",lp:1100,at:.2});aNoise(1.8,{type:"lowpass",f:500,to:200,q:.5,a:.4,v:.02})}, /* long sigh chord + the arms fade */
  b3_give:()=>aNoise(.26,{type:"bandpass",f:500,to:1100,q:.7,a:.1,v:.02}), /* an arm lifts */
  b3_full:()=>aTone(AN(-12),.9,{to:AN(-15),v:.03,type:"triangle",lp:520}), /* all cradles full: the arms slow */
  b3_miss:()=>aTone(AN(5),.05,{v:.016,type:"triangle",lp:1800}), /* a press on nothing: a small tick */
  b3_drop:()=>aTone(AN(-2),.18,{to:AN(-9),v:.02,type:"triangle",lp:700}), /* a hold let go early */
  b3_crown:()=>{aArp([-5,0,7],.25,{d:1.8,v:.035,lp:2400});aNoise(1,{type:"lowpass",f:420,to:900,q:.5,a:.3,v:.015})}}); /* the last treasure is offered + light gathers */
  if(typeof GAP!=="undefined"){GAP.b3_land=.12;GAP.b3_set=.1;GAP.b3_hum=.4;GAP.b3_fast=.3;GAP.b3_fall=3;GAP.b3_give=.2;GAP.b3_full=1.5;GAP.b3_miss=.12;GAP.b3_drop=.3;GAP.b3_crown=2}}
/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const rmOn=s=>P.rm||!!s.rm;
const pushFx=(s,e)=>{if(s.fx.length<64)s.fx.push(e)};
const mkCr=()=>{const a=[];for(let i=0;i<8;i++)a.push({st:0,hv:false,n:0,t:0,dz:0});return a}; /* st 0 empty, 1 reserved (in the air), 2 landed; dz: dissolving */
const mkFly=()=>{const a=[];for(let i=0;i<4;i++)a.push({on:false,ph:0,i:0,arm:0,hv:false,n:0,wt:0,t:0,d:FLY,sx:0,sy:0,ex:0,ey:0,x:0,y:0});return a};
function setStage(s,n){s.st=n;s.stT=0;s.pause=n>0?BREATH:0;s.gT=n>0?.9:FIRST}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) shows the banner and the stage line; a boss round gives no artifact */
const freeCount=s=>{let n=0;for(const c of s.cr)if(c.st===0)n++;return n};
const isFull=s=>s.cr.every(c=>c.st!==0);
/* an arm lifts a treasure toward its cradle; the cradle is reserved at once */
function giveOne(s,arm){const fr=[];for(let i=0;i<8;i++)if(s.cr[i].st===0)fr.push(i);if(!fr.length)return false;const f=s.fl.find(q=>!q.on);if(!f)return false;
  const i=fr[Math.floor(rnd(s)*fr.length)%fr.length],hv=s.st>=1&&s.g3%HEAVY_EVERY===HEAVY_EVERY-1,c=s.cr[i];if(s.st>=1)s.g3++;
  c.st=1;c.hv=hv;c.n=hv?(s.heavies++%2):(s.lights++%2);c.t=0;c.dz=0;
  Object.assign(f,{on:true,ph:0,i,arm,hv,n:c.n,wt:0,t:0,d:FLY,x:HANDR[arm][0],y:HANDR[arm][1]+TIPDY});s.rt[arm]=i;s.gv++;snd("give");pushFx(s,["give",HANDR[arm][0],HANDR[arm][1],arm]);return true}
const tipOf=(arm,ci,k)=>[lerp(HANDR[arm][0],tx(ci),REACH*k),lerp(HANDR[arm][1],ty(ci)-30,REACH*k)]; /* where an arm's hand is when it has reached out by k (0..1) */
function land(s,f){const c=s.cr[f.i];c.st=2;c.t=0;f.on=false;s.landed++;snd("land");pushFx(s,["land",tx(f.i),ty(f.i),f.hv?1:0]);fixSel(s)}
function stepFly(s,dt){for(let i=0;i<6;i++)s.rk[i]=0;
  for(const f of s.fl){if(!f.on)continue;
    if(f.ph===0){f.wt+=dt*s.af;const k=eo(f.wt/WIND),p=tipOf(f.arm,f.i,k);f.x=p[0];f.y=p[1]+TIPDY;s.rk[f.arm]=k;
      if(f.wt>=WIND){f.ph=1;f.t=0;f.d=FLY/s.af;f.sx=f.x;f.sy=f.y;f.ex=tx(f.i);f.ey=ty(f.i);s.ret[f.arm]=RET;pushFx(s,["throw",f.x,f.y,f.arm])}}
    else{f.t+=dt;const k=Math.min(1,f.t/f.d);f.x=lerp(f.sx,f.ex,k);f.y=lerp(f.sy,f.ey,Math.pow(k,1.6))-36*Math.sin(Math.PI*k);if(k>=1)land(s,f)}}
  for(let i=0;i<6;i++){if(s.ret[i]>0){s.ret[i]=Math.max(0,s.ret[i]-dt*s.af);if(!s.rk[i])s.rk[i]=eo(s.ret[i]/RET)}}}
/* THE SET-DOWN (copies liftStone of water.js): a press on a landed light treasure takes it from its cradle and counts one; the cradle opens */
function setDown(s,i){const c=s.cr[i];if(c.st!==2||c.dz)return false;const hv=c.hv;c.st=0;c.hv=false;s.cnt++;s.sets++;if(hv)s.hsets++;else s.lsets++;s.sq=1;snd("set");pushFx(s,["set",tx(i),ty(i),hv?1:0]);fixSel(s);checkWave(s);return true}
function checkWave(s){if(s.ph!==0)return;if(s.st===0&&s.cnt>=WAVE[0])goStage(s,1);else if(s.st===1&&s.cnt>=WAVE[1])goStage(s,2);if(s.cnt>=TOTAL)startCrown(s)}
/* after the 25th: what is left in the cradles melts into fireflies, and the last great treasure descends */
function startCrown(s){s.ph=1;s.pz=0;s.hold=null;s.pp=null;s.rd=0;for(const f of s.fl){if(f.on){s.cr[f.i].st=0;f.on=false}}for(const c of s.cr)if(c.st===2){c.dz=1;c.t=0}
  if(typeof miniSay==="function")try{miniSay(LAST_LINE,400)}catch(e){}snd("crown");pushFx(s,["crownOn",CROWN_AT[0],CROWN_AT[1],0])}
/* the pad cursor: always rests on a landed treasure when there is one */
function fixSel(s){const c=s.cr[s.sel];if(c&&c.st===2&&!c.dz)return;const px=s.sel>=0?cx(s.sel):180,py=s.sel>=0?cy(s.sel):475;let b=-1,bd=1e9;for(let i=0;i<8;i++){const q=s.cr[i];if(q.st!==2||q.dz)continue;const d=dst(px,py,cx(i),cy(i));if(d<bd){bd=d;b=i}}if(b>=0)s.sel=b}
function moveSel(s,mx,my){const px=cx(s.sel>=0?s.sel:0),py=cy(s.sel>=0?s.sel:0);let b=-1,bs=1e9;if(s.sel<0||s.cr[s.sel].st!==2){fixSel(s);return}
  for(let i=0;i<8;i++){const q=s.cr[i];if(i===s.sel||q.st!==2||q.dz)continue;const dx=cx(i)-px,dy=cy(i)-py,al=dx*mx+dy*my,pe=Math.abs(mx?dy:dx);if(al<10)continue;const sc=al+pe*.7;if(sc<bs){bs=sc;b=i}}
  if(b>=0){s.sel=b;pushFx(s,["sel",tx(b),ty(b),0])}}
function nextSel(s){for(let k=1;k<=8;k++){const i=((s.sel<0?0:s.sel)+k)%8,q=s.cr[i];if(q.st===2&&!q.dz){s.sel=i;pushFx(s,["sel",tx(i),ty(i),0]);return}}}
/* a press (touch) on the stage */
function touchPress(s,x,y){if(s.ph===3||s.hold||s.ph===1)return;s.pad=false;
  if(s.ph===2){if(dst(x,y,CROWN_AT[0],CROWN_AT[1])<=CROWN_HIT)beginHold(s,-1,0,x,y);else miss(s,x,y);return}
  let b=-1,bd=HIT;for(let i=0;i<8;i++){const c=s.cr[i];if(c.st!==2||c.dz)continue;const d=dst(x,y,tx(i),ty(i));if(d<bd){bd=d;b=i}}
  if(b<0){miss(s,x,y);return}
  if(s.cr[b].hv)beginHold(s,b,0,x,y);else setDown(s,b)}
function miss(s,x,y){s.miss++;snd("miss");pushFx(s,["miss",x,y,0])}
/* the pad's A: sets down the chosen treasure, or begins a hold on a heavy one or the crown */
function padPress(s){if(s.ph===3||s.hold||s.ph===1)return;s.pad=true;
  if(s.ph===2){beginHold(s,-1,1,CROWN_AT[0],CROWN_AT[1]);return}
  fixSel(s);const c=s.cr[s.sel];if(!c||c.st!==2||c.dz)return;
  if(c.hv)beginHold(s,s.sel,1,tx(s.sel),ty(s.sel));else setDown(s,s.sel)}
function beginHold(s,c,src,x,y){s.hold={c,src,p:0,t:0,cool:0,ax:x,ay:y,need:c<0?CROWN_T:HOLD_T};s.pp=null;s.hv=[0,0,0];s.rd=0;s.hc=c;s.holds++;snd("hum");pushFx(s,["hold",c<0?CROWN_AT[0]:tx(c),c<0?CROWN_AT[1]:ty(c),c<0?1:0])}
function tryOn(s){if(s.rushes%3===0&&typeof miniTry==="function")miniTry()}
/* THE SLOW, STEADY HOLD (copies slowHand and readHand of kitchen.js): the hand's speed is its movement over the last 3 steps (.15 s). Over FAST the ring empties at once and waits COOL s; steady fills it at 1 / need per second. The pad is always steady. */
function stepHold(s,dt,inp){const h=s.hold;if(!h){s.rd=Math.max(0,s.rd-dt*3.5);return}
  let alive=false,inst=0;
  if(h.src===0){const dn=inp.down;if(dn&&isFinite(dn.x)&&isFinite(dn.y)){alive=true;if(s.pp)inst=dst(dn.x,dn.y,s.pp.x,s.pp.y)/dt;s.pp={x:dn.x,y:dn.y}}}else alive=!!inp.a;
  if(!alive){s.hold=null;s.pp=null;s.hv=[0,0,0];if(h.p>0){s.early++;snd("drop");pushFx(s,["drop",h.c<0?CROWN_AT[0]:tx(h.c),h.c<0?CROWN_AT[1]:ty(h.c),0])}return}
  s.hv.shift();s.hv.push(inst);const v=(s.hv[0]+s.hv[1]+s.hv[2])/3,fast=v>FAST||inst>FAST*1.5;
  if(fast){if(h.cool<=0){s.rushes++;s.rushT=.4;snd("fast");pushFx(s,["rush",h.c<0?CROWN_AT[0]:tx(h.c),h.c<0?CROWN_AT[1]:ty(h.c),0]);tryOn(s)}h.p=0;h.t=0;h.cool=COOL}
  else if(h.cool>0)h.cool=Math.max(0,h.cool-dt);
  else{h.t+=dt;h.p=Math.min(1,h.t/h.need)}
  s.rd=h.p;
  if(h.t>=h.need-1e-6){s.hold=null;s.pp=null;s.rd=0;if(h.c<0){s.won=true;s.ph=3;s.winT=0;snd("fall");pushFx(s,["fall",CROWN_AT[0],CROWN_AT[1],0])}else setDown(s,h.c)}}
function step(s,dt,inp){if(s.won)return"win";inp=inp||{};s.gt+=dt;s.stT+=dt;
  /* input first: taps (a press on a treasure), then the pad, then the hold */
  for(const tp of inp.taps||[]){if(!tp||!isFinite(tp.x)||!isFinite(tp.y))continue;if(tp.y>THUMB&&(tp.x<110||tp.x>250))continue;touchPress(s,tp.x,tp.y)}
  const sxd=Math.sign(inp.dx||0),syd=Math.sign(inp.dy||0),mx=inp.lTap?-1:inp.rTap?1:(sxd&&sxd!==s.pdx?sxd:0),my=inp.uTap?-1:inp.dTap?1:(syd&&syd!==s.pdy?syd:0);s.pdx=sxd;s.pdy=syd;
  if(mx||my){s.pad=true;moveSel(s,mx,my)}
  if(inp.bTap){s.pad=true;nextSel(s)}
  const aE=inp.aTap||(inp.a&&!s.pa);s.pa=!!inp.a;if(aE)padPress(s);
  stepHold(s,dt,inp);
  if(s.won)return"win";
  if(s.ph===0)fixSel(s);
  /* timers */
  s.sq=Math.max(0,s.sq-dt*3);s.rushT=Math.max(0,s.rushT-dt);for(const c of s.cr)c.t+=dt;
  const full=s.ph===0&&isFull(s);if(full&&!s.full){snd("full");pushFx(s,["full",BELLY[0],BELLY[1],0])}if(!full&&s.full)s.gT=Math.max(s.gT,GG[s.st]); /* a breath after you make room */
  s.full=full;s.af=full?SLOW:1;s.ac+=dt*s.af;
  if(full){s.fullT+=dt;if(s.fullT>=15&&!s.fullTry){s.fullTry=true;if(typeof miniTry==="function")miniTry()}}else{s.fullT=0;s.fullTry=false}
  stepFly(s,dt);
  if(s.ph===0){if(s.pause>0)s.pause=Math.max(0,s.pause-dt);
    else{s.gT-=dt*s.af;if(s.gT<=0){const nf=freeCount(s);if(nf>0){if(s.st===2&&nf>=2){const a=s.ai++%3;giveOne(s,a);giveOne(s,a+3)}else giveOne(s,ORD[s.ai++%6]);s.gT=GG[s.st]}else s.gT=0}}}
  else if(s.ph===1){s.pz+=dt;for(let i=0;i<8;i++){const c=s.cr[i];if(c.dz&&c.t>=1){c.st=0;c.dz=0;c.hv=false;pushFx(s,["melt",tx(i),ty(i),0])}}if(s.pz>=2.4){s.ph=2;s.sel=-1}}
  return s.won?"win":undefined}

PAINT.game({id:"boss_b3",who:"b3",land:"l3",title:"Open Hands",boss:"b3",nofl:true,
  setup:["It fills your hands faster than you can empty them. Keep letting go."],
  how:"Tap a treasure to set it down. For a heavy one, press and hold, slowly and steadily.",
  goal:"Set down everything the spirit gives you.",
  ctl:"Tap to set down; hold slowly for heavy things (arrows, Z, hold Z).",
  stages:["Full Hands","Heavy Things","Open"],
  lines:[null,"Some of these are heavy. Hold them slowly and steadily, and they let go.","It gives faster than you can set down. Keep opening your hands."],
  last:LAST_LINE,
  win:"Its arms fall open. Fireflies drift up where the treasure was.",
  walk:["You set the last of it down. The mist thins.","You set the last of it down. The mist thins.","You set the last of it down. The mist thins."],
  art:ART,
  init(s){Object.assign(s,{won:false,gt:0,seed:3141,fx:[],st:0,stT:0,ph:0,pz:0,cnt:0,sets:0,lsets:0,hsets:0,gv:0,g3:0,ai:0,lights:0,heavies:0,landed:0,cr:mkCr(),fl:mkFly(),gT:FIRST,pause:0,af:1,ac:0,full:false,fullT:0,fullTry:false,
    rk:[0,0,0,0,0,0],rt:[0,0,0,0,0,0],ret:[0,0,0,0,0,0],hold:null,hc:-1,hv:[0,0,0],pp:null,rd:0,rushT:0,sel:-1,pad:false,pa:false,pdx:0,pdy:0,holds:0,rushes:0,early:0,miss:0,sq:0,winT:0})},
  toStage(s,n){goStage(s,n);s.cnt=n===0?0:WAVE[n-1];s.ph=0;s.hold=null;s.pp=null;s.rd=0;s.cr=mkCr();s.fl=mkFly();s.g3=0;s.sel=-1;s.full=false;s.af=1},
  step,
  rate(){return 1}, /* a boss round gives no lanterns */
  /* auto: sets down every landed light treasure with a tap, presses and holds each heavy one (and the crown) still; one touch at a time */
  auto(s,inp){if(s.ph===3||s.won)return;
    if(s.hold){if(s.hold.src===0)inp.down={x:s.hold.ax,y:s.hold.ay};return}
    if(s.ph===2){inp.taps=[{x:CROWN_AT[0],y:CROWN_AT[1]}];inp.tap=inp.taps[0];inp.down={x:CROWN_AT[0],y:CROWN_AT[1]};return}
    if(s.ph!==0)return;let b=-1;for(let i=0;i<8;i++){const c=s.cr[i];if(c.st===2&&!c.dz&&(b<0||(!c.hv&&s.cr[b].hv)))b=i}
    if(b<0)return;const c=s.cr[b];inp.taps=[{x:tx(b),y:ty(b)}];inp.tap=inp.taps[0];if(c.hv)inp.down={x:tx(b),y:ty(b)}},

  /* ---------- view ---------- */
  build(s){const V={T:{},ts:[],cs:[],fs:[]};s.V=V;P.world.sortableChildren=true;const ART_ON=!!P.tex("back");V.art=ART_ON;
    V.scene=P.scene({land:"l3",layers:[{key:"back",depth:.15}],fallback:{sky:["#bcd0c8","#f3e4b2"]}});
    for(const L of V.scene.layers){const n=L.node;if(!n)continue;n.width=COVER[2];n.height=COVER[3];n.x=COVER[0];n.y=COVER[1];if(!ART_ON&&L.c)L.c.visible=false}
    V.grade=P.grade&&P.grade("l3");P.vignette&&P.vignette({strength:.3});V.bloom=P.bloom&&P.bloom({strength:.35});
    const sp=P.tex("spirit");V.sp=!!sp;V.tr=!!P.tex("treasure");
    /* stand-in valley (painted when the back painting arrives): sky, three ridges, the pale floor and its mist */
    V.bd=P.sprite(T(V,"backdrop"),{x:180,y:225,w:340,h:380,parent:P.world,alpha:.45});V.bd.zIndex=-610; /* soft dark fill behind the spirit (no light, no edge) so the pale mist reads on the painting */
    if(!ART_ON){const mk=(n,y,h,z,a)=>{const q=P.sprite(T(V,n),{x:W/2,y:y+h/2,w:COVER[2],h,parent:P.world,alpha:a==null?1:a});q.zIndex=z;return q};
      V.sky=mk("sky",-26,HOR+26,-700);V.sun=P.sprite(T(V,"sun"),{x:180,y:90,w:300,h:300,parent:P.world,alpha:.22});V.sun.zIndex=-695;V.sun.blendMode="add";
      V.r1=mk("ridge1",HOR-190,200,-690);V.r2=mk("ridge2",HOR-150,170,-680);V.r3=mk("ridge3",HOR-120,150,-670);
      V.floor=mk("floor",HOR-6,806-HOR+6,-660);V.fm=mk("mist",HOR-30,90,-650,.7)}
    V.key=P.light({x:180,y:130,r:260,color:0xEBCB7A,intensity:.1,flicker:.15});
    V.amb=P.particles&&P.particles("fireflies",{x:0,y:370,w:W,h:290,parent:P.over,rate:1.2});V.ff=P.particles&&P.particles("b3_rise",{x:CROWN_AT[0]-56,y:CROWN_AT[1]-30,w:112,h:70,parent:P.over,rate:0});
    /* the spirit: a puppet of body, head, belly glow, six mist arms (code ribbons) and six hands */
    const fc=V.fc=new PIXI.Container();fc.zIndex=-600;P.world.addChild(fc);
    const bz=V.sp?SPU.body:[BODY[2],BODY[3]];V.body=P.sprite(fpart(V,"body"),{x:BODY[0],y:BODY[1],w:bz[0],h:bz[1],parent:fc});
    V.belly=P.sprite(fpart(V,"belly"),{x:BELLY[0],y:BELLY[1],w:BELLY[2],h:BELLY[2],parent:fc,alpha:.3});V.belly.blendMode="add";
    V.arms=new PIXI.Graphics();fc.addChild(V.arms);
    V.hands=[0,1,2,3,4,5].map(i=>{const hz=V.sp?SPU.hand_open:[40,48],h=P.sprite(fpart(V,"hand_open"),{x:HANDR[i][0],y:HANDR[i][1],w:hz[0],h:hz[1],parent:fc});if(i>2)h.scale.x*=-1;return h});
    const hdz=V.sp?SPU.head:[HEAD[2],HEAD[3]];V.head=P.sprite(fpart(V,"head"),{x:HEAD[0],y:HEAD[1],w:hdz[0],h:hdz[1],parent:fc});
    V.fl=P.light({x:BELLY[0],y:BELLY[1],r:100,color:0xFFE2A0,intensity:.03});
    V.mist=P.sprite(T(V,"mist"),{x:W/2,y:HOR+20,w:COVER[2],h:120,parent:P.world,alpha:ART_ON?.22:.55});V.mist.zIndex=-570;if(ART_ON)V.mist.visible=false; /* the painting has its own mist; the stand-in band would show a hard top edge */
    /* the eight cradles, their glow, the heavy markers, the treasures sitting in them */
    for(let i=0;i<8;i++){const c=P.sprite(fpartT(V,"cradle"),{x:cx(i),y:cy(i),w:CRA[0],h:CRA[1],parent:P.world});c.zIndex=-300;V.cs.push(c)}
    V.cg=new PIXI.Graphics();V.cg.zIndex=-290;P.world.addChild(V.cg);
    V.hm=new PIXI.Graphics();V.hm.zIndex=-280;P.world.addChild(V.hm);
    for(let i=0;i<8;i++){const q=P.sprite(ttex(V,"coin"),{w:40,h:40,parent:P.world,alpha:0});q.zIndex=30;q.visible=false;V.ts.push(q)}
    for(let i=0;i<4;i++){const q=P.sprite(ttex(V,"coin"),{w:40,h:40,parent:P.world,alpha:0});q.zIndex=60;q.visible=false;V.fs.push(q)}
    V.crown=P.sprite(ttex(V,"crown"),{x:CROWN_AT[0],y:CROWN_AT[1],w:CROWN_SZ[0],h:CROWN_SZ[1],parent:P.world,alpha:0});V.crown.zIndex=62;V.crown.visible=false;
    V.cglow=P.sprite(ttex(V,"firefly"),{x:CROWN_AT[0],y:CROWN_AT[1],w:200,h:200,parent:P.world,alpha:0});V.cglow.zIndex=61;V.cglow.blendMode="add";V.cglow.visible=false;
    V.cl=P.light({x:CROWN_AT[0],y:CROWN_AT[1],r:10,color:0xFFE9A8,intensity:0});
    /* the Wanderer: back view when the sheet loads (it does), shadow, lantern */
    V.figs=new PIXI.Container();V.figs.zIndex=50;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    const art=!!P.tex("wup");LANT=art?LANT_A:LANT_S;
    V.hero=P.frames({tex:"wup",cols:WUP[0],rows:WUP[1],count:WUP[2],fps:WUP[3],anchor:[.5,1],clips:{idle:[0,0],walk:[0,3]},style:{kind:"wanderer",height:90}},{x:WANDER[0],y:WANDER[1],scale:art?.47:1,parent:V.figs});
    V.shadow=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.45});
    V.lamp=P.light({r:80,color:GOLD,intensity:.5,flicker:.25});V.lampC=P.sprite(ttex(V,"firefly"),{w:16,h:16,parent:V.figs,z:30});V.lampC.tint=0xFFE9B0;
    V.sg=new PIXI.Graphics();V.sg.zIndex=78;P.world.addChild(V.sg);V.rg=new PIXI.Graphics();V.rg.zIndex=80;P.world.addChild(V.rg);
    V.pd=new PIXI.Graphics();V.pd.zIndex=90;P.world.addChild(V.pd);
    V.bg=new PIXI.Graphics();V.bg.zIndex=72;V.bg.blendMode="add";P.world.addChild(V.bg);
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:180,tx:180,y:390,ty:390,k:3,zoom:1});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,tt=s.gt||0;
    P.camTo(180,390);
    const win=s.won,wk=win?cl((s.winT||0)/3,0,1):0,crownOn=s.ph>=1;
    const full8=s.cr.reduce((n,c)=>n+(c.st!==0?1:0),0)/8;
    /* the spirit breathes (no sway under Reduce Motion); its belly glow warms as the cradles fill */
    const br=rm?0:Math.sin(s.ac*.7)*2.5;V.fc.position.set(0,br);
    V.belly.alpha=cl((.2+.2*full8+(rm?0:.03*Math.sin(s.ac*1.1)))*(1-.9*eo(wk)),0,.45);V.fd=lerp(V.fd||0,s.full&&!win?1:0,rm?1:.12);
    V.head.rotation=rm?0:Math.sin(s.ac*.5)*.03+(win?.2*eo(wk):0);V.body.alpha=1-.35*eo(wk);V.head.alpha=1-.35*eo(wk);V.fl.set({intensity:.03*(.5+full8)*(1-eo(wk))});
    /* six arms of mist: sway slowly (clock s.ac runs at 55% when the cradles are full), reach out to give, fall open and fade in the bloom */
    const ar=V.arms;ar.clear();const aal=(1-eo(cl((wk-.15)/.85,0,1)))*(1-.4*V.fd);
    for(let i=0;i<6;i++){const r=HANDR[i],sh=SHO[i],side=i<3?-1:1,k=s.rk[i]||0;let tp=r;if(k>0){tp=tipOf(i,s.rt[i],k)}
      let hx=tp[0]+(rm?0:Math.sin(s.ac*.9+i*1.7)*5*(1-k)),hy=tp[1]+(rm?0:Math.cos(s.ac*.8+i*1.3)*6*(1-k));
      if(win){const e=eo(wk);hx=lerp(hx,r[0]+side*26,e);hy=lerp(hy,r[1]+150,e)}
      const mx=(sh[0]+hx)/2+side*12,my=(sh[1]+hy)/2+22;
      if(aal>.01)for(const a of ARMW)ar.moveTo(sh[0],sh[1]).quadraticCurveTo(mx,my,hx,hy-6).stroke({width:a[0],color:a[2],alpha:a[1]*aal,cap:"round"});
      const h=V.hands[i];h.position.set(hx,hy);h.rotation=side*(.25+(win?.6*eo(wk):0))+(k>0?-side*.2*k:0);h.alpha=aal;if(V.sp){const cup=win&&wk>.1;if(cup!==h._cup){h._cup=cup;h.texture=fpart(V,cup?"hand_cup":"hand_open");const z=cup?SPU.hand_cup:SPU.hand_open;h.width=z[0];h.height=z[1];if(i>2)h.scale.x=-Math.abs(h.scale.x);else h.scale.x=Math.abs(h.scale.x)}}}
    /* cradles: pale at the big moment; the glow under each landed treasure; a dotted ring marks a heavy one */
    const ca=crownOn?1-.7*eo(cl(s.pz/1.2,0,1)):1,cg=V.cg,hm=V.hm;cg.clear();hm.clear();
    for(let i=0;i<8;i++){const c=s.cr[i],sp=V.ts[i],cs=V.cs[i];cs.alpha=win?ca*(1-eo(wk)*.6):ca;
      if(c.st!==2){sp.visible=false;continue}
      const nm=c.hv?HEAVY[c.n]:LIGHT[c.n],z=tsz(V,nm),ts=ttex(V,nm);if(sp.texture!==ts)sp.texture=ts;
      const dz=c.dz?cl(c.t/1,0,1):0,lk=cl(1-c.t/.35,0,1),sqz=rm?0:.2*lk*Math.sin(c.t*22),hold=s.hold&&s.hold.c===i,shk=hold&&s.rushT>0&&!rm?Math.sin(tt*70)*2.5:0;
      sp.visible=true;sp.width=z[0]*(1+sqz*.6);sp.height=z[1]*(1-sqz);sp.position.set(tx(i)+shk,ty(i)-(rm?0:3*dz*20)+(c.hv?3:0)-(hold?2:0));sp.alpha=1-dz;
      cg.ellipse(cx(i),cy(i)+2,c.hv?36:30,c.hv?15:12).fill({color:c.hv?0xE8C873:GOLD,alpha:(.16+.35*lk+(hold?.2*s.rd:0))*(1-dz)});
      if(c.hv&&!dz){const ph=rm?0:tt*.6,rr=z[0]*.5+10;for(let q=0;q<10;q++){const a0=ph+q*Math.PI/5,a1=a0+.32;hm.arc(tx(i),ty(i),rr,a0,a1).stroke({width:2.5,color:0xE8C873,alpha:.55})}}}
    /* gifts in the arms and in the air */
    for(let i=0;i<4;i++){const f=s.fl[i],q=V.fs[i];if(!f.on){q.visible=false;continue}
      const nm=f.hv?HEAVY[f.n]:LIGHT[f.n],z=tsz(V,nm),ts=ttex(V,nm);if(q.texture!==ts)q.texture=ts;q.visible=true;q.width=z[0];q.height=z[1];q.position.set(f.x,f.y);q.rotation=rm?0:(f.ph?Math.sin(f.t*9)*.25:0);q.alpha=f.ph===0?cl(f.wt/.15,0,1):1}
    /* the last great treasure: it descends, glows, grows as the ring fills, and melts into fireflies in the bloom */
    const cr=V.crown,cgl=V.cglow;
    if(crownOn){const dk=eo(cl((s.pz-.6)/1.8,0,1)),cyy=lerp(CROWN_FROM,CROWN_AT[1],dk)+(rm||s.ph<2?0:Math.sin(tt*1.4)*3),pr=s.ph===2||win?(win?1:s.rd):0,sc=1+.1*pr;
      cr.visible=cgl.visible=true;cr.position.set(CROWN_AT[0],cyy);const kz=tsz(V,"crown");cr.width=kz[0]*sc;cr.height=kz[1]*sc;cr.alpha=dk*(1-eo(cl((wk-.2)/.8,0,1)));
      cgl.position.set(CROWN_AT[0],cyy);cgl.width=cgl.height=170+90*pr;cgl.alpha=dk*(.35+.5*pr)*(1-eo(wk));V.cl.set({x:CROWN_AT[0],y:cyy,r:80+100*pr,intensity:dk*(.25+.5*pr)*(1-.6*eo(wk))})}
    else{cr.visible=cgl.visible=false;V.cl.set({intensity:0})}
    /* the hold ring: fills while the hand is steady, empties when it moves too fast */
    const rg=V.rg;rg.clear();if(s.rd>.001||s.hold){const hc=s.hold?s.hold.c:s.hc,cr2=hc<0,px=cr2?CROWN_AT[0]:tx(hc),py=cr2?CROWN_AT[1]:ty(hc),R=RING_R[cr2?1:0],p=s.rd,cool=s.hold&&s.hold.cool>0;
      rg.circle(px,py,R).stroke({width:6,color:LEAD,alpha:.35});rg.circle(px,py,R).stroke({width:2,color:0xEDE6DA,alpha:.5});
      if(p>.001){rg.moveTo(px,py-R);for(let i=1;i<=48;i++){const a=-Math.PI/2+Math.PI*2*p*i/48;rg.lineTo(px+Math.cos(a)*R,py+Math.sin(a)*R)}rg.stroke({width:5,color:cool?0xB8AFD0:GOLD,alpha:.95})}
      if(cool)rg.circle(px,py,R+5).stroke({width:2,color:0xB8AFD0,alpha:.5*(s.hold.cool/COOL)})}
    /* the pad cursor: a soft ring on the chosen treasure (or the crown) */
    const sg=V.sg;sg.clear();if(s.pad&&!win&&!s.hold){let px=-1,py=0,R=36;if(s.ph===2){px=CROWN_AT[0];py=CROWN_AT[1];R=60}else if(s.ph===0&&s.sel>=0&&s.cr[s.sel].st===2){px=tx(s.sel);py=ty(s.sel)}
      if(px>=0){const pu=rm?1:.75+.25*Math.sin(tt*5);sg.circle(px,py,R+4).stroke({width:3,color:0xFFF1C8,alpha:.8*pu});sg.circle(px,py,R+8).stroke({width:1.5,color:GOLD,alpha:.5*pu})}}
    /* the Wanderer: idle, his lantern brightens during a hold, a small squash when something is set down */
    V.hero.play("idle");if(V.hero.squash&&s.sq>.97)V.hero.squash(.3);
    const L={x:WANDER[0]+LANT[0],y:WANDER[1]+LANT[1]};V.lamp.set({x:L.x,y:L.y,intensity:(.5+.4*(s.hold?s.rd:0))*(V.art?.7:1),r:80+30*s.rd});V.lampC.position.set(L.x,L.y);
    /* progress: 25 dots (the wave borders are larger) and a crown dot */
    const pd=V.pd;pd.clear();for(let i=0;i<26;i++){const x=DOT0+i*DOTS,on=i<s.cnt||(i===25&&win),big=i===7||i===16||i===25;
      pd.circle(x,DOTY,big?4.6:3.2).fill({color:on?GOLD:LEAD,alpha:on?.95:.45}).stroke({width:1,color:0xEDE6DA,alpha:on?.9:.6})}
    if(s.ph===2&&s.hold&&s.hold.c<0)pd.circle(DOT0+25*DOTS,DOTY,4.6+8*s.rd).stroke({width:1.5,color:GOLD,alpha:.7});
    V.key.set({intensity:.16+.1*eo(wk),r:260});
    if(V.amb)V.amb.set({rate:rm?.4:1.2});if(V.sun)V.sun.alpha=.22+.25*eo(wk);if(V.sky)V.sky.tint=0xFFFFFF;
    for(const e of s.fx)fxEvent(V,s,e);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;s.winT=(P.rm||s.rm)?3:k*3;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function fxEvent(V,s,e){if(!P.burst)return;const rm=P.rm||!!s.rm,x=e[1],y=e[2];
  if(e[0]==="land"){P.pulse(x,y,{color:e[3]?0xE8C873:GOLD,r:e[3]?52:40,dur:.45});if(!rm)P.burst(x,y,{preset:"sparks",n:e[3]?8:4,color:GOLD})}
  else if(e[0]==="set"){P.pulse(x,y,{color:WARM,r:e[3]?64:48,dur:.6});P.burst(x,y,{preset:"b3_rise",n:rm?3:e[3]?12:6})}
  else if(e[0]==="give"){P.pulse(x,y,{color:PALE,r:30,dur:.4})}
  else if(e[0]==="throw"){}
  else if(e[0]==="hold"){P.pulse(x,y,{color:GOLD,r:e[3]?70:40,dur:.5})}
  else if(e[0]==="rush"){P.pulse(x,y,{color:0xB8AFD0,r:46,dur:.4});if(!rm)P.burst(x,y,{preset:"sparks",n:6,color:0xB8AFD0})}
  else if(e[0]==="drop"){P.pulse(x,y,{color:0xB8AFD0,r:28,dur:.3})}
  else if(e[0]==="miss"){P.pulse(x,y,{color:0xEDE6DA,r:18,dur:.25})}
  else if(e[0]==="sel"){P.pulse(x,y,{color:0xFFF1C8,r:26,dur:.25})}
  
  else if(e[0]==="melt"){P.burst(x,y,{preset:"b3_rise",n:rm?2:4});P.pulse(x,y,{color:WARM,r:30,dur:.5})}
  else if(e[0]==="crownOn"){P.pulse(x,y,{color:WARM,r:130,dur:1.2})}
  else if(e[0]==="fall"){P.pulse(x,y,{color:WARM,r:150,dur:1.4})}}
/* a painted part: from the sheet when it exists, else its code stand-in */
function fpart(V,n){const r=SP[n];const t=V.sp&&r&&P.frameTex("spirit",r);return t||T(V,n)}
function fpartT(V,n){const r=TP[n];const t=V.tr&&r&&P.frameTex("treasure",r);return t||T(V,n)}
function tsz(V,n){return V.tr?TSZP[n]:TSZ[n]}
function ttex(V,n){return V.T["t"+n]||(V.T["t"+n]=fpartT(V,n))}
/* code-painted stand-ins: soft gradients and translucent layers in the Misty Valleys palette */
function T(V,n){if(V.T[n])return V.T[n];const lg=(c,h,st)=>{const g=c.createLinearGradient(0,0,0,h);st.forEach(a=>g.addColorStop(a[0],a[1]));return g};let tx;
  const ridge=(key,sd,base,amp,col,fade)=>P.make(key,512,200,(c,w,h)=>{let a=sd;const r=()=>(a=(a*16807)%2147483647)/2147483647,p=[r()*6,r()*6,r()*6];c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8){const y=base+amp*(Math.sin(x/w*6.28*2+p[0])*.5+Math.sin(x/w*6.28*5+p[1])*.25+Math.sin(x/w*6.28*9+p[2])*.12);c.lineTo(x,y)}c.lineTo(w,h);c.closePath();const g=lg(c,h,[[0,col],[1,fade]]);c.fillStyle=g;c.fill()});
  if(n==="sky")tx=P.make("b3-sky",4,128,(c,w,h)=>{c.fillStyle=lg(c,h,[[0,"#aac4bf"],[.5,"#e0dfc2"],[1,"#f3e4b2"]]);c.fillRect(0,0,w,h)});
  else if(n==="sun")tx=P.make("b3-sun",128,128,(c,w)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,236,180,.8)");g.addColorStop(.5,"rgba(255,226,160,.25)");g.addColorStop(1,"rgba(255,226,160,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  else if(n==="backdrop")tx=P.make("b3-bd",128,128,(c,w)=>{const g=c.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,"rgba(20,44,40,1)");g.addColorStop(.6,"rgba(34,62,56,.7)");g.addColorStop(1,"rgba(40,70,62,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  else if(n==="ridge1")tx=ridge("b3-r1",11,120,26,"rgba(126,154,162,.85)","rgba(190,206,200,.5)");
  else if(n==="ridge2")tx=ridge("b3-r2",23,100,30,"rgba(74,112,100,.92)","rgba(150,176,160,.6)");
  else if(n==="ridge3")tx=ridge("b3-r3",37,84,26,"rgba(38,66,54,.96)","rgba(110,140,120,.7)");
  else if(n==="floor")tx=P.make("b3-floor",4,256,(c,w,h)=>{c.fillStyle=lg(c,h,[[0,"#e2e8d2"],[.25,"#cfdcc0"],[.7,"#a9c0a0"],[1,"#7f9a80"]]);c.fillRect(0,0,w,h)});
  else if(n==="mist")tx=P.make("b3-mist",256,64,(c,w,h)=>{const g=c.createRadialGradient(128,32,2,128,32,128);g.addColorStop(0,"rgba(248,250,244,.85)");g.addColorStop(.6,"rgba(236,242,236,.35)");g.addColorStop(1,"rgba(236,242,236,0)");c.save();c.scale(1,.3);c.fillStyle=g;c.fillRect(0,-300,w,900);c.restore()});
  else if(n==="firefly")tx=P.make("b3-ff",64,64,(c,w)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,250,200,1)");g.addColorStop(.3,"rgba(236,246,140,.7)");g.addColorStop(1,"rgba(236,246,140,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  else if(n==="belly")tx=P.make("b3-belly",128,128,(c,w)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,236,190,1)");g.addColorStop(.45,"rgba(255,214,150,.55)");g.addColorStop(1,"rgba(255,206,140,0)");c.fillStyle=g;c.fillRect(0,0,w,w)});
  else if(n==="body")tx=P.make("b3-body",150,250,(c,w,h)=>{c.shadowColor="rgba(190,225,222,.9)";c.shadowBlur=14;const g=lg(c,h,[[0,"rgba(240,248,246,1)"],[.55,"rgba(226,240,240,.95)"],[1,"rgba(210,228,230,0)"]]);c.fillStyle=g;
    c.beginPath();c.moveTo(75,16);c.quadraticCurveTo(112,18,118,70);c.quadraticCurveTo(124,118,104,168);c.quadraticCurveTo(92,214,98,244);c.quadraticCurveTo(75,234,52,244);c.quadraticCurveTo(58,214,46,168);c.quadraticCurveTo(26,118,32,70);c.quadraticCurveTo(38,18,75,16);c.fill();
    c.shadowBlur=0;c.strokeStyle="rgba(255,255,255,.22)";c.lineWidth=7;c.lineCap="round";for(const[x0,y0,x1,y1]of[[58,80,52,150],[92,86,100,160],[75,110,72,190]]){c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+8,(y0+y1)/2,x1,y1);c.stroke()}
    c.strokeStyle="rgba(120,170,168,.35)";c.lineWidth=2;c.beginPath();c.moveTo(75,16);c.quadraticCurveTo(112,18,118,70);c.quadraticCurveTo(124,118,104,168);c.stroke();c.beginPath();c.moveTo(75,16);c.quadraticCurveTo(38,18,32,70);c.quadraticCurveTo(26,118,46,168);c.stroke()});
  else if(n==="head")tx=P.make("b3-head",58,70,(c,w,h)=>{c.shadowColor="rgba(190,225,222,.9)";c.shadowBlur=8;let g=c.createRadialGradient(29,30,3,29,36,34);g.addColorStop(0,"rgba(250,252,250,.98)");g.addColorStop(1,"rgba(206,226,226,.9)");c.fillStyle=g;c.beginPath();c.ellipse(29,36,22,30,0,0,7);c.fill();c.shadowBlur=0;
    c.strokeStyle="rgba(70,110,112,.7)";c.lineWidth=1.8;c.lineCap="round";c.beginPath();c.moveTo(16,38);c.quadraticCurveTo(21,41,26,38);c.moveTo(32,38);c.quadraticCurveTo(37,41,42,38);c.stroke()});
  else if(n==="hand_open"||n==="hand_cup")tx=P.make("b3-hand",40,48,(c,w,h)=>{c.shadowColor="rgba(190,225,222,.8)";c.shadowBlur=6;const g=lg(c,h,[[0,"rgba(240,248,246,.95)"],[1,"rgba(206,226,226,.55)"]]);c.fillStyle=g;c.beginPath();c.ellipse(20,31,13,14,0,0,7);c.fill();for(let i=0;i<4;i++){c.beginPath();c.ellipse(9+i*7.4,14+Math.abs(i-1.5)*3,3.2,11,(i-1.5)*.12,0,7);c.fill()}c.beginPath();c.ellipse(5,30,3.6,9,.6,0,7);c.fill()});
  else if(n==="cradle")tx=P.make("b3-cradle",72,44,(c,w,h)=>{let g=lg(c,h,[[0,"#b99c66"],[1,"#6f5a34"]]);c.fillStyle=g;c.beginPath();c.ellipse(36,24,32,17,0,0,7);c.fill();g=lg(c,h,[[0,"#7c653b"],[1,"#4c3d22"]]);c.fillStyle=g;c.beginPath();c.ellipse(36,21,26,11,0,0,7);c.fill();
    c.strokeStyle="rgba(240,222,160,.8)";c.lineWidth=2.5;c.beginPath();c.ellipse(36,21,30,15,0,0,7);c.stroke();c.strokeStyle="rgba(240,222,160,.3)";c.lineWidth=1.2;for(let i=0;i<7;i++){c.beginPath();c.moveTo(10+i*8.6,28);c.quadraticCurveTo(14+i*8.6,36,12+i*8.6,40);c.stroke()}
    c.fillStyle="rgba(236,242,236,.3)";c.beginPath();c.ellipse(36,38,28,5,0,0,7);c.fill()});
  else if(n==="coin")tx=P.make("b3-coin",40,40,(c,w)=>{let g=c.createRadialGradient(15,15,2,20,20,19);g.addColorStop(0,"#FFE9A8");g.addColorStop(1,"#C8932E");c.fillStyle=g;c.beginPath();c.arc(20,20,18,0,7);c.fill();c.strokeStyle="#8A5A1E";c.lineWidth=2;c.stroke();c.strokeStyle="rgba(255,240,190,.8)";c.lineWidth=1.6;c.beginPath();c.arc(20,20,12,0,7);c.stroke();c.fillStyle="rgba(138,90,30,.55)";c.beginPath();c.arc(20,20,4,0,7);c.fill()});
  else if(n==="jewel")tx=P.make("b3-jewel",38,42,(c,w,h)=>{let g=lg(c,h,[[0,"#8fe0d0"],[1,"#2F7470"]]);c.fillStyle=g;c.beginPath();c.moveTo(19,2);c.lineTo(35,14);c.lineTo(28,38);c.lineTo(10,38);c.lineTo(3,14);c.closePath();c.fill();c.strokeStyle="#1d4b48";c.lineWidth=1.6;c.stroke();
    c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=1.2;c.beginPath();c.moveTo(3,14);c.lineTo(35,14);c.moveTo(19,2);c.lineTo(13,14);c.lineTo(19,38);c.lineTo(25,14);c.lineTo(19,2);c.stroke();c.fillStyle="rgba(255,255,255,.5)";c.beginPath();c.ellipse(12,10,3,5,.5,0,7);c.fill()});
  else if(n==="tablet")tx=P.make("b3-tablet",56,64,(c,w,h)=>{let g=lg(c,h,[[0,"#c9c2a8"],[1,"#8a846a"]]);c.fillStyle=g;c.beginPath();c.moveTo(6,62);c.lineTo(6,22);c.quadraticCurveTo(6,3,28,3);c.quadraticCurveTo(50,3,50,22);c.lineTo(50,62);c.closePath();c.fill();c.strokeStyle="#5f5a44";c.lineWidth=2;c.stroke();
    c.strokeStyle="rgba(70,64,44,.6)";c.lineWidth=2;c.lineCap="round";for(const y of[22,32,42,52]){c.beginPath();c.moveTo(14,y);c.quadraticCurveTo(28,y-3,42,y);c.stroke()}c.fillStyle="rgba(60,56,40,.28)";c.fillRect(6,56,44,6)});
  else if(n==="feast")tx=P.make("b3-feast",68,52,(c,w,h)=>{let g=lg(c,h,[[0,"#f0d27a"],[1,"#b58a2c"]]);c.fillStyle=g;c.beginPath();c.ellipse(34,38,32,11,0,0,7);c.fill();c.strokeStyle="#7a5a1a";c.lineWidth=1.8;c.stroke();
    for(const[x,y,r,col]of[[20,26,8,"#b23a48"],[34,22,9,"#7FA04A"],[48,26,8,"#d98a3a"],[27,32,6,"#8e3b5a"],[42,32,6,"#a5be5c"]]){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle="rgba(0,0,0,.25)";c.lineWidth=1;c.stroke()}
    c.fillStyle="#d8b070";c.beginPath();c.ellipse(34,14,16,6,0,0,7);c.fill();c.strokeStyle="#8a6030";c.lineWidth=1.2;c.stroke()});
  else if(n==="crown")tx=P.make("b3-crown",96,72,(c,w,h)=>{let g=c.createRadialGradient(48,38,2,48,38,48);g.addColorStop(0,"rgba(255,244,190,.9)");g.addColorStop(.5,"rgba(255,226,150,.35)");g.addColorStop(1,"rgba(255,226,150,0)");c.fillStyle=g;c.fillRect(0,0,w,h);
    c.lineCap="round";c.strokeStyle="rgba(255,233,168,.95)";c.lineWidth=7;c.beginPath();c.ellipse(48,44,32,11,0,0,7);c.stroke();c.strokeStyle="#D9A93A";c.lineWidth=2.4;c.stroke();
    for(let i=0;i<7;i++){const a=Math.PI+(i+.5)/7*Math.PI,x=48+Math.cos(a)*30,y=44+Math.sin(a)*10;c.fillStyle=i%2?"#FFE9A8":"#F5C66A";c.beginPath();c.ellipse(x,y-9,4.5,11,(a-Math.PI*1.5)*.5,0,7);c.fill();c.strokeStyle="rgba(138,90,30,.5)";c.lineWidth=1;c.stroke()}});
  return V.T[n]=tx}
/* bloom 3 s: the arms fall open and fade (view), the crown melts into fireflies that rise, the belly glow fades, the sky warms; Reduce Motion: a still of the last frame */
function bloomView(s,V,k){const rm=P.rm||!!s.rm,e=rm?1:eo(k),g=V.bg;g.clear();
  if(!rm){const r=20+e*150;g.ellipse(CROWN_AT[0],CROWN_AT[1],r,r*.5).stroke({width:3,color:0xFFE9A8,alpha:(1-e)*.8})}
  if(V.ff)V.ff.set({rate:rm?5:26*Math.sin(Math.PI*cl(k,0,1))+4});
  V.lamp.set({intensity:.5+.4*e,r:100});V.rg.clear();V.sg.clear()}
})();
