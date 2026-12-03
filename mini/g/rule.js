/* If Everyone Did It (rule): Kant, Level IV. Plan 6 take-over run, brief C.22 of examined-life-build-plan-6.md.
   One painted game = this one file (PAINT.game). Art order: tools/kits/p53/rule.art.md (back, city, atl, kant, plate; the folk and walk sheets are shared).
   Fixed camera (180,390), tight cover (FRAMES-l1.md): the layers are 9:16 paintings shown at 468 x 832 units.
   Rules: three rule cards in each scene. PRESS AND HOLD a card (at least 0.5 s) to test it, free and as often as you like: "Just you" (2 s, a spotlight on you),
   then "Everyone" (the rule spreads outward from you, 4 s). A rule that cannot work for everyone makes the practice collapse; a rule that works for everyone but uses
   someone only as a tool dims one person's inner light (on the chest). TAP a card to adopt it: a right card lights a star; a wrong or means-only card plays its collapse,
   is struck through and costs wrong++. Pad: up / down move the highlight, hold A tests, tap A adopts.
   Stage I: the bread line and the well. Stage II: the market scales and the town crier (means-only cards). Stage III: the promise, then the camera rises over Königsberg,
   all five adopted rules run at once, every light wakes and the five stars join. Lanterns: 2 = wrong <= 2, 3 = wrong = 0. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back:"e694fe0233c05170969e53e01118330e.webp",folk:"8d71803d8af648c046a650f2e2d8c565.webp",walk:"722a3398001272ffef27395bfcc9f0e9.webp",atl:"f1336783ceeaae857ce326d89f54f59c.webp",kant:"f1c95dc7c17825acbf76603570228595.png",city:"627c4c974b44da1f81eaa6158f69de83.webp",plate:"571a030bd8d2c35d974ee5adb924ace8.webp"}; /* back, city, atl, kant, plate arrive with the paintings (art order); folk = shared townsfolk sheet, walk = shared Wanderer */
const COVER=[468,832,-54,-26]; /* tight cover: layer node w,h,x,y in units (FRAMES-l1.md) */
/* atlas rects [x,y,w,h] in px on the props sheet "atl" (placeholders until the art lands); drawn at scale .5 (game size = rect / 2) */
const R={well:[2,2,169,210],stall:[173,2,205,208],stand:[380,2,67,200],beam:[449,2,200,121],podium:[651,2,168,120],crate:[821,2,120,94],bucket:[943,2,54,76],handbell:[999,2,42,76],letter:[1043,2,84,64],purse:[1129,2,49,60],lid:[1180,2,120,59],loaf:[1302,2,52,38]};
const GROUND=345,CLOCK=[61,109,24],LAMPS=[[121,274],[351,274]],BDY=-26; /* ground line y; clock face x,y,radius; lamp heads */
const KANT=[46,428],YOU=[118,430],KH=100; /* Kant's feet; the Wanderer's feet; Kant's height */
const STAR=[[150,150],[198,116],[236,146],[300,100],[334,140]]; /* the constellation (sky, x,y) */
const CARDX=16,CARDW=328,CARDH=58,CARDY=[434,498,562],THUMB=660,TOASTY=250,CAPY=252; /* card box, tops of the three cards, thumb zone, toast and caption y */
const MOUTH=[.5,.575,.5,.11]; /* the well's mouth in the well sprite: x, y, w, h as fractions */
const CITYC=[[70,330],[200,300],[300,380],[110,620],[260,620]],RIVER=[478,556],BRIDGE=[40,311],BRL=[[[62,488],[22,548]],[[290,488],[352,552]]]; /* city: where the five rules start, the river band, the bridges */
const HOLD=.5,TJ=2,TE=6,CITY_T=15.6,BT=3.4; /* hold seconds before a test; "Just you" ends; test end; city moment length; bloom length */
const STG=[[0,1],[2,3],[4]]; /* scenes of each stage */
const ARTY=182; /* the artifact cue floats in the sky, clear of the stage banner band (y 215 to 245) */
const GOLD=0xF5C66A,GOLD2=0xD9A93A,LEAD=0x100B15,AMBER=0xE0A040,NAVY=0x1E2E55,CREAM=0xFFF2D0;
const RCOL=[0xF5C66A,0xFFA868,0x9CC8FF,0xB8F0A0,0xE8A0D8]; /* one colour for each adopted rule in the city */
const TINT=[0xE8C9B0,0xC9D2F0,0xF2DDA8,0xB8E0C8,0xE0C0F0,0xF0C8A8,0xC0E0F0],PAL=["#8a5a3a","#5a6a9a","#9a7a3a","#4a7a6a","#7a4a7a","#9a5a4a","#4a6a8a"];
/* the five scenes. o = object feet; p = seven townsfolk feet; vic = the person whose light a means-only card dims; cv = how far a collapse pulls people in.
   c = the three cards [text, kind]: [right, then the two others]; "means" works for everyone but uses someone as a tool. Card order is shuffled with s.seed. */
const SC=[
 {id:"bread",nm:"The bread line",o:[292,416],cv:.7,vic:-1,p:[[226,428],[198,428],[170,428],[250,402],[326,402],[150,402],[212,402]],
  c:[["Take only what I need, and wait my turn","ok"],["Let my friends cut in ahead of me","bad"],["Skip the line if I am in a hurry","bad"]]},
 {id:"well",nm:"The well",o:[268,416],cv:.7,vic:-1,p:[[190,428],[162,428],[222,436],[330,430],[304,402],[204,402],[150,402]],
  c:[["Put the lid back after I draw water","ok"],["Leave the lid off, since someone else will close it","bad"],["Draw all the water I want while the well is full","bad"]]},
 {id:"scales",nm:"The market scales",o:[284,416],cv:.2,vic:2,p:[[176,428],[206,402],[236,434],[326,430],[312,402],[150,402],[340,404]],
  c:[["Weigh every sack true, whoever is watching","ok"],["Pay the porter only if someone is watching","means"],["Press my thumb on the scale when I can","bad"]]},
 {id:"crier",nm:"The town crier",o:[284,416],cv:0,vic:1,p:[[176,428],[208,432],[240,430],[284,386],[326,430],[150,402],[340,404]],
  c:[["Tell the news as I heard it, plainly","ok"],["Praise people so they will vote for me","means"],["Spread the news before I check it is true","bad"]]},
 {id:"promise",nm:"The promise",o:[262,416],cv:0,vic:-1,p:[[196,428],[226,432],[262,430],[302,430],[332,404],[170,404],[250,402]],
  c:[["Make only promises I mean to keep","ok"],["Promise comfort to a friend, even if I cannot keep it","bad"],["Borrow money and promise to repay, knowing I cannot","bad"]]}];
const RN=[[-.5,.2],[.3,-.4],[.7,.5],[-.2,.8],[.5,-.7],[-.8,-.3],[.1,.1]]; /* fixed scatter offsets for a collapse */
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,ss=k=>{k=cl(k,0,1);return k*k*(3-2*k)};
const snd=n=>{if(typeof sfx==="function")try{sfx("ru_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.ru_test){Object.assign(SFX,{
  ru_test:()=>{aTone(AN(19),.05,{v:.035,type:"triangle",lp:2400});aTone(AN(7),.4,{v:.04,type:"triangle",lp:900,at:.03})}, /* clock tick + spotlight */
  ru_spread:()=>aArp([0,4,7,12,16],.07,{d:.5,v:.04,lp:2600}), /* rising arpeggio, the rule spreads outward */
  ru_collapse:()=>{aTone(AN(5),.3,{to:AN(-4),v:.055,lp:900});aTone(AN(0),.4,{to:AN(-10),v:.05,lp:700,at:.12});aNoise(.55,{f:700,to:250,q:.5,a:.08,v:.04})}, /* falling notes, the scene breaks up */
  ru_dim:()=>aTone(AN(17),.8,{to:AN(2),v:.035,lp:1600,type:"triangle"}), /* thin falling tone, the chest light fades */
  ru_adopt:()=>{aTone(AN(15),1.1,{v:.07,a:.004,type:"triangle"});aTone(AN(15)*2.4,.6,{v:.02});aTone(AN(22),1,{v:.05,at:.09,type:"triangle"});aArp([24,28,31],.07,{d:.4,v:.025,at:.2,type:"sine"})}, /* clock chime, the star lights */
  ru_const:()=>{aArp([0,7,12,16,19],.12,{d:2,v:.045,type:"sine",lp:2200});aTone(AN(-12),2.4,{v:.04,type:"triangle",lp:500})}, /* choir chord, the stars join */
  ru_nope:()=>aTone(AN(-4),.12,{v:.04,type:"triangle",lp:700}),
  ru_strike:()=>{aTone(AN(-5),1.6,{v:.06,type:"triangle",lp:900});aTone(AN(-5)*2.4,.8,{v:.02,lp:1400})}});
  if(typeof GAP!=="undefined"){GAP.ru_test=.1;GAP.ru_nope=.1}}

/* ---------- rules ---------- */
function rnd(s){s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647}
function startScene(s){const sc=SC[s.si],o=sc.c.map((c,i)=>({t:c[0],k:c[1],i}));
  for(let i=2;i>0;i--){const j=(rnd(s)*(i+1))|0,t=o[i];o[i]=o[j];o[j]=t}
  Object.assign(s,{cards:o,struck:[0,0,0],sel:-1,press:null,tau:0,tci:-1,holding:false,runT:0,tspd:1,fired:0,sT:0,cardT:0,toast:0,adT:0,out:null,pdy:0,lit:[1,1,1,1,1,1,1]})}
function fillTo(s,n){const cnt=[0,2,4][n];while(s.adopted.length<cnt){s.adopted.push(s.adopted.length);s.skip++}} /* a practice or Walk on start counts the earlier rules as adopted */
function setStage(s,n){s.st=n;s.stT=0;s.stWrong=0;s.city=null;s.scn=0;s.si=STG[n][0];fillTo(s,n);startScene(s)}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
function cardAt(x,y){if(x<CARDX||x>CARDX+CARDW)return -1;for(let i=0;i<3;i++)if(y>=CARDY[i]-3&&y<=CARDY[i]+CARDH+3)return i;return -1}
function startTest(s,c){s.holding=true;s.holds++;if(s.tci!==c||s.tau<.01){s.tci=c;s.tau=0;s.fired=0;s.runT=0}s.tspd=1;snd("test");s.fx.push(["test"])}
/* adopt a card: a right card lights a star; any other plays its collapse (or its dimmed light), is struck through and costs wrong */
function adopt(s,ci){if(s.struck[ci]){snd("nope");s.fx.push(["nope",ci]);return}
  const c=s.cards[ci];s.adopts++;s.holding=false;
  if(c.k==="ok"){s.adopted.push(s.si);snd("adopt");s.fx.push(["star",s.adopted.length-1]);s.out={k:"star",t:0};s.runT=0;return}
  s.wrong++;s.stWrong++;s.struck[ci]=1;s.tci=ci;s.tau=Math.max(s.tau,2.4);s.fired=1;s.runT=2.4;s.tspd=2;s.adT=2.4;s.toast=4;s.fx.push(["wrong",ci]);
  if(s.stWrong%2===0&&typeof miniTry==="function")miniTry()} /* every second wrong card in a stage counts as a try, so Walk on can come after a struggle */
function nextScene(s){const L=STG[s.st];
  if(s.scn+1<L.length){s.scn++;s.si=L[s.scn];startScene(s)}
  else if(s.st<2)s.out={k:"art",t:0};
  else{s.out={k:"city",t:0};s.city={t:0,k:0,wake:0,join:0,sim:0,maxSim:0,fired:0}}}
/* the outros: a star (1.5 s), a stage artifact (2.3 s), and the city moment of Stage III */
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="star"){if(o.t>=1.5)nextScene(s)}
  else if(o.k==="art"){if(o.t>=2.3){if(s.st<2)goStage(s,s.st+1);else return"win"}}
  else{const c=s.city,t=o.t;c.t=t;c.k=eio(cl((t-.4)/3.5,0,1));let n=0;
    for(let j=0;j<5;j++){const a=3.6+.18*j;if(t>=a&&t<a+6.5)n++;if(t>=a&&!(c.fired>>j&1)){c.fired|=1<<j;if(j===0)snd("spread")}}
    c.sim=n;c.maxSim=Math.max(c.maxSim,n);c.wake=cl((t-3.8)/5.5,0,1);c.join=cl((t-9.6)/3.4,0,1);
    if(t>=9.6&&!(c.fired&32)){c.fired|=32;snd("const")}
    if(t>=CITY_T)s.out={k:"art",t:0}}}

PAINT.game({id:"rule",who:"kant",land:"l4",title:"If Everyone Did It",
  setup:["Choose a rule for yourself.","Then we’ll see what happens when everyone chooses it too."],
  how:"Hold a card to test it. Tap a card to choose it.",
  goal:"Find rules that everyone could live by, without using anyone as a tool.",
  ctl:"Hold a card to test it; tap to choose it (arrows, hold Z tests, Z chooses).",
  stages:["Clockwork Town","Ends, Not Means","The Kingdom of Ends"],
  lines:[null,"A rule can work for everyone and still use someone as a tool. Watch the people, not only the square.","One more. The oldest test I know: a promise you don’t mean to keep."],
  win:"Five rules the whole square can live by. The starry heavens above me, and the moral law within me.",
  walk:["Take the watch. My neighbours set theirs by my walk.","Take the chart. Check your rules against it.","Take the map. I hardly ever left Königsberg. I didn’t need to."],
  fl:["You found rules the whole square could live by.","You looked before you chose, and chose well.","Every rule held for everyone, and no one was used as a tool."],
  flNext:["Hold a card longer, and watch the people.","Test every card, and watch each person’s light."],
  pad:true,ab:true,bloomT:BT,art:ART,
  init(s){Object.assign(s,{wrong:0,tests:0,holds:0,adopts:0,seed:20261,fx:[],adopted:[],kst:0,au:null,tst:[0,0,0,0,0],skip:0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;s.sT+=dt;s.cardT=Math.min(1,s.cardT+dt);
    /* input first: taps on a card (press), the A key, the pad highlight, then releases */
    const free=!s.out&&s.adT<=0&&s.cardT>=.35;
    if(free){for(const tp of inp.taps||[]){if(tp.y>THUMB||s.press)continue;const c=cardAt(tp.x,tp.y);if(c>=0){s.sel=c;s.press={c,t:0,k:0}}}
      if(inp.aTap&&!s.press&&s.sel>=0)s.press={c:s.sel,t:0,k:1};
      const dy=Math.sign(inp.dy||0),mv=inp.uTap?-1:inp.dTap?1:(dy&&dy!==s.pdy?dy:0);s.pdy=dy;if(mv)s.sel=s.sel<0?(mv<0?2:0):cl(s.sel+mv,0,2)}
    else if(s.press){s.press=null;s.holding=false}
    const p=s.press;
    if(p){const rel=p.k?!inp.a:(!inp.down||(inp.ups&&inp.ups.length>0));
      if(rel){s.press=null;if(s.holding)s.holding=false;else adopt(s,p.c)}
      else{p.t+=dt;if(p.t>=HOLD&&!s.holding)startTest(s,p.c)}}
    /* the test clock: it runs while you hold (or while a wrong card plays its collapse) and rewinds quickly when you let go */
    if(s.holding||s.runT>0){s.tau=Math.min(TE,s.tau+dt*s.tspd);if(s.runT>0)s.runT-=dt}else{s.tau=Math.max(0,s.tau-dt*5);s.tspd=1;if(s.tau===0)s.fired=0}
    if(s.tau>=TJ&&!(s.fired&1)){s.fired|=1;snd("spread");s.fx.push(["spread"])}
    if(s.holding&&s.tau>=TJ)s.tst[s.si]=1; /* this scene was tested: a test reached "Everyone" while held */
    const cd=s.tci>=0?s.cards[s.tci]:null;
    if(cd&&s.tau>=4.5&&!(s.fired&2)){s.fired|=2;if(cd.k==="bad"){snd("collapse");s.fx.push(["bad"])}else if(cd.k==="means"){snd("dim");s.fx.push(["dim"])}}
    const dim=cd&&cd.k==="means"&&s.tau>=4.4,vic=SC[s.si].vic;
    for(let i=0;i<7;i++)s.lit[i]+=((dim&&i===vic?.08:1)-s.lit[i])*Math.min(1,dt*1.8);
    s.toast=Math.max(0,s.toast-dt);s.adT=Math.max(0,s.adT-dt);
    if(s.st===0&&s.si===0&&!s.kst&&s.sT>=1.6){s.kst=1;snd("strike");s.fx.push(["strike"])} /* the town clock strikes as Kant passes */
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  /* 3 = wrong 0, 2 = wrong <= 2, both only with tests that reached "Everyone" in at least 3 of the 5 scenes (lead decision: random adopting could earn 2); scenes skipped by a practice or Walk on start lower the need */
  rate(s){const tn=(s.tst||[]).reduce((a,b)=>a+b,0),need=Math.max(1,5-(s.skip||0)-2);return tn<need?1:s.wrong===0?3:s.wrong<=2?2:1},
  /* auto: in each scene it holds a card that is not right for a full test (this plays the hold path), then taps the right card;
     hooks: s.autoWrong = n adopts n wrong cards first; s.autoNoTest skips the test hold */
  auto(s,inp){if(s.out||s.adT>0||s.cardT<.5)return;const A=s.au||(s.au={});
    if(A.si!==s.si){A.si=s.si;A.ph=s.autoNoTest?2:0;A.t=s.t}
    const ok=s.cards.findIndex(c=>c.k==="ok"),bd=s.cards.findIndex((c,i)=>c.k!=="ok"&&!s.struck[i]),cy=i=>CARDY[i]+CARDH/2;
    if(A.ph===0){if(s.t-A.t>.3){A.ph=1;A.t=s.t;const x=180,y=cy(bd);inp.taps=[{x,y}];inp.tap={x,y};inp.down={x,y};inp.fingers=1}return}
    if(A.ph===1){const x=180,y=cy(bd);if(s.t-A.t>=6.3){A.ph=2;inp.down=null;inp.ups=[{x,y,t:6300}]}else{inp.down={x,y};inp.fingers=1}return}
    if(s.autoWrong>0&&bd>=0){s.autoWrong--;P.autoTap(inp,180,cy(bd));return}
    P.autoTap(inp,180,cy(ok))},

  /* ---------- view ---------- */
  build(s){const V={T:{},ext:[],bsi:-1,ct:[],rest:{}};s.V=V;
    V.scene=P.scene({land:"l4",layers:[{key:"city",depth:.44},{key:"back",depth:.45}],fallback:{sky:["#1c2a4a","#8a5a3a"]}});
    V.lay={};for(const L of V.scene.layers)V.lay[L.key]=L;
    if(!P.tex("city"))V.scene.setLayer("city",cityTex());if(!P.tex("back"))V.scene.setLayer("back",townTex());
    fit(V.lay.city.node,1,0);fit(V.lay.back.node,1,BDY);
    V.grade=P.grade&&P.grade("l4");P.vignette&&P.vignette({strength:.4});V.bloomFx=P.bloom&&P.bloom({strength:.4});
    V.lamp=LAMPS.map(p=>P.light({x:p[0],y:p[1],r:100,color:AMBER,intensity:.4,flicker:.35}));V.clockL=P.light({x:CLOCK[0],y:CLOCK[1],r:56,color:0xFFE0A0,intensity:0});
    V.youL=P.light({x:YOU[0],y:YOU[1]-40,r:100,color:0xFFE9B0,intensity:0});V.objL=P.light({x:0,y:0,r:60,color:GOLD,intensity:0});
    V.night=P.sprite(PIXI.Texture.WHITE,{x:-60,y:-40,w:W+120,h:H+80,ax:0,ay:0,tint:0x0A1030,alpha:0,parent:P.world,z:200});
    V.grey=P.sprite(P.radial("ru-grey",128,[[0,"rgba(120,118,134,.85)"],[1,"rgba(120,118,134,0)"]]),{x:250,y:400,w:340,h:200,parent:P.world,alpha:0,z:120});
    V.figs=new PIXI.Container();V.figs.zIndex=50;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    const gl=P.radial("ru-gl",64,[[0,"rgba(255,238,176,1)"],[.4,"rgba(255,192,92,.45)"],[1,"rgba(255,160,50,0)"]]),sh=P.radial("ru-sh",64,[[0,"rgba(10,8,24,.55)"],[1,"rgba(10,8,24,0)"]]);V.glt=gl;
    V.sh=[];for(let i=0;i<9;i++)V.sh.push(P.sprite(sh,{w:i===8?60:46,h:i===8?14:11,ay:.5,parent:V.figs,alpha:.8}));
    const fa=!!P.tex("folk");V.fk=SC[0].p.map((p,i)=>{const w=i%2===1,h=P.frames({tex:"folk",cols:6,rows:1,count:6,fps:1,anchor:[.5,.97],clips:{stand_m:[0,0],cheer_m:[1,1],stand_w:[3,3],cheer_w:[4,4]},
      style:{kind:"thinker",height:62,palette:{cloak:PAL[i],skin:"#E2CDB8",trim:"#5a4030"}}},{x:p[0],y:p[1],scale:fa?.52:1,parent:V.figs});if(fa)h.set({tint:TINT[i]});h.w=w;h.pose="";return h});
    const wa=!!P.tex("walk");V.you=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:12,anchor:[.5,1],clips:{idle:[0,0],walk:[8,23]},style:{kind:"wanderer",height:90}},{x:YOU[0],y:YOU[1],scale:wa?.45:1,parent:V.figs});
    const ka=!!P.tex("kant");V.kant=P.frames({tex:"kant",cols:4,rows:1,count:4,fps:1,anchor:[.5,.97],clips:{stand:[0,0],stride:[1,1],gesture:[2,2],look:[3,3]},
      style:{kind:"thinker",height:KH,palette:{cloak:"#2A2A30",skin:"#E3CDB4",trim:"#8A6A3A"}}},{x:KANT[0],y:KANT[1],scale:ka?.5:1,parent:V.figs});V.kant.pose="";
    V.cl=[];for(let i=0;i<8;i++)V.cl.push(P.sprite(gl,{w:30,h:30,tint:0xFFD98A,parent:P.fx,blend:"add",alpha:0})); /* chest lights: seven townsfolk and you */
    V.O={};for(const n of Object.keys(R)){const r=R[n];V.O[n]=P.sprite(tex(V,n),{ax:.5,ay:1,w:r[2]/2,h:r[3]/2,parent:V.figs});V.O[n].visible=false}
    V.O.beam.anchor.set(.5,.06);V.O.letter.anchor.set(.5,.5);V.O.loaf2=[1,2].map(()=>P.sprite(tex(V,"loaf"),{ax:.5,ay:.5,w:26,h:20,parent:V.figs}));V.O.loaf2.forEach(q=>q.visible=false);
    V.water=new PIXI.Graphics();V.figs.addChild(V.water);V.ring=new PIXI.Graphics();V.ring.zIndex=2;V.figs.addChild(V.ring);
    V.clk=new PIXI.Graphics();V.clk.zIndex=60;P.world.addChild(V.clk);
    V.stars=STAR.map(p=>P.sprite(P.make("ru-star",64,64,paintStar),{x:p[0],y:p[1],w:34,h:34,parent:P.fx,blend:"add",alpha:.2}));V.cons=new PIXI.Graphics();V.cons.blendMode="add";P.fx.addChild(V.cons);
    V.cp=[];V.cpt=[];for(let i=0;i<CP.length;i++){V.cp.push(P.sprite(gl,{x:CP[i][0],y:CP[i][1],w:16,h:16,tint:0xFFD08A,parent:P.fx,blend:"add",alpha:0}))}V.rings=new PIXI.Graphics();V.rings.blendMode="add";P.fx.addChild(V.rings);
    V.artC=new PIXI.Container();V.artC.position.set(W/2,ARTY);V.artC.alpha=0;P.ui.addChild(V.artC);V.artG=new PIXI.Graphics();V.artC.addChild(V.artG);V.artK=-1;
    const FF="Georgia, 'Times New Roman', serif",st={fontFamily:FF,fontSize:16,fill:CREAM,align:"center",wordWrap:true,wordWrapWidth:284,lineHeight:19};
    V.cd=[0,1,2].map(i=>{const c=new PIXI.Container(),g=new PIXI.Graphics(),tx=new PIXI.Text({text:"",style:st});tx.anchor.set(.5);tx.position.set(CARDW/2,CARDH/2-4);c.addChild(g,tx);c.pivot.set(CARDW/2,CARDH/2);c.position.set(CARDX+CARDW/2,CARDY[i]+CARDH/2);P.ui.addChild(c);return{c,g,tx,key:-1,txt:""}});
    V.cap=new PIXI.Container();V.capG=new PIXI.Graphics();V.capT=new PIXI.Text({text:"",style:{fontFamily:FF,fontSize:16,fill:GOLD,letterSpacing:1}});V.capT.anchor.set(.5);V.cap.addChild(V.capG,V.capT);V.cap.position.set(236,CAPY+14);V.capS="";P.ui.addChild(V.cap);
    V.toast=new PIXI.Container();V.toastG=new PIXI.Graphics();V.toastG.roundRect(0,0,328,56,14).fill({color:LEAD,alpha:.92}).roundRect(3,3,322,50,12).fill({color:NAVY,alpha:.95}).roundRect(3,3,322,50,12).stroke({width:2,color:GOLD});
    V.toastT=new PIXI.Text({text:"Could everyone live by that one? Look at the square. Choose again.",style:Object.assign({},st,{wordWrapWidth:296})});V.toastT.anchor.set(.5);V.toastT.position.set(164,28);V.toast.addChild(V.toastG,V.toastT);V.toast.position.set(16,TOASTY);V.toast.alpha=0;P.ui.addChild(V.toast);
    V.plate=P.sprite(P.tex("plate")||P.make("ru-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:390,ty:390,zoom:1,tz:1,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,sc=SC[s.si],T=s.tau,cd=s.tci>=0&&T>0?s.cards[s.tci]:null,kd=cd?cd.k:"",ci=cd?cd.i:-1,bk=V.bk,bl=bk!=null,c=s.city;
    if(V.bsi!==s.si)placeScene(s,V,sc);
    const ck=bl?1-eio(cl((bk-.08)/.4,0,1)):(c?c.k:0),o=sc.o;
    /* the layers: town fades to the city as the camera rises (a crossfade under Reduce Motion) */
    fit(V.lay.back.node,rm?1:1+.16*ck,(rm?0:60*ck)+BDY);V.lay.back.node.alpha=1-ss(ck);fit(V.lay.city.node,rm?1:1.2-.2*ck,0);
    const nb=[0,.2,.38][s.st],nt=bl?lerp(.5,.82,eo(cl(bk/.6,0,1))):lerp(nb,.5,ck); /* night falls in code: a little more with each stage, deep over the city */
    V.night.alpha=Math.min(.7,nt*.62);const night=cl(nt,0,1);
    V.lamp.forEach(l=>l.set({intensity:(.34+.5*night)*(1-ss(ck))}));
    V.figs.alpha=1-cl(ck*1.6,0,1);V.clk.alpha=1-ss(ck);
    const rad=T>TJ?(T-TJ)/2.4*320:-1,cp=kd==="bad"?cl((T-4.5)/1.4,0,1):0,fl=kd==="ok"||kd==="means"?cl((T-2.4)/1.6,0,1):0,chr=bl?1:cl((T-5.2)/.5,0,1);
    /* the Wanderer and the townsfolk: the rule spreads outward from you as a ring; a collapse pulls people in and then apart; a smooth square cheers */
    const y0=YOU[1],sx=cd?14*eio(cl(T/1.2,0,1)):0,yx=YOU[0]+sx;V.you.c.position.set(yx,y0);V.you.face(1);V.you.play(sx>0&&sx<14?"walk":"idle");V.sh[8].position.set(yx,y0);
    const lk=[.45,.8,.8][s.st];
    for(let i=0;i<7;i++){const p=sc.p[i],bx=p[0],by=p[1],d=Math.hypot(bx-yx,by-y0),reached=rad>=d,h=V.fk[i];let x=bx,y=by;
      if(fl>0&&reached)x+=(sc.id==="bread"?12:0)*fl;
      let face=bx<o[0]?1:-1,away=0;
      if(cp>0){const cv=sc.cv,conv=Math.min(1,cp*2);away=Math.max(0,cp*2-1);x=lerp(bx,o[0]+RN[i][0]*34,cv*conv);y=by+RN[i][1]*conv*5*cv;const sg=x<o[0]?-1:1;x+=sg*(34+RN[i][0]*8)*away;if(away>.3)face=-face}
      y=Math.min(y,430);h.c.position.set(x,y);h.c.zIndex=y;h.face(face);
      const vic=i===sc.vic&&kd==="means",pose=(bl||(chr>0&&!vic&&(kd==="ok"||kd==="means")))?"cheer":"stand",nm=pose+(h.w?"_w":"_m");if(h.pose!==nm){h.pose=nm;h.play(nm)}
      if(P.tex("folk"))h.set({tint:cp>0?mixc(TINT[i],0x8A8A9A,cp*.6):TINT[i]});
      V.sh[i].position.set(x,y);V.sh[i].zIndex=y-1;
      const lv=bl?1:s.lit[i],wv=reached?cl((rad-d)/60,0,1):0;V.cl[i].position.set(x,y-34);V.cl[i].alpha=cl(lk*lv*(1+.3*wv)*(1-ss(ck)),0,1)*(bl?1.25:1);V.cl[i].width=V.cl[i].height=(bl?44:30)*(.5+.5*lv)+8*wv}
    V.cl[7].position.set(yx,y0-40);V.cl[7].alpha=.5*lk*(1-ss(ck));V.cl[7].width=V.cl[7].height=28;V.you.c.zIndex=y0;
    /* Kant: walks in at the very start of Stage I, points at the square while you test, looks up at the end */
    let kp="stand",kx=KANT[0],ky=KANT[1];
    if(s.st===0&&s.si===0&&s.sT<2.6){kp="stride";const k=eo(s.sT/2.6);kx=lerp(-26,KANT[0],k);ky-=rm?0:2*Math.abs(Math.sin(s.sT*7))*(1-k)}
    else if(bl&&bk>.45)kp="look";else if(!bl&&((s.holding&&T>.3)||(s.sT<2.2&&s.si>0)||(s.out&&s.out.k==="art")))kp="gesture";
    if(V.kant.pose!==kp){V.kant.pose=kp;V.kant.play(kp)}V.kant.c.position.set(kx,ky);V.kant.c.zIndex=ky;V.kant.c.rotation=P.tex("kant")||rm?0:(kp==="look"?-.05:0);V.sh[7].position.set(kx,KANT[1]);
    /* spotlight, spreading ring, grey fall-out */
    V.youL.set({x:yx,y:y0-44,intensity:cd?(T<TJ?.8*eio(cl(T/.5,0,1)):.35):0});
    const g=V.ring;g.clear();if(rad>0&&!rm&&T<TE+.4){const a=.55*(1-cl(rad/330,0,1));g.ellipse(yx,y0,rad,rad*.22).stroke({width:3,color:GOLD,alpha:a}).ellipse(yx,y0,rad*.97,rad*.21).stroke({width:8,color:GOLD,alpha:a*.25})}
    V.grey.alpha=cp*.55;
    objView(s,V,sc,ci,kd,T,cp,fl);
    /* cards: slide in, press and pulse, struck, progress bar while testing */
    const co=s.out,fade=(co&&co.k==="star"?1-cl((co.t-1.1)/.4,0,1):co?0:1)*(1-cl(ck*3,0,1));
    for(let i=0;i<3;i++){const q=V.cd[i],cr=s.cards[i],on=s.sel===i,pr=s.press&&s.press.c===i,st=s.struck[i],star=co&&co.k==="star"&&cr.k==="ok",tp=s.tci===i&&T>0?Math.round(T/TE*28):0;
      if(q.txt!==cr.t){q.txt=cr.t;q.tx.text=cr.t}
      const key=(on?1:0)+(st?2:0)+(pr?4:0)+(star?8:0)+tp*16;if(q.key!==key){q.key=key;drawCard(q.g,on,!!st,!!pr,!!star,tp/28);q.tx.style.fill=st?0x9A94A8:CREAM;q.tx.alpha=st?.7:1}
      const a=cl(s.cardT/.35,0,1);q.c.alpha=a*fade;q.c.position.y=CARDY[i]+CARDH/2+(rm?0:(1-eo(cl(s.cardT/.45,0,1)))*24);q.c.scale.set(pr?.985:1)}
    /* caption (the scene, then "Just you" and "Everyone") and the toast */
    const cap=cd?(T<TJ?"Just you":"Everyone"):sc.nm;if(V.capS!==cap){V.capS=cap;V.capT.text=cap;const w=V.capT.width+34;V.capG.clear().roundRect(-w/2,-14,w,28,14).fill({color:LEAD,alpha:.8}).roundRect(-w/2+2,-12,w-4,24,12).stroke({width:1.5,color:GOLD,alpha:.8})}
    V.cap.alpha=(s.toast>0?0:1)*fade;V.toast.alpha=cl(s.toast/.5,0,1)*Math.min(1,(4-s.toast)/.2+.3)*(1-cl(ck*3,0,1));
    /* the clock: hands in code; the stars; the artifact cue; the city */
    drawClock(V.clk,s);V.clockL.set({x:CLOCK[0],y:CLOCK[1],intensity:s.out&&s.out.k==="star"&&s.out.t<1.2?.55*Math.sin(Math.PI*s.out.t/1.2):s.kst&&s.si===0&&s.sT<4?Math.max(0,.5*(1-(s.sT-1.6)/2.4)):0});
    const na=s.adopted.length;
    for(let i=0;i<5;i++){const lit=i<na||bl,pu=rm?0:.12*Math.sin(t/500+i*1.7);V.stars[i].alpha=lit?cl(.85+pu+(bl?.15:0),0,1):.2;const sz=lit?34+(bl?10:0)+(c&&c.join>0?8*Math.sin(Math.PI*cl(c.join*4-i+1,0,1)):0):22;V.stars[i].width=V.stars[i].height=sz}
    const join=bl?1:(c?c.join:0),gc=V.cons;gc.clear();
    for(let i=0;i<4;i++){const f=cl(join*4-i,0,1);if(f>0){const a=STAR[i],b=STAR[i+1],x=lerp(a[0],b[0],f),y=lerp(a[1],b[1],f);gc.moveTo(a[0],a[1]).lineTo(x,y).stroke({width:6,color:GOLD,alpha:.18}).moveTo(a[0],a[1]).lineTo(x,y).stroke({width:1.8,color:0xFFF4D6,alpha:.85})}}
    drawArt(V,s);drawCity(V,s,c,ck,bl);
    for(const e of s.fx)fxEvent(V,s,e,sc);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;V.bk=k;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
const mixc=(a,b,k)=>{const r=((a>>16)&255)*(1-k)+((b>>16)&255)*k,g=((a>>8)&255)*(1-k)+((b>>8)&255)*k,bl=(a&255)*(1-k)+(b&255)*k;return(r<<16)|(g<<8)|(bl|0)};
function fit(n,sc,dy){const w=COVER[0]*sc,h=COVER[1]*sc;n.width=w;n.height=h;n.x=COVER[2]-(w-COVER[0])/2;n.y=COVER[3]-(h-COVER[1])/2+dy}
/* atlas sprite texture (game size = rect / 2) or a code-painted stand-in */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex("atl",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
/* the scene objects: set up once for each scene (feet and depth); objView moves the ones that move */
function placeScene(s,V,sc){V.bsi=s.si;const O=V.O,o=sc.o,id=sc.id,on=(n,x,y,z)=>{const q=O[n];q.visible=true;q.position.set(x,y);q.zIndex=z==null?y:z};
  for(const n of Object.keys(O)){if(n==="loaf2")O.loaf2.forEach(q=>q.visible=false);else O[n].visible=false}O.loaf.visible=false;
  if(id==="bread"){on("stall",o[0],o[1],o[1]-2);O.loaf.zIndex=500}
  else if(id==="well"){on("well",o[0],o[1],o[1]-2);on("lid",o[0]+60,o[1]-12,o[1]);on("bucket",o[0]-54,o[1]+4)}
  else if(id==="scales"){on("stand",o[0],o[1],o[1]-2);on("beam",o[0],o[1]-96,o[1]-1);on("crate",o[0]-60,o[1]+4);on("purse",o[0]-26,o[1]+5)}
  else if(id==="crier"){on("podium",o[0],o[1],o[1]-2);on("handbell",o[0]+18,sc.p[3][1]-32,sc.p[3][1]+2)}
  else{on("letter",o[0],o[1]-62,500);O.letter.scale.set(.65);on("purse",214,424)}}
function objView(s,V,sc,ci,kd,T,cp,fl){const O=V.O,o=sc.o,id=sc.id,rm=P.rm||!!s.rm,wg=V.water;wg.clear();let ol=0,ox=o[0],oy=o[1]-40;
  if(id==="bread"){O.stall.alpha=1-.3*cp;const ok=kd==="ok",q=[O.loaf,...O.loaf2];
    for(let j=0;j<3;j++){const f=ok?cl((T-2.6-j*.45)/.9,0,1):0,p=sc.p[j],a=q[j];a.visible=f>0;if(f>0){a.position.set(lerp(o[0]-30,p[0]+12*fl,f),lerp(o[1]-52,p[1]-34,f)-(rm?0:26*Math.sin(Math.PI*f)));a.zIndex=500}}
    ol=ok&&T>2.4?.45*fl:0}
  else if(id==="well"){const mx=o[0],my=o[1]-105+MOUTH[1]*105,mw=MOUTH[2]*84.7,mh=MOUTH[3]*105+3,lv=ci===2?1-cp:1,mu=ci===1?cp:0;
    wg.zIndex=o[1]-1;wg.ellipse(mx,my+(1-lv)*2,mw*.5*.92,mh*.5*.92).fill({color:mixc(0x5C8EC8,0x6A6048,mu),alpha:.15+.8*lv*(1-.4*mu)}).ellipse(mx-8,my-2,9,2).fill({color:0xFFFFFF,alpha:.25*lv*(1-mu)});
    const ph=kd==="ok"&&T>.4&&T<5.2?((T-.4)%1.6)/1.6:-1,on=kd==="ok"&&T>=5.2||ph>=.55,lid=O.lid;if(!lid.bs)lid.bs=lid.scale.x;lid.scale.set(lid.bs*(on?.75:1));lid.position.set(on?mx:o[0]+60,on?my-3:o[1]-12);lid.zIndex=on?o[1]+2:o[1];
    O.bucket.y=o[1]+4-((ci===0||ci===2)&&T>2&&!rm?8*Math.abs(Math.sin(T*3)):0);ol=ci===0&&T>2.4?.4*fl:0;oy=my}
  else if(id==="scales"){const a=ci===2&&T>2?.4*Math.sin(Math.min(T-2,2.6)*2.1)+.42*cp*cl(T-4.5,0,1):(kd?.03*Math.sin(T*2):0);O.beam.rotation=rm?a*.5:a;O.stand.alpha=1-.3*cp;ol=kd&&kd!=="bad"&&T>2.4?.4*fl:0}
  else if(id==="crier"){const sw=kd==="bad"&&T>2?.5:kd&&T>2?.2:0;O.handbell.rotation=rm?0:Math.sin(T*(kd==="bad"?9:5))*sw;oy=o[1]-70;ol=kd==="ok"&&T>2.4?.35*fl:0}
  else{const L=O.letter;L.alpha=1-.75*cp;L.rotation=.3*cp;L.y=o[1]-62+10*cp+(rm?0:2*Math.sin(s.t*1.6));ol=kd==="ok"&&T>2.4?.6*fl:0;ox=L.x;oy=L.y;O.purse.alpha=1-.5*cp}
  V.objL.set({x:ox,y:oy,r:70,intensity:ol})}
function fxEvent(V,s,e,sc){if(!P.burst)return;const rm=P.rm||!!s.rm,k=e[0],YP=[YOU[0],YOU[1]-30];
  if(k==="test"){if(!rm)P.pulse(YP[0],YP[1],{color:0xFFE9B0,r:60,dur:.5});P.burst(YP[0],YP[1],{preset:"sparks",n:6,color:0xFFE9B0})}
  else if(k==="spread"){if(!rm)P.pulse(YP[0],YP[1],{color:GOLD,r:150,dur:.9});P.burst(YP[0],YP[1],{preset:"sparks",n:10,color:GOLD})}
  else if(k==="bad"){for(let i=0;i<5;i++)P.burst(sc.p[i][0],sc.p[i][1]-20,{preset:"dust",n:7,color:0xB8B0C4});P.burst(sc.o[0],sc.o[1]-30,{preset:"dust",n:12,color:0x9A94A8})}
  else if(k==="dim"){const v=sc.p[Math.max(0,sc.vic)];if(!rm)P.pulse(v[0],v[1]-34,{color:0x8890B8,r:36,dur:.8});P.burst(v[0],v[1]-34,{preset:"dust",n:8,color:0x8890B8})}
  else if(k==="star"){const p=STAR[Math.min(4,e[1])];P.burst(p[0],p[1],{preset:"sparks",n:16,color:GOLD});if(!rm){P.pulse(p[0],p[1],{color:GOLD,r:50,dur:.7});P.pulse(CLOCK[0],CLOCK[1],{color:0xFFE0A0,r:50,dur:.8})}}
  else if(k==="strike"){if(!rm)P.pulse(CLOCK[0],CLOCK[1],{color:0xFFE0A0,r:60,dur:1})}
  else if(k==="wrong"){P.burst(CARDX+CARDW/2,CARDY[e[1]]+CARDH/2,{preset:"dust",n:10,color:0x9A94A8})}
  else if(k==="nope"){P.burst(CARDX+CARDW/2,CARDY[e[1]]+CARDH/2,{preset:"dust",n:4,color:0x9A94A8})}}
/* a card: lead line, deep-blue glass, gold frame; lit when held or highlighted; struck cards are dull; a progress bar shows the test (a tick at "Just you" / "Everyone") */
function drawCard(g,on,st,pr,star,prog){const w=CARDW,h=CARDH;g.clear();
  g.roundRect(0,0,w,h,16).fill({color:LEAD,alpha:.92}).roundRect(3,3,w-6,h-6,14).fill({color:star?0x6A5A2A:st?0x2A2A3E:(on||pr)?0x34508A:NAVY,alpha:st?.78:.94})
   .roundRect(3,3,w-6,(h-6)*.45,14).fill({color:0xFFFFFF,alpha:.07}).roundRect(3,3,w-6,h-6,14).stroke({width:2.5,color:on||pr||star?0xFFE08A:GOLD,alpha:st?.4:1}).roundRect(8,8,w-16,h-16,10).stroke({width:1,color:GOLD,alpha:.3});
  if(on&&!st)g.roundRect(-2,-2,w+4,h+4,18).stroke({width:3,color:GOLD,alpha:.35});
  if(prog>0){const bw=w-56;g.roundRect(28,h-9,bw,4,2).fill({color:LEAD,alpha:.7}).roundRect(28,h-9,bw*prog,4,2).fill({color:AMBER}).rect(28+bw/3-1,h-11,2,8).fill({color:GOLD})}
  if(st)g.moveTo(26,h/2-3).lineTo(w-26,h/2-3).stroke({width:2,color:0xC8A060,alpha:.8})}
/* the clock: two hands in code on the painted face (the painting has none) */
function drawClock(g,s){g.clear();const x=CLOCK[0],y=CLOCK[1],m=(s.adopted.length*3)*6*Math.PI/180,h=(5*30+s.adopted.length*1.5)*Math.PI/180;
  g.moveTo(x,y).lineTo(x+Math.sin(h)*CLOCK[2]*.5,y-Math.cos(h)*CLOCK[2]*.5).stroke({width:3,color:0x2A2030,cap:"round"}).moveTo(x,y).lineTo(x+Math.sin(m)*CLOCK[2]*.78,y-Math.cos(m)*CLOCK[2]*.78).stroke({width:2,color:0x2A2030,cap:"round"}).circle(x,y,2.5).fill({color:0x2A2030})}
/* the artifact cue of a stage outro: a pocket watch, a star chart, a map, floating in (code drawing; the page shows the artifact card) */
function drawArt(V,s){const o=s.out,g=V.artG,k=o&&o.k==="art"?s.st:-1;if(k<0){V.artC.alpha=0;return}
  if(V.artK!==k){V.artK=k;g.clear();
    if(k===0){g.circle(0,0,34).fill({color:LEAD}).circle(0,0,31).fill({color:0xC8C8D2}).circle(0,0,27).fill({color:0xF4EEDC});for(let i=0;i<12;i++){const a=i*Math.PI/6;g.moveTo(Math.sin(a)*22,-Math.cos(a)*22).lineTo(Math.sin(a)*25,-Math.cos(a)*25).stroke({width:1.5,color:0x4A3A30})}
      g.moveTo(0,0).lineTo(0,-16).stroke({width:2.5,color:0x2A2030,cap:"round"}).moveTo(0,0).lineTo(12,4).stroke({width:2,color:0x2A2030,cap:"round"}).rect(-4,-44,8,10).fill({color:0xC8C8D2}).circle(0,-48,7).stroke({width:3,color:0xC8C8D2})}
    else if(k===1){g.circle(0,0,36).fill({color:LEAD}).circle(0,0,33).fill({color:0x1E2E55}).circle(0,0,33).stroke({width:2.5,color:GOLD});const q=[[-14,-12],[2,-20],[16,-8],[8,10],[-10,14]];
      q.forEach((p,i)=>{if(i)g.moveTo(q[i-1][0],q[i-1][1]).lineTo(p[0],p[1]).stroke({width:1.2,color:GOLD,alpha:.7});g.circle(p[0],p[1],2.6).fill({color:0xFFF4D6})})}
    else{g.roundRect(-34,-24,68,48,4).fill({color:LEAD}).roundRect(-31,-21,62,42,3).fill({color:0xE8D4A4}).moveTo(-10,-21).lineTo(-10,21).stroke({width:1,color:0xB89A64}).moveTo(12,-21).lineTo(12,21).stroke({width:1,color:0xB89A64})
      .moveTo(-24,6).quadraticCurveTo(-8,-14,6,2).quadraticCurveTo(16,12,26,-8).stroke({width:2,color:0x7A5A34}).circle(6,2,3).fill({color:0xB23A48})}}
  const t=o.t,a=cl(t/.5,0,1)*cl((2.3-t)/.4,0,1);V.artC.alpha=a;V.artC.y=ARTY-(P.rm||s.rm?0:10*eo(cl(t/1.2,0,1)))}
/* the city moment: lights wake as the five rules pass; rings in five colours; the stars are drawn above */
const CP=(()=>{const r=P.rng?P.rng(31):()=>Math.random(),o=[];for(let n=0;n<400&&o.length<72;n++){const x=24+r()*312,y=n%2?262+r()*190:572+r()*160,br=BRIDGE.some(b=>Math.abs(x-b)<14);if(y>RIVER[0]-14&&y<RIVER[1]+12&&!br)continue;o.push([x,y])}
  for(const b of BRL)for(let i=0;i<3;i++)o.push([lerp(b[0][0],b[1][0],i/2+.0),lerp(b[0][1],b[1][1],i/2)]);return o})();
const WT=CP.map(p=>{let m=99;CITYC.forEach((c,j)=>{m=Math.min(m,3.6+.18*j+Math.hypot(p[0]-c[0],p[1]-c[1])*.55/95*1.8)});return m});
function drawCity(V,s,c,ck,bl){const g=V.rings;g.clear();const on=ck>.25,t=bl?20:(c?c.t:0);
  for(let i=0;i<V.cp.length;i++){const q=V.cp[i],a=on?ss((t-WT[i])/.8):0;q.alpha=a*(.7+.3*Math.sin(s.t*1.3+i))*cl(ck*1.5,0,1)*(bl?cl(1-(V.bk-.1)/.3,0,1):1);q.width=q.height=13+3*a}
  if(on&&c&&!bl)for(let j=0;j<5;j++){const r=(t-(3.6+.18*j))*95;if(r>0&&r<430)g.ellipse(CITYC[j][0],CITYC[j][1],r,r*.55).stroke({width:2.6,color:RCOL[j],alpha:.6*(1-r/430)*ck})}}
/* bloom 3.4 s: back to the square at night, Kant looks up, the stars join, a light in every person, the plate fades in over the last second.
   2 lanterns add moon shafts, 3 add fireflies. */
function bloomView(s,V,k){const fl=s._fl||1,rm=P.rm||!!s.rm;
  if(!V.bl){V.bl={};if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:250,y:-40,angle:12,count:4,length:720,width:70,color:0xBFD0FF,alpha:0});if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:100,y:300,w:260,h:300,parent:P.fx,rate:8})}
  if(V.bl.sh)V.bl.sh.set({alpha:.16*cl(k*2,0,1)*ss((k-.2)/.3)});
  V.plate.alpha=rm?1:cl((k-(BT-1)/BT)/(1/BT),0,1)}

/* ---------- code stand-ins: used when the paintings are missing ---------- */
function paintStar(c,w){const m=w/2,g=c.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,"rgba(255,246,214,1)");g.addColorStop(.25,"rgba(255,214,120,.55)");g.addColorStop(1,"rgba(255,190,80,0)");c.fillStyle=g;c.fillRect(0,0,w,w);
  c.fillStyle="rgba(255,248,224,.95)";c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?4:m*.8;c.lineTo(m+Math.sin(a)*r,m-Math.cos(a)*r)}c.closePath();c.fill()}
function townTex(){return P.make("ru-town",234,416,(c,w,h)=>{const X=u=>(u+54)*w/468,Y=v=>(v+26)*h/832,rr=P.rng(11),gY=Y(GROUND);
  let g=c.createLinearGradient(0,0,0,gY);g.addColorStop(0,"#16204a");g.addColorStop(.55,"#5a4a6a");g.addColorStop(1,"#e0a040");c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){c.fillStyle="rgba(255,244,214,"+(.15+rr()*.25)+")";c.fillRect(X(30+rr()*320),Y(30+rr()*90),1.5,1.5)}
  c.fillStyle="#5a3030";c.fillRect(X(228),Y(228),X(252)-X(228),Y(322)-Y(228));c.beginPath();c.moveTo(X(228),Y(240));c.lineTo(X(240),Y(190));c.lineTo(X(252),Y(240));c.fill();
  for(let i=0;i<9;i++){const x0=108+i*29,t=215+rr()*34,col=["#8a4a34","#7a3a2e","#9a5a3a","#6a3a3a"][i%4];c.fillStyle=col;c.beginPath();c.moveTo(X(x0),Y(GROUND));c.lineTo(X(x0),Y(t+16));c.lineTo(X(x0+7),Y(t+16));c.lineTo(X(x0+7),Y(t+8));c.lineTo(X(x0+14),Y(t+8));c.lineTo(X(x0+14),Y(t));c.lineTo(X(x0+22),Y(t));c.lineTo(X(x0+22),Y(t+8));c.lineTo(X(x0+29),Y(t+8));c.lineTo(X(x0+29),Y(GROUND));c.fill();
    for(let r=0;r<4;r++)for(let q=0;q<2;q++){c.fillStyle=rr()<.55?"rgba(255,206,120,.85)":"rgba(40,26,40,.8)";c.fillRect(X(x0+5+q*12),Y(t+26+r*20),X(x0+10)-X(x0+5),Y(t+38+r*20)-Y(t+30+r*20))}}
  c.fillStyle="#7a7a86";c.fillRect(X(14),Y(60),X(108)-X(14),Y(330)-Y(60));c.fillStyle="#5a5a68";c.fillRect(X(94),Y(60),X(108)-X(94),Y(330)-Y(60));c.fillStyle="#8a5a2e";c.beginPath();c.moveTo(X(10),Y(70));c.lineTo(X(61),Y(26));c.lineTo(X(112),Y(70));c.fill();
  c.fillStyle="#E9DFC4";c.beginPath();c.arc(X(61),Y(136),X(26+54)-X(54),0,7);c.fill();c.strokeStyle="#4a3a30";c.lineWidth=2;c.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6,r0=(X(26+54)-X(54));c.beginPath();c.moveTo(X(61)+Math.sin(a)*r0*.82,Y(136)-Math.cos(a)*r0*.82);c.lineTo(X(61)+Math.sin(a)*r0*.94,Y(136)-Math.cos(a)*r0*.94);c.stroke()}
  g=c.createLinearGradient(0,gY,0,h);g.addColorStop(0,"#b07a4a");g.addColorStop(.4,"#5a4036");g.addColorStop(1,"#1a1424");c.fillStyle=g;c.fillRect(0,gY,w,h-gY);
  for(let i=0;i<70;i++){c.fillStyle="rgba(20,12,24,.12)";c.fillRect(rr()*w,gY+rr()*(h-gY),3+rr()*5,1)}
  for(const lx of [120,342]){c.fillStyle="#1a1420";c.fillRect(X(lx)-1,Y(274),2,Y(340)-Y(274));c.fillStyle="rgba(200,190,170,.6)";c.fillRect(X(lx)-4,Y(262),8,Y(280)-Y(262))}})}
function cityPaint(c,w,h,X,Y,night){const rr=P.rng(5),S=w/360;let g=c.createLinearGradient(0,0,0,Y(245));g.addColorStop(0,night?"#0a1030":"#16204a");g.addColorStop(1,night?"#3a3050":"#c88a50");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle=night?"#20182c":"#6a5058";c.fillRect(0,Y(245),w,h-Y(245));
  const blocks=(y0,y1)=>{for(let n=0;n<150;n++){const x=rr()*360,y=y0+rr()*(y1-y0),bw=14+rr()*22,bh=10+rr()*14;c.fillStyle=["#8a4a34","#7a3a2e","#9a5a3a","#6a3a3a"][n%4];if(night)c.globalAlpha=.7;c.fillRect(X(x),Y(y),bw*S,bh*S);c.globalAlpha=1;
    if(night||rr()<.3){c.fillStyle="rgba(255,210,120,"+(night?.9:.6)+")";c.fillRect(X(x+3),Y(y+3),3*S,3*S)}}};blocks(255,458);blocks(536,740);
  g=c.createLinearGradient(0,Y(RIVER[0]),0,Y(RIVER[1]));g.addColorStop(0,"#26386a");g.addColorStop(.5,night?"#6a5a6a":"#c08a5a");g.addColorStop(1,"#1a2850");c.fillStyle=g;c.fillRect(0,Y(RIVER[0]),w,Y(RIVER[1])-Y(RIVER[0]));
  c.fillStyle=night?"#e8c880":"#8a7a6a";for(const b of BRIDGE)c.fillRect(X(b-14),Y(RIVER[0]-4),28*S,(RIVER[1]-RIVER[0]+8)*S);
  c.fillStyle=night?"#5a3a40":"#6a3a34";c.fillRect(X(182),Y(380),16*S,40*S);c.beginPath();c.moveTo(X(182),Y(380));c.lineTo(X(190),Y(330));c.lineTo(X(198),Y(380));c.fill();
  if(night){c.fillStyle="rgba(255,214,130,.9)";for(let n=0;n<160;n++)c.fillRect(X(rr()*360),Y(262+rr()*470),1.5,1.5);
    c.strokeStyle="rgba(255,226,150,.9)";c.lineWidth=1.2;c.beginPath();STAR.forEach((p,i)=>{i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1]))});c.stroke();c.fillStyle="#FFF4D6";STAR.forEach(p=>{c.beginPath();c.arc(X(p[0]),Y(p[1]),2.2,0,7);c.fill()})}}
function cityTex(){return P.make("ru-city",234,416,(c,w,h)=>cityPaint(c,w,h,u=>(u+54)*w/468,v=>(v+26)*h/832,false))}
function paintPlate(c,w,h){cityPaint(c,w,h,u=>u*w/360,v=>v*h/780,true)}
/* code-painted stand-ins for each atlas sprite (used only when the art is missing) */
function fbTex(n){const r=R[n]||[0,0,80,80],w=r[2],h=r[3];return P.make("ru-fb-"+n,w,h,(c)=>{
  const gr=(a,b)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);return q},rc=(x,y,ww,hh,f)=>{c.fillStyle=f;c.fillRect(x*w,y*h,ww*w,hh*h)};
  if(n==="stall"){rc(.06,.5,.88,.42,gr("#9a6a3a","#4a2c18"));for(let i=0;i<8;i++)rc(.05+i*.115,.06,.115,.3,i%2?"#F0E4C8":"#A0612E");rc(.1,.4,.8,.1,"#6a4020");for(let i=0;i<5;i++){c.fillStyle="#D9A45A";c.beginPath();c.ellipse(w*(.2+i*.15),h*.46,w*.06,h*.05,0,0,7);c.fill()}c.fillStyle="#2a1810";c.beginPath();c.arc(w*.22,h*.93,h*.07,0,7);c.arc(w*.78,h*.93,h*.07,0,7);c.fill()}
  else if(n==="well"){rc(.12,.52,.76,.44,gr("#8a8478","#4a463e"));c.fillStyle="#1a1824";c.beginPath();c.ellipse(w*.5,h*.62,w*.26,h*.08,0,0,7);c.fill();rc(.14,.08,.05,.5,"#4a3020");rc(.81,.08,.05,.5,"#4a3020");c.fillStyle="#7a4a2a";c.beginPath();c.moveTo(w*.06,h*.14);c.lineTo(w*.5,0);c.lineTo(w*.94,h*.14);c.fill();rc(.2,.2,.6,.04,"#3a2418")}
  else if(n==="lid"){c.fillStyle=gr("#a0723e","#5a3a1c");c.beginPath();c.ellipse(w*.5,h*.55,w*.46,h*.36,0,0,7);c.fill();c.strokeStyle="#3a2412";c.lineWidth=3;c.stroke();c.fillStyle="#2a2a30";c.fillRect(w*.44,h*.2,w*.12,h*.1)}
  else if(n==="bucket"){c.fillStyle=gr("#9a6a3a","#4a2c18");c.beginPath();c.moveTo(w*.15,h*.3);c.lineTo(w*.85,h*.3);c.lineTo(w*.75,h*.95);c.lineTo(w*.25,h*.95);c.fill();c.strokeStyle="#6a4a2a";c.lineWidth=3;c.beginPath();c.arc(w*.5,h*.3,w*.34,Math.PI,0);c.stroke()}
  else if(n==="loaf"){c.fillStyle=gr("#E8B060","#A06A30");c.beginPath();c.ellipse(w*.5,h*.55,w*.46,h*.4,0,0,7);c.fill();c.strokeStyle="rgba(120,70,30,.6)";c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.moveTo(w*(.3+i*.2),h*.3);c.lineTo(w*(.36+i*.2),h*.6);c.stroke()}}
  else if(n==="purse"){c.fillStyle=gr("#7a4a2a","#3a2214");c.beginPath();c.moveTo(w*.3,h*.25);c.quadraticCurveTo(w*.02,h*.9,w*.5,h*.96);c.quadraticCurveTo(w*.98,h*.9,w*.7,h*.25);c.fill();rc(.34,.18,.32,.1,"#E0A040")}
  else if(n==="letter"){rc(.06,.12,.88,.76,gr("#F0E4C4","#C8B484"));c.fillStyle="#B23A48";c.beginPath();c.arc(w*.5,h*.5,h*.14,0,7);c.fill();rc(.06,.46,.88,.07,"#B23A48")}
  else if(n==="handbell"){rc(.42,.5,.16,.46,"#6a4020");c.fillStyle=gr("#E0B050","#8a5a20");c.beginPath();c.moveTo(w*.22,h*.5);c.quadraticCurveTo(w*.2,h*.1,w*.5,h*.08);c.quadraticCurveTo(w*.8,h*.1,w*.78,h*.5);c.fill()}
  else if(n==="stand"){rc(.4,.04,.2,.88,gr("#B08040","#5a3a1c"));c.fillStyle="#6a4a2a";c.beginPath();c.ellipse(w*.5,h*.94,w*.42,h*.05,0,0,7);c.fill()}
  else if(n==="beam"){rc(.04,.08,.92,.06,"#B08040");c.strokeStyle="#6a4a2a";c.lineWidth=2;for(const x of [.12,.88]){c.beginPath();c.moveTo(w*.5,h*.1);c.lineTo(w*x,h*.62);c.stroke();c.fillStyle=gr("#C89850","#7a5a2a");c.beginPath();c.ellipse(w*x,h*.68,w*.11,h*.1,0,0,7);c.fill()}}
  else if(n==="crate"){rc(.3,.5,.6,.46,gr("#9a6a3a","#4a2c18"));c.fillStyle="#C8B484";c.beginPath();c.ellipse(w*.28,h*.66,w*.26,h*.3,0,0,7);c.fill();c.beginPath();c.ellipse(w*.44,h*.3,w*.22,h*.24,0,0,7);c.fill()}
  else{rc(.06,.4,.88,.55,gr("#9a6a3a","#4a2c18"));rc(.02,.32,.96,.1,"#6a4020");rc(.14,.08,.04,.3,"#5a3a1c");rc(.82,.08,.04,.3,"#5a3a1c");rc(.14,.08,.72,.04,"#5a3a1c")}})}
})();
