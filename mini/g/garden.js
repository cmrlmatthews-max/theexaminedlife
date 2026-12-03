/* The Garden Table (garden): Epicurus, Level II. Plan 6, brief C.10 of examined-life-build-plan-6.md.
   Fixed camera (180,390), tight cover 468 x 832 (FRAMES-l1.md). World units = screen units (360 x 780).
   Dishes float past on rafts; drag one onto a guest whose bubble asks for it (food or drink). Simple dish +10 calm; pleasant +4 (a second one to the
   same guest within 15 s gives nothing); grand dish: the guest is fed, a grey cloud forms (-1.2 calm/s for 10 s) and he wants more (empty++).
   Epicurus waves grand dishes away. A guest who is alone for 4 s grows lonely: food does not help (bought++), a friend does.
   Stage I: three seats. Stage II: the gate, two friends, lonely guests. Stage III: five seats, four fear moths (gods, death, pain, lack), four lanterns.
   Mash guard: a dish dropped off a guest, or one the guest does not want, returns to the stream; calm comes only from a right serve.
   Art handoff: tools/kits/p51/garden.art.md. Stand-ins are painted in code (fbTex, paintBack). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back:"016bb633e38484d354d20ac2bc327678.webp",props:"cf63465c4005ffe4dc81dd7c25938593.png",mo:"31a5ca4150c2a00bdae8b45d59427201.png",epi:"236846e6c43b65d9c72aad2a83b360cf.png",ppl:"592164b794e94a228663ff83593e23de.png",plate:"98addac4fc8e27424c4e9a922da3c9e8.webp"}; /* back (9:16), props (sheet P), mo (sheet M), epi (sheet E), ppl (sheet G), plate */
/* ---- constants (design units 360 x 780; atlas rects R = [sheet,x,y,w,h] in px, game size = w/2 x h/2) ---- */
const COVER=[468,832,-54,-26]; /* tight cover: node width, height, x, y */
const CAM=[180,390]; /* fixed camera */
const SEATX=[52,116,180,244,308],SEAT_Y=466; /* five chairs: centre x, and the line where a seated person is cut (the table hides below y 440) */
const TABLE=[180,438,380,68]; /* table sprite: centre x, top y, width, height */
const SEAT_ZONE=[350,506,33]; /* a drop on a guest counts between these y values, within this x distance of the chair */
const BUB_Y=343,HEAD_Y=[372,380]; /* bubble centre y; head top y of Epicurus and of a guest */
const STR_Y=572,STR_V=38,STR_X0=-40,STR_X1=404,SPAWN=1.7,POOL=12; /* stream: raft centre y, speed (units/s), start x, end x, seconds between dishes, pool size */
const DISH_C=-28,HIT=[30,40]; /* dish centre above the raft centre; pick box half width and half height (around the dish centre) */
const LIFT=30; /* a held thing is drawn this far above the finger */
const GATE=[180,336]; /* gate feet (centre x, y) */
const FW=[[128,376],[232,376]]; /* where the two friends wait (feet) */
const FR_H=46; /* friend centre is this far above its feet */
const LAN=[[58,105],[138,105],[222,105],[302,105]],LAN_ZONE=[58,175,36]; /* lanterns (centre), and the drop zone (y from, y to, half width) */
const JOIN=[180,285]; /* where the four lanterns join over the table */
const MOTH_Y=350; /* a moth hovers over its guest at this y */
const RING=[180,640,24]; /* calm ring: centre x, y, radius */
const BANK=[531,606]; /* painted stream band y from, to (stand-in) */
const SAT=[11,22,16]; /* seconds a guest is content after a right serve, by stage */
const WANT_MORE=1.4,CLOUD_T=10,CLOUD_DR=1.2,PLEASANT_CAP=15; /* grand dish: seconds until he wants more, cloud time, cloud drain per second; pleasant cap seconds */
const FR0=10,FR_GAP=30,PAIR=.12,ALONE_T=4; /* Stage II: first friend arrives, gap after the first sits, calm per second per seated pair, seconds alone before lonely */
const MC=[10,38,64,88],MOTH0=9,MOTH_GAP=9; /* Stage III: calm needed before each moth, first moth time, gap after a cure */
const THUMB=660,TRYS=3; /* taps below this y are the thumb zone; miniTry after this many mistakes */
const EPI_SC=.5,PPL_SC=.5; /* sheet cell px -> units (cells 176x216 and 160x200 px) */
const R={bread:["props",12,38,88,66],water:["props",147,16,73,88],figs:["props",268,24,88,80],olives:["props",396,43,88,61],honey:["props",524,28,88,76],fish:["props",652,58,88,46],
  grapes:["props",781,16,85,88],pie:["props",908,19,88,85],goblet:["props",1053,16,53,88],tower:["props",1171,16,74,88],raft:["props",8,284,160,52],"gate-open":["props",192,171,176,165],
  "gate-shut":["props",388,128,168,208],table:["props",143,352,474,136],moth0:["mo",16,40,96,64],moth1:["mo",144,40,96,64],moth2:["mo",272,40,96,64],moth3:["mo",400,40,96,64],
  lan0:["mo",31,132,66,144],lan1:["mo",159,132,66,144],lan2:["mo",287,132,66,144],lan3:["mo",415,132,66,144],cloud0:["mo",41,300,174,104],cloud1:["mo",296,321,176,83]}; /* rects of the packed sheets (px); game size = w/2 x h/2 */
const GATE_K=1.15,FRIEND_K=1.15; /* the gates are drawn this much larger than rect/2; standing friends are drawn this much larger than seated figures */
const GOLD=0xF5C66A,LEAD=0x100B15,GREY=0x9A9CB0,TEAL=0x2F7470;
const DN=["bread","water","figs","olives","honey","fish","grapes","pie","goblet","tower"];
const DI={bread:["s","f"],water:["s","d"],figs:["s","f"],olives:["s","f"],honey:["p","f"],fish:["p","f"],grapes:["p","f"],pie:["g","f"],goblet:["g","d"],tower:["g","f"]}; /* class (simple, pleasant, grand), kind (food, drink) */
const BAG=["bread","water","figs","olives","water","bread","honey","fish","grapes","pie","goblet","tower"];
const KC=[0xA58BFF,0xFFB45A,0xFF7A92,0x9FC4E8],KP=[0,2,4,7]; /* moth kinds: gods, death, pain, lack: colours, bell pitches (semitones) */
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const snd=n=>{if(typeof sfx==="function")try{sfx("gd_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.gd_simple){
  Object.assign(SFX,{
  gd_simple:()=>{aArp([0,4,7],.06,{d:.55,v:.05,lp:2600});aNoise(.2,{type:"highpass",f:3000,to:5000,q:.5,a:.05,v:.02})}, /* warm chime + green leaf burst */
  gd_pleasant:()=>aArp([12,16],.06,{d:.35,v:.04,lp:3400}), /* lighter chime + small spark */
  gd_grand:()=>{aTone(AN(-14),.3,{to:AN(-19),v:.06,type:"triangle",lp:600});aNoise(.3,{type:"lowpass",f:700,to:300,q:.5,a:.08,v:.04})}, /* hollow clink + cloud puff */
  gd_full:()=>aTone(AN(2),.14,{v:.03,type:"triangle",lp:1200}),
  gd_no:()=>aTone(AN(-7),.12,{to:AN(-10),v:.035,type:"triangle",lp:700}), /* a dish comes back: soft dip, the dish slides to the stream */
  gd_wave:()=>aNoise(.3,{type:"bandpass",f:900,to:500,q:.8,a:.1,v:.035}), /* Epicurus waves it away */
  gd_pick:()=>aTone(AN(14),.05,{v:.03,type:"triangle",lp:2400}),
  gd_bought:()=>aTone(AN(-2),.2,{to:AN(-6),v:.04,lp:800}),
  gd_come:()=>aArp([7,12],.09,{d:.4,v:.04,lp:2400}), /* a friend appears at the gate */
  gd_sit:()=>{aTone(AN(9),.09,{to:AN(14),v:.05,type:"triangle",lp:2000});aTone(AN(12),.09,{to:AN(17),v:.05,type:"triangle",lp:2000,at:.12});aArp([0,7,12],.07,{d:.5,v:.03,lp:2400,at:.25})}, /* laugh + heart glow */
  gd_moth:()=>{aNoise(.5,{type:"bandpass",f:1400,to:2200,q:1.5,a:.2,v:.03});aTone(AN(-10),.4,{v:.025,type:"triangle",lp:500,at:.1})}, /* soft flutter, the guest clouds */
  gd_wrong:()=>aTone(AN(-5),.16,{to:AN(-9),v:.04,lp:700}),
  gd_shut:()=>{aTone(AN(-19),.5,{v:.06,type:"triangle",lp:500});aNoise(.2,{f:300,q:.8,v:.04})},
  gd_join:()=>aArp([0,4,7,12,16],.04,{d:1.8,v:.045,lp:2800}), /* the four lanterns join: a chord */
  gd_fin:()=>aArp([0,7,12,19],.14,{d:1.6,v:.05,lp:2800})});
  for(let i=0;i<4;i++)SFX["gd_cure"+i]=()=>{aTone(AN(KP[i]+12),1.6,{v:.06,type:"triangle",lp:2400});aTone(AN(KP[i]+24),.9,{v:.02,lp:3000})}; /* bell at the lantern's pitch */
  if(typeof GAP!=="undefined"){GAP.gd_pick=.06;GAP.gd_no=.1;GAP.gd_moth=.8}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
function mkP(s,kind,slot,idx){const p={id:++s.pid,kind,slot,idx,want:null,wantT:1+rnd(s)*2.2+slot*.3,lastP:-99,cloudT:0,smile:0,eat:0,wave:0,alone:0,lonely:false,fear:-1,cheer:0,sitT:0};s.pp.push(p);s.occ[slot]=p;return p}
function setStage(s,n){s.st=n;s.stT=0;s.calm=0;s.out=null;s.dishes=[];s.spT=.5;s.hold=null;s.pp=[];s.occ=[null,null,null,null,null];s.fr=[];s.frN=0;s.frS=0;s.gateK=n===2?1:0;
  s.moth=null;s.cured=0;s.lit=[0,0,0,0];s.lastCure=0;s.join0=-1;s.joinK=0;s.mq=[0,1,2,3];s.lo=[0,1,2,3];s.cur={z:3,i:0};s.bag=0;s.fx=[];
  if(n===0){mkP(s,"guest",1,0);mkP(s,"epi",2,0);mkP(s,"guest",3,1)}
  else if(n===1){mkP(s,"guest",0,2);mkP(s,"epi",2,0);mkP(s,"guest",4,3)}
  else{mkP(s,"guest",0,0);mkP(s,"guest",1,1);mkP(s,"epi",2,0);mkP(s,"guest",3,2);mkP(s,"guest",4,3);
    for(let i=3;i>0;i--){let j=(rnd(s)*(i+1))|0,t=s.mq[i];s.mq[i]=s.mq[j];s.mq[j]=t;j=(rnd(s)*(i+1))|0;t=s.lo[i];s.lo[i]=s.lo[j];s.lo[j]=t}}
  for(let i=0;i<4;i++)spawnDish(s,40+i*85);s.spT=SPAWN*.6}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
function spawnDish(s,x){let n=BAG[(rnd(s)*BAG.length)|0];if(s.dishes.length&&s.dishes[s.dishes.length-1].n===n)n=BAG[(rnd(s)*BAG.length)|0];s.dishes.push({id:++s.did,n,x:x==null?STR_X0:x,held:false,sq:0})}
const mistake=s=>{if(++s.mist%TRYS===0&&typeof miniTry==="function")miniTry()};
const calmAdd=(s,v)=>{s.calm=cl(s.calm+v,0,100)};
function seatAt(x,y){if(y<SEAT_ZONE[0]||y>SEAT_ZONE[1])return -1;let b=-1,bd=1e9;for(let i=0;i<5;i++){const d=Math.abs(x-SEATX[i]);if(d<bd&&d<=SEAT_ZONE[2]){bd=d;b=i}}return b}
function lanAt(x,y){if(y<LAN_ZONE[0]||y>LAN_ZONE[1])return -1;for(let i=0;i<4;i++)if(Math.abs(x-LAN[i][0])<=LAN_ZONE[2])return i;return -1}
const dishList=s=>{const a=s.dishes.filter(d=>!d.held&&d.x>8&&d.x<352);a.sort((p,q)=>p.x-q.x);return a};
const friendList=s=>s.fr.filter(f=>f.st==="wait");
/* serve dish d to person p: true = the dish is taken, false = it goes back to the stream */
function serve(s,p,d){const D=DI[d.n],cx=SEATX[p.slot],cy=SEAT_Y-60;
  if(p.kind==="epi"&&D[0]==="g"){p.wave=1.1;snd("wave");s.fx.push(["wave",cx,cy]);return false}
  if(p.lonely){ /* food does not fill an empty chair */
    s.bought++;mistake(s);snd("bought");s.fx.push(["bought",cx,cy]);
    if(D[0]==="g"){p.cloudT=CLOUD_T;s.empty++;snd("grand");s.fx.push(["g",cx,cy])}return true}
  if(p.want!==D[1]){snd("no");s.fx.push(["no",cx,cy]);return false}
  p.eat=.7;
  if(D[0]==="s"){calmAdd(s,10);p.want=null;p.wantT=SAT[s.st];p.smile=1.2;snd("simple");s.fx.push(["s",cx,cy])}
  else if(D[0]==="p"){p.want=null;p.wantT=SAT[s.st];
    if(s.t-p.lastP<PLEASANT_CAP){snd("full");s.fx.push(["full",cx,cy])}else{calmAdd(s,4);p.lastP=s.t;p.smile=.8;snd("pleasant");s.fx.push(["p",cx,cy])}}
  else{p.cloudT=CLOUD_T;s.empty++;mistake(s);p.want=null;p.wantT=WANT_MORE;snd("grand");s.fx.push(["g",cx,cy])}
  return true}
function sitFriend(s,f,slot){const p=mkP(s,"friend",slot,f.k);p.sitT=.45;p.f=f;f.st="seat";f.slot=slot;f.p=p;s.frS++;f.tSeat=s.stT;let ch=0;
  for(const q of [s.occ[slot-1],s.occ[slot+1]])if(q&&q.lonely){q.lonely=false;q.alone=0;q.cheer=1.2;q.smile=2;ch++}
  if(ch)calmAdd(s,15+5*ch);snd("sit");s.fx.push(["sit",SEATX[slot],SEAT_Y-70])}
/* where the held thing is dropped: x,y = its centre */
function release(s,x,y){const h=s.hold;if(!h)return;s.hold=null;
  if(h.k==="dish"){const d=h.o,i=seatAt(x,y),p=i>=0?s.occ[i]:null;d.held=false;
    if(p&&serve(s,p,d))s.dishes.splice(s.dishes.indexOf(d),1);else{d.x=cl(d.x,16,344);s.fx.push(["ret",d.x,STR_Y])}}
  else if(h.k==="friend"){const f=h.o,i=seatAt(x,y);if(i>=0&&!s.occ[i])sitFriend(s,f,i);else{f.st="wait";snd("no")}}
  else{const m=h.o,i=lanAt(x,y);
    if(i>=0&&s.lo[i]===m.k){s.cured++;m.st="fly";m.t=0;m.x0=m.x;m.y0=m.y;m.li=i;if(m.p){m.p.fear=-1;m.p.smile=2.6}calmAdd(s,12);s.lit[m.k]=1;snd("cure"+m.k);s.fx.push(["cure",LAN[i][0],LAN[i][1],m.k]);
      if(s.cured===4){s.join0=s.stT;snd("join")}}
    else{if(i>=0){s.wrong++;mistake(s);snd("wrong")}m.st="back";m.t=0;m.x0=m.x;m.y0=m.y}}}
function pick(s,x,y){
  const m=s.moth;if(m&&m.st==="hover"&&Math.abs(x-m.x)<=30&&Math.abs(y-m.y)<=30){m.st="held";return{k:"moth",o:m,x:m.x,y:m.y}}
  for(const f of s.fr)if(f.st==="wait"&&Math.abs(x-f.x)<=28&&y>=f.y-96&&y<=f.y+8){f.st="held";return{k:"friend",o:f,x:f.x,y:f.y-FR_H}}
  let b=null,bd=1e9;for(const d of s.dishes){if(d.held||d.x<-4||d.x>364)continue;const dx=Math.abs(x-d.x),dy=Math.abs(y-(STR_Y+DISH_C));if(dx<=HIT[0]&&dy<=HIT[1]&&dx+dy<bd){bd=dx+dy;b=d}}
  if(b){b.held=true;return{k:"dish",o:b,x:b.x,y:STR_Y+DISH_C}}return null}
function startHold(s,h,sticky,key){h.sticky=sticky;h.key=key;h.t0=s.t;h.mv=0;s.hold=h;snd("pick");s.fx.push(["pick",h.x,h.y])}
function cancel(s){const h=s.hold;if(!h)return;s.hold=null;
  if(h.k==="dish"){h.o.held=false;h.o.x=cl(h.o.x,16,344)}else if(h.k==="friend")h.o.st="wait";else h.o.st="hover";snd("no")}
/* keyboard cursor: zones 0 lanterns, 1 gate, 2 table, 3 stream */
const zones=s=>s.st===2?[0,2,3]:s.st===1?[1,2,3]:[2,3];
function curXY(s){const c=s.cur;
  if(c.z===0){const i=cl(c.i,0,3);return[LAN[i][0],LAN[i][1]]}
  if(c.z===1){const l=friendList(s),f=l[cl(c.i,0,Math.max(0,l.length-1))];return f?[f.x,f.y-FR_H]:[GATE[0],GATE[1]+30]}
  if(c.z===2){const i=cl(c.i,0,4);return[SEATX[i],420]}
  const l=dishList(s),d=l[cl(c.i,0,Math.max(0,l.length-1))];return d?[d.x,STR_Y+DISH_C]:[180,STR_Y+DISH_C]}
function curMove(s,dz,di){const c=s.cur,zs=zones(s);if(dz){let k=zs.indexOf(c.z);if(k<0)k=zs.length-1;k=cl(k+dz,0,zs.length-1);c.z=zs[k];c.i=c.z===2?2:0}
  if(di){const n=c.z===0?4:c.z===2?5:c.z===1?friendList(s).length:dishList(s).length;c.i=cl(c.i+di,0,Math.max(0,n-1))}
  if(s.hold&&s.hold.key){const p=curXY(s);s.hold.x=p[0];s.hold.y=p[1]}}
function keyA(s){if(s.hold){const p=curXY(s);if(s.cur.z===3){cancel(s);return}release(s,p[0],p[1]);return}
  const p=curXY(s),c=s.cur;
  if(c.z===3){const l=dishList(s),d=l[cl(c.i,0,Math.max(0,l.length-1))];if(d){d.held=true;startHold(s,{k:"dish",o:d,x:d.x,y:STR_Y+DISH_C},false,true)}}
  else if(c.z===1){const l=friendList(s),f=l[cl(c.i,0,Math.max(0,l.length-1))];if(f){f.st="held";startHold(s,{k:"friend",o:f,x:f.x,y:f.y-FR_H},false,true)}}
  else if(c.z===2){const m=s.moth;if(m&&m.st==="hover"&&m.slot===cl(c.i,0,4)){m.st="held";startHold(s,{k:"moth",o:m,x:m.x,y:m.y},false,true)}}}
function input(s,inp){
  for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;
    if(s.hold&&s.hold.sticky){const h=s.hold;if(seatAt(tp.x,tp.y)>=0||lanAt(tp.x,tp.y)>=0)release(s,tp.x,tp.y);else cancel(s);continue}
    if(!s.hold){const h=pick(s,tp.x,tp.y);if(h)startHold(s,h,!inp.down,false)}}
  if(inp.aTap)keyA(s);if(inp.bTap)cancel(s);
  if(inp.uTap)curMove(s,-1,0);if(inp.dTap)curMove(s,1,0);if(inp.lTap)curMove(s,0,-1);if(inp.rTap)curMove(s,0,1);
  const h=s.hold;
  if(h&&!h.sticky&&!h.key){
    if(inp.down){const nx=inp.down.x,ny=inp.down.y-LIFT;h.mv+=Math.abs(nx-h.x)+Math.abs(ny-h.y);h.x=nx;h.y=ny}
    else if(s.t-h.t0<.3&&h.mv<14){h.sticky=true;const o=h.o;if(h.k==="dish"){h.x=o.x;h.y=STR_Y+DISH_C}} /* a quick tap: pick up, then tap the guest */
    else release(s,h.x,h.y)}}
/* the one thing per stage that ends it */
function stepStage(s,dt){
  for(const d of s.dishes)if(!d.held){d.x+=STR_V*dt;d.sq=Math.max(0,d.sq-dt)}
  s.dishes=s.dishes.filter(d=>d.held||d.x<STR_X1);
  s.spT-=dt;if(s.spT<=0){s.spT+=SPAWN;spawnDish(s)}
  let pairs=0;
  for(const p of s.pp){p.smile=Math.max(0,p.smile-dt);p.eat=Math.max(0,p.eat-dt);p.wave=Math.max(0,p.wave-dt);p.cheer=Math.max(0,p.cheer-dt);p.sitT=Math.max(0,p.sitT-dt);
    if(p.want===null&&!p.lonely){p.wantT-=dt;if(p.wantT<=0)p.want=rnd(s)<.34?"d":"f"}
    if(p.cloudT>0){p.cloudT-=dt;calmAdd(s,-CLOUD_DR*dt)}
    if(s.st===1&&p.kind==="guest"&&!p.lonely){const nb=s.occ[p.slot-1]||s.occ[p.slot+1];if(nb)p.alone=0;else if((p.alone+=dt)>=ALONE_T){p.lonely=true;p.want=null}}}
  if(s.st===1){for(let i=0;i<4;i++){const a=s.occ[i],b=s.occ[i+1];if(a&&b&&(a.kind==="friend"||b.kind==="friend"))pairs++}calmAdd(s,pairs*PAIR*dt);
    if(s.frN<2){const f0=s.fr[0];if(s.frN===0?s.stT>=FR0:(f0.st==="seat"&&s.stT-f0.tSeat>=FR_GAP)){const k=s.frN++;s.fr.push({id:++s.did,k,st:"come",t:0,x:FW[k][0],y:FW[k][1]});snd("come");s.fx.push(["come",GATE[0],GATE[1]-40])}}
    for(const f of s.fr){if(f.st==="come"){f.t+=dt;if(f.t>=1.2)f.st="wait"}}}
  if(s.st===2)stepMoth(s,dt);
  if(s.join0>=0)s.joinK=Math.min(1,(s.stT-s.join0)/2.4);
}
function stepMoth(s,dt){const m=s.moth;
  if(!m){if(s.cured<4&&s.stT>=MOTH0&&s.stT-s.lastCure>=MOTH_GAP&&s.calm>=MC[s.cured]){const k=s.mq[s.cured],cand=[0,1,3,4];let sl=cand[(rnd(s)*4)|0];if(sl===s.lastSlot)sl=cand[(cand.indexOf(sl)+1)%4];s.lastSlot=sl;
      const p=s.occ[sl];s.moth={k,slot:sl,p,st:"come",t:0,x:sl<2?-24:384,y:150,x0:sl<2?-24:384,y0:150};snd("moth");s.fx.push(["mothin",SEATX[sl],MOTH_Y])}return}
  m.t+=dt;
  if(m.st==="come"){const k=Math.min(1,m.t/1.6),e=eo(k);m.x=lerp(m.x0,SEATX[m.slot],e);m.y=lerp(m.y0,MOTH_Y,e);if(k>=1){m.st="hover";m.p.fear=m.k;m.x=SEATX[m.slot];m.y=MOTH_Y}}
  else if(m.st==="back"){const k=Math.min(1,m.t/.5),e=eio(k);m.x=lerp(m.x0,SEATX[m.slot],e);m.y=lerp(m.y0,MOTH_Y,e);if(k>=1)m.st="hover"}
  else if(m.st==="fly"){const k=Math.min(1,m.t/.75),e=eio(k);m.x=lerp(m.x0,LAN[m.li][0],e);m.y=lerp(m.y0,LAN[m.li][1],e);if(k>=1){s.moth=null;s.lastCure=s.stT}}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="bread"){if(o.t>=2){goStage(s,1);return}}
  else if(o.k==="gate"){s.gateK=cl((o.t-.5)/.9,0,1);if(o.t>=.5&&!o.snd){o.snd=1;snd("shut")}if(o.t>=2.4){goStage(s,2);return}}
  else if(o.k==="tab"){if(o.t>=.9&&!o.snd){o.snd=1;snd("fin")}if(o.t>=3)return"win"}}
function beginOut(s,k){s.out={k,t:0};if(s.hold)cancel(s);s.hold=null;for(const p of s.pp)if(p.kind==="epi")p.cheer=2}
function rate(s){return s.empty===0&&s.bought===0&&s.wrong<=1?3:s.empty<=2&&s.bought<=1?2:1}

PAINT.game({id:"garden",who:"epicurus",land:"l2",title:"The Garden Table",
  setup:["Everything floating by is on offer. Not all of it is worth having.","Bread and water fill you up. The fancy stuff just makes you want more."],
  how:"Drag a dish onto a guest who needs it. Keep the table calm.",
  goal:"Give each guest what they truly need, and keep the table calm.",
  ctl:"Drag dishes to guests, friends to seats, and moths to their lanterns (arrows, Z to pick up, X to cancel).",
  stages:["Bread and Water","The Garden’s Gate","The Four-Part Cure"],
  lines:[null,"No dish can fill an empty chair. Bring your friends to the table.","Four fears keep people from peace. Each one has a cure. Name it, and it flies off."],
  win:"The calmest table, not the fullest. That’s the whole secret.",
  walk:["Take the bread and water. They’re still the best meal I know.","Take the gate. Friends were always welcome in my garden.","Take the tablet. Four cures, small enough to remember."],
  fl:["You kept the table calm.","Simple food, and a friend when one was needed.","Nothing grand, nothing bought, and every fear named at its own lantern."],
  flNext:["Keep the grand dishes off the table, and bring a friend to a lonely guest.","Serve what is asked, and put each moth at its own lantern."],
  pad:true,ab:true,bloomT:3,art:ART,
  init(s){Object.assign(s,{empty:0,bought:0,wrong:0,mist:0,seed:4217,pid:0,did:0,t:s.t||0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    if(!s.out)input(s,inp);
    if(!s.out){stepStage(s,dt);
      if(s.calm>=100){if(s.st===0)beginOut(s,"bread");else if(s.st===1&&s.frS>=2)beginOut(s,"gate");else if(s.st===2&&s.cured>=4)beginOut(s,"tab")}}
    else{for(const d of s.dishes)if(!d.held)d.x+=STR_V*dt;if(s.moth)stepMoth(s,dt);const p=s.pp;for(const q of p){q.smile=Math.max(0,q.smile-dt);q.cheer=Math.max(0,q.cheer-dt);q.cloudT=Math.max(0,q.cloudT-dt*3)}
      if(s.join0>=0)s.joinK=Math.min(1,(s.stT-s.join0)/2.4);
      const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  rate,
  /* auto: serves simple dishes that guests ask for, seats friends beside lonely guests, puts each moth at its lantern; drags with real inputs */
  auto(s,inp){if(s.out){s.au=null;return}const A=s.au||(s.au={m:null,n:0,cool:0});
    if(A.m){const m=A.m;m.n++;const N=s.autoN||10;
      if(m.n===1){P.autoDrag(inp,m.from,m.to,0);inp.tap={x:m.from.x,y:m.from.y};inp.taps=[{x:m.from.x,y:m.from.y}]}
      else if(m.n<=N)P.autoDrag(inp,m.from,m.to,m.n/N);
      else if(m.n===N+1)P.autoDrag(inp,m.from,m.to,1);
      else{P.autoDrag(inp,m.from,m.to,1.5);A.m=null;A.cool=s.autoCool==null?4:s.autoCool}return}
    if(A.cool>0){A.cool--;return}
    const go=(fx,fy,tx,ty)=>{A.m={from:{x:fx,y:fy},to:{x:tx,y:ty+LIFT},n:0}};
    const m=s.moth;if(m&&m.st==="hover"){const i=s.lo.indexOf(m.k);go(m.x,m.y,LAN[i][0],LAN[i][1]);return}
    if(s.st===1)for(const f of s.fr)if(f.st==="wait"){for(let i=0;i<5;i++){if(s.occ[i])continue;const l=s.occ[i-1],r=s.occ[i+1];if(l&&l.lonely||r&&r.lonely){go(f.x,f.y-FR_H,SEATX[i],420);return}}}
    if(s.hold)return;
    for(const p of s.pp){if(p.lonely||p.want===null||p.sitT>0||p.alone>ALONE_T-2.5)continue;
      for(const d of s.dishes){if(d.held||d.x<50||d.x>310)continue;const D=DI[d.n];if(D[0]==="s"&&D[1]===p.want){go(d.x,STR_Y+DISH_C,SEATX[p.slot],420);return}}}},

  /* ---------- view ---------- */
  build(s){const V={T:{},stg:null,bst:-1,pv:{},fv:{},hs:[],pool:[]};s.V=V;
    V.scene=P.scene({land:"l2",layers:[{key:"back",depth:0}],fallback:{sky:["#2a3558","#e9a77a"]}});
    if(!P.tex("back"))V.scene.setLayer("back",P.make("gd-back",234,416,paintBack));
    for(const L of V.scene.layers){const n=L.node;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3]}
    V.grade=P.grade&&P.grade("l2");P.vignette&&P.vignette({strength:.4});V.bloom=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:300,y:120,r:240,color:0xFFD9A0,intensity:.3,flicker:.2});V.tl=P.light({x:180,y:430,r:150,color:0xFFC878,intensity:.3,flicker:.3});
    V.root=new PIXI.Container();V.root.sortableChildren=true;V.root.zIndex=10;P.world.addChild(V.root);
    V.table=spr(V,"table",{x:TABLE[0],y:TABLE[1],ax:.5,ay:0,parent:V.root,z:20,w:TABLE[2],h:TABLE[3]});
    V.dc=new PIXI.Container();V.dc.zIndex=30;V.dc.sortableChildren=true;V.root.addChild(V.dc);
    for(let i=0;i<POOL;i++){const c=new PIXI.Container(),r=spr(V,"raft",{x:0,y:0,parent:c}),d=spr(V,"bread",{x:0,y:-6,ay:1,parent:c,z:2});c.visible=false;V.dc.addChild(c);V.pool.push({c,r,d,n:"bread"})}
    V.top=new PIXI.Container();V.top.zIndex=40;V.top.sortableChildren=true;V.root.addChild(V.top);
    V.gb=new PIXI.Graphics();V.gb.zIndex=5;V.top.addChild(V.gb);V.gx=new PIXI.Graphics();V.gx.zIndex=60;V.top.addChild(V.gx);
    V.clouds=[0,1,2,3,4].map(i=>spr(V,"cloud"+(i%2),{x:0,y:0,parent:V.top,z:6,alpha:0}));
    V.moths=[0,1,2,3].map(k=>spr(V,"moth"+k,{x:0,y:0,parent:V.top,z:30,alpha:0}));
    V.held=spr(V,"bread",{x:0,y:0,parent:V.top,z:50,alpha:0});V.cursor=new PIXI.Graphics();V.cursor.zIndex=70;V.top.addChild(V.cursor);
    V.ring=new PIXI.Graphics();P.ui.addChild(V.ring);V.ring.zIndex=20;
    V.ml=[0,1,2,3].map(k=>P.light({r:34,color:KC[k],intensity:0}));V.ll=[0,1,2,3].map(k=>P.light({r:60,color:KC[k],intensity:0}));V.jl=P.light({x:JOIN[0],y:JOIN[1],r:160,color:0xFFE3A0,intensity:0});
    V.hint=new PIXI.Graphics();V.hint.zIndex=4;V.top.addChild(V.hint);V.ob=spr(V,"bread",{parent:V.top,z:58,alpha:0});V.ow=spr(V,"water",{parent:V.top,z:58,alpha:0});V.gl=P.light({x:GATE[0],y:GATE[1]-40,r:90,color:0xFFE3A0,intensity:0});
    V.plate=P.sprite(P.tex("plate")||P.make("gd-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:CAM[0],tx:CAM[0],y:CAM[1],ty:CAM[1],k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm;
    if(V.bst!==s.st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){killOld(V)}}V.stg.alpha=V.old?k:1;
    viewDishes(s,V,t,rm);viewPeople(s,V,t,rm);viewGate(s,V,t,rm);viewMoths(s,V,t,rm);viewOut(s,V,t,rm);viewHud(s,V,t,rm);
    for(const e of s.fx)fxEvent(V,e,rm);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;V.bloomOn=true;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
/* atlas sprite (game size = rect / 2) or a code-painted stand-in */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex(r[0],r.slice(1)):null;if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const r=R[n]||["",0,0,80,80],q=P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:o.w||r[3]/2,h:o.h||r[4]/2,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint});return q}
/* size a sprite to its rect (game size = rect / 2) times k, keeping the art aspect */
function fit(q,n,k){const r=R[n];q.width=r[3]/2*k;q.height=r[4]/2*k}
function killOld(V){if(V.old){V.old.destroy({children:true});V.old=null}for(const h of V.oh||[])try{h.destroy()}catch(e){}V.oh=[]}
const PAL=[{cloak:"#4F8E88",skin:"#E0C3A4",trim:"#2F5E5A"},{cloak:"#C79A4B",skin:"#D9B896",trim:"#8A6422"},{cloak:"#7A4A6C",skin:"#E3CDB4",trim:"#4F2A47"},{cloak:"#E9DEC4",skin:"#D6B48E",trim:"#B7A67C"}];
const FPAL=[{cloak:"#C97B6A",skin:"#E3C3A4",trim:"#8A4A3E"},{cloak:"#6C86B0",skin:"#D9B896",trim:"#3F5478"}];
function mkView(V,p){let h;const hs=V.hs;
  if(p.kind==="epi")h=P.frames({tex:"epi",cols:4,rows:1,count:4,fps:6,anchor:[.5,.99],clips:{idle:[0,0],eat:[1,1],wave:[2,2],cup:[3,3]},style:{kind:"thinker",height:98,palette:{cloak:"#E8E2D0",skin:"#E3CDB4",trim:"#C9C2B0"}}},{x:SEATX[p.slot],y:SEAT_Y,scale:P.tex("epi")?EPI_SC:1,parent:V.stg});
  else h=P.frames({tex:"ppl",cols:4,rows:2,count:8,fps:6,anchor:[.5,.99],clips:{idle:[p.idx,p.idx],seat0:[5,5],seat1:[7,7],stand0:[4,4],stand1:[6,6]},style:{kind:"thinker",height:84,palette:p.kind==="friend"?FPAL[p.idx]:PAL[p.idx%4]}},{x:SEATX[p.slot],y:SEAT_Y,scale:P.tex("ppl")?PPL_SC:1,parent:V.stg});
  h.c.zIndex=p.slot+1;hs.push(h);return h}
function setPose(h,n,art){if(h.kind==="frames")h.play(n);else h.play(n==="wave"||n==="cup"?"reach":"idle")}
function buildStage(s,V){if(V.old)killOld(V);V.old=V.stg;V.oh=V.hs;V.hs=[];V.pv={};V.fv={};V.bst=s.st;
  const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;V.root.addChild(C);
  V.gO=spr(V,"gate-open",{x:GATE[0],y:GATE[1],ax:.5,ay:1,parent:C,z:0,w:R["gate-open"][3]/2*GATE_K,h:R["gate-open"][4]/2*GATE_K});V.gS=spr(V,"gate-shut",{x:GATE[0],y:GATE[1],ax:.5,ay:1,parent:C,z:0,alpha:0,w:R["gate-shut"][3]/2*GATE_K,h:R["gate-shut"][4]/2*GATE_K});
  V.lan=[0,1,2,3].map(i=>spr(V,"lan"+s.lo[i],{x:LAN[i][0],y:LAN[i][1],parent:C,z:1,alpha:s.st===2?1:0}));
  V.tab=null}
function viewDishes(s,V,t,rm){let n=0;const ds=s.dishes;
  for(let i=0;i<ds.length&&n<POOL;i++){const d=ds[i];if(d.held)continue;const q=V.pool[n++];q.c.visible=true;if(q.n!==d.n){q.n=d.n;q.d.texture=tex(V,d.n);fit(q.d,d.n,1)}
    const bob=rm?0:Math.sin(t/600+d.x*.04)*1.6;q.c.position.set(d.x,STR_Y+bob);q.d.alpha=1;q.c.alpha=cl((d.x-STR_X0)/30,0,1)*cl((STR_X1-d.x)/30,0,1);q.c.scale.set(1)}
  for(let i=n;i<POOL;i++)V.pool[i].c.visible=false;
  const h=s.hold,hd=V.held;if(h&&h.k==="dish"){const d=h.o;if(hd._n!==d.n){hd._n=d.n;hd.texture=tex(V,d.n)}fit(hd,d.n,1.15);hd.alpha=1;hd.position.set(h.x,h.y+R[d.n][4]/4*0)}else hd.alpha=0}
function viewPeople(s,V,t,rm){const gb=V.gb;gb.clear();let ci=0;
  for(const p of s.pp){const fr=p.kind==="friend";let h=fr?(p.f&&V.fv[p.f.id]):(V.pv[p.id]||(V.pv[p.id]=mkView(V,p)));
    const x=SEATX[p.slot],ep=p.kind==="epi";let pose="idle";if(p.wave>0)pose="wave";else if(p.cheer>0&&ep||s.out&&ep)pose="cup";else if(p.eat>0)pose="eat";
    const bad=(p.cloudT>0&&!V.bloomOn)||p.fear>=0||p.lonely;
    if(h){if(!fr){setPose(h,pose);h.c.position.set(x,SEAT_Y+(rm?0:p.eat>0?Math.sin(p.eat*9)*1.2:0))}h.set({tint:bad?0xB4B8CC:p.smile>0||V.bloomOn?0xFFEBCF:0xFFFFFF})}
    const top=ep?HEAD_Y[0]:HEAD_Y[1];
    if(p.cloudT>0&&!V.bloomOn&&ci<5){const c=V.clouds[ci++];c.position.set(x,top-14+(rm?0:Math.sin(t/500+p.slot)*2));c.alpha=Math.min(1,p.cloudT/2)*.9;c.width=70;c.height=70*c.texture.height/c.texture.width}
    if(p.lonely)bubble(gb,x,ep?BUB_Y-6:BUB_Y,2,t,rm);else if(p.want&&p.fear<0&&!s.out)bubble(gb,x,ep?BUB_Y-6:BUB_Y,p.want==="d"?1:0,t,rm);
    if(p.smile>0&&!rm&&p.kind!=="epi"){gb.circle(x,top-10,3).fill({color:GOLD,alpha:Math.min(1,p.smile)*.7})}}
  for(let i=ci;i<5;i++)V.clouds[i].alpha=0;
  for(const f of s.fr){let h=V.fv[f.id];if(!h){h=V.fv[f.id]=P.frames({tex:"ppl",cols:4,rows:2,count:8,fps:6,anchor:[.5,.99],clips:{idle:[4+f.k*2,4+f.k*2],seat:[5+f.k*2,5+f.k*2]},style:{kind:"thinker",height:92,palette:FPAL[f.k]}},{x:f.x,y:f.y,scale:P.tex("ppl")?PPL_SC:1,parent:V.stg});V.hs.push(h)}
    let x=f.x,y=f.y,a=1;
    if(f.st==="come"){const k=eo(Math.min(1,f.t/1.2));x=lerp(GATE[0],f.x,k);y=lerp(GATE[1]+8,f.y,k);a=Math.min(1,f.t/.4)}
    else if(f.st==="held"){x=s.hold?s.hold.x:f.x;y=(s.hold?s.hold.y:f.y)+FR_H}
    else if(f.st==="seat"){const p=f.p,k=1-p.sitT/.45;x=lerp(f.x,SEATX[f.slot],eio(k));y=lerp(f.y,SEAT_Y,eio(k))-(rm?0:22*Math.sin(Math.PI*k))}
    h.c.position.set(x,y);h.c.alpha=a;h.c.zIndex=f.st==="seat"?f.slot+1:30;if(f.st==="seat"&&f.p.sitT<=0){setPose(h,"seat");h.c.zIndex=f.slot+1}else if(h.kind==="frames")h.play("idle");
    const fk=(P.tex("ppl")?PPL_SC:1)*(f.st==="seat"&&f.p.sitT<=0?1:FRIEND_K);h.c.scale.set(f.st==="held"?fk*1.06:fk)}}
function viewGate(s,V,t,rm){const sh=V.bloomOn?0:s.gateK;V.gS.alpha=sh;V.gO.alpha=1-sh}
function viewMoths(s,V,t,rm){const g=V.gx;g.clear();const cur=V.cursor;cur.clear();
  if(s.st===2){const jk=eio(s.joinK);
    for(let i=0;i<4;i++){const kind=s.lo[i],L=LAN[i],lx=lerp(L[0],JOIN[0]+(i-1.5)*10,jk),ly=lerp(L[1],JOIN[1],jk),lit=s.lit[kind];const q=V.lan[i];q.position.set(lx,ly);q.alpha=1;if(!q.bs){q.bs=q.scale.x;q.bt=q.scale.y}q.scale.set(q.bs*(1-.35*jk),q.bt*(1-.35*jk));
      g.moveTo(lx,34).lineTo(lx,ly-34).stroke({width:1.6,color:LEAD,alpha:.7*(1-jk)});drawMark(g,kind,lx,ly+2,10,KC[kind],.55+.45*lit);
      V.ll[i].set({x:lx,y:ly,intensity:(.62*lit)*(1-.4*jk),r:70+60*jk})}
    V.jl.set({intensity:.9*jk,r:150+90*s.joinK});
    for(let k=0;k<4;k++){const mo=V.moths[k],m=s.moth;if(m&&m.k===k){let x=m.x,y=m.y;if(m.st==="held"&&s.hold){x=s.hold.x;y=s.hold.y}
        const fl=rm?1:.78+.22*Math.sin(t/55+k);mo.position.set(x,y+(rm||m.st==="held"?0:Math.sin(t/260)*3));mo.alpha=m.st==="fly"?Math.max(0,1-m.t/.75):1;mo.width=48*fl;mo.height=32;
        drawMark(g,k,x,y+1,8,0x2A1E3A,.9);V.ml[k].set({x,y,intensity:m.st==="fly"?.9*(1-m.t/.75):.5,r:m.st==="held"?44:34})}
      else{mo.alpha=0;V.ml[k].set({intensity:0})}}}
  else{for(let k=0;k<4;k++){V.moths[k].alpha=0;V.ml[k].set({intensity:0})}for(let i=0;i<4;i++){V.ll[i].set({intensity:0});V.lan[i].alpha=0}V.jl.set({intensity:0})}
  /* pad cursor: a gold ring on the zone's target; a hint ring on the drop targets while something is held */
  if(!s.out){const c=curXY(s),r=s.hold?30:26;cur.circle(c[0],c[1],r).stroke({width:4,color:LEAD,alpha:.5});cur.circle(c[0],c[1],r).stroke({width:2,color:GOLD,alpha:.9});
    if(s.hold&&s.hold.key)cur.circle(c[0],c[1],r+5).stroke({width:1.5,color:0xFFF4D6,alpha:.5+(rm?0:.3*Math.sin(t/200))})}
  const hn=V.hint;hn.clear();const h=s.hold;
  if(h&&!s.out){const a=.35+(rm?0:.2*Math.sin(t/260));
    if(h.k==="dish")for(const p of s.pp){if(p.kind==="epi"&&DI[h.o.n][0]==="g")continue;hn.roundRect(SEATX[p.slot]-27,top(p)-6,54,SEAT_Y-top(p)-18,12).stroke({width:2.5,color:GOLD,alpha:a})}
    else if(h.k==="friend"){for(let i=0;i<5;i++)if(!s.occ[i])hn.roundRect(SEATX[i]-26,HEAD_Y[1]-6,52,84,12).stroke({width:2.5,color:GOLD,alpha:a})}
    else for(let i=0;i<4;i++)hn.circle(LAN[i][0],LAN[i][1],38).stroke({width:2,color:GOLD,alpha:a*.8})}}
const top=p=>p.kind==="epi"?HEAD_Y[0]:HEAD_Y[1];
/* each stage's artifact shows in its outro: bread and a cup rise over the table; the gate shuts in a glow; a tablet rises out of the joined light */
function viewOut(s,V,t,rm){const o=s.out,ob=V.ob,ow=V.ow;let a=0;
  if(o&&o.k==="bread"){const k=eio(Math.min(1,o.t/1.5));a=Math.min(1,o.t/.4)*(o.t>1.7?Math.max(0,1-(o.t-1.7)/.3):1);const y=lerp(410,320,rm?1:k),sc=1+.5*k;
    ob.position.set(lerp(150,156,k),y);ow.position.set(lerp(210,204,k),y);fit(ob,"bread",sc);fit(ow,"water",sc)}
  ob.alpha=ow.alpha=a;V.gl.set({intensity:o&&o.k==="gate"?.8*Math.sin(Math.PI*cl((o.t-.4)/1.8,0,1)):0});
  if(o&&o.k==="tab"&&s.st===2){const k=eio(Math.min(1,(o.t-.2)/1.6)),g=V.gx,x=JOIN[0],y=lerp(JOIN[1]+30,JOIN[1]-8,rm?1:k);g.roundRect(x-21,y-27,42,54,6).fill({color:0xD8CBB0,alpha:k}).stroke({width:2.5,color:LEAD,alpha:k});
    for(let i=0;i<4;i++)drawMark(g,i,x,y-19+i*13,4.6,KC[i],k)}}
function viewHud(s,V,t,rm){const g=V.ring,[cx,cy,r]=RING,k=s.calm/100;g.clear();
  g.circle(cx,cy,r).stroke({width:9,color:LEAD,alpha:.55});g.circle(cx,cy,r).fill({color:0xEDE6DA,alpha:.18});
  if(k>.002){const a0=-Math.PI/2,a1=a0+Math.PI*2*Math.min(.9999,k);g.moveTo(cx+Math.cos(a0)*r,cy+Math.sin(a0)*r).arc(cx,cy,r,a0,a1).stroke({width:9,color:LEAD,cap:"round"});
    g.moveTo(cx+Math.cos(a0)*r,cy+Math.sin(a0)*r).arc(cx,cy,r,a0,a1).stroke({width:5,color:k>=1?0xFFF4D6:GOLD,cap:"round"})}
  g.circle(cx,cy,r-8).fill({color:GOLD,alpha:.1+.5*k*k})}
/* a bubble over a head: 0 food (bread), 1 drink (cup), 2 lonely (a grey cloud) */
function bubble(g,x,y,k,t,rm){const bob=rm?0:Math.sin(t/700+x)*1.5;y+=bob;
  if(k===2){for(const [dx,dy,r] of [[-9,2,9],[0,-4,11],[9,2,9],[0,4,9]])g.circle(x+dx,y+dy,r).fill({color:0x8E93A8,alpha:.95});g.circle(x,y,20).stroke({width:0,color:LEAD});g.moveTo(x-5,y+7).lineTo(x-7,y+13).moveTo(x+4,y+7).lineTo(x+2,y+13).stroke({width:2,color:0xCFD6E8,alpha:.9,cap:"round"});return}
  g.circle(x,y,20).fill({color:LEAD,alpha:.35});g.circle(x,y,18).fill({color:0xFFF8E6,alpha:.92}).stroke({width:3,color:k?TEAL:GOLD});g.poly([x-4,y+17,x+4,y+17,x,y+24]).fill({color:0xFFF8E6,alpha:.92});
  if(k===0){g.ellipse(x,y+1,10,6.5).fill({color:0xC98A45});g.ellipse(x-2,y-1,6,3).fill({color:0xE8B572,alpha:.9});g.moveTo(x-3,y-4).lineTo(x-1,y+3).moveTo(x+3,y-4).lineTo(x+5,y+3).stroke({width:1.4,color:0x8A5A2A,alpha:.8})}
  else{g.poly([x-7,y-8,x+7,y-8,x+5,y+8,x-5,y+8]).fill({color:0xB9D8E6}).stroke({width:1.8,color:TEAL});g.rect(x-6,y-5,12,3).fill({color:0x5F9EC4,alpha:.9})}}
/* the four fear marks: gods (thunderbolt), death (setting sun), pain (thorn), lack (empty bowl); simple shapes */
function drawMark(g,k,x,y,r,col,a){
  if(k===0){const p=[x+.25*r,y-r,x-.55*r,y+.1*r,x-.05*r,y+.1*r,x-.3*r,y+r,x+.6*r,y-.25*r,x+.1*r,y-.25*r];g.poly(p).fill({color:col,alpha:a}).stroke({width:1.4,color:LEAD,alpha:a})}
  else if(k===1){const hy=y+.45*r;g.moveTo(x-.7*r,hy).arc(x,hy,.7*r,Math.PI,2*Math.PI).closePath().fill({color:col,alpha:a}).stroke({width:1.4,color:LEAD,alpha:a});g.moveTo(x-r,hy).lineTo(x+r,hy).stroke({width:2.2,color:col,alpha:a,cap:"round"});
    for(const d of [-.7,0,.7])g.moveTo(x+d*.75*r,hy-.95*r-Math.abs(d)*.1*r).lineTo(x+d*1.1*r,hy-1.35*r-Math.abs(d)*.1*r).stroke({width:1.8,color:col,alpha:a,cap:"round"})}
  else if(k===2){g.poly([x-.55*r,y+r,x-.05*r,y-r,x+.45*r,y+r]).fill({color:col,alpha:a}).stroke({width:1.4,color:LEAD,alpha:a});g.moveTo(x-.9*r,y+.6*r).quadraticCurveTo(x,y+1.1*r,x+.9*r,y+.6*r).stroke({width:2,color:col,alpha:a,cap:"round"})}
  else{g.moveTo(x+.85*r,y-.15*r).arc(x,y-.15*r,.85*r,0,Math.PI).closePath().fill({color:col,alpha:a*.25}).stroke({width:2.4,color:col,alpha:a});g.moveTo(x-.55*r,y+.9*r).lineTo(x+.55*r,y+.9*r).stroke({width:2.4,color:col,alpha:a,cap:"round"});g.moveTo(x-.95*r,y-.15*r).lineTo(x+.95*r,y-.15*r).stroke({width:2,color:LEAD,alpha:a})}}
function fxEvent(V,e,rm){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="s"){P.burst(x,y,{preset:"leaves",n:rm?6:12,color:0x8FBF6A});P.pulse(x,y,{color:0xFFE3A0,r:46,dur:.5})}
  else if(e[0]==="p"){P.burst(x,y,{preset:"sparks",n:7});P.pulse(x,y,{color:0xFFE9B8,r:30,dur:.4})}
  else if(e[0]==="g"){P.burst(x,y-10,{preset:"dust",n:rm?8:16,color:0xB8BACE});P.pulse(x,y,{color:GREY,r:44,dur:.6})}
  else if(e[0]==="full"){P.burst(x,y,{preset:"dust",n:6,color:0xE8DCC0})}
  else if(e[0]==="no"||e[0]==="ret"){P.pulse(x,y,{color:0xC8C0D8,r:28,dur:.3})}
  else if(e[0]==="wave"){P.pulse(x,y,{color:0xEDE6DA,r:40,dur:.45})}
  else if(e[0]==="bought"){P.pulse(x,y,{color:GREY,r:34,dur:.5})}
  else if(e[0]==="pick"){P.pulse(x,y,{color:GOLD,r:24,dur:.25})}
  else if(e[0]==="come"){P.pulse(x,y,{color:0xFFE3A0,r:50,dur:.6});P.burst(x,y,{preset:"sparks",n:8})}
  else if(e[0]==="sit"){P.pulse(x,y,{color:0xFF9BAE,r:60,dur:.8});P.burst(x,y,{preset:"petals",n:12})}
  else if(e[0]==="mothin"){P.burst(x,y,{preset:"dust",n:8,color:0xC8B8E8})}
  else if(e[0]==="cure"){P.pulse(x,y,{color:KC[e[3]],r:70,dur:.8});P.burst(x,y,{preset:"sparks",n:16,color:KC[e[3]]})}}
/* bloom 3 s: clouds gone, the lanterns one light over the table, cups raised, fireflies rise, the two friends wave at the open gate. 2 lanterns add shafts, 3 add motes. */
function bloomView(s,V,k){const fl=s._fl||1,rm=P.rm||!!s.rm,t=k*3;
  if(!V.bl){V.bl={cups:s.pp.map((p,i)=>spr(V,"water",{x:0,y:0,parent:V.top,z:55,w:26,h:32,alpha:0})),fr:[0,1].map(i=>P.frames({tex:"ppl",cols:4,rows:2,count:8,fps:6,anchor:[.5,.99],clips:{idle:[4+i*2,4+i*2]},style:{kind:"thinker",height:92,palette:FPAL[i]}},{x:FW[i][0],y:FW[i][1],scale:(P.tex("ppl")?PPL_SC:1)*FRIEND_K,parent:V.stg}))};
    for(const h of V.bl.fr)V.hs.push(h);
    if(!rm&&P.particles)V.bl.ff=P.particles("fireflies",{x:20,y:200,w:320,h:420,parent:P.fx,rate:7});
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:250,y:-120,angle:16,count:5,length:900,width:80,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("dust",{x:40,y:200,w:280,h:420,parent:P.fx,rate:9})}
  const B=V.bl,a=cl(k*4,0,1);
  for(let i=0;i<s.pp.length;i++){const p=s.pp[i],c=B.cups[i];if(!c)continue;c.alpha=a;c.position.set(SEATX[p.slot]+(p.kind==="epi"?20:14),top(p)+10-(rm?14:16*eo(cl(k*3,0,1))-Math.sin(t*2+i)*2))}
  B.fr.forEach((h,i)=>{h.c.alpha=a;h.c.position.set(FW[i][0],FW[i][1]);h.c.rotation=rm?0:Math.sin(t*5+i*2)*.05});
  if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  V.jl.set({intensity:.9+(rm?0:.08*Math.sin(t*2))});
  V.plate.alpha=rm?1:cl((k-.667)/.333,0,1)}
/* ---------- code-painted stand-ins (used only when the art is missing) ---------- */
function paintBack(c,w,h){const X=x=>(x+54)/2,Y=y=>(y+26)/2,L=(a,b,st)=>{const g=c.createLinearGradient(0,Y(a),0,Y(b));st.forEach((q,i)=>g.addColorStop(q[0],q[1]));return g};
  c.fillStyle=L(-26,262,[[0,"#243055"],[.55,"#5d6fa0"],[1,"#f1b88a"]]);c.fillRect(0,0,w,h);
  const sg=c.createRadialGradient(X(330),Y(215),2,X(330),Y(215),X(330)-X(120));sg.addColorStop(0,"rgba(255,214,150,.75)");sg.addColorStop(1,"rgba(255,214,150,0)");c.fillStyle=sg;c.fillRect(0,0,w,h);
  c.fillStyle="#3d5c6e";c.beginPath();c.moveTo(0,Y(210));for(let x=0;x<=360;x+=40)c.lineTo(X(x),Y(190+((x/40)%2?-14:6)));c.lineTo(w,Y(262));c.lineTo(0,Y(262));c.fill();
  c.fillStyle=L(180,262,[[0,"#efe6d6"],[1,"#c8b9a0"]]);c.fillRect(0,Y(180),w,Y(262)-Y(180));c.fillStyle="rgba(120,100,80,.25)";c.fillRect(0,Y(258),w,Y(262)-Y(258));
  c.fillStyle="rgba(255,255,255,.4)";c.fillRect(0,Y(180),w,2);
  for(const [tx,s] of [[35,1],[325,-1]]){c.fillStyle="#3a2e24";c.fillRect(X(tx-8),Y(150),16/2*1,Y(270)-Y(150));
    for(const [dx,dy,r,col] of [[0,80,70,"#4e6a4a"],[s*30,110,52,"#5a7852"],[-s*10,145,60,"#425e44"],[s*24,70,42,"#6a8a5a"]]){const g=c.createRadialGradient(X(tx+dx),Y(dy),2,X(tx+dx),Y(dy),r/2);g.addColorStop(0,col);g.addColorStop(1,"rgba(60,90,60,0)");c.fillStyle=g;c.beginPath();c.arc(X(tx+dx),Y(dy),r/2,0,7);c.fill()}}
  c.fillStyle=L(262,540,[[0,"#8fae6a"],[.6,"#a8bd78"],[1,"#7a9a5a"]]);c.fillRect(0,Y(262),w,Y(540)-Y(262));
  const pg=c.createRadialGradient(X(180),Y(470),4,X(180),Y(470),X(300)-X(180));pg.addColorStop(0,"rgba(240,226,180,.75)");pg.addColorStop(1,"rgba(240,226,180,0)");c.fillStyle=pg;c.fillRect(0,Y(380),w,Y(540)-Y(380));
  c.fillStyle="#6a8a58";c.fillRect(0,Y(BANK[0]-8),w,Y(BANK[0])-Y(BANK[0]-8));
  c.fillStyle=L(BANK[0],BANK[1],[[0,"#5fa0a8"],[1,"#2f7470"]]);c.fillRect(0,Y(BANK[0]),w,Y(BANK[1])-Y(BANK[0]));c.strokeStyle="rgba(255,255,255,.28)";c.lineWidth=1;
  for(let i=0;i<9;i++){const yy=Y(BANK[0]+10+i*7);c.beginPath();c.moveTo(X(i*40-10),yy);c.lineTo(X(i*40+30),yy+1);c.stroke()}
  c.fillStyle=L(BANK[1],806,[[0,"#4d6a44"],[.4,"#2f4a35"],[1,"#101a14"]]);c.fillRect(0,Y(BANK[1]),w,h-Y(BANK[1]))}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#26305a");g.addColorStop(.45,"#e0a070");g.addColorStop(.62,"#6f8a5a");g.addColorStop(1,"#1a2418");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#d8c9a8";c.fillRect(w*.08,h*.62,w*.84,h*.06);c.fillStyle="#9a7a4a";c.fillRect(w*.12,h*.68,4,h*.1);c.fillRect(w*.86,h*.68,4,h*.1);
  const l=c.createRadialGradient(w/2,h*.4,1,w/2,h*.4,w*.5);l.addColorStop(0,"rgba(255,226,150,.95)");l.addColorStop(1,"rgba(255,226,150,0)");c.fillStyle=l;c.fillRect(0,0,w,h);
  for(let i=0;i<5;i++){c.fillStyle=["#4f8e88","#c79a4b","#7a4a6c","#e9dec4","#c97b6a"][i];c.beginPath();c.arc(w*(.18+i*.16),h*.58,w*.05,0,7);c.fill();c.fillRect(w*(.18+i*.16)-w*.05,h*.6,w*.1,h*.03)}}
function fbTex(n){const r=R[n]||["",0,0,80,80],w=r[3],h=r[4];return P.make("gd-fb-"+n,w,h,(c)=>{
  const gr=(a,b,y0,y1)=>{const g=c.createLinearGradient(0,y0==null?0:y0,0,y1==null?h:y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const sh=()=>{const g=c.createRadialGradient(w/2,h*.92,1,w/2,h*.92,w*.4);g.addColorStop(0,"rgba(30,20,10,.35)");g.addColorStop(1,"rgba(30,20,10,0)");c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3)};
  const el=(x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
  if(DI[n]){sh();
    if(n==="bread"){el(w/2,h*.62,w*.38,h*.24,gr("#e2a95e","#a8672e"));el(w*.45,h*.54,w*.2,h*.08,"rgba(255,235,190,.6)");c.strokeStyle="#7a4a22";c.lineWidth=3;for(const x of [.38,.5,.62]){c.beginPath();c.moveTo(w*x,h*.5);c.lineTo(w*(x+.04),h*.68);c.stroke()}}
    else if(n==="water"||n==="goblet"){const gold=n==="goblet";c.fillStyle=gold?gr("#ffe08a","#b8862e"):gr("#c98a5a","#8a5530");c.beginPath();c.moveTo(w*.28,h*.3);c.lineTo(w*.72,h*.3);c.lineTo(w*(gold?.6:.66),h*.82);c.lineTo(w*(gold?.4:.34),h*.82);c.fill();
      if(gold){c.fillRect(w*.46,h*.8,w*.08,h*.1);el(w/2,h*.92,w*.22,h*.05,"#b8862e");for(const x of [.38,.5,.62]){el(w*x,h*.4,3,3,"#d94a5a")}}else{el(w/2,h*.31,w*.22,h*.05,"#7cc0dc");el(w*.44,h*.3,w*.07,h*.02,"rgba(255,255,255,.7)")}}
    else if(n==="figs"){for(const [x,y] of [[.36,.62],[.62,.62],[.5,.46]]){el(w*x,h*y,w*.17,h*.18,gr("#8a5a8e","#4e2e58"));el(w*x,h*(y-.17),3,4,"#6a8a4a")}}
    else if(n==="olives"){el(w/2,h*.62,w*.36,h*.2,gr("#b97a4a","#7a4a2a"));for(const [x,y] of [[.4,.5],[.52,.46],[.62,.52],[.46,.56],[.58,.58]])el(w*x,h*y,w*.07,h*.06,"#4a5a2e")}
    else if(n==="honey"){c.fillStyle=gr("#f0c060","#c08a30");c.beginPath();c.moveTo(w*.18,h*.7);c.lineTo(w*.5,h*.34);c.lineTo(w*.84,h*.7);c.fill();c.fillStyle="#fff2c0";c.fillRect(w*.2,h*.7,w*.62,h*.08);el(w*.5,h*.4,5,4,"#f6d070")}
    else if(n==="fish"){el(w*.46,h*.6,w*.3,h*.15,gr("#c8d4dc","#7f94a4"));c.fillStyle="#8fa4b2";c.beginPath();c.moveTo(w*.7,h*.6);c.lineTo(w*.86,h*.46);c.lineTo(w*.86,h*.74);c.fill();el(w*.3,h*.57,2.5,2.5,"#1a1a20")}
    else if(n==="grapes"){for(const [x,y] of [[.4,.45],[.55,.45],[.34,.57],[.48,.57],[.62,.57],[.42,.69],[.56,.69],[.49,.8]])el(w*x,h*y,w*.09,w*.09,gr("#8a58b0","#4a2a6a"))}
    else if(n==="pie"){c.fillStyle=gr("#d89a5a","#8a4a22");c.beginPath();c.moveTo(w*.16,h*.78);c.quadraticCurveTo(w*.5,h*.1,w*.84,h*.78);c.fill();for(const x of [.3,.42,.54,.66])el(w*x,h*.42+Math.abs(x-.5)*h*.5,4,4,"#e84a4a");c.fillStyle="#f0d8a0";c.fillRect(w*.14,h*.78,w*.72,h*.06)}
    else{for(let i=0;i<5;i++){const yy=h*(.8-i*.14),rw=w*(.4-i*.06);c.fillStyle=["#f4d0e0","#fff0c0","#cfe6f0","#f4d0e0","#fff0c0"][i];c.fillRect(w/2-rw,yy-h*.1,rw*2,h*.12)}el(w/2,h*.1,4,5,"#e84a5a")}
    return}
  if(n==="raft"){c.fillStyle=gr("#b8a068","#7a6438");c.fillRect(w*.04,h*.2,w*.92,h*.55);c.strokeStyle="rgba(70,50,20,.55)";c.lineWidth=2;for(let i=1;i<10;i++){c.beginPath();c.moveTo(w*i/10,h*.2);c.lineTo(w*i/10,h*.75);c.stroke()}el(w/2,h*.82,w*.46,h*.1,"rgba(20,50,60,.3)")}
  else if(n==="table"){c.fillStyle=gr("#f4ece0","#d2c4a8",0,h*.3);c.fillRect(0,0,w,h*.5);c.fillStyle="#fff8ea";c.fillRect(0,0,w,h*.1);c.fillStyle=gr("#e6dcc8","#b8a888",h*.4,h);c.fillRect(0,h*.45,w,h*.45);c.fillStyle="#7a5a32";c.fillRect(w*.03,h*.5,w*.04,h*.5);c.fillRect(w*.93,h*.5,w*.04,h*.5);
    c.strokeStyle="rgba(120,100,70,.35)";c.lineWidth=2;for(let i=1;i<14;i++){c.beginPath();c.moveTo(w*i/14,h*.5);c.lineTo(w*i/14,h*.88);c.stroke()}}
  else if(/gate/.test(n)){const shut=n==="gate-shut";c.fillStyle=gr("#e6dccb","#b9a98c");c.fillRect(0,h*.12,w*.18,h*.88);c.fillRect(w*.82,h*.12,w*.18,h*.88);c.beginPath();c.moveTo(0,h*.2);c.quadraticCurveTo(w/2,-h*.1,w,h*.2);c.lineTo(w,h*.34);c.quadraticCurveTo(w/2,h*.06,0,h*.34);c.fill();
    c.fillStyle=shut?"#7a5230":"#e9d9b0";c.beginPath();c.moveTo(w*.18,h);c.lineTo(w*.18,h*.4);c.quadraticCurveTo(w/2,h*.16,w*.82,h*.4);c.lineTo(w*.82,h);c.fill();
    if(shut){c.strokeStyle="#4a3018";c.lineWidth=3;c.beginPath();c.moveTo(w/2,h*.28);c.lineTo(w/2,h);c.stroke();c.strokeStyle="#8a7a5a";c.lineWidth=2;c.beginPath();c.moveTo(w*.3,h*.22);c.lineTo(w*.7,h*.22);c.stroke();for(let i=0;i<7;i++){c.fillRect(w*(.32+i*.056),h*.19,2,6)}}
    else{c.fillStyle="#7a5230";c.fillRect(w*.18,h*.44,w*.07,h*.56);c.fillRect(w*.75,h*.44,w*.07,h*.56);c.fillStyle="rgba(255,236,190,.45)";c.fillRect(w*.3,h*.5,w*.4,h*.5)}}
  else if(/^moth/.test(n)){const k=+n[4],col=["#a58bff","#ffb45a","#ff7a92","#9fc4e8"][k];for(const sd of [-1,1]){const g=c.createRadialGradient(w/2+sd*w*.22,h*.45,2,w/2+sd*w*.22,h*.45,w*.3);g.addColorStop(0,col);g.addColorStop(1,"rgba(255,255,255,.15)");c.fillStyle=g;c.beginPath();c.ellipse(w/2+sd*w*.24,h*.46,w*.24,h*.3,sd*.4,0,7);c.fill()}el(w/2,h*.5,w*.05,h*.26,"#3a2a40");c.strokeStyle="#3a2a40";c.lineWidth=2;c.beginPath();c.moveTo(w/2,h*.28);c.lineTo(w*.4,h*.1);c.moveTo(w/2,h*.28);c.lineTo(w*.6,h*.1);c.stroke()}
  else if(/^lan/.test(n)){const k=+n[3],col=["#a58bff","#ffb45a","#ff7a92","#9fc4e8"][k];c.fillStyle="#4a3a28";c.fillRect(w*.3,h*.04,w*.4,h*.12);c.fillRect(w*.46,0,w*.08,h*.06);c.fillStyle=col;c.fillRect(w*.26,h*.14,w*.48,h*.05);
    const g=c.createLinearGradient(0,h*.2,0,h*.9);g.addColorStop(0,"rgba(255,246,220,.85)");g.addColorStop(1,"rgba(255,226,170,.55)");c.fillStyle=g;c.fillRect(w*.24,h*.2,w*.52,h*.62);c.strokeStyle="#4a3a28";c.lineWidth=3;c.strokeRect(w*.24,h*.2,w*.52,h*.62);c.fillStyle="#4a3a28";c.fillRect(w*.22,h*.82,w*.56,h*.08)}
  else if(/^cloud/.test(n)){for(const [x,y,rx,ry] of [[.3,.6,.22,.26],[.5,.45,.26,.34],[.7,.6,.22,.26],[.5,.68,.34,.2]]){const g=c.createRadialGradient(w*x,h*y,2,w*x,h*y,w*rx);g.addColorStop(0,"rgba(120,124,146,.95)");g.addColorStop(1,"rgba(120,124,146,.25)");c.fillStyle=g;c.beginPath();c.ellipse(w*x,h*y,w*rx,h*ry,0,0,7);c.fill()}}
})}
})();
