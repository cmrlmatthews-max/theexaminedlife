/* Tune the Lute (lute): the Buddha, Level III. Brief C.15 of examined-life-build-plan-6.md (take-over run, December 2026).
   Fixed camera (180,390), tight cover 468 x 832 (art/FRAMES-l1.md). The lute lies on a reed mat on the river bank; its rings fall on the water below.
   Rules: each string has a hidden true note. A pluck shows its pitch as rings on the water (tight jittering rings = too tight, slow wide sagging rings = too loose, one clear ring = in tune).
   Within +-4 of the note for 2 s a string SETS (gold thread). A drag (or a held key) turns the selected peg, which has momentum: a fast flick overshoots. Plucking never moves the peg.
   Time with the selected, unset string more than 16 from its note = farT. Stage I: one live string (the middle), starts 18 to 42 out. Stage II: all three out; tightening one slackens the other two by .3 of the change; all three set at once.
   Stage III: the strings start in tune; every 8 to 10 s the season turns and one or two strings drift 8 to 20 over 3 s; while all three are set the bird sings and a river lamp kindles every 4 s; the fifth lamp is the big moment.
   Lanterns: 2 = farT under 18; 3 = farT under 6 and no overshoot past 20 in Stage III.
   Art handoff: tools/kits/p52/lute.art.md. Stand-ins are painted in code (drawBack, drawBud, fbTex, paintPlate). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={walk:"722a3398001272ffef27395bfcc9f0e9.webp",back:"9caaa05b8084af9e3b77e0b6a7a9b0a9.webp",pr:"dfbe71ef45951d0906d976ae5e5b6c97.webp",bu:"12c358f1e97a194a176fbbc0fa54ab8d.png",plate:"52f4090930268db7ad573af4a8cbd2f0.webp"}; /* the shared Wanderer sheet; back (1280 x 2293, one layer, no near), pr (one atlas: lute, peg and the props), bu (3 Buddha poses, 256 px cells), plate */
/* ---- constants (design units 360 x 780) ---- */
const COVER=[468,832,-54,-26]; /* tight cover: node width, height, x, y of each layer */
const GROUND=422,BUD=[124,482],WAN=[204,492],TREE=[340,424],BIRD=[230,270]; /* bank line y, Buddha's seat, the Wanderer's feet, trunk base, the bird on the bough */
const LUTE=[10,455,340,150],PEGS=[[50,516],[36,518],[24,520]],KN=[[70,472],[40,566],[28,452]]; /* lute sprite x, y, w, h; the three peg holes of the painted pegbox (string 0 on top); the three tuning knobs on stalks (peg 1 up, 2 down, 3 up), centres at least 46 apart */
const NUT_X=70,NUT_Y=[513,518,523],SH_X=236,SH_Y=[509,518,527],BRIDGE_X=280,BR_Y=[498,527,556]; /* nut x and each string's y there; where the neck ends and its y; the bridge x and y (the strings fan 29 apart over the soundboard) */
const RIVER=[582,704],LAMPS=[90,135,180,225,270],LAMP_Y=622,RINGS=[[90,604],[180,604],[270,604]],DROP_Y=588; /* water top and bottom, lamp slots, ring centres per string, where the drop leaves the lute */
const HAND=[154,444],WHEEL_SRC=[150,622],LEAF_FROM=[250,96],LEAF_ON=[150,508],LEAF_REST=[322,458]; /* the Buddha's open hand, where the wheel rises, the leaf's start, where it lands on the lute, where it rests */
const MONK_IN=[400,470],MONK_AT=[270,470],BOWL_AT=[192,456]; /* the monk's start and stop (feet), the Wanderer's bowl (held at his hands) */
const BU_SC=.5,BU_AY=.97,BU_TINT=0xFFE6CC; /* Buddha pose sheet: draw scale (cell 256 px = 128 units), anchor y (base 8 px above the cell bottom) */
const PEG_R=24,STR_X0=70,STR_X1=348,STR_H=22,CLOSE=10,THUMB=660; /* peg hit radius; string tap zone x range and half height; taps below y 660 are the thumb zone */
const TOL=4,SETT=2,FAR=16,OVER=20,COUP=.3,EMAX=70; /* set band, set time s, farT distance, overshoot limit, Stage II coupling, clamp on the error */
const KG=.065,ACC=450,FOLLOW=14,FRIC=4.5,VMAX=140,KEYV=10,KEYF=7; /* finger speed to pitch speed (gain, and the extra gain of a fast finger: speed f gives KG*f*(1+(f/ACC)^2)), how fast the peg follows a finger (per s), friction of a free peg (per s), speed limit, key turn speed (u/s), key follow */
const E0=[18,42],DRIFT=[8,20],DRT=3,SEAT=[8,10],LAMPT=4,LAMPN=5,STALL=25; /* start error range; drift size range and time; seconds between seasons; seconds per lamp, lamps; seconds without progress that count as a try */
const OUTRO=[2.6,3.2,5]; /* outro length by stage */
const SEAS=[{sg:-1,tint:0xFFEAC0,key:0xFFD890,k:.34},{sg:1,tint:0xFFD0A0,key:0xF0A458,k:.32},{sg:1,tint:0xC6DBF2,key:0xCFE2FF,k:.26},{sg:-1,tint:0xD6EDD6,key:0xCDE8B8,k:.3}]; /* summer, autumn, winter, spring: drift direction, backdrop tint, key light colour and strength */
const NOTE=[-7,-12,-19]; /* open strings (semitones from A4): D4, A3, D3 */
const GS={leaf:[40,43],bowl:[22,16.5],wheel:[56,56],lamp:[30,18],birdA:[28,23],birdB:[28,24],monk:[32.5,90],peg:[49,30],lute:[340,150]}; /* game size (w,h) of each object */
const R={lute:[2,2,680,300],monk:[684,2,65,180],wheel:[751,2,112,112],leaf:[865,2,80,86],peg:[947,2,98,60],birdB:[1047,2,56,48],birdA:[1105,2,56,46],lamp:[1163,2,60,36],bowl:[1225,2,44,33]}; /* atlas pr: rects [x,y,w,h] px of each object (cut, scaled to 2x game size by the fitter); game size = rect / 2 */
const GOLD=0xF5C66A,LEAD=0x100B15,JADE=0x4F7E3E,SOFT=0xE8C873;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,sgn=v=>v<0?-1:v>0?1:0;
const snd=(n,a,b)=>{if(typeof sfx==="function")try{sfx("lu_"+n,a,b)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.lu_pluck){Object.assign(SFX,{
  lu_pluck:(e,i)=>{const f=AN(NOTE[i|0])*Math.pow(2,(e||0)/120);aTone(f,1.5,{v:.075,type:"triangle",lp:2200});aTone(f*2,.7,{v:.02,lp:3000});aNoise(.04,{type:"highpass",f:2400,q:.5,a:.005,v:.03});aTone(AN(19),.1,{to:AN(14),v:.02,lp:3000,at:.12})}, /* a pluck at the string's current pitch; a drop, rings on the water */
  lu_peg:()=>aTone(AN(12),.04,{v:.018,type:"triangle",lp:1600}), /* the peg turns: a tick, the peg glows */
  lu_sel:()=>aTone(AN(9),.07,{v:.03,type:"triangle",lp:2000}), /* a peg is picked: a ring of light */
  lu_set:()=>{aArp([12,19],.09,{d:.9,v:.05,lp:3200});aTone(AN(-12),1,{v:.03,lp:900})}, /* a string sets: soft bell, the gold thread runs */
  lu_unset:()=>aTone(AN(-4),.25,{to:AN(-9),v:.035,lp:900}), /* a set string pushed out: the thread draws back */
  lu_miss:()=>aTone(AN(-17),.1,{v:.02,type:"triangle",lp:500}), /* a quiet string: a dull thud, a puff of dust */
  lu_drift:()=>{aTone(AN(-3),.9,{to:AN(-9),v:.04,type:"triangle",lp:1000});aNoise(.9,{type:"lowpass",f:500,to:900,q:.3,a:.3,v:.025})}, /* a string sighs down: the string sags, rings sag */
  lu_drifu:()=>{aTone(AN(-9),.7,{to:AN(-4),v:.035,type:"triangle",lp:1000});aNoise(.7,{type:"lowpass",f:500,to:900,q:.3,a:.25,v:.02})}, /* a string creaks up in the cold: the string shimmers */
  lu_season:()=>aTone(AN(-5),1.3,{v:.025,type:"triangle",lp:700,a:.3}), /* the season turns: a low breath, the light shifts */
  lu_bird:()=>{[[12,0],[16,.14],[19,.28],[16,.44],[12,.6]].forEach(p=>aTone(AN(p[0]),.12,{v:.028,lp:3800,at:p[1]}))}, /* the bird sings a phrase in the lute's key: it glows */
  lu_lamp:()=>{aTone(AN(-12),1.3,{v:.06,type:"triangle",lp:900});aTone(AN(0),.9,{v:.03,lp:2400,at:.06})}, /* a lamp kindles: a low chime, the lamp lights */
  lu_song:()=>aArp([0,2,5,7,9,12,14,17,19,21,24],.3,{d:1.6,v:.05,lp:2800}), /* the full song: the five lamps float, the wheel lifts */
  lu_leaf:()=>aNoise(.6,{type:"highpass",f:2600,to:4000,q:.5,a:.1,v:.02}), /* a leaf drifts down */
  lu_rice:()=>aNoise(.7,{type:"highpass",f:3200,to:5000,q:.6,a:.05,v:.03}), /* rice into the bowl */
  lu_wheel:()=>aArp([12,19,24],.12,{d:1,v:.04,lp:3200})});
  if(typeof GAP!=="undefined"){Object.assign(GAP,{lu_pluck:.07,lu_peg:.09,lu_sel:.1,lu_set:.3,lu_unset:.3,lu_miss:.15,lu_drift:.5,lu_drifu:.5,lu_season:1,lu_bird:.6,lu_lamp:.8,lu_song:3,lu_leaf:1,lu_rice:1,lu_wheel:1})}}

/* ---------- rules ---------- */
const smt=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function baseY(i,u){const x=lerp(NUT_X,BRIDGE_X,u),a=x2=>lerp(NUT_Y[i],SH_Y[i],(x2-NUT_X)/(SH_X-NUT_X)); /* the string lies along the neck, then fans over the soundboard to the bridge */
  return a(x)+(BR_Y[i]-a(BRIDGE_X))*smt((x-228)/(BRIDGE_X-228))}
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const err=(s,i)=>s.p[i]-s.n[i];
const allSet=s=>s.live.every((l,i)=>!l||s.set[i]);
function setStage(s,n){s.st=n;s.stT=0;s.out=null;s.sel=1;s.live=n===0?[0,1,0]:[1,1,1];s.n=[0,0,0];s.p=[0,0,0];s.set=[0,0,0];s.setT=[0,0,0];s.thr=[0,0,0];
  s.pl=[0,1,2].map(()=>({t:99,e:0}));s.seg=[0,1,2].map(()=>({dir:0,cr:false}));s.v=0;s.pend=null;s.pdx=0;s.stall=0;s.dr=[];s.la=[99,99,99,99,99];
  s.sea=-1;s.sea0=-1;s.seaP=1;s.seaT=SEAT[0]+rnd(s)*(SEAT[1]-SEAT[0]);s.lamps=0;s.lampT=0;s.birdT=0;s.sing=false;s.got=[n>0?1:0,n>1?1:0,0];
  for(let i=0;i<3;i++){s.n[i]=Math.round(-50+rnd(s)*100);let e=0;if(s.live[i]&&n<2)e=(rnd(s)<.5?-1:1)*(E0[0]+rnd(s)*(E0[1]-E0[0]));s.p[i]=s.n[i]+e}}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
const tryOne=s=>{s.tryN++;if(typeof miniTry==="function")miniTry()};
function pick(s,i){if(i<0||i>2||!s.live[i]||i===s.sel)return;endSeg(s,s.sel);s.sel=i;s.v=0;s.fx.push(["sel",i]);snd("sel")}
function pluck(s,i){if(!s.live[i]){s.fx.push(["miss",i]);snd("miss");return}
  if(i!==s.sel){endSeg(s,s.sel);s.sel=i;s.v=0}
  const q=s.pl[i];q.t=0;q.e=err(s,i);s.plucks++;s.lastPl=s.t;s.fx.push(["pluck",i]);snd("pluck",q.e,i)}
/* overshoot: a stroke of the peg that crosses the note ends (a reversal or a stop) at some distance past it */
function endSeg(s,i){const q=s.seg[i];if(q.cr){const o=Math.abs(err(s,i));if(o>OVER){s.flicks++;if(s.flicks%3===0)tryOne(s)}if(s.st===2&&o>s.ov3)s.ov3=o}q.dir=0;q.cr=false}
/* turn the selected peg by dp pitch units; in Stage II the other two slacken by COUP of the change */
function turn(s,dp){const i=s.sel,e0=err(s,i),e1=cl(e0+dp,-EMAX,EMAX),d=e1-e0;if(!d)return;s.p[i]=s.n[i]+e1;
  if(s.st===1)for(let j=0;j<3;j++)if(j!==i&&s.live[j])s.p[j]=s.n[j]+cl(err(s,j)-COUP*d,-EMAX,EMAX);
  const q=s.seg[i],sg=sgn(d);if(q.dir&&sg!==q.dir)endSeg(s,i);q.dir=sg;if(e0*e1<0)q.cr=true}
function readInput(s,inp,dt){const taps=inp.taps||[];
  for(const tp of taps){if(tp.y>THUMB)continue;
    let hit=-1,hd=PEG_R;for(let i=0;i<3;i++)if(s.live[i]){const d=Math.hypot(tp.x-KN[i][0],tp.y-KN[i][1]);if(d<=hd){hd=d;hit=i}}
    if(hit>=0){pick(s,hit);if(s.pend){if(s.pend.m<10)pluck(s,s.pend.i);s.pend=null}continue}
    if(tp.x>=STR_X0&&tp.x<=STR_X1){const u=(cl(tp.x,NUT_X,BRIDGE_X)-NUT_X)/(BRIDGE_X-NUT_X),dd=[0,1,2].map(i=>Math.abs(tp.y-baseY(i,u)));let bi=-1,bd=STR_H+.01;for(let i=0;i<3;i++)if(dd[i]<bd){bd=dd[i];bi=i}
      if(bi>=0&&dd[s.sel]<=CLOSE&&dd[bi]<=CLOSE)bi=s.sel; /* two strings within 10 of the tap: the selected one if it is one of them */
      if(bi>=0){if(s.pend&&s.pend.m<10)pluck(s,s.pend.i);s.pend={i:bi,t:s.t,m:0}}}}
  if(inp.aTap)pluck(s,s.sel);
  const dxs=sgn(inp.dx||0);if(inp.lTap)pick(s,s.sel-1);else if(inp.rTap)pick(s,s.sel+1);else if(dxs&&dxs!==s.pdx)pick(s,s.sel+dxs);s.pdx=dxs;
  let vt=0,fol=0;
  if(inp.down){fol=FOLLOW;if(inp.drag&&dt>0){const f=-inp.drag.dy/dt;vt=KG*f*(1+f*f/(ACC*ACC));if(s.pend){s.pend.m+=Math.abs(inp.drag.dx)+Math.abs(inp.drag.dy)}}}
  else if(inp.dy){fol=KEYF;vt=-sgn(inp.dy)*KEYV}
  if(s.pend&&((inp.ups&&inp.ups.length)||!inp.down||s.t-s.pend.t>.2||s.pend.m>=10)){if(s.pend.m<10)pluck(s,s.pend.i);s.pend=null}
  if(fol)s.v+=(vt-s.v)*Math.min(1,fol*dt);else s.v*=Math.max(0,1-FRIC*dt);
  s.v=cl(s.v,-VMAX,VMAX);
  if(Math.abs(s.v)<.05)s.v=0;
  if(s.v){turn(s,s.v*dt);if(s.v&&Math.abs(s.v)<.4)endSeg(s,s.sel)}else if(s.seg[s.sel].dir)endSeg(s,s.sel)}
/* Stage III: the season turns and one or two strings drift */
function turnSeason(s){s.sea0=s.sea<0?-1:s.sea;s.sea=(s.sea+1)%4;s.seaP=0;const c=SEAS[s.sea],two=rnd(s)<.25,a=Math.floor(rnd(s)*3);const pickd=two?[a,(a+1+(rnd(s)<.5?0:1))%3]:[a];
  for(const i of pickd){const amt=c.sg*(DRIFT[0]+rnd(s)*(DRIFT[1]-DRIFT[0]));s.dr.push({i,amt,t:0,ap:0});s.fx.push(["drift",i,c.sg]);snd(c.sg<0?"drift":"drifu")}
  s.fx.push(["season",s.sea]);snd("season");s.seaT=SEAT[0]+rnd(s)*(SEAT[1]-SEAT[0])}
function stepDrift(s,dt){let w=0;for(let k=0;k<s.dr.length;k++){const d=s.dr[k];d.t+=dt;const e=eio(Math.min(1,d.t/DRT)),dd=d.amt*(e-d.ap);d.ap=e;s.p[d.i]=s.n[d.i]+cl(err(s,d.i)+dd,-EMAX,EMAX);if(d.t<DRT)s.dr[w++]=d}s.dr.length=w}
function stepSet(s,dt){let prog=false;
  for(let i=0;i<3;i++){if(!s.live[i])continue;const e=Math.abs(err(s,i));
    if(e<=TOL){if(!s.set[i]){s.setT[i]+=dt;if(s.setT[i]>=SETT){s.set[i]=1;s.setT[i]=SETT;prog=true;s.fx.push(["set",i]);snd("set")}}}
    else{s.setT[i]=0;if(s.set[i]){s.set[i]=0;s.fx.push(["unset",i]);snd("unset")}}
    s.thr[i]=s.set[i]?Math.min(1,s.thr[i]+dt/.7):Math.max(0,s.thr[i]-dt/.25)}
  return prog}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="leaf"){if(o.t>=.3&&!o.a){o.a=1;snd("leaf")}if(o.t>=OUTRO[0]){s.got[0]=1;goStage(s,1)}}
  else if(o.k==="bowl"){if(o.t>=1.5&&!o.a){o.a=1;snd("rice");s.fx.push(["rice",0,0])}if(o.t>=OUTRO[1]){s.got[1]=1;goStage(s,2)}}
  else if(o.k==="wheel"){if(o.t>=.1&&!o.a){o.a=1;snd("song")}if(o.t>=1.2&&!o.b){o.b=1;snd("wheel")}if(o.t>=OUTRO[2]){s.got[2]=1;return"win"}}}

P.game({id:"lute",who:"buddha",land:"l3",title:"Tune the Lute",
  setup:["Before I woke up, I tried living too loose, and then too tight. Neither worked.","Tune this string, and you’ll hear what I learned."],
  how:"Turn the peg gently. Pluck to listen. Forcing it only overshoots.",
  goal:"Tune the strings, and keep them in tune as the seasons turn.",
  ctl:"Drag up or down to turn the peg; tap a string to pluck it (arrows pick and turn, Z plucks).",
  stages:["One String","Three Strings","The Turning Seasons"],
  lines:[null,"Each string pulls on the others. Tune the whole instrument.","Nothing stays tuned for long. Keep listening, and adjust gently."],
  win:"Not too tight, not too loose. The whole path, in one note.",
  walk:["Take the leaf. I sat under this kind of tree the night I woke up.","Take the bowl. Whatever it’s given is enough.","Keep the wheel. It turns slowly, the way practice does."],
  fl:["The strings are tuned.","You listened more than you forced.","Even as the seasons turned, you kept it gentle."],
  flNext:["Ease the peg. A quick flick overshoots.","Listen first, then turn."],
  art:ART,
  init(s){Object.assign(s,{seed:7919,fx:[],farT:0,ov3:0,tryN:0,flicks:0,plucks:0,lastPl:-9,won:false});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    /* input first, then the timers */
    if(s.out){s.pend=null;s.v*=Math.max(0,1-FRIC*dt)}else readInput(s,inp,dt);
    for(let i=0;i<3;i++)s.pl[i].t+=dt;for(let i=0;i<5;i++)s.la[i]+=dt;
    if(s.sea>=0&&s.seaP<1)s.seaP=Math.min(1,s.seaP+dt/2.5);
    if(s.st===2&&!s.out){s.seaT-=dt;if(s.seaT<=0)turnSeason(s)}
    if(s.dr.length)stepDrift(s,dt);
    let prog=stepSet(s,dt);
    if(!s.out){
      const i=s.sel;if(s.live[i]&&!s.set[i]&&Math.abs(err(s,i))>FAR)s.farT+=dt;
      if(s.st===2){const all=allSet(s);
        if(all){s.lampT+=dt;s.birdT+=dt;if(!s.sing){s.sing=true;s.birdT=0;s.fx.push(["bird"]);snd("bird")}
          else if(s.birdT>=2){s.birdT-=2;s.fx.push(["bird"]);snd("bird")}
          if(s.lampT>=LAMPT){s.lampT-=LAMPT;s.la[s.lamps]=0;s.fx.push(["lamp",s.lamps]);snd("lamp");s.lamps++;prog=true;if(s.lamps>=LAMPN)s.out={k:"wheel",t:0}}}
        else s.sing=false}
      else if(s.st===0&&s.set[1])s.out={k:"leaf",t:0};
      else if(s.st===1&&allSet(s))s.out={k:"bowl",t:0};
      if(prog)s.stall=0;else{s.stall+=dt;if(s.stall>=STALL){s.stall=0;tryOne(s)}}
      }
    else{const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  rate(s){return s.farT<6&&s.ov3<=OVER?3:s.farT<18?2:1},
  /* auto: holds the key toward the note and lets go near it (the peg coasts the last bit); finishes one string before it picks the next; plucks now and then */
  auto(s,inp){if(s.out)return;if(s.t-s.lastPl>3.5){inp.aTap=true;return}
    const i=s.sel,ec=Math.abs(err(s,i));let best=-1,bm=3.4;
    for(let j=0;j<3;j++)if(s.live[j]){const e=Math.abs(err(s,j));if(e>bm){best=j;bm=e}}
    if(ec<=3.4||!s.live[i]){if(best>=0&&best!==i){if(best<i)inp.lTap=true;else inp.rTap=true}return}
    if(ec>4.8||Math.abs(s.v)<.5&&ec>3.4)inp.dy=err(s,i)>0?1:-1},

  /* ---------- view ---------- */
  build(s){const V={T:{},bst:-1,ext:[],pr:{}};s.V=V;
    const hasBack=!!P.tex("back"),hasNear=!!P.tex("near");
    V.scene=P.scene({land:"l3",layers:hasNear?[{key:"back",depth:0},{key:"near",depth:1.35}]:[{key:"back",depth:0}],fallback:{sky:["#bccbb9","#efe4c0"]}});
    V.lay={};for(const L of V.scene.layers){const n=L.node;if(n){n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3]}V.lay[L.key]=L}
    if(!hasBack)V.fb=P.sprite(P.make("lu-back",936,1664,paintBack),{x:COVER[2],y:COVER[3],ax:0,ay:0,w:COVER[0],h:COVER[1],parent:P.world,z:1});
    V.bk=V.fb||(V.lay.back&&V.lay.back.node);
    V.grade=P.grade&&P.grade("l3");P.vignette&&P.vignette({strength:.34});V.bloom=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:40,y:240,r:260,color:SOFT,intensity:.3,flicker:.1});
    V.mist=P.particles&&P.particles("mist",{x:0,y:300,w:W,h:130,parent:P.over,rate:1.2});
    const em=(name,o)=>P.particles&&P.particles(name,Object.assign({x:-20,y:0,w:W+40,h:H,parent:P.over,rate:0,max:90,prewarm:false},o));
    V.pt={leaves:em("leaves"),snow:em("snow"),rain:em("rain"),dust:em("dust",{y:200,h:420})};V.ptR={leaves:6,snow:30,rain:60,dust:9};V.ptK=["dust","leaves","snow","rain"];V.cur={leaves:0,snow:0,rain:0,dust:0};
    V.rg=new PIXI.Graphics();V.rg.zIndex=12;P.world.addChild(V.rg);
    V.lamp=LAMPS.map(x=>P.sprite(tex(V,"lamp"),{x,y:LAMP_Y,ax:.5,ay:.7,w:GS.lamp[0],h:GS.lamp[1],parent:P.world,z:15,alpha:.2}));V.lampL=LAMPS.map(x=>{const l=P.light({x,y:LAMP_Y-6,r:40,color:0xFFC870,intensity:0,flicker:.3});V.ext.push(l);return l});
    V.lute=P.sprite(tex(V,"lute"),{x:LUTE[0],y:LUTE[1],ax:0,ay:0,w:LUTE[2],h:LUTE[3],parent:P.world,z:20});
    V.lt=new PIXI.Graphics();V.lt.zIndex=22;P.world.addChild(V.lt);V.lt2=new PIXI.Graphics();V.lt2.zIndex=24;P.world.addChild(V.lt2);
    V.peg=KN.map(q=>P.sprite(tex(V,"peg"),{x:q[0],y:q[1],w:GS.peg[0],h:GS.peg[1],parent:P.world,z:23}));
    V.bud=makeBud(V);V.bud.c.zIndex=25;V.budShadow=P.shadow&&P.shadow(V.bud.c,{w:84,h:14,alpha:.35});if(V.budShadow)V.budShadow.c.zIndex=24;V.budPose="idle";
    const art=!!P.tex("walk");V.hero=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:12,anchor:[.5,1],clips:{idle:[0,0],walk:[8,23]},style:{kind:"wanderer",height:90}},{x:WAN[0],y:WAN[1],scale:art?.45:1,parent:P.world});
    V.hero.c.zIndex=30;V.hero.face(-1);V.shadow=P.shadow&&P.shadow(V.hero.c,{w:44,h:9,alpha:.4});if(V.shadow)V.shadow.c.zIndex=29;
    V.bird=P.sprite(tex(V,"birdA"),{x:BIRD[0],y:BIRD[1],ax:.5,ay:1,w:GS.birdA[0],h:GS.birdA[1],parent:P.world,z:33});V.birdL=P.light({x:BIRD[0],y:BIRD[1]-12,r:30,color:GOLD,intensity:0});V.ext.push(V.birdL);
    V.monk=P.sprite(tex(V,"monk"),{x:MONK_IN[0],y:MONK_IN[1],ax:.5,ay:1,w:GS.monk[0],h:GS.monk[1],parent:P.world,z:31,alpha:0});
    V.bowl=P.sprite(tex(V,"bowl"),{x:BOWL_AT[0],y:BOWL_AT[1],ax:.5,ay:.5,w:GS.bowl[0],h:GS.bowl[1],parent:P.world,z:34,alpha:0});V.rice=new PIXI.Graphics();V.rice.zIndex=35;P.world.addChild(V.rice);
    V.leaf=P.sprite(tex(V,"leaf"),{x:LEAF_REST[0],y:LEAF_REST[1],w:GS.leaf[0],h:GS.leaf[1],parent:P.world,z:36,alpha:0});
    V.wheel=P.sprite(tex(V,"wheel"),{x:WHEEL_SRC[0],y:WHEEL_SRC[1],w:GS.wheel[0],h:GS.wheel[1],parent:P.world,z:40,alpha:0});V.wheelL=P.light({r:46,color:GOLD,intensity:0});V.ext.push(V.wheelL);
    V.sel=P.light({r:34,color:GOLD,intensity:0});V.ext.push(V.sel);
    V.wash=P.sprite(P.make("lu-wash",64,64,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,w*.1,w/2,w/2,w*.7);g.addColorStop(0,"rgba(255,224,150,0)");g.addColorStop(1,"rgba(255,214,120,.9)");c.fillStyle=g;c.fillRect(0,0,w,w)}),{x:W/2,y:H/2,w:W+40,h:H+40,parent:P.ui,alpha:0,z:-5});
    V.plate=P.sprite(P.tex("plate")||P.make("lu-plate",270,585,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.07);Object.assign(P.cam,{x:W/2,tx:W/2,y:H/2,ty:H/2,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,o=s.out;
    if(V.bst!==s.st){if(V.bst>=0&&P.pulse&&!rm)P.pulse(W/2,H/2,{color:SOFT,r:150,dur:.8});V.bst=s.st}
    P.camTo(W/2,H/2);
    seasonView(s,V,rm);
    pegsView(s,V,rm);stringsView(s,V,rm);ringsView(s,V,rm);
    propsView(s,V,rm,t);
    for(const e of s.fx)fxEvent(s,V,e);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
/* a point on string i: u 0 = nut, 1 = bridge; sag (too loose) bows it down, vib is the pluck's shiver */
function strY(s,i,u,rm){const e=err(s,i),live=s.live[i],q=s.pl[i];let sag=live?(e<-TOL?Math.min(4,(-e-TOL)*.15):0):5,vib=0;
  if(live&&q.t<1.8)vib=(rm?1.2:3.4)*Math.exp(-q.t*2.4)*Math.sin(q.t*46);
  return baseY(i,u)+(sag+vib)*4*u*(1-u)}
const RS=21,RT=24; /* radius of the picked-peg ring and of the set ring around a peg hole */
function stringsView(s,V,rm){const g=V.lt;g.clear();V.lt2.clear();const N=24,out=s.out;
  for(let i=0;i<3;i++){const live=s.live[i],PX=PEGS[i][0],y=PEGS[i][1],KX=KN[i][0],KY=KN[i][1];
    g.moveTo(PX,y);g.lineTo(KX,KY);g.stroke({width:6.5,color:LEAD,alpha:.35});g.moveTo(PX,y);g.lineTo(KX,KY);g.stroke({width:4.4,color:0x7A4A26,alpha:1});g.moveTo(PX-.6,y);g.lineTo(KX-.6,KY);g.stroke({width:1.4,color:0xC4864A,alpha:.8}); /* the stalk of the peg */
    {const pt=s.pl[i].t;if(live&&pt<.6){g.moveTo(PX,y);for(let k=0;k<=N;k++)g.lineTo(lerp(NUT_X,BRIDGE_X,k/N),strY(s,i,k/N,rm));g.stroke({width:13,color:0xFFF0C0,alpha:.55*(1-pt/.6)})}} /* a plucked string flashes */
    if(s.sel===i&&live&&!out){g.moveTo(PX,y);for(let k=0;k<=N;k++)g.lineTo(lerp(NUT_X,BRIDGE_X,k/N),strY(s,i,k/N,rm));g.stroke({width:10,color:GOLD,alpha:.13})}
    g.moveTo(PX,y);for(let k=0;k<=N;k++)g.lineTo(lerp(NUT_X,BRIDGE_X,k/N),strY(s,i,k/N,rm)+1.5);g.stroke({width:3.6,color:LEAD,alpha:live?.4:.2});
    g.moveTo(PX,y);for(let k=0;k<=N;k++)g.lineTo(lerp(NUT_X,BRIDGE_X,k/N),strY(s,i,k/N,rm));g.stroke({width:live?2.2:1.4,color:live?0xF1E7CC:0xB9B29E,alpha:live?.95:.5});
    const th=s.thr[i];if(th>.01){const n=Math.max(1,Math.ceil(N*th));g.moveTo(NUT_X,strY(s,i,0,rm));for(let k=1;k<=n;k++){const u=Math.min(th,k/N);g.lineTo(lerp(NUT_X,BRIDGE_X,u),strY(s,i,u,rm))}
      g.stroke({width:4.4,color:0xFFE9B0,alpha:.35});g.moveTo(NUT_X,strY(s,i,0,rm));for(let k=1;k<=n;k++){const u=Math.min(th,k/N);g.lineTo(lerp(NUT_X,BRIDGE_X,u),strY(s,i,u,rm))}g.stroke({width:2.4,color:GOLD,alpha:.98})}
    /* around the peg: the picked peg glows; a gold arc fills while the string holds within the set band; a full ring when set */
    if(live){const e=Math.abs(err(s,i)),h=V.lt2;
      if(s.sel===i&&!out){h.moveTo(KX+RS,KY);h.circle(KX,KY,RS).stroke({width:2,color:GOLD,alpha:.7+(rm?0:.2*Math.sin(s.t*3))})}
      if(s.set[i]){h.moveTo(KX+RT,KY);h.circle(KX,KY,RT).stroke({width:2.4,color:GOLD,alpha:.9})}
      else if(e<=TOL&&s.setT[i]>0){const a0=-Math.PI/2;h.moveTo(KX,KY-RT);h.arc(KX,KY,RT,a0,a0+Math.PI*2*s.setT[i]/SETT).stroke({width:2.4,color:0xFFF0C0,alpha:.95})}}}}
function pegsView(s,V,rm){for(let i=0;i<3;i++){const p=V.peg[i],live=s.live[i];p.rotation=s.p[i]*.05;p.alpha=live?1:.55;p.tint=live&&s.sel===i?0xFFF2CC:0xFFFFFF}
  const i=s.sel,fast=Math.min(1,Math.abs(s.v)/40);V.sel.set({x:KN[i][0],y:KN[i][1],intensity:s.out?0:.16+.5*fast+(s.set[i]?.2:0),r:36})}
/* rings on the water: a drop falls from the lute, then the rings show the pitch of that pluck (tight and jittering, slow wide and sagging, or one clear ring) */
function ringsView(s,V,rm){const g=V.rg;g.clear();
  for(let i=0;i<3;i++)if(s.live[i])g.ellipse(RINGS[i][0],RINGS[i][1],16,5).stroke({width:1.2,color:0xDDEBEA,alpha:.18}); /* a faint place on the water for each live string */
  for(let i=0;i<3;i++){const q=s.pl[i];if(q.t>3.4)continue;const cx=RINGS[i][0],cy=RINGS[i][1],d0=.22;
    if(q.t<d0){g.circle(cx,lerp(DROP_Y,cy,q.t/d0),2.4).fill({color:0xEAF5F2,alpha:.85});continue}
    const t=q.t-d0,e=q.e,ae=Math.abs(e);
    if(ae<=TOL){const k=t/2.6;if(k<1){const r=8+50*eo(k);g.ellipse(cx,cy,r,r*.3).stroke({width:2.2,color:0xFFF0C0,alpha:.9*(1-k)});g.ellipse(cx,cy,r*.62,r*.62*.3).stroke({width:1.2,color:0xFFFFFF,alpha:.5*(1-k)})}}
    else if(e>0){const n=3+Math.min(5,(ae/8)|0);for(let j=0;j<n;j++){const tj=t-j*.1;if(tj<0||tj>1.3)continue;const k=tj/1.3,r=4+26*k,jit=rm?0:Math.sin(t*55+j*2.1)*Math.min(2.2,ae/12);
        g.ellipse(cx+jit,cy+jit*.3,r+jit*.5,(r+jit*.5)*.3).stroke({width:1.2,color:0xBFE2F2,alpha:.8*(1-k)})}}
    else{for(let j=0;j<2;j++){const tj=t-j*.9;if(tj<0||tj>3)continue;const k=tj/3,r=10+64*eo(k),sg=Math.min(14,ae*.3)*k*k;
        g.ellipse(cx,cy+sg,r,r*(.3-.12*k)).stroke({width:2.2,color:0xA9B6C2,alpha:.6*(1-k)})}}}}
/* season: the backdrop tint and light, and the particles (summer motes, autumn leaves, winter snow, spring rain) */
function seasonView(s,V,rm){const c=s.sea>=0?SEAS[s.sea]:null,c0=s.sea0>=0?SEAS[s.sea0]:null,k=rm?1:eo(s.seaP);
  const tint=c?mixC(c0?c0.tint:0xFFFFFF,c.tint,k):0xFFFFFF;if(V.bk)V.bk.tint=tint;
  const lk=c?mixC(c0?c0.key:SOFT,c.key,k):SOFT,li=c?lerp(c0?c0.k:.3,c.k,k):.3+.18*(s.got[2]||s.out&&s.out.k==="wheel"?1:0);
  V.key.set({color:lk,intensity:li+(s.out&&s.out.k==="wheel"?.2:0)});
  const act=c?V.ptK[s.sea]:"";
  for(const n of V.ptK){const e=V.pt[n];if(!e)continue;const tg=n===act&&s.st===2&&!s.out?V.ptR[n]*(rm?.5:1):0;V.cur[n]+=(tg-V.cur[n])*.04;e.set({rate:V.cur[n]<.05?0:V.cur[n]})}}
function mixC(a,b,k){const r=lerp(a>>16&255,b>>16&255,k)|0,g=lerp(a>>8&255,b>>8&255,k)|0,bl=lerp(a&255,b&255,k)|0;return r<<16|g<<8|bl}
/* props: the Buddha, the Wanderer, the bird, the lamps, the leaf, the monk and bowl, the wheel */
function propsView(s,V,rm,t){const o=s.out,T=s.t;
  /* the Buddha: idle (breathing), a small nod at the end of a stage, an open hand for the wheel */
  let pose="idle";if(o){if(o.k==="leaf"&&o.t>1.7)pose="nod";else if(o.k==="bowl"&&o.t>2.2)pose="nod";else if(o.k==="wheel"){pose=o.t>1.1&&o.t<3.9?"reach":o.t>=3.9?"nod":"idle"}}
  if(V.budPose!==pose){V.budPose=pose;V.bud.play(pose)}
  if(V.bud.c.scale&&V.bud.stand){const br=rm?.003:.012*Math.sin(T*Math.PI*2/3.4);V.bud.c.scale.set(BU_SC,BU_SC*(1+(pose==="idle"?br:0)))}
  V.hero.play("idle");V.hero.c.position.set(WAN[0],WAN[1]);
  /* the bird: waits on the bough; sings while all three strings are set (beak open, a glow) */
  const sing=s.st===2&&s.sing&&!(o&&o.k!=="wheel"),pulse=sing?.5+.5*Math.sin(T*6):0;V.bird.texture=tex(V,sing&&(T*3|0)%2===0?"birdB":"birdA");V.bird.y=BIRD[1]-(sing&&!rm?1.5*Math.abs(Math.sin(T*6)):0);V.birdL.set({intensity:sing?.35+.35*pulse:(o&&o.k==="wheel"?.5:0)});
  /* the lamps: five dim places on the river; one kindles every 4 s while all three hold; in the big moment they float on in a line */
  let sh=0,bob=0;if(o&&o.k==="wheel"){sh=30*eio(cl((o.t-.4)/2.6,0,1));bob=rm?0:1}else if(s.won||s.got[2])sh=30;
  for(let i=0;i<5;i++){const lit=s.lamps>i||s.got[2],a=s.la[i],fl=lit&&a<1.2&&!rm?1+.45*Math.exp(-a*3.5):1;
    const x=LAMPS[i]+sh,y=LAMP_Y+bob*2*Math.sin(T*1.6+i*1.3);V.lamp[i].position.set(x,y);V.lamp[i].alpha=lit?1:.2;V.lamp[i].scale.set(GS.lamp[0]/V.lamp[i].texture.width*fl,GS.lamp[1]/V.lamp[i].texture.height*fl);
    V.lampL[i].set({x,y:y-6,intensity:lit?.5*fl+(rm?0:.06*Math.sin(T*3+i)):0,r:lit?42:30})}
  /* the leaf: drifts from the tree onto the lute at the end of Stage I, then rests beside the lute */
  const lf=V.leaf;if(o&&o.k==="leaf"){const k=cl((o.t-.1)/2.1,0,1),e=eio(k);lf.alpha=cl(o.t*4,0,1);lf.x=lerp(LEAF_FROM[0],LEAF_ON[0],e)+(rm?0:16*Math.sin(k*9)*(1-k));lf.y=lerp(LEAF_FROM[1],LEAF_ON[1],e);lf.rotation=rm?0:.5*Math.sin(k*7)}
  else if(s.got[0]){lf.alpha=.95;lf.x=LEAF_REST[0];lf.y=LEAF_REST[1];lf.rotation=.5}else lf.alpha=0;
  /* the monk and the bowl: in Stage II's outro he walks in, rice falls into the Wanderer's bowl, he walks on */
  const mk=V.monk,bw=V.bowl,rc=V.rice;rc.clear();
  if(o&&o.k==="bowl"){const u=o.t;let x=MONK_AT[0],al=1,mv=false;
    if(u<1.3){const f=eio(u/1.3);x=lerp(MONK_IN[0],MONK_AT[0],f);mv=true;al=cl(u*3,0,1)}else if(u>2.4){const f=eio(cl((u-2.4)/.8,0,1));x=lerp(MONK_AT[0],MONK_IN[0],f);mv=true;al=1-cl((u-2.7)/.5,0,1)}
    mk.alpha=al;mk.scale.x=Math.abs(mk.scale.x)*(u>2.4?-1:1);mk.position.set(x,MONK_AT[1]-(mv&&!rm?2*Math.abs(Math.sin(u*9)):0));
    bw.alpha=cl(u*3,0,1);bw.position.set(BOWL_AT[0],BOWL_AT[1]);
    if(u>1.5&&u<2.4){const k=(u-1.5)/.9;for(let j=0;j<7;j++){const kk=cl(k*1.4-j*.07,0,1);if(kk<=0||kk>=1)continue;rc.circle(lerp(x-18,BOWL_AT[0],kk)+Math.sin(j*3)*2,lerp(MONK_AT[1]-48,BOWL_AT[1]-3,kk)-12*Math.sin(Math.PI*kk),1.2).fill({color:0xF6F0DC,alpha:.95})}}
    if(u>1.5)drawRice(rc,cl((u-1.5)/.9,0,1))}
  else{mk.alpha=0;if(s.got[1]){bw.alpha=1;bw.position.set(BOWL_AT[0],BOWL_AT[1]);drawRice(rc,1)}else bw.alpha=0}
  /* the wheel: rises from the water and goes to the Buddha's open hand */
  const wh=V.wheel;if(o&&o.k==="wheel"){const k=cl((o.t-1.1)/2.2,0,1),e=eio(k);wh.alpha=cl((o.t-1)*3,0,1);wh.x=lerp(WHEEL_SRC[0],HAND[0],e)+(rm?0:10*Math.sin(Math.PI*k));wh.y=lerp(WHEEL_SRC[1],HAND[1],e)-(rm?0:30*Math.sin(Math.PI*k));wh.rotation=rm?0:k*3;wh.scale.set(GS.wheel[0]/wh.texture.width*(.6+.4*e));V.wheelL.set({x:wh.x,y:wh.y,intensity:.6*wh.alpha})}
  else if(s.got[2]){wh.alpha=1;wh.x=HAND[0];wh.y=HAND[1];wh.rotation=0;wh.scale.set(GS.wheel[0]/wh.texture.width);V.wheelL.set({x:HAND[0],y:HAND[1],intensity:.6})}else{wh.alpha=0;V.wheelL.set({intensity:0})}}
function drawRice(g,k){const x=BOWL_AT[0],y=BOWL_AT[1]-3;g.ellipse(x,y,10*k,3*k).fill({color:0xF3EBD2,alpha:.95});for(let j=0;j<8;j++)g.circle(x-7+j*2,y-1.2*k-(j%3)*.6,.9).fill({color:0xFFFFFF,alpha:.8*k})}
function fxEvent(s,V,e){if(!P.burst)return;const k=e[0],i=e[1],ii=i|0,PG=KN[ii]||KN[0],y=baseY(ii,.5),y55=baseY(ii,.55),rm=P.rm;
  if(k==="pluck"){P.burst(lerp(NUT_X,BRIDGE_X,.55),y55,{preset:"sparks",n:6,color:0xFFF0C0});P.pulse(lerp(NUT_X,BRIDGE_X,.55),y55,{color:GOLD,r:30,dur:.4})}
  else if(k==="sel"){P.pulse(PG[0],PG[1],{color:GOLD,r:34,dur:.4})}
  else if(k==="set"){P.burst(lerp(NUT_X,BRIDGE_X,.5),y,{preset:"sparks",n:14,color:GOLD});P.pulse(PG[0],PG[1],{color:0xFFE9B0,r:42,dur:.6})}
  else if(k==="unset"){P.burst(PG[0]+14,PG[1],{preset:"dust",n:6,color:0xD8CBB0})}
  else if(k==="miss"){P.burst(lerp(NUT_X,BRIDGE_X,.5),y,{preset:"dust",n:5,color:0xB9B29E})}
  else if(k==="drift"){P.burst(lerp(NUT_X,BRIDGE_X,.5),y,{preset:"dust",n:7,color:e[2]<0?0xB8C6D0:0xE6D2A8});if(!rm)P.pulse(PG[0],PG[1],{color:e[2]<0?0x9FB4C8:0xE6C288,r:36,dur:.8})}
  else if(k==="season"){if(!rm)P.pulse(W/2,300,{color:SEAS[i].key,r:190,dur:1.2})}
  else if(k==="bird"){P.burst(BIRD[0]-8,BIRD[1]-18,{preset:"sparks",n:5,color:GOLD});P.pulse(BIRD[0],BIRD[1]-14,{color:GOLD,r:26,dur:.5})}
  else if(k==="lamp"){const x=LAMPS[i];P.burst(x,LAMP_Y-8,{preset:"sparks",n:10,color:0xFFD890});P.pulse(x,LAMP_Y-6,{color:0xFFC870,r:40,dur:.7})}
  else if(k==="rice"){P.pulse(BOWL_AT[0],BOWL_AT[1],{color:0xFFF0C0,r:26,dur:.6})}}
function makeBud(V){if(P.tex("bu")){const h=P.frames({tex:"bu",cols:3,rows:1,count:3,fps:4,anchor:[.5,BU_AY],clips:{idle:[0,0],nod:[1,1],reach:[2,2]}},{x:BUD[0],y:BUD[1],scale:BU_SC,parent:P.world});h.face(1);h.set({tint:BU_TINT});return h}
  const T={idle:budTex(0),nod:budTex(1),reach:budTex(2)},sp=P.sprite(T.idle,{x:BUD[0],y:BUD[1],ax:.5,ay:BU_AY,parent:P.world});sp.scale.set(BU_SC);
  return{c:sp,stand:true,play(n){sp.texture=T[n]||T.idle},face(){},destroy(){try{sp.destroy()}catch(e){}}}}
const budTex=i=>P.make("lu-bud"+i,256,256,c=>{c.scale(2,2);drawBud(c,64,124,1,i)});
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex("pr",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
/* bloom 3.4 s: one clear note rings across the valley in gold rings, lotus petals drift, the river lamps glow in a line; the plate fades in over the last second.
   2 lanterns add light shafts, 3 add fireflies. */
function bloomView(s,V,k){const fl=s._fl||1,rm=P.rm||!!s.rm;
  if(!V.bl){V.bl={g:new PIXI.Graphics()};V.bl.g.blendMode="add";V.bl.g.zIndex=45;P.world.addChild(V.bl.g);
    if(P.particles)V.bl.pe=P.particles("petals",{x:0,y:-10,w:W,h:200,parent:P.over,rate:0,max:90,prewarm:false});
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:40,y:-200,angle:-16,count:4,length:900,width:80,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:20,y:400,w:320,h:240,parent:P.fx,rate:9})}
  const B=V.bl,g=B.g;g.clear();
  if(B.pe)B.pe.set({rate:rm?3:9});
  if(rm){g.ellipse(272,490,90,60).stroke({width:3,color:GOLD,alpha:.4});g.ellipse(272,490,180,120).stroke({width:2,color:GOLD,alpha:.25})}
  else for(let j=0;j<3;j++){const u=cl((k*3.4-j*.7)/2.2,0,1);if(u<=0||u>=1)continue;const r=14+520*eo(u);g.ellipse(272,490,r,r*.65).stroke({width:4-2*u,color:GOLD,alpha:.7*(1-u)})}
  for(let i=0;i<5;i++)V.lampL[i].set({intensity:.55+.25*(rm?1:Math.sin(Math.PI*cl(k*1.6,0,1)))});
  if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  V.wash.alpha=rm?0:.14*Math.sin(Math.PI*cl(k/.7,0,1));
  V.plate.alpha=rm?1:cl((k-.706)/.294,0,1)}

/* ---------- code-painted stand-ins (used only when the art is missing) ---------- */
const lgr=(c,x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g};
const ell=(c,x,y,rx,ry,f,rot)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,7);c.fill()};
/* the whole backdrop in design units (x -54..414, y -26..806): sky, hills, the bodhi tree, the bank and mat, the river, dark reeds */
function drawBack(c){
  c.fillStyle=lgr(c,0,-26,0,340,[[0,"#aebfb0"],[.55,"#e6dfb9"],[1,"#f3e6bc"]]);c.fillRect(-54,-26,468,380);
  const sun=c.createRadialGradient(20,300,10,20,300,230);sun.addColorStop(0,"rgba(255,226,150,.7)");sun.addColorStop(1,"rgba(255,226,150,0)");c.fillStyle=sun;c.fillRect(-54,60,360,320);
  const ridge=(y0,amp,col,seed)=>{c.fillStyle=col;c.beginPath();c.moveTo(-54,GROUND+2);for(let x=-54;x<=414;x+=12){const y=y0-amp*(.5+.5*Math.sin(x*.021+seed))-amp*.4*Math.sin(x*.047+seed*2);c.lineTo(x,y)}c.lineTo(414,GROUND+2);c.closePath();c.fill()};
  ridge(312,22,"#a3b5a2",1);ridge(338,18,"#86a085",2.4);ridge(362,12,"#6c8c6b",4.1);
  c.fillStyle=lgr(c,0,318,0,372,[[0,"rgba(245,240,215,0)"],[.5,"rgba(245,240,220,.5)"],[1,"rgba(240,236,214,.1)"]]);c.fillRect(-54,318,468,56);
  /* the bodhi tree: trunk, one bough, a soft canopy of heart-shaped leaves */
  c.fillStyle=lgr(c,250,0,292,0,[[0,"#4a3524"],[.5,"#6b5036"],[1,"#3d2c1e"]]);c.beginPath();c.moveTo(246,GROUND+2);c.quadraticCurveTo(256,300,258,200);c.lineTo(284,200);c.quadraticCurveTo(286,300,296,GROUND+2);c.closePath();c.fill();
  c.fillStyle="#5a4230";c.fillRect(196,180,86,6);c.fillStyle="rgba(255,226,160,.25)";c.fillRect(196,180,86,2);
  const cn=[[120,150,60,46],[190,120,70,54],[260,100,78,56],[330,128,70,50],[390,110,60,50],[160,70,66,40],[240,52,80,40],[320,66,72,40],[390,50,50,36],[110,96,40,34],[210,170,50,30],[300,180,56,30],[370,176,44,28]];
  for(const q of cn){ell(c,q[0],q[1],q[2],q[3],"rgba(54,92,48,.92)")}for(const q of cn){ell(c,q[0]-14,q[1]-12,q[2]*.55,q[3]*.5,"rgba(110,150,78,.55)")}
  for(let i=0;i<60;i++){const x=100+(i*53%320),y=36+(i*37%150);ell(c,x,y,5,6,i%3?"rgba(130,172,92,.5)":"rgba(70,110,56,.55)",i*.7)}
  /* the bank, the mat, the river, the far reeds */
  c.fillStyle=lgr(c,0,GROUND,0,568,[[0,"#86a766"],[1,"#587f48"]]);c.fillRect(-54,GROUND,468,194);
  ell(c,0,GROUND+4,260,12,"rgba(255,240,180,.18)");
  c.fillStyle="rgba(222,208,150,.5)";c.beginPath();c.roundRect(12,408,336,158,18);c.fill();c.strokeStyle="rgba(196,176,118,.4)";c.lineWidth=2;c.stroke();
  c.fillStyle=lgr(c,0,556,0,574,[[0,"rgba(40,70,40,0)"],[1,"rgba(40,70,40,.45)"]]);c.fillRect(-54,556,468,18);
  c.fillStyle=lgr(c,0,RIVER[0],0,RIVER[1],[[0,"#a4c4c8"],[1,"#6f98a4"]]);c.fillRect(-54,RIVER[0],468,RIVER[1]-RIVER[0]);
  for(let i=0;i<22;i++){c.fillStyle="rgba(235,245,240,.14)";const x=-40+(i*83%440),y=RIVER[0]+8+(i*29%66);c.fillRect(x,y,50+(i%4)*22,1.6)}
  c.fillStyle=lgr(c,0,RIVER[1],0,806,[[0,"#2f4d37"],[1,"#18291f"]]);c.fillRect(-54,RIVER[1],468,150);
  c.fillStyle="#2a4632";for(let x=-54;x<414;x+=9){const h=10+(x*7%17);c.fillRect(x,RIVER[1]-h*.6,2,h)}}
const paintBack=(c,w)=>{c.scale(w/468,w/468);c.translate(54,26);drawBack(c)};
/* the seated Buddha in design units: base centre (x,y), scale k, pose 0 idle, 1 head bowed, 2 right hand open and low */
function drawBud(c,x,y,k,pose){c.save();c.translate(x,y);c.scale(k,k);
  const halo=c.createRadialGradient(0,-82,4,0,-82,52);halo.addColorStop(0,"rgba(255,226,150,.5)");halo.addColorStop(1,"rgba(255,226,150,0)");c.fillStyle=halo;c.fillRect(-60,-140,120,120);
  ell(c,0,-4,40,8,"rgba(20,30,20,.22)");
  ell(c,0,-12,38,12,lgr(c,-38,0,38,0,[[0,"#c47a22"],[.5,"#e39a36"],[1,"#b86d1c"]]));
  c.fillStyle=lgr(c,-26,0,26,0,[[0,"#cf8226"],[.5,"#ee9f3a"],[1,"#bd7020"]]);c.beginPath();c.moveTo(-30,-14);c.quadraticCurveTo(-26,-60,-14,-70);c.lineTo(16,-70);c.quadraticCurveTo(28,-60,31,-14);c.closePath();c.fill();
  c.fillStyle="#e3cdb4";c.beginPath();c.moveTo(14,-70);c.quadraticCurveTo(24,-58,22,-40);c.lineTo(16,-40);c.closePath();c.fill();
  ell(c,0,-22,13,6,"#e3cdb4");
  if(pose===2){c.strokeStyle="#e3cdb4";c.lineWidth=7;c.lineCap="round";c.beginPath();c.moveTo(18,-62);c.lineTo(40,-38);c.lineTo(52,-34);c.stroke();ell(c,54,-34,6,3.4,"#ecd8c0")}
  c.save();c.translate(0,pose===1?4:0);c.rotate(pose===1?.1:0);
  ell(c,0,-80,13.5,15.5,"#e3cdb4");ell(c,0,-97,6.5,5,"#2a1f14");ell(c,-1,-90,12.5,8,"#2a1f14");
  c.strokeStyle="#4a3020";c.lineWidth=1.3;c.beginPath();c.arc(-5,-80,2.6,.15*Math.PI,.85*Math.PI);c.stroke();c.beginPath();c.arc(5,-80,2.6,.15*Math.PI,.85*Math.PI);c.stroke();
  c.beginPath();c.arc(0,-72,2.4,.2*Math.PI,.8*Math.PI);c.stroke();c.restore();c.restore()}
/* the stand-in sprites, one painted texture each (game size x 2 px) */
const DS={leaf:[40,52],bowl:[44,28],lamp:[30,28],birdA:[28,26],birdB:[28,26],monk:[48,90],peg:[50,30]}; /* the size each stand-in is drawn for; it is stretched to the game size */
function fbTex(n){const g=GS[n]||[40,40],w=g[0]*2,h=g[1]*2;return P.make("lu-fb-"+n,w,h,c=>{c.scale(2,2);const d=DS[n]||g,gw=d[0],gh=d[1];c.scale(g[0]/gw,g[1]/gh);
  if(n==="lute"){ell(c,272,gh/2,68,75,lgr(c,204,0,340,0,[[0,"#8d5a2e"],[.55,"#a8703a"],[1,"#7a4a26"]]));ell(c,262,gh/2-14,40,30,"rgba(255,224,170,.14)");
    c.fillStyle=lgr(c,0,13,0,137,[[0,"#a36a36"],[.5,"#8a5a30"],[1,"#744a28"]]);c.fillRect(60,13,152,124);
    c.fillStyle=lgr(c,0,8,0,142,[[0,"#7a4a26"],[1,"#60391d"]]);c.beginPath();c.roundRect(0,8,68,134,[22,6,6,22]);c.fill();
    c.strokeStyle="rgba(232,200,115,.65)";c.lineWidth=1.5;c.beginPath();c.moveTo(66,16);c.lineTo(212,16);c.moveTo(66,134);c.lineTo(212,134);c.stroke();
    c.beginPath();c.ellipse(272,gh/2,20,26,0,0,7);c.strokeStyle="rgba(232,200,115,.55)";c.stroke();ell(c,272,gh/2,15,20,"rgba(40,22,10,.7)");
    c.fillStyle="#e8dcc0";c.fillRect(264,20,6,110);c.fillStyle="#f6ecd2";c.fillRect(70,13,3,124);
    for(const q of PEGS){ell(c,q[0]-LUTE[0],q[1]-LUTE[1],4,4,"#2a1810")}return}
  if(n==="peg"){ell(c,25,15,14,14,lgr(c,11,1,39,29,[[0,"#b9854a"],[1,"#6e4624"]]));c.fillStyle="#4a2e18";c.fillRect(2,13,46,4);ell(c,25,15,3,3,"#F5C66A");return}
  if(n==="leaf"){c.fillStyle=lgr(c,0,0,0,gh,[[0,"#6f9a4c"],[1,"#3f6a35"]]);c.beginPath();c.moveTo(20,2);c.bezierCurveTo(36,8,40,28,24,38);c.lineTo(20,50);c.lineTo(16,38);c.bezierCurveTo(0,28,4,8,20,2);c.fill();c.strokeStyle="rgba(245,198,106,.85)";c.lineWidth=1.2;c.beginPath();c.moveTo(20,6);c.lineTo(20,48);c.stroke();return}
  if(n==="bowl"){c.fillStyle=lgr(c,0,6,0,gh,[[0,"#4a4650"],[1,"#1c1a20"]]);c.beginPath();c.moveTo(1,8);c.quadraticCurveTo(22,40,43,8);c.closePath();c.fill();ell(c,22,8,21,5,"#2c2a30");c.strokeStyle="rgba(245,198,106,.8)";c.lineWidth=1.3;c.beginPath();c.ellipse(22,8,21,5,0,0,7);c.stroke();return}
  if(n==="wheel"){c.strokeStyle="#8a5a30";c.lineWidth=5;c.beginPath();c.arc(28,28,23,0,7);c.stroke();c.strokeStyle="rgba(245,198,106,.9)";c.lineWidth=1.4;c.beginPath();c.arc(28,28,25.5,0,7);c.stroke();c.strokeStyle="#7a4a26";c.lineWidth=2.6;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(28,28);c.lineTo(28+21*Math.cos(a),28+21*Math.sin(a));c.stroke()}ell(c,28,28,6,6,"#a8703a");ell(c,28,28,2.5,2.5,"#F5C66A");return}
  if(n==="lamp"){for(const a of[-.9,-.45,0,.45,.9]){ell(c,15+a*10,20-Math.abs(a)*2,5.5,10,"rgba(250,222,230,.95)",a*.6)}ell(c,15,22,12,4,"rgba(230,190,160,.8)");ell(c,15,14,4.5,6.5,"#FFD070");ell(c,15,14,2.2,3.6,"#FFF6D0");return}
  if(n==="birdA"||n==="birdB"){ell(c,14,16,10,7,"#8f949c");ell(c,13,19,7,4.4,"#e8d070");ell(c,6,10,5.2,5,"#6e737c");ell(c,3.4,9,1,1,"#111");c.fillStyle="#8f949c";c.beginPath();c.moveTo(22,14);c.lineTo(28,18);c.lineTo(22,20);c.fill();
    c.fillStyle="#d89a3a";c.beginPath();if(n==="birdB"){c.moveTo(1.6,9);c.lineTo(-1,6.6);c.lineTo(2.4,8);c.moveTo(1.6,9);c.lineTo(-1,11.4);c.lineTo(2.4,10.4)}else{c.moveTo(1.4,9.6);c.lineTo(-1,10);c.lineTo(1.6,10.8)}c.fill();return}
  if(n==="monk"){ell(c,24,gh-2,14,3,"rgba(20,30,20,.25)");c.fillStyle=lgr(c,6,0,42,0,[[0,"#c9812c"],[.6,"#e09a3c"],[1,"#b36f22"]]);c.beginPath();c.moveTo(14,30);c.quadraticCurveTo(6,60,9,gh-4);c.lineTo(38,gh-4);c.quadraticCurveTo(42,60,34,30);c.closePath();c.fill();
    c.fillStyle="#e3cdb4";c.beginPath();c.moveTo(30,28);c.quadraticCurveTo(38,34,36,48);c.lineTo(30,44);c.closePath();c.fill();ell(c,23,18,8.4,9.4,"#e3cdb4");c.fillStyle="#4a3020";c.fillRect(17,18,4,1.2);ell(c,15,58,8,5,"#2a2830");return}
  ell(c,gw/2,gh/2,gw/2-2,gh/2-2,"#cfa")})}
/* the plate: the Buddha under the bodhi tree at dawn, a lute on the mat, five lamps on the river (180 x 390 units drawn at 1.5x) */
function paintPlate(c,w,h){c.scale(w/360,h/780);c.save();c.beginPath();c.rect(0,0,360,780);c.clip();drawBack(c);
  c.fillStyle="rgba(255,226,160,.12)";c.fillRect(0,0,360,780);
  drawBud(c,BUD[0],BUD[1]+6,1.25,0);
  ell(c,LUTE[0]+LUTE[2]*.5,LUTE[1]+LUTE[3]*.5,170,64,"rgba(20,30,20,.2)");
  c.save();c.translate(LUTE[0],LUTE[1]);c.scale(1,1);
  ell(c,272,75,68,75,"#9a6334");c.fillStyle="#8a5a30";c.fillRect(60,13,152,124);c.fillStyle="#6c4222";c.beginPath();c.roundRect(0,8,68,134,[22,6,6,22]);c.fill();ell(c,272,75,15,20,"rgba(40,22,10,.7)");
  c.strokeStyle="rgba(245,230,190,.9)";c.lineWidth=1.4;for(let i=0;i<3;i++){c.beginPath();c.moveTo(PEGS[i][0]-LUTE[0],PEGS[i][1]-LUTE[1]);c.lineTo(NUT_X-LUTE[0],NUT_Y[i]-LUTE[1]);c.lineTo(BRIDGE_X-LUTE[0],BR_Y[i]-LUTE[1]);c.stroke()}c.restore();
  for(const x of LAMPS){const lx=x+30,g=c.createRadialGradient(lx,LAMP_Y-6,2,lx,LAMP_Y-6,42);g.addColorStop(0,"rgba(255,214,130,.8)");g.addColorStop(1,"rgba(255,200,100,0)");c.fillStyle=g;c.fillRect(lx-44,LAMP_Y-50,88,88);ell(c,lx,LAMP_Y,10,5,"rgba(250,222,230,.95)");ell(c,lx,LAMP_Y-5,4,6,"#FFE9A0")}
  c.restore()}
})();
