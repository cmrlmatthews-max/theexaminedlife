/* Butterfly Dream (butterfly): Zhuangzi, Level III. Brief C.17 of examined-life-build-plan-6.md (Plan 6, painted, take-over run).
   A garden of 12 x 15 cells, fixed camera, seen from slightly above. One figure in three forms: the Wanderer (walks, pulls levers, stands on stone),
   the butterfly (flies over hedges, crosses water only on flowers of its own world, rides wind currents), the fish (Stage III, swims under bridges, through water gates).
   Tap a spot to go there (path search on the grid, fixed upper count). Tap your figure to change; a change rests 0.5 s. A refused change: refused++.
   Stage I Two Worlds: hedge (butterfly), lever (Wanderer) opens the gate, flower bridge over the stream; ends when the butterfly lands on the hand. Butterfly.
   Stage II Following the Gaps: currents; with a current the butterfly is carried fast across the wide gap (only that way); against it is pushed back (against += s). Knife.
   Stage III The River Hao: lever opens the water gate; become a fish; under the plank bridge, through the gate to the tree; the card; either answer wins. Pot.
   Lanterns: 2 = against < 4 s and refused <= 3; 3 = against < 1 s and refused <= 1. Art handoff: tools/kits/p52/butterfly.art.md. Frame: FRAMES-l1.md (tight cover). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={walk:"722a3398001272ffef27395bfcc9f0e9.webp",back1:"7e015819bdd4b0d2cf4bb306b76e125f.webp",back2:"fafda31f72ff3cd68aadd15247f12ea3.webp",back3:"f5ed22eb2ae8ee4f8610e8f83e71f873.webp",spr:"f72901ce46a1e6f8dc6ce1f76c69e31f.png",frm:"0294cdffec815f1e403bb19072572a08.png",plate:"21dda3837e0db78c79ea0d72b506c811.webp"}; /* painted: three backs (tight cover), props atlas 1024x768, forms 1152x480 (6 x 2 cells of 192 x 240), plate 1080x2340 */
const COVER=[468,832,-54,-26]; /* tight cover: layer node width, height, x, y; the camera stays at (180,390) */
let GX0=12,GY0=168;const CS=28,NC=12,NR=15; /* grid: left x, top y (set per stage by org), cell size, columns, rows */
const ORG=[[2,174],[13,170],[12,168]]; /* grid origin of each stage: fitted to the painted back (the paintings do not share one grid) */
const org=n=>{const o=ORG[n]||ORG[0];GX0=o[0];GY0=o[1]};
const ZHS=[[306,160],[290,192],[322,206]]; /* Zhuangzi's feet by stage (terrace, courtyard, bank) */
const FRM={cols:6,rows:2,sc:.4167,bsc:.27,fsc:.3,an:.96}; /* "frm" sheet: grid, scale of figures (2.4 px per unit), scale of the butterfly and of the fish, feet row of a cell */
const SPRN=["hedge","lever-up","lever-down","gate-closed","gate-open","watergate-closed","watergate-open","pier","flower","plank-bridge","knife-block","clay-pot"]; /* "spr" sheet order: 4 columns x 3 rows of 256 px cells */
const SPR={hedge:[32,32],"lever-up":[24,36],"lever-down":[30,30],"gate-closed":[56,40],"gate-open":[56,41],"watergate-closed":[112,100],"watergate-open":[112,100],pier:[56,32],flower:[28,22],"plank-bridge":[112,70],"knife-block":[40,26],"clay-pot":[26,30]}; /* game sizes (units) of each prop, from the placed boxes of the atlas */
const R={hedge:[24,40,207,208],"lever-up":[316,40,136,208],"lever-down":[537,40,205,208],"gate-closed":[792,100,208,148],"gate-open":[24,350,208,154],"watergate-closed":[280,296,207,208],"watergate-open":[536,296,207,208],pier:[792,384,208,120],flower:[24,598,208,162],"plank-bridge":[280,608,208,152],"knife-block":[536,624,208,136],"clay-pot":[807,552,177,208]}; /* "spr" atlas rects (px), drawn at the game size above */
/* stage maps, 12 columns x 15 rows. . lawn  h hedge  w water  f flower (water, butterfly world only)  x wall  g gate  G water gate  X gap  P stone pier  L lever  B plank bridge  e end  T pool */
const M=[[".....e......","............","............","............","............","............","wwwwwwwfwwww","............","............","xxxxxxggxxxx","..........L.","hhhhhhhhhhhh","............","............","............"],
 [".....ee.....","xxxxxggxxxxx","............","............","............","............","............","XXXXXXXXXXXX","XXXXXXXXXXXX","XXXXXXXXPPLX","XXXXXXXXXXXX","............","............","............","............"],
 ["xxxxxxxxxxxx","xxxxxxxxxxxx","...wwwwwww..","...wwwTTww..","....wwww....","....GGGG....","....wwww....","....wwww....","....wwww....","....BBBB....","....wwww....","....wwwwhhhh","....wwww....","....wwww..L.","....wwww...."]];
/* wind currents (> < ^ v): Stage II only. Stream 1 (1,13) east, north along column 3, east along row 9 to the pier; stream 2 north from the pier along column 9; a lane west along row 5 in the second room; stream 3 south along column 8 from the second room back to the pier (so the way back never goes against the wind) */
const CU=[0,0,0].map(()=>Array(NR).fill("............"));
CU[1]=["............","............","............","............","............","......<<<<<.","........v...","........v^..","........v^..","...>>>>>....","...^........","...^........","...^........",".>>^........","............"];
const FISHL=[[5,8],[6,12],[5,6],[6,10],[5,13],[6,7]]; /* river cells where a decorative fish leaps, in turn */
const START=[[2,13],[1,14],[2,13]]; /* the Wanderer's start cell of each stage */
const BASE=[46,58,72],WITH=2.8,AGM=.3,REST=.5; /* units per second by form; speed factor with a current; against a current; seconds a change rests */
const PUSH=[.5,.3]; /* against a current: seconds pressing in, seconds carried back */
const PULLT=[.35,.9],OUTT=[3,3,3]; /* lever: seconds to the pull and to the end; outro lengths by stage */
const CARD=[22,300,316,104],CB=[[24,420,150,54],[186,420,150,54]],CARDQ="Were you the Wanderer dreaming of a butterfly, or a butterfly dreaming of the Wanderer?",CARDA=["The Wanderer","The butterfly"]; /* answer card: panel, two buttons (x,y,w,h), text */
const THUMB=660,HIT=24,LEVR=34; /* taps below y 660 are the thumb zone; figure hit radius; lever tap reach */
const GOLD=0xF5C66A,LEAD=0x100B15,VIOL=0xB9A6FF,TEAL=0x58B8B0,SAGE=0x8FAE86;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const cx=c=>GX0+CS*c+CS/2,cyc=r=>GY0+CS*r+CS/2,DIRS=[[1,0],[-1,0],[0,1],[0,-1]],DV={">":[1,0],"<":[-1,0],"^":[0,-1],v:[0,1]};
const snd=n=>{if(typeof sfx==="function")try{sfx("bf_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.bf_up){Object.assign(SFX,{
  bf_up:()=>{aArp([7,12,16,19,24],.05,{d:.5,v:.04,lp:3600});aNoise(.4,{type:"highpass",f:2600,to:4600,q:.5,a:.1,v:.02})},
  bf_down:()=>{aArp([19,16,12,7],.06,{d:.5,v:.04,lp:3000});aNoise(.4,{type:"highpass",f:4200,to:2400,q:.5,a:.1,v:.02})},
  bf_no:()=>{aTone(AN(-12),.28,{v:.035,type:"triangle",lp:500});aNoise(.25,{type:"highpass",f:3000,q:.5,a:.1,v:.012})},
  bf_lever:()=>{aNoise(.45,{type:"bandpass",f:320,to:210,q:3,a:.05,v:.05});aTone(AN(-17),.35,{v:.04,type:"triangle",lp:420});aNoise(.6,{type:"lowpass",f:500,to:900,q:.4,a:.2,v:.04,at:.35})},
  bf_ride:()=>{aNoise(.7,{type:"bandpass",f:800,to:2200,q:.5,a:.2,v:.05});aTone(AN(12),.4,{v:.02,type:"triangle",lp:2000,at:.1})},
  bf_against:()=>{aTone(AN(14),.2,{v:.02,type:"triangle",lp:1800,to:AN(11)});aNoise(.25,{type:"bandpass",f:1800,q:.8,a:.05,v:.025})},
  bf_leap:()=>{aNoise(.4,{f:1700,to:600,q:.4,a:.04,v:.045});aTone(AN(19),.3,{v:.03,type:"triangle",lp:2600,at:.12})},
  bf_tap:()=>aTone(AN(2),.06,{v:.025,type:"triangle",lp:1800}),
  bf_land:()=>aArp([12,19,24],.09,{d:.6,v:.04,lp:3400}),
  bf_answer:()=>{aArp([0,4,7,12,16,19],.1,{d:1.4,v:.05,lp:3000});aArp([7,11,14,19,23],.12,{d:1.4,v:.03,lp:3400,at:.3})}});
  if(typeof GAP!=="undefined"){GAP.bf_tap=.08;GAP.bf_against=.5;GAP.bf_ride=.5;GAP.bf_no=.2}}

/* ---------- rules ---------- */
const ch=(s,c,r)=>c<0||r<0||c>=NC||r>=NR?"x":M[s.st][r][c],cu=(s,c,r)=>c<0||r<0||c>=NC||r>=NR?".":CU[s.st][r][c];
/* can form f (0 Wanderer, 1 butterfly, 2 fish) be in cell (c,r)? Only the butterfly crosses hedges, flowers and (with a current) the gap; only the fish swims */
function can(s,f,c,r){const t=ch(s,c,r);
  if(f===0)return t==="."||t==="P"||t==="B"||t==="e"||(t==="g"&&s.open===1);
  if(f===1){if(t==="."||t==="h"||t==="P"||t==="B"||t==="e"||t==="f")return true;if(t==="g")return s.open===1;return t==="X"&&cu(s,c,r)!=="."}
  return t==="w"||t==="T"||t==="B"||(t==="G"&&s.open===1)}
/* speed factor of the step a -> b: > 1 with a current, -1 against it, 1 else (the butterfly only) */
function edge(s,f,a,b){if(f!==1)return 1;const dx=b[0]-a[0],dy=b[1]-a[1],da=DV[cu(s,a[0],a[1])],db=DV[cu(s,b[0],b[1])];
  const w=(da&&da[0]===dx&&da[1]===dy)||(db&&db[0]===dx&&db[1]===dy),g=(da&&da[0]===-dx&&da[1]===-dy)||(db&&db[0]===-dx&&db[1]===-dy);return w&&!g?WITH:g&&!w?-1:1}
/* Dijkstra over the 180 cells (fixed upper count of rounds): with a current costs .4, against 7, else 1 */
function route(s,f,sc,sr){const N=NC*NR,d=new Float32Array(N).fill(1e9),pv=new Int16Array(N).fill(-1),dn=new Uint8Array(N);d[sr*NC+sc]=0;
  for(let it=0;it<N;it++){let u=-1,b=1e9;for(let i=0;i<N;i++)if(!dn[i]&&d[i]<b){b=d[i];u=i}if(u<0)break;dn[u]=1;const uc=u%NC,ur=(u/NC)|0;
    for(const q of DIRS){const vc=uc+q[0],vr=ur+q[1];if(vc<0||vr<0||vc>=NC||vr>=NR||!can(s,f,vc,vr))continue;const m=edge(s,f,[uc,ur],[vc,vr]),w=m>1?.4:m<0?7:1,v=vr*NC+vc;if(d[u]+w<d[v]){d[v]=d[u]+w;pv[v]=u}}}
  return{d,pv}}
function pathTo(R,sc,sr,gc,gr){const out=[];let u=gr*NC+gc;for(let i=0;i<NC*NR&&u!==sr*NC+sc;i++){if(u<0)return null;out.push([u%NC,(u/NC)|0]);u=R.pv[u]}return u===sr*NC+sc?out.reverse():null}
function leverCell(s){const m=M[s.st];for(let r=0;r<NR;r++){const c=m[r].indexOf("L");if(c>=0)return[c,r]}return null}
const adj=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
function setPos(s){const c=s.to?lerp(cx(s.c),cx(s.to[0]),s.sp):cx(s.c),r=s.to?lerp(cyc(s.r),cyc(s.to[1]),s.sp):cyc(s.r);s.x=c;s.y=r+8}
function setStage(s,n){org(n);s.st=n;s.stT=0;s.c=START[n][0];s.r=START[n][1];s.f=0;s.path=[];s.to=null;s.sp=0;s.mul=1;s.act=null;s.rest=0;s.open=0;s.go=0;s.lv=0;s.pullTo=null;s.out=null;s.card=null;s.zh="idle";s.face=1;s.wb=0;s.morphT=0;s.morphF=0;s.tapAt=null;s.edgeK="";s.ai=0;setPos(s)}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)}
function fxp(s,k,x,y){s.fx.push([k,x,y])}
function refuse(s,why){s.refused++;if(s.refused%3===0&&typeof miniTry==="function")miniTry();snd("no");fxp(s,"no",s.x,s.y-24)}
const nearWater=s=>{if(s.st!==2)return false;const t=ch(s,s.c,s.r);if(t==="B")return true;for(const q of DIRS)if(can(s,2,s.c+q[0],s.r+q[1]))return true;return false};
/* change form: to = 0,1,2 or undefined for the next one (Wanderer -> butterfly -> Wanderer; at water Wanderer -> fish) */
function change(s,to){if(s.act||s.out||s.card)return false;
  if(s.rest>0){s.shim++;fxp(s,"shim",s.x,s.y-24);return false}
  if(s.to){s.c=s.to[0];s.r=s.to[1];s.to=null;s.sp=0;setPos(s)}
  const tf=to!=null?to:s.f===0?(nearWater(s)?2:1):0;let nc=s.c,nr=s.r,ok=true;
  if(tf===0&&!can(s,0,s.c,s.r)){ok=false;if(s.f===2){for(const q of DIRS)if(can(s,0,s.c+q[0],s.r+q[1])){nc=s.c+q[0];nr=s.r+q[1];ok=true;break}}}
  if(tf===2&&!can(s,2,s.c,s.r)){ok=false;for(const q of DIRS)if(can(s,2,s.c+q[0],s.r+q[1])){nc=s.c+q[0];nr=s.r+q[1];ok=true;break}}
  s.rest=REST;s.path=[];s.pullTo=null;
  if(!ok){refuse(s);return false}
  s.c=nc;s.r=nr;setPos(s);s.f=tf;s.changes++;s.morphT=.6;s.morphF=tf;snd(tf===1?"up":tf===0?"down":"leap");fxp(s,"morph",s.x,s.y-24);return true}
function tapGo(s,x,y,quiet){org(s.st);const tc=Math.floor((x-GX0)/CS),tr=Math.floor((y-GY0)/CS);if(tc<0||tr<0||tc>=NC||tr>=NR)return false;
  const sc=s.to?s.to[0]:s.c,sr=s.to?s.to[1]:s.r,R=route(s,s.f,sc,sr);let best=-1,bd=1e9;
  for(let r=Math.max(0,tr-4);r<=Math.min(NR-1,tr+4);r++)for(let c=Math.max(0,tc-4);c<=Math.min(NC-1,tc+4);c++){const i=r*NC+c;if(R.d[i]>=1e8)continue;
    const dd=Math.hypot(cx(c)-x,cyc(r)-y)*4+R.d[i]*.01;if(dd<bd){bd=dd;best=i}}
  if(best<0||bd>CS*4*4.5){fxp(s,"shim",x,y);return false}
  const gc=best%NC,gr=(best/NC)|0,p=gc===sc&&gr===sr?[]:pathTo(R,sc,sr,gc,gr);if(!p)return false;
  s.path=s.to?[s.to].concat(p):p;s.pullTo=null;s.tapAt=[cx(gc),cyc(gr)];snd("tap");fxp(s,"tap",cx(gc),cyc(gr));return true}
function tapLever(s){const lv=leverCell(s);if(!lv||s.lv)return;
  if(s.f!==0){fxp(s,"shim",cx(lv[0]),cyc(lv[1])-10);snd("no");return}
  const here=s.to?s.to:[s.c,s.r];if(adj(here,lv)&&!s.to){s.path=[];startPull(s);return}
  const R=route(s,0,here[0],here[1]);let best=-1,bd=1e9;for(const q of DIRS){const c=lv[0]+q[0],r=lv[1]+q[1];if(c<0||r<0||c>=NC||r>=NR||!can(s,0,c,r))continue;const i=r*NC+c;if(R.d[i]<bd){bd=R.d[i];best=i}}
  if(best<0||bd>=1e8){fxp(s,"shim",cx(lv[0]),cyc(lv[1])-10);return}
  const gc=best%NC,gr=(best/NC)|0,p=gc===here[0]&&gr===here[1]?[]:pathTo(R,here[0],here[1],gc,gr);if(!p)return;
  s.path=s.to?[s.to].concat(p):p;s.pullTo=lv;snd("tap");fxp(s,"tap",cx(gc),cyc(gr))}
function startPull(s){const lv=leverCell(s);if(!lv||s.lv||s.f!==0||s.act||s.out)return;s.act={k:"pull",t:0};s.pullTo=null;s.face=cx(lv[0])>=s.x?1:-1}
function arrive(s){const t=ch(s,s.c,s.r);
  if(t==="e"&&!s.out)startOut(s);
  else if(t==="T"&&s.f===2&&!s.card&&!s.out){s.path=[];s.card={t:0};s.zh="smile"}}
function startOut(s){s.path=[];s.pullTo=null;s.out={k:["butterfly","knife","win"][s.st],t:0};s.zh="smile";if(s.f!==0){s.f=0;s.morphT=.6;s.morphF=0;snd("down");fxp(s,"morph",s.x,s.y-24)}}
function answer(s,i){s.ans=i;s.card=null;s.out={k:"win",t:0};s.zh="laugh";snd("answer");fxp(s,"answer",180,150)}
function stepMove(s,dt){if(s.act||s.out||s.card)return;
  if(!s.to){if(!s.path.length){if(s.pullTo&&adj([s.c,s.r],s.pullTo))startPull(s);return}
    const nx=s.path[0];if(!can(s,s.f,nx[0],nx[1])){s.path=[];s.pullTo=null;return}
    s.to=nx;s.sp=0;s.sp0=0;s.pushT=0;s.mul=edge(s,s.f,[s.c,s.r],nx);if(nx[0]!==s.c)s.face=nx[0]>s.c?1:-1;
    s.edgeK=s.mul>1?"with":s.mul<0?"against":"";if(s.edgeK==="with"){snd("ride");fxp(s,"ride",s.x,s.y-20)}else if(s.edgeK==="against"){snd("against");fxp(s,"push",s.x,s.y-20)}}
  if(s.mul<0){/* against a current: press in for .5 s, then the wind carries the butterfly back to the cell it left (.3 s) and the path ends */
    s.pushT+=dt;const k=Math.floor(s.against/4);if(k>s.agTry){s.agTry=k;if(typeof miniTry==="function")miniTry()}
    if(s.pushT<=PUSH[0]){s.against+=dt;s.sp+=dt*BASE[s.f]*AGM/CS;s.sp0=s.sp}
    else{s.sp=Math.max(0,s.sp-dt*s.sp0/PUSH[1]);if(s.sp<=0){s.to=null;s.sp=0;s.path=[];s.pullTo=null;s.edgeK="";setPos(s);return}}
    setPos(s);return}
  s.sp+=dt*BASE[s.f]*s.mul/CS;
  if(s.sp>=1){s.c=s.to[0];s.r=s.to[1];s.to=null;s.sp=0;s.path.shift();setPos(s);arrive(s)}else setPos(s)}
function stepAct(s,dt){const a=s.act;if(!a)return;a.t+=dt;
  if(a.k==="pull"){if(a.t>=PULLT[0]&&!s.lv){s.lv=1;s.open=1;snd("lever");fxp(s,"lever",s.x,s.y-30)}if(a.t>=PULLT[1])s.act=null}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="butterfly"&&o.t>1.5&&!o.snd){o.snd=1;snd("land")}
  if(o.k==="knife"&&o.t>.5&&!o.snd){o.snd=1;snd("land")}
  if(o.k==="win"&&o.t>.3&&!o.sn2){o.sn2=1;snd("leap");fxp(s,"leap",cx(6),cyc(3))}
  if(o.t>=OUTT[s.st]){if(o.k==="win")return"win";goStage(s,s.st+1)}}

PAINT.game({id:"butterfly",who:"zhuangzi",land:"l3",title:"Butterfly Dream",
  setup:["Close your eyes. Open them.","Which one of you is walking?"],
  how:"Tap where to go. Tap yourself to change who you are.",
  goal:"Change forms to find the way through the garden to the old tree.",
  ctl:"Tap where to go; tap yourself to change; tap a lever to pull it (arrows, X changes, Z pulls).",
  stages:["Two Worlds","Following the Gaps","The River Hao"],
  lines:[null,"The wind knows the way. Cook Ding never forced his knife either.","A friend once asked how I could know the fish were happy. Go and see."],
  win:"Either answer is fine. Just hold it a little more loosely.",
  walk:["Take the butterfly with you. Gently.","Take the knife. My friend Ding used it for nineteen years and never blunted it.","Take the pot. Things change into other things. That’s the way of it."],
  fl:["You found the way to the tree.","You went with the wind, and each change came gently.","Every form in its place, and the wind did all the carrying."],
  flNext:["Fly with the wind, not into it.","Change only where the new form can stand."],
  art:ART,long:true,
  init(s){Object.assign(s,{refused:0,against:0,agTry:0,shim:0,changes:0,ans:-1,fx:[]});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;s.rest=Math.max(0,s.rest-dt);
    /* input first: taps, A, B, arrows; then the timers */
    if(s.card){s.card.t+=dt;if(s.card.t>.5){for(const tp of inp.taps||[])for(let i=0;i<2;i++){const b=CB[i];if(tp.x>=b[0]&&tp.x<=b[0]+b[2]&&tp.y>=b[1]&&tp.y<=b[1]+b[3]&&!s.card.done){s.card.done=1;answer(s,i);break}}
      if(s.card&&inp.aTap){s.card.done=1;answer(s,0)}else if(s.card&&inp.bTap){s.card.done=1;answer(s,1)}}}
    else if(!s.out){
      for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;
        const fy=s.y-(s.f===1?20:s.f===2?4:14);
        if(Math.hypot(tp.x-s.x,tp.y-fy)<=HIT){change(s);continue}
        const lv=leverCell(s);if(lv&&!s.lv&&Math.abs(tp.x-cx(lv[0]))<=LEVR/2+6&&tp.y>cyc(lv[1])-LEVR&&tp.y<cyc(lv[1])+CS/2+4){tapLever(s);continue}
        tapGo(s,tp.x,tp.y)}
      if(inp.bTap)change(s);
      if(inp.aTap){const lv=leverCell(s);if(lv&&s.f===0&&!s.lv&&!s.to&&adj([s.c,s.r],lv)){s.path=[];startPull(s)}}
      let dx=inp.lTap?-1:inp.rTap?1:inp.dx||0,dy=inp.uTap?-1:inp.dTap?1:inp.dy||0;if(dx&&dy)dy=0;
      if((dx||dy)&&!s.act){const c0=s.to?s.to[0]:s.c,r0=s.to?s.to[1]:s.r,nc=c0+Math.sign(dx),nr=r0+Math.sign(dy);
        if(!s.to&&s.path.length===0&&can(s,s.f,nc,nr)){s.path=[[nc,nr]];s.pullTo=null}}}
    if(!s.card&&!s.out)stepMove(s,dt);stepAct(s,dt);
    s.morphT=Math.max(0,s.morphT-dt);s.go+=((s.open?1:0)-s.go)*Math.min(1,dt*1.6);
    s.wb+=((s.f===1||s.out&&s.out.k==="win"?1:0)*(s.out&&s.out.k==="win"?.5:1)-s.wb)*Math.min(1,dt*4);
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  rate(s){return s.against<1&&s.refused<=1?3:s.against<4&&s.refused<=3?2:1},
  /* auto: a script for each stage (change, go, pull, answer); each step waits until the figure is idle */
  auto(s,inp){if(s.act||s.out||s.to||s.path.length||s.rest>0)return;
    if(s.card){if(s.card.t>.6)P.autoTap(inp,CB[0][0]+75,CB[0][1]+27);return}
    const sc=SCRIPT[s.st];let k=s.ai;while(k<sc.length){const a=sc[k];
      if(a[0]==="f"?s.f===a[1]:a[0]==="go"?(s.c===a[1]&&s.r===a[2]):a[0]==="lv"?s.lv===1:false)k++;else break}
    s.ai=k;if(k>=sc.length)return;const a=sc[k];
    if(a[0]==="f")P.autoTap(inp,s.x,s.y-(s.f===1?20:s.f===2?4:14));
    else if(a[0]==="go")P.autoTap(inp,cx(a[1]),cyc(a[2]));
    else if(a[0]==="lv"){const lv=leverCell(s);P.autoTap(inp,cx(lv[0]),cyc(lv[1])-8)}},

  /* ---------- view ---------- */
  build(s){const V={T:{},bst:-1,old:null,act:[],ext:[]};s.V=V;
    V.scene=P.scene({land:"l3",layers:[{key:"back1",depth:.15},{key:"back2",depth:.15,alpha:0},{key:"back3",depth:.15,alpha:0}],fallback:{sky:["#a9c19b","#5f8f4a"]}});
    V.lay={};for(const L of V.scene.layers){const n=L.node;if(n){n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3];if(!P.tex(L.key))n.visible=false}V.lay[L.key]=L}
    V.grade=P.grade&&P.grade("l3");P.vignette&&P.vignette({strength:.3});V.bloom=P.bloom&&P.bloom({strength:.3});
    V.key=P.light({x:90,y:90,r:300,color:0xE8C873,intensity:.22,flicker:.1});
    V.mist=P.particles&&P.particles("mist",{x:0,y:190,w:W,h:430,parent:P.over,rate:4});
    const art=!!P.tex("walk");
    V.hero=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:13,anchor:[.5,1],clips:{idle:[0,0],walk:[8,23]},style:{kind:"wanderer",height:90}},{x:0,y:0,scale:art?.45:1});V.act.push(V.hero.c);
    if(P.tex("frm")){V.pull=P.frames({tex:"frm",cols:6,rows:2,count:12,anchor:[.5,FRM.an],clips:{pull:[4,4],hand:[5,5]}},{scale:FRM.sc});V.pull.c.visible=false;V.act.push(V.pull.c)}
    V.zh=P.frames({tex:"frm",cols:6,rows:2,count:12,fps:5,anchor:[.5,FRM.an],clips:{idle:[0,0],smile:[1,1],laugh:[2,2],welcome:[3,3]},style:{kind:"thinker",height:100,palette:{cloak:"#8FAE86",skin:"#E3CDB4",trim:"#4A3020"}}},{x:ZHS[0][0],y:ZHS[0][1],scale:P.tex("frm")?FRM.sc:1});V.act.push(V.zh.c);
    V.zl=P.light({x:ZHS[0][0],y:ZHS[0][1]-50,r:70,color:GOLD,intensity:.12});V.bf=mkForm(V,"b");V.fi=mkForm(V,"f");V.bx=mkForm(V,"b");V.bx.c.visible=false;
    V.sh=new PIXI.Graphics();V.act.push(V.sh);V.fxg=new PIXI.Graphics();V.fxg.blendMode="add";V.act.push(V.fxg);V.swg=new PIXI.Graphics();V.swg.zIndex=300;V.act.push(V.swg); /* swg: the swarm and the leaping fish, normal blend so their colours stay */
    V.cardC=buildCard(V);
    V.plate=P.sprite(P.tex("plate")||P.make("bf-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:H/2,ty:H/2,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;org(s.st);const rm=P.rm||!!s.rm;
    if(V.bst!==s.st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    for(let i=1;i<=3;i++){const L=V.lay["back"+i];if(L&&L.node&&L.node.visible!==false)L.node.alpha=s.st===i-1?(V.old?k:1):(V.old&&V.pst===i-1?1-k:0)}
    P.camTo(W/2,H/2);viewStage(s,V,t,rm);
    for(const e of s.fx)fxEvent(V,e,rm);s.fx.length=0;
    V.key.set({intensity:.22+.1*s.wb});if(V.mist)V.mist.set({rate:4+(s.st===1?6:0)});
    cardView(s,V)},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  /* tests only: a good moment for each stage's mid-play screenshot (the butterfly in flight over the stream; riding a current; the fish under the bridge) */
  shotReady(s){return s.st===0?s.f===1&&!!s.to&&s.sp>.4&&s.r>=5&&s.r<=7:s.st===1?s.f===1&&s.edgeK==="with"&&!!s.to&&s.sp>.4&&s.r===9&&s.c>=5:s.f===2&&!!s.to&&s.sp>.4&&s.r>=7&&s.r<=8},
  release(){}});

/* ---------- scripts for auto: [f,form] change; [go,c,r] go to a cell; [lv] pull the lever ---------- */
const SCRIPT=[[["f",1],["go",9,10],["f",0],["lv"],["f",1],["go",7,5],["go",5,0]],
  [["f",1],["go",8,9],["f",0],["lv"],["f",1],["go",9,6],["go",6,2],["go",6,0]],
  [["go",8,9],["go",9,10],["f",1],["go",9,12],["f",0],["lv"],["go",8,13],["f",2],["go",6,3]]];

/* ---------- view helpers ---------- */
function fxEvent(V,e,rm){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="tap")P.pulse(x,y,{color:GOLD,r:24,dur:.4});
  else if(e[0]==="morph"){P.burst(x,y,{preset:"sparks",n:18,color:VIOL});P.pulse(x,y,{color:0xFFF0C8,r:46,dur:.5})}
  else if(e[0]==="no"||e[0]==="shim"){P.pulse(x,y,{color:0xA8A4C8,r:30,dur:.5});if(e[0]==="no")P.burst(x,y,{preset:"dust",n:6,color:0xB8B4D0})}
  else if(e[0]==="lever"){P.burst(x,y,{preset:"dust",n:10,color:0xD8C8A0});P.pulse(x,y,{color:GOLD,r:50,dur:.6})}
  else if(e[0]==="ride"){P.burst(x,y,{preset:"petals",n:5,color:0xFFC8D8})}
  else if(e[0]==="push"){P.burst(x,y,{preset:"petals",n:5,color:0xE8D0E0});P.pulse(x,y,{color:0xC0B0E0,r:26,dur:.4})}
  else if(e[0]==="leap"){P.burst(x,y,{preset:"sparks",n:14,color:0xCFF2F0});P.pulse(x,y,{color:0xCFF2F0,r:50,dur:.6})}
  else if(e[0]==="answer"){P.burst(x,y,{preset:"petals",n:30,color:0xFFE0A8});P.pulse(x,y,{color:GOLD,r:90,dur:.9})}}
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const i=SPRN.indexOf(n),sz=SPR[n];let T=null;
  if(i>=0&&sz&&R[n]&&P.tex("spr"))T=P.frameTex("spr",R[n])
  if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const sz=SPR[n];return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:.5,ay:o.ay!=null?o.ay:1,w:sz[0],h:sz[1],parent:o.parent,z:o.z!=null?o.z:o.y,alpha:o.alpha})}
/* the two forms: a frames handle with art, else a code drawing */
function mkForm(V,kind){if(P.tex("frm")){const h=P.frames({tex:"frm",cols:6,rows:2,count:12,fps:kind==="b"?9:6,anchor:[.5,.5],clips:kind==="b"?{fly:[6,8]}:{swim:[9,10],leap:[11,11]}},{scale:kind==="b"?FRM.bsc:FRM.fsc});h.play(kind==="b"?"fly":"swim");V.act.push(h.c);return{h,c:h.c}}
  const g=new PIXI.Graphics();V.act.push(g);return{g,c:g}}
function drawB(g,x,y,fl,sc,a,c1,c2){const w=(Math.abs(Math.cos(fl))*8+1.5)*sc;g.ellipse(x-w*.9,y-2*sc,w,6*sc).fill({color:c1,alpha:a}).stroke({width:.6,color:0x6A5A80,alpha:a*.6});g.ellipse(x+w*.9,y-2*sc,w,6*sc).fill({color:c1,alpha:a}).stroke({width:.6,color:0x6A5A80,alpha:a*.6});
  g.ellipse(x-w*.6,y+4*sc,w*.7,4*sc).fill({color:c2,alpha:a});g.ellipse(x+w*.6,y+4*sc,w*.7,4*sc).fill({color:c2,alpha:a});g.rect(x-.8*sc,y-6*sc,1.6*sc,12*sc).fill({color:0x2A2018,alpha:a})}
function drawF(g,x,y,ph,face,sc,a){const wg=Math.sin(ph)*3*sc;g.ellipse(x,y,12*sc,6*sc).fill({color:0xE8B060,alpha:a});g.ellipse(x+face*2*sc,y-1*sc,8*sc,3.5*sc).fill({color:0xF7E2B0,alpha:a*.8});
  g.poly([x-face*10*sc,y,x-face*20*sc,y-6*sc+wg,x-face*20*sc,y+6*sc+wg]).fill({color:0xD99A4C,alpha:a});g.circle(x+face*8*sc,y-1.5*sc,1.2*sc).fill({color:LEAD,alpha:a})}
function placeForm(o,x,y,face,t,sc,a,kind){if(o.h){o.h.c.position.set(x,y);o.h.c.alpha=a;o.h.face(face);o.h.c.visible=a>0.01;return}
  const g=o.g;g.clear();g.visible=a>.01;if(a<=.01)return;if(kind==="b")drawB(g,x,y,t*14,sc,a,0xF2D888,0xB9A6FF);else drawF(g,x,y,t*9,face,sc,a)}
function buildStage(s,V){if(V.old)V.old.destroy({children:true});V.pst=V.bst;V.old=V.stg||null;V.bst=s.st;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
  if(V.ext)for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];for(const a of V.act)C.addChild(a);
  const O=V.o={objs:[],fl:[],lv:[],gt:[],cur:[],wat:[]},art=!!P.tex("back"+(s.st+1)),bt=P.tex("back"+(s.st+1))||P.make("bf-back"+s.st,360,780,paintBack(s.st));
  if(!art)P.sprite(bt,{x:W/2,y:H/2,w:W,h:H,parent:C,z:-100});
  O.alt=P.sprite(bt,{x:art?180:W/2,y:art?390:H/2,w:art?COVER[0]:W,h:art?COVER[1]:H,parent:C,z:-90,alpha:0,tint:0xB9A6FF});
  const m=M[s.st];org(s.st);
  for(let r=0;r<NR;r++){const row=m[r];for(let c=0;c<NC;c++){const t=row[c],x=cx(c),yb=GY0+CS*(r+1),zt=yb-CS,start=row[c-1]!==t;let n=1;while(row[c+n]===t&&n<NC)n++;const mx=GX0+CS*(c+n/2); /* a run of equal cells (gate, water gate, pier, bridge) is one prop at its middle; z is the top of the cell so the figures draw above it */
    if(t==="h")O.objs.push(spr(V,"hedge",{x,y:yb+1,parent:C}));
    else if(t==="f")O.fl.push(spr(V,"flower",{x,y:cyc(r)+8,parent:C,z:cyc(r)-2,alpha:0}));
    else if(t==="L"){O.lv=[spr(V,"lever-up",{x,y:yb,parent:C}),spr(V,"lever-down",{x,y:yb,parent:C,alpha:0})]}
    else if(t==="g"&&start){O.gt=[spr(V,"gate-closed",{x:mx,y:yb,parent:C,z:zt}),spr(V,"gate-open",{x:mx,y:yb,parent:C,alpha:0,z:zt})]}
    else if(t==="G"&&start){O.gt=[spr(V,"watergate-closed",{x:mx,y:yb,parent:C,z:zt}),spr(V,"watergate-open",{x:mx,y:yb,parent:C,alpha:0,z:zt})]}
    else if(t==="P"&&start)O.objs.push(spr(V,"pier",{x:mx,y:yb+2,parent:C,z:zt}));
    else if(t==="B"&&start){O.objs.push(spr(V,"plank-bridge",{x:mx,y:yb+2,parent:C,z:zt}));O.bz=zt}
    if(t==="w"||t==="T"||t==="f"||t==="G")O.wat.push([x,cyc(r)]);
    if(DV[CU[s.st][r][c]])O.cur.push([x,cyc(r),DV[CU[s.st][r][c]]])}}
  if(s.st===1)O.kn=spr(V,"knife-block",{x:GX0+CS*6,y:GY0+CS-18,parent:C});
  if(s.st===2)O.pot=spr(V,"clay-pot",{x:264,y:336,parent:C,alpha:0});
  O.pg=new PIXI.Graphics();O.pg.zIndex=4;C.addChild(O.pg);
  V.endL=P.light({r:50,color:GOLD,intensity:0});V.ext.push(V.endL);V.levL=P.light({r:40,color:GOLD,intensity:0});V.ext.push(V.levL)}
function viewStage(s,V,t,rm){const O=V.o,f=s.f;if(!O)return;
  /* actors: depth by feet y */
  const hy=s.y,face=s.face,pulling=s.act&&s.act.k==="pull",moving=!!s.to||s.path.length>0;
  const hv=f===0&&!(pulling&&V.pull);V.hero.c.visible=hv;V.hero.c.position.set(s.x,s.y);V.hero.c.zIndex=s.y;V.hero.face(face);V.hero.play(moving?"walk":"idle");if(pulling&&!V.pull)V.hero.squash(.25);
  if(V.pull){V.pull.c.visible=f===0&&!!pulling&&!s.out;V.pull.c.position.set(s.x,s.y);V.pull.c.zIndex=s.y;V.pull.face(face);V.pull.play("pull")}
  const hov=rm?0:Math.sin(s.t*4)*2,push=s.edgeK==="against"&&s.to&&!rm?Math.sin(s.t*30)*2:0;
  placeForm(V.bf,s.x+push,s.y-20+hov,face,s.t,1,f===1?1:0,"b");V.bf.c.zIndex=s.y+CS;
  placeForm(V.fi,s.st===2?cl(s.x,GX0+CS*4+18,GX0+CS*8-18):s.x,s.y-2+(rm?0:Math.sin(s.t*3)),face,s.t,1,f===2?1:0,"f");{const nc=s.to&&s.sp>.5?s.to:[s.c,s.r];V.fi.c.zIndex=O.bz!=null&&ch(s,nc[0],nc[1])==="B"?O.bz-1:s.y}
  const sh=V.sh;sh.clear();sh.zIndex=s.y-1;if(f!==2)sh.ellipse(s.x,s.y,f===1?9:15,f===1?3:4.5).fill({color:0x1A2A1A,alpha:f===1?.22:.32});
  /* Zhuangzi: calm; a smile or laugh at the ends */
  const zp=s.zh,zz=ZHS[s.st];V.zh.play(zp);V.zh.c.position.set(zz[0],zz[1]);V.zh.c.zIndex=zz[1];V.zl.set({x:zz[0],y:zz[1]-50,intensity:zp==="idle"?.12:zp==="smile"?.4:.55});
  /* worlds: the butterfly's world is a colour-shifted copy plus its flowers */
  O.alt.alpha=.42*s.wb;for(const q of O.fl)q.alpha=s.wb;
  if(O.lv.length){O.lv[0].alpha=1-s.go;O.lv[1].alpha=s.go}if(O.gt.length){O.gt[0].alpha=1-s.go;O.gt[1].alpha=s.go}
  const lv=leverCell(s);if(lv)V.levL.set({x:cx(lv[0]),y:cyc(lv[1])-12,intensity:s.lv?0:.35+(rm?0:.12*Math.sin(s.t*3))});
  V.endL.set({x:s.st===0?cx(5):s.st===1?GX0+CS*6:GX0+CS*7,y:s.st===2?cyc(3):cyc(0),intensity:(s.st===0?.4:s.st===1?(s.out?.9:.2*s.go+.1):s.out?.7:.25+.1*Math.sin(s.t*2))});
  /* water glints and wind petals */
  const g=O.pg;g.clear();
  for(let i=0;i<O.wat.length;i++){const w=O.wat[i],ph=rm?0:s.t*(s.st===2?.8:.4)+i*1.7;g.moveTo(w[0]-8+Math.sin(ph)*3,w[1]+Math.sin(ph*1.3)*4).lineTo(w[0]+6+Math.sin(ph)*3,w[1]+Math.sin(ph*1.3)*4).stroke({width:1.4,color:0xFFFFFF,alpha:.2+.12*Math.sin(ph+i)})}
  for(let i=0;i<O.cur.length;i++){const q=O.cur[i],dx=q[2][0],dy=q[2][1];for(let j=0;j<3;j++){const ph=rm?j/3:((s.t*.8+j/3+i*.13)%1),u=ph-.5,wob=rm?0:Math.sin(s.t*3+i+j*2)*3,x=q[0]+dx*u*CS+(-dy)*wob,y=q[1]+dy*u*CS+dx*wob;
      g.ellipse(x,y,3.2,1.7).fill({color:j%2?0xFFC8D8:0xFFF0F4,alpha:(.35+.4*s.wb)*(1-Math.abs(u)*1.2)})}}
  /* morph swirl */
  const fg=V.fxg;fg.clear();const sw=V.swg;sw.clear();fg.zIndex=s.y+5;if(s.morphT>0){const k=1-s.morphT/.6,col=s.morphF===1?VIOL:s.morphF===2?TEAL:GOLD;
    if(rm)fg.circle(s.x,s.y-24,18+10*k).fill({color:col,alpha:.25*(1-k)});
    else for(let i=0;i<8;i++){const a=i*.785+k*5,r=10+22*k;fg.circle(s.x+Math.cos(a)*r,s.y-24+Math.sin(a)*r*.7,2.2*(1-k)+.5).fill({color:col,alpha:.8*(1-k)})}}
  /* Stage III: fish leap in play (deterministic from time), ripples */
  if(s.st===2&&!rm){const n=Math.floor(s.t/3.1),ph=s.t/3.1-n,wc=FISHL[n%6];
    if(ph<.35){const k=ph/.35,x=cx(wc[0])+(k-.5)*20,y=cyc(wc[1])-Math.sin(Math.PI*k)*20;drawF(sw,x,y,s.t*9,1,.8,.9);fg.circle(cx(wc[0]),cyc(wc[1])+6,4+k*10).stroke({width:1.2,color:0xFFFFFF,alpha:.5*(1-k)})}}
  /* outros */
  const o=s.out;
  {const e=V.bx;if(s.st===0&&o&&o.k==="butterfly"){const k=cl((o.t-.3)/1.2,0,1),e2=eio(k),sx=cx(5)+10,sy=cyc(0)-10,hx=s.x+16,hyy=s.y-48;
      placeForm(e,lerp(sx,hx,e2)+(rm?0:Math.sin(k*9)*10*(1-k)),lerp(sy,hyy,e2)-(rm?0:Math.sin(Math.PI*k)*30),1,s.t*(k<1?1:.3),1,o.t>.3?1:0,"b");e.c.zIndex=s.y+6}else placeForm(e,0,0,1,0,1,0,"b")}
  if(s.st===1&&O.kn){const k=o?cl(o.t/1.2,0,1):0;O.kn.y=GY0+CS-18-(rm?0:3*eo(k));O.kn.tint=k>0?0xFFF2D0:0xFFFFFF}
  if(s.st===2&&O.pot){const k=o&&o.k==="win"?cl((o.t-.8)/1.2,0,1):s.won?1:0;O.pot.alpha=k}
  if(s.st===2&&o&&o.k==="win"&&!s.won){const k=o.t/OUTT[2];swarm(sw,s,k,rm,s.t);fishArc(sw,k,rm,s.t)}}
/* a swarm of butterflies leaves the tree; u 0..1 */
function swarm(g,s,u,rm,t){const N=Math.min(26,Math.ceil(26*Math.min(1,u*1.6)));for(let i=0;i<N;i++){const k=Math.min(1,u*1.3),a=i*2.399+(rm?0:t*(.5+(i%5)*.12)),rad=(20+((i*37)%70))*(.4+k*1.2);
    drawB(g,180+Math.cos(a)*rad*1.3,128-k*34+Math.sin(a)*rad*.5-(i%7)*4,rm?i:t*12+i,.7+(i%3)*.15,Math.min(1,k*2),[0xF2D888,0xB9A6FF,0xFFC8D8][i%3],[0xB9A6FF,0xF2D888,0xFFFFFF][i%3])}}
function fishArc(g,u,rm,t){const k=cl((u-.3)/.4,0,1);if(k<=0||k>=1)return;const x=lerp(150,230,k),y=cyc(3)+6-Math.sin(Math.PI*k)*70;drawF(g,x,y,rm?0:t*9,1,1,1);
  g.circle(190,cyc(3)+10,6+k*26).stroke({width:1.5,color:0xFFFFFF,alpha:.6*(1-k)})}
/* bloom 3.4 s: the old tree glows with butterflies; a fish arcs from the river; Zhuangzi laughs softly; the two worlds blend. 2 lanterns add shafts, 3 add motes. The plate fades in during the last second. */
function bloomView(s,V,k){const rm=P.rm||!!s.rm,fl=s._fl||1;if(s.st!==2||!V.o)return;
  if(!V.bl){V.bl={g:new PIXI.Graphics(),light:P.light({x:180,y:112,r:150,color:GOLD,intensity:0})};V.bl.g.zIndex=300;V.stg.addChild(V.bl.g);
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:200,y:-120,angle:14,count:5,length:800,width:80,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:40,y:80,w:280,h:520,parent:P.fx,rate:9})}
  const B=V.bl,g=B.g;g.clear();V.o.alt.alpha=.3;V.o.pot&&(V.o.pot.alpha=1);
  B.light.set({intensity:.8*Math.min(1,k*3)});if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  swarm(g,s,1,rm,rm?3:s.t);fishArc(g,.3+k*.4,rm,s.t);
  V.plate.alpha=rm?1:cl((k-.706)/.294,0,1)}
function buildCard(V){const c=new PIXI.Container();c.alpha=0;c.visible=false;c.zIndex=40;P.ui.addChild(c);
  const pn=P.glass&&P.glass({x:CARD[0],y:CARD[1],w:CARD[2],h:CARD[3],color:GOLD,glow:.6,parent:c});
  const tx=new PIXI.Text({text:CARDQ,style:{fontFamily:"Georgia, 'Times New Roman', serif",fontSize:18,fill:0xFFF3D0,wordWrap:true,wordWrapWidth:CARD[2]-36,align:"center",stroke:{color:LEAD,width:4,join:"round"}}});
  tx.anchor.set(.5);tx.x=CARD[0]+CARD[2]/2;tx.y=CARD[1]+CARD[3]/2;c.addChild(tx);
  const bs=CB.map((b,i)=>{const g=P.glass&&P.glass({x:b[0],y:b[1],w:b[2],h:b[3],color:i?VIOL:GOLD,glow:.8,parent:c,seed:i+3});if(g)g.setText(CARDA[i],null,20);return g});V.cardC={c,pn,bs};return V.cardC}
function cardView(s,V){const c=V.cardC;if(!c)return;const on=!!s.card;c.c.visible=on||c.c.alpha>.01;c.c.alpha+=((on?1:0)-c.c.alpha)*(on?.2:.3);if(!on&&c.c.alpha<.02)c.c.visible=false}

/* ---------- code stand-ins (used only when the art is missing) ---------- */
function mk(n,w,h,fn){return P.make("bf-"+n,w*2,h*2,c=>{c.scale(2,2);fn(c,w,h)})}
function fbTex(n){const sz=SPR[n];return mk(n,sz[0],sz[1],(c,w,h)=>{const g=(a,b,y0,y1)=>{const q=c.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  if(n==="hedge"){c.fillStyle=g("#6fa04e","#2f5a2e",0,h);c.beginPath();c.roundRect(1,6,w-2,h-8,7);c.fill();c.fillStyle="#8cc063";c.beginPath();c.roundRect(1,2,w-2,11,6);c.fill();c.fillStyle="#fff";for(const q of[[6,8],[16,11],[23,7],[12,20],[22,22]]){c.globalAlpha=.8;c.fillRect(q[0],q[1],2,2)}c.globalAlpha=1}
  else if(/^lever/.test(n)){c.fillStyle=g("#9a9486","#5a564c",h*.55,h);c.fillRect(3,h*.6,w-6,h*.4);c.fillStyle="#cfc8b4";c.fillRect(3,h*.6,w-6,3);c.strokeStyle="#6a4a2a";c.lineWidth=3;c.lineCap="round";c.beginPath();if(n==="lever-up"){c.moveTo(w/2,h*.62);c.lineTo(w/2,5)}else{c.moveTo(w/2,h*.62);c.lineTo(w/2+9,h*.5)}c.stroke();c.fillStyle="#d9a93a";c.beginPath();c.arc(n==="lever-up"?w/2:w/2+9,n==="lever-up"?5:h*.5,3.4,0,7);c.fill()}
  else if(/^gate/.test(n)){c.fillStyle=g("#9a9486","#5a564c",0,h);c.fillRect(0,4,5,h-4);c.fillRect(w-5,4,5,h-4);c.fillStyle="#cfc8b4";c.fillRect(0,2,5,4);c.fillRect(w-5,2,5,4);c.fillStyle="#7a5430";if(n==="gate-closed"){for(let i=0;i<4;i++)c.fillRect(6+i*5,10,4,h-12);c.fillStyle="#4a3018";c.fillRect(6,18,w-12,3)}else{c.fillRect(5,12,3,h-14);c.fillRect(w-8,12,3,h-14)}}
  else if(/^watergate/.test(n)){c.fillStyle=g("#9a9486","#5a564c",0,h);c.fillRect(0,6,6,h-6);c.fillRect(w-6,6,6,h-6);c.fillStyle="#cfc8b4";c.fillRect(0,3,6,4);c.fillRect(w-6,3,6,4);c.fillStyle="#7a5430";if(n==="watergate-closed")c.fillRect(7,10,w-14,h-16);else c.fillRect(7,8,w-14,8);c.fillStyle="rgba(255,255,255,.35)";c.fillRect(7,h-9,w-14,3)}
  else if(n==="pier"){c.fillStyle=g("#aaa596","#5e5a50",h*.3,h);c.beginPath();c.roundRect(1,h*.35,w-2,h*.65,5);c.fill();c.fillStyle="#cfc8b4";c.beginPath();c.roundRect(1,h*.2,w-2,h*.3,6);c.fill();c.fillStyle="rgba(90,140,70,.55)";c.beginPath();c.ellipse(10,h*.28,6,3,0,0,7);c.fill();c.beginPath();c.ellipse(w-14,h*.3,8,3,0,0,7);c.fill()}
  else if(n==="flower"){const q=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);q.addColorStop(0,"rgba(255,230,240,1)");q.addColorStop(.5,"rgba(236,170,214,.95)");q.addColorStop(1,"rgba(185,166,255,0)");c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle="#FFF0A8";c.beginPath();c.arc(w/2,h/2,3,0,7);c.fill()}
  else if(n==="plank-bridge"){c.fillStyle=g("#a67c4e","#5e3e22",6,h);c.fillRect(0,12,w,h-18);c.strokeStyle="rgba(40,24,10,.6)";c.lineWidth=1.2;for(let i=3;i<w;i+=7){c.beginPath();c.moveTo(i,12);c.lineTo(i,h-6);c.stroke()}c.fillStyle="#4a3018";c.fillRect(0,6,w,3);c.fillRect(0,h-8,w,3);c.fillRect(2,6,3,h-8);c.fillRect(w-5,6,3,h-8)}
  else if(n==="knife-block"){c.fillStyle=g("#9a6e3e","#4e3016",h*.4,h);c.beginPath();c.roundRect(3,h*.4,w-6,h*.55,4);c.fill();c.fillStyle="#c49a62";c.beginPath();c.roundRect(3,h*.32,w-6,h*.2,4);c.fill();c.fillStyle="#E8EEF2";c.beginPath();c.moveTo(5,h*.36);c.lineTo(w-5,h*.3);c.lineTo(w-6,h*.36);c.lineTo(8,h*.42);c.fill();c.fillStyle="#5a3a1c";c.fillRect(w-12,h*.3,8,5)}
  else if(n==="clay-pot"){c.fillStyle=g("#d49a68","#8a5a34",3,h);c.beginPath();c.ellipse(w/2,h*.62,w*.42,h*.36,0,0,7);c.fill();c.fillStyle="#b8804e";c.beginPath();c.ellipse(w/2,h*.28,w*.28,h*.1,0,0,7);c.fill();c.fillStyle="rgba(255,235,200,.35)";c.beginPath();c.ellipse(w*.38,h*.55,w*.1,h*.2,0,0,7);c.fill()}})}
function paintBack(st){return(c,w,h)=>{const R=P.rng(11+st);let g=c.createLinearGradient(0,0,0,176);g.addColorStop(0,"#d4e0d0");g.addColorStop(1,"#a9c19b");c.fillStyle=g;c.fillRect(0,0,w,176);
  c.fillStyle="rgba(130,160,140,.55)";c.beginPath();c.moveTo(0,112);c.quadraticCurveTo(80,60,170,100);c.quadraticCurveTo(260,70,360,105);c.lineTo(360,176);c.lineTo(0,176);c.fill();
  g=c.createLinearGradient(0,168,0,780);g.addColorStop(0,"#8fb872");g.addColorStop(.65,"#5f8f4a");g.addColorStop(1,"#2b452c");c.fillStyle=g;c.fillRect(0,168,w,612);
  for(let i=0;i<150;i++){c.fillStyle=`rgba(${(60+R()*70)|0},${(110+R()*80)|0},${(50+R()*40)|0},.14)`;c.beginPath();c.arc(R()*w,168+R()*620,6+R()*14,0,7);c.fill()}
  c.fillStyle="rgba(255,255,255,.035)";for(let r=0;r<NR;r++)for(let q=0;q<NC;q++)if((r+q)%2)c.fillRect(GX0+q*CS,GY0+r*CS,CS,CS);
  const wall=(y)=>{for(const[x0,x1]of[[0,180],[208,360]]){g=c.createLinearGradient(0,y,0,y+CS);g.addColorStop(0,"#cfc8b4");g.addColorStop(1,"#8a8574");c.fillStyle=g;c.fillRect(x0,y,x1-x0,CS);c.fillStyle="rgba(70,120,60,.5)";for(let i=0;i<7;i++){c.beginPath();c.ellipse(x0+R()*(x1-x0),y+4+R()*8,7,4,0,0,7);c.fill()}}};
  const water=(x0,y0,x1,y1)=>{g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,"#8cc4bc");g.addColorStop(1,"#4f8f8e");c.fillStyle=g;c.fillRect(x0,y0,x1-x0,y1-y0)};
  org(st);const m=M[st];c.fillStyle="#cfc7b4";c.fillRect(230,128,130,40);
  if(st!==1){c.fillStyle="#6a4a30";c.fillRect(st===0?62:170,72,10,70);for(let i=0;i<14;i++){c.fillStyle=`rgba(243,${(190+R()*30)|0},${(205+R()*20)|0},.8)`;c.beginPath();c.arc((st===0?70:180)+(R()-.5)*100,86+(R()-.5)*50,14+R()*10,0,7);c.fill()}}
  for(let r=0;r<NR;r++)for(let q=0;q<NC;q++){const t=m[r][q],x=GX0+q*CS,y=GY0+r*CS;
    if(t==="w"||t==="T"||t==="f"||t==="G"||t==="B"){g=c.createLinearGradient(0,y,0,y+CS);g.addColorStop(0,"#8cc4bc");g.addColorStop(1,"#4f8f8e");c.fillStyle=g;c.fillRect(x,y,CS,CS)}
    else if(t==="x"){g=c.createLinearGradient(0,y,0,y+CS);g.addColorStop(0,"#cfc8b4");g.addColorStop(1,"#8a8574");c.fillStyle=g;c.fillRect(x,y,CS,CS)}
    else if(t==="X"||t==="P"){c.fillStyle=t==="X"?"#e6ede4":"#d6d0bc";c.fillRect(x,y,CS,CS)}}
  for(let i=0;i<18;i++){c.fillStyle=`rgba(40,70,40,.5)`;c.beginPath();c.arc(R()<.5?R()*10:350+R()*10,168+R()*430,10+R()*10,0,7);c.fill()}
  g=c.createLinearGradient(0,596,0,780);g.addColorStop(0,"rgba(20,32,22,0)");g.addColorStop(1,"rgba(20,32,22,.55)");c.fillStyle=g;c.fillRect(0,596,w,184)}}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#cfe0d0");g.addColorStop(.45,"#f0e0a8");g.addColorStop(.5,"#6aa09c");g.addColorStop(1,"#26403c");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#5a4030";c.fillRect(w*.47,h*.22,w*.06,h*.2);c.fillStyle="rgba(243,200,210,.85)";c.beginPath();c.arc(w*.5,h*.18,w*.3,0,7);c.fill();c.fillStyle="#2a2018";c.fillRect(w*.3,h*.42,2,6);c.fillStyle="#f2d888";c.beginPath();c.arc(w*.7,h*.4,3,0,7);c.fill()}
})();
