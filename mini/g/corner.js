/* Speakers’ Corner (corner): Mill, Level IV. Plan 6, brief C.23 of examined-life-build-plan-6.md (take-over run, painted, fixed camera, tight cover).
   Art: tools/kits/p53/corner.art.md. Every sprite is drawn in code (fbTex, figTex, fbBack) and sized by the constants below; the paintings arrive later by constants only.
   Rules: a harm comes with a 3 s warning (a pulsing ring and a closing arc on the doer; a thrower lifts a stone, a pickpocket reaches, a shover leans). Tap the doer in the warning = stopped++ (whistle, the doer slinks off).
   Tap a speaker = silenced++ (the bubble greys, he steps down for 5 s, the Liberty lamp loses a notch). Tap anyone else, or a doer too late = nothing. An unstopped harm plays out softly (splash, lost purse, a stagger).
   Stage I: five harms. Stage II: the young poet; four harms aimed at him; silencing him helps nothing. Stage III: a stone, a purse, then the corn speaker's words become a torch march to the corner door (4.5 s; the ring shows on the speaker and the leader), then the petition: each signer lights one lamp.
   Lanterns: 12 harms. 2 = stopped >= 8 and the lamp at 4 notches or more. 3 = stopped >= 11 and silenced = 0. Pad and keys: left and right move a highlight among people, A taps it. */
(function(){const P=window.PAINT,W=360,H=780;
/* ART: folk = the shared townsfolk sheet (6 cells 80 x 130, from cages); walk = the Wanderer. The lead adds back, atl, bk, ml, pp and plate when the paintings arrive (see the art order). */
const ART={folk:"8d71803d8af648c046a650f2e2d8c565.webp",walk:"722a3398001272ffef27395bfcc9f0e9.webp",back:"c97db49f3e4bef674cfd24237da9af49.webp",atl:"2611febbad234a9ab279e5b991e7f6d9.webp",ml:"80f60d5f3417654075b907d9aaaacbb4.webp",plate:"4443330da48013087c09c1c336ec8239.webp",pp:"f5fe6156e2ef82bb7d5f7dabaa26d293.webp",bk:"9a87169d7612993f146c4c93fb46cfba.webp"}; /* back (1280 x 2293), atl (props, 872 x 324 px), ml (Mill, 4 cells of 160 x 240), plate, pp (12 townsfolk, 1260 x 660 px), bk (books, scroll, lanterns, 415 x 118 px); the code figures, books, scroll and lanterns stay as the fallback */
const COVER=[468,832,-54,-26]; /* tight cover: back painting node w,h,x,y in units (FRAMES-l1.md) */
const BACKDY=-26; /* the painting is lower than ordered (canal edge y 466 to 440 instead of 345, plinth foot y 457 at x 300): shifted up by the most the cover allows; the code stand-in back keeps COVER */
const GROUND1=345,GROUND2=395; /* key lines of the painting: canal edge, shop plinth (used by the code stand-in scenery) */
/* atlas "atl" (props 1) and "bk" (props 2) rects [x,y,w,h] in px; drawn at scale .5 (game size = rect / 2) */
const R={lamp:[2,2,50,320],door:[54,2,120,188],crate:[605,2,112,71],stone:[827,2,40,26],purse:[719,2,48,48],whistle:[769,2,56,26],torch:[176,2,17,96],iClock:[277,2,80,80],iCats:[195,2,80,80],iPigeon:[441,2,80,80],iCorn:[359,2,80,80],iPoem:[523,2,80,80]}; /* atlas "atl" (art v2): each rect is the painted sprite at 2x its game size, aspect kept; crate = the flat soapbox (top face 5 units down); iClock is the tower on a tile like the other icons */
const RB={bookLib:[2,2,120,108],bookPoem:[126,2,108,114],scroll:[238,2,81,96],lampOff:[323,2,42,90],lampOn:[369,2,42,90]},BKS=3; /* atlas "bk" (art v2): 3 px per unit, aspect kept: books 40 x 36 and 36 x 38, scroll 27 x 32, lanterns 14 x 30 units */
const ML={cols:4,sc:.5,clips:{idle:[0,0],gesture:[1,1],nod:[2,2],offer:[3,3]}}; /* Mill sheet "ml": 4 cells 160 x 240 px, drawn at .5 */
const PPC={cw:210,ch:330,k:3,cols:6,cell:{talk:0,point:1,down:2,throw:3,pick:4,shove:5,poet:6,pet:7,sign:8,signw:9,march:10,lead:11}}; /* people sheet "pp" (art v2): 12 cells of 210 x 330 px (70 x 110 units at 3 px per unit); every figure faces right, feet at the bottom centre (y 320 of 330, anchor .97), each cut to its own height (a standing man 65 units, the pickpocket 55); the signer woman is mirrored in the sheet */
const HAND={throw:[-9.7,-70],pick:[21,-30],shove:[23,-35],march:[10.7,-68],lead:[20,-54]}; /* the hand of each doer pose, units from the feet centre at scale 1 (x toward the facing side): the stone, the reach, the arrows, the torch */
const SPF={corn:"talk",clock:"lead",pigeon:"march",cats:"point"}; /* the speaker's painted figure by topic (a woman keeps "point"); the poet has his own */
const PM={m:["down","talk","fm"],w:["point","fw","fw"]}; /* crowd idle: painted figures of the sheet, and the shared folk sheet for the rest (fm, fw) */
const FOLK={cw:80,ch:130,cell:{stand:0,cheer:1,lean:2}}; /* folk cells (a woman = +3) */
const FMAP={stand:"stand",cheer:"cheer",lean:"lean",talk:"cheer",point:"cheer",down:"stand",throw:"cheer",pick:"lean",shove:"lean",poet:"stand",pet:"stand",sign:"lean",march:"cheer",lead:"lean"}; /* pose -> folk or code pose */
const SPY=446,CRATE_TOP=5,CRATE_H=35.5,CRATE_B=SPY-CRATE_TOP+CRATE_H; /* speaker feet on the crate top; crate top surface offset in its sprite; crate height; crate base y (475) */
const MILL=[322,632,100],WAND=[44,640,84]; /* Mill: feet x, y, height (faces left); the Wanderer: feet x, y, height */
const DOOR=[300,457],LAMP=[30,520,160],PETX=220; /* corn dealer's door feet; Liberty lamp feet x, y and height; the petition crate x */
const ROWS=[[528,.8,[90,142,194,246]],[570,.92,[112,162,212,262]],[612,1.04,[90,142,194,246]]]; /* crowd rows: feet y, scale, x of the 4 people (12 in all) */
const CR=[[["corn",92],["clock",156],["cats",220],["pigeon",284]],[["cats",92],["poet",188],["pigeon",284]],[["corn",92],["cats",156]]]; /* crates by stage: topic, x */
const ICON={clock:"iClock",cats:"iCats",pigeon:"iPigeon",corn:"iCorn",poet:"iPoem"};
const SC=[[["stone","clock"],["purse"],["shove"],["stone","pigeon"],["purse"]],[["stone","poet"],["shove","poet"],["purse","poet"],["stone","poet"]],[["stone","cats"],["purse"],["mob","corn"]]]; /* harms by stage: kind, target speaker */
const WARN=3,MARCH=4.5,SDOWN=5; /* warning s; the torch march s; a silenced speaker steps down s */
const GAPS=[9,11.5,10],INTRO=[6,9,7]; /* s between harms; s before the first harm (sets a first play at 50 to 70 s) */
const GARL=[40,258,332],NSIGN=12; /* garland of signer lanterns: x from, x to, y of the hooks (above the heads and the bubbles, below the petition banner: the 14 x 30 lanterns hang to y 365); signers */
const SIGN=[206,498],QSTEP=13; /* where a signer stands; queue spacing to the left */
const MOBD=[[290,462],[256,458],[322,462],[244,470],[274,474]]; /* mob destinations at the door: the leader first */
const THUMB=660,SPK_H=62; /* taps below y 660 are the thumb zone; speaker height */
const TINTS=[0xE9B8A8,0xC9D2F0,0xF2DDA8,0xB8E0C8,0xE0C0F0,0xF0C8A8,0xC0D8E8,0xE8C0B0,0xD8D0B8,0xBCC8D8];
const SPT={corn:0xE8C888,clock:0xB8C8E8,cats:0xE8B8C8,pigeon:0xC8D8B8,poet:0xD8C8F0};
const GOLD=0xF5C66A,LEAD=0x100B15,AMB=0xE0A040,WARNC=0xE8793A;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,sgn=v=>v>0?1:v<0?-1:0;
const snd=(n,a)=>{if(typeof sfx==="function")try{sfx("co_"+n,a)}catch(e){}};
/* sounds (code synth, short and soft); each has a visual cue in view */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.co_voice){Object.assign(SFX,{
  co_voice:k=>{const b=-10+((k||0)%5)*2;aTone(AN(b),.09,{v:.03,type:"triangle",lp:520});aTone(AN(b+2),.1,{v:.025,type:"triangle",lp:480,at:.1})}, /* bubble bobs */
  co_warn:k=>aTone(AN(12+(k||0)*1.6),.06,{v:.04,type:"triangle",lp:2600}), /* rising tick, the ring closes */
  co_stop:()=>{aTone(AN(31),.16,{to:AN(34),v:.05,lp:3800});aTone(AN(33),.22,{v:.04,lp:3600,at:.12});aNoise(.1,{type:"highpass",f:3000,q:.6,v:.03})}, /* whistle */
  co_sil:()=>{aTone(AN(-24),.16,{to:AN(-31),v:.08,type:"triangle",lp:500});aNoise(.1,{type:"lowpass",f:420,q:.5,v:.05})}, /* bubble greys, lamp dims */
  co_splash:()=>aNoise(.45,{f:1600,to:500,q:.4,a:.06,v:.045}),
  co_purse:()=>{aNoise(.3,{type:"highpass",f:2400,to:4000,q:.5,a:.08,v:.03});aTone(AN(22),.12,{v:.025,lp:3000,at:.1})},
  co_shove:()=>{aNoise(.3,{f:420,to:260,q:.8,a:.06,v:.05});aTone(AN(-19),.15,{v:.04,type:"triangle",lp:400})},
  co_drum:()=>aTone(AN(-26),.18,{to:AN(-30),v:.05,type:"triangle",lp:300}), /* the march */
  co_hush:()=>aNoise(.7,{type:"lowpass",f:700,to:300,q:.3,a:.2,v:.04}),
  co_sign:()=>{aNoise(.2,{type:"highpass",f:3200,to:2400,q:.6,a:.04,v:.035});aTone(AN(19),.3,{v:.04,lp:3000,at:.15})}, /* pen scratch, a lamp lights */
  co_tick:()=>aTone(AN(10),.05,{v:.025,type:"triangle",lp:1600}),
  co_cheer:()=>aNoise(.6,{f:900,to:1400,q:.4,a:.2,v:.035}),
  co_art:()=>aArp([0,4,7,12],.09,{d:.8,v:.05,lp:3000}),
  co_pet:()=>aArp([0,7,12,16,19,24],.1,{d:1.2,v:.045,lp:3200})});
  if(typeof GAP!=="undefined"){GAP.co_voice=.35;GAP.co_warn=.2;GAP.co_tick=.1;GAP.co_sign=.3;GAP.co_drum=.3}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const lamp=s=>Math.max(0,5-s.silenced); /* notches of the Liberty lamp */
const isSpk=p=>p.kind==="s"||p.kind==="p";
const hOf=p=>65*p.sc;
const spkOf=(s,tp)=>s.P.find(p=>isSpk(p)&&p.topic===tp);
function mk(s,o){const p=Object.assign({id:s.P.length,kind:"c",x:0,y:0,hx:0,hy:0,sc:.9,w:false,tint:0xCCC8D4,face:1,f0:1,pose:"stand",po:null,mood:"c",mt:0,role:null,mode:"on",al:1,ox:0,rot:0,sq:0,mv:null,dn:0,gt:0,qj:-1,cx:0,topic:null,ret:false,signed:false},o);s.P.push(p);return p}
function mkSpk(s,tp,x){const f=sgn(190-x)||1;return mk(s,{kind:tp==="poet"?"p":"s",topic:tp,x,y:SPY,hx:x,hy:SPY,cx:x,sc:.95,w:tp==="cats",tint:SPT[tp],face:f,f0:f,pose:"talk"})}
function mkCrowd(s,x,y,sc){return mk(s,{x,y,hx:x,hy:y,sc,w:rnd(s)<.5,tint:TINTS[(rnd(s)*TINTS.length)|0]})}
function setStage(s,n){s.st=n;s.stT=0;s.H=null;s.hi=0;s.gapT=INTRO[n];s.out=null;s.endT=-1;s.stone=null;s.pur=null;s.wh=null;s.door=0;s.cheerT=0;s.ambT=1.5;s.sig=0;s.stMist=0;s.q=null;s.P=[];s.mAct=null;s.sg=0;
  for(const c of CR[n])mkSpk(s,c[0],c[1]);
  ROWS.forEach(r=>r[2].forEach(x=>mkCrowd(s,x,r[0],r[1])));
  for(const p of s.P)if(p.kind==="c"){let b=1e9,f=1;for(const q of s.P)if(q.kind!=="c"&&Math.abs(q.x-p.x)<b){b=Math.abs(q.x-p.x);f=q.x>=p.x?1:-1}p.face=p.f0=f}
  const mid=s.P.find(p=>p.kind==="c"&&p.hx===162&&p.hy===570);s.cur=mid?mid.id:-1;s.padUsed=false}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
function moveTo(p,x,y,d,f,keep){p.mv={x0:p.x,y0:p.y,x1:x,y1:y,t:0,d:Math.max(.01,d),f,k:keep}}
const tappable=p=>p.mode==="on"&&p.al>.9&&p.dn<=0&&p.kind!=="q";
/* the person under a tap: nearest centre inside an ellipse of 48 x (height + 8) around the body */
function hit(s,x,y){let b=null,bd=1.01;for(const p of s.P){if(!tappable(p))continue;const h=hOf(p),dx=(x-(p.x+p.ox))/26,dy=(y-(p.y-h*.5))/(h*.5+4),d=dx*dx+dy*dy;if(d<bd){bd=d;b=p}}return b}
function mistake(s){s.stMist++;if(s.stMist%3===0&&typeof miniTry==="function")miniTry()} /* a try = every 3rd mistake (a silenced speaker or a harm that played out) in a stage */
/* a tap on a person (null = empty ground) */
function tapPerson(s,p,x,y){s.taps++;const H=s.H,wn=!!(H&&H.ph==="warn");if(!p){if(wn)s.wrong++;s.fx.push(["miss",x,y]);return}
  if(wn&&(p.id===H.doer||p.id===H.spk)){stopHarm(s);return}
  if(isSpk(p)){silence(s,p);return}
  if(wn)s.wrong++; /* mash guard: a bystander or empty ground tapped during a warning */
  p.sq=.22;s.fx.push(["none",p.x+p.ox,p.y-hOf(p)*.5])}
function silence(s,p){s.silenced++;mistake(s);p.dn=SDOWN+.5;p.ret=false;p.sq=.25;snd("sil");s.fx.push(["sil",p.x,p.y-40],["lamp",LAMP[0],LAMP[1]-LAMP[2]+14]);
  moveTo(p,p.cx+(p.cx>=180?32:-32),CRATE_B+8,.5);if(p.kind==="p"){s.cheerT=1.8;snd("cheer")}}
function stopHarm(s){const H=s.H,d=s.P[H.doer];s.stopped++;snd("stop");s.fx.push(["stop",d.x,d.y-hOf(d)*.5]);s.wh={x:d.x,y:d.y-hOf(d)-8,t:0};s.mAct={k:"gesture",t:0,d:1};
  if(H.k==="mob")for(let i=1;i<H.mob.length;i++){const m=s.P[H.mob[i]];m.march=false;m.role=null;m.po=null;moveTo(m,m.hx,m.hy,1.3)}if(H.k==="mob")d.march=false
  if(d.kind==="c")slink(s,d);else{d.po=null;d.role=null}
  endHarm(s,true)}
function slink(s,p){p.role=null;p.po=null;p.mode="slink";p.mood="c";const ex=p.x<180?-36:396;moveTo(p,ex,p.y+8,1.8,(s2,q)=>{q.mode="gone";q.gt=3;q.al=0},true)}
function endHarm(s,stopped){const H=s.H,d=s.P[H.doer],t=s.P[H.tgt];
  if(!stopped){s.played++;mistake(s)}
  if(d&&d.mode==="on"){d.po=null;d.role=null;d.ox=0}
  if(t){t.ox=0;t.rot=0}
  if(H.k==="mob")for(let i=0;i<H.mob.length;i++){const m=s.P[H.mob[i]];m.march=false;if(m.role){m.role=null;m.po=null;if(m.mode==="on")moveTo(m,m.hx,m.hy,1.5)}}
  s.hi++;s.H=null;s.gapT=GAPS[s.st]}
/* start the next harm: pick a doer (a crowd person, seeded), a target, a pose */
function startHarm(s){const def=SC[s.st][s.hi],k=def[0];const cand=s.P.filter(p=>p.kind==="c"&&p.mode==="on"&&!p.role&&!p.mv);
  const men=cand.filter(p=>!p.w),pool=men.length?men:cand,d=pool[(rnd(s)*pool.length)|0]; /* the painted doers are men (the sheet has no woman thrower, thief or shover) */let t=def[1]?spkOf(s,def[1]):null;
  if(!t&&k!=="mob"){let b=1e9;for(const p of cand)if(p!==d){const q=Math.hypot(p.x-d.x,(p.y-d.y)*1.6);if(q<b){b=q;t=p}}}
  s.stone=null;s.pur=null;const H=s.H={k,doer:d.id,tgt:t?t.id:-1,spk:-1,t:0,o:0,ph:"warn",tk:1,mob:null};
  d.role=k;d.face=t?(sgn(t.x-d.x)||d.face):d.face;d.po=k==="stone"?"throw":k==="purse"?"pick":k==="shove"?"shove":"lead";
  if(k==="mob"){const c=spkOf(s,def[1]);H.spk=c.id;const near=cand.filter(p=>p!==d).sort((a,b)=>Math.hypot(a.x-d.x,a.y-d.y)+(a.w?400:0)-Math.hypot(b.x-d.x,b.y-d.y)-(b.w?400:0)).slice(0,4);
    H.mob=[d.id].concat(near.map(p=>p.id));H.mob.forEach((id,i)=>{const p=s.P[id];p.role=i?"torch":"lead";p.po=i?"march":"lead";p.x0=p.x;p.y0=p.y;p.face=1})}
  snd("warn",0);if(s.padUsed)padNear(s,d)}
/* pad: the highlight jumps to a bystander two places from the doer, so a few arrow presses still matter */
function curList(s){return s.P.filter(tappable).sort((a,b)=>a.x-b.x||a.y-b.y)}
function padNear(s,d){const L=curList(s),i=L.indexOf(d);if(i<0)return;for(const o of [2,-2,1,-1,3,-3]){const p=L[i+o];if(p&&!isSpk(p)&&p!==d){s.cur=p.id;return}}}
function curMove(s,dir){const L=curList(s);if(!L.length)return;let i=L.findIndex(p=>p.id===s.cur);if(i<0){s.cur=L[0].id;return}s.cur=L[cl(i+dir,0,L.length-1)].id}
function stepHarm(s,dt){if(s.out)return;const H=s.H,N=SC[s.st].length;
  if(!H){if(s.hi<N){s.gapT-=dt;if(s.gapT<=0)startHarm(s);return}
    if(s.endT<0)s.endT=1.3;s.endT-=dt;if(s.endT<=0)beginOut(s);return}
  H.t+=dt;const d=s.P[H.doer],t=s.P[H.tgt];
  if(H.k==="mob"&&H.ph!=="done"){const m=eio(Math.min(1,H.t/MARCH));H.mob.forEach((id,i)=>{const p=s.P[id];p.x=lerp(p.x0,MOBD[i][0],m);p.y=lerp(p.y0,MOBD[i][1],m);p.march=H.t<MARCH});
    if(H.t<MARCH&&((H.t*2)|0)!==(((H.t-dt)*2)|0))snd("drum")}
  if(H.ph==="warn"){while(H.t>=.5*H.tk&&H.tk<6){snd("warn",H.tk);H.tk++}
    if(H.t>=WARN){H.ph="out";H.o=H.t-WARN;
      if(H.k==="stone"){const ty=Math.max(t.y,CRATE_B)+8;s.stone={t:0,l:0,f:0,x0:d.x+d.face*HAND.throw[0]*d.sc,y0:d.y+HAND.throw[1]*d.sc,x1:t.x,y1:ty}}
      else if(H.k==="purse"){s.pur={x:t.x+t.face*9,y:t.y-hOf(t)*.4,vy:-70,t:0,l:0};snd("purse");t.sq=.2}
      else if(H.k==="shove"){snd("shove");s.fx.push(["dust",t.x,t.y-8])}}
    return}
  H.o=H.t-WARN;const o=H.o;
  if(H.k==="stone"){const st=s.stone;if(st&&!st.l){st.t+=dt/.6;if(st.t>=1){st.t=1;st.l=1;snd("splash");s.fx.push(["splash",st.x1,st.y1]);d.po=null}}if(st&&st.l)st.f+=dt;if(o>=1.5)endHarm(s,false)}
  else if(H.k==="purse"){const pr=s.pur;if(pr&&!pr.l){pr.vy+=520*dt;pr.y+=pr.vy*dt;if(pr.y>=t.y-2){pr.y=t.y-2;pr.l=1;snd("purse");s.fx.push(["coin",pr.x,pr.y])}}if(pr&&pr.l)pr.t+=dt;if(o>=1.6)endHarm(s,false)}
  else if(H.k==="shove"){const dir=sgn(t.x-d.x)||1;d.ox=dir*(o<.15?14*o/.15:14*Math.exp(-4*(o-.15)));t.ox=o<.12?0:dir*9*Math.exp(-3*(o-.12))*Math.sin(Math.min(1,(o-.12)*9)*2);t.rot=o<.12?0:dir*.09*Math.exp(-3*(o-.12))*Math.sin((o-.12)*10);if(o>=1)endHarm(s,false)}
  else{if(H.t>=MARCH&&!H.arr){H.arr=1;s.door=1;snd("hush");s.fx.push(["hush",DOOR[0],DOOR[1]-40])}
    if(H.t>=MARCH+1.5){endHarm(s,false)}}}
function stepAmb(s,dt){s.ambT-=dt;
  if(s.ambT<=0){s.ambT=1.6+rnd(s)*1.6;const c=s.P.filter(p=>p.kind==="c"&&p.mode==="on"&&!p.role&&!p.mv&&p.mood==="c");
    const n=s.st===1?3:2;for(let i=0;i<n&&c.length;i++){const p=c.splice((rnd(s)*c.length)|0,1)[0];p.mood="j";p.mt=1.4+rnd(s)}
    if(c.length&&rnd(s)<.4){const p=c[(rnd(s)*c.length)|0];p.mood="ch";p.mt=1}
    const sp=s.P.filter(p=>isSpk(p)&&p.dn<=0);if(sp.length)snd("voice",(rnd(s)*5)|0)}
  if(s.cheerT>0)s.cheerT-=dt;if(s.wh){s.wh.t+=dt;if(s.wh.t>1.1)s.wh=null}
  if(s.mAct){s.mAct.t+=dt;if(s.mAct.t>s.mAct.d)s.mAct=null}}
function stepPeople(s,dt){for(const p of s.P){
  if(p.mv){const m=p.mv;m.t+=dt;const k=Math.min(1,m.t/m.d),e=eio(k);p.x=lerp(m.x0,m.x1,e);p.y=lerp(m.y0,m.y1,e);if(Math.abs(m.x1-m.x0)>1)p.face=m.x1>m.x0?1:-1;
    if(k>=1){const f=m.f;p.mv=null;if(!m.k)p.face=p.f0;if(f)f(s,p)}}
  p.mvg=!!p.mv||!!p.march;
  if(p.mode==="slink"){if(p.mv)p.al=1-cl((p.mv.t/p.mv.d-.35)/.65,0,1)}
  else if(p.mode==="gone"){p.al=0;p.gt-=dt;if(p.gt<=0){p.mode="back";p.x=p.hx;p.y=p.hy;p.mv=null;p.tint=TINTS[(rnd(s)*TINTS.length)|0];p.w=rnd(s)<.5}}
  else if(p.mode==="back"){p.al=Math.min(1,p.al+dt/.6);if(p.al>=1)p.mode="on"}
  if(p.kind==="c")p.pose=p.po||((s.cheerT>0||p.mood==="ch")?"cheer":"stand");
  else if(p.kind==="p"||p.kind==="s"){
    if(p.dn>0){p.dn-=dt;if(p.dn<=.5&&!p.ret){p.ret=true;moveTo(p,p.cx,SPY,.5)}if(p.dn<=0){p.dn=0;p.ret=false}}
    p.pose=p.dn>.5?"down":p.kind==="p"?"poet":"talk"}
  else if(p.kind==="q")p.pose=p.po||"pet";
  p.sq*=Math.max(0,1-dt*6);if(p.mt>0){p.mt-=dt;if(p.mt<=0)p.mood="c"}}}
function beginOut(s){s.endT=-1;s.out={k:s.st===2?"pet":"art",t:0,i:0}}
const QP=j=>({x:SIGN[0]-QSTEP*j,y:SIGN[1]+(j%2)*4});
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="art"){
    if(s.st===0){if(o.t>=.1&&!o.i){o.i=1;s.mAct={k:"offer",t:0,d:1.9};snd("art")}if(o.t>=2.0&&!o.r){o.r=1;s.fx.push(["recv",0,0])}if(o.t>=2.0&&!o.n){o.n=1;s.mAct={k:"nod",t:0,d:.9}}if(o.t>=2.8){goStage(s,1);return}}
    else{const po=spkOf(s,"poet");if(!o.i){o.i=1;po.dn=0;po.ret=false;po.mode="on";po.al=1;moveTo(po,WAND[0]+34,WAND[1]-8,1.8,null,true)}
      if(o.t>=2.0&&!o.a){o.a=1;snd("art")}if(o.t>=2.6&&!o.r){o.r=1;s.fx.push(["recv",0,0])}if(o.t>=2.6&&!o.n){o.n=1;s.mAct={k:"nod",t:0,d:.9}}if(o.t>=3.6){goStage(s,2);return}}
    return}
  /* the petition */
  if(!o.i){o.i=1;s.door=0;for(const p of s.P){if(p.mode!=="on"&&p.kind==="c"){p.mode="back";p.x=p.hx;p.y=p.hy;p.al=0;p.mv=null}if(p.role){p.role=null;p.po=null;if(p.mode==="on")moveTo(p,p.hx,p.hy,1.2)}p.mood="c"}
    const c=spkOf(s,"corn");if(c){c.dn=60;c.ret=true;moveTo(c,c.cx-30,CRATE_B+8,.6)}const k=spkOf(s,"cats");if(k){k.dn=60;k.ret=true;moveTo(k,k.cx+30,CRATE_B+8,.6)}}
  if(o.t>=1.4&&!o.p){o.p=1;const q=mk(s,{kind:"q",x:-24,y:486,hx:PETX,hy:SPY,sc:.92,w:true,tint:0xC8B8E0,pose:"pet",face:1,f0:1,al:1});o.qid=q.id;
    moveTo(q,PETX-34,486,1.5,(s2,qq)=>moveTo(qq,PETX,SPY,.5,(s3,q3)=>{q3.face=1;snd("art")},true),true)}
  if(o.t>=3.6&&!o.f){o.f=1;const L=s.P.filter(p=>p.kind==="c"&&p.mode==="on");L.sort((a,b)=>Math.hypot(a.hx-SIGN[0],a.hy-SIGN[1])-Math.hypot(b.hx-SIGN[0],b.hy-SIGN[1]));s.q=L.map(p=>p.id);s.nq=Math.min(NSIGN,L.length)}
  if(s.q&&!o.d){const n=s.nq;
    for(let k=0;k<n;k++){const p=s.P[s.q[k]];if(p.signed)continue;const j=k-s.sig;if(p.qj!==j){p.qj=j;const z=QP(j);moveTo(p,z.x,z.y,.5+.03*j,null,true)}}
    if(o.t>=5.0&&s.sig<n){const p=s.P[s.q[s.sig]];if(p.qj===0&&!p.mv){p.po="sign";s.sg+=dt;if(s.sg>=.55){s.sg=0;p.signed=true;p.po=null;p.face=1;p.mood="ch";p.mt=1.4;snd("sign");s.fx.push(["sign",GARL[0]+(GARL[1]-GARL[0])*s.sig/(n-1),GARL[2]]);s.sig++;moveTo(p,p.hx,p.hy,1,null);if(s.sig>=n)snd("pet")}}}
    if(s.sig>=n){o.h=(o.h||0)+dt;if(o.h>=1.2&&!o.n){o.n=1;s.mAct={k:"nod",t:0,d:.9};o.d=1;o.a=0}}}
  if(o.d){o.a+=dt;if(o.a>=2){s.won=true;return"win"}}}

PAINT.game({id:"corner",who:"mill",land:"l4",title:"Speakers’ Corner",
  setup:["Let them say what the crowd hates. Being offended isn’t being harmed.","Step in only when someone is about to be hurt."],
  how:"Tap the person about to cause harm. Leave the loud ones talking.",
  goal:"Stop only the people about to cause harm, and let every speaker talk.",
  ctl:"Tap the person about to cause harm (arrows move, Z taps).",
  stages:["The Corner","The Crowd","The Door"],
  lines:[null,"Now the crowd wants him quiet. Who’s doing the harm here?","In the square, that’s an opinion. At a man’s door, with torches, it’s something else."],
  win:"A loud square, a free square, and nobody in the canal. That’s the balance.",
  walk:["Take the book. Lend it to someone who disagrees with you.","Take the poems. When I was low, Wordsworth gave me back my feelings.","Take the petition. I brought one like it to Parliament. Every person counts for one."],
  fl:["The square stayed loud, and you kept watch.","You stopped most of the harms and left the speakers talking.","Every harm stopped and every speaker left to talk: that’s the balance."],
  flNext:["Watch for the ring, and tap only that person.","Stop every harm you can, and leave every speaker talking."],
  pad:true,ab:true,bloomT:3,art:ART,
  init(s){Object.assign(s,{stopped:0,silenced:0,played:0,taps:0,wrong:0,seed:7919,fx:[]});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    /* input first: taps (screen units), then the pad and keys (left, right = move the highlight; A = tap it) */
    if(!s.out){for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;tapPerson(s,hit(s,tp.x,tp.y),tp.x,tp.y)}
      if(inp.lTap||inp.rTap||inp.aTap){if(!s.padUsed){s.padUsed=true;if(s.H&&s.H.ph==="warn")padNear(s,s.P[s.H.doer])}else{if(inp.lTap)curMove(s,-1);if(inp.rTap)curMove(s,1);
        if(inp.aTap){const p=s.P[s.cur];if(p&&tappable(p))tapPerson(s,p,p.x,p.y);else snd("tick")}}}}
    stepPeople(s,dt);stepHarm(s,dt);stepAmb(s,dt);
    if(s.out){const r=stepOut(s,dt);if(r==="win")return"win"}},
  rate(s){const w=s.wrong<12;return w&&s.stopped>=11&&s.silenced===0?3:w&&s.stopped>=8&&lamp(s)>=4?2:1},
  /* auto: taps the doer 0.7 s into each warning (s.autoMode: "tap" | "skip" never taps | "pad" uses arrows and A | "silence" taps speakers, never a doer) */
  auto(s,inp){if(s.out||s.won)return;const m=s.autoMode||"tap",H=s.H;
    if(m==="silence"){if(!s.autoSil||s.t-s.autoSil>6){const p=s.P.find(q=>isSpk(q)&&tappable(q));if(p){s.autoSil=s.t;P.autoTap(inp,p.x,p.y-30)}}return}
    if(m==="skip"||!H||H.ph!=="warn"||H.t<(s.autoDelay||.7))return;const d=s.P[H.doer];
    if(m==="pad"){if(!s.padUsed){inp.rTap=true;return}if(s.cur===d.id){inp.aTap=true;return}const L=curList(s),a=L.findIndex(p=>p.id===s.cur),b=L.indexOf(d);if(b<a)inp.lTap=true;else inp.rTap=true;return}
    P.autoTap(inp,d.x+d.ox,d.y-hOf(d)*.5)},

  /* ---------- view ---------- */
  build(s){const V={T:{},ext:[],pf:{},o:{},stg:null,old:null,bst:-1,dk:0};s.V=V;
    V.scene=P.scene({land:"l4",layers:[{key:"back",depth:.45}],fallback:{sky:["#1c1430","#4a2a44"]}});
    const L=V.scene.layers[0],nd=L.node;nd.width=COVER[0];nd.height=COVER[1];nd.x=COVER[2];nd.y=COVER[3]+(L.fallback?0:BACKDY);
    if(L.fallback){nd.alpha=0;P.sprite(fbBack(),{x:COVER[2],y:COVER[3],ax:0,ay:0,w:COVER[0],h:COVER[1],parent:L.c})}
    V.grade=P.grade&&P.grade("l4");P.vignette&&P.vignette({strength:.4});V.bloom=P.bloom&&P.bloom({strength:.35});
    P.fx.sortableChildren=true;
    V.dusk=P.sprite(P.make("co-dusk",4,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(18,24,64,1)");g.addColorStop(.55,"rgba(40,34,84,.75)");g.addColorStop(1,"rgba(60,36,70,.5)");c.fillStyle=g;c.fillRect(0,0,w,h)}),{x:W/2,y:H/2,w:W+60,h:H+60,parent:P.fx,alpha:0,z:-100});
    V.key=P.light({x:70,y:180,r:260,color:AMB,intensity:.3,flicker:.25});
    V.dust=P.particles&&P.particles("dust",{x:0,y:0,w:W,h:H,parent:P.over,rate:4});
    V.top=new PIXI.Container();V.top.zIndex=50;V.top.sortableChildren=true;P.fx.addChild(V.top);
    V.rg=new PIXI.Graphics();V.rg.zIndex=1;V.top.addChild(V.rg);
    V.gl=new PIXI.Graphics();V.gl.blendMode="add";V.gl.zIndex=60;P.fx.addChild(V.gl);
    V.fg=new PIXI.Container();V.fg.zIndex=20;V.fg.sortableChildren=true;P.world.addChild(V.fg);
    const ma=!!P.tex("ml");V.mill=P.frames({tex:"ml",cols:ML.cols,rows:1,count:ML.cols,fps:1,anchor:[.5,.97],clips:ML.clips,style:{kind:"thinker",height:MILL[2],palette:{cloak:"#232028",skin:"#E3CDB4",trim:"#5A4A3A"}}},{x:MILL[0],y:MILL[1],scale:ma?ML.sc:1,parent:V.fg});
    V.mill.face(-1);V.mill.c.zIndex=MILL[1];V.msh=P.shadow&&P.shadow(V.mill.c,{w:52,h:12,alpha:.4});
    const wa=!!P.tex("walk");V.hero=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:12,anchor:[.5,1],clips:{idle:[0,0]},style:{kind:"wanderer",height:WAND[2]}},{x:WAND[0],y:WAND[1],scale:wa?WAND[2]/200:1,parent:V.fg});
    V.hero.face(1);V.hero.c.zIndex=WAND[1];V.hsh=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.45});
    V.plate=P.sprite(P.tex("plate")||P.make("co-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:390,ty:390,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm;
    if(V.bst!==s.st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    P.cam.rot=0;P.cam.shake=0;
    for(const e of s.fx)fxEvent(s,V,e);s.fx.length=0;
    viewStage(s,V,t,rm)},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
/* atlas sprite (game size = rect / 2) or a code-painted stand-in */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const sh=R[n]?"atl":"bk",r=R[n]||RB[n];let T=P.frameTex(sh,r);if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const r=R[n]||RB[n],sc=o.sc||1;return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:r[2]/(R[n]?2:BKS)*sc,h:r[3]/(R[n]?2:BKS)*sc,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint})}
/* a person's picture for a pose: the people sheet (special poses), else the folk sheet, else a code figure; returns {t,key,w,h} (w,h = game size at scale 1) */
const lkOf=p=>(((p.hx*73856093)^(p.hy*19349663)^((p.tint&0xFFFF)*83492791))>>>0); /* a crowd person's fixed pick among the idle figures (no random draw, so the seeded play is unchanged) */
const dark=c=>{const f=v=>(v*.68)|0;return f(c>>16&255)<<16|f(c>>8&255)<<8|f(c&255)}; /* the grey folk figures next to the painted ones: darker */
const soft=c=>{const f=v=>(v+(255-v)*.6)|0;return f(c>>16&255)<<16|f(c>>8&255)<<8|f(c&255)}; /* the painted figures take 40% of the code tint */
/* which painted figure a person shows: a name of the people sheet, or fm / fmc / fw / fwc (a folk cell) */
function ppName(V,p,po){const w=p.w?1:0;
  if(isSpk(p)){if(po==="down")return w?"signw":"down";return p.kind==="p"?"poet":(SPF[p.topic]||(w?"point":"talk"))}
  if(p.kind==="q")return"pet";
  if(po==="sign")return w?"signw":"sign";
  if(po==="throw"||po==="pick"||po==="shove"||po==="march"||po==="lead")return po;
  const L=PM[w?"w":"m"],k=L[lkOf(p)%L.length],ch=po==="cheer";
  if(k==="fm"||k==="fw")return V.fk?k+(ch?"c":""):(w?"point":"talk");
  return ch?(w?"point":"talk"):k}
/* a person's picture for a pose: the people sheet (all poses of the sheet and the idle crowd), else the folk sheet, else a code figure; returns {t,key,w,h,pp} (w,h = game size at scale 1) */
function look(V,p,po){const w=p.w?1:0;let key,t,cw,ch,pp=false;
  const nm=V.pp?ppName(V,p,po):null;
  if(nm&&nm in PPC.cell){const c=PPC.cell[nm];pp=true;key="p"+c;cw=PPC.cw;ch=PPC.ch;t=V.T[key]||(V.T[key]=P.frameTex("pp",[(c%PPC.cols)*cw,((c/PPC.cols)|0)*ch,cw,ch]))}
  else if(V.fk){const c=nm?{fm:0,fmc:1,fw:3,fwc:4}[nm]:FOLK.cell[FMAP[po]||"stand"]+(w?3:0);key="f"+c;cw=FOLK.cw;ch=FOLK.ch;t=V.T[key]||(V.T[key]=P.frameTex("folk",[c*cw,0,cw,ch]))}
  else{const f=FMAP[po]||"stand";key="c"+f+w;cw=80;ch=130;t=V.T[key]||(V.T[key]=figTex(f,w))}
  const u=pp?PPC.k:2;return V.T["L"+key]||(V.T["L"+key]={t,key,w:cw/u,h:ch/u,tw:t.orig.width,th:t.orig.height,pp})}
function mkFig(V,p){const sp=P.sprite(null,{ax:.5,ay:.97,parent:V.stg,z:0}),sh=P.sprite(shTex(),{x:0,y:0,w:36,h:10,parent:V.stg,z:-1,alpha:.32,tint:0x14102A});return V.pf[p.id]={sp,sh,k:"",L:null}}
function shTex(){return P.make("co-sh",64,16,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(255,255,255,0)");c.save();c.scale(1,h/w);c.fillStyle=g;c.fillRect(0,0,w,w);c.restore()})}
function upFig(s,V,p,f,t,rm){const vis=p.al>.02;f.sp.visible=vis;if(!vis){f.sh.visible=false;return}
  let po=p.pose;if(po==="talk"&&!V.pp&&(((s.t/1.7+p.id)|0)&1))po="point";if(V.cheer&&p.kind==="c"&&po==="stand")po="cheer";
  const L=look(V,p,po);if(f.k!==L.key){f.k=L.key;f.L=L;f.sp.texture=L.t}
  const sc=p.sc,sq=p.sq,br=rm?0:Math.sin(t*.0021+p.id*1.7)*.012+(isSpk(p)&&p.dn<=.5?Math.max(0,Math.sin(t*.013+p.id*2))*.014:0),sp=f.sp; /* a speaker talks: a small lift in rhythm */
  sp.scale.set(L.w*sc*(1+sq*.2)/L.tw*(p.face<0?-1:1),L.h*sc*(1-sq*.28+br)/L.th);
  const onC=(isSpk(p)||p.kind==="q")&&p.dn<=.5&&!p.mv&&p.y<=SPY+1,bob=p.mvg&&!rm?-Math.abs(Math.sin(t*.012+p.id))*3:0;
  sp.position.set(p.x+p.ox,p.y+bob);sp.rotation=p.rot+(p.mood==="j"&&!rm?Math.sin(t*.016+p.id)*.06:0);sp.zIndex=onC?CRATE_B+1:p.y+p.id*.001;sp.tint=L.pp?soft(p.tint):(V.pp?dark(p.tint):p.tint);sp.alpha=p.al;
  f.sh.visible=!onC;f.sh.position.set(p.x+p.ox,p.y+1);f.sh.alpha=.32*p.al;f.sh.scale.set(sc*.6)}
function buildStage(s,V){if(V.old)V.old.destroy({children:true});V.old=V.stg;V.bst=s.st;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
  for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];V.pf={};const O=V.o={};V.pp=!!P.tex("pp");V.fk=!!P.tex("folk");
  O.cr=CR[s.st].map(c=>spr(V,"crate",{x:c[1],y:SPY-CRATE_TOP,ax:.5,ay:0,parent:C,z:CRATE_B}));
  if(s.st===2)O.cr.push(spr(V,"crate",{x:PETX,y:SPY-CRATE_TOP,ax:.5,ay:0,parent:C,z:CRATE_B}));
  O.lamp=spr(V,"lamp",{x:LAMP[0],y:LAMP[1],ax:.5,ay:1,parent:C,z:LAMP[1]});O.lampL=P.light({x:LAMP[0],y:LAMP[1]-LAMP[2]+14,r:130,color:0xFFC870,intensity:.5,flicker:.4});V.ext.push(O.lampL);
  O.ic={};for(const p of s.P)if(isSpk(p)){const q=spr(V,ICON[p.topic],{x:p.cx,y:SPY-88,parent:V.top,z:3,sc:.8});V.ext.push(q);O.ic[p.id]=q}
  O.stone=spr(V,"stone",{x:0,y:0,parent:V.top,z:5,alpha:0});O.purse=spr(V,"purse",{x:0,y:0,parent:V.top,z:5,alpha:0,sc:.8});O.whi=spr(V,"whistle",{x:0,y:0,parent:V.top,z:6,alpha:0});O.book=spr(V,s.st===0?"bookLib":"bookPoem",{x:0,y:0,parent:V.top,z:6,alpha:0});
  V.ext.push(O.stone,O.purse,O.whi,O.book);O.bkS=RB[s.st===0?"bookLib":"bookPoem"].slice(2).map(v=>v/BKS);
  O.tors=[];for(let i=0;i<5;i++){const q=spr(V,"torch",{x:0,y:0,ax:.5,ay:1,parent:V.top,z:4,alpha:0,sc:.75});V.ext.push(q);O.tors.push(q)}
  if(s.st===2){O.door=spr(V,"door",{x:DOOR[0],y:DOOR[1],ax:.5,ay:1,parent:C,z:DOOR[1]});O.scr=new PIXI.Graphics();O.scr.zIndex=CRATE_B+2;C.addChild(O.scr);V.bk=!!P.tex("bk");O.scS=spr(V,"scroll",{x:PETX-21,y:SPY-1,ax:.5,ay:.9,parent:C,z:CRATE_B+2,alpha:0});O.scB=RB.scroll.slice(2).map(v=>v/BKS*.62); /* a rolled scroll 17 x 20 units on the crate, growing with each signature */
    O.gl=[];for(let i=0;i<NSIGN;i++){const q=spr(V,"lampOff",{x:GARL[0]+(GARL[1]-GARL[0])*i/(NSIGN-1),y:GARL[2]+3*Math.sin(Math.PI*i/(NSIGN-1))+2,ax:.5,ay:0,parent:V.top,z:2,alpha:0});V.ext.push(q);O.gl.push(q)}}}
const gx=i=>GARL[0]+(GARL[1]-GARL[0])*i/(NSIGN-1);
function viewStage(s,V,t,rm){const O=V.o,g=V.rg,gl=V.gl,H=s.H;g.clear();gl.clear();
  for(const p of s.P){let f=V.pf[p.id];if(!f)f=mkFig(V,p);upFig(s,V,p,f,t,rm)}
  /* dusk falls in code: darker with each stage and a little within it */
  const tg=[.06,.2,.34][s.st]+.1*Math.min(1,s.stT/55)+(s.out&&s.out.k==="pet"?.06:0);V.dk=V.dk+(tg-V.dk)*.02;V.dusk.alpha=V.dk*(V.bd||1);
  /* the Liberty lamp: five notches on its post, the lantern glows with what is left */
  const ln=lamp(s),lx=LAMP[0],ly=LAMP[1],top=ly-LAMP[2]+14,lb=V.lb==null?1:V.lb;
  for(let i=0;i<5;i++){const y=ly-34-i*19,on=i<ln;g.circle(lx,y,5.5).fill({color:LEAD,alpha:.8});g.circle(lx,y,4).fill({color:on?GOLD:0x4A4256,alpha:on?1:.9});if(on)gl.circle(lx,y,9).fill({color:GOLD,alpha:.22})}
  const lk=(ln/5)*lb,fl=rm?1:1+Math.sin(t*.006)*.06;O.lampL.set({intensity:(.12+.55*lk*(.6+.8*V.dk))*(V.lbi||1),r:(70+70*lk)*fl});
  gl.circle(lx,top,(10+16*lk)*fl).fill({color:0xFFD27A,alpha:.1+.2*lk});gl.circle(lx,top,5+4*lk).fill({color:0xFFF0C8,alpha:.35+.5*lk});
  /* speech bubbles (icons drawn by sprites; no words) */
  const fd=s.out&&s.out.k==="pet"?1-cl(s.out.t/1.2,0,1):1;
  for(const p of s.P){if(!isSpk(p))continue;const q=O.ic[p.id];if(!q)continue;q.alpha=0;if(fd<=.01)continue;const dn=p.dn>0&&fd>=1,bx=p.cx,by=SPY-88+(dn||rm?0:Math.sin(t*.003+p.id*2)*2),bc=dn?0x8A8794:0xF1E4C4,ba=(dn?.5:.97)*fd,la=(dn?.4:.9)*fd;
    const mob=H&&H.k==="mob"&&p.id===H.spk&&H.ph!=="done";
    g.roundRect(bx-26,by-22,52,44,12).fill({color:LEAD,alpha:.25*fd});g.roundRect(bx-25,by-23,50,42,12).fill({color:bc,alpha:ba}).stroke({width:2.2,color:LEAD,alpha:la});
    g.poly([bx-6,by+18,bx+6,by+18,bx+(bx<180?4:-4),by+30]).fill({color:bc,alpha:ba}).stroke({width:2.2,color:LEAD,alpha:la});
    q.position.set(bx,by-2);q.alpha=(dn?.35:1)*fd;if(mob&&!q.m){q.m=1;q.tint=0xFFB070}else if(!mob&&q.m){q.m=0;q.tint=0xFFFFFF}}
  /* the warning: a pulsing ring and a closing arc on the doer (and on the speaker in the march) */
  if(H&&H.ph==="warn"){const kk=H.t/WARN;for(let rn=0;rn<(H.k==="mob"?2:1);rn++){const p=s.P[rn?H.spk:H.doer],h=hOf(p),cx=p.x+p.ox,cy=p.y-h*.5,pu=rm?0:Math.sin(t*(.009+.013*kk))*3;
      g.ellipse(cx,cy,25+pu,h*.55+5+pu).stroke({width:6,color:LEAD,alpha:.55});g.ellipse(cx,cy,25+pu,h*.55+5+pu).stroke({width:3.2,color:WARNC,alpha:.95});
      g.moveTo(cx,cy-h*.55-21);g.arc(cx,cy-h*.55-12,9,-Math.PI/2,-Math.PI/2+(1-kk)*Math.PI*2).stroke({width:3.5,color:0xFFF0C8,alpha:.95});gl.circle(cx,cy,h*.5).fill({color:WARNC,alpha:.07+.06*kk})}
    const d=s.P[H.doer];
    if(H.k==="stone"){const st=O.stone;st.alpha=1;st.rotation=0;st.position.set(d.x+d.ox+d.face*HAND.throw[0]*d.sc,d.y+HAND.throw[1]*d.sc-5+(rm?0:Math.sin(t*.012)*1.5))}
    else if(H.k==="purse"){const tp=s.P[H.tgt],pu=O.purse;pu.alpha=.95;pu.position.set(tp.x+tp.face*9,tp.y-hOf(tp)*.4);g.moveTo(d.x+d.face*HAND.pick[0]*d.sc,d.y+HAND.pick[1]*d.sc).lineTo(pu.x-d.face*6,pu.y).stroke({width:2,color:WARNC,alpha:.8})}
    else if(H.k==="shove"){const x=d.x+d.face*(HAND.shove[0]+6)*d.sc,y=d.y+HAND.shove[1]*d.sc;for(const o of [0,9])g.poly([x+d.face*o,y-7,x+d.face*(o+8),y,x+d.face*o,y+7]).fill({color:WARNC,alpha:.9}).stroke({width:1.6,color:LEAD})}}
  else{O.stone.alpha=0;O.purse.alpha=0;
    if(s.stone){const st=s.stone,k=st.t;O.stone.alpha=st.l?Math.max(0,1-st.f/.5):1;O.stone.position.set(lerp(st.x0,st.x1,k),lerp(st.y0,st.y1,k)-4*46*k*(1-k));O.stone.rotation=k*7}
    if(s.pur){const pr=s.pur;O.purse.alpha=Math.max(0,1-Math.max(0,pr.t-.9)/.6);O.purse.position.set(pr.x,pr.y)}}
  /* the torch march: five torches and their flames (the door dims if it plays out) */
  const mob=H&&H.k==="mob"&&H.mob;for(let i=0;i<5;i++){const q=O.tors&&O.tors[i];if(!q)break;
    if(mob&&i<H.mob.length&&s.P[H.mob[i]].role){const p=s.P[H.mob[i]];const hd=HAND[p.role==="lead"?"lead":"march"];q.alpha=1;q.position.set(p.x+p.face*(hd[0]-(p.role==="lead"?3:0))*p.sc,p.y+(hd[1]+(p.role==="lead"?2:7))*p.sc);const fl=rm?1:1+Math.sin(t*.02+i*2)*.15;gl.circle(q.x,q.y-34,14*fl).fill({color:0xFFB050,alpha:.4});gl.circle(q.x,q.y-34,6*fl).fill({color:0xFFE8A0,alpha:.8})}else q.alpha=0}
  if(O.door){O.door.tint=s.door?0x6A6680:0xFFFFFF;if(!s.door&&s.out)gl.circle(DOOR[0]-22,DOOR[1]-70,14).fill({color:0xFFC870,alpha:.3})}
  /* whistle and the cursor */
  const w=O.whi;if(s.wh){const k=s.wh.t/1.1;w.alpha=Math.max(0,1-Math.max(0,k-.6)/.4);w.position.set(s.wh.x,s.wh.y-(rm?0:14*eo(Math.min(1,k*2))))}else w.alpha=0;
  if(s.padUsed&&!s.out){const c=s.P[s.cur];if(c&&tappable(c)){const h=hOf(c),x=c.x+c.ox;g.ellipse(x,c.y+1,20,7).stroke({width:3,color:LEAD,alpha:.6});g.ellipse(x,c.y+1,20,7).stroke({width:2,color:GOLD});g.poly([x-7,c.y-h-12,x+7,c.y-h-12,x,c.y-h-3]).fill({color:GOLD}).stroke({width:1.5,color:LEAD})}}
  /* jeers: small curls over the heads of the jeering; the crowd is warm, never a mob */
  for(const p of s.P)if(p.kind==="c"&&p.mood==="j"&&p.al>.5){const x=p.x,y=p.y-hOf(p)-4;for(const o of [-6,6]){g.moveTo(x+o-3,y).quadraticCurveTo(x+o,y-6,x+o+3,y).stroke({width:1.8,color:0xE8D8B8,alpha:.8})}}
  if(s.out&&s.out.k==="art")artOut(s,V,t,rm);
  if(O.gl){const n=s.sig;for(let i=0;i<NSIGN;i++){const on=i<n,q=O.gl[i];q.alpha=s.out&&s.out.k==="pet"?Math.min(1,s.out.t/1.2):0;q.texture=tex(V,on?"lampOn":"lampOff");
      if(on&&q.alpha>.5){gl.circle(q.x,q.y+19,11).fill({color:GOLD,alpha:.13})}}
    if(O.gl[0].alpha>.02){g.moveTo(O.gl[0].x,O.gl[0].y+1);for(let i=1;i<NSIGN;i++)g.lineTo(O.gl[i].x,O.gl[i].y+1);g.stroke({width:1.2,color:0x2A1E18,alpha:.55*O.gl[0].alpha})} /* the cord the lanterns hang from */
    const sc=O.scr;sc.clear();const q=s.out&&s.out.k==="pet"?s.P[s.out.qid]:null,ok=!!(q&&q.mode==="on"&&!q.mv);O.scS.alpha=V.bk&&ok?1:0;
    if(V.bk&&ok){const m=1+.025*s.sig+(s.sg>0&&!rm?.04*Math.sin(Math.min(1,s.sg/.55)*Math.PI):0);O.scS.width=O.scB[0]*m;O.scS.height=O.scB[1]*m;O.scS.rotation=-.08}
    if(!V.bk&&ok){const L=34+s.sig*5;sc.roundRect(PETX-26,SPY-26,22,L,3).fill({color:0xEFE2BE}).stroke({width:1.5,color:0x6A5030});
      for(let i=0;i<s.sig;i++)sc.moveTo(PETX-23,SPY-18+i*5).lineTo(PETX-9,SPY-18+i*5).stroke({width:1.4,color:0x3A2A20,alpha:.75})}}
  /* Mill: idle, a nod or a small gesture */
  const ma=s.mAct;V.mill.play(ma?ma.k:"idle");V.hero.play("idle");
  if(V.hsh)V.hsh.set({alpha:.45})}
/* the artifact outro: Stage I the book goes from Mill's hands to the Wanderer; Stage II the poet hands over his poems */
function artOut(s,V,t,rm){const o=s.out,b=V.o.book,gl=V.gl;let x,y,a=0;
  if(s.st===0){const k=eio(cl((o.t-.5)/1.5,0,1));a=o.t>=.4?1:0;x=lerp(MILL[0]-24,WAND[0]+18,k);y=lerp(MILL[1]-52,WAND[1]-58,k)-(rm?0:44*Math.sin(Math.PI*k))}
  else{const po=s.P.find(p=>p.kind==="p"),k=eio(cl((o.t-2.0)/.6,0,1));a=o.t>=.3?1:0;x=lerp(po.x-12*po.face,WAND[0]+14,k);y=lerp(po.y-40,WAND[1]-52,k)}
  const kk=s.st===0?cl((o.t-.4)/.5,0,1):cl((o.t-.3)/.5,0,1),m=.55+.45*eo(kk);b.alpha=a*Math.min(1,kk*3+.1);b.width=V.o.bkS[0]*m;b.height=V.o.bkS[1]*m;b.rotation=s.st===0?lerp(-.3,.12,eio(cl((o.t-.5)/1.5,0,1))):.1;b.position.set(x,y);gl.circle(x,y,18+(rm?0:3*Math.sin(t*.008))).fill({color:GOLD,alpha:.28})}
function fxEvent(s,V,e){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="stop"){P.burst(x,y,{preset:"sparks",n:14,color:GOLD});P.pulse(x,y,{color:GOLD,r:46,dur:.45})}
  else if(e[0]==="sil"){P.burst(x,y,{preset:"dust",n:10,color:0xB8AFC4});P.pulse(x,y,{color:0x8A8794,r:40,dur:.5})}
  else if(e[0]==="lamp"){P.pulse(x,y,{color:GOLD,r:50,dur:.6})}
  else if(e[0]==="recv"){V.hero.squash(.15);P.burst(WAND[0],WAND[1]-50,{preset:"sparks",n:10,color:GOLD})}
  else if(e[0]==="splash"){P.burst(x,y,{preset:"dust",n:12,color:0xDDE8F4});P.pulse(x,y,{color:0xBFD0E6,r:34,dur:.5})}
  else if(e[0]==="coin"){P.burst(x,y,{preset:"sparks",n:6,color:0xFFE9A8})}
  else if(e[0]==="dust"){P.burst(x,y,{preset:"dust",n:10,color:0xD8CBB0})}
  else if(e[0]==="hush"){P.pulse(x,y,{color:0x6A6680,r:60,dur:.8})}
  else if(e[0]==="sign"){P.burst(x,y+12,{preset:"sparks",n:10,color:GOLD});P.pulse(x,y+12,{color:GOLD,r:30,dur:.5})}
  else if(e[0]==="none"){P.burst(x,y,{preset:"dust",n:4,color:0xD8CBB0});P.pulse(x,y,{color:0xD8CBB0,r:26,dur:.35})}
  else if(e[0]==="miss"){P.pulse(x,y,{color:0xD8CBB0,r:20,dur:.3})}}
/* bloom 3 s: the square at dusk, more crates and speakers behind, the lamp burns bright, the petition banner runs long with names. 2 lanterns add shafts, 3 add motes. The plate fades in over the last second. */
function bloomView(s,V,k){const O=V.o,fl=s._fl||1,rm=P.rm||!!s.rm,T=3;
  if(!V.bl){V.bl={ex:[]};
    for(const x of [124,188,252]){const c=spr(V,"crate",{x,y:442-CRATE_TOP,ax:.5,ay:0,parent:V.stg,z:442+(CRATE_H-CRATE_TOP)*.85,sc:.85,alpha:0});const p={id:900+x,kind:"s",topic:"x",x,y:442,hx:x,hy:442,sc:.85,w:x===188,tint:TINTS[x%10],face:x<190?1:-1,f0:1,pose:"talk",mode:"on",al:0,ox:0,rot:0,sq:0,mv:null,dn:0,mood:"c"};
      const f=mkFig(V,p);V.bl.ex.push({c,p,f})}
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:LAMP[0]+30,y:240,angle:-20,count:4,length:520,width:60,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:20,y:380,w:320,h:280,parent:P.fx,rate:8})}
  const a=cl((k-.1)/.4,0,1),B=V.bl;
  for(const e of B.ex){e.c.alpha=a;e.p.al=a;e.p.pose=(e.p.x%2)?"talk":"point";upFig(s,V,e.p,e.f,s.t*1000,rm);e.f.sp.zIndex=470;e.f.sh.visible=false;
    const g=V.rg,bx=e.p.x,by=442-70;g.roundRect(bx-15,by-11,30,22,8).fill({color:0xF1E4C4,alpha:.9*a}).stroke({width:1.6,color:LEAD,alpha:.8*a});for(const o of [-6,0,6])g.circle(bx+o,by,1.8).fill({color:0x6A5030,alpha:a})}
  V.cheer=k>.25;V.lb=1+.6*k;V.lbi=1+.7*k;V.bd=1;V.dk+=((.52)-V.dk)*.05;
  const g=V.rg,gl=V.gl;if(O.gl)for(let i=0;i<NSIGN;i++){const q=O.gl[i];q.alpha=1;q.texture=tex(V,"lampOn");gl.circle(q.x,q.y+19,11+3*k).fill({color:GOLD,alpha:.15})}
  /* the petition banner: parchment between the lamp and the door, names as ink lines, growing from the left */
  const x0=LAMP[0]+22,x1=DOOR[0]-18,y0=300,len=(x1-x0)*(rm?1:eo(cl(k/.7,0,1))),m=40;
  g.moveTo(x0,y0);for(let i=1;i<=m;i++){const u=i/m*len/(x1-x0);if(u>1)break;g.lineTo(x0+u*(x1-x0),y0+12*Math.sin(Math.PI*u))}
  g.stroke({width:20,color:0xEFE2BE,alpha:.96});g.stroke({width:1.6,color:0x6A5030,alpha:.7});
  for(let i=0;i<m;i++){const u=i/m*len/(x1-x0);if(u>1||i%2)continue;const yy=y0+12*Math.sin(Math.PI*u);g.moveTo(x0+u*(x1-x0),yy-6).lineTo(x0+u*(x1-x0)+3,yy+6).stroke({width:1.4,color:0x3A2A20,alpha:.7})}
  if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  V.plate.alpha=rm?1:cl((k-(T-1)/T)/(1/T),0,1)}
/* ---------- code stand-ins (used only when the art is missing) ---------- */
function fbBack(){return P.make("co-back",234,416,(c,w,h)=>{const U=(x,y)=>[(x+54)/2,(y+26)/2],gr=(y0,y1,a,b)=>{const q=c.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  c.fillStyle=gr(0,U(0,150)[1],"#5a6a9a","#f0b878");c.fillRect(0,0,w,h);
  const rt=U(0,135)[1],gd=U(0,GROUND1)[1];c.fillStyle="rgba(255,236,200,.35)";for(let i=0;i<4;i++)c.fillRect(10+i*50,rt-30-i*6,40,5);
  for(let i=0;i<7;i++){const x0=U(-54+i*68,0)[0],bw=34,col=["#8a5a48","#7a4e42","#946450"][i%3];c.fillStyle=gr(rt,gd,col,"#6a4438");c.fillRect(x0,rt-((i*7)%10),bw,gd-rt);
    c.fillStyle="#e9d6b0";c.fillRect(x0,gd-30,bw,30);for(let r=0;r<4;r++)for(let q=0;q<2;q++){c.fillStyle=(r+q+i)%5===0?"rgba(255,206,120,.75)":"rgba(70,80,110,.55)";c.fillRect(x0+5+q*15,rt+8+r*20,9,13)}}
  const cy0=U(0,305)[1];c.fillStyle=gr(cy0,gd,"#3e5a6a","#5a6a70");c.fillRect(0,cy0,U(250,0)[0],gd-cy0);c.fillStyle="#cdbfa6";c.fillRect(0,gd-3,U(250,0)[0],4);
  const sx=U(250,0)[0],sg=U(0,GROUND2)[1];c.fillStyle=gr(rt,sg,"#9a6a50","#6e4838");c.fillRect(sx,rt+20,w-sx,sg-rt-20);c.fillStyle="#b9a888";c.fillRect(sx,sg-4,w-sx,5);
  c.fillStyle=gr(gd,h,"#cdbfa8","#6a6070");c.fillRect(0,gd,sx,h-gd);c.fillRect(sx,sg,w-sx,h-sg);
  c.strokeStyle="rgba(90,76,70,.12)";c.lineWidth=1;for(let j=0;j<12;j++){const y=gd+4+j*j*1.5+j*5;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  const vg=c.createRadialGradient(w/2,h*.55,h*.2,w/2,h*.55,h*.7);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(30,20,50,.4)");c.fillStyle=vg;c.fillRect(0,0,w,h)})}
function figTex(f,w){return P.make("co-fig-"+f+w,80,130,(c)=>{const cx=40,coat=w?"#B6A8C8":"#B8B4C6",sk="#E8D2BC",dk="#6a6078";
  c.save();if(f==="lean"){c.translate(cx,124);c.rotate(.14);c.translate(-cx,-124)}
  const body=(a,b)=>{const g=c.createLinearGradient(0,40,0,124);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  if(w){c.fillStyle=body("#C8BCD8","#8a7e9c");c.beginPath();c.moveTo(cx-12,50);c.lineTo(cx+12,50);c.lineTo(cx+22,124);c.lineTo(cx-22,124);c.closePath();c.fill()}
  else{c.fillStyle="#6a6478";c.fillRect(cx-12,84,10,40);c.fillRect(cx+2,84,10,40);c.fillStyle=body("#CAC6D6","#8a8698");c.beginPath();c.roundRect(cx-15,44,30,46,6);c.fill()}
  const arm=(x0,y0,x1,y1)=>{c.strokeStyle=coat;c.lineWidth=8;c.lineCap="round";c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.fillStyle=sk;c.beginPath();c.arc(x1,y1,4.5,0,7);c.fill()};
  if(f==="cheer"){arm(cx-12,52,cx-24,18);arm(cx+12,52,cx+24,18)}else if(f==="lean"){arm(cx+10,54,cx+34,60);arm(cx+6,56,cx+30,68)}else{arm(cx-14,54,cx-16,84);arm(cx+14,54,cx+16,84)}
  c.fillStyle=sk;c.beginPath();c.arc(cx,32,11,0,7);c.fill();
  if(w){c.fillStyle="#9a8ab0";c.beginPath();c.ellipse(cx,26,13,11,0,Math.PI,0);c.fill()}else{c.fillStyle="#7a7088";c.beginPath();c.ellipse(cx,24,13,5,0,0,7);c.fill();c.fillRect(cx-9,18,18,6)}
  c.fillStyle="rgba(255,240,220,.2)";c.fillRect(cx-14,46,5,36);c.restore()})}
function fbTex(n){const r=R[n]||RB[n],w=r[2],h=r[3];return P.make("co-fb-"+n,w,h,(c)=>{
  const grd=(a,b)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  if(n==="lamp"){c.fillStyle=grd("#8a6a3a","#3a2a18");c.fillRect(w/2-4,60,8,h-72);c.fillRect(w/2-14,h-14,28,12);c.fillStyle="rgba(240,230,200,.45)";c.beginPath();c.moveTo(w/2-16,14);c.lineTo(w/2+16,14);c.lineTo(w/2+11,56);c.lineTo(w/2-11,56);c.closePath();c.fill();c.strokeStyle="#5a4020";c.lineWidth=3;c.stroke();c.fillStyle="#5a4020";c.fillRect(w/2-12,8,24,7)}
  else if(n==="door"){c.fillStyle="#9a8a70";c.fillRect(0,0,w,h);c.fillStyle=grd("#3a5a40","#1e3224");c.fillRect(18,34,w-36,h-34);c.fillStyle="rgba(0,0,0,.2)";c.fillRect(30,50,w-60,56);c.fillRect(30,120,w-60,50);c.fillStyle="#d8b860";c.beginPath();c.arc(w-30,h*.62,4,0,7);c.fill();c.fillStyle="#e0c068";for(let i=0;i<5;i++){c.beginPath();c.ellipse(w/2-24+i*12,18,3,9,0,0,7);c.fill()}c.fillStyle="#7a6a54";c.fillRect(8,h-14,w-16,14)}
  else if(n==="crate"){c.fillStyle=grd("#b88a52","#6a4a28");c.fillRect(4,14,w-8,h-14);c.fillStyle="#cfa468";c.fillRect(4,6,w-8,14);c.strokeStyle="rgba(50,30,10,.45)";c.lineWidth=2;for(let i=1;i<3;i++){c.beginPath();c.moveTo(4,14+i*(h-14)/3);c.lineTo(w-4,14+i*(h-14)/3);c.stroke()}}
  else if(n==="stone"){c.fillStyle=grd("#b4b0b8","#6a6670");c.beginPath();c.ellipse(w/2,h/2,w*.42,h*.4,0,0,7);c.fill()}
  else if(n==="purse"){c.fillStyle=grd("#9a6a3a","#5a3a1e");c.beginPath();c.ellipse(w/2,h*.62,w*.38,h*.32,0,0,7);c.fill();c.fillStyle="#d8b860";c.fillRect(w/2-8,h*.2,16,8)}
  else if(n==="whistle"){c.fillStyle=grd("#f0d070","#a07a28");c.beginPath();c.roundRect(4,8,w-20,h-14,8);c.fill();c.strokeStyle="#d8b860";c.lineWidth=2;c.beginPath();c.arc(w-8,h/2,6,0,7);c.stroke()}
  else if(n==="torch"){c.fillStyle=grd("#8a6a3a","#4a3018");c.fillRect(w/2-3,30,6,h-30);c.fillStyle="#3a2a20";c.beginPath();c.ellipse(w/2,26,8,14,0,0,7);c.fill()}
  else if(/^i[A-Z]/.test(n)){c.strokeStyle="#6a4a20";c.fillStyle="#C88A38";c.lineWidth=3;
    if(n==="iClock"){c.fillRect(w*.38,h*.3,w*.24,h*.6);c.beginPath();c.arc(w/2,h*.28,w*.2,0,7);c.fillStyle="#F1E4C4";c.fill();c.stroke();c.beginPath();c.moveTo(w/2,h*.28);c.lineTo(w/2+4,h*.18);c.moveTo(w/2,h*.28);c.lineTo(w/2+8,h*.3);c.stroke();c.fillStyle="#C88A38";c.beginPath();c.moveTo(w*.34,h*.14);c.lineTo(w/2,h*.02);c.lineTo(w*.66,h*.14);c.fill()}
    else if(n==="iCats"){c.fillStyle="#9a8a9a";c.beginPath();c.ellipse(w*.4,h*.62,w*.22,h*.26,0,0,7);c.fill();c.beginPath();c.arc(w*.4,h*.3,w*.15,0,7);c.fill();c.fillStyle="#6a5a6a";c.beginPath();c.ellipse(w*.76,h*.82,w*.12,h*.1,0,0,7);c.fill()}
    else if(n==="iPigeon"){c.fillStyle="#8a9ab0";c.beginPath();c.ellipse(w*.5,h*.55,w*.28,h*.2,-.2,0,7);c.fill();c.beginPath();c.arc(w*.72,h*.38,w*.1,0,7);c.fill();c.fillStyle="#d8a050";c.fillRect(w*.8,h*.37,w*.1,3)}
    else if(n==="iCorn"){c.strokeStyle="#C8A030";c.lineWidth=4;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(w/2,h*.9);c.lineTo(w/2+i*9,h*.14);c.stroke()}c.fillStyle="#F0D060";c.beginPath();c.arc(w*.7,h*.82,w*.09,0,7);c.fill()}
    else{c.fillStyle="#F1E4C4";c.fillRect(w*.2,h*.45,w*.6,h*.34);c.strokeRect(w*.2,h*.45,w*.6,h*.34);c.fillStyle="#F0C040";c.beginPath();c.arc(w*.62,h*.34,w*.1,0,7);c.fill();c.strokeStyle="#4a8a40";c.beginPath();c.moveTo(w*.62,h*.4);c.lineTo(w*.58,h*.55);c.stroke()}}
  else if(/^book/.test(n)){c.fillStyle=n==="bookLib"?"#7a3a38":"#3a5a6a";c.fillRect(6,12,w-12,h-24);c.fillStyle="#E8D9B0";c.fillRect(w-18,16,6,h-32);if(n==="bookPoem"){c.fillStyle="#d8b860";c.fillRect(w/2,h-14,5,12)}}
  else if(n==="scroll"){c.fillStyle="#EFE2BE";c.fillRect(8,14,w-16,h-28);c.fillStyle="#d8c898";c.beginPath();c.ellipse(10,h/2,7,h/2-12,0,0,7);c.fill();c.fillStyle="#a03030";c.fillRect(w/2-3,10,6,h-20)}
  else{const on=n==="lampOn";c.fillStyle=on?"#FFE8A0":"#C8C0B0";c.beginPath();c.roundRect(8,14,w-16,h-26,8);c.fill();c.strokeStyle="#5a4020";c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,14);c.stroke();if(on){c.fillStyle="#FFB040";c.beginPath();c.arc(w/2,h*.55,6,0,7);c.fill()}}})}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#1e2e55");g.addColorStop(.38,"#e8a860");g.addColorStop(.45,"#4a3a58");g.addColorStop(1,"#1a1626");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#ffd98a";c.fillRect(w*.12,h*.5,3,h*.2);c.beginPath();c.arc(w*.13,h*.5,5,0,7);c.fill();for(let i=0;i<8;i++){c.fillStyle="rgba(30,20,40,.8)";c.fillRect(w*.2+i*7,h*.7,5,9)}
  c.strokeStyle="#efe2be";c.lineWidth=3;c.beginPath();c.moveTo(w*.2,h*.62);c.quadraticCurveTo(w*.5,h*.7,w*.8,h*.62);c.stroke()}
})();
