/* Open Together (cages): Beauvoir, Level I. Plan 6, brief C.5 of examined-life-build-plan-6.md (Phase 50, painted).
   Art: see the ART map below; every sprite is drawn in code (fbTex) and sized by the constants below. Fixed camera, tight cover (FRAMES-l1.md).
   Rules: a key toggles its cage and every cage chained to it (open <-> shut). Tap a cage = preview (gold rings on every cage it turns, small lock
   marks for what each will become); tap it again = turn the key; tap bare ground = clear. A turn is ignored for .36 s after a turn (mash guard).
   Stage I: six cages in a ring (each key turns its cage and both ring neighbours), 3 random turns from all open; yours opens when all six are open; a book falls.
   Stage II: nine cages on a fixed planar graph (2-4 chains each), 5 random turns; a faint gold key hints a best cage after 25 s with no progress; a ring of keys.
   Stage III: four cages + a gate lock (3 random turns), then hold the rope: alone the gate rises to 10%; each freed person (19 in all) joins every .35 s
   of holding and lifts the cap; letting go stops the gate, never lowers it. Lanterns: ex = turns beyond the fewest over the three puzzles; 0 = 3, <=4 = 2. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back:"b3bf3704096f6afb9523a77861c559ce.webp",near:"2a767a62099a009ebe051a1390bc6b8d.webp",atl:"37b23eee0b851701c1b243009c8b7a88.webp",folk:"8d71803d8af648c046a650f2e2d8c565.webp",bv:"25baef4f85d5cce542acb7a87cbb1150.webp",
  walk:"722a3398001272ffef27395bfcc9f0e9.webp",plate:"323924b03342a42000871a5f04d18eec.webp"}; /* back = far + mid + play in one; folk = 6 cells 80 x 130 (man, woman x stand, cheer, pull); bv = Beauvoir 3 cells 96 x 240 (idle, idle B, nod) */
const COVER=[468,832,-54,-26]; /* tight cover: layer node w,h,x,y in units (FRAMES-l1.md) */
/* atlas rects [x,y,w,h] in px on the props sheet "atl" (placeholders until the art lands); drawn at scale .5 (game size = rect / 2) */
const R={"gate-l":[2,2,80,256],"gate-r":[84,2,80,256],"mine-open":[166,2,214,208],"mine-shut":[382,2,170,208],"cage-open":[554,2,131,144],"cage-shut":[687,2,94,144],tag:[783,2,168,122],
  lock:[953,2,96,112],keys:[1051,2,80,80],bird:[1133,2,60,61],rosary:[1195,2,72,48],book:[1269,2,60,45],
  rope:[0,0,20,520],glow:[0,0,128,128],folk:[0,0,70,112]}; /* the first twelve are rects on the props sheet "atl" (px, drawn at .5); rope, glow and the stand-in folk are code only (CODE) */
const CODE={rope:1,glow:1,folk:1};
const NAMES=["too loud","be pleasing","stay home","sit still","not for you","know your place"]; /* Stage I tags (text drawn in code on the blank tag) */
const RC=[180,523],RR=[118,96]; /* Stage I ring centre and radii (ellipse), "yours" at the centre */
const S2X=[70,180,290],S2Y=[450,532,614]; /* Stage II columns and rows of the nine cages */
const POS3=[[64,450],[128,495],[232,495],[296,450],[180,352]]; /* Stage III: four cages, then the gate lock (node 4) */
const ADJ=[[[5,1],[0,2],[1,3],[2,4],[3,5],[4,0]], /* Stage I ring */
  [[1,3],[0,2,4,3],[1,5],[0,6,4,1],[1,3,5,7],[2,4,8,7],[3,7],[6,8,4,5],[5,7]], /* Stage II planar graph: grid plus diagonals 1-3 and 5-7 */
  [[1,3,4],[0,2],[1,3],[2,0,4],[0,3]]]; /* Stage III: ring of four, lock linked to cages 0 and 3 */
const START=[3,5,3]; /* random turns from all open; the start is picked again until the search gives exactly this many fewest turns (or the graph's largest distance) */
const VP=.1178; /* gate rise per second with the whole crowd on the rope: 5 s from the last join (g is about .41 then) */
const HIT=30,THUMB=660,HINT_T=25,LOCK_T=.36,CAGE_W=47,CAGE_H=72,MINE=[85,104]; /* tap box half-size; thumb zone; hint wait s; key animation s; sprite sizes */
const GATE=[140,262,220,390],GATE_C=[180,326],ROPE=[180,352,640],HERO_H=66,BV=[318,412,98]; /* gate box x0,y0,x1,y1; centre; rope x,top y,bottom y; hero height; Beauvoir x,feet y,height */
const SLX=[26,52,78,104],SLY=[624,600,576],HOLD=[90,300,270,660]; /* crowd slots: x offsets from the rope (both sides) and row y; hold zone x0,y0,x1,y1 */
const BOOK=[180,467,212,580],KEYS=[180,540],ROSARY=[130,372]; /* book start and rest, key ring, rosary */
const CHEER=[40,80,120,160,200,240],CHEER_Y=412; /* Stage II: the six from Stage I stand by */
const GOLD=0xF5C66A,LEAD=0x100B15,SLATE=0x4A5568,PLUM=0x8E3B5A,CRIM=0xB23A48;
const TINTS=[0xE9B8C4,0xC9D2F0,0xF2DDA8,0xB8E0C8,0xE0C0F0,0xF0C8A8,0xC0E0F0,0xF0B8B8,0xD8E8B0];
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,sgn=v=>v>0?1:v<0?-1:0;
let PJ=0; /* pullers now (pitch of the creak) */
const snd=n=>{if(typeof sfx==="function")try{sfx("cg6_"+n)}catch(e){}};
/* sounds (code synth, short and soft); each has a visual cue in view */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.cg6_prev){Object.assign(SFX,{
  cg6_prev:()=>{aTone(AN(19),.2,{v:.03,lp:2600});aTone(AN(26),.3,{v:.018,lp:3200,at:.04})}, /* gold rings */
  cg6_turn:()=>{aNoise(.05,{type:"highpass",f:3000,q:.8,v:.05});aTone(AN(-5),.09,{to:AN(-9),v:.06,type:"square",lp:900})}, /* lock flips */
  cg6_open:()=>{aArp([12,16,19],.06,{d:.5,v:.05,lp:3200});aNoise(.3,{type:"highpass",f:2200,to:4200,q:.5,a:.08,v:.025})}, /* tag blows away */
  cg6_shut:()=>aTone(AN(-12),.14,{to:AN(-16),v:.06,type:"triangle",lp:700}),
  cg6_hint:()=>{aTone(AN(24),1,{v:.03,lp:2600});aTone(AN(31),.7,{v:.015,lp:3000,at:.05})}, /* gold key glow */
  cg6_pull:()=>{const f=Math.max(130,320-PJ*9);aNoise(.45,{type:"bandpass",f,to:f*.7,q:2,a:.1,v:.05});aTone(AN(-17-PJ*.25),.4,{v:.04,type:"sawtooth",lp:260+PJ*20})}, /* rope creak */
  cg6_join:()=>aTone(AN(10),.12,{to:AN(15),v:.05,lp:2200}), /* a figure takes the rope */
  cg6_rope:()=>aNoise(.5,{type:"bandpass",f:500,to:200,q:1,a:.1,v:.04}),
  cg6_book:()=>{aNoise(.25,{f:700,q:.6,v:.05});aTone(AN(-14),.2,{v:.06,type:"triangle",lp:600,at:.12})},
  cg6_keys:()=>aArp([7,12,16,19],.07,{d:.7,v:.05,lp:3000}),
  cg6_gate:()=>{[0,4,7,12,16].forEach((n,i)=>aTone(AN(n-12),2.2,{v:.05,type:"triangle",lp:1800,at:i*.03}));aArp([12,16,19,24],.12,{d:1.4,v:.04,lp:3400,at:.5})}}); /* birds burst */
  if(typeof GAP!=="undefined"){GAP.cg6_pull=.35;GAP.cg6_prev=.06}}

/* ---------- rules ---------- */
const G=ADJ.map((adj,st)=>{const n=adj.length,pos=[];
  for(let i=0;i<n;i++){if(st===0){const a=(-90+60*i)*Math.PI/180;pos.push({x:RC[0]+RR[0]*Math.cos(a),y:RC[1]+RR[1]*Math.sin(a)})}
    else if(st===1)pos.push({x:S2X[i%3],y:S2Y[(i/3)|0]});else pos.push({x:POS3[i][0],y:POS3[i][1]})}
  const M=adj.map((a,i)=>a.reduce((m,k)=>m|1<<k,1<<i)),full=(1<<n)-1,dist=new Int8Array(1<<n).fill(-1),q=[full],edges=[];dist[full]=0;
  for(let h=0;h<q.length;h++){const x=q[h];for(let i=0;i<n;i++){const y=x^M[i];if(dist[y]<0){dist[y]=dist[x]+1;q.push(y)}}}
  adj.forEach((a,i)=>a.forEach(k=>{if(i<k)edges.push([i,k])}));const maxd=Math.max(...dist),tg=Math.min(START[st],maxd),fb=dist.indexOf(tg);return{n,adj,pos,M,full,dist,edges,maxd,fb}}); /* fb: fixed fallback start */ /* dist: fewest turns to all open, found by breadth-first search over the toggle states */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
function scramble(s){const g=G[s.st],k=START[s.st],tg=Math.min(k,g.maxd);let m=g.full,ok=false;
  for(let t=0;t<200&&!ok;t++){m=g.full;const pick=[];for(let z=0;pick.length<k&&z<200;z++){const i=(rnd(s)*g.n)|0;if(pick.indexOf(i)<0)pick.push(i)}for(const i of pick)m^=g.M[i];ok=g.dist[m]===tg}
  if(!ok)m=g.fb;
  s.mask=m;s.fewest0=g.dist[m];s.bestD=s.fewest0;for(let i=0;i<g.n;i++)s.cf[i]=m>>i&1?1:0}
function setStage(s,n){const g=G[n];s.st=n;s.stT=0;s.n=g.n;s.full=g.full;s.turns=0;s.pv=-1;s.lockT=0;s.fl=new Array(g.n).fill(0);s.cf=new Array(g.n).fill(1);s.out=null;s.ph=0;s.g=0;s.j=0;s.jt=0;s.holding=false;
  s.idle=0;s.hint=-1;s.mineOpen=false;s.mineT=0;s.ph1T=0;s.cr=0;s.gw=0;s.wk=new Array(g.n).fill(0);s.crowd=[0,6,15][n];s.pdx=s.pdy=0;s.dt2=0;scramble(s)}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
const busy=s=>s.out||s.won;
function best(s,wrong){const g=G[s.st],d=g.dist[s.mask];let b=-1;for(let i=0;i<g.n;i++){const e=g.dist[s.mask^g.M[i]];if(wrong?e>=d:e===d-1){b=i;break}}return b}
/* turn the key of node i; false while the key animation plays (mash guard) or in an outro */
function turn(s,i){if(busy(s)||s.lockT>0||(s.st===2&&s.ph===1))return false;const g=G[s.st],old=s.mask;s.mask^=g.M[i];s.turns++;s.lockT=LOCK_T;s.pv=i;snd("turn");s.fx.push(["turn",g.pos[i].x,g.pos[i].y]);
  for(let k=0;k<g.n;k++)if(g.M[i]>>k&1){s.fl[k]=LOCK_T;const o=s.mask>>k&1;if(o)s.fx.push(["open",g.pos[k].x,g.pos[k].y]);else s.fx.push(["shut",g.pos[k].x,g.pos[k].y])}
  if(g.M[i]&~old&s.mask)snd("open");else snd("shut");
  const d=g.dist[s.mask];if(d<s.bestD){s.bestD=d;s.idle=0;s.hint=-1}
  const e=s.turns-s.fewest0;if(e>0&&e%6===0&&typeof miniTry==="function")miniTry(); /* a long struggle: counts a try so Walk on can show */
  if(s.mask===g.full){s.ex+=s.turns-s.fewest0;s.pv=-1;
    if(s.st===0){s.mineOpen=true;s.crowd=6;s.out={k:"book",t:0}}else if(s.st===1){s.crowd=15;s.out={k:"keys",t:0}}else{s.ph=1;s.crowd=19;s.ph1T=0;snd("rope")}}
  return true}
function nodeAt(s,x,y){const g=G[s.st];let b=-1,bd=1e9;for(let i=0;i<g.n;i++){const p=g.pos[i];if(Math.abs(p.x-x)<=HIT&&Math.abs(p.y-y)<=HIT){const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=i}}}return b}
function setPv(s,i){s.pv=i;if(i>=0){const g=G[s.st];snd("prev");s.fx.push(["prev",g.pos[i].x,g.pos[i].y])}}
function tapAt(s,x,y){const i=nodeAt(s,x,y);if(i<0){s.pv=-1;return}if(s.pv===i)turn(s,i);else setPv(s,i)}
function cursor(s,dx,dy){const g=G[s.st];if(s.pv<0){let b=0,bd=1e9;for(let i=0;i<g.n;i++){const d=Math.hypot(g.pos[i].x-180,g.pos[i].y-520);if(d<bd){bd=d;b=i}}setPv(s,b);return}
  const a=g.pos[s.pv],L=Math.hypot(dx,dy)||1;let b=-1,bs=1e9;
  for(let i=0;i<g.n;i++){if(i===s.pv)continue;const vx=g.pos[i].x-a.x,vy=g.pos[i].y-a.y,d=Math.hypot(vx,vy),al=(vx*dx+vy*dy)/L;if(al<=.3*d)continue;const sc=d+1.5*Math.abs(vx*dy-vy*dx)/L;if(sc<bs){bs=sc;b=i}}
  if(b>=0)setPv(s,b)}
const inHold=p=>p&&p.x>=HOLD[0]&&p.x<=HOLD[2]&&p.y>=HOLD[1]&&p.y<=HOLD[3];
/* the pull: joiners every .35 s of holding; the gate rises to cap = 10% + 90% * joined / freed and never falls */
function stepPull(s,dt,hold){s.holding=hold;PJ=1+s.j;
  if(hold){if(s.j<s.crowd){s.jt+=dt;while(s.jt>=.35&&s.j<s.crowd){s.jt-=.35;s.j++;snd("join");s.fx.push(["join",180+(s.j%2?-1:1)*SLX[(s.j>>1)%4],SLY[0]])}}
    const cap=.1+.9*(s.crowd?s.j/s.crowd:0);s.g=Math.min(cap,s.g+VP*(1+s.j)/(1+s.crowd)*dt);
    s.cr-=dt;if(s.cr<=0){s.cr=.55;snd("pull");s.fx.push(["dustpull",180,SLY[0]+4])}
    if(s.j>=s.crowd&&s.crowd>0&&s.g>=cap-1e-9){s.g=1;s.out={k:"gate",t:0};snd("gate")}}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="book"){if(o.t>=.7&&!o.s){o.s=1;snd("book")}if(o.t>=1.9)goStage(s,1)}
  else if(o.k==="keys"){if(o.t>=.5&&!o.s){o.s=1;snd("keys")}if(o.t>=1.9)goStage(s,2)}
  else{s.gw=eio(cl(o.t/1.3,0,1));if(o.t>=1.5&&!o.s){o.s=1;s.fx.push(["birds",0,0])}if(o.t>=3.9){s.won=true;return"win"}}}

PAINT.game({id:"cages",who:"beauvoir",land:"l1",title:"Open Together",
  setup:["These cages open together or not at all.","Every key turns more than one lock. Try freeing only yourself, and see how far you get."],
  how:"Tap a cage to see which locks its key turns. Tap it again to turn the key.",
  goal:"Open every cage together, then pull the great gate with everyone.",
  ctl:"Tap a cage to preview its key, tap again to turn it, and hold the rope to pull (arrows, Z).",
  stages:["Becoming","The Web of Chains","The Great Gate"],
  lines:[null,"Chains run between these. What you open, you open for all of them.","This one takes all of us. Hold the rope, and wait for them."],
  hint1:"No one is born in a cage. Labels make them.",
  win:"All open, and yours last of all. No one is free alone.",
  walk:["Take the book. One is not born a woman; one becomes one. It took me eight hundred pages.","Keep the keys. Someone else will need them.","Take the rosary. I set mine aside young, and chose my own way."],
  fl:["All open, and no one left behind.","You found the keys that turn together.","Every key turned once for all, and not one wasted."],
  flNext:["Look at the gold rings before you turn a key.","Try to find the fewest turns."],
  pad:true,ab:true,bloomT:4,art:ART,
  T:{G,turn,cursor,best,tapAt},
  init(s){Object.assign(s,{ex:0,seed:(Math.random()*2147483646|0)+1,fx:[],autoWrong:0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;const pull=s.st===2&&s.ph===1;
    if(!s.out){
      for(const tp of inp.taps||[]){if(tp.y>THUMB||pull)continue;tapAt(s,tp.x,tp.y)}
      if(inp.aTap&&!pull){if(s.pv<0)cursor(s,0,0);else turn(s,s.pv)}
      const dx=sgn(inp.dx),dy=sgn(inp.dy);
      if(!pull){if(inp.lTap)cursor(s,-1,0);else if(inp.rTap)cursor(s,1,0);else if(dx&&dx!==s.pdx)cursor(s,dx,0);
      if(inp.uTap)cursor(s,0,-1);else if(inp.dTap)cursor(s,0,1);else if(dy&&dy!==s.pdy)cursor(s,0,dy)}
      s.pdx=dx;s.pdy=dy}
    s.lockT=Math.max(0,s.lockT-dt);const g=G[s.st];
    for(let k=0;k<g.n;k++){s.fl[k]=Math.max(0,s.fl[k]-dt);const t=s.mask>>k&1,d=t-s.cf[k];s.cf[k]+=sgn(d)*Math.min(Math.abs(d),dt*2.8)}
    if(s.mineOpen)s.mineT=Math.min(1,s.mineT+dt);
    if(s.st===2)for(let k=0;k<4;k++){const d=(s.mask>>k&1)-s.wk[k];s.wk[k]+=sgn(d)*Math.min(Math.abs(d),dt/1.2)} /* a freed person walks to the rope at once, and back if the cage shuts */
    if(s.st===1&&!s.out){s.idle+=dt;if(s.idle>=HINT_T&&s.hint<0){s.hint=best(s);snd("hint");s.fx.push(["hint",g.pos[s.hint].x,g.pos[s.hint].y])}}
    if(pull&&!s.out){s.ph1T+=dt;stepPull(s,dt,!!(inp.a||inHold(inp.down)))}else s.holding=false;
    if(s.out){const r=stepOut(s,dt);if(r==="win")return"win"}},
  rate(s){return s.ex===0?3:s.ex<=4?2:1},
  /* auto: finds the fewest-turn move by search, previews it, then turns it (two taps); holds the rope on the pull. s.autoWrong = wrong turns to take first (tests) */
  auto(s,inp){if(busy(s))return;
    if(s.st===2&&s.ph===1){inp.down={x:180,y:480};inp.fingers=1;return}
    if(s.lockT>0)return;let b=best(s,s.autoWrong>0);if(b<0)b=best(s);const p=G[s.st].pos[b];
    if(s.pv===b&&s.autoWrong>0)s.autoWrong--;P.autoTap(inp,p.x,p.y)},

  /* ---------- view ---------- */
  build(s){const V={T:{},stg:null,bst:-1};s.V=V;
    V.scene=P.scene({land:"l1",layers:P.tex("back")?[{key:"back",depth:.45},{key:"near",depth:1.35}]:[{key:"far",depth:.15},{key:"mid",depth:.45},{key:"play",depth:1},{key:"near",depth:1.35}],fallback:{sky:["#1c1430","#4a2a44"]}});
    V.lay={};for(const L of V.scene.layers){V.lay[L.key]=L;const n=L.node;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3];if(L.key==='near'&&L.fallback)n.alpha=0} /* the code near layer would hide the side cages */
    codeScenery(V);
    V.grade=P.grade&&P.grade("l1");P.vignette&&P.vignette({strength:.4});V.bloom=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:300,y:200,r:260,color:GOLD,intensity:.24,flicker:.3});
    V.dust=P.particles&&P.particles("dust",{x:0,y:0,w:W,h:H,parent:P.over,rate:5});
    const art=!!P.tex("walk");
    V.hero=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:12,anchor:[.5,1],clips:{idle:[0,0]},style:{kind:"wanderer",height:HERO_H}},{x:RC[0],y:RC[1],scale:art?HERO_H/200:1});
    const ba=!!P.tex("bv");V.bv=P.frames({tex:"bv",cols:3,rows:1,count:3,fps:.7,anchor:[.5,.975],clips:{idle:[0,1],nod:[2,2]}, style:{kind:"thinker",height:BV[2],palette:{cloak:"#5A2E48",skin:"#E3CDB4",trim:"#2A1F2E"}}},{x:BV[0],y:BV[1],scale:ba?.426:1});V.bv.face(-1);
    V.plate=P.sprite(P.tex("plate")||P.make("cg6-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:H/2,ty:H/2,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm;
    if(V.bst!==s.st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    P.cam.rot=0;P.cam.shake=0;
    for(const e of s.fx)fxEvent(V,e,s);s.fx.length=0;
    viewStage(s,V,t,rm);
    const dawn=s.out&&s.out.k==="gate"?s.gw:0;V.key.set({x:300,y:200,intensity:.24+.3*dawn,r:260+120*dawn})},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r&&!CODE[n]?P.frameTex("atl",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const r=R[n],sc=o.sc||1;return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:r[2]/2*sc,h:r[3]/2*sc,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint,blend:o.blend})}
/* a figure: the folk sheet when the art is there, else a tinted code sprite (one shared texture, so a crowd is one draw call) */
function person(V,o){const wm=o.w?"_w":"_m";if(P.tex("folk")){const h=P.frames({tex:"folk",cols:6,rows:1,count:6,fps:1,anchor:[.5,.97],clips:{idle:[0,0],stand_m:[0,0],cheer_m:[1,1],pull_m:[2,2],stand_w:[3,3],cheer_w:[4,4],pull_w:[5,5]}},{x:o.x,y:o.y,scale:.5,parent:o.parent});h.set({tint:o.tint});h.pose=n=>h.play(n+wm);h.pose("stand");return h}
  const r=R.folk,sp=P.sprite(tex(V,"folk"),{x:o.x,y:o.y,ax:.5,ay:1,w:r[2]/2,h:r[3]/2,tint:o.tint,parent:o.parent}),bs=sp.scale.x;
  return{c:sp,face(d){sp.scale.x=bs*(d<0?-1:1);return this},play(){return this},pose(){return this},set(q){if(q.alpha!=null)sp.alpha=q.alpha;return this}}}
const slot=i=>({x:RC0()+(i%2?-1:1)*SLX[(i>>1)%4],y:SLY[Math.min(2,(i>>3))]});
const RC0=()=>ROPE[0];
function buildStage(s,V){if(V.old)V.old.destroy({children:true});V.old=V.stg;V.bst=s.st;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
  if(V.ext)for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];const O=V.o={},g=G[s.st];
  O.chn=new PIXI.Graphics();O.chn.zIndex=0;C.addChild(O.chn);O.mk=new PIXI.Graphics();O.mk.zIndex=900;C.addChild(O.mk);O.th=new PIXI.Graphics();O.th.zIndex=890;O.th.blendMode="add";C.addChild(O.th);
  V.hero.c.zIndex=600;V.bv.c.zIndex=BV[1];C.addChild(V.hero.c,V.bv.c);
  O.cg=[];O.pp=[];
  for(let i=0;i<g.n;i++){const p=g.pos[i];if(s.st===2&&i===4){O.lock=spr(V,"lock",{x:p.x,y:p.y,parent:C,z:p.y});continue}
    O.cg[i]=spr(V,"cage-shut",{x:p.x,y:p.y,parent:C,z:p.y});if(s.st<2){O.pp[i]=person(V,{x:p.x,y:p.y+24,parent:C,tint:TINTS[i%9],w:i%2});V.ext.push(O.pp[i])}}
  if(s.st===0){O.tg=[];O.tt=[];for(let i=0;i<6;i++){const p=g.pos[i];O.tg[i]=spr(V,"tag",{x:p.x,y:p.y+12,parent:C,z:p.y+3});O.tt[i]=P.sprite(P.make("cg6-tt"+i,168,84,(c,w,h)=>tagText(c,w,h,NAMES[i])),{x:p.x,y:p.y+12,w:84,h:42,parent:C,z:p.y+4})}
    O.mine=spr(V,"mine-shut",{x:RC[0],y:RC[1],parent:C,z:RC[1]});O.book=spr(V,"book",{x:BOOK[0],y:BOOK[1],parent:C,z:RC[1]+80});
    O.pill=P.glass&&P.glass({x:16,y:56,w:328,h:64,color:PLUM,glow:.7});if(O.pill){O.pill.setText(G0text(),null,16);V.ext.push(O.pill)}}
  else if(s.st===1){O.ch6=CHEER.map((x,i)=>person(V,{x,y:CHEER_Y,parent:C,tint:TINTS[i],w:i%2}));O.ch6.forEach((p,i)=>{p.c.zIndex=CHEER_Y;p.pose("cheer");V.ext.push(p)});O.keys=spr(V,"keys",{x:KEYS[0],y:KEYS[1],parent:C,z:850,alpha:0,sc:1.4});O.hint=new PIXI.Graphics();O.hint.zIndex=905;C.addChild(O.hint)}
  else{O.glow=spr(V,"glow",{x:GATE_C[0],y:GATE_C[1],parent:C,z:2,alpha:0,sc:2.4,blend:"add",tint:0xFFE3A0});
    O.gl=spr(V,"gate-l",{x:GATE[0],y:GATE_C[1],ax:0,parent:C,z:5});O.gr=spr(V,"gate-r",{x:GATE[2],y:GATE_C[1],ax:1,parent:C,z:5});
    O.rope=spr(V,"rope",{x:ROPE[0],y:ROPE[1],ax:.5,ay:0,parent:C,z:20,alpha:0});O.crowd=[];
    for(let i=0;i<19;i++){const nk=i-15,p=i<15?slot(i):g.pos[nk];const q=person(V,{x:p.x,y:p.y,parent:C,tint:TINTS[i%9],w:i%2});if(i<15)q.c.zIndex=p.y;V.ext.push(q);O.crowd.push(q)}
    O.rose=spr(V,"rosary",{x:ROSARY[0],y:ROSARY[1],parent:C,z:30,alpha:0});O.birds=[];for(let i=0;i<18;i++)O.birds.push(spr(V,"bird",{x:0,y:0,parent:C,z:880,alpha:0,tint:[0xE06C9F,0x6CB4E0,0xF5C66A,0x8FD08A][i%4]}))}}
const G0text=()=>MINI.cages.hint1;
function fxEvent(V,e,s){if(!P.burst)return;const x=e[1],y=e[2],k=e[0];
  if(k==="prev"){P.pulse(x,y,{color:GOLD,r:42,dur:.45});P.burst(x,y-8,{preset:"sparks",n:4,color:GOLD})}
  else if(k==="turn"){P.burst(x,y-8,{preset:"sparks",n:10,color:GOLD});P.pulse(x,y,{color:0xFFE9B0,r:50,dur:.4})}
  else if(k==="open"){P.burst(x,y-10,{preset:"sparks",n:12,color:GOLD});P.burst(x,y+10,{preset:"dust",n:6,color:0xD8CBB0})}
  else if(k==="shut"){P.burst(x,y,{preset:"dust",n:6,color:0xB8AFC4})}
  else if(k==="join"){P.burst(x,y-20,{preset:"sparks",n:6,color:GOLD});P.pulse(x,y-20,{color:GOLD,r:30,dur:.35})}
  else if(k==="hint"){P.pulse(x,y,{color:GOLD,r:46,dur:.8})}
  else if(k==="dustpull"){P.burst(x,y,{preset:"dust",n:6,color:0xD8CBB0})}
  else if(k==="birds"){const g=G[2];for(let i=0;i<4;i++)P.burst(g.pos[i].x,g.pos[i].y-10,{preset:"sparks",n:16,color:[0xE06C9F,0x6CB4E0,0xF5C66A,0x8FD08A][i]});P.pulse(GATE_C[0],GATE_C[1],{color:GOLD,r:120,dur:1.2})}}
function viewStage(s,V,t,rm){const O=V.o,g=G[s.st],hero=V.hero,mk=O.mk;
  /* chains and golden threads: a chain between two shut cages; a thread between two freed people */
  const ch=O.chn,th=O.th;ch.clear();th.clear();
  for(const [a,b] of g.edges){const p=g.pos[a],q=g.pos[b],both=s.cf[a]>.8&&s.cf[b]>.8,hot=s.pv>=0&&(a===s.pv||b===s.pv)&&!s.out;
    if(both){const mx=(p.x+q.x)/2,my=(p.y+q.y)/2+10+(rm?0:Math.sin(t/700+a)*2);th.moveTo(p.x,p.y+16).quadraticCurveTo(mx,my+10,q.x,q.y+16).stroke({width:2,color:GOLD,alpha:.8});continue}
    const len=Math.hypot(q.x-p.x,q.y-p.y),n=Math.max(2,(len/9)|0),dx=(q.x-p.x)/n,dy=(q.y-p.y)/n;
    ch.moveTo(p.x,p.y).lineTo(q.x,q.y).stroke({width:5,color:LEAD,alpha:.6});
    for(let i=0;i<n;i++)ch.moveTo(p.x+dx*i,p.y+dy*i).lineTo(p.x+dx*(i+.55),p.y+dy*(i+.55)).stroke({width:3.4,color:hot?GOLD:0xB9B0C4,alpha:.95,cap:"round"})}
  if(s.st===0)stage1(s,V,O,g,t,rm);else if(s.st===1)stage2(s,V,O,g,t,rm);else stage3(s,V,O,g,t,rm);
  /* nodes: cage swaps open/shut, pops when its lock flips, the person steps out */
  for(let i=0;i<g.n;i++){const sp=O.cg[i];if(!sp)continue;const p=g.pos[i],cf=s.cf[i],f=s.fl[i]/LOCK_T,pop=rm?1:1+.1*Math.sin(Math.PI*f);
    sp.texture=tex(V,cf>.3?"cage-open":"cage-shut");sp.position.set(p.x,p.y);{const rr=R[cf>.3?"cage-open":"cage-shut"];sp.width=rr[2]/2*pop;sp.height=rr[3]/2*pop}sp.zIndex=p.y}
  /* the marks: gold rings on every cage the key turns, a lock mark for what each will become, the key turning, the hint key */
  mk.clear();const show=s.pv>=0&&!busy(s)&&!(s.st===2&&s.ph===1);
  if(show){const pv=s.pv,pp=g.pos[pv],al=rm?.85:.7+.2*Math.sin(t/260);
    for(let k=0;k<g.n;k++)if(g.M[pv]>>k&1){const p=g.pos[k],isP=k===pv,will=(s.mask>>k&1)?0:1;
      mk.ellipse(p.x,p.y+22,isP?34:30,isP?16:14).stroke({width:isP?3.5:2.5,color:GOLD,alpha:isP?.95:al});if(isP)mk.ellipse(p.x,p.y+22,40,19).stroke({width:1.5,color:0xFFF4D6,alpha:.5});
      lockMark(mk,p.x,p.y-(k===4&&s.st===2?38:CAGE_H/2+10),will)}
    if(s.lockT>0){const a=Math.PI*(1-s.lockT/LOCK_T),kx=pp.x,ky=pp.y-CAGE_H/2-30;mk.circle(kx,ky,6).stroke({width:3,color:GOLD});mk.moveTo(kx,ky).lineTo(kx+Math.cos(a)*14,ky+Math.sin(a)*14).stroke({width:3,color:GOLD,cap:"round"})}}
  if(O.hint){const q=O.hint;q.clear();if(s.hint>=0&&!s.out){const p=g.pos[s.hint],a=.35+(rm?.15:.2*Math.sin(t/300));q.circle(p.x,p.y-CAGE_H/2-14,20).fill({color:GOLD,alpha:a*.4});q.circle(p.x-6,p.y-CAGE_H/2-14,5).stroke({width:2.5,color:GOLD,alpha:a+.3});q.moveTo(p.x-1,p.y-CAGE_H/2-14).lineTo(p.x+12,p.y-CAGE_H/2-14).moveTo(p.x+8,p.y-CAGE_H/2-14).lineTo(p.x+8,p.y-CAGE_H/2-8).stroke({width:2.5,color:GOLD,alpha:a+.3})}}}
function lockMark(g,x,y,open){const c=open?GOLD:0x9AA0C8;g.roundRect(x-6,y-3,12,9,2).fill({color:c}).stroke({width:1.5,color:LEAD});
  if(open)g.moveTo(x-3,y-3).lineTo(x-3,y-8).arc(x+1,y-8,4,Math.PI,2*Math.PI).stroke({width:2,color:c});else g.moveTo(x-4,y-3).arc(x,y-3,4,Math.PI,2*Math.PI).stroke({width:2,color:c})}
function stage1(s,V,O,g,t,rm){const o=s.out,hero=V.hero;
  for(let i=0;i<6;i++){const p=g.pos[i],cf=eo(s.cf[i]),dx=p.x-RC[0],dy=p.y-RC[1],L=Math.hypot(dx,dy)||1,pe=O.pp[i];
    pe.c.position.set(lerp(p.x,p.x+dx/L*40,cf),lerp(p.y+24,p.y+30,cf));pe.c.zIndex=p.y+(cf>.3?3:-1);pe.face(dx>=0?-1:1);pe.c.alpha=1;
    const tg=O.tg[i],tt=O.tt[i],sd=i%2?1:-1,u=s.cf[i];for(const q of [tg,tt]){q.position.set(p.x+u*sd*50,p.y+12+u*60);q.rotation=rm?0:u*1.1*sd;q.alpha=rm?1-u:1-u*u}
    tg.zIndex=p.y+3;tt.zIndex=p.y+4}
  const m=O.mine;m.texture=tex(V,s.mineOpen?"mine-open":"mine-shut");{const rr=R[s.mineOpen?"mine-open":"mine-shut"];m.width=rr[2]/2;m.height=rr[3]/2}m.zIndex=RC[1];
  const wk=eo(cl((s.mineT-.3)/.7,0,1));hero.c.position.set(RC[0],RC[1]+36+30*wk);hero.c.zIndex=wk>.1?RC[1]+40:RC[1]-1;hero.face(1);
  const b=O.book;let by=BOOK[1],bx=BOOK[0],ba=.9;if(o&&o.k==="book"&&o.t>.5){const f=eo(cl((o.t-.5)/.8,0,1));bx=lerp(BOOK[0],BOOK[2],f);by=lerp(BOOK[1],BOOK[3],f);b.rotation=rm?0:f*.5;ba=1}else b.rotation=0;
  b.position.set(bx,by);b.alpha=ba;
  if(O.pill)O.pill.c.alpha=s.stT>14||s.out?0:Math.min(1,s.stT)}
function stage2(s,V,O,g,t,rm){const o=s.out,hero=V.hero;
  for(let i=0;i<9;i++){const p=g.pos[i],cf=eo(s.cf[i]),pe=O.pp[i],sd=(i%3)===1?(i<3?-1:1):((i%3)===0?-1:1);
    pe.c.position.set(lerp(p.x,p.x+sd*38,cf),lerp(p.y+24,p.y+30,cf));pe.c.zIndex=p.y+(cf>.3?3:-1);pe.face(-sd)}
  O.ch6.forEach((p,i)=>{const j=rm?0:Math.abs(Math.sin(t/260+i*1.3))*5;p.c.position.set(CHEER[i],CHEER_Y-j);p.face(i<3?1:1)});
  hero.c.position.set(180,712);hero.c.zIndex=712;hero.face(1);
  const k=O.keys;if(o&&o.k==="keys"){const f=eio(cl(o.t/1.0,0,1));k.alpha=f;k.position.set(KEYS[0],KEYS[1]-(rm?0:30*f));k.scale.set(1.4*(.6+.4*f))}else k.alpha=0}
function stage3(s,V,O,g,t,rm){const o=s.out,hero=V.hero,gw=s.gw,gp=s.g;
  const ws=1-.28*gp-.6*gw;O.gl.width=R["gate-l"][2]/2*ws;O.gr.width=R["gate-r"][2]/2*ws;O.gl.height=O.gr.height=R["gate-l"][3]/2;
  O.glow.alpha=.15+.85*Math.max(gp*.6,gw);const lk=O.lock;lk.alpha=s.ph===1?Math.max(0,1-s.ph1T/.6)*(1-gw):1;
  lk.texture=tex(V,"lock");lk.width=R.lock[2]/2;lk.height=R.lock[3]/2;lk.tint=s.cf[4]>.5?0xFFE9A8:0xC8C2D8;
  const rk=s.ph===1?eo(cl(s.ph1T/.6,0,1)):0,hold=s.holding;O.rope.alpha=rk*(1-gw);O.rope.height=(ROPE[2]-ROPE[1])*rk;O.rope.width=10;O.rope.x=ROPE[0]+(hold&&!rm?Math.sin(t/60)*1.2:0);O.rope.tint=hold?0xFFE9B0:0xFFFFFF;
  for(let i=0;i<4;i++){const p=g.pos[i],cf=eo(s.cf[i]),pe=O.crowd[15+i],q=slot(15+i),w=eo(s.wk[i]),ins=lerp(p.y+24,p.y+30,cf);
    let x=lerp(p.x,p.x+(i%2?-34:34),cf),y=ins;x=lerp(x,q.x,w);y=lerp(y,q.y,w);pe.c.position.set(x,y);pe.c.zIndex=y+(cf>.3?3:-1);pe.face(x>180?-1:1)}
  for(let i=0;i<15;i++){const pe=O.crowd[i],q=slot(i);pe.c.position.set(q.x,q.y);pe.face(q.x>180?-1:1)}
  for(let i=0;i<19;i++){const pe=O.crowd[i],joined=i<s.j,lean=joined&&!rm&&hold?.12+.04*Math.sin(t/180+i):joined?.1:0,dir=pe.c.x>180?-1:1;
    pe.pose(joined?"pull":"stand");pe.c.rotation=lean*dir*-1;pe.c.alpha=i<15?(joined?1:.62):(joined||s.wk[i-15]>0||s.cf[i-15]>.2?1:.9)}
  hero.c.position.set(180,712);hero.c.zIndex=712;hero.face(1);hero.c.rotation=hold&&!rm?-.08:0;
  /* the big moment: the crowd walks through the gate holding golden threads; the cages burst into birds; the rosary lies on the gate's stone */
  const th=O.th;let prev=null;
  if(o&&o.k==="gate"){for(let i=0;i<19;i++){const pe=O.crowd[i],q=i<15?slot(i):slot(i),f=cl((o.t-.8-i*.06)/1.6,0,1),e=eio(f),x=lerp(q.x,GATE_C[0]+((i%5)-2)*9,e),y=lerp(q.y,GATE[3]-8,e)-(rm?0:20*Math.sin(Math.PI*f)*0);
      pe.c.position.set(x,y);pe.c.alpha=f>.85?1-(f-.85)/.15:1;pe.c.rotation=0;pe.c.zIndex=y;
      if(prev&&f>0&&f<1){th.moveTo(prev.x,prev.y-18).lineTo(x,y-18).stroke({width:2,color:GOLD,alpha:.85})}prev=f>0&&f<1?{x,y}:null}
    const f=eio(cl((o.t-1.8)/1.4,0,1));hero.c.position.set(lerp(180,GATE_C[0],f),lerp(712,GATE[3]-8,f));hero.c.alpha=f>.85?1-(f-.85)/.15:1;hero.c.zIndex=hero.c.y}else hero.c.alpha=1;
  for(let i=0;i<4;i++){const sp=O.cg[i],f=o&&o.k==="gate"?cl((o.t-1.5)/.6,0,1):0;if(f>0){sp.alpha=1-f;sp.scale.set(sp.scale.x*(1+f*.2),sp.scale.y*(1+f*.2))}else sp.alpha=1}
  O.birds.forEach((b,i)=>{b.alpha=0;if(o&&o.k==="gate"&&o.t>1.5&&i<8){const f=cl((o.t-1.5)/2.2,0,1),c=g.pos[i%4];b.position.set(c.x+(i-4)*9*f*2+(rm?0:Math.sin(f*8+i)*6),c.y-10-260*eo(f));b.alpha=f>.8?1-(f-.8)/.2:1;b.rotation=rm?0:Math.sin(f*10+i)*.2}});
  O.rose.alpha=o&&o.k==="gate"?cl((o.t-2.2)/.8,0,1):0}
/* bloom 4 s: birds rise (6 + 4 per lantern); golden threads link the crowd; dawn on the plaza; in the last second the plate fades in and holds */
function bloomView(s,V,k){const O=V.o,fl=s._fl||1,rm=P.rm||!!s.rm;if(s.st!==2||!O.birds)return;
  if(!V.bl){V.bl={g:new PIXI.Graphics()};V.bl.g.blendMode="add";V.bl.g.zIndex=870;V.stg.addChild(V.bl.g);
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:250,y:-120,angle:16,count:5,length:900,width:80,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:30,y:250,w:300,h:450,parent:P.fx,rate:9});
    if(P.tex("bv"))V.bv.play("nod",{restart:true})}
  const B=V.bl,g=B.g;g.clear();const n=6+4*fl;
  for(let i=0;i<19;i++){const pe=O.crowd[i],x=34+i*(292/18),y=640-16*Math.sin(Math.PI*i/18);pe.c.position.set(x,y);pe.c.alpha=1;pe.c.rotation=0;pe.c.zIndex=y;pe.face(1);
    if(i&&k>.15)g.moveTo(x-292/18,640-16*Math.sin(Math.PI*(i-1)/18)-18).quadraticCurveTo(x-8,y-6,x,y-18).stroke({width:2,color:GOLD,alpha:.85*Math.min(1,k*2)})}
  O.birds.forEach((b,i)=>{if(i>=n){b.alpha=0;return}const p=rm?.5:((k*.8+i*.07)%1),x=30+((i*61)%300),y0=560-((i*43)%140);b.position.set(x+(rm?0:Math.sin(p*7+i)*14),y0-(rm?160:320*eo(p)));b.alpha=rm?1:Math.sin(Math.PI*p);b.rotation=rm?0:Math.sin(p*9+i)*.2;b.zIndex=880});
  O.rose.alpha=1;O.gl.width=R["gate-l"][2]/2*.12;O.gr.width=R["gate-l"][2]/2*.12;O.glow.alpha=1;
  if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});V.key.set({intensity:.55});
  V.plate.alpha=rm?1:cl((k-.75)/.25,0,1)}
/* code-painted stand-ins (used only when the art is missing); canvas is the rect in px (2x the game size) */
function codeScenery(V){const lp=V.lay.play,lm=V.lay.mid;
  if(lm&&lm.fallback){const g=new PIXI.Graphics();for(let i=0;i<9;i++){const x=-40+i*50,h=70+((i*37)%60);g.rect(x,400-h,46,h).fill({color:[0x3A2C48,0x2F2A44,0x45304A][i%3],alpha:.95});
      for(let j=0;j<3;j++)g.rect(x+8+j*13,400-h+12,7,10).fill({color:GOLD,alpha:.35+.2*((i+j)%2)})}lm.c.addChild(g)}
  if(lp&&lp.fallback){const g=new PIXI.Graphics();g.rect(-54,400,468,410).fill({color:0x3B2F46});g.ellipse(RC[0],RC[1]+10,170,120).fill({color:0x4C3C58,alpha:.7});
    for(let i=-4;i<=4;i++)g.moveTo(180,330).lineTo(180+i*95,806).stroke({width:1.2,color:0x6A5A78,alpha:.18});
    for(let j=0;j<6;j++){const y=410+j*j*11+j*8;g.moveTo(-54,y).lineTo(414,y).stroke({width:1.2,color:0x6A5A78,alpha:.18})}
    g.rect(-54,396,468,10).fill({color:0x6A5A78,alpha:.5});lp.c.addChild(g)}}
function tagText(c,w,h,txt){c.fillStyle="#2a1a22";c.font="32px Georgia, serif";c.textAlign="center";c.textBaseline="middle";let L=[txt];
  if(c.measureText(txt).width>w-10){const wd=txt.split(" "),m=Math.ceil(wd.length/2);L=[wd.slice(0,m).join(" "),wd.slice(m).join(" ")]}
  const lh=34,y0=h/2-(L.length-1)*lh/2;L.forEach((l,i)=>c.fillText(l,w/2,y0+i*lh+2))}
function fbTex(n){const r=R[n],w=r[2],h=r[3];return P.make("cg6-fb-"+n,w,h,(c)=>{
  const grd=(a,b,y0,y1)=>{const q=c.createLinearGradient(0,y0||0,0,y1==null?h:y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
  const cage=(open,big)=>{const bw=w*.8,x0=(w-bw)/2,top=h*.1,bot=h*.88;c.fillStyle="rgba(10,6,20,.28)";c.beginPath();c.ellipse(w/2,bot,w*.46,h*.07,0,0,7);c.fill();
    c.fillStyle="rgba(24,14,36,.38)";c.fillRect(x0,top+h*.1,bw,bot-top-h*.1);c.strokeStyle=grd("#D9C48A","#6E5A3A");c.lineWidth=big?7:6;c.lineCap="round";
    const nb=big?7:6;for(let i=0;i<=nb;i++){const x=x0+bw*i/nb;if(open&&i>nb-3)continue;c.beginPath();c.moveTo(x,top+h*.12);c.lineTo(x,bot);c.stroke()}
    if(open){c.beginPath();c.moveTo(x0+bw,top+h*.12);c.lineTo(w*.97,top+h*.3);c.lineTo(w*.97,bot-h*.08);c.lineTo(x0+bw,bot);c.stroke()}
    c.beginPath();c.ellipse(w/2,top+h*.12,bw/2,h*.1,0,Math.PI,0);c.stroke();c.fillStyle=grd("#8a7a5a","#3a2e24");c.fillRect(x0-4,bot-4,bw+8,h*.08);
    c.beginPath();c.arc(w/2,top-2,h*.04,0,7);c.stroke()};
  if(n==="cage-shut")cage(false,false);else if(n==="cage-open")cage(true,false);else if(n==="mine-shut")cage(false,true);else if(n==="mine-open")cage(true,true);
  else if(n==="tag"){c.fillStyle=grd("#E8D9B0","#C8B488");c.beginPath();c.roundRect(6,10,w-12,h-14,10);c.fill();c.strokeStyle="#5a4630";c.lineWidth=3;c.stroke();c.beginPath();c.arc(w/2,10,5,0,7);c.stroke()}
  else if(n==="gate-l"||n==="gate-r"){c.fillStyle=grd("#5a3a2a","#2a1812");c.beginPath();c.moveTo(0,h*.12);c.quadraticCurveTo(w*.5,0,w,h*.14);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();
    c.strokeStyle="rgba(10,6,12,.55)";c.lineWidth=4;for(let i=1;i<4;i++){c.beginPath();c.moveTo(w*i/4,h*.1);c.lineTo(w*i/4,h);c.stroke()}c.fillStyle="#D9A93A";for(let j=0;j<6;j++){c.beginPath();c.arc(n==="gate-l"?w-12:12,h*.2+j*h*.13,4,0,7);c.fill()}}
  else if(n==="lock"){c.strokeStyle="#D9A93A";c.lineWidth=10;c.beginPath();c.arc(w/2,h*.32,w*.26,Math.PI,0);c.stroke();c.fillStyle=grd("#F5C66A","#B88A2A");c.beginPath();c.roundRect(w*.14,h*.38,w*.72,h*.52,10);c.fill();c.strokeStyle="#100B15";c.lineWidth=3;c.stroke();c.fillStyle="#100B15";c.beginPath();c.arc(w/2,h*.6,7,0,7);c.fill();c.fillRect(w/2-3,h*.6,6,h*.16)}
  else if(n==="rope"){c.fillStyle=grd("#C9A66A","#8A6A3A",0,0);c.fillRect(0,0,w,h);c.strokeStyle="rgba(60,36,16,.6)";c.lineWidth=2;for(let y=0;y<h;y+=10){c.beginPath();c.moveTo(0,y);c.lineTo(w,y+6);c.stroke()}}
  else if(n==="folk"){c.fillStyle="#EFE8F4";c.beginPath();c.moveTo(w*.5,h*.3);c.quadraticCurveTo(w*.05,h*.55,w*.08,h);c.lineTo(w*.92,h);c.quadraticCurveTo(w*.95,h*.55,w*.5,h*.3);c.fill();c.fillStyle="#FFF2E4";c.beginPath();c.arc(w/2,h*.2,w*.24,0,7);c.fill();c.fillStyle="rgba(255,255,255,.45)";c.fillRect(w*.3,h*.55,w*.4,4)}
  else if(n==="book"){c.fillStyle="#7A3A3A";c.fillRect(3,6,w-6,h-12);c.fillStyle="#E8D9B0";c.fillRect(w-9,9,5,h-18);c.strokeStyle="#D9A93A";c.lineWidth=2;c.strokeRect(8,10,w-22,h-20)}
  else if(n==="keys"){c.strokeStyle="#F5C66A";c.lineWidth=5;c.beginPath();c.arc(w/2,h*.5,w*.3,0,7);c.stroke();for(let i=0;i<9;i++){const a=i*.7;c.save();c.translate(w/2+Math.cos(a)*w*.3,h*.5+Math.sin(a)*w*.3);c.rotate(a);c.fillStyle="#D9A93A";c.fillRect(0,-2,10,4);c.fillRect(8,-2,3,8);c.restore()}}
  else if(n==="rosary"){c.fillStyle="#7A3A5A";for(let i=0;i<14;i++){const a=i/14*6.283;c.beginPath();c.arc(w/2+Math.cos(a)*w*.34,h/2+Math.sin(a)*h*.34,4,0,7);c.fill()}c.fillStyle="#D9A93A";c.fillRect(w/2-2,h*.78,4,h*.2)}
  else if(n==="bird"){c.fillStyle="#fff";c.beginPath();c.moveTo(w*.5,h*.6);c.quadraticCurveTo(w*.25,h*.05,w*.02,h*.35);c.quadraticCurveTo(w*.3,h*.55,w*.5,h*.6);c.quadraticCurveTo(w*.75,h*.05,w*.98,h*.35);c.quadraticCurveTo(w*.7,h*.55,w*.5,h*.6);c.fill();c.strokeStyle="#100B15";c.lineWidth=2;c.stroke()}
  else{const q=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);q.addColorStop(0,"rgba(255,235,180,.9)");q.addColorStop(1,"rgba(255,235,180,0)");c.fillStyle=q;c.fillRect(0,0,w,h)}})}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#3a2a4a");g.addColorStop(.35,"#f0b870");g.addColorStop(.55,"#6a5a7a");g.addColorStop(1,"#1a1626");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#2a1c26";c.fillRect(w*.3,h*.2,w*.4,h*.22);c.fillStyle="#ffe9b0";c.fillRect(w*.46,h*.22,w*.08,h*.2);c.strokeStyle="rgba(255,226,150,.9)";c.lineWidth=1.5;
  for(let i=0;i<9;i++){const x=w*.1+i*w*.1,y=h*.8-Math.sin(i/8*3.14)*h*.05;c.fillStyle="#1a1020";c.fillRect(x-2,y-8,4,10);if(i){c.beginPath();c.moveTo(x-w*.1,y-4);c.lineTo(x,y-4);c.stroke()}}
  c.fillStyle="#ffd98a";for(let i=0;i<10;i++){c.fillRect(w*.2+i*7,h*.1+((i*13)%30),3,2)}}
})();
