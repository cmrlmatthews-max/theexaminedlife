/* Be Water (water): Laozi, Level III. Brief C.16 of examined-life-build-plan-6.md (take-over run, December 2026).
   Fixed camera (180,390), tight cover 468 x 832 (art/FRAMES-l1.md). A terraced hillside of 7 x 9 cells of 44 units; the painting is dry land, the water is code.
   Water spreads every 0.4 s: down first; sideways only when held up by ground or by a full pool below, so pools rise level by level.
   Loose stone: tap to lift (lifts++). Bedrock: a tap clanks (bedrock++). Clay wears away after 4 s of water against it. Dry terrace: greens when wet.
   Hold the spring (or B) to let time run x2.5. Reset shell restarts the stage layout; it keeps the counts.
   Stage I: three terraces; one stone gates the 2nd; clay plugs the 3rd (fewest lifts 1). Stage II: a seed rides the water; the bare field greens only when the seed rests on it (fewest 2).
   Stage III: a boulder dams the gorge; after the pool has stood full for 6 s it rolls away (fewest 0); a side channel of two stones also works.
   Lanterns: extra = lifts beyond the fewest, over all stages. 2: extra <= 3 and bedrock <= 2. 3: extra 0 and bedrock 0.
   The tap that lifts a loose stone is liftStone(s,i) (tapAt maps a screen tap to a cell and calls it). Art handoff: tools/kits/p52/water.art.md. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back1:"2e1866cbfe2bba5bdda280be66fc1db5.webp",back2:"868ffb5b974fcf69bb2cfd77a7cd246d.webp",back3:"996272789f0d230068a49edaa269ec46.webp",sp:"a2735317508be0f617b40da288b6143c.png",lz:"7cb665f9fc6a9a1ef75184209dfe4797.png",plate:"39e1899b17100626b6e16e3a439ad87c.webp"}; /* later: back1, back2, back3 (9:16 paintings), sp (sprite sheet), lz (Laozi on the buffalo, 4 poses), plate */
/* ---- constants (design units 360 x 780) ---- */
const COVERS=[[468,832,-54,-26],[524,932,-82,-52],[524,932,-82,-52]]; /* per back painting: node width, height, x, y. Back 1 is the tight cover; backs 2 and 3 are drawn 1.12 x larger and 26 units higher so their slab (shorter than ordered) holds the whole grid */ /* tight cover: node width, height, x, y of each back painting (FRAMES-l1.md) */
const GX=26,GY=262,CS=44,GC=7,GR=9,N=63; /* grid: left x, top y, cell size, columns, rows, cells (play stays above y 654) */
const WAKE=[2,.8],TICK=.4,FASTK=2.5,CLAYT=4,FULLT=6,TILT=1,ROLL=2.4; /* water step s, time factor of the hold, clay wear s, full-pool wait s, boulder tilt s, boulder roll s */
const FEW=[1,2,0]; /* fewest lifts in each stage */
const LZPS=[[64,204],[48,206],[56,208]],LZW=[96,646],LZE=[330,646],LZ_SC=.40; /* Laozi's feet on the knoll, where he wades in, where he walks off; draw scale of the 320 x 256 px pose cells */
const SHPS=[[318,224],[318,226],[332,257]]; /* shell feet on the ledge of each back painting; its tap rectangle is 60 x 58 around it (shellRect) */
const shp=s=>SHPS[Math.min(s.st,2)],lzp=s=>LZPS[Math.min(s.st,2)],shellRect=s=>{const p=shp(s);return[p[0]-30,p[1]-54,60,58]};
const SPH=34; /* the spring's hold zone: half side around its cell centre */
const ARTP=[[180,628],[GX+6*CS+22,GY+5*CS+28],[GX+5*CS+22,GY+8*CS+8]]; /* where each stage's artifact shows (slips, river stone, bell) */
const STOUT=[2.2,2.2,3]; /* outro length by stage, s */
/* tight rects [x,y,w,h] px of each object INSIDE its own 256 px cell of the sprite sheet "sp" (4 x 3 cells, one object per cell, order SPN); game size = GS */
const R={stone:[34,84,92,72],bedrock:[34,94,92,62],clay:[36,78,88,78],seed:[64,82,32,74],boulder:[0,6,160,150],shell:[40,78,80,78],spring:[26,66,108,90],slips:[18,52,124,104],riverstone:[28,76,104,80],bell:[52,58,56,98]};
const GS={stone:[46,36],bedrock:[46,31],clay:[44,39],seed:[16,37],boulder:[80,75],shell:[40,39],spring:[54,45],slips:[62,52],riverstone:[52,40],bell:[28,49]}; /* game size (w,h) in units */
const SC=160,SPN=["stone","bedrock","clay","seed","boulder","shell","spring","slips","riverstone","bell"]; /* cell order on the sheet (row by row) */
const GOLD=0xF5C66A,LEAD=0x100B15,JADE=0x4F7E3E,SOFT=0xE8C873;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
/* cell types */
const SO=0,OP=1,FD=2,ST=3,BD=4,CL=5,BO=6,SP=7,SF=8; /* soil, open channel, dry terrace, loose stone, bedrock, clay, boulder, spring, seed field */
const CHT={"#":SO,".":OP,T:FD,S:ST,B:BD,C:CL,X:BO,W:SP,F:SF,p:OP};
/* the three stage maps, row by row (# soil . channel T terrace S stone B bedrock C clay X boulder W spring F bare field p pool cell) */
const MAPS=[
 ["W######",".......","#B####.","TTTTTTT","SB##B##","TTTTTTT","#B##B#C","TTTTTTT","##S#B##"],
 ["W######",".......","SB##B#S","TTTTT#.","#S#B#B.",".......",".B#B#B#","......F","B#B#B#B"],
 ["Wpppppp","ppppppp","ppppppp","ppppppp","ppppppp","ppppppp","SBBXBB#","S##.###","TTTTTTT"]];
const GATES=[[[0,4]],[[0,2],[6,2]],[]],SIDE=[[0,6],[0,7]]; /* stones that auto lifts; the side channel of Stage III (auto hook s.autoSide) */
const cxo=c=>GX+c*CS+CS/2,cyo=r=>GY+r*CS+CS/2,ci=(c,r)=>r*GC+c;
const solid=t=>t===SO||t===ST||t===BD||t===CL||t===BO;
const snd=n=>{if(typeof sfx==="function")try{sfx("wa_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.wa_lift){Object.assign(SFX,{
  wa_lift:()=>{aNoise(.28,{type:"bandpass",f:500,to:1000,q:.8,a:.04,v:.05});aTone(AN(-12),.12,{to:AN(-17),v:.04,type:"triangle",lp:600})},
  wa_clank:()=>{aTone(AN(-14),.2,{v:.05,type:"square",lp:520});aNoise(.06,{type:"highpass",f:2400,q:.6,v:.03})},
  wa_clay:()=>{aNoise(.4,{type:"lowpass",f:520,to:180,q:.5,a:.05,v:.06});aTone(AN(-19),.3,{to:AN(-24),v:.05,type:"triangle",lp:400})},
  wa_field:()=>aArp([12,16,19],.07,{d:.55,v:.04,lp:3200}),
  wa_root:()=>aArp([7,12,16,19],.09,{d:.8,v:.045,lp:3000}),
  wa_roll:()=>{aNoise(1.8,{type:"lowpass",f:260,to:90,q:.6,a:.3,v:.11});aTone(AN(-31),1.5,{v:.06,type:"triangle",lp:200});aNoise(1.3,{type:"bandpass",f:700,to:1900,q:.4,a:.5,v:.05,at:.9})},
  wa_creak:()=>aTone(AN(-26),.5,{to:AN(-28),v:.04,type:"triangle",lp:300}),
  wa_flow:()=>aNoise(.95,{type:"bandpass",f:900,to:1300,q:.5,a:.3,v:.011}),
  wa_flow2:()=>aNoise(.95,{type:"bandpass",f:800,to:1500,q:.5,a:.3,v:.02}),
  wa_tap:()=>aTone(AN(-5),.05,{v:.02,type:"triangle",lp:900}),
  wa_hold:()=>aTone(AN(-2),.18,{to:AN(5),v:.03,type:"triangle",lp:1600}),
  wa_reset:()=>aTone(AN(12),.28,{to:AN(7),v:.035,type:"triangle",lp:2200}),
  wa_done:()=>aArp([0,7,12,16],.1,{d:1,v:.05,lp:2800}),
  wa_bell:()=>{aTone(AN(-17),2,{v:.06,type:"triangle",lp:900});aTone(AN(-16.6),1.6,{v:.035,type:"triangle",lp:700});aTone(AN(-17)*2.37,1.1,{v:.02,lp:1400})}});
  if(typeof GAP!=="undefined"){GAP.wa_flow=.9;GAP.wa_flow2=.9;GAP.wa_tap=.05;GAP.wa_field=.35;GAP.wa_lift=.08;GAP.wa_clank=.08}}

/* ---------- rules ---------- */
/* load a stage layout into the state (also used by the reset shell): cells, water, clay, seed, pool; counters are not touched */
function loadMap(s,n){const M=MAPS[n],t=new Uint8Array(N);s.pool=[];s.sp=0;s.bi=-1;
  for(let r=0;r<GR;r++)for(let c=0;c<GC;c++){const ch=M[r].charAt(c),i=ci(c,r);t[i]=CHT[ch];if(ch==="p")s.pool.push(i);if(ch==="W")s.sp=i;if(ch==="X")s.bi=i}
  s.m=t;s.wet=new Uint8Array(N);s.wt=new Float32Array(N);s.cl=new Float32Array(N);s.rest=new Uint8Array(N);s.wet[s.sp]=1;s.acc=0;s.simT=0;s.fullT=0;s.bo=null;s.fast=false;s.fastT=0;s.flowT=0;s.chT=0;
  s.sd={i:s.sp,h:1,w:0,vis:new Uint8Array(N),root:-1,t:0};s.sd.vis[s.sp]=1;s.mv=(s.mv||0)+1;s.ver=(s.ver||0)+1;s.out=null;s.cur={c:s.sp%GC,r:0};s.wk=s.rs?WAKE[1]:WAKE[0];s.rs=0}
function setStage(s,n){s.st=n;s.stT=0;s.stBed=0;loadMap(s,n)}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
const tryOnce=()=>{if(typeof miniTry==="function")miniTry()};
/* THE STONE LIFT (the Level III boss round copies this control): a tap on a loose stone lifts it and counts one lift; the cell opens */
function liftStone(s,i){if(s.m[i]!==ST)return false;s.m[i]=OP;s.mv++;s.lifts++;s.lf[s.st]++;s.fx.push(["lift",i]);snd("lift");return true}
/* a tap or A on bedrock or on the boulder: it only clanks, and counts */
function clank(s,i){s.bedrock++;s.stBed++;if(s.stBed%3===0)tryOnce();s.fx.push(["clank",i]);snd("clank")}
function actCell(s,i){const t=s.m[i];if(t===ST)liftStone(s,i);else if(t===BD||t===BO)clank(s,i);else{s.fx.push(["tap",i]);snd("tap")}}
/* a screen tap: the reset shell, or the cell under the finger */
function tapAt(s,x,y){const SHH=shellRect(s);if(x>=SHH[0]&&x<SHH[0]+SHH[2]&&y>=SHH[1]&&y<SHH[1]+SHH[3]){resetStage(s);return}
  if(x<GX||x>=GX+GC*CS||y<GY||y>=GY+GR*CS)return;actCell(s,ci(((x-GX)/CS)|0,((y-GY)/CS)|0))}
/* the reset shell: the stage layout starts again; lifts, lf and bedrock stay (a reset never clears the counts) */
function resetStage(s){s.rs=1;loadMap(s,s.st);s.resets++;s.fx.push(["reset",0]);snd("reset");tryOnce()}
/* true when the grid cell under p is a stone, bedrock, clay or the boulder (a press there is a tap, not a wait) */
function cellObstacle(s,p){if(p.x<GX||p.x>=GX+GC*CS||p.y<GY||p.y>=GY+GR*CS)return false;const t=s.m[ci(((p.x-GX)/CS)|0,((p.y-GY)/CS)|0)];return t===ST||t===BD||t===CL||t===BO}
const inSpring=(s,p)=>p&&Math.abs(p.x-cxo(s.sp%GC))<=SPH&&Math.abs(p.y-cyo((s.sp/GC)|0))<=SPH+4;
function moveCur(s,dc,dr){s.pad=true;s.cur.c=cl(s.cur.c+dc,0,GC-1);s.cur.r=cl(s.cur.r+dr,0,GR-1)}
/* one water step: compute full runs and resting cells, then every wet cell spreads down first, else sideways when held up */
function simTick(s){const m=s.m,w=s.wet,nw=s.nw||(s.nw=new Uint8Array(N)),full=s.full||(s.full=new Uint8Array(N)),rest=s.rest;nw.set(w);
  for(let r=0;r<GR;r++){let c=0;while(c<GC){if(solid(m[r*GC+c])){c++;continue}let e=c,all=1;while(e<GC&&!solid(m[r*GC+e])){if(!w[r*GC+e])all=0;e++}for(let k=c;k<e;k++)full[r*GC+k]=all;c=e}}
  rest.fill(0);for(let r=GR-1;r>=0;r--)for(let c=0;c<GC;c++){const i=r*GC+c;if(!w[i])continue;const b=r===GR-1?-1:i+GC;rest[i]=(b<0||solid(m[b])||(w[b]&&full[b]))?1:0}
  for(let i=0;i<N;i++){if(!w[i])continue;const r=(i/GC)|0,c=i%GC,b=r===GR-1?-1:i+GC;
    if(b>=0&&!solid(m[b])&&!w[b]){nw[b]=1;continue}
    if(!rest[i])continue;const grounded=b<0||solid(m[b]);
    for(let d=-1;d<=1;d+=2){const cc=c+d;if(cc<0||cc>=GC)continue;const n=i+d;if(solid(m[n])||w[n])continue;
      if(!grounded){const nb=r===GR-1?-1:n+GC;if(nb>=0&&!solid(m[nb])&&!w[nb])continue}nw[n]=1}}
  for(let i=0;i<N;i++)if(nw[i]&&!w[i]){w[i]=1;s.wt[i]=0;const t=m[i];if(t===FD&&s.chT<=0){s.chT=.45;snd("field")}if(t===FD||t===SF)s.fx.push(["field",i])}}
/* Stage II: the seed floats on the water. It moves each step into a wet, unvisited cell: on in its heading, else down, else back the other way, else up; it waits while its heading is open and the water is still coming (so a branch it floats past does not catch it). On the bare field it roots. */
function seedMove(s){const sd=s.sd;if(sd.root>=0)return;const i=sd.i,r=(i/GC)|0,c=i%GC,h=sd.h,cand=[];
  if(c+h>=0&&c+h<GC)cand.push(i+h,h);if(r<GR-1)cand.push(i+GC,0);if(c-h>=0&&c-h<GC)cand.push(i-h,-h);if(r>0)cand.push(i-GC,0);
  for(let k=0;k<cand.length;k+=2){const n=cand[k];if(k===0&&sd.w<3&&!s.wet[n]&&!sd.vis[n]&&!solid(s.m[n])){sd.w++;return} /* its heading is open: it waits up to 3 steps for the water to come on */
    if(s.wet[n]&&!sd.vis[n]&&!solid(s.m[n])){sd.i=n;sd.w=0;sd.vis[n]=1;if(cand[k+1])sd.h=cand[k+1];if(s.m[n]===SF){sd.root=n;sd.t=0;s.fx.push(["root",n]);snd("root")}return}}}
function allWet(s){for(let i=0;i<N;i++)if(s.m[i]===FD&&!s.wet[i])return false;return s.st!==1||s.sd.root>=0}
function neighbourWet(s,i){const r=(i/GC)|0,c=i%GC;return(c>0&&s.wet[i-1])||(c<GC-1&&s.wet[i+1])||(r>0&&s.wet[i-GC])||(r<GR-1&&s.wet[i+GC])}
/* the world for one step: time runs x2.5 while the spring is held; the spring wakes (WAKE: 2 s at a stage start, .8 s after a reset: no water moves before that); water steps every .4 s; clay wears; the pool, the boulder, the seed */
function stepWorld(s,dt){const sd=dt*(s.fast?FASTK:1);if(s.wk>0){s.wk-=sd;if(s.wk>0)return}s.simT+=sd;s.acc+=sd;s.chT=Math.max(0,s.chT-sd);
  while(s.acc>=TICK){s.acc-=TICK;simTick(s);if(s.st===1&&!s.out)seedMove(s)}
  for(let i=0;i<N;i++){if(s.wet[i])s.wt[i]+=sd;if(s.m[i]===CL&&neighbourWet(s,i)){s.cl[i]+=sd;if(s.cl[i]>=CLAYT){s.m[i]=OP;s.mv++;s.fx.push(["clay",i]);snd("clay")}}}
  if(s.st===1&&s.sd.root>=0)s.sd.t+=dt;
  if(s.pool.length&&!s.bo){let f=true;for(const p of s.pool)if(!s.wet[p]){f=false;break}if(f){if(s.fullT===0)snd("creak");s.fullT+=sd;if(s.fullT>=FULLT){s.bo={t:0,open:false};s.fx.push(["tilt",s.bi])}}}
  if(s.bo){s.bo.t+=sd;if(!s.bo.open&&s.bo.t>=TILT){s.bo.open=true;s.m[s.bi]=OP;s.mv++;s.fx.push(["roll",s.bi]);snd("roll")}}
  s.flowT+=dt;if(s.flowT>=.95){s.flowT=0;let n=0;for(let i=0;i<N;i++)n+=s.wet[i];if(n>1)snd(n>16?"flow2":"flow")}}
function extraOf(s){if(!s.lf)return Math.max(0,(s.lifts||0)-3);let e=0;for(let i=0;i<3;i++)e+=Math.max(0,(s.lf[i]||0)-FEW[i]);return e}
/* outro: the stage's artifact shows; the last one returns "win" */
function stepOut(s,dt){const o=s.out;o.t+=dt;if(s.st===2&&!o.b&&o.t>=.4){o.b=1;snd("bell")}if(o.t>=STOUT[s.st]){if(s.st<2){goStage(s,s.st+1);return}return"win"}}

PAINT.game({id:"water",who:"laozi",land:"l3",title:"Be Water",
  setup:["Water never argues with a rock. It goes around, or it waits, and it wins anyway.","Help it along. Don’t push."],
  how:"Tap loose stones to lift them, as few as you can. Leave the bedrock alone. Hold to wait.",
  goal:"Water every field, lifting as few stones as you can.",
  ctl:"Tap a stone to lift it; hold the spring to wait (arrows, Z lifts, hold X waits).",
  stages:["The Terraces","Carried","The Gorge"],
  lines:[null,"The water can carry what you can’t. Just open the way.","Even that boulder. Give the water somewhere to go, and wait."],
  win:"You hardly did anything. That’s the best praise I know.",
  walk:["Take the slips. Five thousand words, and most of them say: do less.","Take the stone. The river spent a hundred years on it.","Take the bell. The story goes that I rode west on a buffalo and never came back."],
  fl:["The water found its way.","You let the water do most of the work.","You hardly touched a thing, and every field is green."],
  flNext:["Lift fewer stones. Let the water work.","Leave the bedrock alone."],
  art:ART,
  init(s){Object.assign(s,{lifts:0,lf:[0,0,0],bedrock:0,resets:0,seed:7919,fx:[],pad:false,aT:-9,ver:0,mv:0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    /* input first: taps, A, arrows, then the hold (spring or B) */
    const dn=inp.down;if(!dn){s.hd=0;s.hdOk=null}else if(s.hdOk===null||s.hdOk===undefined){s.hdOk=!cellObstacle(s,dn)} /* a press that starts on a stone, bedrock, clay or the boulder never waits */
    if(!s.out){for(const tp of inp.taps||[])tapAt(s,tp.x,tp.y);
      if(inp.lTap)moveCur(s,-1,0);if(inp.rTap)moveCur(s,1,0);if(inp.uTap)moveCur(s,0,-1);if(inp.dTap)moveCur(s,0,1);
      if(inp.aTap){s.pad=true;actCell(s,ci(s.cur.c,s.cur.r))}}
    if(dn&&s.hdOk&&dn.x>=GX&&dn.x<GX+GC*CS&&dn.y>=GY&&dn.y<GY+GR*CS)s.hd=(s.hd||0)+dt;
    const hold=!s.out&&!!(inp.b||inSpring(s,inp.down)||(s.hd||0)>=.25); /* wait: B, the spring, or a press of .25 s on any other cell of the hill */if(hold&&!s.fast)snd("hold");s.fast=hold;if(hold)s.fastT+=dt;
    stepWorld(s,dt);
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}
    else if(allWet(s)){s.out={k:"out",t:0};s.fast=false;snd("done");s.fx.push(["done",0])}},
  rate(s){const e=extraOf(s),b=s.bedrock||0;return e===0&&b===0?3:e<=3&&b<=2?2:1},
  /* auto: lifts the gate stones (one every half second), then waits with B held (time x2.5); s.autoSide makes Stage III use its side channel */
  auto(s,inp){if(s.out)return;const g=s.st===2&&s.autoSide?SIDE:GATES[s.st];
    if(s.t-s.aT>.5)for(const p of g){const i=ci(p[0],p[1]);if(s.m[i]===ST){s.aT=s.t;P.autoTap(inp,cxo(p[0]),cyo(p[1]));return}}
    inp.b=true},

  /* ---------- view ---------- */
  build(s){const V={T:{},stg:null,bst:-1,bver:-1,pt:0,la:{},sq:{},pool:{}};s.V=V;
    const keys=["back1","back2","back3"].filter(k=>P.tex(k));V.scene=P.scene({land:"l3",layers:(keys.length?keys:["back1"]).map(k=>({key:k,depth:.15,alpha:0})),fallback:{sky:["#cfe0d8","#f3e6c6"]}});
    V.lay={};for(const L of V.scene.layers){const n=L.node,cv=COVERS[Math.max(0,+L.key.slice(4)-1)]||COVERS[0];if(n){n.width=cv[0];n.height=cv[1];n.x=cv[2];n.y=cv[3]}V.lay[L.key]=L}
    V.fb=[0,1,2].map(i=>P.sprite(P.make("wa-back"+i,360,780,(c,w,h)=>paintBack(c,w,h,i)),{x:W/2,y:H/2,w:W,h:H,parent:P.world,z:-900,alpha:0}));
    V.grade=P.grade&&P.grade("l3");P.vignette&&P.vignette({strength:.3});V.bloom=P.bloom&&P.bloom({strength:.32});
    V.key=P.light({x:300,y:90,r:300,color:SOFT,intensity:.26,flicker:.15});
    V.mist=P.particles&&P.particles("mist",{x:-20,y:120,w:W+40,h:560,parent:P.over,rate:1.1});
    V.figs=new PIXI.Container();V.figs.zIndex=50;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    V.lz=laozi(V);V.shell=spr(V,"shell",{x:shp(s)[0],y:shp(s)[1],ax:.5,ay:.95,parent:V.figs,z:30});V.shell.bx=V.shell.scale.x;V.shell.by=V.shell.scale.y;V.shL=P.light({x:shp(s)[0],y:shp(s)[1]-14,r:34,color:0xFFE6D0,intensity:.25});
    V.cur=new PIXI.Graphics();V.cur.zIndex=60;V.figs.addChild(V.cur);
    V.plate=P.sprite(P.tex("plate")||P.make("wa-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:390,ty:390,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,dt=cl((t-V.pt)/1000,0,.1);V.pt=t;
    if(V.bst!==s.st||V.bver!==s.ver)buildStage(s,V,V.bst!==s.st);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    backFade(s,V,V.old?k:1);
    if(V.bver===s.ver&&V.mv!==s.mv)drawBed(s,V);
    drawWater(s,V,t,rm);viewStage(s,V,t,dt,rm);viewLaozi(s,V,t,rm);viewMisc(s,V,t,dt,rm);
    for(const e of s.fx)fxEvent(s,V,e);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k,t)},
  release(){}});

/* ---------- view helpers ---------- */
function backId(st){return P.tex("back"+(st+1))?"back"+(st+1):P.tex("back1")?"back1":null}
/* the back painting of this stage (or its code stand-in) fades in as the stage changes; k = fade 0..1 */
function backFade(s,V,k){const cur=backId(s.st),pv=V.old?V.prevId:undefined,kk=V.old?k:1;
  for(const key in V.lay){const L=V.lay[key];if(L.node)L.node.alpha=Math.min(1,(cur===key?kk:0)+(V.old&&pv===key?1-kk:0))}
  V.fb.forEach((f,i)=>{f.alpha=Math.min(1,(!cur&&i===s.st?kk:0)+(V.old&&pv===null&&V.prevSt===i?1-kk:0))})}
function fxEvent(s,V,e){if(!P.burst)return;const k=e[0],i=e[1],x=cxo(i%GC),y=cyo((i/GC)|0);
  if(k==="lift"){P.burst(x,y+6,{preset:"dust",n:10,color:0xD8C8A8});P.pulse(x,y,{color:0xFFE9B0,r:34,dur:.4});V.la[i]=0}
  else if(k==="clank"){P.burst(x,y-4,{preset:"sparks",n:7,color:0xB8B8C4});P.pulse(x,y,{color:0xB8B8C4,r:30,dur:.3});V.sq[i]=0}
  else if(k==="clay"){P.burst(x,y,{preset:"dust",n:12,color:0xC98A5A});P.pulse(x,y,{color:0xE0A070,r:36,dur:.45})}
  else if(k==="field"){P.burst(x,y+6,{preset:"sparks",n:6,color:0x9AD060});if(!V.fpl||V.fpl<s.t-.3){V.fpl=s.t;P.pulse(x,y,{color:0x9AD060,r:40,dur:.5})}}
  else if(k==="root"){P.burst(x,y,{preset:"sparks",n:16,color:0xB8E070});P.pulse(x,y,{color:GOLD,r:50,dur:.7})}
  else if(k==="tap"){P.burst(x,y+8,{preset:"dust",n:3,color:0xCDBB9A})}
  else if(k==="tilt"){P.pulse(x,y,{color:0xBFD6E0,r:44,dur:.8})}
  else if(k==="roll"){P.burst(x,y+10,{preset:"dust",n:14,color:0xC8CCD2});P.pulse(x,y+20,{color:0xBFE0EE,r:70,dur:.9})}
  else if(k==="reset"){V.shq=0;P.pulse(shp(s)[0],shp(s)[1]-14,{color:0xFFE6D0,r:40,dur:.5});P.burst(shp(s)[0],shp(s)[1]-12,{preset:"dust",n:6,color:0xF0E0D0})}
  else if(k==="done"){P.pulse(W/2,600,{color:GOLD,r:90,dur:.9})}}
/* sprite from the sheet (game size = GS) or its code stand-in */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r&&P.tex("sp")?(()=>{const j=SPN.indexOf(n);return P.frameTex("sp",[r[0]+(j%4)*SC,r[1]+((j/4)|0)*SC,r[2],r[3]])})():null;if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const g=GS[n],sc=o.sc||1;return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:g[0]*sc,h:g[1]*sc,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint})}
/* Laozi on his buffalo: pose sheet frames (idle, nod, wadeA, wadeB), or a code buffalo with the toolkit's thinker on its back */
function laozi(V){const c=new PIXI.Container();c.zIndex=20;V.figs.addChild(c);const o={c,art:!!P.tex("lz"),pose:"idle",dir:1};
  if(o.art){o.f=P.frames({tex:"lz",cols:4,rows:1,count:4,anchor:[.5,.96],clips:{idle:[0,0],nod:[1,1],wadeA:[2,2],wadeB:[3,3]}},{x:0,y:0,scale:LZ_SC,parent:c});o.play=n=>o.f.play(n)}
  else{const g=new PIXI.Graphics();c.addChild(g);paintBuffalo(g);o.g=g;o.fig=P.figure({kind:"thinker",palette:{cloak:"#EDEADF",skin:"#E3CDB4",trim:"#9C9A88"},height:50},{x:-2,y:-58,scale:1,parent:c});o.play=n=>{o.fig.c.rotation=n==="nod"?.14:0}}
  o.sh=P.shadow&&P.shadow(c,{w:96,h:14,alpha:.35});c.position.set(LZPS[0][0],LZPS[0][1]);return o}
function paintBuffalo(g){const dk=0x3E3F48,md=0x565862;g.ellipse(0,-42,46,22).fill({color:dk});g.ellipse(-4,-50,40,14).fill({color:md,alpha:.55});
  for(const x of[-30,-14,16,32])g.roundRect(x-5,-30,10,30,3).fill({color:dk});g.roundRect(-46,-52,12,14,5).fill({color:dk});
  g.ellipse(46,-44,15,12).fill({color:dk});g.ellipse(52,-38,8,6).fill({color:0x6A6C78});
  g.moveTo(40,-54).quadraticCurveTo(26,-72,14,-62).stroke({width:4,color:0xB8AE98,cap:"round"});g.moveTo(52,-54).quadraticCurveTo(66,-70,74,-60).stroke({width:4,color:0xB8AE98,cap:"round"});
  g.circle(36,-30,3.5).fill({color:0xB07A2E});g.circle(36,-30,1.6).fill({color:0xF0C060})}
const WADE0=[.2,2.4]; /* outro seconds when Laozi leaves the knoll and wades in */
function lzXY(s,k,rm){ /* Laozi's feet: on the knoll; in Stage III's outro he wades in; in the bloom he walks off */
  const LZP=lzp(s);if(s.st<2||(!s.out&&!s.won))return[LZP[0],LZP[1],1,1];
  const t=s.won?STOUT[2]:s.out.t;
  if(rm){const al=t<1?1:t<1.2?1-(t-1)/.2:t<1.4?(t-1.2)/.2:1;return t>=1.2?[LZW[0],LZW[1],1,al]:[LZP[0],LZP[1],1,al]}
  const f=eio(cl((t-WADE0[0])/(WADE0[1]-WADE0[0]),0,1));
  if(!s.won)return[lerp(LZP[0],LZW[0],f),lerp(LZP[1],LZW[1],f)-(f>0&&f<1?30*Math.sin(Math.PI*f):0),1,1];
  const b=eio(cl(k||0,0,1));return[lerp(LZW[0],LZE[0],b),LZW[1]-8*b,lerp(1,.55,b),1]}
function viewLaozi(s,V,t,rm,k){const o=V.lz,p=lzXY(s,k,rm),walking=!rm&&s.st===2&&(s.won||(s.out&&s.out.t>WADE0[0]));
  const pose=walking?(Math.floor(t/260)%2?"wadeA":"wadeB"):(s.out&&s.st<2&&s.out.t>.5&&s.out.t<1.6?"nod":"idle");
  if(o.pose!==pose){o.pose=pose;o.play(pose)}
  o.c.position.set(p[0],p[1]+(walking?Math.sin(t/130)*1.5:0));o.c.scale.set(p[2]);o.c.alpha=p[3]}
function viewMisc(s,V,t,dt,rm){ /* shell squash after a reset, shell glow, pad cursor */
  const sh=V.shell,sp=shp(s);sh.position.set(sp[0],sp[1]);V.shL.set({x:sp[0],y:sp[1]-14});let sc=1;if(V.shq!==undefined&&!rm){V.shq+=dt;const k=cl(V.shq/.35,0,1);sc=1+.18*Math.sin(Math.PI*k)}sh.scale.set(sh.bx*sc,sh.by/sc*1);V.shL.set({intensity:.2+(V.shq!==undefined&&V.shq<.4?.35:0)+.08*(rm?0:Math.sin(t/700))});
  const g=V.cur;g.clear();if(s.pad&&!s.out){const x=GX+s.cur.c*CS,y=GY+s.cur.r*CS;g.roundRect(x+2,y+2,CS-4,CS-4,6).stroke({width:6,color:LEAD,alpha:.35});g.roundRect(x+2,y+2,CS-4,CS-4,6).stroke({width:3,color:GOLD,alpha:.95})}}
function buildStage(s,V,fade){if(fade){if(V.old)V.old.destroy({children:true});V.old=V.stg;V.prevId=V.bst<0?undefined:backId(V.bst);V.prevSt=V.bst}else if(V.stg){V.stg.destroy({children:true})}
  V.bst=s.st;V.bver=s.ver;V.mv=-1;if(V.ext)for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];V.la={};V.sq={};
  const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);const O=V.o={};
  V.bedCv=document.createElement("canvas");V.bedCv.width=GC*CS*2;V.bedCv.height=GR*CS*2;V.bedTex=PIXI.Texture.from(V.bedCv);O.bed=new PIXI.Sprite(V.bedTex);O.bed.position.set(GX,GY);O.bed.width=GC*CS;O.bed.height=GR*CS;O.bed.zIndex=1;C.addChild(O.bed);O.wg=new PIXI.Graphics();O.wg.zIndex=4;C.addChild(O.wg);V.wg=O.wg;
  O.sp={};O.tf={};const M=MAPS[s.st];
  for(let r=0;r<GR;r++)for(let c=0;c<GC;c++){const ch=M[r].charAt(c),i=ci(c,r),x=cxo(c),y=cyo(r),T=CHT[ch];
    if(T===ST)O.sp[i]=spr(V,"stone",{x,y:y+6,ax:.5,ay:.8,parent:C,z:6});
    else if(T===BD)O.sp[i]=spr(V,"bedrock",{x,y:y+2,ax:.5,ay:.55,parent:C,z:6});
    else if(T===CL)O.sp[i]=spr(V,"clay",{x,y:y+2,ax:.5,ay:.55,parent:C,z:6});
    else if(T===BO){O.sp[i]=spr(V,"boulder",{x,y:y+4,ax:.5,ay:.5,parent:C,z:7});O.bo=O.sp[i]}
    else if(T===SP){O.spring=spr(V,"spring",{x,y:y+4,ax:.5,ay:.6,parent:C,z:8});O.spring.bx=O.spring.scale.x;O.spring.by=O.spring.scale.y;O.spL=P.light({x,y:y+6,r:40,color:0xBFE6EE,intensity:.3});V.ext.push(O.spL)}
    else if(T===FD||T===SF){O.tf[i]=[0,1,2].map(j=>{const q=P.sprite(P.make("wa-tuft"+((i+j)%3),48,56,(c,w,h)=>paintTuft(c,w,h,(i+j)%3)),{x:x-12+j*12,y:y+CS-5,ax:.5,ay:1,w:20,h:26,parent:C,z:5,alpha:0});q.px=x-12+j*12+(j%2?2:-2);return q})}}
  for(const k in O.sp){const q=O.sp[k];q.bx=q.scale.x;q.by=q.scale.y}
  if(s.st===1){O.seed=spr(V,"seed",{x:0,y:0,parent:C,z:9});O.seedL=P.light({r:26,color:0xFFE9A0,intensity:.4});V.ext.push(O.seedL);V.sx=cxo(s.sp%GC);V.sy=cyo((s.sp/GC)|0)}
  O.art=spr(V,["slips","riverstone","bell"][s.st],{x:ARTP[s.st][0],y:ARTP[s.st][1],parent:C,z:12,alpha:0});O.artL=P.light({x:ARTP[s.st][0],y:ARTP[s.st][1],r:44,color:GOLD,intensity:0});V.ext.push(O.artL);
  V.brol=0;drawBed(s,V)}
const hashC=(c,r,k)=>{let h=(Math.imul(c+1,374761393)+Math.imul(r+1,668265263)+Math.imul(k+1,2147483629))|0;h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0};
const rngN=sd=>()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^(sd>>>15),1|sd);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const rgba=(c,a)=>"rgba("+(c>>16&255)+","+(c>>8&255)+","+(c&255)+","+a+")";
/* cell kinds: 0 soil, 1 channel bed (also under stones, bedrock, clay, boulder, spring), 2 dry terrace, 3 field; palette [top, bottom] of the slab-wide gradient */
const BKIND=t=>t===SO?0:t===FD?2:t===SF?3:1,BPAL=[[0x98774F,0x7C5D3E],[0x624A34,0x45321F],[0xD6BC85,0xC1A36B],[0xDAC594,0xC5AA76]];
/* the whole bed is one small canvas painted again when a stone is lifted: soft base gradient, mottling, speckles and strokes, soft edges only where two kinds meet */
function drawBed(s,V){V.mv=s.mv;const cv=V.bedCv;if(!cv)return;const x=cv.getContext("2d"),K=2,Wd=GC*CS,Ht=GR*CS;x.setTransform(K,0,0,K,0,0);x.clearRect(0,0,Wd,Ht);
  const kd=(c,r)=>c<0||c>=GC||r<0||r>=GR?-1:BKIND(s.m[ci(c,r)]);
  const grad=(x0,y0,x1,y1,col,a0)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,rgba(col,a0));g.addColorStop(1,rgba(col,0));return g};
  for(let r=0;r<GR;r++)for(let c=0;c<GC;c++){const k=kd(c,r),px=c*CS,py=r*CS,pal=BPAL[k],v=hashC(c,r,k)%3,rn=rngN(hashC(c,r,k*3+v));
    x.save();x.beginPath();x.rect(px,py,CS,CS);x.clip();
    const g=x.createLinearGradient(0,py,0,py+CS);g.addColorStop(0,rgba(lerpC(pal[0],pal[1],r/GR),1));g.addColorStop(1,rgba(lerpC(pal[0],pal[1],(r+1)/GR),1));x.fillStyle=g;x.fillRect(px,py,CS,CS);
    for(let j=0;j<2;j++){const bx=px+14+rn()*16,by=py+14+rn()*16,br=11+rn()*5,lt=j===0,col=lt?pal[0]:0x1A0F08,gg=x.createRadialGradient(bx,by,0,bx,by,br);gg.addColorStop(0,rgba(col,lt?.16:.1));gg.addColorStop(1,rgba(col,0));x.fillStyle=gg;x.fillRect(bx-br,by-br,br*2,br*2)}
    const n=30+((rn()*30)|0);for(let j=0;j<n;j++){const sx=px+2+rn()*(CS-4),sy=py+2+rn()*(CS-4),tone=rn(),col=tone<.4?0x2A190C:tone<.75?pal[0]:0xFFF2D0,al=.07+rn()*.14;
      if(rn()<.45){x.strokeStyle=rgba(col,al);x.lineWidth=.9+rn()*.9;x.lineCap="round";x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+(rn()-.5)*7,sy+(rn()-.2)*3);x.stroke()}
      else{x.fillStyle=rgba(col,al);x.beginPath();x.ellipse(sx,sy,.8+rn()*1.6,.6+rn()*1.1,rn()*3,0,6.3);x.fill()}}
    const up=kd(c,r-1),dn=kd(c,r+1),lf=kd(c-1,r),rt=kd(c+1,r);
    if(k===0){if(up!==0&&up!==-1){x.fillStyle=grad(0,py,0,py+5,0xE6CB98,.45);x.fillRect(px,py,CS,5)}
      if(dn!==0&&dn!==-1){x.fillStyle=grad(0,py+CS,0,py+CS-9,0x120A04,.38);x.fillRect(px,py+CS-9,CS,9)}
      if(lf!==0&&lf!==-1){x.fillStyle=grad(px,0,px+5,0,0x120A04,.2);x.fillRect(px,py,5,CS)}
      if(rt!==0&&rt!==-1){x.fillStyle=grad(px+CS,0,px+CS-5,0,0x120A04,.2);x.fillRect(px+CS-5,py,5,CS)}}
    else if(k===1){if(up!==1&&up!==-1){x.fillStyle=grad(0,py,0,py+11,0x0C0602,.5);x.fillRect(px,py,CS,11)}
      if(dn!==1&&dn!==-1){x.fillStyle=grad(0,py+CS,0,py+CS-5,0xC8AA7A,.3);x.fillRect(px,py+CS-5,CS,5)}
      if(lf!==1&&lf!==-1){x.fillStyle=grad(px,0,px+7,0,0x0C0602,.32);x.fillRect(px,py,7,CS)}
      if(rt!==1&&rt!==-1){x.fillStyle=grad(px+CS,0,px+CS-7,0,0x0C0602,.32);x.fillRect(px+CS-7,py,7,CS)}}
    else{if(up!==k&&up!==-1){x.fillStyle=grad(0,py,0,py+4,0xFFF0CC,.4);x.fillRect(px,py,CS,4)}
      if(dn!==k&&dn!==-1){x.fillStyle=grad(0,py+CS,0,py+CS-8,0x4A3418,.3);x.fillRect(px,py+CS-8,CS,8)}
      if(lf!==k&&lf!==-1){x.fillStyle=grad(px,0,px+4,0,0x4A3418,.16);x.fillRect(px,py,4,CS)}
      if(rt!==k&&rt!==-1){x.fillStyle=grad(px+CS,0,px+CS-4,0,0x4A3418,.16);x.fillRect(px+CS-4,py,4,CS)}
      if(k===3){const mx=px+22,my=py+CS-12,gg=x.createRadialGradient(mx,my,0,mx,my,16);gg.addColorStop(0,rgba(0x5A4026,.4));gg.addColorStop(1,rgba(0x5A4026,0));x.save();x.translate(mx,my);x.scale(1,.42);x.translate(-mx,-my);x.fillStyle=gg;x.fillRect(mx-16,my-16,32,32);x.restore()}}
    x.restore()}
  const e=(x0,y0,x1,y1,rx,ry,rw,rh,a)=>{x.fillStyle=grad(x0,y0,x1,y1,0x1A0E06,a);x.fillRect(rx,ry,rw,rh)};
  e(0,0,0,16,0,0,Wd,16,.42);e(0,Ht,0,Ht-12,0,Ht-12,Wd,12,.3);e(0,0,12,0,0,0,12,Ht,.32);e(Wd,0,Wd-12,0,Wd-12,0,12,Ht,.32);
  V.bedTex.source.update()}
/* the water: soft gradient (light at the surface, deeper below), alpha .85 so the bed shows a little; a feathered ribbon where it falls, foam where it lands */
const WTOP=0x92D6D3,WDEEP=0x2C7890;
function standing(s,i){const r=(i/GC)|0,t=s.m[i];return!!s.wet[i]&&t!==SP&&t!==FD&&t!==SF&&!(!s.rest[i]&&r<GR-1&&!solid(s.m[i+GC]))}
function drawWater(s,V,t,rm){const g=V.wg;if(!g)return;g.clear();const WA=.85,WO=0;const m=s.m,w=s.wet,fast=s.fast&&!rm,H4=CS/4; /* each rect carries .85 so the bed shows a little */
  for(let r=0;r<GR;r++)for(let c=0;c<GC;c++){const i=ci(c,r);if(!w[i])continue;const ty=m[i];if(ty===SP)continue;const x=GX+c*CS,y=GY+r*CS,a=Math.min(1,s.wt[i]/.4);
    if(ty===FD||ty===SF){const y0=y+CS*.5;for(let k=0;k<3;k++)g.rect(x,y0+k*CS/6,CS+WO,CS/6+WO).fill({color:lerpC(0x9AD6D0,0x6BB0B4,k/2),alpha:a*WA});
      g.rect(x,y0,CS,3).fill({color:0xEAF8F4,alpha:.45*a});g.rect(x,y0+3,CS,3).fill({color:0xEAF8F4,alpha:.18*a});
      const o=rm?0:(t/(fast?18:50)+i*11)%(CS-8);g.ellipse(x+4+o,y0+8,3,.8).fill({color:0xFFFFFF,alpha:.4*a});continue}
    const fall=!s.rest[i]&&r<GR-1&&!solid(m[i+GC]);
    if(fall){const cx=x+CS/2,ph=rm?0:t/(fast?14:40);
      g.rect(cx-11,y,22,CS).fill({color:0xA8DEDC,alpha:.1*a});g.rect(cx-10,y,20,CS).fill({color:0xA8DEDC,alpha:.14*a});g.rect(cx-8,y,16,CS).fill({color:0xA8DEDC,alpha:.22*a});g.rect(cx-6,y,12,CS).fill({color:0xB6E6E3,alpha:.32*a});g.rect(cx-4,y,8,CS).fill({color:0xC8EEEB,alpha:.4*a});
      for(let k=0;k<2;k++){g.moveTo(cx+(k?3:-3)+Math.sin((y+ph*3+k*9)/9)*1.2,y);for(let q=1;q<=4;q++)g.lineTo(cx+(k?3:-3)+Math.sin((y+q*H4+ph*3+k*9)/9)*1.2,y+q*H4);g.stroke({width:1.6,color:0xF4FFFF,alpha:(k?.2:.28)*a})}
      if(r<GR-1&&standing(s,i+GC)){for(let k=0;k<6;k++){const fx=cx+(k-2.5)*3.4+(rm?0:Math.sin(t/110+k*2+i)*1.6),fy=y+CS-1-(rm?1:Math.abs(Math.sin(t/160+k*1.7))*3);g.circle(fx,fy,1+(k%3)*.5).fill({color:0xF8FFFF,alpha:.7*a})}}
      continue}
    let d=0;for(let k=r-1;k>=0&&d<6&&standing(s,ci(c,k));k--)d++;
    const surf=!(r>0&&standing(s,i-GC));
    for(let k=0;k<4;k++)g.rect(x,y+k*H4,CS+WO,H4+WO).fill({color:lerpC(WTOP,WDEEP,cl((d+(k+.5)/4)/6,0,1)),alpha:a*WA});
    if(surf){g.rect(x,y,CS,3).fill({color:0xEEFBF8,alpha:.5*a});g.rect(x,y+3,CS,4).fill({color:0xEEFBF8,alpha:.2*a});
      for(let k=0;k<2;k++){const o=rm?k*17:((t/(fast?16:46)+i*13+k*21)%(CS-6)),gy=y+2.5+k*3.2;g.ellipse(x+3+o,gy,2.8,.8).fill({color:0xFFFFFF,alpha:.6*a})}}
    const wl=c===0||solid(m[i-1])&&!w[i-1],wr=c===GC-1||solid(m[i+1])&&!w[i+1];
    if(wl){g.rect(x,y,3,CS).fill({color:0x0C2A33,alpha:.16*a});g.rect(x+3,y,3,CS).fill({color:0x0C2A33,alpha:.07*a})}
    if(wr){g.rect(x+CS-3,y,3,CS).fill({color:0x0C2A33,alpha:.16*a});g.rect(x+CS-6,y,3,CS).fill({color:0x0C2A33,alpha:.07*a})}
    if(r<GR-1&&solid(m[i+GC])){g.rect(x,y+CS-3,CS,3).fill({color:0x0C2A33,alpha:.14*a})}}}
/* per-frame stage view: stones lifting, bedrock squash, clay slump, rice growing, seed, boulder, artifact */
function viewStage(s,V,t,dt,rm){const O=V.o;if(!O)return;const m=s.m;
  for(const key in O.sp){const i=+key,q=O.sp[key],ty=MAPS[s.st][(i/GC)|0].charAt(i%GC);
    if(ty==="S"){if(m[i]===ST){q.visible=true;q.alpha=1;q.position.y=cyo((i/GC)|0)+6}
      else{const a=V.la[i];if(a===undefined)q.visible=false;else{V.la[i]=a+dt;const k=cl(V.la[i]/.45,0,1);q.visible=k<1;q.alpha=1-k;q.position.y=cyo((i/GC)|0)+6-(rm?0:20*eo(k))}}}
    else if(ty==="B"){const a=V.sq[i];let sc=1;if(a!==undefined&&!rm){V.sq[i]=a+dt;const k=cl(V.sq[i]/.25,0,1);sc=1-.08*Math.sin(Math.PI*k)}q.scale.set(q.bx*sc,q.by*sc)}
    else if(ty==="C"){const wear=m[i]===CL?cl(s.cl[i]/CLAYT,0,1):1;q.visible=m[i]===CL;q.alpha=1-.25*wear;q.scale.set(q.bx*(1+.08*wear),q.by*(1-.45*wear));q.tint=wear>0?0xFFE4D0:0xFFFFFF}
    else if(ty==="X"){const bo=s.bo;q.visible=true;let rot=0,x=cxo(i%GC),y=cyo((i/GC)|0)+4,al=1;
      if(!bo){if(s.fullT>0&&!rm)rot=Math.sin(t/90)*.02*Math.min(1,s.fullT/FULLT)}
      else if(bo.t<TILT){const k=bo.t/TILT;rot=(rm?0:1)*.35*eo(k);x+=rm?0:6*k}
      else{const k=cl((bo.t-TILT)/ROLL,0,1);rot=rm?0:.35+k*12;y+=rm?0:k*k*250;x+=rm?0:6+k*14;al=rm?1-k:1-eo(Math.max(0,(k-.6)/.4))}
      q.rotation=rot;q.position.set(x,y);q.alpha=al;q.visible=al>.01}}
  for(const key in O.tf){const i=+key,a=O.tf[key],ty=m[i],isF=ty===SF;let g=0;
    if(isF){if(s.st===1&&s.sd.root===i)g=cl(s.sd.t/1.6,0,1)}else if(s.wet[i])g=cl((s.wt[i]-.3)/1.4,0,1);
    const sway=rm?0:Math.sin(t/700+i)*.07*(1+(s.won?1.5:0));
    a.forEach((q,j)=>{q.alpha=g>0?.95:0;q.height=(10+22*g)*(isF?1.25:1);q.width=(isF?22:18)*(.5+.5*g);q.rotation=sway*(j%2?-1:1)+(j-1)*.1;q.tint=lerpC(0xC9B67A,j===1?0x5A9A3A:0x6AAA46,g)})}
  if(O.spring){const sp=O.spring,ps=s.fast&&!rm?.04*Math.sin(t/70):0;sp.scale.set(sp.bx*(1+ps),sp.by*(1+ps));O.spL.set({intensity:s.fast?.75:.3,r:s.fast?64:40})}
  if(O.seed){const sd=s.sd,tx=cxo(sd.i%GC),ty=cyo((sd.i/GC)|0)+(sd.root>=0?6:4);V.sx+=(tx-V.sx)*Math.min(1,dt*7);V.sy+=(ty-V.sy)*Math.min(1,dt*7);
    const bob=sd.root>=0||rm?0:Math.sin(t/260)*2;O.seed.position.set(V.sx,V.sy+bob-(sd.root>=0?0:6));O.seed.rotation=rm||sd.root>=0?0:Math.sin(t/400)*.25;O.seed.alpha=sd.root>=0?Math.max(0,1-sd.t/1.2):1;
    O.seedL.set({x:V.sx,y:V.sy-6,intensity:sd.root>=0?.5*Math.max(0,1-sd.t/1.2):.5})}
  const a=O.art,o=s.out;if(o&&o.t>.2){const k=cl((o.t-.2)/.7,0,1),b=s.st===0?Math.sin(t/300)*2:0;a.alpha=k;a.position.set(ARTP[s.st][0],ARTP[s.st][1]-(rm?0:8*eo(k))+(rm?0:b));if(s.st===2&&!rm)a.rotation=Math.sin(t/110)*.3*Math.max(0,1-(o.t-.2)/2);O.artL.set({intensity:.55*k})}else{a.alpha=s.won?1:0;O.artL.set({intensity:s.won?.4:0})}}
function lerpC(a,b,k){const ar=a>>16&255,ag=a>>8&255,ab=a&255,br=b>>16&255,bg=b>>8&255,bb=b&255;return(Math.round(lerp(ar,br,k))<<16)|(Math.round(lerp(ag,bg,k))<<8)|Math.round(lerp(ab,bb,k))}
/* bloom 3.4 s: the river runs; terraces sway green with rice; the worn stone sits mid-stream; green motes rise; the buffalo walks off with Laozi.
   2 lanterns add light shafts, 3 add more motes. In the last second the plate fades in and holds (alpha 1 at once under Reduce Motion). */
function bloomView(s,V,k,t){const O=V.o,fl=s._fl||1,rm=P.rm||!!s.rm,T=3.4;if(!O)return;
  if(!V.bl){V.bl={stone:spr(V,"riverstone",{x:180,y:GY+8*CS+30,parent:V.stg,z:11,alpha:0}),mo:P.particles&&P.particles(Object.assign({},P.PRESETS.fireflies,{colors:[0xA8E070,0x8CCB5A,0xE0F59A],spawn:"bottom",angle:[-110,-70],speed:[10,26],life:[3,5],rate:3+3*fl}),{x:GX,y:420,w:GC*CS,h:240,parent:P.fx})};
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:250,y:-220,angle:16,count:5,length:900,width:80,color:GOLD,alpha:0})}
  const B=V.bl;B.stone.alpha=rm?1:cl(k*3,0,1);if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  viewLaozi(s,V,t||0,rm,k);V.plate.alpha=rm?1:cl((k-(T-1)/T)/(1/T),0,1)}
/* ---------- code stand-ins (used only when the art is missing) ---------- */
function paintTuft(c,w,h,v){c.lineCap="round";const S=[[[.3,.8,-.12],[.52,1,.04],[.72,.66,.16]],[[.34,.7,-.06],[.56,.95,.1]],[[.26,.6,-.16],[.46,.9,-.03],[.66,1,.08]]][v||0];
  for(const q of S){const x=q[0]*w;c.strokeStyle="rgba(255,255,255,"+(.82+.18*q[1])+")";c.lineWidth=4+q[1]*2;c.beginPath();c.moveTo(x,h-2);c.quadraticCurveTo(x+q[2]*w*.2,h*(1-q[1]*.55),x+q[2]*w,h*(1-q[1])+5);c.stroke()}}
function fbTex(n){const g=GS[n],w=g[0]*2,h=g[1]*2;return P.make("wa-fb-"+n,w,h,(c)=>{
  const lg=(a,b,y0,y1)=>{const q=c.createLinearGradient(0,y0==null?0:y0,0,y1==null?h:y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  const blob=(a,b)=>{c.fillStyle=lg(a,b);c.beginPath();c.moveTo(w*.08,h*.82);c.quadraticCurveTo(w*.02,h*.36,w*.3,h*.14);c.quadraticCurveTo(w*.62,h*.02,w*.88,h*.3);c.quadraticCurveTo(w*.99,h*.62,w*.9,h*.84);c.quadraticCurveTo(w*.5,h*.98,w*.08,h*.82);c.fill()};
  if(n==="stone"){blob("#d6cbb6","#7e725e");c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.ellipse(w*.38,h*.28,w*.18,h*.09,-.4,0,7);c.fill();c.fillStyle="rgba(60,50,40,.25)";c.fillRect(w*.18,h*.8,w*.64,h*.07)}
  else if(n==="bedrock"){c.fillStyle=lg("#5b6578","#262c38");c.beginPath();c.moveTo(w*.04,h*.9);c.lineTo(w*.1,h*.28);c.lineTo(w*.34,h*.1);c.lineTo(w*.8,h*.08);c.lineTo(w*.96,h*.34);c.lineTo(w*.94,h*.9);c.closePath();c.fill();c.strokeStyle="rgba(10,12,20,.55)";c.lineWidth=2;c.beginPath();c.moveTo(w*.3,h*.1);c.lineTo(w*.4,h*.5);c.lineTo(w*.3,h*.9);c.moveTo(w*.7,h*.1);c.lineTo(w*.62,h*.45);c.lineTo(w*.76,h*.9);c.stroke();c.fillStyle="rgba(255,255,255,.18)";c.fillRect(w*.12,h*.2,w*.7,3)}
  else if(n==="clay"){c.fillStyle=lg("#d98550","#8c4a26");c.beginPath();c.roundRect(w*.06,h*.1,w*.88,h*.82,w*.2);c.fill();c.strokeStyle="rgba(90,40,20,.35)";c.lineWidth=3;for(let i=0;i<3;i++){c.beginPath();c.moveTo(w*.25,h*(.3+i*.2));c.quadraticCurveTo(w*.5,h*(.22+i*.2),w*.75,h*(.3+i*.2));c.stroke()}}
  else if(n==="seed"){c.fillStyle=lg("#f2d58a","#b88a3c");c.beginPath();c.moveTo(w*.5,h*.02);c.quadraticCurveTo(w*.98,h*.5,w*.5,h*.98);c.quadraticCurveTo(w*.02,h*.5,w*.5,h*.02);c.fill()}
  else if(n==="boulder"){blob("#b0b0ba","#4c4c58");c.strokeStyle="rgba(30,30,40,.4)";c.lineWidth=3;c.beginPath();c.moveTo(w*.3,h*.2);c.lineTo(w*.42,h*.5);c.lineTo(w*.34,h*.8);c.stroke();c.fillStyle="rgba(255,255,255,.28)";c.beginPath();c.ellipse(w*.38,h*.25,w*.2,h*.1,-.4,0,7);c.fill()}
  else if(n==="shell"){c.fillStyle=lg("#fbf1e4","#d9b6a8");c.beginPath();c.ellipse(w*.5,h*.55,w*.4,h*.36,0,0,7);c.fill();c.strokeStyle="rgba(170,110,100,.55)";c.lineWidth=3;c.beginPath();c.arc(w*.55,h*.5,h*.2,0,5);c.stroke();c.beginPath();c.arc(w*.55,h*.5,h*.1,0,5);c.stroke()}
  else if(n==="spring"){c.fillStyle=lg("#9a9484","#4a463e");c.beginPath();c.moveTo(w*.06,h*.9);c.quadraticCurveTo(w*.04,h*.5,w*.3,h*.42);c.lineTo(w*.7,h*.42);c.quadraticCurveTo(w*.96,h*.5,w*.94,h*.9);c.closePath();c.fill();c.fillStyle="#2f2c26";c.fillRect(w*.42,h*.3,w*.16,h*.2);c.fillStyle="rgba(190,230,240,.85)";c.fillRect(w*.46,h*.46,w*.08,h*.5)}
  else if(n==="slips"){for(let i=0;i<7;i++){c.fillStyle=i%2?"#d8cf8a":"#c8c27a";c.save();c.translate(w*(.12+i*.11),h*.5);c.rotate(-.1+i*.03);c.fillRect(-5,-h*.4,11,h*.8);c.restore()}c.fillStyle="#6a4a2a";c.fillRect(w*.3,h*.2,5,h*.6);c.fillRect(w*.62,h*.2,5,h*.6)}
  else if(n==="riverstone"){c.fillStyle=lg("#efe9dc","#b4ab98");c.beginPath();c.ellipse(w*.5,h*.55,w*.46,h*.4,0,0,7);c.fill();c.strokeStyle="rgba(120,110,95,.3)";c.lineWidth=2;c.beginPath();c.ellipse(w*.5,h*.55,w*.28,h*.22,0,0,7);c.stroke()}
  else if(n==="bell"){c.fillStyle="#5a3a1e";c.fillRect(w*.38,h*.02,w*.24,h*.12);c.fillStyle=lg("#c99a52","#6a4a22");c.beginPath();c.moveTo(w*.3,h*.16);c.quadraticCurveTo(w*.14,h*.8,w*.06,h*.92);c.lineTo(w*.94,h*.92);c.quadraticCurveTo(w*.86,h*.8,w*.7,h*.16);c.closePath();c.fill();c.fillStyle="#3a2a14";c.beginPath();c.arc(w*.5,h*.94,w*.08,0,7);c.fill()}})}
/* the stand-in back painting of stage i: dawn mist sky, far mountains, the hillside slab, Laozi's knoll, the shell ledge, framing scenery (terraces, tilled rows, cliffs) */
function paintBack(c,w,h,st){const lg=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  c.fillStyle=lg(0,236,st===2?"#a9bcb6":"#c7dbd2","#f4e8c8");c.fillRect(0,0,w,240);
  let g=c.createRadialGradient(330,60,6,330,60,230);g.addColorStop(0,"rgba(255,240,196,.9)");g.addColorStop(.4,"rgba(255,226,160,.4)");g.addColorStop(1,"rgba(255,226,160,0)");c.fillStyle=g;c.fillRect(0,0,w,260);
  c.fillStyle="rgba(120,150,150,.55)";c.beginPath();c.moveTo(0,236);c.lineTo(0,170);c.quadraticCurveTo(50,110,110,160);c.quadraticCurveTo(150,120,200,150);c.quadraticCurveTo(260,96,320,150);c.lineTo(360,140);c.lineTo(360,236);c.fill();
  c.fillStyle="rgba(150,178,170,.7)";c.beginPath();c.moveTo(0,236);c.lineTo(0,200);c.quadraticCurveTo(80,170,150,204);c.quadraticCurveTo(230,170,360,210);c.lineTo(360,236);c.fill();
  c.fillStyle=lg(180,250,"rgba(255,250,235,0)","rgba(255,250,235,.7)");c.fillRect(0,180,w,70);
  c.fillStyle=lg(236,780,st===2?"#58664f":"#6f8f5a","#394a36");c.fillRect(0,236,w,544);
  if(st===0){for(let i=0;i<7;i++){c.fillStyle="rgba(150,190,100,"+(.25+i*.04)+")";c.beginPath();c.ellipse(-10,300+i*62,50+i*5,13,0,0,7);c.fill();c.beginPath();c.ellipse(370,320+i*62,50+i*5,13,0,0,7);c.fill()}}
  else if(st===1){c.strokeStyle="rgba(110,80,50,.4)";c.lineWidth=3;for(let i=0;i<14;i++){c.beginPath();c.moveTo(-4,300+i*30);c.lineTo(18,306+i*30);c.moveTo(342,300+i*30);c.lineTo(364,296+i*30);c.stroke()}}
  else{c.fillStyle=lg(110,780,"#3a4048","#242830");c.beginPath();c.moveTo(0,110);c.lineTo(20,200);c.lineTo(16,780);c.lineTo(0,780);c.fill();c.beginPath();c.moveTo(360,110);c.lineTo(340,200);c.lineTo(344,780);c.lineTo(360,780);c.fill()}
  c.fillStyle="#3b5a34";for(const x of[4,12,348,355]){c.fillRect(x,300,5,480);c.fillStyle="#527a44";for(let y=330;y<760;y+=48)c.fillRect(x-1,y,7,3);c.fillStyle="#3b5a34"}
  g=lg(248,664,"#b09068","#8a6c4a");c.fillStyle=g;c.fillRect(18,248,324,416);c.fillStyle="rgba(255,240,210,.2)";c.fillRect(18,248,324,10);c.fillStyle="rgba(40,26,14,.3)";c.fillRect(18,654,324,10);
  c.fillStyle=lg(214,250,"#9a8f78","#5c5646");c.beginPath();c.moveTo(10,214);c.lineTo(124,214);c.lineTo(112,250);c.lineTo(20,250);c.fill();c.fillStyle="#7c9a5c";c.fillRect(10,210,114,6);
  c.fillStyle=lg(206,232,"#a39a84","#5c5646");c.fillRect(290,206,56,26);c.fillStyle="#8aa66a";c.fillRect(290,203,56,5);
  c.fillStyle="rgba(240,248,244,.18)";c.fillRect(0,664,w,116)}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#d4e4da");g.addColorStop(.3,"#f2e6c6");g.addColorStop(.42,"#9db88a");g.addColorStop(1,"#3f5a3a");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="rgba(120,150,150,.5)";c.beginPath();c.moveTo(0,h*.3);c.quadraticCurveTo(w*.3,h*.18,w*.6,h*.28);c.quadraticCurveTo(w*.85,h*.2,w,h*.27);c.lineTo(w,h*.42);c.lineTo(0,h*.42);c.fill();
  for(let i=0;i<6;i++){c.fillStyle="rgba(120,170,80,"+(.35+i*.05)+")";c.beginPath();c.ellipse(w*.5,h*(.5+i*.08),w*(.5+i*.04),h*.03,0,0,7);c.fill()}
  c.strokeStyle="rgba(190,230,236,.9)";c.lineWidth=3;c.beginPath();c.moveTo(w*.7,h*.45);c.bezierCurveTo(w*.2,h*.55,w*.9,h*.7,w*.4,h*.9);c.stroke();c.fillStyle="#efe9dc";c.beginPath();c.ellipse(w*.58,h*.66,4,2.5,0,0,7);c.fill();
  c.fillStyle="#3a3a44";c.fillRect(w*.74,h*.4,7,3);c.fillStyle="#efe9dc";c.fillRect(w*.77,h*.385,2,3)}
})();
