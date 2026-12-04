/* Sounding the Idols (idols): Nietzsche, Level I. Plan 6 Phase 50, brief C.2 of examined-life-build-plan-6.md.
   Fixed camera (180,390), tight cover 468 x 832 (claude/FRAMES-l1.md). World units = screen units (360 x 780).
   Rules: tap an idol to sound it (0.45 s breath between soundings); tap it again within 1.5 s to strike. Hollow + strike = it shatters
   (hitstop .07 s, none under Reduce Motion). True + strike = clang, wrong++, never breaks. B/X strikes the cursor idol at once (unsounded++ if never sounded).
   Stage I: five plain idols on plinths, two hollow. Stage II: seven gilded idols on litters along a loop past the lamp-lit spot (4 s each), four hollow.
   Stage III: a great statue of six rigid pieces, three hollow; the true pieces float down; drag each onto a socket of the blank tablet; eagle and feather.
   Art handoff: claude/examined-life-50-idols-art.md (order in tools/kits/p50/idols.art.md). Stand-ins are painted in code (fbTex). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={far:"34867c0173109d1bd6b130ade5ebcd82.webp",mid:"ba117d24703a295b995f7f39d3ccb07b.webp",pa:"9f68a727b45f81621c71670de5f24224.webp",pb:"9f68a727b45f81621c71670de5f24224.webp",near:"be7b35fe3d7bd752a336479bb1b32d77.webp",
  atl:"940c1127a460fcbe26ea16d56d3ab544.webp",niet:"0a8c6426157e08e39b704781f983a069.webp",plate:"33ae42cc58458e9bbec4102e7994cd3f.webp",man:"87715277a01b7d4ee9bd9562ca9a933c.webp",woman:"d0be94205802ee707210f09e44e45928.webp"};
/* ---- constants (design units 360 x 780; atlas rects R are [x,y,w,h] px in atl, drawn at half size = game size) ---- */
const COVER=[468,832,-54,-26]; /* tight cover: node width, height, x, y (FRAMES-l1.md) */
const CAM=[180,390]; /* fixed camera */
const COL=[61,295]; /* inner edges of the painted columns: targets and Nietzsche stay between */
const KINDS=["wealth","fame","comfort","crowd","duty","clay"]; /* idol kinds; Stage I draws five of them plain, Stage II seven gilded */
const S1=[[143,565],[205,565],[267,565],[174,635],[236,635]],PLINTH_TOP=49,IDOL_H=82; /* Stage I: plinth feet (x,y) in two rows; idol feet sit this far above the plinth feet; idol hit height */
const SLOT=120,SLOT_T=4,NS=7,SPOT=[180,590],ROW_Y=590,DECK_Y=550,LIT_FEET=542,REACH_Y=501; /* Stage II: litter spacing, seconds per slot, slots, spot, bearer feet y, litter deck y, idol feet on the litter, idol centre y */
const BEAR_DX=52,BEAR_H=66,REACH_R=54,HIT_R=44; /* bearer offset from litter centre, bearer height (stand-in), hit radii */
const PN=["head","shoulders","chest","lhand","rhand","base"]; /* Stage III pieces */
const PC={head:[126,382,81.5,99],shoulders:[126,454,128,81.5],chest:[126,524,106,93.5],lhand:[97,532,70,43.5],rhand:[152,562,79,75.5],base:[126,601,113,97.5]}; /* centre x, y, w, h of each statue piece (about 320 tall: head top 332, base on y 650; body x 62-190) */
const ZP={base:1,chest:2,head:3,shoulders:4,lhand:9,rhand:9}; /* piece depth: shoulders over the head's neck, chest over the base */
const TAB=[245,640,112,165]; /* tablet: centre x, feet y, w, h (x 189-301, right of the statue) */
const SOCK=[[222,543],[250,543],[277,543]],SOCK_S=24; /* the three painted holes of the tablet: centres and glow size */
const TRAY=[[92,505],[148,505],[120,575]],TRAY_S=52,SET_S=26; /* where true pieces float down to, and piece size on the tray and in a socket */
const RUB_Y=640,RUB_X0=76,RUB_DX=22; /* rubble of broken statue pieces lies on the ground here, left of the tablet */
const NIET=[[84,628,1],[84,445,.8],[222,463,1]]; /* Nietzsche per stage: x, feet y, scale (in view, between the columns, away from targets) */
const EP=[270,478]; /* eagle perch on the tablet top */
const NIET_CELL=[80,224],NIET_SC=.446; /* Nietzsche sheet: cell px, draw scale (100 units tall) */
const R={"tablet":[2,2,219,330],"head":[223,2,163,198],"base":[388,2,226,195],"chest":[616,2,212,187],"crowd":[830,2,128,164],"duty-g":[960,2,114,164],"duty":[1076,2,112,164],"wealth":[1190,2,103,164],"clay":[1295,2,102,164],"clay-g":[1399,2,86,164],"fame":[1487,2,85,164],"wealth-g":[1574,2,82,164],"fame-g":[1658,2,65,164],"shoulders":[1725,2,256,163],"rhand":[2,334,158,151],"crowd-g":[162,334,128,151],"plinth":[292,334,120,138],"eagle-land":[414,334,123,120],"litter":[539,334,220,114],"eagle-perch":[761,334,71,112],"hammer":[1983,2,63,112],"comfort":[834,334,128,111],"feather":[964,334,87,108],"comfort-g":[1053,334,128,105],"rubble-a":[1183,334,64,100],"eagle-fly":[1249,334,200,93],"page":[1451,334,70,88],"lhand":[1523,334,140,87],"rubble-b":[1665,334,112,67],"shard-1":[1779,334,44,54],"shard-2":[1825,334,60,43],"shard-3":[1887,334,48,42]};
R.socket=[0,0,48,48]; /* stand-in only: a gold ring over each painted hole */
const GOLD=0xF5C66A,LEAD=0x100B15,GREY=0x8A8498;
const PITCH=[0,2,4,7,9,12],THUMB=660,BREATH=.45,ARM=1.5;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const snd=n=>{if(typeof sfx==="function")try{sfx("id6_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.id6_buzz){
  for(let i=0;i<6;i++)SFX["id6_ring"+i]=()=>{aTone(AN(PITCH[i]),1.2,{v:.06,lp:3200});aTone(AN(PITCH[i]+12),.7,{v:.018,lp:3600})}; /* true ring: clear tone, gold rings */
  Object.assign(SFX,{
  id6_buzz:()=>{aNoise(.4,{type:"bandpass",f:190,to:140,q:2.2,a:.02,v:.06});aTone(AN(-24),.3,{type:"sawtooth",v:.025,lp:320})}, /* hollow: dull rattle, crack shimmer */
  id6_shatter:()=>{aNoise(.4,{type:"highpass",f:1800,to:800,q:.4,a:.01,v:.06});aNoise(.25,{f:300,q:.6,v:.07});aTone(AN(-20),.2,{to:AN(-30),v:.06,lp:500})},
  id6_clang:()=>{aTone(AN(10),.5,{v:.06,type:"square",lp:2200});aTone(AN(10)*2.76,.3,{v:.025,lp:3000});aNoise(.06,{f:3000,q:.8,v:.04})}, /* wrong strike: clang, spark, hammer bounce */
  id6_step:()=>aTone(AN(-24),.12,{to:AN(-30),v:.05,type:"triangle",lp:320}), /* procession: soft drum, litters bob */
  id6_hush:()=>aNoise(.08,{type:"lowpass",f:500,q:.3,v:.014}),
  id6_pick:()=>aTone(AN(14),.07,{v:.04,type:"triangle",lp:2400}),
  id6_set:()=>{aTone(AN(16),.7,{v:.06,lp:3000});aTone(AN(23),.5,{v:.03,lp:3000,at:.05})}, /* tablet set: chime, socket glow */
  id6_chord:()=>aArp([0,4,7,12],0,{d:1.8,v:.045,lp:2800}),
  id6_wing:()=>aNoise(.45,{type:"bandpass",f:700,to:300,q:.5,a:.1,v:.05}), /* eagle: wing beat, feather drift */
  id6_gleam:()=>aArp([12,16,19],.08,{d:.5,v:.045,lp:3400})});
  if(typeof GAP!=="undefined"){GAP.id6_step=.9;GAP.id6_hush=.15;GAP.id6_buzz=.3;GAP.id6_pick=.1}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
function shuffle(s,a){for(let i=a.length-1;i>0;i--){const j=(rnd(s)*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function hollowSet(s,n,k){const ix=shuffle(s,[...Array(n).keys()]).slice(0,k),o=Array(n).fill(false);for(const i of ix)o[i]=true;return o}
function mkItem(i,k,hol,x,y){return{i,k,hol,x,y,m:"stand",sn:-9,sd:false,crack:0,ring:0,gt:0,rb:0,cd:0,fx0:0,sc:1,tx:x,ty:y,sock:-1}}
function setStage(s,n){s.st=n;s.stT=0;s.out=null;s.hs=0;s.breath=0;s.curRef=null;s.hold=null;s.p3=0;s.pt=0;s.sk=[-1,-1,-1];s.au=null;s.bt=0;s.hb=null;s.pr=-.5;s.said=false;s.fl3=false;s.dawn=0;s.last=null;s.brk=null;s.stWrong=0;s.loopN=0;s.it=[];
  if(n===0){const ks=shuffle(s,KINDS.slice()).slice(0,5),hl=hollowSet(s,5,2);ks.forEach((k,i)=>s.it.push(mkItem(i,k,hl[i],S1[i][0],S1[i][1]-PLINTH_TOP)))}
  else if(n===1){const ks=shuffle(s,KINDS.concat([KINDS[(rnd(s)*6)|0]])),hl=hollowSet(s,NS,4);ks.forEach((k,i)=>s.it.push(mkItem(i,k,hl[i],0,LIT_FEET)))}
  else{const hl=hollowSet(s,6,3);PN.forEach((k,i)=>{const c=PC[k],it=mkItem(i,k,hl[i],c[0],c[1]);it.pw=c[2];it.ph=c[3];s.it.push(it)})}}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
function wrap7(x){let d=((x%NS)+NS)%NS;if(d>=NS/2)d-=NS;return d}
const reachIdx=s=>((Math.round(s.pr)%NS)+NS)%NS;
/* centre of an item (where a tap must land) */
function ctr(s,it,o){o=o||[0,0];if(s.st===0){o[0]=it.x;o[1]=it.y-IDOL_H/2}else if(s.st===1){o[0]=it.m==="gone"?it.fx0:SPOT[0]+SLOT*wrap7(s.pr-it.i);o[1]=REACH_Y}else{o[0]=it.x;o[1]=it.y}return o}
function reachOf(s){if(s.st!==1)return null;const r=s.it[reachIdx(s)];return r&&r.m==="stand"?r:null}
const SO=SOCK.map((p,j)=>({j,x:p[0],y:p[1]}));
/* what the cursor / a tap may touch right now: [{r,x,y}] */
function cands(s){const o=[];
  if(s.out)return o;
  if(s.st===0){for(const it of s.it)if(it.m==="stand")o.push({r:it,x:it.x,y:it.y-IDOL_H/2})}
  else if(s.st===1){const r=reachOf(s);if(r){const c=ctr(s,r);o.push({r,x:c[0],y:c[1]})}}
  else if(s.p3===0){for(const it of s.it)if(it.m==="stand")o.push({r:it,x:it.x,y:it.y})}
  else if(s.p3===2){if(s.hold){for(const q of SO)if(s.sk[q.j]<0)o.push({r:q,x:q.x,y:q.y})}else for(const it of s.it)if(it.m==="tray")o.push({r:it,x:it.x,y:it.y})}
  return o}
function nearest(s,tp){const c=cands(s);let b=null,bd=1e9;
  for(const q of c){const it=q.r;let ok,d=Math.hypot(tp.x-q.x,tp.y-q.y);
    if(s.st===1)ok=d<=REACH_R;else if(s.st===2)ok=Math.abs(tp.x-q.x)<=it.pw/2+8&&Math.abs(tp.y-q.y)<=it.ph/2+8;else ok=d<=HIT_R;
    if(ok&&d<bd){bd=d;b=it}}
  return b}
/* a sounding: true rings (gold rings of light), hollow buzzes (a dark crack for 2 s, grey dust) */
function sound(s,it){const c=ctr(s,it);s.breath=BREATH;it.sn=s.t;it.sd=true;s.sounds++;s.last=it;
  if(it.hol){it.crack=2;it.cd=0;s.fx.push(["buzz",c[0],c[1]]);snd("buzz")}
  else{it.ring=1.2;s.fx.push(["ring",c[0],c[1]]);snd("ring"+(s.st===2?it.i:KINDS.indexOf(it.k)))}}
function armed(s,it){return it.sd&&s.t-it.sn<=ARM}
/* a strike: hollow shatters; true bounces the hammer (wrong++) and never breaks. unsounded++ if it was never sounded (B / X only) */
function strike(s,it){const c=ctr(s,it);if(!it.sd)s.unsounded++;s.strikes++;s.hb={x:c[0],y:c[1],t:0,hit:it.hol?1:0};
  if(it.hol){s.brk=it;it.m="gone";it.gt=0;it.crack=0;it.fx0=c[0];s.fx.push(["shatter",c[0],c[1]]);snd("shatter");if(!(P.rm||s.rm))s.hs=.07;cleared(s)}
  else{s.wrong++;s.stWrong++;if(s.stWrong%2===0&&typeof miniTry==="function")miniTry();it.sn=-9;it.rb=.5;s.fx.push(["clang",c[0],c[1]]);snd("clang")}}
function cleared(s){if(s.st<2){if(!s.it.some(q=>q.hol&&q.m==="stand"))s.out={k:s.st?"page":"hammer",t:0}}
  else if(!s.it.some(q=>q.hol&&q.m==="stand")){s.p3=1;s.pt=0}}
/* a touch on an idol: sound it, or strike it if it was sounded within 1.5 s */
function touch(s,tp){if(s.out)return;
  if(s.st===2&&s.p3===2){pickUp(s,tp);return}
  if(s.st===2&&s.p3!==0)return;
  if(s.breath>0){s.fx.push(["hush",tp.x,tp.y]);snd("hush");return} /* taps in the breath are ignored */
  const it=nearest(s,tp);if(!it){s.fx.push(["miss",tp.x,tp.y]);return}
  if(armed(s,it))strike(s,it);else sound(s,it)}
/* Stage III part 2: pick up, follow the finger, drop on a socket or go back to the tray */
function pickUp(s,tp,it){it=it||nearest2(s,tp);if(!it||s.hold)return;s.hold={p:it,ox:it.x-(tp?tp.x:it.x),oy:it.y-(tp?tp.y:it.y),pad:!tp,idle:0};it.m="held";it.sc=1.1*TRAY_S/Math.max(it.pw,it.ph);s.fx.push(["pick",it.x,it.y]);snd("pick")}
function nearest2(s,tp){let b=null,bd=48;for(const it of s.it)if(it.m==="tray"){const d=Math.hypot(tp.x-it.x,tp.y-it.y);if(d<bd){bd=d;b=it}}return b}
function drop(s,x,y){const h=s.hold;if(!h)return;const it=h.p;s.hold=null;let j=-1,bd=58;
  for(const q of SO)if(s.sk[q.j]<0){const d=Math.hypot(x-q.x,y-q.y);if(d<bd){bd=d;j=q.j}}
  if(j<0){it.m="tray";it.sc=TRAY_S/Math.max(it.pw,it.ph);it.tx=TRAY[it.home][0];it.ty=TRAY[it.home][1];return}
  it.m="set";it.sock=j;s.sk[j]=it.i;it.tx=SOCK[j][0];it.ty=SOCK[j][1];it.sc=SET_S/Math.max(it.pw,it.ph);s.fx.push(["set",SOCK[j][0],SOCK[j][1]]);snd("set");
  if(s.sk.every(v=>v>=0)){s.p3=3;s.out={k:"eagle",t:0};s.fx.push(["chord",TAB[0],TAB[1]-100]);snd("chord")}}
/* pad: the cursor moves between what can be touched */
function nav(s,dx,dy){s.pad=true;const c=cands(s);if(!c.length)return;const cur=c.find(q=>q.r===s.curRef);if(!cur){s.curRef=c[0].r;return}
  let b=null,bs=1e9;for(const q of c){if(q===cur)continue;const vx=q.x-cur.x,vy=q.y-cur.y,al=dx*vx+dy*vy,pe=Math.abs(dx*vy-dy*vx);if(al>2&&pe<al*2.2){const d=Math.hypot(vx,vy);if(d<bs){bs=d;b=q}}}
  if(!b&&dx){const i=c.indexOf(cur);b=c[(i+(dx>0?1:c.length-1))%c.length]}
  if(b)s.curRef=b.r}
function curItem(s){const c=cands(s);if(!c.length)return null;const cur=c.find(q=>q.r===s.curRef);if(!cur){s.curRef=c[0].r;return c[0].r}return cur.r}
function padA(s){s.pad=true;if(s.out)return;
  if(s.st===2&&s.p3===2){if(!s.hold){const it=curItem(s);if(it&&it.m==="tray"){pickUp(s,null,it);const c=cands(s);if(c.length)s.curRef=c[0].r}}
    else{const q=curItem(s);if(q&&q.j!=null)drop(s,q.x,q.y)}return}
  if(s.st===2&&s.p3!==0)return;
  if(s.breath>0){snd("hush");return}
  const it=curItem(s);if(it)sound(s,it)}
function padB(s){s.pad=true;if(s.out)return;
  if(s.st===2&&s.p3===2){if(s.hold){const it=s.hold.p;s.hold=null;it.m="tray";it.sc=TRAY_S/Math.max(it.pw,it.ph);it.tx=TRAY[it.home][0];it.ty=TRAY[it.home][1];s.curRef=it}return}
  if(s.st===2&&s.p3!==0)return;
  const it=curItem(s);if(it)strike(s,it)}
function toTray(s){let n=0;for(const it of s.it)if(!it.hol){it.home=n++;it.m="float";it.fx0=it.x;it.fy0=it.y;it.sc0=1;it.sc=TRAY_S/Math.max(it.pw,it.ph)}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="hammer"){if(o.t>=.5&&!o.s){o.s=1;snd("gleam")}if(o.t>=2.1)goStage(s,1)}
  else if(o.k==="page"){if(o.t>=.5&&!o.s){o.s=1;snd("wing")}if(o.t>=2.3)goStage(s,2)}
  else{s.dawn=Math.min(.6,o.t/3*.6);if(o.t>=.25&&!o.s){o.s=1;snd("wing")}if(o.t>=1.4&&!o.f){o.f=1;snd("gleam")}if(o.t>=3.2)return"win"}}

PAINT.game({id:"idols",who:"nietzsche",land:"l1",title:"Sounding the Idols",
  setup:["Philosophizing with a hammer isn’t smashing whatever’s in reach.","It’s tapping, listening, and striking only the one that already rings hollow."],
  how:"Tap an idol to hear it. Tap a hollow one again to break it. Leave the true ones.",
  goal:"Break every hollow idol, and leave the true ones standing.",
  ctl:"Tap an idol to sound it, tap again to strike, and drag the true pieces to the tablet (arrow keys move, Z sounds, X strikes).",
  stages:["Tap and Listen","The Procession","New Tablets"],
  lines:[null,"Gold paint makes a thing look true. Listen anyway.","The oldest idols are the biggest. And yes, that one looks like you."],
  win:"Some rang true, some rang hollow. Now build something with what’s left.",
  walk:["Leave the hammer on the stone. The idols will still be ringing when you’re ready.","Take the torn page. Old tablets can be broken. Write new ones.","Take the feather. The eagle in my Zarathustra was proud. Be proud of what you build."],
  fl:["You broke what was hollow and built something new.","You listened before nearly every blow.","You listened before every blow, and none rang false."],
  flNext:["Leave the ones that ring true.","Sound every idol before you strike it."],
  pad:true,ab:true,bloomT:3.8,art:ART,
  init(s){Object.assign(s,{wrong:0,unsounded:0,sounds:0,strikes:0,seed:s.seed||(((Math.random()*2147483000)|0)+1),fx:[],pad:false,pdx:0,pdy:0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  pos(s,it){return ctr(s,it,[0,0])}, /* test hook: where to tap an item */
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;const rm=P.rm||!!s.rm;
    /* input first: taps (press), A / B, arrows, slides, releases */
    for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;touch(s,tp)}
    if(inp.aTap)padA(s);if(inp.bTap)padB(s);
    const dx=Math.sign(inp.dx||0),dy=Math.sign(inp.dy||0);if(dx&&dx!==s.pdx)nav(s,dx,0);if(dy&&dy!==s.pdy)nav(s,0,dy);s.pdx=dx;s.pdy=dy;
    if(inp.lTap)nav(s,-1,0);if(inp.rTap)nav(s,1,0);if(inp.uTap)nav(s,0,-1);if(inp.dTap)nav(s,0,1);
    const h=s.hold;if(h&&!h.pad){if(inp.down){h.p.x=inp.down.x+h.ox;h.p.y=inp.down.y+h.oy;h.idle=0}else h.idle++;
      if(inp.ups&&inp.ups.length){const u=inp.ups[0];drop(s,u.x+h.ox,u.y+h.oy)}else if(h.idle>12)drop(s,-99,-99)}
    /* a hitstop freezes the world for .07 s */
    if(s.hs>0){s.hs-=dt;return}
    s.breath=Math.max(0,s.breath-dt);if(s.hb){s.hb.t+=dt;if(s.hb.t>.9)s.hb=null}
    for(const it of s.it){if(it.m==="gone")it.gt+=dt;it.crack=Math.max(0,it.crack-dt);it.ring=Math.max(0,it.ring-dt);it.rb=Math.max(0,it.rb-dt);
      if(it.crack>0&&it.m==="stand"){it.cd-=dt;if(it.cd<=0){it.cd=.35;const c=ctr(s,it);s.fx.push(["dust",c[0],c[1]])}}}
    if(s.st===1&&!s.out){const r=s.it[reachIdx(s)];s.pr+=dt/SLOT_T*(r&&r.m==="stand"?1:4);const lp=Math.floor((s.pr+.5)/NS);if(lp>s.loopN){s.loopN=lp;if(s.it.some(q=>q.hol&&q.m==="stand")&&typeof miniTry==="function")miniTry()} /* a full loop with a hollow idol still standing counts a try */
      s.bt+=dt;if(s.bt>=1){s.bt-=1;snd("step")}}
    if(s.st===2){
      if(s.p3===1){s.pt+=dt;if(s.pt>=.6&&!s.fl3){s.fl3=1;toTray(s)}
        if(s.pt>=1.2&&!s.said){s.said=true;if(typeof miniSay==="function"&&typeof MS!=="undefined"&&MS&&MS.s===s)miniSay("Now build something new with what rang true.",300)}
        for(const it of s.it)if(it.m==="float"){const k=eio(cl((s.pt-.6)/1.6,0,1));it.x=lerp(it.fx0,TRAY[it.home][0],k);it.y=lerp(it.fy0,TRAY[it.home][1],k);it.sc=lerp(1,TRAY_S/Math.max(it.pw,it.ph),k)}
        if(s.pt>=2.2){s.p3=2;for(const it of s.it)if(it.m==="float"){it.m="tray";it.x=it.tx=TRAY[it.home][0];it.y=it.ty=TRAY[it.home][1]}}}
      for(const it of s.it)if((it.m==="tray"||it.m==="set")&&!(s.hold&&s.hold.p===it)){const k=Math.min(1,dt*10);it.x+=(it.tx-it.x)*k;it.y+=(it.ty-it.y)*k}
      if(s.hold&&s.hold.pad){const c=curItem(s);if(c&&c.j!=null){const it=s.hold.p,k=Math.min(1,dt*12);it.x+=(c.x-it.x)*k;it.y+=(c.y-it.y)*k}}}
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  /* 3 lanterns: no wrong strike and every struck idol sounded first; 2: at most one wrong strike */
  rate(s){return s.wrong===0&&s.unsounded===0?3:s.wrong<=1?2:1},
  /* auto: sounds each idol it has not heard, then strikes the hollow ones after the breath (touch); drags the true pieces in Stage III */
  auto(s,inp){if(s.out)return;
    if(s.st===2&&s.p3>=1){if(s.p3!==2||s.hold&&s.hold.pad)return;
      if(!s.au){const p=s.it.find(q=>q.m==="tray");if(!p)return;const j=s.sk.findIndex(v=>v<0);s.au={p,j,k:0,x0:p.x,y0:p.y}}
      const a=s.au,to=SOCK[a.j],f={x:a.x0,y:a.y0},g={x:to[0],y:to[1]};
      if(a.k===0){inp.taps=[{x:f.x,y:f.y}];inp.tap=inp.taps[0];inp.down={x:f.x,y:f.y};inp.fingers=1}
      else if(a.k<=8)P.autoDrag(inp,f,g,a.k/8);else{P.autoDrag(inp,f,g,2);s.au=null;return}
      a.k++;return}
    if(s.breath>0)return;
    const tgt=s.st===1?reachOf(s):null;const list=s.st===1?(tgt?[tgt]:[]):s.it.filter(q=>q.m==="stand");
    for(const it of list){if(!it.hol&&it.sd)continue;const c=ctr(s,it);P.autoTap(inp,c[0],c[1]);return}},

  /* ---------- view ---------- */
  build(s){const V={T:{},bst:-1,qs:[0,0]};s.V=V;
    V.scene=P.scene({land:"l1",layers:[{key:"far",depth:.15},{key:"mid",depth:.45},{key:"pa",depth:1},{key:"pb",depth:1,alpha:0},{key:"near",depth:1.35,tint:0x8C84A0}],fallback:{sky:["#1c1430","#4a2a44"]}});
    if(!P.tex("pa"))V.scene.setLayer("pa",P.make("id6-floor-a",234,416,(c,w,h)=>paintFloor(c,w,h,0)));
    if(!P.tex("pb"))V.scene.setLayer("pb",P.make("id6-floor-b",234,416,(c,w,h)=>paintFloor(c,w,h,1)));
    if(!P.tex("near"))V.scene.setLayer("near",P.make("id6-near",234,416,paintNear));
    V.lay={};for(const L of V.scene.layers){const n=L.node;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3];V.lay[L.key]=L}
    V.grade=P.grade&&P.grade("l1");P.vignette&&P.vignette({strength:.4});V.bloom=P.bloom&&P.bloom({strength:.42});
    V.key=P.light({x:300,y:140,r:240,color:GOLD,intensity:.28,flicker:.3});
    V.rain=P.particles&&P.particles("rain",{x:-20,y:0,w:W+40,h:H,parent:P.over,rate:60});
    V.hm=P.sprite(tex(V,"hammer"),{w:R.hammer[2]/2,h:R.hammer[3]/2,ax:.5,ay:.93,parent:P.world,z:60,alpha:0});
    V.nza=!!P.tex("niet");V.nzb=V.nza?NIET_SC:1;V.nz=P.frames({tex:"niet",cols:3,rows:1,count:3,fps:1,anchor:[.5,.99],clips:{idle:[0,0],nod:[1,1],look:[2,2]},style:{kind:"thinker",height:100,palette:{cloak:"#2E2A26",skin:"#E3CDB4",trim:"#5A3A2A"}}},{x:NIET[0][0],y:NIET[0][1],scale:V.nzb,parent:P.world});V.nz.c.zIndex=11;
    V.cur=new PIXI.Graphics();V.cur.zIndex=61;P.world.addChild(V.cur);
    V.ar=P.sprite(tex(V,"hammer"),{w:R.hammer[2]/2,h:R.hammer[3]/2,parent:P.over,z:70,alpha:0});V.arL=P.light({r:60,color:GOLD,intensity:0});
    V.dawn=P.sprite(P.make("id6-dawn",8,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(255,201,138,0)");g.addColorStop(.55,"rgba(255,201,138,.55)");g.addColorStop(.8,"rgba(255,225,170,.8)");g.addColorStop(1,"rgba(255,235,190,.2)");c.fillStyle=g;c.fillRect(0,0,w,h)}),{x:W/2,y:H/2,w:W+40,h:H+40,parent:P.ui,alpha:0,z:-4,blend:"add"});
    V.plate=P.sprite(P.tex("plate")||P.make("id6-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:CAM[0],tx:CAM[0],y:CAM[1],ty:CAM[1],zoom:1,tz:1,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm;
    if(V.bst!==s.st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    if(V.lay.pb)V.lay.pb.node.alpha=s.st===2?(V.old?k:1):0;if(V.lay.pa)V.lay.pa.node.alpha=s.st===2?(V.old?1-k:0):1;
    V.key.set({intensity:.28+.2*s.dawn,r:240+100*s.dawn});if(V.rain)V.rain.set({rate:60*(1-s.dawn*1.4)});
    for(const e of s.fx)fxEvent(e);s.fx.length=0;
    const ni=NIET[s.st];V.nz.c.position.set(ni[0],ni[1]);V.nz.c.scale.set(V.nzb*ni[2]);V.nz.face(s.st===2?-1:1);
    if(V.nza)V.nz.play(V.nodK?"nod":s.hb&&s.hb.t<.9?(s.hb.hit?"nod":"look"):"idle"); /* he nods when a hollow idol falls, looks aside at a clang; no squash */
    viewStage(s,V,rm);hammerView(s,V,rm);curView(s,V);
    V.dawn.alpha=Math.min(.5,s.dawn*.7)},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function fxEvent(e){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="ring"){P.pulse(x,y,{color:GOLD,r:34,dur:.5});P.pulse(x,y,{color:GOLD,r:54,dur:.75});P.pulse(x,y,{color:0xFFE9B0,r:76,dur:1});P.burst(x,y,{preset:"sparks",n:8,color:GOLD})}
  else if(e[0]==="buzz"){P.pulse(x,y,{color:0x6A6070,r:40,dur:.5});P.burst(x,y,{preset:"dust",n:8,color:GREY})}
  else if(e[0]==="dust")P.burst(x,y,{preset:"dust",n:4,color:GREY});
  else if(e[0]==="shatter"){P.burst(x,y,{preset:"dust",n:20,color:0xB8AAB8});P.burst(x,y,{preset:"sparks",n:8,color:0xE8C070});P.pulse(x,y,{color:0xE8D8C0,r:62,dur:.4})}
  else if(e[0]==="clang"){P.pulse(x,y,{color:0xFFE0A0,r:46,dur:.3});P.burst(x,y,{preset:"sparks",n:12,color:0xFFF0C0})}
  else if(e[0]==="set"){P.pulse(x,y,{color:GOLD,r:50,dur:.6});P.burst(x,y,{preset:"sparks",n:14,color:GOLD})}
  else if(e[0]==="pick")P.pulse(x,y,{color:GOLD,r:28,dur:.3});
  else if(e[0]==="chord"){P.pulse(x,y,{color:0xFFE9B0,r:90,dur:1.2});P.burst(x,y,{preset:"sparks",n:18,color:GOLD})}
  else P.pulse(x,y,{color:GREY,r:22,dur:.3})}
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r&&P.tex("atl")?P.frameTex("atl",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
function halfTex(V,n,side){const key=n+(side?"#r":"#l");if(V.T[key])return V.T[key];const T=tex(V,n),f=T.frame;return V.T[key]=new PIXI.Texture({source:T.source,frame:new PIXI.Rectangle(f.x+(side?f.width/2:0),f.y,f.width/2,f.height)})}
function spr(V,n,o){const r=R[n]||[0,0,80,80],sc=o.sc||1;return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:r[2]/2*sc,h:r[3]/2*sc,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint})}
/* an idol with its two falling halves and its crack */
function idolSet(V,C,n,z,w,h){w=w||R[n][2]/2;h=h||R[n][3]/2;const o={sp:null};o.sp=P.sprite(tex(V,n),{ax:.5,ay:1,w,h,parent:C,z});o.hl=P.sprite(halfTex(V,n,0),{ax:1,ay:1,w:w/2,h,parent:C,z:z+1,alpha:0});o.hr=P.sprite(halfTex(V,n,1),{ax:0,ay:1,w:w/2,h,parent:C,z:z+1,alpha:0});
  o.cr=new PIXI.Graphics();o.cr.zIndex=z+2;C.addChild(o.cr);o.sx=o.sp.scale.x;o.sy=o.sp.scale.y;o.h=h;return o}
function idolView(o,x,yf,it,s,rm){const alive=it.m==="stand",e=s.t-it.sn;o.sp.visible=alive;const g=o.cr;g.clear();
  if(alive){const sq=!rm&&e<.2?.1*Math.sin(Math.PI*e/.2):0,bx=it.rb>0&&!rm?Math.sin(it.rb*70)*6*it.rb:0;
    o.sp.position.set(x+bx,yf);o.sp.scale.set(o.sx*(1+sq*.6),o.sy*(1-sq));o.sp.tint=it.ring>0?0xFFF2C8:it.crack>0?0xA89EB4:0xFFFFFF;
    if(it.crack>0){const a=Math.min(1,it.crack/.4)*(rm?.8:.6+.4*Math.sin(s.t*14)),T=yf-o.h;
      g.moveTo(x-4,T+10).lineTo(x+5,T+o.h*.28).lineTo(x-6,T+o.h*.5).lineTo(x+4,T+o.h*.7).lineTo(x-1,yf-6).stroke({width:3,color:0x140A1C,alpha:a});
      g.moveTo(x-4,T+10).lineTo(x+5,T+o.h*.28).lineTo(x-6,T+o.h*.5).stroke({width:1.2,color:0xB4A8C8,alpha:a*.7})}
    o.hl.alpha=o.hr.alpha=0}
  else{const k=cl(it.gt/1.1,0,1),a=rm?1-k:1-k*k;o.hl.alpha=o.hr.alpha=it.m==="gone"&&k<1?a:0;
    o.hl.position.set(x-(rm?0:26*eo(k)),yf+(rm?0:70*k*k));o.hr.position.set(x+(rm?0:26*eo(k)),yf+(rm?0:70*k*k));o.hl.rotation=rm?0:-.9*k;o.hr.rotation=rm?0:.9*k}}
function person(V,key,o){const art=!!P.tex(key),h=P.frames({tex:key,cols:6,rows:2,count:12,fps:8.4,anchor:[.5,.99],clips:{idle:[0,0],walk:[0,11]},style:{kind:"thinker",height:BEAR_H,palette:{cloak:"#9C9AAA",skin:"#D9CFC6",trim:"#77748A"}}},{x:o.x,y:o.y,scale:art?.45:1,parent:o.parent});
  if(art&&o.tint)h.set({tint:o.tint});h.play("walk");V.ext.push(h);return h}
function buildStage(s,V){if(V.old)V.old.destroy({children:true});V.old=V.stg;V.bst=s.st;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
  const O=V.o={};if(V.ext)for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];
  if(s.st===0){O.pl=S1.map((p,i)=>spr(V,"plinth",{x:p[0],y:p[1],ax:.5,ay:1,parent:C,z:i<3?1:4}));O.id=s.it.map((it,i)=>idolSet(V,C,it.k,i<3?3:6));
    O.rb=s.it.map((it,i)=>spr(V,i%2?"rubble-a":"rubble-b",{x:it.x,y:it.y+6,ax:.5,ay:1,parent:C,z:i<3?3:6,alpha:0}))}
  else if(s.st===1){O.spot=P.sprite(P.radial("id6-spot",128,[[0,"rgba(255,210,130,.75)"],[.5,"rgba(255,190,100,.28)"],[1,"rgba(255,170,80,0)"]]),{x:SPOT[0],y:SPOT[1]+6,w:150,h:34,parent:C,z:1,blend:"add"});
    O.spotL=P.light({x:SPOT[0],y:SPOT[1]-40,r:110,color:0xFFC870,intensity:.5,flicker:.4});V.ext.push(O.spotL);
    O.lit=s.it.map((it,i)=>{const c=new PIXI.Container();c.sortableChildren=true;C.addChild(c);
      const b=[1,-1].map((sd,j)=>{const p=person(V,j?"woman":"man",{x:sd*BEAR_DX,y:0,parent:c,tint:0xC4C2CE});p.face(sd);return p});
      const dk=P.sprite(tex(V,"litter"),{ax:.5,ay:.5,w:R.litter[2]/2,h:R.litter[3]/2,y:DECK_Y-ROW_Y,parent:c,z:2});const id=idolSet(V,c,it.k+"-g",3);return{c,b,dk,id}})}
  else{O.sh=P.sprite(P.radial("id6-sh",64,[[0,"rgba(20,10,40,.5)"],[1,"rgba(20,10,40,0)"]]),{x:126,y:652,w:150,h:20,parent:C,z:0});
    O.pc=s.it.map(it=>{const o=idolSet(V,C,it.k,ZP[it.k],it.pw,it.ph);o.sp.anchor.set(.5,.5);o.hl.anchor.set(1,.5);o.hr.anchor.set(0,.5);o.L=P.light({r:44,color:GOLD,intensity:0});V.ext.push(o.L);return o});
    O.rub=[];for(let i=0;i<12;i++){const sn="shard-"+(i%3+1),q=P.sprite(tex(V,sn),{ax:.5,ay:.5,w:R[sn][2]/2,h:R[sn][3]/2,parent:C,z:2,alpha:0});q.rotation=i*1.7;O.rub.push(q)}
    O.mound=spr(V,"tablet",{x:TAB[0],y:TAB[1],ax:.5,ay:1,parent:C,z:1,alpha:0});
    O.so=SOCK.map(p=>P.sprite(tex(V,"socket"),{x:p[0],y:p[1],w:SOCK_S+8,h:SOCK_S+8,parent:C,z:2,alpha:0}));
    O.sl=SOCK.map(p=>{const l=P.light({x:p[0],y:p[1],r:46,color:GOLD,intensity:0});V.ext.push(l);return l});O.tl=P.light({x:TAB[0],y:TAB[1]-100,r:130,color:GOLD,intensity:0});V.ext.push(O.tl);
    O.eg=new PIXI.Graphics();O.eg.zIndex=40;P.world.addChild(O.eg);V.ext.push(O.eg);
    O.fe=P.sprite(tex(V,"feather"),{ax:.5,ay:.5,w:R.feather[2]/2,h:R.feather[3]/2,parent:P.world,z:41,alpha:0});V.ext.push(O.fe);
    O.ea=!!P.tex("atl");O.es={};if(O.ea)for(const k of ["fly","land","perch"]){const n="eagle-"+k,q=P.sprite(tex(V,n),{ax:.5,ay:1,w:R[n][2]/2,h:R[n][3]/2,parent:P.world,z:42,alpha:0});q.bx=q.scale.x;O.es[k]=q;V.ext.push(q)}}}
function viewStage(s,V,rm){const O=V.o,t=s.t;
  if(s.st===0){s.it.forEach((it,i)=>{idolView(O.id[i],it.x,it.y,it,s,rm);O.rb[i].alpha=it.m==="gone"?cl((it.gt-.8)*2,0,1):0})}
  else if(s.st===1){O.spotL.set({intensity:.5+(rm?0:.05*Math.sin(t*3))});O.spot.alpha=.8;
    s.it.forEach((it,i)=>{const L=O.lit[i],gone=it.m==="gone",x=gone?it.fx0:SPOT[0]+SLOT*wrap7(s.pr-it.i),vis=x>-70&&x<430&&(!gone||it.gt<3.4);L.c.visible=vis;if(!vis)return;
      const bob=rm?0:Math.sin(t*6.3+it.i)*1.6*(gone?0:1);L.c.position.set(x,ROW_Y+bob);L.c.zIndex=5;
      const dk=gone?cl(1-(it.gt-.6)/.6,0,1):1;L.dk.alpha=dk;L.dk.visible=dk>0;idolView(L.id,0,LIT_FEET-ROW_Y,it,s,rm);
      L.b.forEach((p,j)=>{const sd=j?-1:1;
        if(!gone){p.c.position.set(sd*BEAR_DX,0);p.c.alpha=1;p.face(1)}
        else{const q=Math.max(0,it.gt-.9);p.c.position.set(sd*(BEAR_DX+q*16),-q*34);p.c.alpha=cl(1-q/2.2,0,1);p.c.rotation=rm||it.gt>.9?0:Math.sin(it.gt*9)*.08;if(it.gt>.9)p.face(sd)}})})}
  else{const tabV=s.p3>=1?cl((s.pt-.9)/1,0,1):0,lit=s.p3===3?1:0;
    s.it.forEach((it,i)=>{const o=O.pc[i],st=it.m;let x=it.x,y=it.y;
      o.sp.visible=st!=="gone";const g=o.cr;g.clear();
      if(st==="gone"){const k=cl(it.gt/1.1,0,1),a=rm?1-k:1-k*k;o.hl.alpha=o.hr.alpha=k<1?a:0;o.hl.position.set(x-(rm?0:18*eo(k)),y+(rm?0:60*k*k));o.hr.position.set(x+(rm?0:18*eo(k)),y+(rm?0:60*k*k));o.hl.rotation=rm?0:-.7*k;o.hr.rotation=rm?0:.7*k;o.L.set({intensity:0});return}
      o.hl.alpha=o.hr.alpha=0;const sq=!rm&&s.t-it.sn<.2?.08*Math.sin(Math.PI*(s.t-it.sn)/.2):0,bx=it.rb>0&&!rm?Math.sin(it.rb*70)*5*it.rb:0;
      o.sp.position.set(x+bx,y);o.sp.scale.set(o.sx*it.sc*(1+sq),o.sy*it.sc*(1-sq));o.sp.zIndex=st==="held"?30:ZP[it.k];
      o.sp.tint=it.ring>0?0xFFF2C8:it.crack>0?0xA89EB4:0xFFFFFF;
      if(it.crack>0&&st==="stand"){const a=Math.min(1,it.crack/.4)*(rm?.8:.6+.4*Math.sin(s.t*14)),hh=it.ph/2,ww=it.pw/2;
        g.moveTo(x-ww*.2,y-hh*.9).lineTo(x+ww*.15,y-hh*.35).lineTo(x-ww*.2,y+hh*.1).lineTo(x+ww*.1,y+hh*.9).stroke({width:3,color:0x140A1C,alpha:a});g.moveTo(x-ww*.2,y-hh*.9).lineTo(x+ww*.15,y-hh*.35).stroke({width:1.2,color:0xB4A8C8,alpha:a*.7})}
      const glow=!it.hol&&(s.p3>=1)?(st==="stand"?Math.min(1,s.pt/.5):.55):it.ring>0?.6:0;o.L.set({x,y,intensity:glow*(rm?.5:.6+.1*Math.sin(t*4+i)),r:30+Math.max(it.pw,it.ph)*.6})});
    for(let i=0;i<12;i++){const it=s.it[i>>1],q=O.rub[i];const on=it.m==="gone"&&it.gt>1.1;q.alpha=on?.95:0;if(on)q.position.set(RUB_X0+it.i*RUB_DX+((i&1)?9:-9),RUB_Y+(i&1)*5)}
    O.mound.alpha=tabV;O.mound.tint=lit?0xFFF0D0:0xBFB6C8;O.so.forEach((q,j)=>{q.alpha=tabV;q.tint=s.sk[j]>=0?0xFFE6A0:0xFFFFFF;O.sl[j].set({intensity:s.sk[j]>=0?.55:(tabV>0&&s.hold?.3+.1*Math.sin(t*5):0)})});O.tl.set({intensity:lit?.7+.25*s.dawn:.12*tabV});
        eagleView(s,V,rm)}}
/* the eagle: lands on the tablet, leaves a feather; (bloom: circles up) */
function drawEagle(g,x,y,flap,face,sc,al){g.moveTo(x,y);const f=face,w=26*sc,fl=flap*14*sc;
  g.poly([x-4*f,y-3*sc,x-w*f,y-6*sc+fl,x-w*.55*f,y+3*sc,x,y+2*sc]).fill({color:0x2E2018,alpha:al});g.poly([x+4*f,y-3*sc,x+w*f,y-6*sc+fl,x+w*.55*f,y+3*sc,x,y+2*sc]).fill({color:0x3A281C,alpha:al});
  g.ellipse(x,y,11*sc,6*sc).fill({color:0x4A3424,alpha:al});g.circle(x+9*f*sc,y-3*sc,4*sc).fill({color:0xEADCC0,alpha:al});g.poly([x+12*f*sc,y-4*sc,x+17*f*sc,y-2*sc,x+12*f*sc,y-1*sc]).fill({color:0xE8B040,alpha:al})}
/* one eagle: sprites (fly, land, perch) when the art is there, else the code eagle; face = way it looks (+1 right) */
function eagleAt(V,x,y,pose,face,al,flap){const O=V.o;
  if(O.ea){const q=O.es[pose];if(!q)return;const fb=pose==="fly"?-1:1;q.alpha=al;q.position.set(x,y+(pose==="fly"?20:0));q.scale.x=q.bx*(face*fb<0?-1:1);q.scale.y=q.by*(pose==="fly"?1+.07*flap:1)}
  else drawEagle(O.eg,x,y-8,flap,face,1.2,al)}
function eagleHide(V){const O=V.o;O.eg.clear();if(O.ea)for(const k in O.es)O.es[k].alpha=0}
function eagleView(s,V,rm){const O=V.o,fe=O.fe;eagleHide(V);fe.alpha=0;const o=s.out;if(s.p3<3||!o||o.k!=="eagle")return;
  const t=o.t,px=EP[0],py=EP[1];
  if(rm)eagleAt(V,px,py,"perch",-1,Math.min(1,t/.8),0);
  else if(t<1.1){const k=eo(t/1.1);eagleAt(V,lerp(430,px+6,k),lerp(170,py-30,k)-30*Math.sin(Math.PI*k),"fly",-1,1,Math.sin(t*20))}
  else if(t<1.35)eagleAt(V,px,py-6,"land",-1,1,0);
  else eagleAt(V,px,py,"perch",-1,1,0);
  if(t>1.3){const k=cl((t-1.3)/1.1,0,1);fe.alpha=Math.min(1,(t-1.3)*3);fe.position.set(px-10-(rm?0:Math.sin(k*7)*8)+k*14,lerp(py-34,TAB[1]-26,eo(k)));fe.rotation=rm?.3:Math.sin(k*6)*.5+.3;V.arL.set({x:fe.x,y:fe.y,intensity:.5*k})}}
/* the shared hammer: hovers over a sounded idol (strike now), swings on a strike */
function hammerView(s,V,rm){const hm=V.hm;let a=0;const hb=s.hb;
  if(hb&&hb.t<.3){const k=hb.t/.3;a=1-(k>.75?(k-.75)/.25:0);hm.position.set(hb.x+20,hb.y-46);hm.rotation=rm?.3:(k<.45?lerp(-1,.6,eio(k/.45)):.6-(hb.hit?0:.7)*eo((k-.45)/.55))}
  else if(!s.out){let b=null,bs=-9,i=0;for(const it of s.it){if(it.m==="stand"&&armed(s,it)&&it.sn>bs){bs=it.sn;b=it}}
    if(b&&!(s.st===2&&s.p3>0)){const c=ctr(s,b,V.qs);a=.9;hm.position.set(c[0]+14,c[1]-(b.ph?b.ph/2:IDOL_H/2)-18-(rm?0:4*Math.sin(s.t*6)));hm.rotation=-.5}}
  hm.alpha=a;
  /* artifact outros */
  const o=s.out,ar=V.ar;let aa=0;
  if(o&&o.k==="hammer"){const last=s.brk,x0=last?last.x:180,y0=last?last.y-40:540,k=eio(cl((o.t-.3)/1.3,0,1));ar.texture=tex(V,"hammer");ar.position.set(lerp(x0,180,k),lerp(y0,500,k)-(rm?0:30*Math.sin(Math.PI*k)));ar.scale.set(.5+.5*k);ar.rotation=rm?0:k*.4;aa=cl(o.t*3,0,1)*(o.t>1.8?1-(o.t-1.8)/.3:1);V.arL.set({x:ar.x,y:ar.y,intensity:.7*aa})}
  else if(o&&o.k==="page"){const last=s.brk,x0=last?(last.m==="gone"?last.fx0:180):180,k=eio(cl((o.t-.2)/1.5,0,1));ar.texture=tex(V,"page");
    ar.position.set(lerp(x0,180,k)+(rm?0:Math.sin(k*9)*22),lerp(REACH_Y,470,k)-(rm?0:40*Math.sin(Math.PI*k)));ar.rotation=rm?.2:Math.sin(k*8)*.6;ar.scale.set(.5+.4*k);aa=cl(o.t*3,0,1)*(o.t>2?1-(o.t-2)/.3:1);V.arL.set({x:ar.x,y:ar.y,intensity:.6*aa})}
  else V.arL.set({intensity:0});
  ar.alpha=aa}
function curView(s,V){const g=V.cur;g.clear();if(!s.pad||s.out)return;const c=s.curRef;if(!c)return;let x,y,ok=false;
  if(c.j!=null){ok=!!s.hold&&s.sk[c.j]<0;x=c.x;y=c.y}else if(c.m==="stand"||c.m==="tray"){ok=true;const q=ctr(s,c,V.qs);x=q[0];y=q[1]}
  if(!ok)return;const r=c.pw?Math.max(c.pw,c.ph)/2+10:c.j!=null?SOCK_S/2+8:40;g.circle(x,y,r).stroke({width:3,color:GOLD,alpha:.8});g.circle(x,y,r+3).stroke({width:1.5,color:LEAD,alpha:.6})}
/* bloom 3.8 s: dawn rises, the rubble rolls aside, the tablet glows, the eagle circles up. More lanterns: more light on the tablet, more motes. Last second: the plate. */
function bloomView(s,V,k){const O=V.o,fl=s._fl||1,rm=P.rm||!!s.rm;if(s.st!==2||!O.pc)return;
  if(!V.bl){V.bl={};if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:250,y:-220,angle:16,count:5,length:900,width:80,color:GOLD,alpha:0});
    if(P.particles)V.bl.mo=P.particles("fireflies",{x:30,y:200,w:300,h:420,parent:P.fx,rate:fl>=3?12:fl>=2?5:2});
    V.nodK=true}
  s.dawn=Math.min(1,.6+k*.5);const B=V.bl;
  O.tl.set({intensity:.55+.2*fl+.2*Math.sin(k*5)*(rm?0:1),r:130+30*fl});
  for(let i=0;i<12;i++){const it=s.it[i>>1],q=O.rub[i];if(it.m==="gone"){const e=rm?0:eo(cl(k/.7,0,1))*((i&1)?1:-1)*(40+(i%5)*9);q.x=RUB_X0+it.i*RUB_DX+((i&1)?9:-9)+e;q.alpha=.95*(rm?1-cl(k/.7,0,1):1)}}
  eagleHide(V);const px=EP[0],py=EP[1];
  if(rm)eagleAt(V,px,py,"perch",-1,1-cl(k/.7,0,1),0);else{const a=k*7.5,r=20+60*k;eagleAt(V,235+Math.cos(a)*r,py-30-k*210+Math.sin(a)*r*.35,"fly",Math.sin(a)<0?1:-1,1-cl((k-.8)/.2,0,1),Math.sin(k*40))}
  if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  V.plate.alpha=rm?1:cl((k-.737)/.263,0,1)}

/* ---------- code-painted stand-ins (used only when the art is missing) ---------- */
const rr=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
function paintFloor(c,w,h,kind){const Y=y=>(y+26)/832*h,X=x=>(x+54)/468*w,top=Y(350);
  const g=c.createLinearGradient(0,top,0,h);if(kind){g.addColorStop(0,"#3A3A46");g.addColorStop(.35,"#2C3038");g.addColorStop(1,"#14141E")}else{g.addColorStop(0,"#43374E");g.addColorStop(.35,"#2E2638");g.addColorStop(1,"#150F20")}
  c.fillStyle=g;c.fillRect(0,top,w,h-top);
  c.strokeStyle="rgba(10,6,24,.5)";c.lineWidth=1;for(let i=1;i<9;i++){const y=top+Math.pow(i/9,1.7)*(h-top);c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(X(180+i*14),top);c.lineTo(X(180+i*90),h);c.stroke()}
  const m=c.createLinearGradient(0,Y(560),0,Y(630));m.addColorStop(0,"rgba(200,170,210,0)");m.addColorStop(.5,"rgba(200,170,210,.16)");m.addColorStop(1,"rgba(200,170,210,0)");c.fillStyle=m;c.fillRect(0,Y(560),w,Y(630)-Y(560));
  if(kind){const mg=c.createRadialGradient(X(285),Y(616),2,X(285),Y(616),X(380)-X(285));mg.addColorStop(0,"rgba(140,170,130,.35)");mg.addColorStop(1,"rgba(140,170,130,0)");c.fillStyle=mg;c.fillRect(0,Y(560),w,Y(680)-Y(560))}
  const rg=c.createLinearGradient(0,top-2,0,top+6);rg.addColorStop(0,"rgba(245,198,106,0)");rg.addColorStop(.4,"rgba(245,198,106,.4)");rg.addColorStop(1,"rgba(245,198,106,0)");c.fillStyle=rg;c.fillRect(0,top-2,w,8)}
function paintNear(c,w,h){const X=x=>(x+54)/468*w,Y=y=>(y+26)/832*h;for(const [x0,x1] of [[-54,61],[295,414]]){const g=c.createLinearGradient(X(x0),0,X(x1),0);const L=x0<0;g.addColorStop(0,L?"rgba(14,10,24,.97)":"rgba(14,10,24,.55)");g.addColorStop(1,L?"rgba(14,10,24,.55)":"rgba(14,10,24,.97)");
  c.fillStyle=g;c.fillRect(X(x0),Y(200),X(x1)-X(x0),h);c.fillRect(X(x0)-2,Y(200),X(x1)-X(x0)+4,3);c.fillRect(X(x0)+(L?0:-3),Y(190),X(x1)-X(x0)+3,6)}
  const b=c.createLinearGradient(0,Y(690),0,h);b.addColorStop(0,"rgba(14,10,24,0)");b.addColorStop(1,"rgba(14,10,24,.9)");c.fillStyle=b;c.fillRect(0,Y(690),w,h)}
function matGrad(c,x0,y0,y1,gold){const g=c.createLinearGradient(0,y0,0,y1);if(gold){g.addColorStop(0,"#F4D98A");g.addColorStop(.5,"#C28B2C");g.addColorStop(1,"#6A4A18")}else{g.addColorStop(0,"#D2C6B4");g.addColorStop(.5,"#9A8E9E");g.addColorStop(1,"#4A4058")}return g}
function shade(c,w,h){c.save();c.globalCompositeOperation="source-atop";const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,"rgba(30,20,70,.38)");g.addColorStop(.5,"rgba(30,20,70,0)");g.addColorStop(1,"rgba(255,230,160,.34)");c.fillStyle=g;c.fillRect(0,0,w,h);c.restore()}
function fbIdol(c,w,h,k,gild){const base=gild?["#F4D98A","#C28B2C","#6A4A18"]:k==="clay"?["#C89870","#8A5A3C","#4A2E22"]:["#BDB3C6","#7C7090","#3E3550"];
  const g=c.createLinearGradient(0,20,0,h);g.addColorStop(0,base[0]);g.addColorStop(.5,base[1]);g.addColorStop(1,base[2]);
  c.fillStyle="rgba(10,6,24,.3)";c.beginPath();c.ellipse(60,162,42,6,0,0,7);c.fill();
  c.fillStyle=g;rr(c,16,142,88,22,6);c.fill();c.beginPath();c.moveTo(28,144);c.lineTo(36,80);c.quadraticCurveTo(60,66,84,80);c.lineTo(92,144);c.closePath();c.fill();
  const dk=gild?"#8A5A18":"#3E3550",lt=gild?"#FFF0B8":"#E6DEEE";
  if(k==="crowd"){for(const [x,y,r] of [[36,56,15],[60,44,17],[84,56,15]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}}else{c.beginPath();c.arc(60,52,24,0,7);c.fill()}
  c.fillStyle=dk;c.strokeStyle=dk;c.lineWidth=5;
  if(k==="wealth"){for(let i=0;i<3;i++){c.fillStyle=i%2?lt:dk;c.beginPath();c.ellipse(60,126-i*10,22,7,0,0,7);c.fill()}c.fillStyle=lt;c.beginPath();c.arc(60,92,10,0,7);c.fill()}
  else if(k==="fame"){c.strokeStyle=lt;c.lineWidth=5;c.beginPath();c.arc(60,56,32,Math.PI*.15,Math.PI*.85);c.stroke();c.beginPath();c.arc(60,56,32,Math.PI*1.15,Math.PI*1.85);c.stroke();c.fillStyle=lt;c.beginPath();for(let i=0;i<10;i++){const r=i%2?5:11,a=i*Math.PI/5-Math.PI/2;c.lineTo(60+Math.cos(a)*r,16+Math.sin(a)*r)}c.fill()}
  else if(k==="comfort"){c.fillStyle=lt;rr(c,32,100,56,28,12);c.fill();c.strokeStyle=dk;c.lineWidth=3;rr(c,32,100,56,28,12);c.stroke();c.beginPath();c.moveTo(60,100);c.lineTo(60,128);c.stroke()}
  else if(k==="duty"){c.fillStyle=lt;rr(c,32,98,56,28,4);c.fill();c.strokeStyle=dk;c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(40,106+i*8);c.lineTo(80,106+i*8);c.stroke()}c.beginPath();c.arc(32,112,7,0,7);c.stroke();c.beginPath();c.arc(88,112,7,0,7);c.stroke()}
  else if(k==="crowd"){c.fillStyle=lt;for(const x of [40,60,80]){c.beginPath();c.arc(x,112,7,0,7);c.fill()}}
  else if(k==="clay"){c.strokeStyle=dk;c.lineWidth=3;c.beginPath();c.moveTo(44,100);c.quadraticCurveTo(60,112,76,100);c.stroke()}
  shade(c,w,h);if(gild){c.fillStyle="rgba(255,250,220,.8)";for(const [x,y] of [[40,100],[78,90],[64,44],[48,130],[84,124]]){c.beginPath();c.arc(x,y,2,0,7);c.fill()}}}
function fbPiece(c,w,h,n){const g=matGrad(c,0,0,h,true);c.fillStyle=g;
  if(n==="head"){c.beginPath();c.ellipse(64,66,52,60,0,0,7);c.fill();c.fillStyle="#6A4A18";c.beginPath();c.ellipse(64,76,26,34,0,0,7);c.fill()}
  else if(n==="shoulders"){c.beginPath();c.moveTo(4,88);c.quadraticCurveTo(20,20,100,8);c.lineTo(180,8);c.quadraticCurveTo(262,20,276,88);c.closePath();c.fill()}
  else if(n==="chest"){c.beginPath();c.moveTo(24,0);c.lineTo(176,0);c.lineTo(196,300);c.lineTo(4,300);c.closePath();c.fill();c.strokeStyle="rgba(60,36,10,.5)";c.lineWidth=4;for(const x of [60,100,140]){c.beginPath();c.moveTo(x,10);c.lineTo(x+(x-100)*.3,290);c.stroke()}c.fillStyle="#FFF0B8";c.beginPath();c.arc(100,40,12,0,7);c.fill()}
  else if(n==="lhand"){rr(c,14,6,52,48,18);c.fill();c.fillStyle="#6A4A18";rr(c,24,60,32,34,6);c.fill();c.fillStyle="#FFE9A0";rr(c,30,66,20,22,3);c.fill()}
  else if(n==="rhand"){rr(c,14,30,52,46,18);c.fill();c.fillStyle="#6A4A18";rr(c,34,0,12,100,4);c.fill()}
  else{rr(c,8,100,264,130,14);c.fill();c.fillStyle="#8A5A18";c.beginPath();c.ellipse(90,76,50,26,0,0,7);c.fill();c.beginPath();c.ellipse(190,76,50,26,0,0,7);c.fill();c.fillStyle=g;rr(c,40,40,200,70,10);c.fill()}
  shade(c,w,h)}
const PSZ={head:[128,132],shoulders:[280,100],chest:[200,300],lhand:[80,100],rhand:[80,100],base:[280,230]};
function sc1(c,w,h,w0,h0,f){c.save();c.scale(w/w0,h/h0);f();c.restore()}
function fbTex(n){const r=R[n]||[0,0,80,80],w=r[2],h=r[3];return P.make("id6-fb-"+n,w,h,(c)=>{
  const grd=(a,b)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  if(KINDS.includes(n))sc1(c,w,h,120,170,()=>fbIdol(c,120,170,n,false));else if(n.endsWith("-g")&&KINDS.includes(n.slice(0,-2)))sc1(c,w,h,120,170,()=>fbIdol(c,120,170,n.slice(0,-2),true));
  else if(PN.includes(n)){const q=PSZ[n];sc1(c,w,h,q[0],q[1],()=>fbPiece(c,q[0],q[1],n))}
  else if(n==="plinth"){c.fillStyle=grd("#8E8296","#3A3046");rr(c,6,10,w-12,h-10,6);c.fill();c.fillStyle="rgba(255,230,170,.3)";c.fillRect(8,10,w-16,4);shade(c,w,h)}
  else if(n==="litter"){c.fillStyle="#4A3020";c.fillRect(4,h*.3,w-8,8);c.fillStyle=grd("#B8862E","#5A3A18");rr(c,34,h*.2,w-68,h*.7,6);c.fill();c.fillStyle="rgba(255,232,170,.5)";c.fillRect(38,h*.22,w-76,4)}
  else if(n==="hammer"){c.fillStyle="#5A3A1E";c.fillRect(w*.46,h*.3,w*.1,h*.66);c.fillStyle=grd("#B8AEC0","#5A5068");rr(c,w*.18,h*.08,w*.64,h*.28,6);c.fill();shade(c,w,h)}
  else if(n==="page"){c.fillStyle="#EBDDB8";c.beginPath();c.moveTo(6,4);c.lineTo(w-10,8);c.lineTo(w-4,h*.5);c.lineTo(w-14,h-6);c.lineTo(10,h-12);c.lineTo(4,h*.4);c.closePath();c.fill();c.strokeStyle="#8A7650";c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(14,18+i*14);c.lineTo(w-20,18+i*14);c.stroke()}}
  else if(n==="feather"){c.fillStyle="#6A4A2C";c.beginPath();c.moveTo(w/2,2);c.quadraticCurveTo(w+4,h*.4,w/2,h-2);c.quadraticCurveTo(-4,h*.4,w/2,2);c.fill();c.strokeStyle="#E8D6B0";c.lineWidth=2;c.beginPath();c.moveTo(w/2,2);c.lineTo(w/2,h);c.stroke()}
  else if(n==="tablet"){c.fillStyle=grd("#9C92A6","#4A4058");c.beginPath();c.moveTo(10,h);c.lineTo(10,70);c.quadraticCurveTo(10,6,w/2,6);c.quadraticCurveTo(w-10,6,w-10,70);c.lineTo(w-10,h);c.closePath();c.fill();c.strokeStyle="rgba(255,226,150,.5)";c.lineWidth=4;c.stroke();shade(c,w,h)}
  else if(n==="socket"){c.fillStyle="rgba(14,8,26,.8)";rr(c,6,6,w-12,h-12,12);c.fill();c.strokeStyle="rgba(245,198,106,.85)";c.lineWidth=5;rr(c,6,6,w-12,h-12,12);c.stroke()}
  else if(n.indexOf("rubble")===0||n.indexOf("shard")===0){c.fillStyle=grd("#A89CB0","#5A5068");c.beginPath();c.moveTo(4,h*.8);c.lineTo(w*.3,4);c.lineTo(w*.7,h*.3);c.lineTo(w-4,h*.9);c.closePath();c.fill()}
  else{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,Math.max(w,h)/2);g.addColorStop(0,"rgba(220,216,232,.9)");g.addColorStop(1,"rgba(220,216,232,0)");c.fillStyle=g;c.fillRect(0,0,w,h)}})}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#5A3A5A");g.addColorStop(.4,"#F0B070");g.addColorStop(.55,"#6A5A7A");g.addColorStop(1,"#1A1626");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#2A2236";c.beginPath();c.moveTo(0,h*.78);c.quadraticCurveTo(w*.6,h*.6,w,h*.74);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();
  c.fillStyle="#E8D8B8";c.fillRect(w*.58,h*.58,w*.16,h*.16);c.fillStyle="rgba(255,226,150,.8)";c.beginPath();c.arc(w*.66,h*.6,w*.14,0,7);c.fill();c.fillStyle="#1A1020";c.fillRect(w*.6,h*.6,w*.12,h*.14);
  c.beginPath();c.moveTo(w*.5,h*.34);c.lineTo(w*.7,h*.3);c.lineTo(w*.6,h*.36);c.closePath();c.fill();c.fillStyle="#D9A93A";for(const x of [.12,.25,.38])c.fillRect(w*x,h*.84,5,3)}
})();
