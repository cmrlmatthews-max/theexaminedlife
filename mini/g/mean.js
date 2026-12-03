/* The Golden Mean (mean): Aristotle, Level II. Brief C.9 of examined-life-build-plan-6.md (take-over run, December 2026).
   Fixed camera (180,390), tight cover 468 x 832 (art/FRAMES-l1.md). Side view: the Wanderer walks left to right along a beam over the sea.
   Rules: hold left or right (lower half of the screen, pad, arrows) to lean (-1..1). He moves forward only while the lean is over the gold band, else he pauses.
   A creature on each side winds up (0.8 s) and shoves (0.9 s) the lean toward its side. Time in the gold builds Habit (full at 123 s of gold: it grows through all three stages and is full shortly before the big moment): wider band, shoves at 35%.
   A hold has to last .2 s to steer with full force, so tapping only wobbles the needle (mash guard).
   Stage I: wolf and fire spirit, band drawn, centred, half-width .40. Stage II: chest and spendthrift, band .24, off-centre, NOT drawn (the beam hums under him).
   Stage III: mouse and peacock, band .22; three situations move the band (0.6 s glide) and change the shoves; last stretch: both shove at once, golden bridge.
   Art handoff: tools/kits/p51/mean.art.md. Stand-ins are painted in code (fbTex, paintBack, paintPlate). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={walk:"722a3398001272ffef27395bfcc9f0e9.webp",back:"7ffbcf2d622ddb96b41d413b06315d3c.webp",cr:"53530a087032d246a572315398084d19.webp",pr:"cd81de9b2eda599dd9432919778b927b.webp",ar:"9c6b4a8e8c91cb2ad39cc8fc788a274e.webp",plate:"ad6e9d5504f171617d65a7a848293408.webp"}; /* shared walk sheet; back painting (far + play in one, no near layer); creatures, props, Aristotle sheets; plate */
/* ---- constants (design units 360 x 780) ---- */
const COVER=[468,832,-54,-26]; /* tight cover: node width, height, x, y of each layer (FRAMES-l1.md) */
const BEAM_Y=484,BEAM_X0=20,BEAM_X1=344,BEAM_T=14; /* beam top surface y, its x range, its thickness */
const W_X0=84,W_X1=294; /* the Wanderer's start and end x (feet on BEAM_Y) */
const ARI=[30,484],ITEM=[328,484],ICON=[330,408],LIFT=2; /* Aristotle's feet (on the beam's left end), the item spot (on the beam's right end), the situation icon centre, how far the item sinks into the plank */
const ROCK=[[84,650],[290,650]]; /* feet of the left and right creature (left rock faces right, right rock faces left) */
const HORIZON=327,SUN=[370,140]; /* sea horizon y and sun glow (stand-in painting) */
const DIAL=[180,152,62]; /* lean dial: centre x, y, radius (upper half circle) */
const PILL=[60,176,240,36]; /* situation pill: x, y, w, h */
const SPEED=[4.5,4.4,4.5]; /* forward units per second over the gold, by stage */
const HW0=[.40,.24,.22]; /* band half-width by stage */
const SHOVE_S=[.6,.5,.7]; /* total lean a full shove gives, by stage (before Habit and the situation weight) */
const LEANV=1.5,HOLDT=.2,DECAY=.05,LEANMAX=1; /* lean speed per second of full hold, seconds of hold for full force (mash guard), recentring per second */
const WIND=.8,SHOVE=.9,GAP0=1.8,GAPR=1.2,FIRST=2.2; /* wind-up s, shove s, gap between shoves s (min + random), first wind-up after a stage opens */
const HABIT_T=123,HABIT_W=.4,HABIT_SH=.65; /* seconds in the gold for full Habit; band widens by up to 40%; shoves lose up to 65% */
const GFLOOR=[0,47,94]; /* gold seconds a stage counts at least (a world start in Stage II or III is practice) */
const SIT_P=[.18,.42,.64],BIG_P=.80; /* Stage III: progress of the three situations; progress where both creatures shove at once */
const SIT=[{c:-.28,w:[.55,1.35],t:"A friend needs comfort.",ic:"icon-comfort"},{c:.30,w:[1.35,.55],t:"Friends are joking.",ic:"icon-joke"},{c:-.12,w:[1,1],t:"A teacher asks.",ic:"icon-teacher"}]; /* band centre, weights (left, right), pill, icon */
const GLIDE=.6,PILL_T=4.5,OUTRO=[2.2,2.2,3]; /* band glide s, pill seconds, outro length by stage */
const HALF=390,TRYT=6; /* a touch below this y leans; seconds outside in one go that count as a try (Walk on) */
const KIND=[["wolf","fire"],["chest","spend"],["mouse","peacock"]],ITEMS=["scroll","tablet","marker"]; /* creature pair and artifact sprite by stage */
const GLOW=[0x9CC4FF,0xFFA040,0xE0A860,0xFFD070,0xDCD2E8,0x58C8B8]; /* creature glow colours */
/* atlas rects [x,y,w,h] px: creatures sheet "cr" (3 x 2 cells of 256 px, centred, feet 8 px above the cell bottom), props sheet "pr" (3 x 2 cells of 192 px, centred); game size = rect / 2 */
const R={wolf:[9,76,238,169],chest:[301,96,166,149],mouse:[569,100,141,145],fire:[58,313,140,188],spend:[321,339,129,162],peacock:[541,312,197,189],
  scroll:[9,67,175,114],tablet:[202,49,172,133],marker:[437,33,85,149],"icon-comfort":[19,221,153,153],"icon-joke":[211,221,152,153],"icon-teacher":[404,221,152,153]}; /* tight rects (px) of each object on its sheet (cells: creatures 256 px, props 192 px) */
const GS={wolf:[87,62],chest:[67,60],mouse:[43,44],fire:[63,84],spend:[64,80],peacock:[85,82],scroll:[46,30],tablet:[54,42],marker:[34,60],"icon-comfort":[56,56],"icon-joke":[56,56],"icon-teacher":[56,56]}; /* game size (w,h) in units of each object */
const RK={scroll:"pr",tablet:"pr",marker:"pr","icon-comfort":"pr","icon-joke":"pr","icon-teacher":"pr"}; /* sheet key per name (default cr) */
const AR=[160,224],AR_SC=.49,AR_AY=.96; /* Aristotle sheet: 4 cells of 160 x 224 px in one row (stand, nod, teach, stride); draw scale (figure 205 px = 100 units); feet at .96 of the cell height */
const GOLD=0xF5C66A,LEAD=0x100B15,TEAL=0x2F7470,MARBLE=0xEDE6DA,BRONZE=0xA8743A;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,sgn=v=>v<0?-1:v>0?1:0;
const snd=n=>{if(typeof sfx==="function")try{sfx("mn_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.mn_lean){Object.assign(SFX,{
  mn_lean:()=>aTone(AN(2),.06,{v:.025,type:"triangle",lp:1500}), /* a hold starts: the needle moves, the dial pulses */
  mn_wind:()=>{aNoise(.8,{type:"bandpass",f:400,to:1500,q:.8,a:.5,v:.035});aTone(AN(-5),.8,{to:AN(2),v:.022,type:"triangle",lp:1200})}, /* wind-up: rising rustle, the creature glows */
  mn_shove:()=>{aTone(AN(-24),.22,{to:AN(-31),v:.07,type:"triangle",lp:520});aNoise(.25,{type:"lowpass",f:700,to:220,q:.4,a:.01,v:.05})}, /* shove: thump, dust at the feet */
  mn_gold:()=>aTone(AN(0),.5,{v:.03,lp:1400}),
  mn_hum:()=>aTone(AN(-12),.7,{v:.016,lp:700,a:.15}), /* over the gold: a low soft hum, repeated while he stays on it */ /* he reaches the gold: soft hum, the beam glows under his feet */
  mn_hab:()=>aArp([12,19],.1,{d:.7,v:.03,lp:3200}), /* Habit grows: chime, band edges brighten */
  mn_glide:()=>{aTone(AN(14),.5,{to:AN(21),v:.03,lp:3600});aTone(AN(21),.6,{v:.018,lp:3600,at:.12})}, /* the band moves: glass slide, the gold glides */
  mn_item:()=>aArp([7,12,16],.08,{d:.8,v:.045,lp:3000}), /* the artifact rises to him */
  mn_bridge:()=>aArp([0,4,7,12],.07,{d:1.8,v:.05,lp:2400})}); /* the golden bridge: warm chord, gold spreads */
  if(typeof GAP!=="undefined"){GAP.mn_lean=.18;GAP.mn_gold=.9;GAP.mn_hum=.5;GAP.mn_wind=.5;GAP.mn_shove=.5;GAP.mn_glide=.8;GAP.mn_hab=1.2}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const habit=s=>Math.min(1,s.gold/HABIT_T);
const halfW=s=>Math.min(.9,s.hw0*(1+HABIT_W*habit(s)));
const prog=s=>cl((s.x-W_X0)/(W_X1-W_X0),0,1);
function setStage(s,n){s.st=n;s.stT=0;s.x=W_X0;s.lean=0;s.hd=0;s.hT=0;s.out=null;s.hw0=HW0[n];s.big=false;s.situ=-1;s.moves=0;s.glides=0;s.wt=[1,1];s.bridge=0;s.nx=FIRST;s.offRun=0;s.tried=false;s.wasIn=true;s.pillT=0;s.pill="";
  s.cr=[{k:"idle",t:0},{k:"idle",t:0}];s.last=-1;s.same=0;
  let c=0;if(n===1)c=(rnd(s)<.5?-1:1)*(.27+rnd(s)*.13);s.c=c;s.bFrom=c;s.bTo=c;s.bT=GLIDE;
  s.gold=Math.max(s.gold,GFLOOR[n]);s.chimeN=Math.floor(s.gold/10)}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
function glide(s,to,count){s.bFrom=s.c;s.bTo=to;s.bT=0;s.glides++;if(count)s.moves++;snd("glide");s.fx.push(["glide",0,0])}
/* the lean: a hold of .2 s steers with full force; a tap gives a fraction of it (tapping only wobbles the needle) */
function dirOf(inp){const dx=inp.dx||0;if(Math.abs(dx)>.3)return dx<0?-1:1;if(inp.lTap)return -1;if(inp.rTap)return 1;
  if(inp.down&&inp.down.y>HALF)return inp.down.x<W/2?-1:1;for(const tp of inp.taps||[])if(tp.y>HALF)return tp.x<W/2?-1:1;return 0}
function steer(s,d,dt){if(d!==s.hd){s.hd=d;s.hT=0;if(d){snd("lean");s.fx.push(["lean",0,0])}}
  if(d){s.hT+=dt;s.lean+=LEANV*d*Math.min(1,s.hT/HOLDT)*dt}else s.lean-=sgn(s.lean)*Math.min(Math.abs(s.lean),DECAY*dt);
  s.lean=cl(s.lean,-LEANMAX,LEANMAX)}
/* creatures: one event at a time (or both in the big moment): wind-up WIND s, shove SHOVE s, then a gap */
function stepCreatures(s,dt){const hab=habit(s),c=s.cr;
  if(s.out){c[0].k=c[1].k="idle";return}
  const busy=c[0].k!=="idle"||c[1].k!=="idle";
  if(!busy){s.nx-=dt;if(s.nx<=0){let side=-1;
    if(s.big){c[0].k=c[1].k="wind";c[0].t=c[1].t=0}
    else{side=rnd(s)<.5?0:1;if(side===s.last&&++s.same>=2){side=1-side;s.same=0}else if(side!==s.last)s.same=0;s.last=side;c[side].k="wind";c[side].t=0}
    snd("wind");s.fx.push(["wind",0,0])}}
  for(let i=0;i<2;i++){const q=c[i];
    if(q.k==="wind"){q.t+=dt;if(q.t>=WIND){q.k="shove";q.t=0;snd("shove");s.fx.push(["shove",i,0])}}
    else if(q.k==="shove"){q.t+=dt;s.lean+=(i?1:-1)*SHOVE_S[s.st]*s.wt[i]*(1-HABIT_SH*hab)*dt/SHOVE;s.lean=cl(s.lean,-LEANMAX,LEANMAX);
      if(q.t>=SHOVE){q.k="idle";q.t=0;if(c[0].k==="idle"&&c[1].k==="idle")s.nx=GAP0+rnd(s)*GAPR}}}}
/* Stage III: the situations move the band; the last stretch is both creatures at once */
function stepSit(s){const p=prog(s);
  if(s.situ<2&&p>=SIT_P[s.situ+1]){s.situ++;const q=SIT[s.situ];s.wt=q.w;s.pill=q.t;s.pillT=PILL_T;glide(s,q.c,true);s.fx.push(["situ",0,0])}
  if(!s.big&&p>=BIG_P){s.big=true;s.wt=[1,1];s.pill="";s.pillT=0;s.nx=Math.min(s.nx,1.4);glide(s,0,false)}
  s.bridge=s.big?cl((p-BIG_P)/(1-BIG_P),0,1):0}
function stepOut(s,dt){const o=s.out;o.t+=dt;s.lean-=sgn(s.lean)*Math.min(Math.abs(s.lean),.9*dt);
  if(!o.snd&&o.t>=.4){o.snd=1;snd(s.st===2?"bridge":"item")}
  if(s.st===2)s.bridge=Math.max(s.bridge,cl(o.t/1.4,0,1));
  if(o.t>=OUTRO[s.st]){if(s.st<2){goStage(s,s.st+1);return}return"win"}}

PAINT.game({id:"mean",who:"aristotle",land:"l2",title:"The Golden Mean",
  setup:["Courage lives between two failures. Too little and you run. Too much and you charge off a cliff.","Hold the middle. It gets easier. That’s the point."],
  how:"Hold left or right to stay over the gold.",
  goal:"Cross the beam by staying over the gold.",
  ctl:"Hold the left or right half of the screen to lean (or the arrow keys).",
  stages:["Courage","Generosity","Truthfulness"],
  lines:[null,"Generosity has a middle too. It isn’t halfway. It’s what’s right for you.","Now tell the truth about yourself. Not smaller, not bigger."],
  win:"Feel how much easier it got? That’s habit. You didn’t find courage. You built it.",
  walk:["Take the scroll. Practice a little every day.","Take the tablet. I taught a young prince on one just like it.","Take the marker. My students and I did our best thinking walking."],
  fl:["You crossed the beam.","You stayed over the gold most of the way.","You held the gold through every shove, and it came to feel easy."],
  flNext:["Meet each shove with a steady hold, a little before it lands.","Hold, don’t tap. A steady lean finds the gold."],
  pad:true,ab:false,bloomT:3.2,art:ART,
  init(s){Object.assign(s,{off:0,gold:0,seed:7919,fx:[],aim:0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    /* input first, then the timers */
    steer(s,s.out?0:dirOf(inp),dt);
    if(s.bT<GLIDE){s.bT=Math.min(GLIDE,s.bT+dt);s.c=lerp(s.bFrom,s.bTo,eio(s.bT/GLIDE))}
    if(s.pillT>0)s.pillT=Math.max(0,s.pillT-dt);
    if(s.out){s.ing=false;const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}return}
    if(s.st===2)stepSit(s);
    stepCreatures(s,dt);
    /* forward only over the gold; outside it he pauses (never back, never falls) */
    const ing=Math.abs(s.lean-s.c)<=halfW(s);s.ing=ing;
    if(ing){s.x=Math.min(W_X1,s.x+SPEED[s.st]*dt);s.gold+=dt;s.offRun=0;s.tried=false;if(!s.wasIn){snd("gold");s.fx.push(["gold",0,0]);s.humT=0}else{s.humT+=dt;if(s.humT>=.6){s.humT-=.6;snd("hum")}}
      const n=Math.floor(s.gold/10);if(n>s.chimeN){s.chimeN=n;if(s.gold<=HABIT_T+10){snd("hab");s.fx.push(["hab",0,0])}}}
    else{s.off+=dt;s.offRun+=dt;if(s.offRun>=TRYT&&!s.tried){s.tried=true;if(typeof miniTry==="function")miniTry()}}
    s.wasIn=ing;
    if(s.x>=W_X1)s.out={k:"item",t:0}},
  rate(s){return s.off<10?3:s.off<24?2:1},
  /* auto: holds toward the band centre, a little before a shove lands, and lets go inside the band */
  auto(s,inp){let d=0;const e=s.lean-s.c,hw=halfW(s);if(s.out)return;
    let ps=0;for(let i=0;i<2;i++){const q=s.cr[i];if(q.k==="shove")ps+=(i?1:-1)*s.wt[i];else if(q.k==="wind"&&q.t>WIND-.25)ps+=(i?1:-1)*s.wt[i]*.5}
    const pred=e+ps*.4,tol=hw*.45,aim=s.aim||0;
    if(aim){d=aim}else if(Math.abs(pred)>tol)d=-sgn(pred);else if(Math.abs(e)>hw*.7)d=-sgn(e);
    inp.dx=d;if(d)inp.fingers=0},

  /* ---------- view ---------- */
  build(s){const V={T:{},stg:null,bst:-1,ext:[]};s.V=V;
    V.scene=P.scene({land:"l2",layers:P.tex("near")?[{key:"back",depth:.15},{key:"near",depth:1}]:[{key:"back",depth:.15}],fallback:{sky:["#8fd0d4","#f6dcae"]}});
    V.lay={};for(const L of V.scene.layers){const n=L.node;if(n){n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3]}V.lay[L.key]=L}
    V.grade=P.grade&&P.grade("l2");P.vignette&&P.vignette({strength:.3});V.bloom=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:300,y:100,r:240,color:0xFFD9A0,intensity:.26,flicker:.15});
    if(!P.tex("back")){V.fb=P.sprite(P.make("mn-back",360,780,paintBack),{x:W/2,y:H/2,w:W,h:H,parent:P.world,z:1})}
    V.mist=P.particles&&P.particles("dust",{x:0,y:HORIZON-20,w:W,h:200,parent:P.over,rate:5});
    V.beam=new PIXI.Graphics();V.beam.zIndex=8;P.world.addChild(V.beam); /* the glow under his feet, the gold bridge */
    V.hero=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:12,anchor:[.5,1],clips:{idle:[0,0],walk:[8,23]},style:{kind:"wanderer",height:90}},{x:W_X0,y:BEAM_Y,scale:P.tex("walk")?.45:1,parent:P.world});
    V.hero.c.zIndex=30;V.hero.face(1);V.shadow=P.shadow&&P.shadow(V.hero.c,{w:44,h:9,alpha:.4});
    V.ari=thinker(V);V.ari.c.zIndex=25;
    V.gust=new PIXI.Graphics();V.gust.zIndex=34;V.gust.blendMode="add";P.world.addChild(V.gust);
    V.hud=new PIXI.Graphics();V.hud.zIndex=70;P.world.addChild(V.hud); /* dial, needle, Habit ring */
    V.dl=P.light({r:40,color:GOLD,intensity:0});V.hl=P.light({r:46,color:GOLD,intensity:0});
    V.pill=P.glass&&P.glass({x:PILL[0],y:PILL[1],w:PILL[2],h:PILL[3],color:TEAL,glow:.6});if(V.pill){V.pill.c.alpha=0;V.pill.c.zIndex=60;V.pillTxt=""}
    V.wash=P.sprite(P.make("mn-wash",64,64,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,w*.1,w/2,w/2,w*.7);g.addColorStop(0,"rgba(255,224,150,0)");g.addColorStop(1,"rgba(255,214,120,.9)");c.fillStyle=g;c.fillRect(0,0,w,w)}),{x:W/2,y:H/2,w:W+40,h:H+40,parent:P.ui,alpha:0,z:-5});
    V.plate=P.sprite(P.tex("plate")||P.make("mn-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.07);Object.assign(P.cam,{x:W/2,tx:W/2,y:H/2,ty:H/2,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm;
    if(V.bst!==s.st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    P.camTo(W/2,H/2);
    const O=V.o,mv=s.ing&&!s.out,ph=prog(s);
    /* the Wanderer: walks while over the gold, stands (frame 0) outside it; tilts with his lean */
    V.hero.c.position.set(s.x,BEAM_Y);V.hero.play(mv?"walk":"idle",{speed:.5});V.hero.c.rotation=s.lean*.24;
    if(V.shadow)V.shadow.set({alpha:.4});
    /* the beam glows under his feet over the gold (strong in Stage II: the only hint), and the Wanderer's light follows */
    const g=V.beam;g.clear();const hum=s.st===1?.8:.34;
    if(mv){const a=hum*(.75+.25*(rm?1:Math.sin(s.t*3)));g.roundRect(s.x-30,BEAM_Y-2,60,BEAM_T+4,6).fill({color:0xFFE9B0,alpha:.28*a});g.roundRect(s.x-20,BEAM_Y,40,BEAM_T,5).fill({color:GOLD,alpha:.7*a})}
    V.hl.set({x:s.x,y:BEAM_Y+4,intensity:mv?hum*.9:0,r:s.st===1?64:44});
    if(s.st===2&&s.bridge>0)bridgeDraw(g,s,s.bridge,1);
    /* the dial: lean needle, the gold band (not in Stage II), the Habit ring */
    dialDraw(s,V,rm);
    /* the creatures, the item, the icon, the pill, Aristotle */
    creaturesView(s,V,rm);
    itemView(s,V,rm);
    pillView(s,V);
    for(const e of s.fx)fxEvent(s,V,e);s.fx.length=0;
    V.key.set({intensity:.26+.2*s.bridge});
    if(V.mist)V.mist.set({rate:5*(1-s.bridge)})},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function thinker(V){const art=!!P.tex("ar");const h=P.frames({tex:"ar",cols:4,rows:1,count:4,fps:5,anchor:[.5,AR_AY],clips:{idle:[0,0],nod:[1,1],teach:[2,2],stride:[3,3]},style:{kind:"thinker",height:100,palette:{cloak:"#E9E0CE",skin:"#E3CDB4",trim:"#7A5A34"}}},{x:ARI[0],y:ARI[1],scale:art?AR_SC:1,parent:P.world});h.face(1);return h}
const scrP=(x,y)=>({x,y}); /* fixed camera: world units = screen units */
function fxEvent(s,V,e){if(!P.burst)return;const k=e[0];
  if(k==="lean"){P.pulse(DIAL[0]+DIAL[2]*.9*Math.sin(s.lean*Math.PI/2),DIAL[1]-DIAL[2]*.9*Math.cos(s.lean*Math.PI/2),{color:GOLD,r:16,dur:.3});P.burst(s.x,BEAM_Y-40,{preset:"dust",n:4,color:0xE8DCC0})}
  else if(k==="shove"){const q=ROCK[e[1]];P.burst(s.x+(e[1]?18:-18),BEAM_Y-34,{preset:"dust",n:10,color:0xD8CBB0});P.pulse(q[0],q[1]-34,{color:GLOW[s.st*2+e[1]],r:44,dur:.5})}
  else if(k==="wind"){}
  else if(k==="gold"){P.burst(s.x,BEAM_Y,{preset:"sparks",n:8,color:GOLD});P.pulse(s.x,BEAM_Y-6,{color:GOLD,r:36,dur:.45})}
  else if(k==="hab"){P.pulse(DIAL[0],DIAL[1]-20,{color:GOLD,r:60,dur:.8})}
  else if(k==="glide"){P.pulse(DIAL[0],DIAL[1]-30,{color:0xFFE9B0,r:56,dur:.6})}
  else if(k==="situ"){P.pulse(ICON[0],ICON[1],{color:GOLD,r:52,dur:.7});P.burst(ICON[0],ICON[1],{preset:"sparks",n:12,color:GOLD})}}
/* dial: ring, band arc, habit arc, needle */
function dialDraw(s,V,rm){const g=V.hud;g.clear();const cx=DIAL[0],cy=DIAL[1],r=DIAL[2],A=l=>Math.PI*(1.5+l/2); /* lean -1 = left end (pi), 0 = up, 1 = right end */
  g.arc(cx,cy,r,Math.PI,2*Math.PI).stroke({width:11,color:LEAD,alpha:.8,cap:"round"});g.arc(cx,cy,r,Math.PI,2*Math.PI).stroke({width:6,color:0x5C7A82,alpha:.95,cap:"round"});
  const hab=habit(s);V.bandDrawn=false;
  if(s.st!==1){const hw=halfW(s),a=A(cl(s.c-hw,-1,1)),b=A(cl(s.c+hw,-1,1));V.bandDrawn=true;
    g.arc(cx,cy,r,a,b).stroke({width:8,color:GOLD,alpha:.95});if(hab>0)g.arc(cx,cy,r,a,b).stroke({width:12,color:0xFFE9B0,alpha:.22+.3*hab})}
  if(hab>0){g.arc(cx,cy,r+11,Math.PI,Math.PI*(1+hab)).stroke({width:3,color:GOLD,alpha:.85,cap:"round"})}
  g.circle(cx-r,cy,3).fill({color:GOLD,alpha:.55});g.circle(cx+r,cy,3).fill({color:GOLD,alpha:.55});
  const ang=Math.PI*(1.5+s.lean/2),nx=cx+(r-6)*Math.cos(ang),ny=cy+(r-6)*Math.sin(ang);
  g.moveTo(cx,cy).lineTo(nx,ny).stroke({width:5,color:LEAD,cap:"round"});g.moveTo(cx,cy).lineTo(nx,ny).stroke({width:2.5,color:s.ing?0xFFF4D6:0xD9E4E6,cap:"round"});
  g.circle(cx,cy,6).fill({color:LEAD});g.circle(cx,cy,3.5).fill({color:GOLD});
  V.dl.set({x:nx,y:ny,intensity:s.ing?.7:.3,r:s.ing?30:20})}
/* creatures: wind-up (grow, lean in, glow), shove (lunge, gust to the Wanderer), rest */
function creaturesView(s,V,rm){const O=V.o,gu=V.gust;gu.clear();
  for(let i=0;i<2;i++){const q=s.cr[i],sp=O.cr[i],L=O.cl[i],base=ROCK[i],dir=i?-1:1;let sc=1,ox=0,lean=0,gl=.12,al=1;
    if(s.won)al=0;
    if(q.k==="wind"){const k=q.t/WIND;sc=1+.1*eo(k);lean=dir*.14*eo(k);gl=.2+.7*eo(k)}
    else if(q.k==="shove"){const k=q.t/SHOVE;sc=1.1-.1*eio(k);ox=rm?0:dir*16*Math.sin(Math.PI*Math.min(1,k*1.4));lean=dir*.2*(1-k);gl=.9*(1-k)+.1;
      const x0=base[0]+dir*12,y0=base[1]-40,x1=s.x-dir*14,y1=BEAM_Y-38,n=3;
      for(let j=0;j<n;j++){const kk=cl(k*1.5-j*.12,0,1),a=Math.sin(Math.PI*kk)*.5*(rm?.7:1);if(a<=.01)continue;const px=lerp(x0,x1,kk),py=lerp(y0,y1,kk)-24*Math.sin(Math.PI*kk)-j*5;
        gu.moveTo(px-dir*22,py+4).quadraticCurveTo(px-dir*8,py-5,px,py).stroke({width:3-j*.5,color:0xE8F2F0,alpha:a,cap:"round"})}}
    sp.position.set(base[0]+ox,base[1]);sp.scale.set((sp.bsx||1)*sc,(sp.bsy||1)*sc*(q.k==="wind"&&q.t>WIND-.2?.94:1));sp.rotation=lean;sp.alpha=al;
    L.set({x:base[0]+ox,y:base[1]-34,intensity:gl*al,r:54})}}
/* the item on the far pillar: waits, rises and flies to the Wanderer in the outro; the icon of the situation glows beside it */
function itemView(s,V,rm){const O=V.o,it=O.item,ic=O.icon,a=V.ari,w=s.x;
  it.visible=true;let x=ITEM[0],y=ITEM[1]-LIFT,al=1,gi=.35;
  if(s.out){const o=s.out.t,f=eio(cl((o-.2)/1.1,0,1));x=lerp(ITEM[0],w+22,f);y=lerp(y,BEAM_Y-56,f)-(rm?0:26*Math.sin(Math.PI*f));gi=.7;if(o>1.7&&s.st<2)al=cl(1-(o-1.7)/.5,0,1)}
  if(s.st===2&&s.bridge>0&&!s.out)al=.0; /* the marker stays hidden until the end of the bridge walk */
  if(s.st===2&&s.out)al=1;
  it.position.set(x,y);it.alpha=al;O.il.set({x,y,intensity:al*gi});
  const sid=s.st===2?s.situ:-1;
  if(ic){const sh=sid>=0&&!s.big&&!s.out&&s.pillT>=0;ic.alpha+=((sh?1:0)-ic.alpha)*.25;if(sid>=0&&O.ics[sid]!==ic.texKey){ic.texture=O.icTex[sid];ic.texKey=O.ics[sid]}
    ic.position.set(ICON[0],ICON[1]-(rm?0:2*Math.sin(s.t*1.8)));O.cl2.set({x:ICON[0],y:ICON[1],intensity:ic.alpha*.55})}
  /* Aristotle: idle; a nod while the artifact rises */
  const nod=s.out&&s.out.t>.3&&s.out.t<1.3;a.c.position.set(ARI[0],ARI[1]);if(V.aristate!==(nod?"n":"i")){V.aristate=nod?"n":"i";a.play(nod?"nod":"idle")}
  a.c.rotation=nod&&!P.tex("ar")?.07:0}
/* pill with the situation line (Stage III only) */
function pillView(s,V){const p=V.pill;if(!p)return;if(s.pill&&V.pillTxt!==s.pill){V.pillTxt=s.pill;p.setText(s.pill,null,18)}
  const a=s.pillT>0?cl(Math.min(s.pillT,PILL_T-s.pillT)*3,0,1):0;p.c.alpha=a}
function bridgeDraw(g,s,b,full){const x0=W_X0-20,x1=lerp(x0,W_X1+36,Math.min(1,full?Math.max(b,0):b)),xe=Math.max(x0+1,Math.min(x1,s.out?W_X1+40:s.x+8)),h=BEAM_T+16*b;
  g.roundRect(x0,BEAM_Y-4,xe-x0,h+4,8).fill({color:0xFFD98A,alpha:.22+.2*b});g.roundRect(x0,BEAM_Y-1,xe-x0,h-2,6).fill({color:0xFFE9B0,alpha:.55+.25*b});g.rect(x0,BEAM_Y-1,xe-x0,3).fill({color:0xFFF8E0,alpha:.8})}
function buildStage(s,V){if(V.old)V.old.destroy({children:true});V.old=V.stg;V.bst=s.st;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
  for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];const O=V.o={};
  O.cr=[0,1].map(i=>{const n=KIND[s.st][i],r=R[n],sp=P.sprite(tex(V,n),{x:ROCK[i][0],y:ROCK[i][1],ax:.5,ay:1,w:GS[n][0],h:GS[n][1],parent:P.world,z:20});sp.bsx=sp.scale.x;sp.bsy=sp.scale.y;V.ext.push(sp);return sp});
  O.cl=[0,1].map(i=>{const l=P.light({r:54,color:GLOW[s.st*2+i],intensity:0});V.ext.push(l);return l});
  const ir=GS[ITEMS[s.st]];O.item=P.sprite(tex(V,ITEMS[s.st]),{x:ITEM[0],y:ITEM[1]-LIFT,ax:.5,ay:1,w:ir[0],h:ir[1],parent:P.world,z:40});V.ext.push(O.item);O.il=P.light({r:40,color:GOLD,intensity:0});V.ext.push(O.il);
  if(s.st===2){O.ics=["icon-comfort","icon-joke","icon-teacher"];O.icTex=O.ics.map(n=>tex(V,n));O.icon=P.sprite(O.icTex[0],{x:ICON[0],y:ICON[1],w:56,h:56,parent:P.world,z:41,alpha:0});O.icon.texKey="";V.ext.push(O.icon);O.cl2=P.light({r:50,color:GOLD,intensity:0});V.ext.push(O.cl2)}
  else{O.icon=null;O.cl2={set(){}}}}
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex(RK[n]||"cr",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
/* bloom 3.2 s: the beam widens into a broad golden bridge, the Wanderer strolls across, the creatures fade into mist, Aristotle walks beside him.
   2 lanterns add light shafts, 3 add gold motes. In the last second the plate fades in and holds. */
function bloomView(s,V,k){const O=V.o,fl=s._fl||1,rm=P.rm||!!s.rm;
  if(!V.bl){V.bl={g:new PIXI.Graphics(),lights:[0,1,2].map(()=>P.light({r:50,color:GOLD,intensity:0}))};V.bl.g.blendMode="add";V.bl.g.zIndex=9;P.world.addChild(V.bl.g);
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:290,y:-200,angle:18,count:5,length:900,width:80,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:30,y:240,w:300,h:420,parent:P.fx,rate:9});
    V.hero.c.zIndex=30}
  const B=V.bl,g=B.g;g.clear();const wide=rm?1:eo(cl(k/.4,0,1));
  const hg=V.beam;hg.clear();bridgeDraw(hg,{out:1,x:W_X1},wide,1);
  g.roundRect(BEAM_X0-30,BEAM_Y+BEAM_T,BEAM_X1-BEAM_X0+90,10,5).fill({color:0xFFD98A,alpha:.2*wide});
  /* the stroll: from the start to the pillar, Aristotle one step behind */
  const f=rm?1:eio(cl((k-.1)/.75,0,1)),x=lerp(W_X0+30,W_X1,f),mv=!rm&&f<1;
  V.hero.c.position.set(x,BEAM_Y);V.hero.play(mv?"walk":"idle",{speed:.5});V.hero.c.rotation=0;
  const ax=lerp(ARI[0]+10,W_X1-36,f);V.ari.c.position.set(ax,BEAM_Y);V.ari.play(mv?"stride":"teach");V.ari.c.rotation=0;
  for(let i=0;i<3;i++)B.lights[i].set({x:lerp(BEAM_X0,BEAM_X1,(i+.5)/3),y:BEAM_Y+4,intensity:.6*wide});
  if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  /* creatures fade into mist */
  const fa=rm?0:1-cl(k/.5,0,1);for(let i=0;i<2;i++){O.cr[i].alpha=fa;O.cl[i].set({intensity:.5*fa*(1-fa)*4})}
  V.hud.clear();V.hud.alpha=0;V.wash.alpha=rm?0:.18*Math.sin(Math.PI*cl(k/.7,0,1));
  const it=O.item;it.alpha=0;O.il.set({intensity:0});if(V.pill)V.pill.c.alpha=0;if(O.icon)O.icon.alpha=0;V.dl.set({intensity:0});V.hl.set({intensity:0});
  V.plate.alpha=rm?1:cl((k-.714)/.286,0,1)}

/* ---------- code-painted stand-ins (used only when the art is missing) ---------- */
function fbTex(n){const r=R[n]||[0,0,80,80],w=r[2],h=r[3];return P.make("mn-fb-"+n,w,h,(c)=>{
  const lg=(x0,y0,x1,y1,a,b)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g},ell=(x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
  const face=(x,y,s)=>{c.fillStyle="#fff";c.beginPath();c.arc(x,y,s,0,7);c.fill();c.fillStyle="#2a2030";c.beginPath();c.arc(x+s*.2,y+s*.1,s*.5,0,7);c.fill()};
  if(n==="wolf"){ell(w*.5,h*.62,w*.38,h*.26,lg(0,0,0,h,"#8fa0b8","#4a5870"));ell(w*.78,h*.45,w*.17,h*.19,"#7d8fa8");c.fillStyle="#5a6a84";c.beginPath();c.moveTo(w*.72,h*.3);c.lineTo(w*.76,h*.08);c.lineTo(w*.84,h*.28);c.fill();c.beginPath();c.moveTo(w*.84,h*.3);c.lineTo(w*.92,h*.1);c.lineTo(w*.95,h*.34);c.fill();face(w*.82,h*.44,w*.035);ell(w*.14,h*.7,w*.14,h*.1,"#6a7a94")}
  else if(n==="fire"){const g=c.createRadialGradient(w/2,h*.62,2,w/2,h*.55,h*.5);g.addColorStop(0,"#fff0b0");g.addColorStop(.45,"#ffa040");g.addColorStop(1,"rgba(220,70,30,0)");c.fillStyle=g;c.beginPath();c.moveTo(w*.5,2);c.quadraticCurveTo(w*.95,h*.5,w*.7,h*.95);c.lineTo(w*.3,h*.95);c.quadraticCurveTo(w*.05,h*.5,w*.5,2);c.fill();face(w*.4,h*.55,w*.045);face(w*.6,h*.55,w*.045)}
  else if(n==="chest"){c.fillStyle=lg(0,0,0,h,"#b07a3a","#5a3a1c");c.fillRect(w*.08,h*.35,w*.84,h*.6);c.fillStyle=lg(0,0,0,h,"#c89048","#7a5028");c.beginPath();c.moveTo(w*.08,h*.38);c.quadraticCurveTo(w*.5,-h*.1,w*.92,h*.38);c.fill();c.fillStyle="#d8b050";c.fillRect(w*.08,h*.52,w*.84,5);ell(w*.5,h*.6,w*.07,h*.1,"#f5c66a");face(w*.5,h*.4,w*.06)}
  else if(n==="mouse"){ell(w*.45,h*.65,w*.36,h*.3,lg(0,0,0,h,"#c8c0cc","#8a8294"));ell(w*.75,h*.58,w*.15,h*.17,"#b8b0bc");ell(w*.68,h*.3,w*.12,h*.18,"#d8a8b0");ell(w*.84,h*.34,w*.1,h*.15,"#d8a8b0");face(w*.8,h*.56,w*.035);c.strokeStyle="#9a8a98";c.lineWidth=3;c.beginPath();c.moveTo(w*.1,h*.7);c.quadraticCurveTo(0,h*.5,w*.08,h*.3);c.stroke()}
  else if(n==="spend"){ell(w*.5,h*.62,w*.3,h*.34,lg(0,0,0,h,"#ff9ab0","#c0507a"));ell(w*.5,h*.22,w*.15,h*.14,"#f2d2b8");face(w*.45,h*.2,w*.03);face(w*.56,h*.2,w*.03);for(const[x,y]of[[.2,.1],[.8,.12],[.7,.02]]){ell(w*x,h*y+6,6,6,"#f5c66a")}}
  else if(n==="peacock"){for(let i=-4;i<=4;i++){c.fillStyle=lg(0,0,0,h,"#3ac0a8","#2f7470");c.beginPath();c.ellipse(w*.5+i*w*.075,h*.34-Math.abs(i)*2,w*.07,h*.3,i*.18,0,7);c.fill();ell(w*.5+i*w*.075+i*3,h*.14,4,4,"#f5c66a")}ell(w*.5,h*.72,w*.2,h*.22,lg(0,0,0,h,"#2a6a9a","#1c3e6a"));ell(w*.34,h*.5,w*.08,h*.12,"#2a6a9a");face(w*.31,h*.44,w*.03)}
  else if(n==="scroll"){c.fillStyle=lg(0,0,0,h,"#f2e2b8","#c8aa6a");c.fillRect(w*.1,h*.2,w*.8,h*.6);c.fillStyle="#a8743a";c.fillRect(w*.04,h*.12,w*.1,h*.76);c.fillRect(w*.86,h*.12,w*.1,h*.76);c.strokeStyle="#8a6a3a";c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(w*.2,h*(.32+i*.12));c.lineTo(w*.8,h*(.32+i*.12));c.stroke()}}
  else if(n==="tablet"){c.fillStyle=lg(0,0,0,h,"#9a6a38","#5a3a1c");c.fillRect(2,2,w-4,h-4);c.fillStyle=lg(0,0,0,h,"#e8d8a8","#b8a070");c.fillRect(8,8,w-16,h-16);c.strokeStyle="#7a5a2c";c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(16,18+i*14);c.lineTo(w-16-i*10,18+i*14);c.stroke()}}
  else if(n==="marker"){c.fillStyle=lg(0,0,w,0,"#e8e0d0","#a8a090");c.beginPath();c.moveTo(w*.22,h);c.lineTo(w*.28,h*.12);c.quadraticCurveTo(w*.5,0,w*.72,h*.12);c.lineTo(w*.78,h);c.fill();c.fillStyle="#f5c66a";c.fillRect(w*.24,h*.3,w*.52,8);c.fillStyle="#8a8070";ell(w*.4,h*.58,w*.07,h*.07,"#8a8070");ell(w*.58,h*.7,w*.07,h*.07,"#8a8070")}
  else if(/^icon/.test(n)){const g=c.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);g.addColorStop(0,"#fff4d6");g.addColorStop(1,"#d8b868");c.fillStyle=g;c.beginPath();c.arc(w/2,h/2,w/2-3,0,7);c.fill();c.strokeStyle="#F5C66A";c.lineWidth=6;c.stroke();
    c.fillStyle="#5a4a6a";for(const x of[.36,.64]){c.beginPath();c.arc(w*x,h*.4,w*.07,0,7);c.fill();c.fillRect(w*x-w*.06,h*.48,w*.12,h*.26)}
    if(n==="icon-comfort"){c.strokeStyle="#5a4a6a";c.lineWidth=5;c.beginPath();c.moveTo(w*.4,h*.55);c.lineTo(w*.6,h*.55);c.stroke()}else if(n==="icon-joke"){c.strokeStyle="#5a4a6a";c.lineWidth=4;c.beginPath();c.arc(w*.5,h*.3,w*.12,.2,2.9);c.stroke()}else{c.fillStyle="#2f7470";c.font="bold "+(h*.34|0)+"px serif";c.fillText("?",w*.44,h*.36)}}
  else{ell(w/2,h/2,w/2,h/2,"rgba(255,255,255,.5)")}})}
function paintBack(c,w,h){const lg=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  c.fillStyle=lg(0,HORIZON,"#86c8d0","#f6e0b8");c.fillRect(0,0,w,HORIZON+2);
  let g=c.createRadialGradient(SUN[0],SUN[1],4,SUN[0],SUN[1],190);g.addColorStop(0,"rgba(255,244,210,.95)");g.addColorStop(.3,"rgba(255,222,160,.5)");g.addColorStop(1,"rgba(255,222,160,0)");c.fillStyle=g;c.fillRect(0,0,w,HORIZON+2);
  c.fillStyle="rgba(190,206,214,.8)";c.beginPath();c.moveTo(0,HORIZON);c.lineTo(0,HORIZON-44);c.quadraticCurveTo(50,HORIZON-52,92,HORIZON-20);c.lineTo(122,HORIZON);c.fill();c.beginPath();c.moveTo(w,HORIZON);c.lineTo(w,HORIZON-30);c.quadraticCurveTo(w-40,HORIZON-50,w-84,HORIZON-14);c.lineTo(w-96,HORIZON);c.fill();
  c.fillStyle=lg(HORIZON,h,"#4aa09c","#16424c");c.fillRect(0,HORIZON,w,h-HORIZON);
  g=c.createLinearGradient(SUN[0]-30,HORIZON,SUN[0]+20,h);g.addColorStop(0,"rgba(255,230,170,.5)");g.addColorStop(1,"rgba(255,230,170,0)");c.fillStyle=g;c.beginPath();c.moveTo(SUN[0]-20,HORIZON);c.lineTo(SUN[0]+30,HORIZON);c.lineTo(SUN[0]+90,h);c.lineTo(SUN[0]-60,h);c.fill();
  c.strokeStyle="rgba(255,255,255,.12)";c.lineWidth=2;for(let i=0;i<14;i++){const y=HORIZON+16+i*i*2.2;c.beginPath();c.moveTo(20+(i*53)%90,y);c.lineTo(80+(i*53)%90+i*4,y);c.stroke()}
  const pil=(x0,x1)=>{g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,"#f4eee2");g.addColorStop(.6,"#d8cfbc");g.addColorStop(1,"#8aa0a4");c.fillStyle=g;c.fillRect(x0,BEAM_Y,x1-x0,230);c.fillStyle="rgba(120,130,130,.25)";for(let x=x0+10;x<x1-4;x+=18)c.fillRect(x,BEAM_Y+8,3,220);c.fillStyle="#fbf6ea";c.fillRect(x0-2,BEAM_Y-3,x1-x0+4,8);
    c.fillStyle="rgba(255,255,255,.55)";c.fillRect(x0-6,690,x1-x0+12,12)};
  pil(-30,22);pil(342,w+30);
  const rock=(x0,x1)=>{g=c.createLinearGradient(0,646,0,716);g.addColorStop(0,"#9c9a96");g.addColorStop(1,"#4a5058");c.fillStyle=g;c.beginPath();c.moveTo(x0,646);c.lineTo(x1,646);c.lineTo(x1+14,706);c.lineTo(x0-14,706);c.fill();c.fillStyle="rgba(255,255,255,.5)";c.fillRect(x0-18,696,x1-x0+36,10)};
  rock(0,126);rock(250,360);
  g=c.createLinearGradient(0,BEAM_Y,0,BEAM_Y+BEAM_T);g.addColorStop(0,"#7a5430");g.addColorStop(1,"#3e2814");c.fillStyle=g;c.fillRect(BEAM_X0,BEAM_Y,BEAM_X1-BEAM_X0,BEAM_T);c.fillStyle="rgba(255,226,170,.4)";c.fillRect(BEAM_X0,BEAM_Y,BEAM_X1-BEAM_X0,2)}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#5a7aa0");g.addColorStop(.42,"#f0a860");g.addColorStop(.5,"#d8884a");g.addColorStop(1,"#1c3a48");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#6a4a5a";c.fillRect(0,h*.52,w*.2,h*.48);c.fillRect(w*.8,h*.52,w*.2,h*.48);c.fillStyle="#f5c66a";c.fillRect(w*.18,h*.52,w*.64,5);c.fillStyle="#2a1a2a";c.fillRect(w*.4,h*.52-14,4,14);c.fillRect(w*.52,h*.52-16,4,16)}
})();
