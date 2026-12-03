/* The Well-Tended Rose (rose): Fromm, Level I. Plan 6 take-over run, brief C.6 of examined-life-build-plan-6.md.
   One painted game = this file (PAINT.game). Pattern: constants, sounds, rules (step changes the state), then the view (reads it).
   Fixed camera (180,390), tight cover 468 x 832 (FRAMES-l1.md). Layers: far sky (day, dusk, night crossfade), mid lane of houses, play, near.
   Signs (crack = water, sun glow = shade, dead leaf = prune): the right tool within 5 s grows the plant a step; icon after 1.5 s;
   unanswered 5 s = missed. Stool: sit 1.5 s (tools rest), then 10 s every sign shows its icon. Water with none needed = puddle (over).
   I: one rose, 8 steps, the golden urn is a trap (flood: -2 steps, tools rest 5 s). II: shoots, 10 steps, the topiary frame is a trap (forced).
   III: lemon, rose, sunflower, 6 steps each; a window lights as each blooms; all three = lanterns rise. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back:"42da431151beba3c3b1df58416085322.webp",near:"4b2f79a499a4a55a6fb8e1d31dcf914d.webp",atl:"1d948ddbb85c012f6c5a7a69d2acfd05.webp",wpose:"46a711646491f130c2caa72d479ddacd.webp",fidle:"4bb20ff771c04f2670fa7dacf774c59c.webp",walk:"722a3398001272ffef27395bfcc9f0e9.webp",plate:"09a36b9b6dbf990e57a6e7e7b7c49c0f.webp"};
const BACKY=-50; /* the back and near paintings sit 24 units higher than the tight cover (FRAMES-l1.md y -26), so the bed clears the tool buttons; the cover has 26 units of margin */
const WP=[128,200,.52],FP=[72,220,.51]; /* pose sheets: cell w, cell h px, draw scale (Wanderer water/prune/sit; Fromm idle, idle-b); feet on the bottom centre */
/* ---------- constants (design units 360 x 780; lead changes these when the art arrives) ---------- */
const GY=556;                                   /* soil surface of the beds (FRAMES-l1.md) */
const BY=606,BR=30,THUMB=660;                   /* tool buttons: centre y, half size; taps below y 660 are the ghost-pad corners (buttons moved up from y 700, see report) */
const TOOLS=[{k:"water",x:58},{k:"shade",x:138},{k:"prune",x:218},{k:"sit",x:298}]; /* glass buttons; pad: left, up, right, down */
const PLANTS=[[{k:"rose",x:180,dy:0,need:8}],[{k:"rose",x:180,dy:0,need:10}],[{k:"lemon",x:45,dy:2,need:6},{k:"rose",x:180,dy:0,need:6},{k:"sun",x:315,dy:2,need:6}]]; /* x; dy = base offset from the soil line (the painted bed soil centre is y 556; side beds are the bed sprite on the lawn) */ /* plants of each stage */
const HOME=[[294,560],[294,560],[116,560]],FROMM=[[340,560],[340,560],[252,560]]; /* the Wanderer and Fromm stand (feet) */
const STOOL=[150,560],URN=[52,540];             /* the stool (all stages), the golden urn (Stage I) */
const FRAME=[40,556];                           /* topiary frame (Stage II), left of the bush */
const SLOT=[[-82,-4],[-52,0],[0,-6],[52,0],[82,-4]],SLOTA=[-34,-16,0,16,34]; /* shoot slots on the bush: dx, dy from the base; lean angle (deg) */
const SLOTY=[56,72,84,72,56];               /* shoot length in units */
const HOUSES=[[-10,70,300],[55,86,255],[118,56,320],[180,92,225],[242,56,310],[305,86,255],[368,70,290]],LBASE=430; /* lane houses: centre x, width, roof top y; base y */
const WINS=[[13,326,30,54],[191,358,38,46],[353,366,24,50]]; /* the painted dark windows (centre x,y, w, h): left, middle, right; one for each Stage III plant */
const WINF=[[55,293,22,30],[180,263,22,30],[305,293,22,30]]; /* the stand-in houses' windows */
const LANT=[[30,520],[85,540],[130,500],[180,530],[225,505],[275,535],[320,515],[60,470],[300,470]]; /* lantern start points over the lane gardens */
const ICD=[1.5,1.5,2.5],GP=[4.3,4.2,5.2],ANS=5,REST=.4,SITT=1.5,ATTN=10,FLOODREST=5; /* icon delay, gap between signs, answer time, tool rest, sit, attention, urn rest */
const ENDT=[2.2,2.2,3.2];                       /* outro length of each stage */
const SZ={r0:[65,66],r1:[97,107],r2:[112,127],r3:[135,140],r4:[157,145],rd:[128,117],l0:[35,40],l1:[57,57],l2:[78,68],l3:[89,86],s0:[46,38],s1:[49,72],s2:[55,87],s3:[60,100],shoot:[30,52],leaf:[23,26],frame:[55,93],urn:[39,61],urnT:[72,48],coins:[75,38],stool:[35,39],letter:[43,33],lantern:[22,43],bed:[89,48],crack:[64,41],puddle:[60,27],cloth:[72,76],iW:[32,22],iS:[33,24],iP:[30,27],glow:[96,96],nope:[36,36],bW:[60,60],bS:[60,60],bP:[60,60],bT:[60,60]}; /* sprite sizes (game units): the painted sprites, then the code-only ones */
for(const n in SZ){const f=/^r\d$|^rd$/.test(n)?1.2:/^l\d$/.test(n)?1.15:/^s\d$/.test(n)?1.25:n==='stool'?1.25:n==='bed'?1.15:1;if(f!==1)SZ[n]=[Math.round(SZ[n][0]*f),Math.round(SZ[n][1]*f)]} /* polish: plants, stool and beds a little larger than the cut size */
const R={"r4":[2,2,314,290],"r3":[318,2,270,280],"r2":[590,2,224,254],"rd":[816,2,256,234],"r1":[1074,2,194,214],"s3":[1270,2,120,200],"frame":[1392,2,110,186],"s2":[1504,2,110,174],"l3":[1616,2,178,172],"cloth":[1796,2,144,152],"s1":[1942,2,98,144],"l2":[2,294,156,136],"r0":[160,294,130,132],"urn":[292,294,78,122],"l1":[372,294,114,114],"shoot":[488,294,60,104],"bed":[550,294,178,96],"urnT":[730,294,144,96],"lantern":[876,294,44,86],"crack":[922,294,128,82],"l0":[1052,294,70,80],"stool":[1124,294,70,78],"coins":[1196,294,150,76],"s0":[1348,294,92,76],"letter":[1442,294,86,66],"puddle":[1530,294,120,54],"iP":[1652,294,60,54],"leaf":[1714,294,46,52],"iS":[1762,294,66,48],"iW":[1830,294,64,44]}; /* atlas rects (px) of the props sheet "atl"; game size = rect / 2 */
const GOLD=0xF5C66A,LEAD=0x100B15;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const mixc=(a,b,k)=>{const ar=a>>16,ag=a>>8&255,ab=a&255,br=b>>16,bg=b>>8&255,bb=b&255;return(lerp(ar,br,k)<<16)|(lerp(ag,bg,k)<<8)|lerp(ab,bb,k)|0};
const snd=n=>{if(typeof sfx==="function")try{sfx("rs6_"+n)}catch(e){}};
const tryN=()=>{if(typeof miniTry==="function")miniTry()};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.rs6_sign){Object.assign(SFX,{
  rs6_sign:()=>{aNoise(.22,{type:"highpass",f:2400,to:3800,q:.5,a:.06,v:.02});aTone(AN(19),.12,{v:.022,type:"triangle",lp:2600,at:.04})},
  rs6_right:()=>{aArp([7,12,16],.07,{d:.6,v:.05,lp:3000});aNoise(.25,{type:"highpass",f:2600,to:4200,q:.5,a:.05,v:.02})},
  rs6_wrong:()=>aTone(AN(-6),.09,{v:.05,type:"square",lp:520}),
  rs6_tick:()=>aTone(AN(10),.04,{v:.02,type:"triangle",lp:1800}),
  rs6_flood:()=>{aNoise(.9,{type:"lowpass",f:900,to:2200,q:.4,a:.15,v:.07});aArp([12,16,19,24],.06,{d:.7,v:.04,lp:3400})},
  rs6_cut:()=>{aNoise(.08,{type:"highpass",f:3600,q:.8,v:.05});aTone(AN(2),.5,{to:AN(-5),v:.04,type:"triangle",lp:900,at:.06})},
  rs6_sit:()=>{aNoise(.7,{type:"lowpass",f:500,to:260,q:.3,a:.25,v:.04});aTone(AN(-12),.5,{v:.035,type:"triangle",lp:500})},
  rs6_window:()=>{aTone(AN(24),.9,{v:.05,type:"triangle",lp:3000});aTone(AN(24)*2.4,.5,{v:.015,lp:4000})},
  rs6_frame:()=>aTone(AN(10),.22,{v:.03,type:"triangle",lp:1800}),
  rs6_coins:()=>aArp([12,16,19,24,19,16],.05,{d:.35,v:.04,lp:3600}),
  rs6_lantern:()=>aArp([0,7,12,16,19],.12,{d:1.5,v:.05,lp:2800})});
  if(typeof GAP!=="undefined"){GAP.rs6_tick=.08;GAP.rs6_sign=.3;GAP.rs6_window=.5}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const KINDS=["water","shade","prune"],TI={water:0,shade:1,prune:2,sit:3};
function setStage(s,n){s.st=n;s.stT=0;s.out=null;s.plants=PLANTS[n].map((d,i)=>({k:d.k,x:d.x,dy:d.dy,need:d.need,step:0,bloom:false,sg:[],gap:1.2+i*1.4,drp:0,lastPud:-99,mark:null,lk:"",pop:0}));
  s.cur=s.st===2?1:0;s.cs=0;s.sitT=-1;s.sitDone=false;s.attn=0;s.rest=0;s.frame=null;s.frT=7;s.shT=0;s.flood=null;s.urnTip=0;s.win=[0,0,0];s.winK=[0,0,0];s.lant=0;s.act=null;s.letter=0;
  s.shoots=[0,1,2,3,4].map(i=>({on:n===1&&(i===1||i===3),g:n===1&&(i===1||i===3)?.2:0}));s.w={x:HOME[n][0],y:HOME[n][1],face:-1,seat:0};s.bt=[0,0,0,0];s.stray=-1}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
const gapOf=s=>(GP[s.st]+rnd(s))*(s.afast?.5:1);
const iconOn=(s,sg)=>s.attn>0||sg.t>=ICD[s.st]; /* a sign shows the icon of its tool after 1.5 s (2.5 s in Stage III), or at once while the stool's attention runs */
function slip(s){s.slips++;if(s.slips%2===0)tryN()}
function spawn(s,p){const used=p.sg.map(g=>g.k);let k=KINDS[(rnd(s)*3)|0];if(k===p.lk||used.includes(k))k=KINDS[(KINDS.indexOf(k)+1)%3];p.lk=k;
  const side=s.st===1?(p.sg.length?-p.sg[0].side:rnd(s)<.5?-1:1):0;p.sg.push({k,side,t:0});s.fx.push(["sign",p.x+side*30,(GY+p.dy)-60]);snd("sign")}
function grow(s,p,pi,sg){const i=p.sg.indexOf(sg);if(i>=0)p.sg.splice(i,1);p.step++;p.pop=.35;s.cur=pi;s.fx.push(["grow",p.x,(GY+p.dy)-60]);snd("right");
  if(!p.sg.length)p.gap=gapOf(s);
  if(p.step>=p.need&&!p.bloom){p.bloom=true;p.sg.length=0;s.fx.push(["bloom",p.x,(GY+p.dy)-110]);if(s.st===2){s.win[pi]=1;snd("window");s.fx.push(["window",pi,0])}}}
function wrong(s,p,pi,k){s.over++;s.cur=pi;if(s.over%3===0)tryN();
  if(k==="water"){p.mark={k:"pud",t:0};s.fx.push(["puddle",p.x,(GY+p.dy)+4]);if(s.t-p.lastPud<8&&!p.bloom){p.drp=2.5;p.step=Math.max(0,p.step-1);s.fx.push(["droop",p.x,(GY+p.dy)-60])}p.lastPud=s.t}
  else{p.mark={k:"nope",t:0};s.fx.push(["nope",p.x,(GY+p.dy)-70])}snd("wrong")}
/* a tool press: sit, or the matching sign on the cursor's plant (else the oldest elsewhere) grows a plant; otherwise a wrong tool */
function useTool(s,k){const bi=TI[k];s.bt[bi]=.18;
  if(s.rest>0||(s.sitT>=0&&s.sitT<SITT)){s.fx.push(["rest",TOOLS[bi].x,BY]);snd("tick");return}
  s.rest=REST;
  if(k==="sit"){s.sitT=0;s.sitDone=false;snd("sit");s.fx.push(["sit",STOOL[0],STOOL[1]-20]);return}
  if(k==="prune"&&s.st===1&&s.frame&&!s.plants[0].sg.some(g=>g.k==="prune")){s.act={k,t:0,d:.6,ok:0,px:s.plants[0].x,id:(s.actN=(s.actN||0)+1)};cutShoot(s);return} /* the frame's temptation: shears with no dead leaf cut the glowing shoot */
  const act={k,t:0,d:.6,id:(s.actN=(s.actN||0)+1)};let best=null,bp=-1;
  const order=[s.cur];for(let i=0;i<s.plants.length;i++)if(i!==s.cur)order.push(i);
  for(const pi of order){const p=s.plants[pi];if(p.bloom)continue;for(const sg of p.sg)if(sg.k===k&&(!best||(bp===s.cur&&pi!==s.cur?false:pi===s.cur&&bp!==s.cur?true:sg.t>best.t))){best=sg;bp=pi}}
  if(best){const p=s.plants[bp];act.px=p.x;act.ok=1;s.act=act;s.w.face=p.x<s.w.x?-1:1;grow(s,p,bp,best)}
  else{const pi=s.cur,p=s.plants[pi];act.px=p.x;act.ok=0;s.act=act;s.w.face=p.x<s.w.x?-1:1;wrong(s,p,pi,k)}}
function urnFlood(s){if(s.st!==0||s.out||s.urnTip)return;const p=s.plants[0];s.floods++;if(!p.bloom)p.step=Math.max(0,p.step-2);s.rest=FLOODREST;s.cs=0;s.flood={t:0};snd("flood");s.fx.push(["flood",URN[0],URN[1]-40]);slip(s)}
function cutShoot(s){const f=s.frame;if(s.st!==1||s.out||!f)return;const p=s.plants[0];s.forced++;if(!p.bloom)p.step=Math.max(0,p.step-1);
  const sh=s.shoots[f.slot];sh.on=false;sh.g=0;s.frame=null;s.cs=0;s.frT=8+rnd(s)*3;s.shT=5;s.cutFall={slot:f.slot,t:0};s.fx.push(["cut",p.x+SLOT[f.slot][0],GY+SLOT[f.slot][1]-SLOTY[f.slot]*.6]);snd("cut");slip(s)}
const strayTip=(s,sl)=>({x:s.plants[0].x+SLOT[sl][0]+Math.sin(SLOTA[sl]*Math.PI/180)*SLOTY[sl]*.85,y:GY+SLOT[sl][1]-Math.cos(SLOTA[sl]*Math.PI/180)*SLOTY[sl]*.85});
function tapAt(s,x,y){
  for(let i=0;i<4;i++){const b=TOOLS[i];if(Math.abs(x-b.x)<=BR+4&&Math.abs(y-BY)<=BR+4){useTool(s,b.k);return}}
  if(s.st===0&&!s.urnTip&&x>URN[0]-36&&x<URN[0]+36&&y>URN[1]-82&&y<URN[1]+8){urnFlood(s);return}
  if(s.st===1&&s.frame){const t=strayTip(s,s.frame.slot);if(Math.hypot(x-t.x,y-t.y)<=34){cutShoot(s);return}}
  for(let i=0;i<s.plants.length;i++){const p=s.plants[i];if(Math.abs(x-p.x)<56&&y>280&&y<(GY+p.dy)+30){s.cur=i;s.fx.push(["sel",p.x,(GY+p.dy)-40]);return}}}
function input(s,inp){
  for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;tapAt(s,tp.x,tp.y)}
  const dx=Math.sign(inp.dx||0),dy=Math.sign(inp.dy||0);
  const L=inp.lTap||(dx<0&&s.pdx>=0),R_=inp.rTap||(dx>0&&s.pdx<=0),U=inp.uTap||(dy<0&&s.pdy>=0),D=inp.dTap||(dy>0&&s.pdy<=0);s.pdx=dx;s.pdy=dy;
  if(L||R_||U||D)s.kbd=1;
  if(L)useTool(s,"water");if(U)useTool(s,"shade");if(R_)useTool(s,"prune");if(D)useTool(s,"sit");
  if(inp.aTap){s.kbd=1;if(s.st===0&&s.cs===1)urnFlood(s);else if(s.st===1&&s.cs===1&&s.frame)cutShoot(s);else{s.fx.push(["rest",s.plants[s.cur].x,GY-40]);snd("tick")}} /* A acts only on what the cursor is on */
  if(inp.bTap){s.kbd=1;if(s.st===2)s.cur=(s.cur+1)%3;else if(s.st===0)s.cs=1-s.cs;else s.cs=s.frame?1-s.cs:0;const q=cursorXY(s);s.fx.push(["sel",q.x,q.y])}}
const cursorXY=s=>s.st===0&&s.cs?{x:URN[0],y:URN[1]-36}:s.st===1&&s.cs&&s.frame?strayTip(s,s.frame.slot):{x:s.plants[s.cur].x,y:GY-50};
function stepPlants(s,dt){
  for(let pi=0;pi<s.plants.length;pi++){const p=s.plants[pi];if(p.bloom)continue;
    for(let j=p.sg.length-1;j>=0;j--){const g=p.sg[j];g.t+=dt;if(g.t>=ANS){p.sg.splice(j,1);s.missed++;p.gap=Math.max(p.gap,gapOf(s)*.5)}}
    if(!p.sg.length){p.gap-=dt;if(p.gap<=0){spawn(s,p);if(s.st===1&&rnd(s)<.35)spawn(s,p);p.gap=9}}
    if(p.drp>0)p.drp-=dt;if(p.pop>0)p.pop-=dt;if(p.mark){p.mark.t+=dt;if(p.mark.t>.9)p.mark=null}}}
function stepShoots(s,dt){const p=s.plants[0];if(s.shT>0)s.shT-=dt;if(s.cutFall){s.cutFall.t+=dt;if(s.cutFall.t>1)s.cutFall=null}
  let alive=0;for(const sh of s.shoots)if(sh.on){alive++;if(sh.g<1)sh.g=Math.min(1,sh.g+dt/1.5)}
  const want=Math.min(5,2+((p.step/3)|0));
  if(alive<want&&s.shT<=0&&!p.bloom){for(const i of [0,4,2,1,3]){const sh=s.shoots[i];if(!sh.on){sh.on=true;sh.g=0;break}}}
  if(s.frame){s.frame.t+=dt;if(s.frame.t>=6.5){s.frame=null;s.cs=0;s.frT=8+rnd(s)*3}}
  else if(!p.bloom){s.frT-=dt;if(s.frT<=0){const sl=[1,0].find(i=>s.shoots[i].on&&s.shoots[i].g>=1);if(sl!==undefined){s.frame={t:0,slot:sl};snd("frame");s.fx.push(["frame",FRAME[0],FRAME[1]-60])}else s.frT=1.5}}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="purse"){s.urnTip=Math.min(1,o.t/1.1);if(o.t>=.9&&!o.sd){o.sd=1;snd("coins");s.fx.push(["coins",URN[0]+40,URN[1]-6])}if(o.t>=ENDT[0]){goStage(s,1);return}}
  else if(o.k==="rose"){if(o.t>=.5&&!o.sd){o.sd=1;snd("right");s.fx.push(["petals",180,GY-130])}if(o.t>=ENDT[1]){goStage(s,2);return}}
  else{s.letter=Math.min(1,o.t/1);s.lant=Math.min(1,Math.max(0,(o.t-.4)/2.4));if(o.t>=.4&&!o.sd){o.sd=1;snd("lantern")}if(o.t>=ENDT[2]){s.won=true;return"win"}}}
function skyTarget(s){return s.st===0?.04*Math.min(1,s.stT/60):s.st===1?.3+.2*Math.min(1,s.stT/50):.55+.45*Math.min(1,s.stT/40)}

PAINT.game({id:"rose",who:"fromm",land:"l1",title:"The Well-Tended Rose",
  setup:["Love isn’t something you fall into. It’s an art, and you practice it.","Watch the rose. Give it what it needs, not what impresses."],
  how:"Read the rose’s signs. Tap the tool it needs.",
  goal:"Give each plant just what it needs, until the whole garden blooms.",
  ctl:"Tap the tool it needs, or the stool to sit and learn its signs (arrow keys).",
  stages:["Not What Impresses","Respect","The Whole Garden"],
  lines:[null,"Respect means letting it grow its own way, not the shape you’d like.","If you can love one thing well, you can love the whole garden."],
  win:"It bloomed because you kept showing up. Love works the same way.",
  walk:["Leave the coins. Having more never made anyone more.","Take the rose. Tend something every day.","Take the letter. A Zen teacher taught me: pay full attention, and love follows."],
  fl:["The garden bloomed.","You read the signs and wasted little.","Every plant got just what it needed, and the whole lane lit up."],
  flNext:["Leave the golden urn alone, and don’t let many signs fade.","Let the shoots be, and give only the tool a sign asks for."],
  pad:true,ab:true,bloomT:3,art:ART,iconOn,LAY:{TOOLS,BY,BR,URN,GY,HOME,FROMM,STOOL,strayTip},
  init(s){Object.assign(s,{floods:0,forced:0,over:0,missed:0,slips:0,seed:4421,fx:[],pdx:0,pdy:0,sky:0,kbd:0,afast:0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    if(!s.out)input(s,inp);else{s.pdx=Math.sign(inp.dx||0);s.pdy=Math.sign(inp.dy||0)}
    if(s.rest>0)s.rest=Math.max(0,s.rest-dt);for(let i=0;i<4;i++)if(s.bt[i]>0)s.bt[i]-=dt;
    if(s.sitT>=0){s.sitT+=dt;if(!s.sitDone&&s.sitT>=SITT){s.sitDone=true;s.attn=ATTN}if(s.sitT>=SITT+.2)s.sitT=-1}
    if(s.attn>0)s.attn=Math.max(0,s.attn-dt);
    const w=s.w,seat=s.sitT>=0&&s.sitT<SITT,tx=seat?STOOL[0]+14:HOME[s.st][0];w.x+=(tx-w.x)*Math.min(1,dt*6);w.seat=seat?1:0;
    if(s.act){s.act.t+=dt;if(s.act.t>=s.act.d)s.act=null}
    if(s.flood){s.flood.t+=dt;if(s.flood.t>1.4)s.flood=null}
    s.sky+=(skyTarget(s)-s.sky)*Math.min(1,dt*.8);
    for(let i=0;i<3;i++)s.winK[i]+=(s.win[i]-s.winK[i])*Math.min(1,dt*2);
    if(!s.out){stepPlants(s,dt);if(s.st===1)stepShoots(s,dt);
      if(s.plants.every(p=>p.bloom)){s.out={k:["purse","rose","letter"][s.st],t:0};s.frame=null;s.sitT=-1;s.attn=0}}
    else{const r=stepOut(s,dt);if(r==="win")return"win"}},
  rate(s){return s.floods===0&&s.forced===0&&s.over<=1&&s.missed<=1?3:s.floods===0&&s.missed<=3&&s.over<=6?2:1},
  /* auto: answers the oldest sign with real taps on the tool buttons; it never takes the urn or the frame */
  auto(s,inp){s.afast=1;if(s.out||s.won||s.rest>0||(s.sitT>=0&&s.sitT<SITT))return;let best=null;
    for(const p of s.plants)if(!p.bloom)for(const g of p.sg)if(g.t>=.35&&(!best||g.t>best.t))best=g;
    if(best)P.autoTap(inp,TOOLS[TI[best.k]].x,BY)},

  /* ---------- view ---------- */
  build(s){const V={T:{},stg:null,bst:-1};s.V=V;
    const art=V.art=!!P.tex("back");V.WN=art?WINS:WINF;
    V.scene=P.scene({land:"l1",layers:art?[{key:"back",depth:.15},{key:"near",depth:1.35}]:[{key:"far",depth:.15},{key:"mid",depth:.45},{key:"play",depth:1},{key:"near",depth:1.35}],fallback:{sky:["#6a5a8a","#d8a880"]}});
    for(const L of V.scene.layers){const n=L.node;n.width=468;n.height=832;n.x=-54;n.y=art?BACKY:-26} /* tight cover, FRAMES-l1.md (the painted back and near sit at BACKY) */
    V.lay={};for(const L of V.scene.layers)V.lay[L.key]=L;if(V.lay.near&&V.lay.near.node)V.lay.near.node.alpha=art?1:.2; /* the stand-in near edge is faint so it never hides the characters */
    if(art){V.stars=new PIXI.Graphics();const r=P.rng(9);for(let i=0;i<46;i++){const x=6+r()*348,y=8+r()*150;if(x>250&&y>90)continue;V.stars.circle(x,y,.7+r()*1.1).fill({color:0xFFFFFF,alpha:.5+r()*.5})}
      V.stars.alpha=0;V.lay.back.c.addChild(V.stars);V.lift=P.sprite(PIXI.Texture.WHITE,{x:-54,y:BACKY,ax:0,ay:0,w:468,h:832,parent:V.lay.back.c,alpha:0});V.lift.tint=0xFFD9A0;V.lift.blendMode="add"; /* day: a warm lift over the painting */
      V.moon=P.sprite(P.make("rs6-moon",64,64,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2);g.addColorStop(0,"rgba(255,255,245,1)");g.addColorStop(.28,"rgba(240,244,255,.95)");g.addColorStop(.34,"rgba(200,215,255,.35)");g.addColorStop(1,"rgba(160,180,255,0)");c.fillStyle=g;c.fillRect(0,0,w,w)}),{x:78,y:74,w:96,h:96,parent:V.lay.back.c,alpha:0})}
    else{V.sky=["skyD","skyU","skyN"].map((k,i)=>{const sp=P.sprite(P.tex(k)||P.make("rs6-"+k,64,128,(c,w,h)=>paintSky(c,w,h,i)),{x:-54,y:-26,ax:0,ay:0,w:468,h:832,parent:V.lay.far.c});sp.alpha=i?0:1;return sp});
      V.lane=P.sprite(P.tex("lane")||P.make("rs6-lane",468,230,paintLane),{x:-54,y:215,ax:0,ay:0,w:468,h:230,parent:V.lay.mid.c})}
    V.win=new PIXI.Graphics();V.win.blendMode="add";(art?V.lay.back.c:V.lay.mid.c).addChild(V.win);
    V.grade=P.grade&&P.grade("l1");P.vignette&&P.vignette({strength:.26});V.bloom=P.bloom&&P.bloom({strength:.3});
    V.key=P.light({x:300,y:120,r:240,color:GOLD,intensity:.26,flicker:.2});
    V.motes=P.particles&&P.particles("dust",{x:0,y:200,w:W,h:380,parent:P.over,rate:3});
    V.dim=P.sprite(PIXI.Texture.WHITE,{x:W/2,y:H/2,w:W+40,h:H+40,parent:P.ui,alpha:0,z:-6});V.dim.tint=0x0A0C2A;
    V.figs=new PIXI.Container();V.figs.zIndex=50;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    V.hero=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:12,anchor:[.5,1],clips:{idle:[0,0]},style:{kind:"wanderer",height:104}},{x:HOME[0][0],y:HOME[0][1],scale:P.tex("walk")?.52:1,parent:V.figs});V.hero.c.zIndex=20;
    if(P.tex("wpose")){V.pose=P.frames({tex:"wpose",cols:3,rows:1,count:3,anchor:[.5,.99],clips:{water:[0,0],prune:[1,1],sit:[2,2]}},{x:HOME[0][0],y:HOME[0][1],scale:WP[2],parent:V.figs});V.pose.c.zIndex=21;V.pose.c.visible=false}V.shadow=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.4});
    V.fromm=P.frames({tex:"fidle",cols:2,rows:1,count:2,fps:.4,anchor:[.5,.99],clips:{idle:[0,1]},style:{kind:"thinker",height:112,palette:{cloak:"#1E2A4A",skin:"#E3CDB4",trim:"#8A8A8A"}}},{x:FROMM[0][0],y:FROMM[0][1],scale:P.tex("fidle")?FP[2]:1,parent:V.figs});V.fromm.c.zIndex=20;V.fromm.face(-1);if(P.shadow)V.fshadow=P.shadow(V.fromm.c,{w:48,h:11,alpha:.4});
    V.stool=P.sprite(tex(V,"stool"),{x:STOOL[0],y:STOOL[1],ax:.5,ay:1,w:SZ.stool[0],h:SZ.stool[1],parent:V.figs,z:19});
    V.held=P.sprite(tex(V,"iW"),{x:0,y:0,parent:V.figs,z:40,alpha:0});V.letter=P.sprite(tex(V,"letter"),{x:STOOL[0],y:STOOL[1]-30,ax:.5,ay:1,w:SZ.letter[0],h:SZ.letter[1],parent:V.figs,z:21,alpha:0});
    V.cur=new PIXI.Graphics();V.cur.zIndex=45;V.figs.addChild(V.cur);V.sel=0;
    V.btn=TOOLS.map((b,i)=>P.sprite(tex(V,["bW","bS","bP","bT"][i]),{x:b.x,y:BY,w:BR*2,h:BR*2,parent:P.ui,z:20}));
    if(art){V.bic=[["iW",1],["iS",1],["iP",1],["stool",.8]].map((q,i)=>P.sprite(tex(V,q[0]),{x:TOOLS[i].x,y:BY+(i===3?10:2),w:SZ[q[0]][0]*q[1]*(q[0]==="stool"?.9:1.1),h:SZ[q[0]][1]*q[1]*(q[0]==="stool"?.9:1.1),parent:P.ui,z:21}))}
    V.btnL=P.light({x:0,y:0,r:46,color:GOLD,intensity:0,parent:P.ui});
    V.plate=P.sprite(P.tex("plate")||P.make("rs6-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:H/2,ty:H/2,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,w=s.w,st=s.st;
    if(V.bst!==st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    P.camTo(W/2,H/2);if(P.cam)P.cam.rot=0;
    /* sky: three painted skies crossfade (tinted in code until the art is in) */
    const sk=s.sky,nt=cl(sk*2-1,0,1);
    if(V.art){const bn=V.lay.back.node;bn.tint=sk<.5?mixc(0xFFFFFF,0xE8AEA6,sk*2):mixc(0xE8AEA6,0x4C5898,nt);V.lift.alpha=.22*cl(1-sk*3,0,1);V.stars.alpha=cl(sk*2.4-1.1,0,1);V.moon.alpha=cl(sk*2.4-1.2,0,1);V.dim.alpha=.12*nt+.04*cl(1-Math.abs(sk-.5)*2,0,1)}
    else{V.sky[1].alpha=cl(1-Math.abs(sk-.5)*2.4,0,1);V.sky[2].alpha=cl(sk*2.2-1.1,0,1);V.dim.alpha=.3*nt+.08*cl(1-Math.abs(sk-.5)*2,0,1)}
    V.key.set({color:mixc(GOLD,0xA8BAFF,cl(sk*2-1,0,1)),intensity:.26-.1*cl(sk*2-1,0,1)});
    const g=V.win;g.clear();for(let i=0;i<3;i++){const wk=s.winK[i],base=(V.art?.03:.08)+(V.art?.1:.5)*cl(sk*1.6-.4,0,1);const a=Math.max(wk,base*(st===2?.9:.6)),q=V.WN[i],x=q[0],y=q[1],ww=q[2],hh=q[3];
      for(const [d,al] of [[26,.05],[18,.08],[11,.12],[5,.18]])g.roundRect(x-ww/2-d,y-hh/2-d,ww+2*d,hh+2*d,d).fill({color:0xFFA848,alpha:al*a});g.roundRect(x-ww/2,y-hh/2,ww,hh,3).fill({color:0xFFD488,alpha:.8*a});g.roundRect(x-ww/2+3,y-hh/2+3,ww-6,hh-6,2).fill({color:0xFFEBB8,alpha:.45*a});g.rect(x-1,y-hh/2,2,hh).fill({color:0x6A4020,alpha:.35*a});g.rect(x-ww/2,y-1,ww,2).fill({color:0x6A4020,alpha:.35*a})}
    /* the Wanderer: stands, sits on the stool, acts (a held tool and a squash); Fromm stands calm and nods at a stage end */
    const seat=w.seat?1:0,hy=w.y-(seat?4:0),pk=s.act&&s.act.k!=="shade"?s.act.k:null,pz=!!V.pose&&(seat||!!pk);V.hero.c.visible=!pz;V.hero.c.position.set(w.x,hy);V.hero.face(w.face);if(seat&&!pz)V.hero.squash(.2);
    if(V.pose){V.pose.c.visible=pz;if(pz){V.pose.play(seat?"sit":pk);V.pose.c.position.set(w.x,hy);V.pose.face(w.face)}}
    if(V.shadow)V.shadow.set({alpha:.4});
    const a=s.act;if(a&&V.ai!==a.id){V.ai=a.id;V.hero.squash(.14)}
    if(a){const q=a.t/a.d;V.held.texture=tex(V,["iW","iS","iP"][TI[a.k]]);const hz=SZ[["iW","iS","iP"][TI[a.k]]];V.held.width=hz[0]*1.2;V.held.height=hz[1]*1.2;V.held.alpha=pz&&a.k!=="shade"?0:1;V.held.position.set(w.x+w.face*26,w.y-60-(a.k==="shade"?20*q:0));
      V.held.rotation=rm?0:a.k==="water"?w.face*.9*Math.sin(Math.PI*q):a.k==="prune"?Math.sin(q*18)*.3:0}else V.held.alpha=0;
    V.fromm.c.position.set(FROMM[st][0],FROMM[st][1]);V.fromm.face(-1);if(s.out&&V.fn!==s.out.k&&s.out.t>.3){V.fn=s.out.k;V.fromm.squash(.25)}if(!s.out)V.fn=null;
    {const bw=s.out&&s.out.t>.3&&s.out.t<1.5?Math.sin(Math.PI*(s.out.t-.3)/1.2):0;V.fromm.c.rotation=rm?0:-.13*bw} /* a small bow at each stage end */
    V.stool.position.set(STOOL[0],STOOL[1]);V.stool.alpha=1;
    /* the tool buttons: dip on press, dim while resting; a light behind the pressed one */
    for(let i=0;i<4;i++){const b=V.btn[i],d=s.bt[i]>0?.9:1;b.scale.set(BR*2/b.texture.width*d*(i===3&&s.sitT>=0?1.06:1),BR*2/b.texture.height*d);b.tint=s.rest>0&&!(i===3&&s.sitT>=0)?0x8E8AA0:0xFFFFFF}
    const pb=s.bt.findIndex(v=>v>0);V.btnL.set(pb>=0?{x:TOOLS[pb].x,y:BY,intensity:.6}:{intensity:0});
    const c=V.cur;c.clear();if(s.kbd&&!s.out){const q=cursorXY(s),cx=q.x,cy=q.y,r=26+(rm?0:Math.sin(t/300)*2);c.circle(cx,cy,r).stroke({width:5,color:LEAD,alpha:.7});c.circle(cx,cy,r).stroke({width:2.5,color:GOLD,alpha:.95})}
    for(const e of s.fx)fxEvent(V,e);s.fx.length=0;
    viewStage(s,V,t,rm)},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex("atl",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const z=SZ[n];return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:z[0]*(o.sc||1),h:z[1]*(o.sc||1),parent:o.parent,z:o.z,alpha:o.alpha})}
function setTex(V,sp,n){if(sp.nm===n)return;sp.nm=n;const z=SZ[n];sp.texture=tex(V,n);sp.width=z[0];sp.height=z[1]}
function fxEvent(V,e){const x=e[1],y=e[2];if(!P.burst)return;const c=e[0];
  if(c==="grow"){P.burst(x,y,{preset:"leaves",n:12,color:0x8FB34A});P.pulse(x,y,{color:GOLD,r:50,dur:.5})}
  else if(c==="bloom"){P.burst(x,y,{preset:"petals",n:18,color:0xF2B6C6});P.pulse(x,y,{color:0xFFD9E0,r:80,dur:.8})}
  else if(c==="sign"){P.pulse(x,y,{color:0xE8D8A0,r:26,dur:.4})}
  else if(c==="puddle"){P.burst(x,y,{preset:"dust",n:8,color:0x9FC4E8})}
  else if(c==="nope"){P.burst(x,y,{preset:"dust",n:6,color:0xB8AFC4})}
  else if(c==="droop"){P.pulse(x,y,{color:0xA8A090,r:40,dur:.6})}
  else if(c==="flood"){P.burst(x,y,{preset:"sparks",n:26,color:GOLD});P.pulse(x,y,{color:GOLD,r:90,dur:.8})}
  else if(c==="coins"){P.burst(x,y,{preset:"sparks",n:20,color:GOLD})}
  else if(c==="cut"){P.burst(x,y,{preset:"leaves",n:8,color:0x7E8F3B});P.pulse(x,y,{color:0xC8C0A0,r:30,dur:.4})}
  else if(c==="sit"){P.pulse(x,y,{color:0xFFE3A0,r:46,dur:.7});P.burst(x,y,{preset:"dust",n:6,color:0xFFE9B0})}
  else if(c==="window"){const q=V.WN[x];P.pulse(q[0],q[1],{color:0xFFE0A0,r:60,dur:.8})}
  else if(c==="frame"){P.pulse(x,y,{color:0xBFD08A,r:46,dur:.6})}
  else if(c==="petals"){P.burst(x,y,{preset:"petals",n:24,color:0xF2B6C6});P.pulse(x,y,{color:0xFFD9E0,r:110,dur:1})}
  else if(c==="sel"){P.pulse(x,y,{color:GOLD,r:34,dur:.35})}
  else if(c==="rest"){P.pulse(x,y,{color:0x8E8AA0,r:26,dur:.25})}}
function buildStage(s,V){if(V.old)V.old.destroy({children:true});V.old=V.stg;V.bst=s.st;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
  const O=V.o={};if(V.ext)for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];
  O.bed=s.plants.map(p=>!V.art||p.dy?spr(V,"bed",{x:p.x,y:GY+(V.art?10:14),ax:.5,ay:.5,parent:C,z:1}):null);
  O.pl=s.plants.map(p=>P.sprite(tex(V,p.k==="rose"?"r0":p.k==="lemon"?"l0":"s0"),{x:p.x,y:GY+p.dy+4,ax:.5,ay:1,parent:C,z:5}));
  O.sg=s.plants.map(p=>[0,1].map(()=>P.sprite(tex(V,"crack"),{ax:.5,ay:.5,parent:C,z:8,alpha:0})));
  O.ic=s.plants.map(p=>[0,1].map(()=>P.sprite(tex(V,"iW"),{ax:.5,ay:.5,w:30,h:30,parent:C,z:30,alpha:0})));
  O.mk=s.plants.map(p=>({pud:P.sprite(tex(V,"puddle"),{ax:.5,ay:.5,w:SZ.puddle[0],h:SZ.puddle[1],parent:C,z:9,alpha:0}),no:P.sprite(tex(V,"nope"),{ax:.5,ay:.5,w:SZ.nope[0],h:SZ.nope[1],parent:C,z:31,alpha:0}),cloth:P.sprite(tex(V,"cloth"),{ax:.5,ay:1,w:SZ.cloth[0],h:SZ.cloth[1],parent:C,z:12,alpha:0})}));
  if(s.st===0){O.urn=spr(V,"urn",{x:URN[0],y:URN[1],ax:.5,ay:1,parent:C,z:6});O.coins=spr(V,"coins",{x:URN[0]+34,y:URN[1]+4,ax:.5,ay:1,parent:C,z:7,alpha:0});O.urnL=P.light({x:URN[0],y:URN[1]-40,r:60,color:GOLD,intensity:.3,flicker:.3});V.ext.push(O.urnL)}
  if(s.st===1){O.sh=[0,1,2,3,4].map(i=>P.sprite(tex(V,"shoot"),{ax:.5,ay:1,w:SZ.shoot[0],h:SZ.shoot[1],parent:C,z:6,alpha:0}));O.ring=P.sprite(P.make("rs6-ring",128,128,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,w*.18,w/2,w/2,w/2);g.addColorStop(0,"rgba(255,244,170,.0)");g.addColorStop(.55,"rgba(255,240,150,.55)");g.addColorStop(.75,"rgba(255,250,200,.9)");g.addColorStop(1,"rgba(255,240,160,0)");c.fillStyle=g;c.fillRect(0,0,w,w)}),{ax:.5,ay:.5,w:90,h:90,parent:C,z:5,alpha:0,blend:"add"});O.fr=spr(V,"frame",{x:FRAME[0],y:FRAME[1]+8,ax:.5,ay:1,parent:C,z:4,alpha:0});O.frL=P.light({r:50,color:0xE8F0A0,intensity:0});V.ext.push(O.frL)}
  if(s.st===2){O.lan=LANT.map(()=>P.sprite(tex(V,"lantern"),{ax:.5,ay:.5,w:SZ.lantern[0],h:SZ.lantern[1],parent:P.over,z:60,alpha:0}));V.ext.push(...O.lan);O.lanL=LANT.map(()=>P.light({r:34,color:0xFFC870,intensity:0}));V.ext.push(...O.lanL)}}
const FRN=(p)=>p.k==="rose"?["r0","r1","r2","r3","r4"]:p.k==="lemon"?["l0","l1","l2","l3"]:["s0","s1","s2","s3"];
function plantFrame(p){const f=FRN(p),n=f.length-1;if(p.bloom)return f[n];if(p.k==="rose"&&p.drp>0)return"rd";return f[Math.min(n-1,Math.floor(p.step/p.need*n))]}
function viewStage(s,V,t,rm){const O=V.o,sk=s.sky,night=cl(sk*2-1,0,1);
  for(let pi=0;pi<s.plants.length;pi++){const p=s.plants[pi],sp=O.pl[pi],fn=plantFrame(p);setTex(V,sp,fn);
    const pop=p.pop>0&&!rm?1+.06*Math.sin(Math.PI*p.pop/.35):1;sp.width=SZ[fn][0]*pop;sp.height=SZ[fn][1]*pop;
    sp.rotation=p.drp>0?.06*(p.x<180?-1:1):rm?0:Math.sin(t/1700+pi*2)*.012;sp.tint=p.drp>0?0xC8C0B0:0xFFFFFF;sp.alpha=1;
    const h=SZ[fn][1];
    for(let j=0;j<2;j++){const sg=p.sg[j],ss=O.sg[pi][j],ic=O.ic[pi][j];
      if(!sg){ss.alpha=0;ic.alpha=0;continue}
      const fade=Math.min(1,sg.t/.4)*(sg.t>ANS-1?ANS-sg.t:1)*(1-.3*night*(s.st===2?1:0));
      const sx=p.x+sg.side*30;
      if(sg.k==="water"){setTex(V,ss,"crack");ss.position.set(sx,GY+p.dy+8)}
      else if(sg.k==="shade"){setTex(V,ss,"glow");ss.position.set(p.x+46+sg.side*8,(GY+p.dy)-Math.min(h,170)-6);ss.width=96*(1+(rm?0:.05*Math.sin(t/260)));ss.height=ss.width}
      else{setTex(V,ss,"leaf");ss.position.set(sx+sg.side*8,(GY+p.dy)-h*.55)}
      ss.blendMode=sg.k==="shade"?"add":"normal";ss.alpha=fade;
      const on=iconOn(s,sg),tgt=on?1:0;ic.a2=(ic.a2||0)+(tgt-(ic.a2||0))*.25;setTex(V,ic,["iW","iS","iP"][TI[sg.k]]);
      ic.position.set(sx,Math.max(130,(GY+p.dy)-h-30)-(rm?0:Math.sin(t/300+j)*3));ic.alpha=ic.a2*Math.min(1,fade*2);const pl=1+(rm?0:.1*Math.sin(t/200));const iz=SZ[ic.nm];ic.width=iz[0]*pl*(on?1:.8)*1.1;ic.height=iz[1]*pl*(on?1:.8)*1.1}
    const m=O.mk[pi],mk=p.mark;m.pud.alpha=mk&&mk.k==="pud"?1-mk.t/.9:0;m.pud.position.set(p.x,(GY+p.dy)+6);m.no.alpha=mk&&mk.k==="nope"?1-mk.t/.9:0;m.no.position.set(p.x,(GY+p.dy)-80-(rm?0:mk?mk.t*14:0));
    const ac=s.act&&s.act.k==="shade"&&s.act.ok&&s.act.px===p.x?Math.sin(Math.PI*s.act.t/s.act.d):0;m.cloth.alpha=.7*ac;m.cloth.position.set(p.x+30,(GY+p.dy)-h*.6)}
  if(s.st===0){const o=s.out,u=O.urn,tip=s.urnTip;setTex(V,u,tip>.5?"urnT":"urn");u.position.set(URN[0],URN[1]);
    const fl=s.flood;u.rotation=fl&&!rm?Math.sin(fl.t*30)*.04*(1-fl.t/1.4):0;u.rotation+=rm?0:tip<.5?tip*.5:0;
    O.coins.alpha=o&&o.k==="purse"?cl((o.t-.8)/.6,0,1):0;O.urnL.set({intensity:.3+(fl?.4*(1-fl.t/1.4):0)+(tip>.5?.2:0)});u.alpha=1;
    if(fl){const q=fl.t/1.4;O.coins.alpha=Math.max(O.coins.alpha,.5*(1-q))}}
  else if(s.st===1){const p=s.plants[0],f=s.frame;
    for(let i=0;i<5;i++){const sh=s.shoots[i],sp=O.sh[i];const cf=s.cutFall&&s.cutFall.slot===i?s.cutFall:null;
      if(!sh.on&&!cf){sp.alpha=0;continue}const gg=sh.on?eo(sh.g):1,x=p.x+SLOT[i][0],y=GY+SLOT[i][1]-(p.step<2?14:0);
      sp.position.set(x+(cf?(i<2?-1:1)*cf.t*20:0),y+(cf?cf.t*cf.t*120:0));sp.rotation=SLOTA[i]*Math.PI/180+(cf?cf.t*(i<2?-2:2):0);const ss=SLOTY[i]/SZ.shoot[1]*gg;sp.width=SZ.shoot[0]*ss;sp.height=SZ.shoot[1]*ss;sp.alpha=cf?1-cf.t:.95;sp.tint=0xFFFFFF}
    const gs=O.ring;if(f&&s.shoots[f.slot].on){const sl=f.slot,ln=SLOTY[sl]*.55,a=SLOTA[sl]*Math.PI/180;gs.position.set(p.x+SLOT[sl][0]+Math.sin(a)*ln,GY+SLOT[sl][1]-Math.cos(a)*ln);gs.alpha=Math.min(1,f.t/.5)*(rm?.8:.65+.3*Math.sin(t/200));const rs=SLOTY[sl]*1.5;gs.width=gs.height=rs}else gs.alpha=0
    const fa=f?Math.min(1,f.t/.5)*(f.t>6?6.5-f.t:1):0;O.fr.alpha=fa;O.frL.set({x:FRAME[0],y:FRAME[1]-50,intensity:.35*fa});
    if(f){const tp=strayTip(s,f.slot);O.frL.set({x:tp.x,y:tp.y,intensity:.5*fa})}}
  else{const pl=O.lan;for(let i=0;i<LANT.length;i++){const L=s.lant,l=pl[i],q=eio(L),y=LANT[i][1]-q*(260+(i*53%110)),x=LANT[i][0]+(rm?0:Math.sin(t/900+i)*8*q);
      l.position.set(x,y);l.alpha=rm?(L>0?1:0):Math.min(1,L*6);O.lanL[i].set({x,y,intensity:.6*l.alpha})}
    V.letter.alpha=s.letter;V.letter.y=STOOL[1]-28-(rm?0:4*Math.sin(t/500))*s.letter}
  if(s.st!==2)V.letter.alpha=0}
/* bloom 3 s: the lane at night, every garden lit, lanterns drift higher, petals fall, the Wanderer sits on the stool; the plate fades in the last second */
function bloomView(s,V,k){const rm=P.rm||!!s.rm;if(s.st!==2||!V.o||!V.o.lan)return;
  if(!V.bl){V.bl={pet:P.particles&&P.particles("petals",{x:0,y:60,w:W,h:300,parent:P.fx,rate:7})}}
  const w=s.w;V.hero.c.position.set(STOOL[0]+14,STOOL[1]-6);V.hero.face(-1);V.hero.squash(.2);
  for(let i=0;i<LANT.length;i++){const l=V.o.lan[i],y=l.y-(rm?0:k*30);l.y=y;V.o.lanL[i].set({y})}
  V.letter.alpha=1;V.plate.alpha=rm?1:cl((k-.667)/.333,0,1)}

/* ---------- code-painted stand-ins (used only when the art is missing) ---------- */
const lg=(c,y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const el=(c,x,y,rx,ry,f,a,rot)=>{c.globalAlpha=a==null?1:a;c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,7);c.fill();c.globalAlpha=1};
const rg=(c,x,y,r,rgb,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
function paintSky(c,w,h,i){const stops=[["#8fa6c9","#e9cfae","#f3dcc0"],["#4a3a6a","#b0506a","#f0a060"],["#0e1230","#1c2250","#3a3a70"]][i];const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,stops[0]);g.addColorStop(.55,stops[1]);g.addColorStop(1,stops[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
  if(i===2){c.fillStyle="rgba(255,255,255,.85)";const r=P.rng(5);for(let n=0;n<40;n++)c.fillRect((r()*w)|0,(r()*h*.5)|0,1,1);rg(c,w*.8,h*.12,14,"220,230,255",.9)}
  if(i===0)rg(c,w*.8,h*.12,22,"255,230,170",.7)}
function paintLane(c,w,h){c.clearRect(0,0,w,h);const oy=215,r=P.rng(3);
  for(const hs of HOUSES){const cx=hs[0]+54,ww=hs[1]*1,top=hs[2]-oy,base=LBASE-oy;c.fillStyle=lg(c,top,base,"#5a4668","#3a3050");c.fillRect(cx-ww/2,top+22,ww,base-top-22);
    c.fillStyle=lg(c,top,top+30,"#7a3a4a","#4a2a3c");c.beginPath();c.moveTo(cx-ww/2-6,top+26);c.lineTo(cx,top);c.lineTo(cx+ww/2+6,top+26);c.closePath();c.fill();
    c.fillStyle="rgba(20,16,36,.55)";for(let a=0;a<2;a++)c.fillRect(cx-ww/2+10+a*(ww-30),top+60+((r()*10)|0),14,20);c.fillStyle="rgba(255,226,170,.14)";c.fillRect(cx+ww/2-4,top+26,4,base-top-26)}
  c.fillStyle=lg(c,base0(),h,"#3a3048","#241c30");c.fillRect(0,LBASE-oy,w,h);function base0(){return LBASE-oy}}
function icon(c,k,cx,cy,r){c.save();c.translate(cx,cy);c.lineJoin="round";c.lineCap="round";
  const st=(col,wd)=>{c.strokeStyle="#100B15";c.lineWidth=wd+3;c.stroke();c.strokeStyle=col;c.lineWidth=wd;c.stroke()};
  if(k==="water"){c.beginPath();c.roundRect(-r*.55,-r*.2,r*.9,r*.7,r*.15);c.fillStyle="#6FA8D8";c.fill();c.stroke();c.strokeStyle="#100B15";c.lineWidth=2;c.stroke();
    c.beginPath();c.moveTo(r*.35,0);c.lineTo(r*.85,-r*.45);st("#9CC8EA",r*.16);c.beginPath();c.arc(-r*.1,-r*.2,r*.4,Math.PI,0);st("#9CC8EA",r*.14);el(c,r*.9,-r*.15,r*.08,r*.14,"#CFE6F8")}
  else if(k==="shade"){c.beginPath();c.arc(0,-r*.1,r*.8,Math.PI,0);c.closePath();c.fillStyle="#7A6AA8";c.fill();c.strokeStyle="#100B15";c.lineWidth=2.5;c.stroke();c.beginPath();c.moveTo(0,-r*.1);c.lineTo(0,r*.75);st("#C8B8E8",r*.14);el(c,-r*.05,-r*.35,r*.3,r*.12,"rgba(255,255,255,.3)")}
  else if(k==="prune"){c.beginPath();c.moveTo(-r*.7,-r*.7);c.lineTo(r*.3,r*.3);st("#C8D0D8",r*.2);c.beginPath();c.moveTo(r*.7,-r*.7);c.lineTo(-r*.3,r*.3);st("#E0E6EA",r*.2);
    c.beginPath();c.arc(-r*.45,r*.55,r*.26,0,7);st("#5FA050",r*.14);c.beginPath();c.arc(r*.45,r*.55,r*.26,0,7);st("#5FA050",r*.14)}
  else{c.beginPath();c.ellipse(0,-r*.2,r*.7,r*.25,0,0,7);c.fillStyle="#C89A5A";c.fill();c.strokeStyle="#100B15";c.lineWidth=2.5;c.stroke();for(const d of[-1,1]){c.beginPath();c.moveTo(d*r*.45,-r*.1);c.lineTo(d*r*.6,r*.7);st("#8A5A32",r*.16)}}
  c.restore()}
function plantPaint(c,w,h,n){const k=n[0],i=n==="rd"?2:+n.slice(1),r=P.rng(n.charCodeAt(0)*7+i*13),cx=w/2,fr=n==="rd"?.7:[[.35,.55,.75,.9,1],[.3,.5,.8,1],[.3,.5,.78,1]][k==="r"?0:k==="l"?1:2][i];
  const leaf=(x,y,rot,sz)=>el(c,x,y,sz,sz*.45,r()<.5?"#4F8A3E":"#3F7A38",.95,rot),dr=n==="rd"?1:0;
  if(k==="r"){c.lineCap="round";const nb=2+i*1.4;for(let b=0;b<nb;b++){const off=(b/(nb-1||1)-.5)*w*.5*Math.min(1,fr+.2),top=h-h*fr*(.55+.45*r()),tx=cx+off;
      c.beginPath();c.moveTo(cx+off*.2,h-4);c.quadraticCurveTo(cx+off*.6,h-(h-top)*.5,tx,dr?top+(h-top)*.5:top);c.strokeStyle="#2F5A2C";c.lineWidth=4+i*.5;c.stroke();
      for(let q=1;q<=3+i;q++){const t=q/(4+i),lx=lerp(cx+off*.2,tx,t),ly=lerp(h-4,top,t);leaf(lx-8,ly,-.5,10+i*2);leaf(lx+8,ly+3,.5,10+i*2)}
      if(i>=3&&!dr){const col=i===3?"#B23A48":"#D4485A";el(c,tx,top,i===3?6:13,i===3?7:12,col);if(i===4){el(c,tx-2,top-2,8,7,"#E86A7C");el(c,tx-3,top-3,4,3.5,"#F6A0AE");rg(c,tx,top,22,"255,200,210",.35)}}}}
  else if(k==="l"){c.fillStyle=lg(c,h*.5,h,"#7A5232","#4A3020");c.beginPath();c.moveTo(cx-6,h);c.lineTo(cx-3,h*(1-fr*.55));c.lineTo(cx+3,h*(1-fr*.55));c.lineTo(cx+6,h);c.fill();
    const cr=w*.2+i*w*.08,cy=h*(1-fr*.55)-cr*.4;for(let q=0;q<6+i*3;q++)el(c,cx+(r()-.5)*cr*1.6,cy+(r()-.5)*cr*1.1,cr*.5,cr*.4,q%2?"#4F8A3E":"#5F9A48",.95);
    if(i>=2)for(let q=0;q<(i===3?8:5);q++){const x=cx+(r()-.5)*cr*1.6,y=cy+(r()-.5)*cr;i===3?el(c,x,y,6,8,"#F2D44A"):el(c,x,y,3,3,"#FFF6E8")}}
  else{c.lineCap="round";c.beginPath();c.moveTo(cx,h-2);c.lineTo(cx,h-h*fr);c.strokeStyle="#3F7A38";c.lineWidth=3+i*1.5;c.stroke();
    for(let q=1;q<=i+1;q++){const y=h-h*fr*q/(i+2);leaf(cx-9,y,-.5,10+i*2);leaf(cx+9,y,.5,10+i*2)}
    const hy=h-h*fr;if(i===1)el(c,cx,hy-2,5,6,"#6FA040");if(i===2){el(c,cx,hy-4,9,10,"#6FA040");el(c,cx,hy-8,5,5,"#F2D44A")}
    if(i===3){for(let q=0;q<14;q++){const a=q/14*6.28;el(c,cx+Math.cos(a)*22,hy+14+Math.sin(a)*22,10,5,"#F4C430",1,a)}el(c,cx,hy+14,13,13,"#6A4A22");rg(c,cx,hy+14,34,"255,230,140",.3)}}}
function fbTex(n){const z=SZ[n]||[40,40];return P.make("rs6-"+n,z[0]*2,z[1]*2,(c,w,h)=>{
  if(/^[rls]\d$|^rd$/.test(n))return plantPaint(c,w,h,n);
  if(n==="bed"){c.fillStyle=lg(c,h*.1,h,"#6A4A3A","#3A2A30");c.beginPath();c.ellipse(w/2,h*.55,w*.48,h*.42,0,0,7);c.fill();el(c,w/2,h*.38,w*.4,h*.16,"rgba(255,226,170,.22)");el(c,w*.7,h*.45,5,3,"#8A7A78",.8)}
  else if(n==="urn"||n==="urnT"){c.save();if(n==="urnT"){c.translate(w*.5,h*.9);c.rotate(-1.35);c.translate(-w*.33,-h*.04)}else c.translate(0,0);const uw=112,uh=144;c.scale(1,1);
    const g=c.createLinearGradient(20,0,92,0);g.addColorStop(0,"#C08A2A");g.addColorStop(.4,"#F5D070");g.addColorStop(1,"#9A6A20");c.fillStyle=g;c.strokeStyle="#100B15";c.lineWidth=3;
    c.beginPath();c.moveTo(34,12);c.lineTo(78,12);c.quadraticCurveTo(70,34,96,70);c.quadraticCurveTo(104,118,80,138);c.lineTo(32,138);c.quadraticCurveTo(8,118,16,70);c.quadraticCurveTo(42,34,34,12);c.fill();c.stroke();
    c.strokeStyle="#E8B848";c.lineWidth=5;c.beginPath();c.arc(14,60,16,1.6,4.6);c.stroke();c.beginPath();c.arc(98,60,16,-1.6,1.6);c.stroke();el(c,56,12,24,6,"#7A4A18");for(let q=0;q<5;q++)el(c,38+q*9,16,4,2.5,"#FFE9A0");rg(c,56,70,40,"255,226,150",.35);c.restore()}
  else if(n==="coins"){const r=P.rng(2);for(let q=0;q<16;q++){const x=10+r()*(w-20),y=h*.3+r()*h*.6;el(c,x,y,9,4.5,"#F2C445");el(c,x,y-1,6,2.5,"#FFE9A0")}}
  else if(n==="stool"){c.fillStyle="#8A5A32";c.beginPath();c.ellipse(w/2,h*.3,w*.46,h*.2,0,0,7);c.fill();c.strokeStyle="#100B15";c.lineWidth=2;c.stroke();for(const d of[-1,1]){c.beginPath();c.moveTo(w/2+d*w*.3,h*.38);c.lineTo(w/2+d*w*.42,h-3);c.lineWidth=5;c.strokeStyle="#100B15";c.stroke();c.lineWidth=3;c.strokeStyle="#B07A48";c.stroke()}el(c,w/2,h*.26,w*.34,h*.1,"rgba(255,226,170,.35)")}
  else if(n==="letter"){c.fillStyle=lg(c,0,h,"#F6EAD0","#D8C8A0");c.fillRect(4,4,w-8,h-8);c.strokeStyle="#100B15";c.lineWidth=2;c.strokeRect(4,4,w-8,h-8);c.beginPath();c.moveTo(4,4);c.lineTo(w/2,h*.55);c.lineTo(w-4,4);c.stroke();c.strokeStyle="#B23A48";c.lineWidth=4;c.beginPath();c.arc(w/2,h*.58,6,.3,6);c.stroke()}
  else if(n==="lantern"){rg(c,w/2,h/2,w*.9,"255,200,110",.45);c.fillStyle=lg(c,6,h-6,"#FFD27A","#E8884A");c.beginPath();c.ellipse(w/2,h/2,w*.32,h*.36,0,0,7);c.fill();c.strokeStyle="#7A3A1A";c.lineWidth=2;c.stroke();c.fillStyle="#5A2A12";c.fillRect(w*.38,4,w*.24,6);c.fillRect(w*.38,h-10,w*.24,6)}
  else if(n==="frame"){c.strokeStyle="#100B15";c.lineWidth=7;c.lineJoin="round";const path=()=>{c.beginPath();c.moveTo(14,h-6);c.lineTo(20,h*.42);c.quadraticCurveTo(w/2,4,w-20,h*.42);c.lineTo(w-14,h-6)};path();c.stroke();c.strokeStyle="#C8D08A";c.lineWidth=3.5;path();c.stroke();c.beginPath();c.moveTo(20,h*.55);c.lineTo(w-20,h*.55);c.moveTo(24,h*.75);c.lineTo(w-24,h*.75);c.lineWidth=2;c.stroke()}
  else if(n==="shoot"){c.strokeStyle="#2F5A2C";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(w/2,h-2);c.quadraticCurveTo(w*.6,h*.5,w/2,10);c.stroke();el(c,w*.28,h*.55,9,4,"#4F8A3E",.95,-.6);el(c,w*.74,h*.35,9,4,"#5F9A48",.95,.6);rg(c,w/2,10,12,"255,240,170",.7);el(c,w/2,10,3.5,3.5,"#E8F0A0")}
  else if(n==="crack"){c.strokeStyle="#1E1218";c.lineWidth=4;c.lineCap="round";c.beginPath();c.moveTo(6,h*.3);c.lineTo(w*.25,h*.6);c.lineTo(w*.4,h*.35);c.lineTo(w*.58,h*.7);c.lineTo(w*.74,h*.4);c.lineTo(w-6,h*.62);c.moveTo(w*.4,h*.35);c.lineTo(w*.45,h*.1);c.stroke();c.strokeStyle="rgba(210,170,120,.5)";c.lineWidth=1.5;c.stroke()}
  else if(n==="glow"){rg(c,w/2,h/2,w*.5,"255,244,200",1);rg(c,w/2,h/2,w*.22,"255,255,240",1);c.strokeStyle="rgba(255,240,190,.5)";c.lineWidth=3;for(let q=0;q<8;q++){const a=q*Math.PI/4;c.beginPath();c.moveTo(w/2+Math.cos(a)*w*.2,h/2+Math.sin(a)*h*.2);c.lineTo(w/2+Math.cos(a)*w*.42,h/2+Math.sin(a)*h*.42);c.stroke()}}
  else if(n==="leaf"){c.fillStyle=lg(c,0,h,"#9A6A30","#5A3A1C");c.beginPath();c.moveTo(w/2,4);c.quadraticCurveTo(w-4,h*.4,w/2+4,h-4);c.quadraticCurveTo(4,h*.55,w/2,4);c.fill();c.strokeStyle="#100B15";c.lineWidth=2;c.stroke();c.strokeStyle="#3A2410";c.beginPath();c.moveTo(w/2,8);c.lineTo(w/2+2,h-6);c.stroke()}
  else if(n==="puddle"){el(c,w/2,h/2,w*.46,h*.34,"rgba(120,170,220,.8)");el(c,w*.4,h*.4,w*.2,h*.1,"rgba(220,240,255,.6)")}
  else if(n==="nope"){c.strokeStyle="#100B15";c.lineWidth=8;c.lineCap="round";c.beginPath();c.moveTo(14,14);c.lineTo(w-14,h-14);c.moveTo(w-14,14);c.lineTo(14,h-14);c.stroke();c.strokeStyle="#C84A5A";c.lineWidth=4;c.stroke()}
  else if(n==="cloth"){c.fillStyle="rgba(120,106,168,.8)";c.beginPath();c.moveTo(8,h*.3);c.quadraticCurveTo(w/2,h*.05,w-8,h*.3);c.lineTo(w-14,h*.8);c.quadraticCurveTo(w/2,h*.95,14,h*.8);c.closePath();c.fill();c.strokeStyle="#100B15";c.lineWidth=2;c.stroke()}
  else if(/^i[WSP]$/.test(n))icon(c,{iW:"water",iS:"shade",iP:"prune"}[n],w/2,h/2,w*.4);
  else if(/^b[WSPT]$/.test(n)){const col={bW:"110,170,220",bS:"150,130,200",bP:"110,180,100",bT:"220,170,90"}[n];const g=c.createRadialGradient(w*.42,h*.35,2,w/2,h/2,w*.5);g.addColorStop(0,`rgba(${col},.95)`);g.addColorStop(1,`rgba(${col},.55)`);
    c.beginPath();c.arc(w/2,h/2,w*.46,0,7);c.fillStyle="#2A2036";c.fill();c.beginPath();c.arc(w/2,h/2,w*.4,0,7);c.fillStyle=g;c.fill();c.strokeStyle="#100B15";c.lineWidth=5;c.beginPath();c.arc(w/2,h/2,w*.46,0,7);c.stroke();
    c.strokeStyle="#F5C66A";c.lineWidth=3;c.beginPath();c.arc(w/2,h/2,w*.42,0,7);c.stroke();el(c,w*.4,h*.28,w*.2,h*.08,"rgba(255,255,255,.35)");if(!P.tex("atl"))icon(c,{bW:"water",bS:"shade",bP:"prune",bT:"sit"}[n],w/2,h/2+2,w*.3)}
  else{el(c,w/2,h/2,w*.4,h*.4,"rgba(255,255,255,.6)")}})}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#0e1230");g.addColorStop(.5,"#2a2a58");g.addColorStop(1,"#1a1626");c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle="rgba(255,255,255,.85)";const r=P.rng(8);for(let i=0;i<25;i++)c.fillRect((r()*w)|0,(r()*h*.4)|0,1,1);
  c.fillStyle="#2a2038";for(let i=0;i<6;i++){const x=i*16-4;c.fillRect(x,h*.46,14,h*.2);c.fillStyle="#FFD27A";c.fillRect(x+4,h*.5,5,6);c.fillStyle="#2a2038"}
  c.fillStyle="#1a1424";c.fillRect(0,h*.66,w,h*.34);for(let i=0;i<6;i++){const x=i*16+3;c.fillStyle="#FFB050";c.beginPath();c.arc(x+4,h*.6-(i%2)*8,2.6,0,7);c.fill()}
  c.strokeStyle="#2F5A2C";c.lineWidth=2;c.beginPath();c.moveTo(w/2,h*.97);c.lineTo(w/2,h*.8);c.stroke();c.fillStyle="#C8384A";c.beginPath();c.arc(w/2,h*.78,7,0,7);c.fill();c.fillStyle="#E86A7C";c.beginPath();c.arc(w/2-1,h*.77,3.6,0,7);c.fill()}
})();
