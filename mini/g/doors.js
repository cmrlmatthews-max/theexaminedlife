/* The Round Room (doors): Sartre, Level I. Brief C.4 of examined-life-build-plan-6.md (Plan 6, painted).
   Top-down round room, fixed camera. Eight doors on the wall ring, a floor window of 8 panes, a mirror in the wall.
   Each choice opens 2-3 doors with a shrinking ring of light. Walk into an open door (after its 0.35 s swing) to choose it.
   Item doors fill the next pane with their item. Role doors (waiter's apron, sash, medal) fill it with the stock pattern (roles++).
   If every ring runs out the last door to shut turns grey, the pane goes grey (greys++, miniTry) and the game moves on.
   Stage I: 2 choices, 10 s, waiter door nearest. II: 3 choices, 7 s, town copies, sash door once. III: 3 choices, 5 s, far door, medal door, used doors barred.
   Lanterns: 2 = greys+roles <= 2; 3 = none. Art handoff: tools/kits/p50/doors.art.md. Frame: /home/claude/art/FRAMES-l1.md (tight cover 468x832, camera fixed at 180,390). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={far:"9fac1c41d4a8c7bf92625aa8e63d9912.webp",play:"baae4f646ee2c103516041c86abe1146.webp",near:"6fe1d87945ccbe612c987efd37bcbc15.webp",plate:"9f75465fa11052c4dc3946a3d5ed1571.webp",atl:"c1c1050a3faf5048968ac7046fd9642a.webp",wanderer:"1788b931deb9bf2890a82d78b6a33eec.webp",townsfolk:"be482ca232416b460ba27f85b51b5be5.webp",sartre:"a64ca1c182e3b5a286a73c7a65774a44.webp"}; /* plate: add key plate:"<md5>.webp" when it is painted (1080 x 2340); the stand-in plate is used until then */
/* painted atlas rects [x,y,w,h] px (page "atl"; game size = rect / 2); a name missing here falls back to the code stand-in */
const RA={"lantern":[1762,2,31,60],"book":[1933,2,52,41],"spade":[184,324,32,27],"flute":[244,324,23,20],"bread":[2,324,52,40],"compass":[1894,2,37,44],"paintbrush":[218,324,24,20],"rope":[1987,2,52,41],"sash":[1833,2,59,52],"medal":[1795,2,36,59],"door-shut":[1558,2,120,107],"door-open":[1436,2,120,107],"door-grey":[1070,2,120,112],"door-waiter":[1314,2,120,109],"door-medal":[1192,2,120,109],"door-barred":[948,2,120,115],"tray":[56,324,68,38],"specs":[126,324,56,27],"mirror-off":[798,2,73,136],"mirror-on":[873,2,73,136],"herald":[1680,2,80,99],"window":[2,2,320,320],"pane-clear":[324,2,117,144],"pane-grey":[680,2,116,144],"pane-apron":[562,2,116,144],"pane-medal":[443,2,117,144]};
/* character sheets: one row of equal cells, feet at the bottom centre (anchor CAN), drawn at CSC (2.4 px per unit); idle = the cell used standing still. CHAR_W: the Wanderer's sheet (swap the steeper top-down sheet by changing ART.wanderer and this entry) */
const CHS={wanderer:{cw:170,ch:160,n:4,idle:2},townsfolk:{cw:110,ch:150,n:4,idle:0},sartre:{cw:190,ch:170,n:3,idle:0}},CSC=1/2.4,CAN=[.5,.975],ITEMK=1.35;

/* ---- constants (design units 360 x 780) ---- */
const C={x:180,y:410}; /* room centre (the floor window's centre) */
const RF=145,RW=166; /* floor radius; wall ring outer radius (painted wall ring 145..166) */
const WINR=80,WINI=10,PANER=46; /* window disc radius, hub radius, radius where a pane's item sits */
const TRP=130,RT=30,RWK=132,SPD=80,SW=.35; /* door trigger radius from centre; trigger size; walk limit; walk speed; door swing seconds */
const DOORR=150,ITR=118; /* door sprite centre radius (painted piece sits on the wall ring); item sprite radius (in front of the doorway) */
const MIR={x:26,y:470,w:42,h:68},LEDGE={x:60,y:452},TRAYP={x:120,y:478},HERO_MIR={x:228,y:312},SART={x:100,y:446}; /* mirror in the wall at the lower left (clear of the stage banner), in the gap between doors 5 and 6; Sartre inside the ring beside it */ /* Sartre stands by the mirror; the herald ends at HERO_MIR */ /* mirror in the wall (upper left); spectacles ledge; where the tray lands; herald's spot by the mirror */
const TOWN_A=1.1781,N_TOWN=6,THUMB=660; /* the town enters at 67.5 degrees (between doors 3 and 4); taps below y 660 are ignored */
const NCH=[2,3,3],CT=[10,7,5],BASE=[0,2,5]; /* choices per stage; ring seconds; first pane of each stage */
const CAMP={x:180,y:390}; /* fixed camera */
const COV={w:468,h:832,x:-54,y:-26}; /* tight cover: layer node size and position */
const ITEMS=["lantern","book","spade","flute","bread","compass","paintbrush","rope"],KINDS=["sash","apron","medal"];
const ITC=[0xF5C66A,0xB23A48,0x8D96A8,0xE8DCC0,0xC98A4A,0xA8743A,0x8E3B5A,0xC9A66B];
const SL=[[34,-40],[-34,-40],[0,-116],[26,-86],[-26,-86],[24,-26],[-24,-26],[0,-4]]; /* held-item slots of the window figure (feet origin, height 100) */
/* atlas rects [x,y,w,h] px; drawn at scale .5 (game size = rect / 2) */
const R={lantern:[0,0,64,64],book:[64,0,64,64],spade:[128,0,64,64],flute:[192,0,64,64],bread:[256,0,64,64],compass:[320,0,64,64],paintbrush:[384,0,64,64],rope:[448,0,64,64],
 sash:[512,0,64,64],apron:[576,0,64,64],medal:[640,0,64,64],
 "door-shut":[0,64,112,64],"door-open":[112,64,112,64],"door-grey":[224,64,112,64],"door-waiter":[336,64,112,64],"door-medal":[448,64,112,64],"door-sash":[560,64,112,64],"door-barred":[672,64,112,64],
 "fig-wanderer":[0,128,96,96],"fig-town":[96,128,96,96],"fig-herald":[192,128,96,96],tray:[288,128,96,96],specs:[384,128,96,48],"mirror-off":[0,224,84,136],"mirror-on":[192,224,84,136],"fig-sartre":[480,128,96,96]};
const GOLD=0xF5C66A,LEAD=0x100B15,GREY=0xA9A8B6;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const DA=k=>-Math.PI/2+k*Math.PI/4;
const dpx=k=>C.x+TRP*Math.cos(DA(k)),dpy=k=>C.y+TRP*Math.sin(DA(k));
const snd=n=>{if(typeof sfx==="function")try{sfx("dr6_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.dr6_open){Object.assign(SFX,{
  dr6_open:()=>{aTone(AN(-14),.35,{to:AN(-9),v:.045,type:"triangle",lp:700});aNoise(.3,{f:500,to:1500,q:.5,a:.1,v:.03});aArp([12,19],.1,{d:.4,v:.03,lp:3000,at:.12})},
  dr6_tick:()=>aTone(AN(-5),.07,{v:.03,type:"triangle",lp:900}),
  dr6_choose:()=>{aArp([0,4,7,12],.06,{d:.6,v:.055,lp:3000});aNoise(.3,{f:900,to:3000,q:.5,a:.06,v:.03})},
  dr6_role:()=>{aTone(AN(-5),.4,{v:.05,type:"square",lp:600});aTone(AN(-8),.4,{v:.04,type:"square",lp:500});aNoise(.1,{f:700,q:.8,v:.04})},
  dr6_grey:()=>{aNoise(.8,{type:"lowpass",f:500,to:200,q:.4,a:.2,v:.05});aTone(AN(-19),.7,{v:.04,type:"triangle",lp:300})},
  dr6_copy:()=>aArp([19,24,28,31],.07,{d:.35,v:.03,lp:3600}),
  dr6_medal:()=>{aArp([0,4,7],.07,{d:.2,v:.05,type:"sawtooth",lp:1800});aNoise(.08,{f:1200,q:.9,v:.05,at:.3})},
  dr6_clatter:()=>{aNoise(.12,{f:2200,q:.8,v:.06});aNoise(.1,{f:3000,q:.9,v:.04,at:.14});aTone(AN(10),.25,{v:.03,type:"triangle",lp:2800,at:.05})},
  dr6_chime:()=>aArp([12,16,19],.09,{d:.6,v:.04,lp:3200}),
  dr6_pane:()=>aTone(AN(7),.5,{v:.035,type:"triangle",lp:2600}),
  dr6_shut:()=>aTone(AN(-17),.1,{v:.03,type:"triangle",lp:500}),
  dr6_step:()=>aNoise(.05,{type:"lowpass",f:500,q:.4,v:.02}),
  dr6_tap:()=>aTone(AN(2),.06,{v:.025,type:"triangle",lp:1800})});
  if(typeof GAP!=="undefined"){GAP.dr6_tick=.3;GAP.dr6_step=.3;GAP.dr6_tap=.06;GAP.dr6_pane=.25;GAP.dr6_shut=.1}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
function mkDoors(){const a=[];for(let k=0;k<8;k++)a.push({of:false,st:"off",kd:"",it:-1,T:0,tl:0,op:0,cl:1,at:-1,dl:0});return a}
function init(s){Object.assign(s,{greys:0,roles:0,seed:4217,fx:[],n:0,pv:0,lit:0,mir:0,autoN:-1,autoMode:"item",picks:[],bag:[],tickT:0,
  pr:{tray:0,specs:0,medal:0},pane:[],town:[],doors:mkDoors(),bar:[0,0,0,0,0,0,0,0],tg:{x:0,y:0},hasTg:false,drg:false,mv:0,S:{x:C.x,y:C.y+40},
  hd:{x:0,y:0,vis:0,tx:0,ty:0,a:0,f:1},w:{x:C.x,y:C.y+44,a:-Math.PI/2,mv:false,ph:0,sq:0,f:1},anc:{x:180,y:600},jx:0,jy:0,jm:0,sart:{pose:"idle",t:0},fly:null,res:null,copyT:0,out:null});
  for(let i=0;i<8;i++)s.pane.push({k:"none",it:-1,pat:""});
  for(let i=0;i<N_TOWN;i++)s.town.push({x:0,y:0,a:0,it:-1,vis:0,pop:0});
  setStage(s,0)}
function setStage(s,n){s.st=n;s.stT=0;s.ch=0;s.out=null;s.fly=null;s.res=null;s.n=BASE[n];s.bar=[0,0,0,0,0,0,0,0];s.doors=mkDoors();s.autoN=-1;s.hasTg=false;s.drg=false;s.lit=n>=2?0:s.lit;
  s.pr.tray=n>=1?1:0;s.pr.specs=n>=2?1:0;if(n===0)s.pr.medal=0;s.mir=Math.max(s.mir,n>=1?.5:0);
  for(let i=0;i<BASE[n];i++)if(s.pane[i].k==="none"){s.pane[i].k="item";s.pane[i].it=i%8}s.pv++;
  if(n>=1&&!s.town[0].vis)for(let i=0;i<N_TOWN;i++){const t=s.town[i];t.vis=0;t.x=C.x+(RW-4)*Math.cos(TOWN_A);t.y=C.y+(RW-4)*Math.sin(TOWN_A)}
  if(n===2){s.hd.vis=1;s.hd.x=C.x+(RW-4)*Math.cos(DA(0));s.hd.y=C.y+(RW-4)*Math.sin(DA(0))}
  plan(s,true)}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)}
function bagItem(s,ex){if(s.bag.length<3){const a=[0,1,2,3,4,5,6,7];for(let i=7;i>0;i--){const j=(rnd(s)*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}s.bag=a}
  for(let i=0;i<s.bag.length;i++)if(ex.indexOf(s.bag[i])<0)return s.bag.splice(i,1)[0];return s.bag.pop()}
/* plan a choice: which doors are offered, their kinds, items, ring lengths; the standing spot S */
function plan(s){const st=s.st,T=CT[st],D=s.doors;let off,h;s.ph="intro";s.pt=0;s.tickT=0;
  for(const d of D){d.of=false;d.st=d.st==="grey"?"grey":"off";d.kd="";d.it=-1;d.cl=1}
  const mod=k=>((k%8)+8)%8,r=()=>rnd(s),ringF=[1,.85,.7];
  if(st===0){h=(r()*8)|0;off=[h,mod(h+(r()<.5?2:3)),mod(h-(r()<.5?2:3))];D[h].kd="waiter";D[off[1]].kd=D[off[2]].kd="item";
    s.S.x=C.x+58*Math.cos(DA(h));s.S.y=C.y+58*Math.sin(DA(h));}
  else if(st===1){const a=[0,1,2,3,4,5,6,7];for(let i=7;i>0;i--){const j=(r()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}
    off=[a[0],a[1],a[2]];for(const k of off)D[k].kd="item";if(s.ch===1)D[off[1]].kd="sash";h=off[0];s.S.x=C.x+40*Math.cos(DA(h));s.S.y=C.y+40*Math.sin(DA(h));
    }
  else{const free=[];for(let k=0;k<8;k++)if(!s.bar[k])free.push(k);const g=free[(r()*free.length)|0];let far=-1,bd=9;
    for(const k of free)if(k!==g){const dd=Math.min(mod(k-g-4),mod(g+4-k));if(dd<bd){bd=dd;far=k}}
    let th=-1;const rest=free.filter(k=>k!==g&&k!==far);th=rest[(r()*rest.length)|0];h=g;off=[g,far,th];D[g].kd="medal";D[far].kd=D[th].kd="item";
    s.S.x=C.x+58*Math.cos(DA(g));s.S.y=C.y+58*Math.sin(DA(g));s.hTg=g}
  for(let i=off.length-1;i>0;i--){const j=(r()*(i+1))|0,q=off[i];off[i]=off[j];off[j]=q}s.off=off;const ex=[]; /* the order the doors open in (0.15 s apart) */
  for(const k of off){const d=D[k];d.of=true;d.st="pre";d.T=T;d.at=-1;d.dl=0;d.tl=d.T;d.op=0;if(d.kd==="item"){d.it=bagItem(s,ex);ex.push(d.it)}}}
function openDoors(s){s.off.forEach((k,i)=>{const d=s.doors[k];d.dl=i*.15;d.op=0;d.tl=d.T;if(!i){d.st="open";d.at=s.t}});s.sart.pose="gesture";s.sart.t=0;snd("open");s.fx.push(["open",C.x,C.y]);s.ph="open";s.pt=0}
function choose(s,k){const d=s.doors[k],n=s.n,p=s.pane[n];s.hasTg=false;s.drg=false;
  for(const j of s.off)if(j!==k&&s.doors[j].st==="open"){s.doors[j].st="shut";s.doors[j].cl=0}
  d.st="taken";d.cl=0;if(s.st===2)s.bar[k]=1;
  if(d.kd==="item"){p.k="item";p.it=d.it;p.pat="";s.picks.push(d.it);s.fly={it:d.it,x0:C.x+ITR*Math.cos(DA(k)),y0:C.y+ITR*Math.sin(DA(k)),x1:C.x+PANER*Math.cos(DA(n)),y1:C.y+PANER*Math.sin(DA(n)),t:0,pane:n};snd("choose");s.fx.push(["choose",dpx(k),dpy(k),ITC[d.it]])}
  else{s.roles++;p.k="role";p.it=-1;p.pat=d.kd==="waiter"?"apron":d.kd;s.fly=null;snd(d.kd==="medal"?"medal":"role");s.fx.push(["role",dpx(k),dpy(k),0xB8A46A]);s.stampT=0}
  if(s.st===1){s.copyT=.55;s.copyIt=d.kd==="item"?d.it:8}
  s.mir=Math.max(s.mir,s.st>=1?1:.5);s.pv++;s.w.sq=.3;s.ph="res";s.pt=0;s.res={k:"pick",d:k}}
function greyOut(s){let b=-1;for(const k of s.off)if(b<0||s.doors[k].at>=s.doors[b].at)b=k; /* the door that opened last */const d=s.doors[b],p=s.pane[s.n];
  d.st="grey";d.cl=0;p.k="grey";p.it=-1;p.pat="";s.greys++;if(s.st===2)s.bar[b]=1;s.pv++;if(typeof miniTry==="function")miniTry();snd("grey");s.fx.push(["grey",dpx(b),dpy(b)]);s.ph="res";s.pt=0;s.res={k:"grey",d:b}}
const rad=(x,y)=>Math.hypot(x-C.x,y-C.y);
function clampR(o,R){const d=rad(o.x,o.y);if(d>R){o.x=C.x+(o.x-C.x)*R/d;o.y=C.y+(o.y-C.y)*R/d}}
function snapDoor(s,x,y){for(const k of s.off){const d=s.doors[k];if(d.st==="open"&&Math.hypot(x-dpx(k),y-dpy(k))<38)return k}return -1}
function setTg(s,x,y){const k=snapDoor(s,x,y);s.tg.x=k>=0?dpx(k):x;s.tg.y=k>=0?dpy(k):y;s.hasTg=true}
/* walking: taps, drags, arrows; speed 80 units/s; stays inside the circle */
function walk(s,dt,inp){const w=s.w;
  for(const tp of inp.taps||[]){s.anc.x=tp.x;s.anc.y=tp.y;s.drg=false;s.mv=0;if(tp.y>THUMB)continue;setTg(s,tp.x,tp.y);s.fx.push(["tap",s.tg.x,s.tg.y]);snd("tap")}
  if(inp.down&&inp.drag){s.mv+=Math.abs(inp.drag.dx)+Math.abs(inp.drag.dy);if(s.mv>10)s.drg=true}
  /* a drag is a relative joystick: walk the way the finger has moved from where it pressed (so the thumb can stay in the lower third) */
  if(inp.down&&s.drg){s.jx=inp.down.x-s.anc.x;s.jy=inp.down.y-s.anc.y;s.jm=Math.hypot(s.jx,s.jy);s.hasTg=false}
  if(inp.ups&&inp.ups.length&&s.drg){s.hasTg=false;s.drg=false;s.jm=0}
  let vx=0,vy=0;const dx=inp.dx||0,dy=inp.dy||0,m=Math.hypot(dx,dy);
  if(m>.2){vx=dx/Math.max(1,m);vy=dy/Math.max(1,m);s.hasTg=false;s.drg=false}
  else if(s.drg&&s.jm>8){vx=s.jx/s.jm;vy=s.jy/s.jm}
  else if(s.hasTg){const ex=s.tg.x-w.x,ey=s.tg.y-w.y,d=Math.hypot(ex,ey);if(d<1.5)s.hasTg=false;else{const f=Math.min(1,d/(SPD*dt));vx=ex/d*f;vy=ey/d*f}}
  const x0=w.x,y0=w.y;w.x+=vx*SPD*dt;w.y+=vy*SPD*dt;clampR(w,RWK);const mv=Math.hypot(w.x-x0,w.y-y0);
  if(mv>.01){w.a=Math.atan2(w.y-y0,w.x-x0);if(Math.abs(w.x-x0)>.02)w.f=w.x>x0?1:-1;w.ph+=mv;if(!w.mv){w.mv=true;w.sq=.1}if(((w.ph/26)|0)!==(((w.ph-mv)/26)|0)){snd("step");s.fx.push(["step",w.x,w.y])}}else w.mv=false}
function followers(s,dt){const w=s.w,fin=s.out&&s.out.k==="fin"&&s.out.t>.8;
  for(let i=0;i<N_TOWN;i++){const t=s.town[i];if(s.st<1)continue;if(!t.vis){if(s.stT>=.3+i*.4)t.vis=1;else continue}
    let tx,ty;if(fin){const a=-Math.PI/2+Math.PI/6+i*Math.PI/3;tx=C.x+100*Math.cos(a);ty=C.y+100*Math.sin(a)}
    else{const a=w.a+Math.PI+(i-2.5)*.55,d=30+(i%2)*13;tx=w.x+d*Math.cos(a);ty=w.y+d*Math.sin(a)}
    const ex=tx-t.x,ey=ty-t.y,dd=Math.hypot(ex,ey);t.mv=dd>3;if(dd>3){const f=Math.min(dd*3,95)*dt/dd;t.x+=ex*f;t.y+=ey*f;clampR(t,RWK+2);t.a=Math.atan2(ey,ex)}else t.a=Math.atan2(C.y-t.y,C.x-t.x)*(fin?1:0)+Math.atan2(w.y-t.y,w.x-t.x)*(fin?0:1);
    if(t.pop>0)t.pop-=dt}
  const h=s.hd;if(h.vis){const ex=h.tx-h.x,ey=h.ty-h.y,dd=Math.hypot(ex,ey);if(dd>2){const f=Math.min(dd*2.5,100)*dt/dd;h.x+=ex*f;h.y+=ey*f;h.a=Math.atan2(ey,ex)}else h.a=Math.atan2(C.y-h.y,C.x-h.x)}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="tray"){if(o.t>=.45&&!o.sn){o.sn=1;snd("clatter");s.fx.push(["clatter",TRAYP.x,TRAYP.y])}s.mir=Math.max(s.mir,Math.min(.5,o.t));if(o.t>=2.2){goStage(s,1);return}}
  else if(o.k==="specs"){if(o.t>=.4&&!o.sn){o.sn=1;snd("chime");s.fx.push(["glint",LEDGE.x,LEDGE.y])}if(o.t>=2){goStage(s,2);return}}
  else{const nl=cl(Math.floor((o.t-.5)/.34)+1,0,8);while(s.lit<nl){s.lit++;snd("pane");s.fx.push(["pane",C.x+PANER*Math.cos(DA(s.lit-1)),C.y+PANER*Math.sin(DA(s.lit-1))])}
    s.mir=1;if(o.t>2.6){s.hd.tx=HERO_MIR.x;s.hd.ty=HERO_MIR.y}
    if(o.t>=4.1&&!o.sn){o.sn=1;s.pr.medal=1;snd("clatter");s.fx.push(["clatter",HERO_MIR.x,HERO_MIR.y+14])}
    if(o.t>=5.4)return"win"}}
function stepRules(s,dt,inp){const D=s.doors;
  if(s.ph==="open")walk(s,dt,inp);
  for(const d of D)if(d.cl<1)d.cl=Math.min(1,d.cl+dt/.3);
  {const sa=s.sart;sa.t+=dt;if(sa.pose!=="idle"&&sa.t>(sa.pose==="nod"?1.2:.9))sa.pose="idle"}
  if(s.out){const r=stepOut(s,dt);if(r==="win")return"win"}
  else if(s.ph==="intro"){s.pt+=dt;const S=s.S,w=s.w,ex=S.x-w.x,ey=S.y-w.y,d=Math.hypot(ex,ey);if(d>1){const f=Math.min(d,SPD*dt)/d;w.x+=ex*f;w.y+=ey*f;w.a=Math.atan2(ey,ex);if(Math.abs(ex)>.02)w.f=ex>0?1:-1;w.mv=true}else w.mv=false; /* back to the standing spot at walking speed */
    if(s.st===2){s.hd.vis=1;s.hd.tx=C.x+112*Math.cos(DA(s.hTg));s.hd.ty=C.y+112*Math.sin(DA(s.hTg))}
    if(s.pt>=1.1&&d<=1)openDoors(s)}
  else if(s.ph==="open"){s.pt+=dt;let alive=0,mf=9;
    for(const k of s.off){const d=D[k];if(d.st==="pre"){d.dl-=dt;if(d.dl<=0){d.st="open";d.op=0;d.tl=d.T;d.at=s.t}}}
    for(const k of s.off){const d=D[k];if(d.st!=="open")continue;if(d.op>=SW&&d.tl>0&&Math.hypot(s.w.x-dpx(k),s.w.y-dpy(k))<=RT){choose(s,k);return}}
    for(const k of s.off){const d=D[k];if(d.st==="pre"){alive++;continue}if(d.st!=="open")continue;d.op+=dt;d.tl-=dt;if(d.tl<=0){d.tl=0;d.st="shut";d.cl=0;snd("shut")}else{alive++;mf=Math.min(mf,d.tl/d.T)}}
    s.tickT-=dt;if(alive&&mf<.3&&s.tickT<=0){s.tickT=.5;snd("tick");s.fx.push(["tick"])}
    if(!alive)greyOut(s)}
  else if(s.ph==="res"){s.pt+=dt;s.w.mv=false;if(s.fly)s.fly.t+=dt;s.stampT=(s.stampT||0)+dt;
    if(s.copyT>0){s.copyT-=dt;if(s.copyT<=0){for(const t of s.town){t.it=s.copyIt;t.pop=.35}snd("copy");s.fx.push(["copy"])}}
    if(s.pt>=(s.res.k==="grey"?1.3:1.5)){s.n++;s.ch++;if(s.ch>=NCH[s.st]){s.ph="out";s.out={k:["tray","specs","fin"][s.st],t:0};s.sart.pose="nod";s.sart.t=0}else plan(s)}}}

PAINT.game({id:"doors",who:"sartre",land:"l1",title:"The Round Room",
  setup:["A paper knife is made to a plan. You weren’t. You show up first, then you make yourself.","Every door is open. They won’t stay that way."],
  how:"Walk through an open door before its light runs out. The easy doors are someone else’s choice.",
  goal:"Walk through an open door before its ring of light runs out.",
  ctl:"Drag or tap to walk; walk into an open door to choose it (arrow keys to walk).",
  stages:["Bad Faith","Choosing for All","No Way Back"],
  lines:[null,"Look behind you. When you choose, you show them what a person can be.","The hall moves on, and no door opens twice. What you’ve done is who you are."],
  win:"There. Nobody designed that figure. You did, one door at a time.",
  walk:["Take the tray. The waiter plays a waiter so he can pretend he had no choice.","Take the spectacles. I don’t believe anyone drew up a plan for you in advance. So the plan is yours.","Take the medal. I turned mine down. I didn’t want a title to choose for me."],
  fl:["You walked through, one door at a time.","Nearly every door was your own.","Every door your own, with no role and no medal handed to you."],
  flNext:["Walk through before the light runs out.","Pass the easy doors by."],
  pad:true,ab:false,bloomT:3.2,art:ART,
  init,toStage(s,n){goStage(s,n)},dp(k){return{x:dpx(k),y:dpy(k)}},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;const r=stepRules(s,dt,inp);followers(s,dt);if(s.w.sq>0)s.w.sq=Math.max(0,s.w.sq-dt*1.5);if(r==="win"){s.won=true;return"win"}},
  rate(s){return s.greys+s.roles===0?3:s.greys+s.roles<=2?2:1},
  /* auto: after a door opens, one tap on a chosen door (autoMode "item" avoids role doors, "role" takes them, "wait" does nothing) */
  auto(s,inp){if(s.ph!=="open"||s.autoMode==="wait"||s.autoN===s.n)return;let b=-1,bd=1e9;
    for(const k of s.off){const d=s.doors[k];if(d.st!=="open")continue;const isR=d.kd!=="item",want=s.autoMode==="role"?isR:!isR;if(!want)continue;const dd=Math.hypot(s.w.x-dpx(k),s.w.y-dpy(k));if(dd<bd){bd=dd;b=k}}
    if(b<0)return;s.autoN=s.n;P.autoTap(inp,dpx(b),dpy(b))},

  /* ---------- view ---------- */
  build(s){const V={T:{},door:[],dit:[],pit:[],psp:[],town:[],ext:[],bst:-1,art:!!P.tex("atl")};s.V=V;
    V.scene=P.scene({land:"l1",layers:[{key:"far",depth:.15},{key:"play",depth:1},{key:"near",depth:1.35}]});
    for(const L of V.scene.layers){if(!P.tex(L.key))V.scene.setLayer(L.key,layerTex(L.key));const n=L.node;n.width=COV.w;n.height=COV.h;n.x=COV.x;n.y=COV.y}
    V.grade=P.grade&&P.grade("l1");P.vignette&&P.vignette({strength:.4});V.bloom=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:250,y:300,r:230,color:GOLD,intensity:.22,flicker:.25});
    V.stg=new PIXI.Container();V.stg.sortableChildren=true;V.stg.zIndex=10;P.world.addChild(V.stg);const C0=V.stg;
    V.pg=new PIXI.Graphics();V.pg.zIndex=1;C0.addChild(V.pg);V.pgl=new PIXI.Graphics();V.pgl.zIndex=2;V.pgl.blendMode="add";C0.addChild(V.pgl);
    if(V.art){V.win=spr(V,"window",{x:C.x,y:C.y,parent:C0,z:.5});for(let i=0;i<8;i++){const q=V.psp[i]=spr(V,"pane-clear",{x:C.x+PANER*Math.cos(DA(i)),y:C.y+PANER*Math.sin(DA(i)),parent:C0,z:1.5});q.rotation=DA(i)+Math.PI/2}} /* painted window; each pane wedge turned to its place */
    for(let i=0;i<8;i++)V.pit[i]=spr(V,"lantern",{x:C.x+PANER*Math.cos(DA(i)),y:C.y+PANER*Math.sin(DA(i)),parent:C0,z:3,sc:.62});
    for(let k=0;k<8;k++){const a=DA(k);V.door[k]=spr(V,"door-shut",{x:C.x+DOORR*Math.cos(a),y:C.y+DOORR*Math.sin(a),parent:C0,z:4});V.door[k].rotation=V.art?drot(k):a+Math.PI/2;
      V.dit[k]=spr(V,"lantern",{x:C.x+ITR*Math.cos(a),y:C.y+ITR*Math.sin(a),parent:C0,z:6,sc:.9})}
    V.rg=new PIXI.Graphics();V.rg.zIndex=7;C0.addChild(V.rg);V.gl=new PIXI.Graphics();V.gl.zIndex=8;V.gl.blendMode="add";C0.addChild(V.gl);
    V.mirror=spr(V,"mirror-off",{x:MIR.x,y:MIR.y,parent:C0,z:5,ay:.5});V.mf=figH(V,C0,6);
    V.tray=spr(V,"tray",{x:TRAYP.x,y:TRAYP.y,parent:C0,z:9,alpha:0});V.specs=spr(V,"specs",{x:LEDGE.x,y:LEDGE.y-3,parent:C0,z:9,alpha:0});V.medal=spr(V,"medal",{x:HERO_MIR.x,y:HERO_MIR.y+14,parent:C0,z:9,alpha:0,sc:.8});
    for(let i=0;i<N_TOWN;i++){const c=mkCh(V,"townsfolk","fig-town",{tint:(V.art?TT:TTS)[i]}),it=spr(V,"lantern",{parent:C0,z:21,sc:1});c.vis=0;it.visible=false;V.town.push({c,it})}
    V.herald=mkCh(V,"herald","fig-herald");V.sart=mkCh(V,"sartre","fig-sartre",{sw:34});V.hero=mkCh(V,"wanderer","fig-wanderer",{});
    V.fly=spr(V,"lantern",{x:0,y:0,parent:C0,z:30,sc:.9,alpha:0});
    V.plate=P.sprite(P.tex("plate")||P.make("dr6-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.07);Object.assign(P.cam,{x:CAMP.x,tx:CAMP.x,y:CAMP.y,ty:CAMP.y,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,w=s.w;viewAll(s,V,t,rm)},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function tx(V,n){if(V.T[n])return V.T[n];let T=V.art&&RA[n]?P.frameTex("atl",RA[n]):null;if(!T){const r=R[n],b=P.make("dr6-atl",1024,384,drawAtlas);T=new PIXI.Texture({source:b.source,frame:new PIXI.Rectangle(r[0],r[1],r[2],r[3])})}return V.T[n]=T}
const sz=(V,n)=>V.art&&RA[n]?RA[n]:R[n]; /* the rect used for a name: painted when the art is loaded, else the stand-in */
function spr(V,n,o){const r=sz(V,n),sc=o.sc||1,q=P.sprite(tx(V,n),{x:o.x,y:o.y,w:r[2]/2*sc,h:r[3]/2*sc,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint,ax:o.ax,ay:o.ay});q.sk=sc;q.dn=n;q.dm=1;q.bsy=q.scale.y;return q}
/* give a sprite another texture (size = rect / 2 x its base factor x m) */
function setT(V,sp,n,m){m=m||1;if(sp.dn!==n||sp.dm!==m){sp.dn=n;sp.dm=m;sp.texture=tx(V,n);const r=sz(V,n);sp.width=r[2]/2*sp.sk*m;sp.height=r[3]/2*sp.sk*m;sp.bsy=sp.scale.y}}
const kindT=it=>it>=0&&it<8?ITEMS[it]:"sash";
const NAT={wanderer:-1,townsfolk:1,sartre:1,herald:1}; /* which way each painted figure faces in its sheet (1 = right); a figure is flipped to face its way of travel */
const TT=[0xFFFFFF,0xEEE8F4,0xFFF0E6,0xE8E6F6,0xF4EEE2,0xEBE8F5],TTS=[0xD8D2E0,0xCDC7D6,0xE0D6D0,0xC8C4DA,0xD6D0C6,0xCFCADB];
const drot=k=>{const r=((DA(k)+Math.PI/2+3*Math.PI)%(2*Math.PI))-Math.PI;return Math.abs(r)>2.1?0:cl(r,-1.05,1.05)}; /* painted doors: base toward the room, but never more than 60 degrees (upside-down doors do not read) */
/* a character: painted frames (art) or a code stand-in sprite (seen from above, rotated to its heading) */
function mkCh(V,key,fb,o){o=o||{};const d=CHS[key];let c;
  if(key==="herald"){c=V.art?{art:2,s:spr(V,"herald",{ax:.5,ay:.97,parent:V.stg,z:20})}:{art:0,s:spr(V,fb,{parent:V.stg,z:20})}}
  else if(V.art&&d&&P.tex(key)){const cl2={idle:[d.idle,d.idle],walk:[0,d.n-1]};if(key==="sartre"){cl2.gesture=[1,1];cl2.nod=[2,2]}
    const h=P.frames({tex:key,cols:d.n,rows:1,count:d.n,fps:7,anchor:CAN,clips:cl2},{x:0,y:0,scale:CSC,parent:V.stg});if(o.tint!=null)h.set({tint:o.tint});
    if(P.shadow)V.ext.push(P.shadow(h.c,{w:o.sw||30,h:9,alpha:.42}));c={art:1,h}}
  else c={art:0,s:spr(V,fb,{parent:V.stg,z:20,tint:o.tint})};
  c.nat=NAT[key]||1;return c}
function chSet(c,x,y,a,f,mv,vis,sq,pose){
  if(c.art===1){const h=c.h;h.c.visible=vis;if(!vis)return;h.c.position.set(x,y);h.c.zIndex=12+y/50;h.face(f*c.nat);h.play(pose||(mv?"walk":"idle"));if(sq>.28){if(!c.sqd){c.sqd=1;h.squash(.3)}}else c.sqd=0}
  else{const s=c.s;s.visible=vis;if(!vis)return;s.position.set(x,y);s.zIndex=12+y/50;if(c.art===2)s.scale.x=Math.abs(s.scale.x)*f*c.nat;else s.rotation=a}}
function placeT(V,i,tw,x,y,a){const T=V.town[i],f=Math.cos(a)>=0?1:-1;chSet(T.c,x,y,a,f,tw.mv,!!tw.vis,0,null);const it=T.it;it.visible=!!tw.vis&&tw.it>=0;
  if(it.visible){setT(V,it,kindT(tw.it),V.art?1:.55);it.position.set(x+(V.art?f*10:14*Math.cos(a+1.15)),y+(V.art?-18:14*Math.sin(a+1.15)));it.zIndex=12.5+y/50}}
/* the window figure (mirror and bloom): body Graphics plus 8 held-item sprites at the slots */
function figH(V,parent,z){const c=new PIXI.Container();c.zIndex=z;parent.addChild(c);const g=new PIXI.Graphics(),its=[];c.addChild(g);
  for(let i=0;i<8;i++){const q=spr(V,"lantern",{parent:c,sc:.6});q.visible=false;its.push(q)}return{c,g,its}}
const iconOf=(V,p)=>p.k==="item"?ITEMS[p.it]:p.k==="role"&&!V.art?p.pat:null;
function figUpdate(V,F,s,x,y,sc,hd,town){const g=F.g;g.clear();
  if(town){for(let i=0;i<N_TOWN;i++){const t=s.town[i],px=x+(i-2.5)*20*sc*1.1,py=y-14*sc;g.ellipse(px,py-26*sc,9*sc,13*sc).fill({color:0xC8C4DA,alpha:.8});g.circle(px,py-44*sc,6*sc).fill({color:0xE3CDB4,alpha:.8});
      if(t.it>=0)g.circle(px+9*sc,py-24*sc,4*sc).fill({color:t.it<8?ITC[t.it]:0xB23A48})}}
  g.poly([x-9*sc,y-62*sc,x+9*sc,y-62*sc,x+16*sc,y-26*sc,x-16*sc,y-26*sc]).fill({color:0x8E3B5A,alpha:.95}).stroke({width:2,color:LEAD});
  g.rect(x-12*sc,y-28*sc,10*sc,28*sc).fill({color:0x4A5568}).stroke({width:1.5,color:LEAD});g.rect(x+2*sc,y-28*sc,10*sc,28*sc).fill({color:0x4A5568}).stroke({width:1.5,color:LEAD});
  g.moveTo(x-9*sc,y-60*sc).lineTo(x-30*sc,y-40*sc).stroke({width:5*sc,color:0x8E3B5A,cap:"round"});g.moveTo(x+9*sc,y-60*sc).lineTo(x+30*sc,y-40*sc).stroke({width:5*sc,color:0x8E3B5A,cap:"round"});
  g.circle(x,y-76*sc,11*sc).fill({color:0xE3CDB4}).stroke({width:2,color:LEAD});g.circle(x+hd*5*sc-3*sc,y-78*sc,1.5*sc).fill({color:LEAD});g.circle(x+hd*5*sc+3*sc,y-78*sc,1.5*sc).fill({color:LEAD});
  for(let i=0;i<8;i++){const q=F.its[i],ic=iconOf(V,s.pane[i]);if(ic){q.visible=true;setT(V,q,ic,sc*(V.art?3:2.4));q.position.set(x+SL[i][0]*sc,y+(SL[i][1]+24)*sc)}else q.visible=false}}
const WEDGE=(g,r0,r1,a0,a1,n)=>{const p=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);p.push(C.x+r1*Math.cos(a),C.y+r1*Math.sin(a))}for(let i=n;i>=0;i--){const a=lerp(a0,a1,i/n);p.push(C.x+r0*Math.cos(a),C.y+r0*Math.sin(a))}return g.poly(p)};
function drawPanes(s,V){const g=V.pg;g.clear();for(let i=0;i<8;i++){const p=s.pane[i],a0=DA(i)-Math.PI/8,a1=DA(i)+Math.PI/8;if(p.k==="none")continue;
  const col=p.k==="item"?ITC[p.it]:p.k==="grey"?0x6A6A76:0x9A927A;WEDGE(g,WINI,WINR,a0,a1,6).fill({color:col,alpha:p.k==="grey"?.8:.72});
  if(p.k==="role")for(const r of [24,38,52])g.arc(C.x,C.y,r,a0+.08,a1-.08).stroke({width:3,color:0xD9A93A,alpha:.85});
  WEDGE(g,WINI,WINR,a0,a1,6).stroke({width:2.5,color:LEAD})}}
function viewAll(s,V,t,rm){const w=s.w,D=s.doors,pe=s.ph==="open";
  if(V.pv!==s.pv){V.pv=s.pv;if(!V.art)drawPanes(s,V)}
  if(V.art)for(let i=0;i<8;i++){const p=s.pane[i],q=V.psp[i];q.visible=p.k!=="none";if(q.visible){setT(V,q,p.k==="grey"?"pane-grey":p.k==="role"?(p.pat==="medal"?"pane-medal":"pane-apron"):"pane-clear");q.tint=p.k==="item"?ITC[p.it]:0xFFFFFF}}
  /* panes: item icons (hidden while that item flies there) */
  for(let i=0;i<8;i++){const p=s.pane[i],q=V.pit[i],fl=s.fly&&s.fly.pane===i&&s.fly.t<.8;const ic=iconOf(V,p);q.visible=!!ic&&!fl;if(q.visible){setT(V,q,ic,V.art?1.6:1);q.alpha=.95}}
  /* doors and items */
  const rg=V.rg,gl=V.gl;rg.clear();gl.clear();
  for(let k=0;k<8;k++){const d=D[k],sp=V.door[k],it=V.dit[k];let n="door-shut",a=1;
    if(s.bar[k])n="door-barred";else if(d.st==="open"||d.st==="taken")n=d.kd==="waiter"?"door-waiter":d.kd==="medal"?"door-medal":d.kd==="sash"?(V.art?"door-open":"door-sash"):"door-open";else if(d.st==="grey")n="door-grey";
    setT(V,sp,n);sp.alpha=a;const sw=d.st==="open"?.82+.18*Math.min(1,d.op/SW):d.st==="pre"?.96+(rm?0:.03*Math.sin(t/160+k)):1;sp.scale.y=sp.bsy*sw;
    const open=d.st==="open",sash=V.art&&d.kd==="sash",show=d.of&&(d.kd==="item"||sash)&&(open||(d.st==="shut"&&d.cl<1));
    it.visible=show;if(show){setT(V,it,sash?"sash":ITEMS[d.it],V.art?ITEMK:1);const f=d.T?d.tl/d.T:0;it.alpha=open?(f<.3?.6+.4*Math.sin(t/90):1):1-d.cl;const bob=rm?0:Math.sin(t/340+k)*2;const a=DA(k);it.position.set(C.x+(ITR+bob)*Math.cos(a),C.y+(ITR+bob)*Math.sin(a))}
    if(open){const f=d.tl/d.T,rr=8+22*f,cx=dpx(k),cy=dpy(k),col=d.kd==="waiter"?0xB8A46A:d.kd==="medal"?0xFFE08A:d.kd==="sash"?0xB8A46A:GOLD,low=f<.3&&!rm?.5+.5*Math.sin(t/110):1;
      rg.circle(cx,cy,rr).stroke({width:6,color:LEAD,alpha:.7});rg.circle(cx,cy,rr).stroke({width:3,color:col,alpha:.95*(f<.3?low:1)});
      gl.circle(cx,cy,rr+9).fill({color:col,alpha:.10});gl.circle(cx,cy,rr+3).fill({color:col,alpha:.12+.1*low});
      if(d.op<SW){gl.circle(cx,cy,34*(1-d.op/SW)+rr).stroke({width:2,color:0xFFF4D6,alpha:.5*(1-d.op/SW)})}}
    else if(d.st==="pre"||d.st==="taken"){gl.circle(dpx(k),dpy(k),16).fill({color:GOLD,alpha:d.st==="taken"?.18:.07+(rm?0:.03*Math.sin(t/200))})}}
  /* panes glow (finale lights them one by one) */
  for(let i=0;i<8;i++){const p=s.pane[i],l=s.out&&s.out.k==="fin"?cl(s.lit-i,0,1):0;if(l>0){const a=DA(i);gl.circle(C.x+PANER*Math.cos(a),C.y+PANER*Math.sin(a),34).fill({color:p.k==="item"?ITC[p.it]:0xF5C66A,alpha:.32*l})}}
  /* the Wanderer, the townsfolk, the herald and Sartre (painted frames, flipped to face their way; stand-ins are seen from above) */
  chSet(V.hero,w.x,w.y,w.a,w.f,w.mv,true,w.sq);
  for(let i=0;i<N_TOWN;i++){const tw=s.town[i];placeT(V,i,tw,tw.x,tw.y,tw.a)}
  const hd=s.hd;chSet(V.herald,hd.x,hd.y,hd.a,Math.cos(hd.a)>=0?1:-1,0,!!hd.vis,0);
  const sa=s.sart;chSet(V.sart,SART.x,SART.y+(sa.pose==="nod"&&!rm?Math.sin(sa.t*7)*1.5:0),.4,1,0,true,0,sa.pose);
  if(sa.pose==="gesture")gl.circle(SART.x,SART.y-30,28+(rm?0:10*sa.t)).fill({color:GOLD,alpha:.14*(rm?.8:1-sa.t/.9)});
  /* flying item */
  const f=s.fly,fs=V.fly;if(f&&f.t<.8){const k=f.t/.8,e=eio(k);fs.visible=true;setT(V,fs,ITEMS[f.it],V.art?ITEMK:1);fs.alpha=rm?(k<.5?k*2:1):1;
    if(rm){fs.position.set(f.x1,f.y1)}else fs.position.set(lerp(f.x0,f.x1,e),lerp(f.y0,f.y1,e)-26*Math.sin(Math.PI*k))}else fs.visible=false;
  /* props: the tray, spectacles, medal (animated in their outro, then still) */
  const o=s.out,tr=V.tray;
  if(o&&o.k==="tray"){const k=cl((o.t-.0)/.45,0,1);tr.alpha=1;tr.position.set(TRAYP.x,lerp(MIR.y,TRAYP.y,k*k));tr.rotation=rm?0:(1-k)*3+(o.t>.45?Math.sin((o.t-.45)*30)*.1*Math.max(0,1-(o.t-.45)*2):0);if(rm){tr.y=TRAYP.y}
    if(o.t>.45)gl.circle(TRAYP.x,TRAYP.y,40).fill({color:GOLD,alpha:.18*Math.min(1,(o.t-.45)*2)})}
  else{tr.alpha=s.pr.tray;tr.position.set(TRAYP.x,TRAYP.y);tr.rotation=.4}
  const sp=V.specs;if(o&&o.k==="specs"){sp.alpha=cl((o.t-.2)/.5,0,1);if(o.t>.4)gl.circle(LEDGE.x,LEDGE.y,32).fill({color:GOLD,alpha:.2*Math.sin(Math.min(1,(o.t-.4)/1.4)*Math.PI)})}else sp.alpha=s.pr.specs;
  V.medal.alpha=s.pr.medal;if(s.pr.medal)gl.circle(HERO_MIR.x,HERO_MIR.y+14,22).fill({color:GOLD,alpha:.18});
  /* mirror: off, then on; shows the figure with its things, and the town in Stages II and III */
  setT(V,V.mirror,s.mir>.7?"mirror-on":"mirror-off");V.mf.c.visible=s.mir>.45;
  if(V.mf.c.visible)figUpdate(V,V.mf,s,MIR.x,MIR.y+14,.28,0,s.st>=1&&s.town[0].vis);
  if(s.mir>.7)gl.circle(MIR.x,MIR.y,46).fill({color:0xFFE3A0,alpha:.07*s.mir});
  if(V.key)V.key.set({intensity:.22+.1*(s.lit/8)});
  for(const e of s.fx)fxEvent(V,e);s.fx.length=0}
function fxEvent(V,e){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="tap"){P.pulse(x,y,{color:GOLD,r:18,dur:.35})}
  else if(e[0]==="step"){P.burst(x,y+10,{preset:"dust",n:3,color:0xB8AFC4})}
  else if(e[0]==="open"){P.pulse(C.x,C.y,{color:GOLD,r:150,dur:.8})}
  else if(e[0]==="choose"){P.burst(x,y,{preset:"sparks",n:18,color:e[3]});P.pulse(x,y,{color:e[3],r:50,dur:.5})}
  else if(e[0]==="role"){P.burst(x,y,{preset:"dust",n:12,color:e[3]});P.pulse(x,y,{color:0xB8A46A,r:44,dur:.5})}
  else if(e[0]==="grey"){P.burst(x,y,{preset:"dust",n:10,color:GREY});P.pulse(x,y,{color:GREY,r:44,dur:.7})}
  else if(e[0]==="copy"){P.burst(C.x,C.y,{preset:"sparks",n:12,color:GOLD})}
  else if(e[0]==="clatter"){P.burst(x,y,{preset:"dust",n:12,color:0xD8CBB0});P.pulse(x,y,{color:GOLD,r:40,dur:.5})}
  else if(e[0]==="glint"||e[0]==="pane"){P.burst(x,y,{preset:"sparks",n:10,color:GOLD});P.pulse(x,y,{color:GOLD,r:36,dur:.5})}
  else if(e[0]==="tick"){P.pulse(C.x,C.y,{color:0xFFD27A,r:60,dur:.35})}}
/* bloom 3.2 s: the eight panes blaze, the window figure turns its head, the townsfolk line the room, gold motes at 2+ lanterns, plate in the last second */
function bloomView(s,V,k){const fl=s._fl||1,rm=P.rm||!!s.rm,T=3.2;
  if(!V.bl){V.bl={g:new PIXI.Graphics(),fig:figH(V,V.stg,12)};V.bl.g.blendMode="add";V.bl.g.zIndex=11;V.stg.addChild(V.bl.g);
    if(fl>=2&&P.particles)V.bl.mo=P.particles("fireflies",{x:20,y:240,w:320,h:340,parent:P.fx,rate:fl>=3?14:7})}
  const B=V.bl,g=B.g;g.clear();const pulse=rm?1:.75+.25*Math.sin(k*9);
  for(let i=0;i<8;i++){const a=DA(i),p=s.pane[i];g.circle(C.x+PANER*Math.cos(a),C.y+PANER*Math.sin(a),38).fill({color:p.k==="item"?ITC[p.it]:0xF5C66A,alpha:.34*pulse})}
  g.circle(C.x,C.y,WINR+10).fill({color:GOLD,alpha:.1*pulse});
  figUpdate(V,B.fig,s,C.x,C.y+54,.95,rm?.6:Math.sin(Math.min(1,k/.7)*Math.PI)*1.2,false);B.fig.c.alpha=.5+.4*eo(Math.min(1,k/.4));
  const kk=rm?1:eo(cl(k/.6,0,1));for(let i=0;i<N_TOWN;i++){const tw=s.town[i],a=-Math.PI/2+Math.PI/6+i*Math.PI/3,r=lerp(100,125,kk);if(!tw.vis)continue;placeT(V,i,tw,C.x+r*Math.cos(a),C.y+r*Math.sin(a),a+Math.PI)}
  V.plate.alpha=rm?1:cl((k-(T-1)/T)/(1/T),0,1)}

/* ---------- code stand-ins (used while there is no art) ---------- */
function layerTex(key){return P.make("dr6-L-"+key,468,832,(c,w,h)=>{c.translate(54,26);const rg=P.rng(key.length*31+5);
  const rad=(x,y,r,st)=>{const g=c.createRadialGradient(x,y,0,x,y,r);st.forEach(q=>g.addColorStop(q[0],q[1]));return g};
  if(key==="far"){const g=c.createLinearGradient(0,-26,0,806);g.addColorStop(0,"#120d1c");g.addColorStop(.55,"#2a1a30");g.addColorStop(1,"#1a1426");c.fillStyle=g;c.fillRect(-54,-26,468,832);
    for(let i=0;i<14;i++){const x=rg()*360,y=rg()*780,r=60+rg()*90;c.fillStyle=rad(x,y,r,[[0,"rgba(110,60,100,.28)"],[1,"rgba(110,60,100,0)"]]);c.fillRect(x-r,y-r,2*r,2*r)}
    c.fillStyle=rad(180,362,260,[[0,"rgba(245,198,106,.28)"],[1,"rgba(245,198,106,0)"]]);c.fillRect(-54,100,468,520)}
  else if(key==="mid"){c.strokeStyle="rgba(20,14,30,.6)";c.lineWidth=26;c.beginPath();c.arc(C.x,C.y,185,0,7);c.stroke();c.strokeStyle="#4a4a62";c.lineWidth=16;c.beginPath();c.arc(C.x,C.y,182,0,7);c.stroke();
    c.strokeStyle="rgba(14,10,24,.5)";c.lineWidth=2;for(let i=0;i<48;i++){const a=i*Math.PI/24;c.beginPath();c.moveTo(C.x+174*Math.cos(a),C.y+174*Math.sin(a));c.lineTo(C.x+190*Math.cos(a),C.y+190*Math.sin(a));c.stroke()}
    c.strokeStyle="rgba(245,198,106,.35)";c.lineWidth=2;c.beginPath();c.arc(C.x,C.y,190,0,7);c.stroke()}
  else if(key==="play"){
    c.fillStyle=rad(C.x-30,C.y-40,RF+10,[[0,"#8a747e"],[.6,"#53424f"],[1,"#33283a"]]);c.beginPath();c.arc(C.x,C.y,RF,0,7);c.fill();
    c.strokeStyle="rgba(20,10,30,.28)";c.lineWidth=2;for(const r of [40,86,118]){c.beginPath();c.arc(C.x,C.y,r,0,7);c.stroke()}
    for(let i=0;i<24;i++){const a=i*Math.PI/12;c.beginPath();c.moveTo(C.x+WINR*Math.cos(a),C.y+WINR*Math.sin(a));c.lineTo(C.x+RF*Math.cos(a),C.y+RF*Math.sin(a));c.stroke()}
    for(let i=0;i<260;i++){const a=rg()*7,r=rg()*RF;c.fillStyle="rgba("+(rg()<.5?"255,235,210":"10,5,20")+","+(.03+rg()*.05)+")";c.fillRect(C.x+r*Math.cos(a),C.y+r*Math.sin(a),2+rg()*6,1+rg()*2)}
    const wg=c.createLinearGradient(0,C.y-RW,0,C.y+RW);wg.addColorStop(0,"#5d6580");wg.addColorStop(1,"#2a2636");c.strokeStyle=wg;c.lineWidth=RW-RF;c.beginPath();c.arc(C.x,C.y,(RW+RF)/2,0,7);c.stroke();
    c.strokeStyle="rgba(10,6,20,.5)";c.lineWidth=2;for(let i=0;i<48;i++){const a=i*Math.PI/24;c.beginPath();c.moveTo(C.x+RF*Math.cos(a),C.y+RF*Math.sin(a));c.lineTo(C.x+RW*Math.cos(a),C.y+RW*Math.sin(a));c.stroke()}
    c.strokeStyle="#100B15";c.lineWidth=4;c.beginPath();c.arc(C.x,C.y,RF,0,7);c.stroke();c.strokeStyle="rgba(217,169,58,.7)";c.lineWidth=2;c.beginPath();c.arc(C.x,C.y,RF-3,0,7);c.stroke();
    for(let k=0;k<8;k++){c.save();c.translate(C.x+DOORR*Math.cos(DA(k)),C.y+DOORR*Math.sin(DA(k)));c.rotate(DA(k)+Math.PI/2);c.fillStyle="rgba(14,10,22,.9)";c.fillRect(-31,-19,62,38);c.restore()}
    c.save();c.translate(C.x+(RW-10)*Math.cos(TOWN_A),C.y+(RW-10)*Math.sin(TOWN_A));c.rotate(TOWN_A+Math.PI/2);c.fillStyle="#6c5a68";c.fillRect(-26,-16,52,30);c.strokeStyle="rgba(217,169,58,.7)";c.lineWidth=2;c.strokeRect(-26,-16,52,30);c.restore();
    c.fillStyle="#6b5a66";c.fillRect(LEDGE.x-28,LEDGE.y-2,56,9);c.fillStyle="rgba(217,169,58,.8)";c.fillRect(LEDGE.x-28,LEDGE.y-2,56,2);
    c.fillStyle=rad(C.x,C.y,WINR+40,[[0,"rgba(255,220,150,.22)"],[1,"rgba(255,220,150,0)"]]);c.fillRect(C.x-110,C.y-110,220,220);
    for(let i=0;i<8;i++){c.fillStyle=i%2?"rgba(58,52,92,.9)":"rgba(70,54,92,.9)";c.beginPath();c.arc(C.x,C.y,WINR,DA(i)-Math.PI/8,DA(i)+Math.PI/8);c.arc(C.x,C.y,WINI,DA(i)+Math.PI/8,DA(i)-Math.PI/8,true);c.closePath();c.fill();c.strokeStyle="#100B15";c.lineWidth=3;c.stroke()}
    c.strokeStyle="#100B15";c.lineWidth=5;c.beginPath();c.arc(C.x,C.y,WINR,0,7);c.stroke();c.strokeStyle="#D9A93A";c.lineWidth=2;c.beginPath();c.arc(C.x,C.y,WINR+2,0,7);c.stroke();c.fillStyle="#D9A93A";c.beginPath();c.arc(C.x,C.y,WINI,0,7);c.fill();c.strokeStyle="#100B15";c.lineWidth=2;c.stroke()}
  else{const v=c.createRadialGradient(C.x,C.y,230,C.x,C.y,520);v.addColorStop(0,"rgba(8,5,16,0)");v.addColorStop(1,"rgba(8,5,16,.7)");c.fillStyle=v;c.fillRect(-54,-26,468,832);
    for(const p of [[40,120],[320,120],[14,410],[346,410]]){c.strokeStyle="rgba(16,11,21,.8)";c.lineWidth=2;c.beginPath();c.moveTo(p[0],p[1]-80);c.lineTo(p[0],p[1]-8);c.stroke();c.fillStyle=rad(p[0],p[1],34,[[0,"rgba(255,206,120,.55)"],[1,"rgba(255,206,120,0)"]]);c.fillRect(p[0]-34,p[1]-34,68,68);c.fillStyle="#5a3a1e";c.beginPath();c.arc(p[0],p[1],8,0,7);c.fill();c.fillStyle="#FFD27A";c.beginPath();c.arc(p[0],p[1],4,0,7);c.fill()}}})}
function drawAtlas(c){const cell=(n,f)=>{const r=R[n];c.save();c.translate(r[0],r[1]);c.beginPath();c.rect(0,0,r[2],r[3]);c.clip();f(r[2],r[3]);c.restore()};
  const lg=(h,a,b)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const halo=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
  const ICON=[()=>{halo(32,32,24,"rgba(255,210,120,.45)");c.strokeStyle="#D9A93A";c.lineWidth=3;c.beginPath();c.arc(32,14,7,Math.PI,0);c.stroke();c.fillStyle="#3a2a14";c.fillRect(21,18,22,28);c.fillStyle="#FFD98A";c.beginPath();c.arc(32,32,9,0,7);c.fill();c.strokeStyle="#D9A93A";c.lineWidth=3;c.strokeRect(21,18,22,28);c.fillStyle="#D9A93A";c.fillRect(19,46,26,5)},
   ()=>{c.fillStyle="#9a2a38";c.fillRect(16,12,32,40);c.fillStyle="#6e1c28";c.fillRect(16,12,5,40);c.fillStyle="#E8D9B0";c.fillRect(44,14,3,36);c.fillStyle="#D9A93A";c.fillRect(24,22,16,3);c.fillRect(24,28,12,2)},
   ()=>{c.fillStyle="#8d96a8";c.beginPath();c.moveTo(22,8);c.lineTo(42,8);c.lineTo(42,28);c.quadraticCurveTo(32,46,22,28);c.fill();c.fillStyle="#6b4a2a";c.fillRect(30,34,4,22);c.fillRect(25,54,14,4);c.strokeStyle="#100B15";c.lineWidth=2;c.strokeRect(22,8,20,20)},
   ()=>{c.save();c.translate(32,32);c.rotate(-.7);c.fillStyle="#E8DCC0";c.fillRect(-26,-4,52,8);c.fillStyle="#D9A93A";c.fillRect(-26,-4,4,8);c.fillRect(20,-4,4,8);c.fillStyle="#6a5a40";for(const x of [-10,-2,6,14]){c.beginPath();c.arc(x,0,1.8,0,7);c.fill()}c.restore()},
   ()=>{c.fillStyle=lg(64,"#E0A860","#A86A30");c.beginPath();c.ellipse(32,36,22,15,0,0,7);c.fill();c.strokeStyle="#F2CC92";c.lineWidth=3;for(const x of [22,32,42]){c.beginPath();c.moveTo(x-3,28);c.lineTo(x+3,38);c.stroke()}},
   ()=>{c.fillStyle="#A8743A";c.beginPath();c.arc(32,32,21,0,7);c.fill();c.fillStyle="#EFE6D2";c.beginPath();c.arc(32,32,15,0,7);c.fill();c.fillStyle="#B23A48";c.beginPath();c.moveTo(32,14);c.lineTo(36,32);c.lineTo(28,32);c.fill();c.fillStyle="#4A5568";c.beginPath();c.moveTo(32,50);c.lineTo(36,32);c.lineTo(28,32);c.fill();c.strokeStyle="#D9A93A";c.lineWidth=2;c.stroke()},
   ()=>{c.save();c.translate(32,32);c.rotate(.7);c.fillStyle="#7a4a2a";c.fillRect(-26,-3,32,6);c.fillStyle="#c9c4d0";c.fillRect(6,-4,9,8);c.fillStyle="#B23A48";c.beginPath();c.moveTo(15,-4);c.quadraticCurveTo(30,0,15,4);c.fill();c.restore()},
   ()=>{c.strokeStyle="#C9A66B";c.lineWidth=5;for(const r of [8,14,20]){c.beginPath();c.ellipse(32,34,r+2,r,0,0,7);c.stroke()}c.strokeStyle="#8a6a3a";c.lineWidth=2;c.beginPath();c.moveTo(18,22);c.lineTo(46,44);c.stroke()}];
  ITEMS.forEach((n,i)=>cell(n,()=>ICON[i]()));
  cell("sash",()=>{c.save();c.translate(32,32);c.rotate(-.6);c.fillStyle="#9A8A78";c.fillRect(-30,-8,60,16);c.fillStyle="#D9A93A";c.fillRect(-30,-2,60,3);c.restore()});
  cell("apron",()=>{c.fillStyle="#CDBF9A";c.beginPath();c.moveTo(22,10);c.lineTo(42,10);c.lineTo(48,54);c.lineTo(16,54);c.fill();c.strokeStyle="#9A8A60";c.lineWidth=2;for(const y of [24,34,44]){c.beginPath();c.moveTo(20,y);c.lineTo(44,y);c.stroke()}c.strokeStyle="#D9A93A";c.beginPath();c.moveTo(22,10);c.lineTo(32,4);c.lineTo(42,10);c.stroke()});
  cell("medal",()=>{c.fillStyle="#B23A48";c.fillRect(22,4,8,26);c.fillStyle="#8E3B5A";c.fillRect(34,4,8,26);c.fillStyle="#D9A93A";c.beginPath();c.arc(32,40,15,0,7);c.fill();c.strokeStyle="#FFE08A";c.lineWidth=3;c.beginPath();c.arc(32,40,10,0,7);c.stroke();c.strokeStyle="#100B15";c.lineWidth=2;c.beginPath();c.arc(32,40,15,0,7);c.stroke()});
  const frame=(w,h)=>{c.fillStyle="#3b3548";c.fillRect(2,2,w-4,h-4);c.fillStyle="#2a2636";c.fillRect(14,6,w-28,h-12);c.strokeStyle="#100B15";c.lineWidth=3;c.strokeRect(2,2,w-4,h-4)};
  const leaf=(w,h,a,b)=>{c.fillStyle=lg(h,a,b);c.fillRect(14,6,w-28,h-12);c.strokeStyle="rgba(10,6,16,.55)";c.lineWidth=2;for(let x=28;x<w-14;x+=14){c.beginPath();c.moveTo(x,6);c.lineTo(x,h-6);c.stroke()}};
  const light=(w,h,a,b)=>{const g=c.createLinearGradient(0,6,0,h-6);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(14,6,w-28,h-12);c.fillStyle="#4a3524";c.fillRect(14,6,10,h-12)};
  cell("door-shut",(w,h)=>{frame(w,h);leaf(w,h,"#6a4630","#3d2618");c.strokeStyle="#9a8a60";c.lineWidth=3;c.beginPath();c.arc(w-30,h/2,5,0,7);c.stroke()});
  cell("door-open",(w,h)=>{frame(w,h);light(w,h,"#fbd98a","#1a1222")});
  cell("door-grey",(w,h)=>{frame(w,h);leaf(w,h,"#77747f","#47444f")});
  cell("door-waiter",(w,h)=>{frame(w,h);light(w,h,"#fbd98a","#2a1e2a");c.fillStyle="#CDBF9A";c.beginPath();c.moveTo(42,6);c.lineTo(72,6);c.lineTo(80,56);c.lineTo(34,56);c.fill();c.strokeStyle="#9A8A60";c.lineWidth=2;for(const y of [20,32,44]){c.beginPath();c.moveTo(40,y);c.lineTo(74,y);c.stroke()}c.strokeStyle="#100B15";c.lineWidth=2;c.stroke()});
  cell("door-medal",(w,h)=>{frame(w,h);light(w,h,"#fff0b8","#c9923a");c.strokeStyle="#FFE08A";c.lineWidth=3;c.strokeRect(14,6,w-28,h-12);c.fillStyle="#D9A93A";c.beginPath();c.arc(w/2,34,11,0,7);c.fill();c.strokeStyle="#100B15";c.lineWidth=2;c.stroke();c.fillStyle="#B23A48";c.fillRect(w/2-5,8,4,14);c.fillStyle="#8E3B5A";c.fillRect(w/2+1,8,4,14)});
  cell("door-sash",(w,h)=>{frame(w,h);light(w,h,"#fbd98a","#2a1e2a");c.save();c.translate(w/2,h/2);c.rotate(-.5);c.fillStyle="#9A8A78";c.fillRect(-46,-7,92,14);c.fillStyle="#D9A93A";c.fillRect(-46,-1,92,3);c.restore()});
  cell("door-barred",(w,h)=>{frame(w,h);leaf(w,h,"#6a4630","#3d2618");for(const a of [.35,-.35]){c.save();c.translate(w/2,h/2);c.rotate(a);c.fillStyle="#5a4030";c.fillRect(-48,-5,96,10);c.strokeStyle="#100B15";c.lineWidth=2;c.strokeRect(-48,-5,96,10);c.restore()}});
  const fig=(body,dark,hair,extra)=>(w,h)=>{c.fillStyle="rgba(0,0,0,.28)";c.beginPath();c.ellipse(48,52,30,26,0,0,7);c.fill();
    c.fillStyle=body;c.beginPath();c.ellipse(44,48,16,31,0,0,7);c.fill();c.fillStyle=dark;for(const y of [20,76]){c.beginPath();c.ellipse(48,y,10,6,0,0,7);c.fill()}
    c.strokeStyle="rgba(16,11,21,.7)";c.lineWidth=2;c.beginPath();c.ellipse(44,48,16,31,0,0,7);c.stroke();
    c.fillStyle=hair;c.beginPath();c.arc(55,48,14,0,7);c.fill();c.fillStyle="#E3CDB4";c.beginPath();c.ellipse(66,48,4.5,7,0,0,7);c.fill();extra&&extra()};
  cell("fig-wanderer",fig("#8E3B5A","#6e2c46","#3a2a22",()=>{c.strokeStyle="#D9A93A";c.lineWidth=4;c.beginPath();c.arc(42,48,12,-1.2,1.2);c.stroke()}));
  cell("fig-town",fig("#CFC8D6","#B0A8BC","#8a8498"));
  cell("fig-herald",fig("#D9A93A","#B88A28","#5a3a1e",()=>{c.fillStyle="#F5C66A";c.beginPath();c.arc(54,48,18,0,7);c.fill();c.fillStyle="#5a3a1e";c.beginPath();c.arc(54,48,9,0,7);c.fill();c.fillStyle="#B23A48";c.fillRect(46,26,3,14)}));
  cell("fig-sartre",fig("#5a2a3a","#3a1a28","#d9c4ae"));
  cell("tray",()=>{c.fillStyle="rgba(0,0,0,.3)";c.beginPath();c.arc(50,52,34,0,7);c.fill();const g=c.createRadialGradient(40,40,4,48,48,34);g.addColorStop(0,"#e6e6f0");g.addColorStop(1,"#9a9aa8");c.fillStyle=g;c.beginPath();c.arc(48,48,34,0,7);c.fill();c.strokeStyle="#6a6a78";c.lineWidth=3;c.beginPath();c.arc(48,48,28,0,7);c.stroke();c.fillStyle="#F2E8D0";c.beginPath();c.arc(62,40,8,0,7);c.fill();c.strokeStyle="#100B15";c.lineWidth=2;c.stroke()});
  cell("specs",()=>{c.strokeStyle="#2a2030";c.lineWidth=4;for(const x of [28,68]){c.beginPath();c.arc(x,26,14,0,7);c.stroke()}c.beginPath();c.moveTo(42,24);c.quadraticCurveTo(48,18,54,24);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(14,24);c.lineTo(4,18);c.moveTo(82,24);c.lineTo(92,18);c.stroke();c.fillStyle="rgba(200,220,255,.25)";for(const x of [28,68]){c.beginPath();c.arc(x,26,12,0,7);c.fill()}});
  const mir=on=>(w,h)=>{c.fillStyle="#6a4a2a";c.beginPath();c.roundRect(2,2,w-4,h-4,12);c.fill();c.strokeStyle="#D9A93A";c.lineWidth=3;c.stroke();const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,on?"#d8ecf0":"#2a3446");g.addColorStop(1,on?"#f6e3b0":"#161c2a");c.fillStyle=g;c.beginPath();c.roundRect(12,12,w-24,h-24,6);c.fill();c.strokeStyle="rgba(255,255,255,.18)";c.lineWidth=6;c.beginPath();c.moveTo(w*.3,h-14);c.lineTo(w*.55,14);c.stroke()};
  cell("mirror-off",mir(false));cell("mirror-on",mir(true))}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#1c1430");g.addColorStop(.6,"#3a2448");g.addColorStop(1,"#F5C66A");c.fillStyle=g;c.fillRect(0,0,w,h);
  const rg=c.createRadialGradient(w/2,h*.9,2,w/2,h*.9,w*.9);rg.addColorStop(0,"rgba(255,226,150,.8)");rg.addColorStop(1,"rgba(255,226,150,0)");c.fillStyle=rg;c.fillRect(0,0,w,h);
  c.fillStyle="#100B15";c.beginPath();c.ellipse(w/2,h*.93,w*.3,h*.03,0,0,7);c.fill();c.beginPath();c.arc(w*.58,h*.92,2.5,0,7);c.fill();
  const pane=(x,y,rw,rh,col)=>{c.fillStyle=col;c.fillRect(x,y,rw,rh);c.strokeStyle="#100B15";c.lineWidth=1.4;c.strokeRect(x,y,rw,rh)};
  c.fillStyle="#E3CDB4";c.beginPath();c.arc(w/2,h*.3,w*.07,0,7);c.fill();c.strokeStyle="#100B15";c.lineWidth=1.4;c.stroke();
  pane(w*.38,h*.36,w*.24,h*.24,"#8E3B5A");pane(w*.4,h*.6,w*.09,h*.2,"#4A5568");pane(w*.51,h*.6,w*.09,h*.2,"#4A5568");pane(w*.22,h*.4,w*.16,h*.05,"#8E3B5A");pane(w*.62,h*.4,w*.16,h*.05,"#8E3B5A");
  ["#F5C66A","#B23A48","#8D96A8","#E8DCC0","#C98A4A","#A8743A","#8E3B5A","#C9A66B"].forEach((col,i)=>{const p=[[.8,.44],[.14,.44],[.5,.16],[.7,.34],[.3,.34],[.66,.58],[.34,.58],[.5,.8]][i];c.fillStyle=col;c.beginPath();c.arc(w*p[0],h*p[1],w*.04,0,7);c.fill();c.strokeStyle="#100B15";c.lineWidth=1.2;c.stroke()})}
})();
