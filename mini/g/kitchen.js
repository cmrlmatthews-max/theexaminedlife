/* The Tenzo’s Kitchen (kitchen): Dōgen, Level III. Plan 6, brief C.19 of examined-life-build-plan-6.md. No lanterns, no score.
   Fixed camera (180,390), tight cover 468 x 832 (FRAMES-l1.md). One painted place for all three stages (the light changes in code):
   a gallery (covered walkway) at y 424 with the hall on the right, and a swept yard below it where the work happens.
   The rule (all stages): a hand faster than 120 units/s spills, flips, cuts crooked, slides back or stumbles. Nothing is lost for good. No timer.
   Stage I: press and hold the cushion 15 s (a bird, a leaf, the bell pass; lifting means sitting down again), stir the rice until the Attention
   glow is full, tap five bits of grit out of the sieve (one gentle tap at a time). Stage II: drag six mushrooms from the basket into the moving sun
   patch on the tray (laid in shade they wait); rushing flips one back. Stage III: five slow chopping strokes, five bowls on the tray, then
   swipe up for each of 12 steps along the walkway (a step must land, .7 s, before the next).
   The slow, steady hold (the boss round copies it): slowHand(). Art handoff: tools/kits/p52/kitchen.art.md. Stand-ins are painted in code. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={walk:"722a3398001272ffef27395bfcc9f0e9.webp",back:"68499d870922912dafbcb742b2da58ca.webp",pr:"124514462b50998c470abec80a735f64.webp",figs:"6624d8189c99ffe5cffa694bb48fd920.webp",sit:"aef2f0587d4928b0eab10ccd4b56a0c3.webp",plate:"bebf8f3dbc2b8c89f252d6ab87f3dbf3.webp"}; /* shared walk and sit sheets; back (1280 x 2293, one layer, no near); pr (one atlas of 24 sprites); figs (4 poses, 192 x 330 px cells); plate */
/* ---- constants (design units 360 x 780) ---- */
const COVER=[468,832,-54,-26]; /* tight cover: node width, height, x, y */
const GAL_Y=440,HALL_X=226,BACK_DY=-26; /* gallery floor line (feet, 5 above the painted front edge at 445); hall starts here; the painted back is drawn 26 units higher (its lines are 0.03 to 0.07 low) */
const DOGEN=[338,GAL_Y],MONKS=[[258,GAL_Y],[302,GAL_Y]]; /* Dōgen feet; two seated monks (feet) */
const TENZO=[312,570]; /* the old tenzo's feet (Stage II) */
const HERO=[[64,568],[34,602],[38,592]]; /* the Wanderer's feet when standing, by stage */
const CUSH=[180,560],CUSH2=[296,612],CUSH_HIT=72,SIT_T=15; /* cushion (sitting place), where it rests later, hit radius, seconds of sitting */
const BASIN=[180,548],STIR_R=[16,76],STIR_TURNS=10,ORB_R=36,ORB_V=70; /* rice basin centre, ring where a stir counts, turns to fill the glow, pad orbit radius and speed */
const GRIT=[[-52,-6],[-24,12],[4,-10],[30,10],[56,-4]],GRIT_HIT=28,GRIT_GAP=.6; /* grit offsets in the sieve, tap radius, seconds between gentle taps */
const BASKET=[236,610],BASK_HIT=50,TRAY=[160,545],TRAY_HW=118,TRAY_HH=46; /* basket centre, pick radius; drying tray centre, drop half sizes */
const SLOTX=[70,106,142,178,214,250],SLOTY=[530,558]; /* twelve slots on the drying tray: six columns, two rows */
const SUN=[78,242,5,46,40],DRY_T=11; /* sun patch: x from, x to, speed units/s, radii x y; seconds in sun to dry */
const BOARD=[180,548],GX=[108,144,180,216,252],GY=[512,590],GX_TOL=17,GY_HIT=32; /* chopping board; five guide lines x; guide top and bottom y; side tolerance; start radius */
const BENCH=[180,637],BX=[80,130,180,230,280],BY=596,BOWL_HIT=30,TRAY3=[180,548],SY3=538; /* bowl bench; bowl x, y; pick radius; tray; bowl y on the tray */
const STEPS=12,STEP_T=.7,PAUSE_T=1,WX0=44,WX1=164; /* walkway: steps, landing seconds, pause after a slide, Wanderer x first and last */
const SERVE=[192,GAL_Y+6],CSP=20; /* carried tray: bowl spacing 20 (tray drawn at .46) */
/* where the tray is set before the monks */
const SAND=[318,486]; /* the straw sandal by the hall step */
const BIRD_T=3,LEAF_T=7.5,BELL_T=11.5; /* seconds of sitting at which the bird, the leaf and the bell pass */
const FAST=120,CURV=70,THUMB=660,PADX=[22,338],PADY=[330,656]; /* the rule's speed, cursor speed, thumb zone y, cursor limits */
const GS={cushion:[66,43.5],sieve:[150,93],basin:[124,102],basket:[90,62],mushroom:[32,29.5],dtray:[220,72],board:[200,90],greens:[130,78],knife:[80,17.5],tray:[250,103.5],ladle:[70,31],sandal:[52,34.5],rice:[44,29],soup:[42,34.5],pickles:[44,26.5],gdish:[44,26.5],tea:[34,36],bird:[36,38],bell:[23.5,48],monka:[50,63],monkb:[50,63],leaf:[18,17.5],bench:[260,77.5],grit:[20,15]}; /* game sizes of the sprites (painted aspect kept; the drying tray and the board are un-skewed flat views, 220 x 72 and 200 x 90) */
const NAMES=Object.keys(GS),SH={};NAMES.forEach(n=>SH[n]="pr"); /* every sprite is in atlas pr */
const R={cushion:[1148,211,132,87],sieve:[754,2,300,186],basin:[504,2,248,204],basket:[966,211,180,124],mushroom:[1760,211,64,59],dtray:[524,211,440,144],board:[1056,2,400,180],greens:[1458,2,260,156],knife:[92,368,160,35],tray:[2,2,500,207],ladle:[1618,211,140,62],sandal:[1426,211,104,69],rice:[1826,211,88,58],soup:[1532,211,84,69],pickles:[2,368,88,53],gdish:[1916,211,88,53],tea:[1356,211,68,72],bird:[1282,211,72,76],bell:[1948,2,47,96],monka:[1834,2,112,141],monkb:[1720,2,112,142],leaf:[1997,2,36,35],bench:[2,211,520,155],grit:[2006,211,40,30]}; /* atlas pr: rects [x,y,w,h] px of each sprite (2x game size, drawn at 0.5) */
const FG={cols:4,fps:6,sc:1/3,feet:.9636}; /* figs sheet: 4 cells of 192 x 330 px (dogen, bow, tenzo, lay), draw scale (3 px per unit), feet fraction (y 318); Dogen painted facing right, the tenzo facing left */
const BELL=[196,250]; /* the cook's bell hangs from the eave (top of the sprite) */
const GOLD=0xF5C66A,LEAD=0x100B15,TINT=[[0xF2A6A0,.13],[0xFFF0B0,.06],[0xFF8A3C,.15]]; /* stage light: dawn, noon, evening */
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const snd=n=>{if(typeof sfx==="function")try{sfx("kt_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.kt_sit){Object.assign(SFX,{
  kt_sit:()=>{aNoise(.9,{type:"lowpass",f:500,to:900,q:.3,a:.3,v:.03});aTone(AN(-12),1.4,{v:.04,type:"triangle",lp:700,at:.1})},
  kt_stir:()=>aNoise(.35,{type:"bandpass",f:700,to:1100,q:.6,a:.08,v:.03}),
  kt_tick:()=>aTone(AN(19),.05,{v:.03,type:"triangle",lp:2400}),
  kt_grit:()=>aTone(AN(24),.05,{v:.04,type:"triangle",lp:3200}),
  kt_rush:()=>aNoise(.3,{type:"lowpass",f:900,to:300,q:.4,a:.03,v:.04}),
  kt_pat:()=>{aTone(AN(-5),.1,{to:AN(-10),v:.05,type:"triangle",lp:900});aNoise(.06,{f:900,q:.8,v:.03})},
  kt_warm:()=>aArp([7,12],.07,{d:.5,v:.03,lp:2400}),
  kt_chop:()=>{aTone(AN(-14),.09,{to:AN(-19),v:.05,type:"triangle",lp:700});aNoise(.06,{f:1400,q:.8,v:.03})},
  kt_bowl:()=>aTone(AN(2),.2,{v:.045,type:"triangle",lp:1500}),
  kt_step:()=>{aTone(AN(-17),.1,{v:.06,type:"triangle",lp:500});aNoise(.05,{f:700,q:.8,v:.03})},
  kt_slide:()=>aNoise(.35,{type:"bandpass",f:600,to:300,q:.7,a:.05,v:.035}),
  kt_bird:()=>{aTone(AN(24),.07,{v:.02,type:"triangle",lp:3000});aTone(AN(28),.06,{v:.02,type:"triangle",lp:3000,at:.1})},
  kt_leaf:()=>aNoise(.5,{type:"highpass",f:2400,to:3600,q:.5,a:.2,v:.015}),
  kt_bell:()=>{aTone(AN(-12),2.6,{v:.07,type:"triangle",lp:900});aTone(AN(-12)*2.01,1.6,{v:.03,lp:1600})}});
  if(typeof GAP!=="undefined"){GAP.kt_stir=.3;GAP.kt_rush=.4;GAP.kt_slide=.5}}

/* ---------- rules ---------- */
function setStage(s,n){s.st=n;s.stT=0;s.out=null;s.ph=0;s.held=-1;s.stroke=null;s.pp=null;s.hv=[0,0,0];s.v=0;s.rushT=0;s.rushCool=0;s.att=0;s.dim=0;s.layT=9;
  s.cur={x:CUSH[0],y:CUSH[1]};s.sit=0;s.sitting=false;s.stand=0;s.pass=[0,0,0];s.stirA=0;s.oa=-1.57;s.spoon=null;s.grit=[0,0,0,0,0];s.gritT=-9;s.gritMiss=0;
  s.mu=[];s.slots=Array(12).fill(-1);s.laid=0;s.dried=0;s.said=[0,0];s.sunX=SUN[0]+8;s.sunD=1;
  s.belled=0;s.pdy=0;s.fastN=0;s.sp0=null;s.stirT=0;s.cut=[0,0,0,0,0];s.ci=0;s.bw=[];s.nb=0;s.step=0;s.landT=0;s.pauseT=0;s.slideT=0;s.sv=0;s.lt=0;s.bst=0;
  if(n===1){s.cur={x:BASKET[0],y:BASKET[1]-8};for(let i=0;i<6;i++)s.mu.push({st:0,slot:-1,dry:0,x:BASKET[0]-18+(i%3)*18,y:BASKET[1]-8+((i/3)|0)*10})}
  if(n===2){s.cur={x:GX[0],y:GY[0]};for(let i=0;i<5;i++)s.bw.push({st:0,x:BX[i],y:BY})}}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
function say(t,who){if(typeof miniSay==="function")try{miniSay(t,200,who)}catch(e){}}
function tryOn(s){if(s.rushes%4===0&&typeof miniTry==="function")miniTry()}
/* a hand moving faster than FAST spills: one count, a short cooldown so a long fast drag counts once */
function rush(s,x,y,k){if(s.rushCool>0){s.rushT=.6;return false}s.rushes++;s.rushCool=.8;s.rushT=.6;s.dim=.3;s.fx.push([k||"splash",x,y]);snd("rush");tryOn(s);return true}
/* THE SLOW, STEADY HOLD (the Level III boss round copies this): given the hand state h ({down,x,y,v}) it says whether the hand is steady enough.
   v is the hand speed in units/s, averaged over the last 3 steps (.15 s). Above FAST the work spills; resting (v = 0) is always steady. */
function slowHand(h){return h.v<=FAST}
/* the hand: touch (taps, down, ups) or the cursor (arrows move it at CURV; A = press, hold A = hold, A released = release) */
function readHand(s,dt,inp){const h=s.h,tp=(inp.taps||[]).filter(t=>t.y<=THUMB).pop();h.press=false;h.rel=false;h.down=false;h.mov=false;
  if(tp){s.td=true;h.press=true;h.x=tp.x;h.y=tp.y;s.src=0;s.pp=null}
  if(s.td){if(inp.down){h.down=true;h.x=inp.down.x;h.y=inp.down.y}
    if((inp.ups&&inp.ups.length)||!inp.down){h.rel=true;s.td=false;h.down=false;if(inp.ups&&inp.ups.length&&!h.press){h.x=inp.ups[0].x;h.y=inp.ups[0].y}}}
  const ax=inp.dx||0,ay=inp.dy||0,ka=!!inp.a;
  if(ax||ay){const n=Math.hypot(ax,ay)||1;s.cur.x=cl(s.cur.x+ax/n*CURV*dt,PADX[0],PADX[1]);s.cur.y=cl(s.cur.y+ay/n*CURV*dt,PADY[0],PADY[1]);s.useCur=true;h.mov=true}
  if(inp.aTap||ka)s.useCur=true;
  if(!s.td&&!tp){
    if((inp.aTap||ka)&&!s.pa){h.press=true;h.x=s.cur.x;h.y=s.cur.y;s.src=1;if(!ka)h.rel=true}
    if(ka){h.down=true;h.x=s.cur.x;h.y=s.cur.y;s.src=1}else if(s.pa&&!inp.aTap){h.rel=true;h.x=s.cur.x;h.y=s.cur.y}}
  s.pa=ka;
  /* speed: touch = how far the finger moved over the last 3 steps; the cursor is always steady */
  let inst=0;if(h.down&&s.src===0){if(s.pp)inst=dist(h.x,h.y,s.pp.x,s.pp.y)/dt;s.pp={x:h.x,y:h.y}}else{s.pp=null;if(h.down&&h.mov)inst=CURV}
  if(s.fastN>0)s.fastN--;s.hv.shift();s.hv.push(inst);h.v=(s.hv[0]+s.hv[1]+s.hv[2])/3;h.fast=h.down&&(!slowHand(h)||inst>FAST*1.5);if(h.fast)s.fastN=3; /* fast in any of the last 3 steps */
  if(!h.down&&!h.press)s.hv=[0,0,0];s.v=h.v;return h}
/* the Wanderer's x on the walkway: a step is a slow glide that takes STEP_T */
function wxOf(s){const D=(WX1-WX0)/STEPS;if(s.st!==2||s.ph<3)return WX0;const n=s.step;if(s.landT>0)return WX0+D*(n-1+eio(1-s.landT/STEP_T));return WX0+D*n}
function nearestSlot(s,x,y){let b=-1,bd=1e9;for(let i=0;i<12;i++){if(s.slots[i]>=0)continue;const d=dist(x,y,SLOTX[i%6],SLOTY[(i/6)|0]);if(d<bd){bd=d;b=i}}return b}
const slotXY=i=>[SLOTX[i%6],SLOTY[(i/6)|0]];
/* the sun patch: true when a point is inside the moving ellipse */
function sunny(s,x,y){const a=(x-s.sunX)/SUN[3],b=(y-TRAY[1])/SUN[4];return a*a+b*b<=1}

function stepSit(s,dt,h,inp){
  if(s.ph===0){const hold=h.down&&dist(h.x,h.y,CUSH[0],CUSH[1]-10)<=CUSH_HIT;
    if(hold){if(!s.sitting){s.sitting=true;snd("sit");s.fx.push(["sit",CUSH[0],CUSH[1]-40])}s.sit+=dt;
      const q=[BIRD_T,LEAF_T,BELL_T],nm=["bird","leaf","bell"];for(let i=0;i<3;i++)if(!s.pass[i]&&s.sit>=q[i]){s.pass[i]=1;snd(nm[i]);s.fx.push([nm[i],0,0])}}
    else if(s.sitting){s.sitting=false;s.lifts++;s.sit=0;s.pass=[0,0,0];s.fx.push(["lift",CUSH[0],CUSH[1]-40])} /* lifting = sitting down again */
    s.att=s.sit/SIT_T;
    if(s.sit>=SIT_T){s.ph=1;s.sitting=false;s.stand=1e-4;s.spoon=null;s.cur={x:BASIN[0],y:BASIN[1]+ORB_R};s.fx.push(["glow",CUSH[0],CUSH[1]-40])}return}
  if(s.stand>0&&s.stand<1)s.stand=Math.min(1,s.stand+dt/1.2);
  if(s.ph===1){let px=null,py=null,v=0;const pd=inp.dx||inp.dy;
    if(pd&&!h.down){const dir=(inp.dx<0||inp.dy<0)?-1:1;s.oa+=dir*ORB_V/ORB_R*dt;px=BASIN[0]+ORB_R*Math.cos(s.oa);py=BASIN[1]+ORB_R*Math.sin(s.oa);v=ORB_V;s.cur.x=px;s.cur.y=py}
    else if(h.down&&(h.x||h.y)){px=h.x;py=h.y;v=h.v}
    s.spoon=px==null?null:{x:px,y:py,v};
    if(px!=null){const r=dist(px,py,BASIN[0],BASIN[1]);
      if(r>=STIR_R[0]&&r<=STIR_R[1]){
        if(v>FAST||h.fast)rush(s,px,py,"splash")&&(s.stirA=Math.max(0,s.stirA-STIR_TURNS*Math.PI*2*.12));
        else if(v>=14&&s.sp0!=null){let da=Math.abs(Math.atan2((py-BASIN[1]),px-BASIN[0])-s.sp0);if(da>Math.PI)da=2*Math.PI-da;s.stirA+=Math.min(da,.5);if((s.stirT=(s.stirT||0)+dt)>=.4){s.stirT=0;snd("stir");s.fx.push(["swirl",px,py])}}
        s.sp0=Math.atan2((py-BASIN[1]),px-BASIN[0])}else s.sp0=null}else s.sp0=null;
    s.att=Math.min(1,s.stirA/(STIR_TURNS*Math.PI*2));
    if(s.att>=1){s.ph=2;s.cur={x:BASIN[0],y:BASIN[1]};s.fx.push(["glow",BASIN[0],BASIN[1]])}return}
  if(s.ph===2){s.att=1;if(h.press){let bi=-1,bd=GRIT_HIT;for(let i=0;i<5;i++)if(!s.grit[i]){const d=dist(h.x,h.y,BASIN[0]+GRIT[i][0],BASIN[1]+GRIT[i][1]);if(d<bd){bd=d;bi=i}}
      if(bi>=0){if(s.t-s.gritT<GRIT_GAP){rush(s,h.x,h.y,"slip")}else{s.grit[bi]=s.t;s.gritT=s.t;snd("grit");s.fx.push(["grit",BASIN[0]+GRIT[bi][0],BASIN[1]+GRIT[bi][1]])}}}
    if(s.grit.every(g=>g)){s.out={k:"sieve",t:0}}}}
function stepMush(s,dt,h){
  s.sunX+=s.sunD*SUN[2]*dt;if(s.sunX>=SUN[1]){s.sunX=SUN[1];s.sunD=-1}else if(s.sunX<=SUN[0]){s.sunX=SUN[0];s.sunD=1}
  if(s.layT<9)s.layT+=dt;
  if(h.press&&s.held<0){const d=dist(h.x,h.y,BASKET[0],BASKET[1]-6);if(d<=BASK_HIT){const i=s.mu.findIndex(m=>m.st===0);if(i>=0){s.held=i;s.mu[i].st=1;snd("tick")}}}
  if(s.held>=0){const m=s.mu[s.held];if(h.down||h.rel){m.x=h.x;m.y=h.y-26}
    if(h.fast){rush(s,m.x,m.y,"flip");m.st=0;m.x=BASKET[0];m.y=BASKET[1]-8;s.held=-1}
    else if(h.rel){if(s.fastN>0){rush(s,m.x,m.y,"flip");m.st=0;m.x=BASKET[0];m.y=BASKET[1]-8}
      else if(Math.abs(m.x-TRAY[0])<=TRAY_HW&&Math.abs(m.y+10-TRAY[1])<=TRAY_HH){const k=nearestSlot(s,m.x,m.y+8);m.st=2;m.slot=k;s.slots[k]=s.held;const p=slotXY(k);m.x=p[0];m.y=p[1];s.laid++;s.layT=0;snd("pat");s.fx.push(["pat",m.x,m.y]);
          if(s.laid===2&&!s.said[0]){s.said[0]=1;say("Other people are not me.","The old tenzo")}else if(s.laid===4&&!s.said[1]){s.said[1]=1;say("If not now, when?","The old tenzo")}}
      else{m.st=0;m.x=BASKET[0];m.y=BASKET[1]-8}s.held=-1}}
  for(const m of s.mu)if(m.st===2&&sunny(s,m.x,m.y)){m.dry+=dt;if(m.dry>=DRY_T){m.st=3;s.dried++;snd("warm");s.fx.push(["warm",m.x,m.y])}}
  s.att=s.dried/6+(s.mu.filter(m=>m.st===2).reduce((a,m)=>a+m.dry/DRY_T,0))/6*.9;s.att=Math.min(1,s.att);
  if(s.dried>=6&&!s.out)s.out={k:"trayfull",t:0}}
function stepMeal(s,dt,h,inp){
  if(s.ph===0){const k=s.ci;
    if(k<5&&!s.stroke&&h.press&&dist(h.x,h.y,GX[k],GY[0])<=GY_HIT)s.stroke={x:h.x,y:h.y};
    if(s.stroke){const st=s.stroke;if(h.down||h.rel){st.x=h.x;st.y=h.y}
      if(h.fast){rush(s,st.x,st.y,"crooked");s.stroke=null}
      else if(h.down&&Math.abs(st.x-GX[k])>GX_TOL){s.stroke=null}
      else if(st.y>=GY[1]-8&&!s.fastN){s.cut[k]=1;s.ci++;s.stroke=null;snd("chop");s.fx.push(["chop",GX[k],GY[1]-20]);if(s.ci<5){s.cur={x:GX[s.ci],y:GY[0]}}}
      else if(h.rel)s.stroke=null}
    s.att=s.ci/5;if(s.ci>=5){s.ph=1;s.bst=s.t;s.cur={x:BX[0],y:BY};s.fx.push(["glow",BOARD[0],BOARD[1]])}return}
  if(s.ph===1){
    if(h.press&&s.held<0){let bi=-1,bd=BOWL_HIT;for(let i=0;i<5;i++)if(s.bw[i].st===0){const d=dist(h.x,h.y,BX[i],BY);if(d<bd){bd=d;bi=i}}if(bi>=0){s.held=bi;s.bw[bi].st=1;snd("tick")}}
    if(s.held>=0){const b=s.bw[s.held];if(h.down||h.rel){b.x=h.x;b.y=h.y-22}
      if(h.fast){rush(s,b.x,b.y,"slide");b.st=0;b.x=BX[s.held];b.y=BY;s.held=-1}
      else if(h.rel){if(s.fastN>0){rush(s,b.x,b.y,"slide");b.st=0;b.x=BX[s.held];b.y=BY}
      else if(Math.abs(b.x-TRAY3[0])<=140&&Math.abs(b.y-TRAY3[1])<=50){b.st=2;b.x=BX[s.held];b.y=SY3;s.nb++;snd("bowl");s.fx.push(["bowl",b.x,b.y])}else{b.st=0;b.x=BX[s.held];b.y=BY}s.held=-1}}
    s.att=s.nb/5;if(s.nb>=5){s.ph=2;s.lt=0}return}
  if(s.ph===2){s.lt+=dt;if(s.lt>=1.6){s.ph=3;s.landT=0}return}
  if(s.ph===3){const up=!!(inp.uTap||inp.swipe==="up"||(inp.dy<0&&s.pdy>=0));s.pdy=inp.dy||0;
    if(s.landT>0)s.landT=Math.max(0,s.landT-dt);if(s.pauseT>0)s.pauseT=Math.max(0,s.pauseT-dt);if(s.slideT>0)s.slideT=Math.max(0,s.slideT-dt);
    if(up&&s.pauseT<=0&&s.step<STEPS){
      if(s.landT>0){s.pauseT=PAUSE_T;s.slideT=PAUSE_T;rush(s,wxOf(s),GAL_Y-40,"steady");snd("slide")} /* too early: the bowls slide, the Wanderer pauses to steady them */
      else{s.step++;s.landT=STEP_T;snd("step");s.fx.push(["step",WX0+(WX1-WX0)*s.step/STEPS,GAL_Y])}}
    s.att=s.step/STEPS;if(s.step>=STEPS&&s.landT<=0){s.ph=4;s.sv=0;s.fx.push(["glow",SERVE[0],SERVE[1]-30])}return}
  if(s.ph===4){s.sv+=dt;if(s.sv>=1.5&&!s.belled){s.belled=1;snd("bell");s.fx.push(["serve",SERVE[0],SERVE[1]-20])}s.att=1;if(s.sv>=3.6)return"win"}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="sieve"&&o.t>=2.2){goStage(s,1)}
  else if(o.k==="trayfull"&&o.t>=2.4){goStage(s,2)}}

PAINT.game({id:"kitchen",who:"dogen",land:"l3",title:"The Tenzo’s Kitchen",
  setup:["An old cook in China once taught me that this work is the practice, not a delay before it.","Slowly now. There’s nowhere else to be."],
  how:"Drag slowly and steadily. Rushing spills things.",
  goal:"Sit, cook, and carry the meal, slowly and with care.",
  ctl:"Hold to sit; drag slowly to stir, lay, and chop; tap the grit; swipe up to step (arrows, Z).",
  stages:["Dawn: Sitting, then Rice","Noon: The Mushrooms","Evening: The Meal"],
  lines:[null,"He was old, and the sun was hot. He said: if not now, when?","Evening already. Set each bowl down as if it mattered. It does."],
  win:"It’s only rice and greens. It’s also everything.",
  walk:["Take the cushion. Sitting is not a break from the work.","Take the ladle. Use it tomorrow, the same way.","Take the sandal. Each step is the whole road."],
  nofl:true,noflLine:"Only rice and greens.",long:true,art:ART,
  init(s){Object.assign(s,{rushes:0,lifts:0,seed:7919,fx:[],h:{x:0,y:0,down:false,press:false,rel:false,v:0,mov:false},td:false,pa:false,src:0,useCur:false});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;const h=readHand(s,dt,inp);
    s.rushT=Math.max(0,s.rushT-dt);s.rushCool=Math.max(0,s.rushCool-dt);s.dim=Math.max(0,s.dim-dt*.5);
    if(s.out){stepOut(s,dt);return}
    if(s.st===0)stepSit(s,dt,h,inp);else if(s.st===1)stepMush(s,dt,h);else if(stepMeal(s,dt,h,inp)==="win"){s.won=true;return"win"}},
  rate(){return 1},
  /* auto: keyboard hold to sit, pad held to stir, taps for grit, slow drags (80 units/s) for mushrooms, strokes and bowls, swipes up for the steps; test hooks s.ap */
  auto(s,inp){if(s.out||s.won)return;const A=s.ap||(s.ap={n:0,k:0,w:0,tx:0,ty:0,i:-1});
    const dr=(fx,fy,tx,ty,spd)=>{A.n++;if(A.n===1){inp.taps=[{x:fx,y:fy}];inp.tap=inp.taps[0];inp.down={x:fx,y:fy};A.k=0;return false}
      const d=dist(fx,fy,tx,ty)||1;if(A.k<1){A.k=Math.min(1,A.k+spd*.05/d);inp.down={x:lerp(fx,tx,A.k),y:lerp(fy,ty,A.k)};inp.drag={x:inp.down.x,y:inp.down.y,dx:0,dy:0};return false}
      inp.down=null;inp.ups=[{x:tx,y:ty,t:0}];A.n=0;A.k=0;return true};
    if(s.st===0){if(s.ph===0){inp.a=true;if(!s.pa)inp.aTap=true}
      else if(s.ph===1)inp.dx=1;
      else if(s.ph===2&&s.t-s.gritT>.75){const i=s.grit.findIndex(g=>!g);if(i>=0)P.autoTap(inp,BASIN[0]+GRIT[i][0],BASIN[1]+GRIT[i][1])}}
    else if(s.st===1){if(s.held<0&&A.n===0){const i=s.mu.findIndex(m=>m.st===0);if(i<0)return;
        let b=-1,bd=1e9;for(let k=0;k<12;k++){if(s.slots[k]>=0)continue;const p=slotXY(k),d=Math.abs(p[0]-(s.sunX+s.sunD*6))+(sunny(s,p[0],p[1])?0:400);if(d<bd){bd=d;b=k}}
        const p=slotXY(b);A.tx=p[0];A.ty=p[1]+18}
      if(A.tx||A.n)dr(BASKET[0],BASKET[1]-6,A.tx,A.ty,80)}
    else if(s.ph===0){const k=s.ci;if(k<5)dr(GX[k],GY[0],GX[k],GY[1]+2,80)}
    else if(s.ph===1){let i=s.held>=0?s.held:s.bw.findIndex(b=>b.st===0);if(i<0)return;dr(BX[i],BY,BX[i],SY3+22,80)}
    else if(s.ph===3){if(s.landT<=0&&s.pauseT<=0&&s.step<STEPS){if(++A.w>=3){A.w=0;inp.swipe="up"}}else A.w=0}},

  /* ---------- view ---------- */
  build(s){const V={T:{},o:{},dr:[]};s.V=V;
    V.scene=P.scene({land:"l3",layers:[{key:"back",depth:0}],fallback:{sky:["#46606a","#e6d3a8"]}});
    if(!P.tex("back"))V.scene.setLayer("back",P.make("kt-back",234,416,paintBack));
    for(const L of V.scene.layers){const n=L.node;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3]+(P.tex("back")?BACK_DY:0)}
    V.grade=P.grade&&P.grade("l3");P.vignette&&P.vignette({strength:.36});V.bloom=P.bloom&&P.bloom({strength:.4});
    V.mist=P.particles&&P.particles("mist",{x:-20,y:150,w:W+40,h:240,parent:P.over,rate:.8});
    V.fg=new PIXI.Container();V.fg.sortableChildren=true;V.fg.zIndex=50;P.world.addChild(V.fg);
    V.tint=new PIXI.Graphics();V.tint.zIndex=-5;P.over.addChild(V.tint);V.tc=[0xF2A6A0,.13];
    V.sun=P.sprite(P.make("kt-sun",64,64,(c,w)=>{const g=c.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2);g.addColorStop(0,"rgba(255,236,170,.95)");g.addColorStop(.6,"rgba(255,224,140,.55)");g.addColorStop(1,"rgba(255,220,130,0)");c.fillStyle=g;c.fillRect(0,0,w,w)}),{x:0,y:0,w:SUN[3]*2.3,h:SUN[4]*2.3,parent:V.fg,blend:"add",alpha:0,z:2});
    const O=V.o,S=(n,z,k)=>{const sp=P.sprite(tex(V,n),{x:0,y:0,w:GS[n][0],h:GS[n][1],parent:V.fg,z:z});sp.visible=false;sp.base=sp.scale.x;return sp};
    for(const n of ["cushion","basin","sieve","basket","dtray","board","greens","tray","bench","knife","ladle","sandal","bird","bell","leaf"])O[n]=S(n,{cushion:2,basin:2,sieve:3,basket:3,dtray:1,board:1,greens:2,tray:3,bench:1,knife:30,ladle:6,sandal:2,bird:40,bell:2,leaf:40}[n]);
    O.bell.anchor.set(.5,0);O.knife.anchor.set(0,.5);
    O.mu=[0,1,2,3,4,5].map(()=>S("mushroom",5));O.gr=[0,1,2,3,4].map(()=>S("grit",6));O.bw=["rice","soup","pickles","gdish","tea"].map(n=>S(n,7));O.mk=[S("monka",4),S("monkb",4)];
    O.g=new PIXI.Graphics();O.g.zIndex=45;V.fg.addChild(O.g);O.st=new PIXI.Graphics();O.st.zIndex=46;V.fg.addChild(O.st);
    const art=!!P.tex("walk");V.hero=P.frames({tex:"walk",cols:6,rows:4,count:24,fps:12,anchor:[.5,1],clips:{idle:[0,0],walk:[8,23]},style:{kind:"wanderer",height:90}},{x:HERO[0][0],y:HERO[0][1],scale:art?.45:1,parent:V.fg});V.hero.c.zIndex=20;V.hs=art?.45:1;
    if(P.tex("sit")){V.sit=P.sprite(P.tex("sit"),{ax:.5,ay:1,w:64,h:78,parent:V.fg,z:1});V.sit.visible=false}
    V.shadow=P.shadow&&P.shadow(V.hero.c,{w:46,h:11,alpha:.4});
    const fa=!!P.tex("figs"),fig=(clips,pal,hh,dir)=>P.frames({tex:"figs",cols:4,rows:1,count:4,fps:FG.fps,anchor:[.5,FG.feet],clips,style:{kind:"thinker",height:hh,palette:pal}},{x:0,y:0,scale:fa?FG.sc:1,dir,parent:V.fg});
    V.fa=fa;V.dg=fig({idle:[0,0],bow:[1,1]},{cloak:"#23232a",skin:"#E3CDB4",trim:"#6a5a48"},100,-1);V.dg.c.position.set(DOGEN[0],DOGEN[1]);V.dg.c.zIndex=5;V.dg.face(-1); /* painted facing right: mirrored to face left */
    V.tz=fig({idle:[2,2],lay:[3,3]},{cloak:"#6b5a42",skin:"#d6bd9d",trim:"#8a7452"},78,fa?1:-1);V.tz.c.position.set(TENZO[0],TENZO[1]);V.tz.c.zIndex=8;V.tz.face(fa?1:-1); /* painted facing left */
    V.lSun=P.light({x:300,y:90,r:260,color:0xFFE0A0,intensity:.3});V.lWork=P.light({x:180,y:540,r:90,color:GOLD,intensity:0});V.lHall=P.light({x:300,y:390,r:110,color:0xFFC070,intensity:0});V.lArt=P.light({x:180,y:540,r:40,color:GOLD,intensity:0});
    V.plate=P.sprite(P.tex("plate")||P.make("kt-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:390,ty:390,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;viewAll(s,V,t)},
  bloom(s,k,t){const V=s.V;if(!V)return;viewAll(s,V,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
const fx0=(V,e)=>{if(!P.burst)return;const x=e[1],y=e[2],k=e[0];
  if(k==="sit"||k==="glow"||k==="lift"){P.pulse(x,y,{color:GOLD,r:k==="glow"?70:50,dur:.8});if(k!=="lift")P.burst(x,y,{preset:"dust",n:10,color:0xFFF0C8})}
  else if(k==="bell"){P.pulse(BELL[0],BELL[1]+50,{color:GOLD,r:50,dur:.9})}
  else if(k==="swirl"){P.pulse(x,y,{color:0xDDEEEE,r:22,dur:.5})}
  else if(k==="grit"){P.burst(x,y,{preset:"dust",n:6,color:0xD8CBB0});P.pulse(x,y,{color:0xFFF4D6,r:18,dur:.35})}
  else if(k==="pat"||k==="bowl"){P.burst(x,y,{preset:"dust",n:6,color:0xE8D8B0});P.pulse(x,y,{color:GOLD,r:24,dur:.45})}
  else if(k==="warm"){P.burst(x,y,{preset:"sparks",n:8,color:GOLD});P.pulse(x,y,{color:GOLD,r:36,dur:.7})}
  else if(k==="chop"){P.burst(x,y,{preset:"leaves",n:6,color:0x7EA83B});P.pulse(x,y,{color:0xBEE8A0,r:26,dur:.4})}
  else if(k==="step"){P.burst(x,y,{preset:"dust",n:5,color:0xD8CBB0})}
  else if(k==="serve"){P.pulse(x,y,{color:GOLD,r:90,dur:1.4});P.burst(x,y,{preset:"sparks",n:12,color:GOLD})}
  else if(k==="splash"||k==="flip"||k==="slide"||k==="crooked"||k==="steady"||k==="slip"){P.burst(x,y,{preset:"dust",n:8,color:0xC9D6D8});P.pulse(x,y,{color:0xB8C4D0,r:30,dur:.5})}}
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const T=P.frameTex(SH[n],R[n])||fbTex(n);return V.T[n]=T}
const put=(o,x,y,a,sc,rot)=>{o.visible=a>.01;if(!o.visible)return;o.position.set(x,y);o.alpha=a;o.scale.set(o.base*(sc||1));o.rotation=rot||0};
const tintC=(a,b,k)=>{const r=lerp(a>>16&255,b>>16&255,k),g=lerp(a>>8&255,b>>8&255,k),bl=lerp(a&255,b&255,k);return(r<<16)|(g<<8)|bl};
function steam(g,x,y,n,tt,al,rm){for(let i=0;i<n;i++){const ph=tt*.9+i*2.1,dx=(i-(n-1)/2)*7;g.moveTo(x+dx,y);for(let j=1;j<=5;j++){const q=j/5;g.lineTo(x+dx+(rm?0:Math.sin(ph+q*4)*5*q)+q*2,y-q*30)}g.stroke({width:3,color:0xFFFFFF,alpha:al*(.8-i*.12),cap:"round"})}}
function bowKey(s){const o=s.out;if(s.st===2)return s.ph===4?cl((s.sv-1.2)/.5,0,1):0;if(o&&(o.k==="sieve"||o.k==="trayfull"))return Math.sin(Math.PI*cl((o.t-.5)/1.4,0,1));return 0}
function viewAll(s,V,t){const O=V.o,rm=P.rm||!!s.rm,st=s.st,ph=s.ph,h=s.h,tt=rm?0:s.t,g=O.g,sg=O.st;
  for(const e of s.fx)fx0(V,e);s.fx.length=0;
  /* stage light: dawn, noon, evening, eased */
  const tg=TINT[st];V.tc[0]=tintC(V.tc[0],tg[0],.05);V.tc[1]+=(tg[1]-V.tc[1])*.05;V.tint.clear();V.tint.rect(-60,-60,480,900).fill({color:V.tc[0],alpha:V.tc[1]});
  V.lSun.set({x:st===2?60:300,y:st===1?60:120,intensity:[.3,.5,.34][st],color:[0xFFD2B0,0xFFF0C0,0xFFB070][st]});
  V.lHall.set({intensity:st===2?.32:.1});
  /* attention glow: a soft light round the work, fuller with steady work, dimmed a moment by a rush */
  const wk=st===0?(ph===0?CUSH:BASIN):st===1?TRAY:st===2?(ph>=3?[wxOf(s)+30,GAL_Y-30]:BOARD):TRAY;
  V.lWork.set({x:wk[0],y:wk[1]-8,r:70+90*s.att,intensity:cl(.1+.55*s.att-s.dim,.04,.8)*(rm?.8:1)});
  g.clear();sg.clear();
  const yard=st===2&&ph>=2?(ph===2?1-cl(s.lt/.8,0,1):0):1,gal=st===2&&ph>=3;
  /* hero */
  const hero=V.hero;let hx=HERO[st][0],hy=HERO[st][1],ha=1,sit=false;
  if(st===0){if(ph===0){hx=CUSH[0];hy=CUSH[1]-4;sit=true}else{const k=eio(s.stand);hx=lerp(CUSH[0],HERO[0][0],k);hy=lerp(CUSH[1]-4,HERO[0][1],k)}}
  if(st===2&&ph>=2){if(ph===2){ha=yard}else{hx=wxOf(s);hy=GAL_Y;ha=1}}
  const walking=st===2&&ph===3&&s.landT>0;
  hero.c.visible=!(sit&&V.sit)&&ha>.01;hero.c.alpha=ha;hero.c.position.set(hx,hy);hero.face(1);hero.play(walking?"walk":"idle",{speed:.55});
  hero.c.scale.set(V.hs,V.hs*(sit&&!V.sit?.74:1));if(V.sit){V.sit.visible=sit;V.sit.position.set(hx,hy-2)}
  if(V.shadow)V.shadow.set({alpha:ha*.4});
  /* Dōgen: always there, calm; a bow at the stage ends */
  const bk=bowKey(s);V.dg.play(bk>.5?"bow":"idle");V.dg.c.rotation=V.fa?0:bk*.32;V.dg.c.visible=true;
  const tz=st===1;V.tz.c.visible=tz;if(tz){V.tz.play(s.layT<.9?"lay":"idle");V.tz.c.rotation=V.fa?0:(s.layT<.9?.42:.28)}
  /* monks, sandal (Stage III) */
  put(O.mk[0],MONKS[0][0],MONKS[0][1]-GS.monka[1]*.5+4,st===2?1:0);put(O.mk[1],MONKS[1][0],MONKS[1][1]-GS.monkb[1]*.5+4,st===2?1:0);
  put(O.sandal,SAND[0],SAND[1],st===2?1:0);
  /* ---- Stage I ---- */
  const o0=st===0;
  put(O.cushion,lerp(CUSH[0],CUSH2[0],eio(s.stand)),lerp(CUSH[1],CUSH2[1],eio(s.stand)),o0?1:0);
  put(O.basin,BASIN[0],BASIN[1],o0&&ph===1?eo(s.stand):0);put(O.sieve,BASIN[0],BASIN[1],o0&&ph>=2?1:0);
  for(let i=0;i<5;i++){const q=s.grit[i],e=q?cl((s.t-q)/.7,0,1):0,sx=GRIT[i][0]>=0?1:-1;
    put(O.gr[i],BASIN[0]+GRIT[i][0]+sx*(q?12+60*eo(e):0),BASIN[1]+GRIT[i][1]-(q?(rm?0:34*Math.sin(Math.PI*e)):0),o0&&ph>=2?(q?1-e:1):0)}
  /* the things that pass: a bird, a leaf, the cook's bell */
  const sit_=o0&&ph===0?s.sit:0,bk1=cl((sit_-BIRD_T)/2.6,0,1),lk=cl((sit_-LEAF_T)/3.2,0,1),bl=sit_-BELL_T;
  put(O.bird,lerp(-20,380,bk1),335-(rm?0:26*Math.sin(Math.PI*bk1)),bk1>0&&bk1<1?1:0,1,0);
  put(O.leaf,250+(rm?0:22*Math.sin(lk*7)),lerp(300,440,lk),lk>0&&lk<1?Math.sin(Math.PI*lk)*1.2>1?1:Math.sin(Math.PI*lk)*1.2:0,1,rm?0:lk*5);
  put(O.bell,BELL[0],BELL[1],o0?1:0,1,rm||bl<0?0:Math.sin(bl*9)*.3*Math.exp(-bl*.9));
  if(o0&&bl>0&&bl<1.5){g.circle(BELL[0],BELL[1]+44,10+bl*30).stroke({width:2,color:GOLD,alpha:.4*(1-bl/1.5)})}
  if(o0&&ph===1&&s.spoon){const p=s.spoon,sy=BASIN[1]+(p.y-BASIN[1])*.6;g.moveTo(p.x,sy).lineTo(p.x+22,sy-34).stroke({width:5,color:0x6b4a2a,cap:"round"});g.circle(p.x,sy,5).fill({color:0xE8DCC0,alpha:.8});
    g.ellipse(BASIN[0],BASIN[1]+4,40+s.att*10,18).stroke({width:2,color:0xFFFFFF,alpha:.15+.3*s.att})}
  if(o0&&ph===0)g.ellipse(CUSH[0],CUSH[1]-30,34+36*s.att,46+40*s.att).fill({color:GOLD,alpha:.06+.18*s.att*(s.sitting?1:.5)});
  /* ---- Stage II ---- */
  const o1=st===1;
  put(O.dtray,TRAY[0],TRAY[1],o1?1:0);put(O.basket,BASKET[0],BASKET[1],o1?1:0);
  V.sun.visible=o1;if(o1){V.sun.position.set(s.sunX,TRAY[1]);V.sun.alpha=.8;g.ellipse(s.sunX,TRAY[1],SUN[3],SUN[4]).stroke({width:2,color:GOLD,alpha:.35})}
  for(let i=0;i<6;i++){const m=s.mu[i],q=O.mu[i];if(!o1||!m){q.visible=false;continue}
    const d=cl(m.dry/DRY_T,0,1);q.visible=true;q.position.set(m.x,m.y);q.alpha=1;q.rotation=m.st===1?-.2:0;const sc=m.st===1?1.2:1;q.scale.set(q.base*sc);q.tint=m.st===3?0xFFC878:tintC(0xFFFFFF,0xFFD090,d);q.zIndex=m.st===1?35:5}
  if(o1&&s.held>=0)g.ellipse(s.mu[s.held].x,s.mu[s.held].y+30,14,5).fill({color:0x000000,alpha:.18});
  if(o1&&s.out){const k=cl((s.out.t-.2)/.8,0,1);put(O.ladle,TRAY[0]+40,TRAY[1]+56,k,1,-.1);V.lArt.set({x:TRAY[0]+40,y:TRAY[1]+50,intensity:.8*Math.sin(Math.PI*cl(s.out.t/2.4,0,1))})}else if(!(st===2&&ph===4||s.won))put(O.ladle,0,0,0);
  /* ---- Stage III ---- */
  const o2=st===2,y2=o2?yard:0;
  const chop=o2&&ph===0,trayOn=o2&&ph>=1;
  put(O.board,BOARD[0],BOARD[1],chop?1:o2&&ph===1?Math.max(0,1-(s.t-s.bst)/.8):0);
  put(O.greens,BOARD[0],BOARD[1]-3,chop?1:o2&&ph===1?Math.max(0,1-(s.t-s.bst)/.8):0);
  if(chop||(o2&&ph===1&&s.t-s.bst<.8)){const fa=chop?1:Math.max(0,1-(s.t-s.bst)/.8);
    for(let k=0;k<5;k++){const x=GX[k],cur=k===s.ci&&chop;
      if(s.cut[k]){g.moveTo(x,GY[0]+6).lineTo(x,GY[1]-6).stroke({width:3,color:0x2c4a22,alpha:.7*fa});g.moveTo(x+2,GY[0]+6).lineTo(x+2,GY[1]-6).stroke({width:1.5,color:0xE8F4C8,alpha:.6*fa})}
      else{for(let y=GY[0];y<GY[1];y+=14)g.moveTo(x,y).lineTo(x,y+7).stroke({width:cur?3:2,color:cur?GOLD:0xF4EAD0,alpha:(cur?.9:.35)*fa})}}
    if(chop&&s.stroke){g.moveTo(GX[s.ci],GY[0]).lineTo(GX[s.ci],Math.min(GY[1],s.stroke.y)).stroke({width:4,color:0xFFF4D6,alpha:.9})}}
  const kn=chop&&(h.down||s.useCur);put(O.knife,kn?(s.stroke?s.stroke.x:(h.down?h.x:s.cur.x)):0,kn?(s.stroke?s.stroke.y:(h.down?h.y:s.cur.y)):0,kn?1:0,1,-Math.PI/2);
  put(O.bench,BENCH[0],BENCH[1],o2&&ph>=1&&ph<=2?y2:0);
  const mealA=!o2?0:ph<=1?1:ph===2?yard:1,carry=o2&&ph>=3,tx=ph===4?SERVE[0]-(rm?0:0):wxOf(s)+30,ty=ph===4?SERVE[1]-14+(rm?0:-6*Math.sin(Math.PI*cl((s.sv)/1.2,0,1))*(s.sv<1.2?1:0)):GAL_Y-34;
  const slideK=s.slideT>0?(rm?4*s.slideT/PAUSE_T:Math.sin(s.slideT*14)*7*s.slideT):0;
  put(O.tray,carry?tx:TRAY3[0],carry?ty:TRAY3[1],o2&&ph>=1?(ph===2?yard:1):0,carry?.46:1,0);
  for(let i=0;i<5;i++){const b=s.bw[i],q=O.bw[i];if(!o2||!b){q.visible=false;continue}
    if(carry)put(q,tx+(i-2)*CSP+slideK*(i%2?1:-1),ty-12,1,.55);
    else put(q,b.x,b.y,ph===0?0:ph===2?yard:1,b.st===1?1.15:1);q.zIndex=b.st===1?36:7}
  if(o2&&ph===1&&s.held>=0){for(let i=0;i<5;i++)if(s.bw[i].st===0||i===s.held){}const b=s.bw[s.held];g.ellipse(BX[s.held],SY3+2,26,9).stroke({width:2,color:GOLD,alpha:.6})}
  if(o2&&ph===1)for(let i=0;i<5;i++)if(s.bw[i].st!==2)g.ellipse(BX[i],SY3+4,24,8).stroke({width:1.5,color:0xF4EAD0,alpha:.28});
  /* steam over the placed bowls, stronger at the hall */
  if(o2){const sk=ph===4?1+cl(s.sv/2,0,1):ph>=3?1:ph>=1?.4:0;if(carry){for(let i=0;i<5;i++)steam(sg,tx+(i-2)*CSP,ty-24,2,tt+i,.2*sk,rm)}else for(let i=0;i<5;i++)if(s.bw[i].st===2&&ph<2)steam(sg,BX[i],SY3-14,2,tt+i,.16,rm)}
  if(o2&&ph===4)V.lArt.set({x:SERVE[0],y:SERVE[1]-30,intensity:.5+.3*Math.sin(Math.PI*cl(s.sv/3,0,1))});else if(!o1)V.lArt.set({x:CUSH[0],y:CUSH[1]-20,intensity:o0&&s.out?.8*Math.sin(Math.PI*cl(s.out.t/2.2,0,1)):0});
  if(o0&&s.out)put(O.cushion,CUSH2[0],CUSH2[1],1),V.lArt.set({x:CUSH2[0],y:CUSH2[1]-8,intensity:.8*Math.sin(Math.PI*cl(s.out.t/2.2,0,1))});
  /* the cursor (pad or keys) */
  if(s.useCur&&!s.out){const c=s.cur;g.circle(c.x,c.y,12).stroke({width:2.5,color:GOLD,alpha:.85});g.circle(c.x,c.y,3).fill({color:GOLD,alpha:.9})}
  V.dr=null}
function bloomView(s,V,k){const O=V.o,rm=P.rm||!!s.rm;if(s.st!==2)return;
  /* the meal steams in evening light; the ladle rests on the tray; Dōgen bows; in the last second the plate fades in */
  const a=rm?1:cl((k-.1)/.4,0,1);put(O.ladle,SERVE[0]+2,SERVE[1]-8,a,.8,-.12);
  V.dg.play("bow");V.dg.c.rotation=V.fa?0:.32;
  const g=O.st,tt=rm?0:s.t;for(let i=0;i<5;i++)steam(g,SERVE[0]+(i-2)*CSP,SERVE[1]-38,3,tt+i,.3*Math.min(1,k*3+.4),rm);
  V.lHall.set({intensity:.6+.25*k});V.lWork.set({x:SERVE[0],y:SERVE[1]-30,r:110+60*k,intensity:.6+.2*k});
  const T=3.2;V.plate.alpha=rm?1:cl((k-(T-1)/T)/(1/T),0,1)}
/* code-painted stand-ins (used only when the art is missing) */
const E=(c,x,y,rx,ry,f,rot)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),rot||0,0,7);c.fill()};
const LG=(c,y0,y1,a,b)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const RR=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
function fbTex(n){const gs=GS[n],w=gs[0]*2,h=gs[1]*2;return P.make("kt-fb-"+n,w,h,c=>{const m=w/2,q=Math.sin;
  if(n==="cushion"){E(c,m,h*.66,w*.48,h*.3,LG(c,h*.3,h,"#2c3560","#171c38"));E(c,m,h*.48,w*.43,h*.26,LG(c,h*.2,h*.7,"#4a5488","#2c3560"));E(c,m,h*.44,5,3,"#d9c68a")}
  else if(n==="sieve"){E(c,m,h*.56,w*.49,h*.42,"#a9814e");E(c,m,h*.52,w*.43,h*.34,LG(c,h*.2,h*.8,"#f3ecd8","#d9ceb2"));for(let i=0;i<70;i++)E(c,m+q(i*12.9)*w*.4,h*.52+q(i*7.3)*h*.28,3,1.6,"rgba(255,255,255,.8)",i)}
  else if(n==="basin"){E(c,m,h*.58,w*.49,h*.4,"#7a4e2c");E(c,m,h*.53,w*.43,h*.32,LG(c,h*.2,h*.8,"#dbeaea","#a9c4c8"));c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=3;for(let i=1;i<4;i++){c.beginPath();c.ellipse(m,h*.53,w*.1*i,h*.07*i,0,0,5);c.stroke()}}
  else if(n==="basket"){E(c,m,h*.6,w*.49,h*.38,"#8f6a3a");E(c,m,h*.56,w*.42,h*.3,"#3e2a18");c.strokeStyle="rgba(200,160,100,.5)";c.lineWidth=2;for(let i=0;i<8;i++){c.beginPath();c.moveTo(w*.1+i*w*.11,h*.7);c.lineTo(w*.14+i*w*.11,h*.9);c.stroke()}}
  else if(n==="mushroom"){RR(c,m-5,h*.5,10,h*.4,3,"#e8dcc0");c.fillStyle=LG(c,h*.1,h*.6,"#c49a68","#8e6238");c.beginPath();c.ellipse(m,h*.52,w*.46,h*.4,0,Math.PI,0);c.fill();c.fillRect(m-w*.46,h*.5,w*.92,3)}
  else if(n==="dtray"){RR(c,2,6,w-4,h-12,10,"#a98652");RR(c,8,12,w-16,h-26,8,LG(c,0,h,"#e0cc9c","#c6ad78"));c.strokeStyle="rgba(120,90,50,.35)";c.lineWidth=2;for(let x=20;x<w-10;x+=18){c.beginPath();c.moveTo(x,14);c.lineTo(x,h-16);c.stroke()}}
  else if(n==="board"){RR(c,2,6,w-4,h-10,12,LG(c,0,h,"#d8b878","#a98450"));RR(c,2,h-14,w-4,10,5,"#8a6a40");c.fillStyle="rgba(255,240,200,.3)";c.fillRect(14,12,w-28,3)}
  else if(n==="greens"){for(let i=0;i<9;i++)E(c,w*.12+i*w*.095,h*.5+q(i*3.1)*h*.12,w*.15,h*.2,i%2?"#5e9a40":"#7cb44e",q(i)*.4);RR(c,w*.55,h*.4,12,h*.3,4,"#d8c8a0")}
  else if(n==="knife"){c.fillStyle="#cfd3d9";c.beginPath();c.moveTo(2,h*.5);c.lineTo(w*.6,h*.2);c.lineTo(w*.6,h*.8);c.closePath();c.fill();RR(c,w*.58,h*.3,w*.4,h*.4,5,"#5a3a22")}
  else if(n==="tray"){RR(c,2,h*.2,w-4,h*.7,12,"#1d1212");RR(c,10,h*.3,w-20,h*.42,8,LG(c,0,h,"#3a2420","#2a1816"));c.fillStyle="rgba(200,140,90,.4)";c.fillRect(14,h*.26,w-28,3)}
  else if(n==="ladle"){c.strokeStyle="#7a5430";c.lineWidth=7;c.lineCap="round";c.beginPath();c.moveTo(w*.12,h*.5);c.lineTo(w*.7,h*.5);c.stroke();E(c,w*.84,h*.52,w*.13,h*.3,"#8a6038")}
  else if(n==="sandal"){E(c,m,h*.6,w*.45,h*.3,LG(c,h*.3,h*.9,"#d8b868","#a98a46"));c.strokeStyle="#6a4a28";c.lineWidth=3;c.beginPath();c.moveTo(w*.3,h*.55);c.quadraticCurveTo(m,h*.1,w*.7,h*.55);c.stroke()}
  else if(n==="bird"){E(c,m,h*.55,w*.3,h*.2,"#7a5a3a");E(c,w*.68,h*.45,w*.1,h*.12,"#8a6a48");E(c,w*.4,h*.3,w*.22,h*.12,"#5a4028",-.5);c.fillStyle="#d8a040";c.beginPath();c.moveTo(w*.78,h*.45);c.lineTo(w*.92,h*.5);c.lineTo(w*.78,h*.54);c.fill()}
  else if(n==="bell"){RR(c,m-3,0,6,10,2,"#4a3a20");c.fillStyle=LG(c,10,h,"#b89548","#6e5424");c.beginPath();c.moveTo(m-w*.2,12);c.lineTo(m+w*.2,12);c.quadraticCurveTo(m+w*.45,h*.7,m+w*.46,h*.92);c.lineTo(m-w*.46,h*.92);c.quadraticCurveTo(m-w*.45,h*.7,m-w*.2,12);c.fill();E(c,m,h*.92,w*.46,5,"#3a2a14")}
  else if(n==="monka"||n==="monkb"){const rb=n==="monka"?"#8c8a94":"#7e7c88";E(c,m,h*.76,w*.46,h*.22,LG(c,h*.5,h,rb,"#5c5a66"));E(c,m,h*.52,w*.3,h*.3,LG(c,h*.2,h*.8,rb,"#6c6a76"));E(c,m,h*.22,w*.15,h*.15,"#dcc4a6");E(c,m,h*.62,w*.14,h*.07,"#cdb496")}
  else if(n==="leaf"){E(c,m,h*.5,w*.45,h*.28,"#c8892f",.5);c.strokeStyle="#8a5a1f";c.lineWidth=2;c.beginPath();c.moveTo(w*.15,h*.7);c.lineTo(w*.85,h*.3);c.stroke()}
  else if(n==="bench"){RR(c,0,h*.2,w,h*.28,6,LG(c,0,h,"#a0724a","#7a5232"));RR(c,w*.1,h*.45,12,h*.5,3,"#5a3a22");RR(c,w*.86,h*.45,12,h*.5,3,"#5a3a22")}
  else if(n==="grit"){E(c,m,h*.55,w*.38,h*.3,"#3a3430");E(c,m-3,h*.45,w*.12,h*.1,"#6a625a")}
  else{/* dishes: rice soup pickles gdish tea */E(c,m,h*.72,w*.46,h*.24,"#6e2a22");E(c,m,h*.6,w*.44,h*.3,LG(c,h*.3,h*.9,"#9a3a2e","#5e2018"));
    const f={rice:["#fbf6e8",.34],soup:["#d9b878",.3],pickles:["#d8d090",.3],gdish:["#5f9a48",.34],tea:["#b6d08a",.26]}[n];E(c,m,h*.5,w*.38,h*f[1],f[0]);if(n==="rice")E(c,m,h*.38,w*.28,h*.16,"#fffaf0");if(n==="soup")E(c,m+8,h*.5,8,4,"#5f9a48")}})}
function paintBack(c,w,h){const X=x=>(x+54)/2,Y=y=>(y+26)/2,L=(a,b,st)=>{const g=c.createLinearGradient(0,Y(a),0,Y(b));st.forEach(q=>g.addColorStop(q[0],q[1]));return g},B=(x0,y0,x1,y1,f)=>{c.fillStyle=f;c.fillRect(X(x0),Y(y0),X(x1)-X(x0),Y(y1)-Y(y0))};
  B(-54,-26,414,300,L(-26,300,[[0,"#a9c0bd"],[.6,"#dfe0c8"],[1,"#efe3b8"]]));
  const sg=c.createRadialGradient(X(330),Y(40),2,X(330),Y(40),X(330)-X(120));sg.addColorStop(0,"rgba(255,226,150,.7)");sg.addColorStop(1,"rgba(255,226,150,0)");c.fillStyle=sg;c.fillRect(0,0,w,h);
  c.fillStyle="#7d9a96";c.beginPath();c.moveTo(0,Y(200));for(let x=-54;x<=414;x+=42)c.lineTo(X(x),Y(120+((x/42|0)%3)*22));c.lineTo(w,Y(200));c.fill();
  c.fillStyle="#5e8078";c.beginPath();c.moveTo(0,Y(210));for(let x=-54;x<=414;x+=30)c.lineTo(X(x),Y(160+((x/30|0)%2)*18));c.lineTo(w,Y(210));c.fill();
  B(-54,190,414,262,L(190,262,[[0,"rgba(230,230,210,.0)"],[1,"#d9d6bc"]]));
  c.fillStyle="#1f2a26";for(const px of [20,60,300,340]){c.beginPath();c.moveTo(X(px),Y(130));c.lineTo(X(px-14),Y(240));c.lineTo(X(px+14),Y(240));c.fill()}
  /* hall (right): roof, dim interior */
  B(HALL_X,236,414,GAL_Y,L(236,GAL_Y,[[0,"#3a2c22"],[1,"#b09068"]]));
  c.fillStyle="#2e2a2c";c.beginPath();c.moveTo(X(HALL_X-26),Y(240));c.lineTo(X(HALL_X+30),Y(150));c.lineTo(X(414),Y(150));c.lineTo(X(414),Y(240));c.fill();
  B(HALL_X,GAL_Y-8,414,GAL_Y,"#c8a878");
  /* kitchen door (left) */
  B(-54,262,HALL_X,GAL_Y,"#bfae8c");B(-54,262,96,GAL_Y,"#cdbf9c");B(-10,300,70,GAL_Y,L(300,GAL_Y,[[0,"#3a2a20"],[1,"#8a6a48"]]));
  /* gallery: eave, posts, floor */
  B(-54,236,HALL_X,262,"#2c2420");B(-54,262,HALL_X,268,"rgba(0,0,0,.25)");
  c.fillStyle="#5a3e2a";for(const px of [18,90,162,234,306])c.fillRect(X(px-5),Y(262),10/2,Y(GAL_Y)-Y(262));
  B(-54,GAL_Y,414,GAL_Y+16,L(GAL_Y,GAL_Y+16,[[0,"#a07a50"],[1,"#6e4e30"]]));
  /* yard and foot */
  B(-54,GAL_Y+16,414,664,L(GAL_Y+16,664,[[0,"#c9b48c"],[1,"#b8a07a"]]));
  c.strokeStyle="rgba(120,95,60,.12)";c.lineWidth=1;for(let y=470;y<660;y+=22){c.beginPath();c.moveTo(X(14),Y(y));c.lineTo(X(346),Y(y));c.stroke()}
  B(-54,664,414,806,L(664,806,[[0,"#7e8a70"],[1,"#4a5a48"]]));
  c.fillStyle="#2a2a22";c.fillRect(X(-54),Y(260),X(14)-X(-54),Y(806)-Y(260));c.fillStyle="#3a3a30";c.fillRect(X(346),Y(300),X(414)-X(346),Y(806)-Y(300))}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#34424a");g.addColorStop(.45,"#d99a58");g.addColorStop(.55,"#4a3a30");g.addColorStop(1,"#16120e");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#2a1a16";c.fillRect(w*.12,h*.6,w*.76,h*.04);for(let i=0;i<5;i++){c.fillStyle="#7a2e24";c.beginPath();c.ellipse(w*(.24+i*.13),h*.585,w*.05,h*.02,0,0,7);c.fill();c.strokeStyle="rgba(255,255,255,.4)";c.lineWidth=1;c.beginPath();c.moveTo(w*(.24+i*.13),h*.56);c.quadraticCurveTo(w*(.26+i*.13),h*.53,w*(.24+i*.13),h*.5);c.stroke()}
  c.fillStyle="#8a6038";c.fillRect(w*.3,h*.62,w*.3,h*.01)}
})();
