/* Two Lights, One Window (lights): Aquinas, Level IV. Plan 6 take-over, brief C.21 of examined-life-build-plan-6.md.
   Pattern (style guide section 15): constants, sounds, rules (state s, step), PAINT.game, view helpers, code stand-ins. Art order: tools/kits/p53/lights.art.md.
   Stage I: two nave puzzles (6 mirrors each). Gold (faith) enters at the left, silver (reason) at the right; a quarter turn flips a mirror "/" <-> "\".
     Both beams must reach the altar (hold .8 s). One objection block per puzzle sits where both beams must cross: one beam shows "?", both open it.
   Stage II: two puzzles. A stone screen stops the silver beam, gold passes. Lower lamp: both beams, same tint (panes recolour a beam). Upper lamp: gold only.
   Stage III: the rose window, three rings of 16 steps. Gold from the top, silver from the left; every ring needs an opening where each beam meets it.
   Lanterns: x = turns + ring steps - the fewest for every puzzle (found by search). 3 lanterns: x <= 2; 2: x <= 8. Every turn counts. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back1:"5eb5e23f71c4b74b5234abfe793907ee.webp",back2:"b229194ad767485b7847d3cd6527c1b6.webp",atl:"f549b28a2a2f72bdb1f9f072eccc8eea.webp",aq:"3317a974bebe0d7eeccfca1fc64c5944.png",plate:"b6410d90090c55b148dbec8fc481b54c.webp"}; /* back1 and back2 (1280 x 2293, one layer each, no near), atl (one atlas, 2x game size, drawn at 0.5), aq (4 poses, 160 x 220 px cells), plate */
/* ---- constants (design units 360 x 780; atlas rects R are [x,y,w,h] px in "atl", drawn at half size = game size) ---- */
const COV1=[468,832,-54,-52],COV2=[468,832,-54,0]; /* tight cover of back 1 and back 2: node width, height, x, y. Back 1 (v2): key line at fy .371 (ordered .332): shifted up the full 26 (to the top of the cover), so the key line lies at y 257, 7 units under the grid top (the grid starts on the lowest step edge and the nave floor); back 2 window sits 0.06 high: shifted down 26 */
const CAM=[180,390]; /* fixed camera */
const GX0=26,GY0=250,CW=44,GC=7,GR=8; /* grid corner (x, y), cell size, columns, rows */
const ALTC=[3,0],ALT_DY=-8; /* altar cell; lamp sprite foot offset inside the cell */
const SCRY=GY0+3*CW; /* the stone screen: y of the line between row 2 and row 3 */
const SCRS=[308,38.5],SCRH=38.5; /* screen sprite game size */
const THK=[46,234],THK3=[236,640]; /* feet: Stages I, II (at the painted wall base, above the grid); Stage III (in front of the painted altar, clear of the pad ring and the A button) */ /* Aquinas feet: Stages I, II; Stage III */
const AQ_CELL=[160,220],AQ_SC=.5; /* pose sheet cell px; draw scale */
const RWC=[178,260],RRO=[150,106,70],RRI=[108,72,38],RCEN=36; /* rose window centre; ring outer radii; ring inner radii; centre disc radius */
const NSTEP=16,STEP=Math.PI*2/NSTEP; /* ring steps */
const GOLDS=0,SILVS=12; /* ring slot where the gold beam (top) and the silver beam (left) meet a ring: slot 0 = top, clockwise */
const RO=[[3,15,8],[6,2,11],[10,6,1]],RST=[6,4,1]; /* each ring's openings (slots, ring-relative); the rings' start turns */
const CAND=[[150,545],[180,545],[210,545]]; /* three candles on the altar (feet) */
const SUMMA=[112,294],OX=[300,440]; /* the Summa on its lectern; the stone ox (feet) */
const MIRS=40,BLKS=40,PANS=40,LAMPS=[19,54],CANS=[19.5,40]; /* sprite game sizes */
const HOLD=.8,THUMB=660; /* hold seconds when solved; taps below y 660 belong to the pad */
const TINT=[0xF5C66A,0xC9D6F2,0xE0504A,0x4A86E0,0x4AC06A,0x9A5AE0]; /* beam colours: gold, silver, then the four pane colours */
const GOLD=0xF5C66A,LEAD=0x100B15,AMB=0xE0A040;
const R={ringA:[2,2,600,600],ringB:[604,2,424,424],ringC:[1030,2,280,280],lamp:[1312,2,38,108],summa:[1352,2,109,88],mirror:[1463,2,58,88],ox:[1523,2,101,80],block:[1626,2,76,80],blockLit:[1704,2,75,80],candle:[1781,2,39,80],pane:[1822,2,80,77],screen:[2,604,616,77]}; /* the painted atlas (1904 x 684): sprites keep their own aspect; game size = rect / 2 */
const BAY=[[108.6,139.4],[73.8,99.7],[40.6,63.8]]; /* the painted leaf bays of each ring (radii in units): the code glass sits behind them */
const MIRC=.46; /* mirror anchor y: the glass centre sits on the cell centre */
/* the four fixed puzzles: stage (1 nave+altar, 2 screen+lamps), gold row g (left edge), silver row s (right edge), mirrors [col,row,start bit] (1 = "/", 0 = "\"), block, pillars, panes [col,row,colour], lamps L (lower) U (upper), screen row scr */
const PZ=[
 {stage:1,g:3,s:7,A:[3,0],blk:[1,3],wall:[],mir:[[4,3,1],[4,0,1],[3,7,1],[3,5,0],[1,5,1],[1,0,0]]},
 {stage:1,g:1,s:6,A:[3,0],blk:[1,1],wall:[],mir:[[5,1,0],[5,0,1],[3,6,0],[3,7,0],[1,7,1],[1,0,0]]},
 {stage:2,g:6,s:7,L:[1,6],U:[6,1],scr:3,blk:null,wall:[],mir:[[4,6,0],[4,3,0],[6,3,0],[3,7,1],[3,3,1],[1,3,1]],pane:[[0,6,1],[1,4,1],[6,0,0]]},
 {stage:2,g:7,s:4,L:[4,6],U:[0,0],scr:3,blk:null,wall:[],mir:[[4,7,0],[4,3,1],[1,3,1],[1,0,1],[1,4,0],[1,6,1]],pane:[[2,7,3],[1,5,3],[4,5,1]]}];
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const cx=c=>GX0+c*CW+CW/2,cy=r=>GY0+r*CW+CW/2;
const snd=n=>{if(typeof sfx==="function")try{sfx("lg_"+n)}catch(e){}};
const tryOne=()=>{if(typeof miniTry==="function")miniTry()};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.lg_turn){Object.assign(SFX,{
  lg_turn:()=>{aNoise(.06,{type:"bandpass",f:900,q:2,v:.045});aTone(AN(24),.14,{v:.025,lp:4200})},
  lg_tick:()=>aTone(AN(14),.05,{v:.02,type:"triangle",lp:2200}),
  lg_reach:()=>{aTone(AN(7),.45,{to:AN(14),v:.04,type:"triangle",lp:2400});aArp([12,16],.07,{d:.5,v:.03,lp:3000,at:.12})},
  lg_reply:()=>aArp([0,7,12],.06,{d:1,v:.05,lp:2800}),
  lg_clash:()=>{aTone(AN(-5),.7,{to:AN(-4.3),v:.035,type:"triangle",lp:900});aTone(AN(-5.4),.7,{to:AN(-6),v:.03,type:"triangle",lp:900})},
  lg_halt:()=>aTone(AN(-10),.14,{to:AN(-14),v:.04,type:"triangle",lp:700}),
  lg_lamp:()=>{aTone(AN(12),1.7,{v:.06,lp:3000});aTone(AN(12)*2.76,.9,{v:.02,lp:3600});aTone(AN(7),1.4,{v:.03,type:"triangle",lp:1600})},
  lg_ring:()=>{aNoise(.14,{type:"lowpass",f:300,to:180,q:.6,a:.02,v:.05});aTone(AN(-17),.12,{v:.04,type:"triangle",lp:500});aTone(AN(26),.1,{v:.012,lp:5000,at:.03})},
  lg_window:()=>{aArp([0,4,7,12,16,19],.16,{d:2,v:.04,lp:3000});aArp([-12,-5],.4,{d:2.4,v:.03,type:"sine",lp:900})}});
  if(typeof GAP!=="undefined"){GAP.lg_turn=.05;GAP.lg_tick=.1;GAP.lg_ring=.1;GAP.lg_clash=.6;GAP.lg_halt=.4}}

/* ---------- rules: the beams ---------- */
const DXY=[[1,0],[0,1],[-1,0],[0,-1]],SLM=[3,2,1,0],BSM=[1,0,3,2]; /* directions 0 E 1 S 2 W 3 N; "/" and "\" reflections */
/* trace one beam (who 0 gold from the left at row Q.g heading E; 1 silver from the right at row Q.s heading W); fixed cap of 200 steps. open = the block lets light through */
function trace(Q,bits,who,open){const mir={};Q.mir.forEach((m,i)=>{mir[m[0]+","+m[1]]=i});
  let c=who?GC-1:0,r=who?Q.s:Q.g,d=who?2:0,tint=who?1:0;const seen={},o={cells:[],reach:{},tint:{},stop:"out",hit:false,dEnd:d};
  for(let n=0;n<200;n++){
    if(c<0||c>=GC||r<0||r>=GR){o.stop="out";break}
    const key=c+","+r,k2=key+","+d;if(seen[k2]){o.stop="loop";break}seen[k2]=1;
    if(Q.wall&&Q.wall.some(w=>w[0]===c&&w[1]===r)){o.stop="wall";o.dEnd=d;break}
    if(Q.blk&&Q.blk[0]===c&&Q.blk[1]===r){o.hit=true;if(!open){o.stop="blk";o.cells.push([c,r,d,tint]);o.dEnd=d;break}}
    if(Q.pane)for(const p of Q.pane)if(p[0]===c&&p[1]===r)tint=2+p[2];
    o.cells.push([c,r,d,tint]);o.reach[key]=1;o.tint[key]=tint;
    if(Q.stage===1&&c===Q.A[0]&&r===Q.A[1]){o.stop="altar";o.dEnd=d;break}
    if(mir[key]!==undefined)d=bits[mir[key]]?SLM[d]:BSM[d];
    o.dEnd=d;const nr=r+DXY[d][1];
    if(Q.scr>=0&&who===1&&((d===3&&r===Q.scr&&nr===Q.scr-1)||(d===1&&r===Q.scr-1&&nr===Q.scr))){o.stop="screen";break}
    c+=DXY[d][0];r=nr}
  return o}
/* both beams, the block's answer, and whether the puzzle is solved (Stage II: lower lamp "lit" | "clash" | "off", upper lamp) */
function solve(Q,bits){let g=trace(Q,bits,0,false),s=trace(Q,bits,1,false),open=false;
  if(Q.blk&&g.hit&&s.hit){open=true;g=trace(Q,bits,0,true);s=trace(Q,bits,1,true)}
  const o={g,s,open,ok:false,lower:"off",upper:false,blkOne:false};
  if(Q.blk&&!open&&(g.hit||s.hit))o.blkOne=true;
  if(Q.stage===1)o.ok=!!(g.reach[Q.A+""]&&s.reach[Q.A+""]);
  else{const k=Q.L+"";if(g.reach[k]&&s.reach[k])o.lower=g.tint[k]===s.tint[k]?"lit":"clash";o.upper=!!g.reach[Q.U+""];o.ok=o.lower==="lit"&&o.upper}
  return o}
/* the fewest turns: search all 2^n mirror settings (n = 6, a fixed count) and keep the nearest solved one */
function fewest(Q){const n=Q.mir.length;let best=99,sol=null;
  for(let m=0;m<(1<<n);m++){const bits=Q.mir.map((_,i)=>(m>>i)&1);if(!solve(Q,bits).ok)continue;let d=0;for(let i=0;i<n;i++)if(bits[i]!==Q.mir[i][2])d++;if(d<best){best=d;sol=bits}}
  return {best,sol}}
/* ---------- rules: the rings ---------- */
const ringOpen=(i,rot,slot)=>{for(const o of RO[i])if((o+rot)%NSTEP===slot)return true;return false};
const ringPass=(rot)=>{const o={g:[],s:[],gi:3,si:3,ok:false};for(let i=0;i<3;i++){o.g[i]=ringOpen(i,rot[i],GOLDS);o.s[i]=ringOpen(i,rot[i],SILVS)}
  for(let i=0;i<3;i++){if(!o.g[i]){o.gi=i;break}}for(let i=0;i<3;i++){if(!o.s[i]){o.si=i;break}}o.ok=o.gi===3&&o.si===3;return o};
const cdist=(a,b)=>{const d=((a-b)%NSTEP+NSTEP)%NSTEP;return Math.min(d,NSTEP-d)};
/* the fewest ring steps: search all 16^3 settings (a fixed count) */
function ringFewest(){let best=999,sol=null;
  for(let a=0;a<NSTEP;a++)for(let b=0;b<NSTEP;b++)for(let c=0;c<NSTEP;c++){const rot=[a,b,c];if(!ringPass(rot).ok)continue;const d=cdist(a,RST[0])+cdist(b,RST[1])+cdist(c,RST[2]);if(d<best){best=d;sol=rot}}
  return {best,sol}}
const xOf=s=>Math.max(0,(s.turns|0)+(s.steps|0)-(s.fwDone|0));
const mirAt=(Q,c,r)=>{for(let i=0;i<Q.mir.length;i++)if(Q.mir[i][0]===c&&Q.mir[i][1]===r)return i;return -1};
const cellAt=(Q,c,r)=>mirAt(Q,c,r)>=0||(Q.blk&&Q.blk[0]===c&&Q.blk[1]===r)||(Q.wall&&Q.wall.some(w=>w[0]===c&&w[1]===r))||(Q.pane&&Q.pane.some(p=>p[0]===c&&p[1]===r))||(Q.stage===1?(Q.A[0]===c&&Q.A[1]===r):((Q.L[0]===c&&Q.L[1]===r)||(Q.U[0]===c&&Q.U[1]===r)));
/* the pad cursor starts on a free cell (never on a mirror, so A cannot turn one by accident) */
function freeCell(Q){const o=[[3,4],[3,3],[3,5],[2,4],[4,4],[3,2],[2,2],[4,2],[3,6],[2,5],[4,5]];for(const p of o)if(!cellAt(Q,p[0],p[1]))return{c:p[0],r:p[1]};return{c:0,r:4}}
function setStage(s,n){s.st=n;s.stT=0;s.pz=0;s.out=null;s.ph="play";loadPz(s)}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
/* set up the puzzle s.pz of the stage s.st (the lantern counters are never reset) */
function loadPz(s){s.ver=(s.ver|0)+1;s.ph="play";s.hold=0;s.pt=0;s.solT=0;s.rep=0;s.pax=0;s.pay=0;s.dr=null;s.bl=[0,0];s.gest=0;s.fxk=null;
  if(s.st<2){const Q=s.Q=PZ[s.st*2+s.pz];s.pi=s.st*2+s.pz;s.bits=Q.mir.map(m=>m[2]);s.ma=s.bits.map(b=>b?0:Math.PI/2);s.ms=s.bits.map(()=>0);
    const f=freeCell(Q);s.cur={c:f.c,r:f.r,on:false};s.R=solve(Q,s.bits);s.bo=0;s.lampT=[0,0]}
  else{s.Q=null;s.rot=RST.slice();s.rv=RST.slice();s.sel=0;s.RP=ringPass(s.rot);s.lit=0;s.cen=0;s.sq=[0,0,0]}
  s.ev={a:false,open:false,lower:"off",upper:false,halt:false,rg:3,rs:3}}
/* one quarter turn of mirror i */
function turn(s,i){const Q=s.Q;s.ver++;s.bits[i]^=1;s.turns++;s.pt++;s.ms[i]=1;s.fx.push(["turn",cx(Q.mir[i][0]),cy(Q.mir[i][1])]);snd("turn");
  const old=s.R;s.R=solve(Q,s.bits);for(let w=0;w<2;w++){const a=w?old.s:old.g,b=w?s.R.s:s.R.g;let k=0;while(k<a.cells.length&&k<b.cells.length&&a.cells[k][0]===b.cells[k][0]&&a.cells[k][1]===b.cells[k][1]&&a.cells[k][2]===b.cells[k][2])k++;s.bl[w]=Math.min(s.bl[w],k)}
  events(s);if(s.pt%12===0)tryOne()}
/* change events: a beam reaches, the block opens, a lamp lights or clashes, the silver beam halts at the screen */
function events(s){const Q=s.Q,R=s.R,e=s.ev;
  if(Q.stage===1){const a=!!(R.g.reach[Q.A+""]||R.s.reach[Q.A+""]);if(a&&!e.a){s.fx.push(["reach",cx(Q.A[0]),cy(Q.A[1])]);snd("reach");s.gest=1.6}e.a=a;
    if(R.open&&!e.open){s.fx.push(["reply",cx(Q.blk[0]),cy(Q.blk[1])]);snd("reply")}e.open=R.open}
  else{const k=Q.L;if(R.lower==="clash"&&e.lower!=="clash"){s.fx.push(["clash",cx(k[0]),cy(k[1])]);snd("clash")}
    if(R.lower==="lit"&&e.lower!=="lit"){s.fx.push(["lamp",cx(k[0]),cy(k[1])]);snd("lamp");s.gest=1.6}
    if(R.upper&&!e.upper){s.fx.push(["lamp",cx(Q.U[0]),cy(Q.U[1])]);snd("lamp");s.gest=1.6}
    e.lower=R.lower;e.upper=R.upper;const h=R.s.stop==="screen";if(h&&!e.halt){s.fx.push(["halt",cx(R.s.cells[R.s.cells.length-1][0]),SCRY]);snd("halt")}e.halt=h}}
/* one step (dir +1 clockwise) of ring i */
function ringStep(s,i,dir){s.rot[i]=(s.rot[i]+dir+NSTEP)%NSTEP;s.steps++;s.pt++;s.sq[i]=1;const o=s.RP;s.RP=ringPass(s.rot);
  s.fx.push(["ring",RWC[0],RWC[1]-(RRO[i]+RRI[i])/2,i]);snd("ring");
  if(s.RP.gi>o.gi||s.RP.si>o.si){s.fx.push(["pass",RWC[0],RWC[1]]);snd("reach");s.gest=1.6}
  if(s.pt%24===0)tryOne()}
/* the pad: arrows give one step when pressed, then repeat while held (the keyboard's flag and its held axis do not both count) */
function dirs(s,inp,dt){const fx=(inp.rTap?1:0)-(inp.lTap?1:0),fy=(inp.dTap?1:0)-(inp.uTap?1:0);let ax=Math.abs(inp.dx||0)>.5?Math.sign(inp.dx):0,ay=Math.abs(inp.dy||0)>.5?Math.sign(inp.dy):0;
  if(ax&&ay){if(Math.abs(inp.dx)>=Math.abs(inp.dy))ay=0;else ax=0}
  let ix=0,iy=0;if(fx||fy){ix=fx;iy=fy;s.rep=.3}
  else if(ax||ay){if(ax!==s.pax||ay!==s.pay){ix=ax;iy=ay;s.rep=.3}else{s.rep-=dt;if(s.rep<=0){ix=ax;iy=ay;s.rep=.16}}}
  s.pax=ax;s.pay=ay;return[ix,iy]}
const ringOf=(x,y)=>{const d=Math.hypot(x-RWC[0],y-RWC[1]);return d<RCEN+2||d>RRO[0]+22?-1:d>=(RRO[1]+RRI[0])/2?0:d>=(RRO[2]+RRI[1])/2?1:2};
const angOf=(x,y)=>Math.atan2(y-RWC[1],x-RWC[0]);
function inputMirror(s,inp,dt){const Q=s.Q;
  for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;s.cur.on=false;const c=Math.floor((tp.x-GX0)/CW),r=Math.floor((tp.y-GY0)/CW);
    if(c>=0&&c<GC&&r>=0&&r<GR&&mirAt(Q,c,r)>=0)turn(s,mirAt(Q,c,r));else{s.fx.push(["tick",tp.x,tp.y]);snd("tick")}}
  const d=dirs(s,inp,dt);if(d[0]||d[1]){s.cur.on=true;s.cur.c=cl(s.cur.c+d[0],0,GC-1);s.cur.r=cl(s.cur.r+d[1],0,GR-1);snd("tick")}
  if(inp.aTap){s.cur.on=true;const i=mirAt(Q,s.cur.c,s.cur.r);if(i>=0)turn(s,i);else{s.fx.push(["tick",cx(s.cur.c),cy(s.cur.r)]);snd("tick")}}}
function inputRing(s,inp,dt){
  for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;const i=ringOf(tp.x,tp.y);s.dr=i>=0?{i,a:angOf(tp.x,tp.y),acc:0}:null;if(i>=0)s.sel=i}
  if(s.dr&&inp.down){const q=inp.down;if(Math.hypot(q.x-RWC[0],q.y-RWC[1])>14){const a=angOf(q.x,q.y);let da=a-s.dr.a;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;s.dr.a=a;s.dr.acc+=da;
    for(let k=0;k<4&&Math.abs(s.dr.acc)>=STEP;k++){const dir=s.dr.acc>0?1:-1;s.dr.acc-=dir*STEP;ringStep(s,s.dr.i,dir)}}}
  else if(!inp.down)s.dr=null;
  const d=dirs(s,inp,dt);if(d[0]){s.sel=cl(s.sel+d[0],0,2);snd("tick")}if(d[1])ringStep(s,s.sel,-d[1]);
  if(inp.aTap)ringStep(s,s.sel,1)}
/* a puzzle is solved: the lamp holds, then the next puzzle or the stage outro */
function solved(s){s.ph="solved";s.solT=0;s.fwDone+=s.st<2?s.fw[s.pi]:s.fwR;s.fx.push(["done",0,0]);snd(s.st<2?"lamp":"window")}
function stepSolved(s,dt){s.solT+=dt;
  if(s.st===0||s.st===1){if(s.solT>=1.5){if(s.pz===0){s.pz=1;s.stT=0;loadPz(s)}else{s.ph="out";s.out={k:s.st?"ox":"summa",t:0}}}}
  else if(s.solT>=.5){s.ph="out";s.out={k:"window",t:0}}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="summa"&&o.t>=2.4){goStage(s,1);return}
  if(o.k==="ox"&&o.t>=2.4){goStage(s,2);return}
  if(o.k==="window"){s.lit=Math.min(1,o.t/2.6);if(o.t>=3)return"win"}}

PAINT.game({id:"lights",who:"aquinas",land:"l4",title:"Two Lights, One Window",
  setup:["Faith and reason come from one source, so they can arrive at one place.","Two lights enter here. Watch what happens when you let them both reach the altar."],
  how:"Tap a mirror to turn it. Both beams must pass through the window and meet at the altar.",
  goal:"Turn the mirrors so both lights reach the altar.",
  ctl:"Tap a mirror to turn it; drag a ring to turn it (arrows move, Z turns).",
  stages:["Objection and Reply","Beyond Reason’s Reach","The Rose Window"],
  lines:[null,"Reason can only go so far. Faith goes farther. But where they both reach, they agree.","Now the great window itself. Turn it until both lights pass through."],
  win:"Faith and reason, meeting in the same place. They always could.",
  walk:["Take the Summa. Every question in it starts with the best objection I could find.","Take the ox. My classmates called me the dumb ox. My teacher said its bellowing would fill the world.","Take the candles. Light them where you need both."],
  fl:["The window is lit.","You turned almost every mirror with a reason.","Two lights, one window, and hardly a wasted turn."],
  flNext:["Think a little before each turn.","Turn a mirror only when you can say why."],
  art:ART,
  init(s){Object.assign(s,{turns:0,steps:0,fwDone:0,fx:[],ver:0,autoT:-9,autoIdle:false});s.fw=PZ.map(q=>fewest(q).best);s.fwR=ringFewest().best;setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    /* input first: taps, the cursor and A (Stages I, II), the ring drag, arrows and A (Stage III) */
    if(s.ph==="play"){if(s.st<2)inputMirror(s,inp,dt);else inputRing(s,inp,dt)}
    anim(s,dt);
    if(s.ph==="play"){const ok=s.st<2?s.R.ok:s.RP.ok;if(ok){s.hold+=dt;if(s.hold>=HOLD)solved(s)}else s.hold=0}
    else if(s.ph==="solved")stepSolved(s,dt);
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  rate(s){const x=xOf(s);return x<=2?3:x<=8?2:1},
  /* auto: turns the mirrors that differ from the searched solution, one tap every .22 s; Stage III uses the arrow keys. Hook: s.autoIdle (does nothing) */
  auto(s,inp){if(s.ph!=="play"||s.out||s.autoIdle||s.t-s.autoT<.22)return;
    if(s.st<2){if(s.solPi!==s.pi){s.solPi=s.pi;s.sol=fewest(s.Q).sol}
      for(let i=0;i<s.sol.length;i++)if(s.bits[i]!==s.sol[i]){s.autoT=s.t;P.autoTap(inp,cx(s.Q.mir[i][0]),cy(s.Q.mir[i][1]));return}}
    else{if(!s.solR)s.solR=ringFewest().sol;
      for(let i=0;i<3;i++)if(s.rot[i]!==s.solR[i]){s.autoT=s.t;if(s.sel!==i){if(s.sel<i)inp.rTap=true;else inp.lTap=true;return}
        const d=(s.solR[i]-s.rot[i]+NSTEP)%NSTEP;if(d<=NSTEP/2)inp.uTap=true;else inp.dTap=true;return}}},
  /* test hooks (the kit) */
  T:{PZ,trace,solve,fewest,ringFewest,ringPass,RO,RST,ringOf,GX0,GY0,CW,RWC,RRO,RRI,cx,cy,loadPz,setStage,xOf,SCRY},

  /* ---------- view ---------- */
  build(s){const V={T:{},pk:-1,pv:[null,null],pver:-1,run:[],wp:[],pose:""};s.V=V;
    V.scene=P.scene({land:"l4",layers:[{key:"back1",depth:1},{key:"back2",depth:1,alpha:0}],fallback:{sky:["#141d3a","#1E2E55"]}});
    V.lay={};for(const L of V.scene.layers)V.lay[L.key]=L;
    if(!P.tex("back1"))V.scene.setLayer("back1",backTex(1));if(!P.tex("back2"))V.scene.setLayer("back2",backTex(2));fit(V);
    V.grade=P.grade&&P.grade("l4");P.vignette&&P.vignette({strength:.4});V.bloomF=P.bloom&&P.bloom({strength:.42});
    V.keyL=P.light({x:230,y:140,r:300,color:AMB,intensity:.24});
    V.dust=P.particles&&P.particles("dust",{x:0,y:60,w:W,h:560,parent:P.over,rate:6});
    V.figs=new PIXI.Container();V.figs.zIndex=50;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    V.aq=!!P.tex("aq");V.thk=P.frames({tex:"aq",cols:4,rows:1,count:4,fps:1,anchor:[.5,.99],clips:{idle:[0,0],gesture:[1,1],nod:[2,2],lookup:[3,3]},style:{kind:"thinker",height:100,palette:{cloak:"#1b1a26",skin:"#E3CDB4",trim:"#EDE6DA"}}},{x:THK[0],y:THK[1],scale:V.aq?AQ_SC:1,parent:V.figs});
    V.shadow=P.shadow&&P.shadow(V.thk.c,{w:46,h:11,alpha:.4});
    V.plate=P.sprite(P.tex("plate")||P.make("lg-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:CAM[0],tx:CAM[0],y:CAM[1],ty:CAM[1],k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,st=s.st,pk=st<2?st*2+s.pz:4;
    if(V.pk!==pk)buildStage(s,V,pk);
    P.camTo(CAM[0],CAM[1]);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    const b2=st===2?(V.old?k:1):0;if(V.lay.back2&&V.lay.back2.node)V.lay.back2.node.alpha=b2;if(V.lay.back1&&V.lay.back1.node)V.lay.back1.node.alpha=1-b2*.999;
    for(const e of s.fx)fxEvent(V,e,rm);s.fx.length=0;
    if(st<2)viewNave(s,V,t,rm);else viewRose(s,V,t,rm);
    /* Aquinas: calm; a gesture when a light reaches, a nod when a stage ends, eyes up at the window in Stage III */
    const o=s.out,pose=st===2&&(s.ph==="solved"||o)||V.bl?"lookup":o&&o.t>.2&&o.t<2.2?"nod":s.gest>0?"gesture":"idle";
    if(V.pose!==pose){V.pose=pose;V.thk.play(pose)}
    const tp=st===2?THK3:THK;V.thk.c.position.set(tp[0],tp[1]);V.thk.face(1);
    V.keyL.set({intensity:.2+.12*(s.lit||0),r:300});
    if(V.dust)V.dust.set({rate:rm?3:6})},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
function fit(V){for(const L of V.scene.layers){const n=L.node;if(!n)continue;const c=L.key==="back2"?COV2:COV1;n.width=c[0];n.height=c[1];n.x=c[2];n.y=c[3]}}
/* atlas sprite (game size = rect / 2) or a code-painted stand-in */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex("atl",r):null;if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const r=R[n]||[0,0,80,80];return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:o.w||r[2]/2,h:o.h||r[3]/2,parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint})}
const mixC=(a,b,k)=>{const r=lerp(a>>16&255,b>>16&255,k),g=lerp(a>>8&255,b>>8&255,k),bl=lerp(a&255,b&255,k);return(r<<16)|(g<<8)|bl|0};
const TCORE=TINT.map(c=>mixC(c,0xFFFFFF,.6));
function lampSpr(V,C,x,y,O){const sp=spr(V,"lamp",{x,y,ax:.5,ay:1,parent:C,z:14,w:LAMPS[0],h:LAMPS[1]});const li=P.light({x,y:y-LAMPS[1]+6,r:70,color:0xFFC870,intensity:0,flicker:.3});V.ext.push(li);return{sp,li,x,y:y-LAMPS[1]+3}}
/* a stage's objects, built once when the puzzle changes; the old container fades out */
function buildStage(s,V,pk){if(V.old)V.old.destroy({children:true});V.old=V.stg;V.pk=pk;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
  if(V.ext)for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];const O=V.o={};V.pver=-1;
  if(s.st<2)buildNave(s,V,C,O);else buildRose(s,V,C,O)}
function buildNave(s,V,C,O){const Q=s.Q;O.grid=new PIXI.Graphics();O.grid.zIndex=1;C.addChild(O.grid);drawGrid(O.grid,Q);
  O.pane=(Q.pane||[]).map(p=>spr(V,"pane",{x:cx(p[0]),y:cy(p[1]),parent:C,z:3,tint:TINT[2+p[2]]}));
  if(Q.stage===2)O.scr=spr(V,"screen",{x:180,y:SCRY,parent:C,z:5,w:SCRS[0],h:SCRS[1]});
  if(Q.blk){const x=cx(Q.blk[0]),y=cy(Q.blk[1]);O.blk=spr(V,"block",{x,y,parent:C,z:4,w:R.block[2]/2,h:R.block[3]/2});O.blkL=spr(V,"blockLit",{x,y,parent:C,z:4,w:R.blockLit[2]/2,h:R.blockLit[3]/2,alpha:0});
    O.q=new PIXI.Text({text:"?",style:{fontFamily:"Georgia, 'Times New Roman', serif",fontSize:24,fill:0xE8ECFA,stroke:{color:LEAD,width:4,join:"round"}}});O.q.anchor.set(.5);O.q.resolution=2;O.q.position.set(x,y-2);O.q.zIndex=6;O.q.alpha=0;C.addChild(O.q);
    O.blkG=P.light({x,y,r:50,color:GOLD,intensity:0});V.ext.push(O.blkG)}
  O.bm=new PIXI.Graphics();O.bm.zIndex=8;O.bm.blendMode="add";C.addChild(O.bm);
  O.mir=Q.mir.map(m=>{const q=spr(V,"mirror",{x:cx(m[0]),y:cy(m[1]),ax:.5,ay:MIRC,parent:C,z:12});q.bs=q.scale.y;return q});
  O.src=new PIXI.Graphics();O.src.zIndex=2;C.addChild(O.src);O.sL=[0,1].map(w=>{const l=P.light({x:w?W-6:6,y:cy(w?Q.s:Q.g),r:46,color:TINT[w],intensity:.5});V.ext.push(l);return l});
  if(Q.stage===1)O.lamp=[lampSpr(V,C,cx(ALTC[0]),cy(ALTC[1])+16+ALT_DY,O)];
  else O.lamp=[lampSpr(V,C,cx(Q.L[0]),cy(Q.L[1])+16,O),lampSpr(V,C,cx(Q.U[0]),cy(Q.U[1])+16,O)];
  O.flm=new PIXI.Graphics();O.flm.zIndex=16;C.addChild(O.flm);
  O.cur=new PIXI.Graphics();O.cur.zIndex=60;C.addChild(O.cur);
  O.summa=spr(V,"summa",{x:SUMMA[0],y:SUMMA[1],ax:.5,ay:1,parent:C,z:15,alpha:0});O.ox=spr(V,"ox",{x:OX[0],y:OX[1],ax:.5,ay:1,parent:C,z:15,alpha:0});
  O.sl=P.light({x:SUMMA[0],y:SUMMA[1]-18,r:50,color:GOLD,intensity:0});V.ext.push(O.sl)}
function drawGrid(g,Q){for(let r=0;r<GR;r++)for(let c=0;c<GC;c++){if((r+c)%2)g.rect(GX0+c*CW,GY0+r*CW,CW,CW).fill({color:0xFFFFFF,alpha:.035})}
  for(let i=0;i<=GC;i++)g.moveTo(GX0+i*CW,GY0).lineTo(GX0+i*CW,GY0+GR*CW);for(let i=0;i<=GR;i++)g.moveTo(GX0,GY0+i*CW).lineTo(GX0+GC*CW,GY0+i*CW);
  g.stroke({width:1,color:0xAFC0E8,alpha:.1});
  for(const w of Q.wall||[]){const x=GX0+w[0]*CW+4,y=GY0+w[1]*CW+4;g.roundRect(x,y,CW-8,CW-8,6).fill({color:0x2A3354});g.roundRect(x,y,CW-8,CW-8,6).stroke({width:2,color:LEAD,alpha:.8});g.roundRect(x+3,y+3,CW-14,8,3).fill({color:0x8C9CC8,alpha:.25})}}
/* the point list of one beam: [x, y, tint] for the entry edge, each cell's centre and the end */
function beamPts(Q,bits,t,who){const a=[],mir={};Q.mir.forEach((m,i)=>{mir[m[0]+","+m[1]]=i});
  a.push([who?W+4:-4,cy(who?Q.s:Q.g),who?1:0]);const n=t.cells.length;
  for(let i=0;i<n;i++){const c=t.cells[i],x=cx(c[0]),y=cy(c[1]);
    if(i===n-1&&t.stop==="blk"){const d=DXY[c[2]];a.push([x-d[0]*(CW/2-3),y-d[1]*(CW/2-3),c[3]]);break}
    a.push([x,y,c[3]])}
  const L=a[a.length-1],d=DXY[t.dEnd];
  if(t.stop==="out")a.push([L[0]+d[0]*60,L[1]+d[1]*60,L[2]]);
  else if(t.stop==="wall"){a.push([L[0]+d[0]*(CW/2-3),L[1]+d[1]*(CW/2-3),L[2]])}
  else if(t.stop==="screen")a.push([L[0],SCRY+(t.dEnd===3?SCRH/2-9:-SCRH/2+9),L[2]]);
  return a}
const BW=[[13,.12,0],[6,.34,0],[2.4,.95,1]];
function flushRun(g,run,col){if(run.length>=4)for(const b of BW){g.moveTo(run[0],run[1]);for(let j=2;j<run.length;j+=2)g.lineTo(run[j],run[j+1]);g.stroke({width:b[0],color:b[2]?TCORE[col]:TINT[col],alpha:b[1],cap:"round",join:"round"})}run.length=0}
/* draw a beam (points from beamPts) up to n vertices: a wide soft stroke, a mid stroke and a bright core, one run for each colour */
function drawBeam(g,run,pts,n,who){const o=who?2.2:-2.2;run.length=0;let col=-1;const m=Math.min(pts.length,Math.floor(n)+1);
  for(let i=0;i<m;i++){const p=pts[i];if(col>=0&&p[2]!==col){const q=pts[i-1],mx=(q[0]+p[0])/2+o,my=(q[1]+p[1])/2+o;run.push(mx,my);flushRun(g,run,col);run.push(mx,my)}col=p[2];run.push(p[0]+o,p[1]+o)}
  if(m>0&&m<pts.length){const q=pts[m-1],p=pts[m],f=n-Math.floor(n);run.push(lerp(q[0],p[0],f)+o,lerp(q[1],p[1],f)+o)}
  flushRun(g,run,col<0?0:col)}
function viewNave(s,V,t,rm){const O=V.o,Q=s.Q,R=s.R,g=O.bm,ph=s.hold/HOLD;
  if(V.pver!==s.ver){V.pver=s.ver;V.pv[0]=beamPts(Q,s.bits,R.g,0);V.pv[1]=beamPts(Q,s.bits,R.s,1)}
  g.clear();drawBeam(g,V.run,V.pv[0],s.bl[0],0);drawBeam(g,V.run,V.pv[1],s.bl[1],1);
  /* beam ends: a soft spark where a beam stops (the screen, the block) */
  for(let w=0;w<2;w++){const tr=w?R.s:R.g,p=V.pv[w];if(!p||s.bl[w]<p.length-1)continue;const e=p[p.length-1],big=tr.stop==="screen"||tr.stop==="blk";
    if(big||tr.stop==="wall"){const a=(big?.55:.25)*(rm?1:.8+.2*Math.sin(t/260+w));g.circle(e[0],e[1],big?9:5).fill({color:TINT[w],alpha:a});g.circle(e[0],e[1],big?3.5:2).fill({color:TCORE[w],alpha:.9})}}
  /* panes: a coloured halo where a beam crosses */
  for(let i=0;i<(Q.pane||[]).length;i++){const p=Q.pane[i];let lit=-1;for(let w=0;w<2;w++){const tr=w?R.s:R.g;if(tr.reach[p[0]+","+p[1]]&&s.bl[w]>1)lit=w}
    O.pane[i].alpha=.82+(lit>=0?.18:0);if(lit>=0)g.circle(cx(p[0]),cy(p[1]),16).fill({color:TINT[2+p[2]],alpha:.28})}
  /* mirrors turn a quarter: the painted "/" mirror flips to "\" (a flip about the vertical axis, so the stand stays down); a small pop on a turn */
  for(let i=0;i<O.mir.length;i++){const m=O.mir[i],pop=1+.14*Math.sin(Math.PI*(1-s.ms[i]))*(s.ms[i]>0?1:0);m.rotation=0;m.scale.set(m.bs*pop*Math.cos(2*s.ma[i]),m.bs*pop)}
  /* the block: grey; "?" when one beam is stopped by it; light when both strike it */
  if(O.blk){O.blkL.alpha=s.bo;O.blk.alpha=1-s.bo;O.q.alpha=R.blkOne?1:0;O.blkG.set({intensity:.55*s.bo+(R.blkOne?.18:0)})}
  /* lamps */
  O.flm.clear();const fl=[s.lampT[0],s.lampT[1]];
  for(let i=0;i<O.lamp.length;i++){const L=O.lamp[i],a=fl[i],cl2=Q.stage===2&&i===0&&R.lower==="clash",fk=cl2&&!rm?.55+.35*Math.sin(t/70)*Math.sin(t/113):1;
    L.li.set({x:L.x,y:L.y,intensity:(a*.75+(cl2?.2:0))*fk,color:cl2?0xFFB8A0:0xFFC870});
    if(a>.02||cl2){const h=3+6*Math.max(a,cl2?.35:0)*(cl2&&!rm?.7+.3*Math.sin(t/90):1);O.flm.ellipse(L.x,L.y+4,2.6+a*1.6,h).fill({color:cl2?0xFFD0B0:0xFFF2C8,alpha:.95});O.flm.ellipse(L.x,L.y+5,1.5,h*.6).fill({color:0xFFFFFF,alpha:.8})}
    if(Q.stage===2&&i===0&&(R.g.reach[Q.L+""]&&R.s.reach[Q.L+""])){ /* the two beams' tints above the lower lamp: apart when they disagree, one when they agree */
      const tg=R.g.tint[Q.L+""],ts=R.s.tint[Q.L+""],sp=tg===ts?0:9;O.flm.circle(L.x-sp,L.y-18,4.2).fill({color:TINT[tg]});O.flm.circle(L.x+sp,L.y-18,4.2).fill({color:TINT[ts]});O.flm.circle(L.x-sp,L.y-18,4.2).stroke({width:1.5,color:LEAD});O.flm.circle(L.x+sp,L.y-18,4.2).stroke({width:1.5,color:LEAD})}}
  /* the sources: a glowing lens at each edge, and a hold ring on the altar while it is held */
  const sg=O.src;sg.clear();for(let w=0;w<2;w++){const x=w?W-7:7,y=cy(w?Q.s:Q.g);sg.circle(x,y,10).fill({color:LEAD,alpha:.8});sg.circle(x,y,7).fill({color:TINT[w],alpha:.95});sg.circle(x,y,3).fill({color:TCORE[w]})}
  if(ph>0&&s.ph==="play"){const a=Q.stage===1?[cx(ALTC[0]),cy(ALTC[1])+2]:[cx(Q.L[0]),cy(Q.L[1])];sg.moveTo(a[0],a[1]-22).arc(a[0],a[1],22,-Math.PI/2,-Math.PI/2+ph*Math.PI*2).stroke({width:4,color:0xFFE9A8,alpha:.9,cap:"round"})}
  /* the pad cursor */
  const cg=O.cur;cg.clear();if(s.cur.on&&s.ph==="play"){const x=GX0+s.cur.c*CW,y=GY0+s.cur.r*CW;cg.roundRect(x+2,y+2,CW-4,CW-4,6).stroke({width:5,color:LEAD,alpha:.8});cg.roundRect(x+2,y+2,CW-4,CW-4,6).stroke({width:3,color:GOLD,alpha:.95})}
  /* the stage outros show the artifact: the Summa on its lectern (Stage I), the stone ox by the screen (Stage II) */
  const o=s.out;O.summa.alpha=0;O.ox.alpha=0;O.sl.set({intensity:0});
  if(o&&o.k==="summa"){const f=eo(Math.min(1,o.t/.9));O.summa.alpha=f;O.summa.y=SUMMA[1]+(rm?0:(1-f)*8);O.sl.set({intensity:.5*f})}
  if(o&&o.k==="ox"){const f=eo(Math.min(1,o.t/.9));O.ox.alpha=f;O.ox.y=OX[1]+(rm?0:(1-f)*8);O.sl.set({x:OX[0],y:OX[1]-16,intensity:.4*f})}}
/* Stage III: the rose window. Rings turn; the openings are glass drawn by code; each beam stops at the first ring that has no opening at its slot */
function buildRose(s,V,C,O){O.ring=["ringA","ringB","ringC"].map((n,i)=>{const q=spr(V,n,{x:RWC[0],y:RWC[1],parent:C,z:3+i,w:RRO[i]*2,h:RRO[i]*2});q.bs=q.scale.x;return q});
  O.wg=new PIXI.Graphics();O.wg.zIndex=2;C.addChild(O.wg);O.bm=new PIXI.Graphics();O.bm.zIndex=8;O.bm.blendMode="add";C.addChild(O.bm);
  O.cl=P.light({x:RWC[0],y:RWC[1],r:90,color:0xFFE3A0,intensity:0});V.ext.push(O.cl);
  O.can=CAND.map(p=>spr(V,"candle",{x:p[0],y:p[1],ax:.5,ay:1,parent:C,z:14,w:CANS[0],h:CANS[1]}));O.cf=new PIXI.Graphics();O.cf.zIndex=16;C.addChild(O.cf);
  O.cL=CAND.map(p=>{const l=P.light({x:p[0],y:p[1]-CANS[1],r:50,color:0xFFC870,intensity:0,flicker:.3});V.ext.push(l);return l});
  O.sel=new PIXI.Graphics();O.sel.zIndex=9;C.addChild(O.sel)}
const RCOL=[0xE8A63A,0xD8607A,0x5A8AE0,0x58B87A];
function wedge(V,g,ri,ro,a0,a1,col,al){const p=[];for(let k=0;k<=4;k++){const a=lerp(a0,a1,k/4);p.push(RWC[0]+Math.cos(a)*ro,RWC[1]+Math.sin(a)*ro)}for(let k=4;k>=0;k--){const a=lerp(a0,a1,k/4);p.push(RWC[0]+Math.cos(a)*ri,RWC[1]+Math.sin(a)*ri)}g.poly(p).fill({color:col,alpha:al})}
function viewRose(s,V,t,rm){const O=V.o,RP=s.RP,g=O.wg,bg=O.bm;
  for(let i=0;i<3;i++){const sp=O.ring[i],ro=RRO[i],q=s.sq[i];sp.rotation=s.rv[i]*STEP;sp.scale.set(sp.bs*(1+.025*q))}
  g.clear();bg.clear();
  g.circle(RWC[0],RWC[1],BAY[0][1]+5).fill({color:0x070B1C,alpha:.97});g.circle(RWC[0],RWC[1],BAY[2][0]-3).cut(); /* a dark pane behind the rings: closed bays stay dark glass */
  const lit=s.lit,nl=Math.floor(lit*48+.001);
  for(let i=0;i<3;i++){const ro=BAY[i][1]+1,ri=BAY[i][0]-1;
    if(lit>0){for(let sl=0;sl<NSTEP;sl++){const idx=i*NSTEP+sl;if(idx>nl)continue;const a=(sl+s.rv[i])*STEP-Math.PI/2;const f=Math.min(1,(nl-idx+1)/3);wedge(V,g,ri,ro,a-STEP*.5,a+STEP*.5,RCOL[(sl+i)%4],.9*f)}}
    else for(const o of RO[i]){const a=(o+s.rv[i])*STEP-Math.PI/2,slot=((o+s.rot[i])%NSTEP),lg=slot===GOLDS&&RP.gi>i,ls=slot===SILVS&&RP.si>i,on=lg||ls;
      wedge(V,g,ri,ro,a-STEP*.5,a+STEP*.5,RCOL[i],on?1:.72)}}
  /* the beams */
  const gx=RWC[0],gy=RWC[1],ge=RP.gi<3?gy-RRO[RP.gi]:gy,se=RP.si<3?gx-RRO[RP.si]:gx;
  for(const [w,w0,x0,y0,x1,y1] of [[0,2.2,gx-2.2,44,gx-2.2,ge],[1,-2.2,-4,gy+2.2,se,gy+2.2]]){if(y1-y0<1&&x1-x0<1)continue;
    for(const [wd,al,c] of [[13,.12,TINT[w]],[6,.34,TINT[w]],[2.4,.95,TCORE[w]]]){bg.moveTo(x0,y0).lineTo(x1,y1).stroke({width:wd,color:c,alpha:al,cap:"round"})}
    const blocked=w?RP.si<3:RP.gi<3;if(blocked){bg.circle(x1,y1,9).fill({color:TINT[w],alpha:.5*(rm?1:.8+.2*Math.sin(t/260+w))});bg.circle(x1,y1,3.5).fill({color:TCORE[w],alpha:.9})}}
  /* the centre: a rosette that glows when both lights arrive */
  const cen=s.cen;O.cl.set({intensity:.18+.7*cen,r:70+50*cen});if(RP.ok||cen>.05){bg.circle(gx,gy,RCEN*(.6+.4*cen)).fill({color:0xFFE9A8,alpha:.3*cen});bg.circle(gx,gy,9).fill({color:0xFFFFFF,alpha:.55*cen})}
  /* the selected ring (pad): a thin gold circle on its outer edge */
  const sg=O.sel;sg.clear();if(s.ph==="play"){sg.circle(gx,gy,RRO[s.sel]+2).stroke({width:2,color:GOLD,alpha:.35+(s.dr&&s.dr.i===s.sel?.4:0)});if(s.hold>0)sg.moveTo(gx,gy-RCEN-8).arc(gx,gy,RCEN+8,-Math.PI/2,-Math.PI/2+s.hold/HOLD*Math.PI*2).stroke({width:4,color:0xFFE9A8,alpha:.9,cap:"round"})}
  /* the three candles flare at the end */
  const cf=O.cf;cf.clear();const f=s.out&&s.out.k==="window"?eo(Math.min(1,Math.max(0,(s.out.t-1.6)/1)))|| 0:(s.st===2&&s.won?1:0);
  for(let i=0;i<3;i++){const p=CAND[i],a=(V.bl?1:f),fl=rm?1:1+.12*Math.sin(t/90+i*2);O.cL[i].set({x:p[0],y:p[1]-CANS[1]-4,intensity:.85*a});
    if(a>.02){cf.ellipse(p[0],p[1]-CANS[1]-3,2.8*fl*(.6+.6*a),8*fl*a+1).fill({color:0xFFF0C0,alpha:.95});cf.ellipse(p[0],p[1]-CANS[1]-2,1.4,4*a+1).fill({color:0xFFFFFF,alpha:.9})}}}
/* events: input feedback (a burst, a pulse and a sound each) */
function fxEvent(V,e,rm){if(!P.burst)return;const k=e[0],x=e[1],y=e[2];
  if(k==="turn"){P.burst(x,y,{preset:"sparks",n:8,color:0xDCE6FF});P.pulse(x,y,{color:0xBFD0F0,r:34,dur:.4})}
  else if(k==="tick"){P.burst(x,y,{preset:"dust",n:4,color:0xAFC0E8});P.pulse(x,y,{color:0x8C9CC8,r:18,dur:.3})}
  else if(k==="reach"){P.burst(x,y,{preset:"sparks",n:12,color:GOLD});P.pulse(x,y,{color:GOLD,r:40,dur:.5})}
  else if(k==="reply"){P.burst(x,y,{preset:"sparks",n:20,color:0xFFE9A8});P.pulse(x,y,{color:0xFFE9A8,r:56,dur:.6})}
  else if(k==="clash"){P.pulse(x,y,{color:0xFF9A8A,r:44,dur:.6});P.burst(x,y,{preset:"dust",n:6,color:0xFFB8A0})}
  else if(k==="halt"){P.burst(x,y,{preset:"sparks",n:8,color:0xC9D6F2});P.pulse(x,y,{color:0xC9D6F2,r:30,dur:.4})}
  else if(k==="lamp"){P.burst(x,y,{preset:"sparks",n:18,color:0xFFE9A8});P.pulse(x,y,{color:0xFFD27A,r:60,dur:.7})}
  else if(k==="ring"){P.burst(x,y,{preset:"dust",n:7,color:0xC8D0E8});P.pulse(x,y,{color:0xB8C4E8,r:30,dur:.35})}
  else if(k==="pass"){P.burst(x,y,{preset:"sparks",n:14,color:0xFFE9A8});P.pulse(x,y,{color:0xFFE9A8,r:50,dur:.6})}
  else if(k==="done"){P.pulse(W/2,GY0+60,{color:GOLD,r:90,dur:.9})}}
/* bloom 3.4 s: the rose window blazes, coloured light pools on the stone, dust turns in the beams, Aquinas stands quietly. 2 lanterns add shafts, 3 add motes. The plate fades in over the last second. */
function bloomView(s,V,k){const fl=s._fl||1,rm=P.rm||!!s.rm;if(s.st!==2)return;
  if(!V.bl){V.bl={pool:[[90,690,0xE8A63A],[180,700,0xD8607A],[270,690,0x5A8AE0],[135,745,0x58B87A],[225,745,0xE8A63A]].map(p=>P.sprite(P.radial("lg-pool",128),{x:p[0],y:p[1],w:150,h:80,parent:P.fx,alpha:0,tint:p[2],blend:"add"}))};
    if(P.particles)V.bl.dust=P.particles("dust",{x:90,y:120,w:180,h:420,parent:P.over,rate:2});
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:180,y:80,angle:0,count:5,length:640,width:70,color:0xFFE3A0,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:30,y:120,w:300,h:460,parent:P.fx,rate:8});
}
  const B=V.bl,a=rm?1:Math.min(1,k*1.6);B.pool.forEach((p,i)=>{p.alpha=.6*a*(rm?1:.85+.15*Math.sin(k*5+i))});
  if(B.dust)B.dust.set({rate:rm?3:14*a});if(B.sh)B.sh.set({alpha:.18*a});
  V.plate.alpha=rm?1:cl((k-(3.4-1)/3.4)/(1/3.4),0,1)}
/* the state's slow parts: mirror turns, beam growth, lamp glow, ring turns (steps change the state; the view only reads it) */
function anim(s,dt){const rm=s.rm;s.gest=Math.max(0,s.gest-dt);
  if(s.st<2){const Q=s.Q,R=s.R;
    for(let i=0;i<s.ma.length;i++){const tg=s.bits[i]?0:Math.PI/2;s.ma[i]=rm?tg:s.ma[i]+(tg-s.ma[i])*Math.min(1,dt*16);s.ms[i]=Math.max(0,s.ms[i]-dt*5)}
    for(let w=0;w<2;w++){const n=(w?R.s:R.g).cells.length+3;s.bl[w]=rm?n:Math.min(n,s.bl[w]+dt*26)}
    s.bo+=((R.open?1:0)-s.bo)*Math.min(1,dt*(rm?60:8));
    let a0,a1;if(Q.stage===1){a0=R.ok?1:(R.g.reach[Q.A+""]||R.s.reach[Q.A+""]?.28:0);a1=0}else{a0=R.lower==="lit"?1:R.lower==="clash"?.5:0;a1=R.upper?1:0}
    const kk=Math.min(1,dt*(rm?60:6));s.lampT[0]+=(a0-s.lampT[0])*kk;s.lampT[1]+=(a1-s.lampT[1])*kk}
  else{for(let i=0;i<3;i++){let d=(s.rot[i]-s.rv[i])%NSTEP;if(d>NSTEP/2)d-=NSTEP;if(d<-NSTEP/2)d+=NSTEP;s.rv[i]=rm?s.rot[i]:s.rv[i]+d*Math.min(1,dt*18);if(Math.abs(s.rot[i]-s.rv[i])<.001)s.rv[i]=s.rot[i];s.sq[i]=Math.max(0,s.sq[i]-dt*5)}
    s.cen+=((s.RP.ok?1:0)-s.cen)*Math.min(1,dt*(rm?60:5))}}

/* ---------- code stand-ins (used only while the paintings are missing) ---------- */
const lgr=(c,x0,y0,x1,y1,a,b)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
function fbTex(n){const r=R[n]||[0,0,80,80],w=r[2],h=r[3];return P.make("lg-fb-"+n,w,h,(c)=>{
  if(n==="mirror"){c.fillStyle="rgba(10,14,32,.45)";c.beginPath();c.ellipse(w/2,h*.74,w*.34,h*.12,0,0,7);c.fill();c.fillStyle=lgr(c,0,h*.6,0,h*.85,"#6a7498","#2c3452");c.beginPath();c.ellipse(w/2,h*.7,w*.3,h*.11,0,0,7);c.fill();
    c.save();c.translate(w/2,h*.46);c.rotate(-Math.PI/4);c.fillStyle="#b88a48";c.fillRect(-w*.36,-5,w*.72,10);c.fillStyle=lgr(c,0,-4,0,4,"#e8f0ff","#8aa0d0");c.fillRect(-w*.34,-3,w*.68,6);c.fillStyle="rgba(255,255,255,.7)";c.fillRect(-w*.3,-2.4,w*.4,1.6);c.restore()}
  else if(n==="block"||n==="blockLit"){const lit=n==="blockLit";c.fillStyle="rgba(10,14,32,.4)";c.beginPath();c.ellipse(w/2,h*.84,w*.4,h*.1,0,0,7);c.fill();
    c.fillStyle=lit?"#e8c878":"#9aa0b4";c.beginPath();c.moveTo(w*.14,h*.34);c.lineTo(w*.5,h*.16);c.lineTo(w*.86,h*.34);c.lineTo(w*.5,h*.52);c.closePath();c.fill();
    c.fillStyle=lit?lgr(c,0,h*.4,0,h*.84,"#d8a850","#a87430"):lgr(c,0,h*.4,0,h*.84,"#767c92","#3e4460");c.beginPath();c.moveTo(w*.14,h*.34);c.lineTo(w*.5,h*.52);c.lineTo(w*.5,h*.84);c.lineTo(w*.14,h*.66);c.closePath();c.fill();
    c.fillStyle=lit?lgr(c,0,h*.4,0,h*.84,"#f0cc80","#c08a40"):lgr(c,0,h*.4,0,h*.84,"#8a90a8","#4a5070");c.beginPath();c.moveTo(w*.86,h*.34);c.lineTo(w*.5,h*.52);c.lineTo(w*.5,h*.84);c.lineTo(w*.86,h*.66);c.closePath();c.fill();
    if(lit){c.strokeStyle="#fff4c8";c.lineWidth=3;c.beginPath();c.moveTo(w*.5,h*.52);c.lineTo(w*.44,h*.7);c.moveTo(w*.5,h*.52);c.lineTo(w*.6,h*.66);c.moveTo(w*.3,h*.4);c.lineTo(w*.4,h*.34);c.stroke();const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w*.5);g.addColorStop(0,"rgba(255,230,160,.55)");g.addColorStop(1,"rgba(255,230,160,0)");c.fillStyle=g;c.fillRect(0,0,w,h)}
    else{c.strokeStyle="rgba(30,36,60,.5)";c.lineWidth=2;c.strokeRect(w*.36,h*.3,w*.28,h*.14)}}
  else if(n==="pane"){c.fillStyle="rgba(10,14,32,.4)";c.beginPath();c.ellipse(w/2,h*.84,w*.4,h*.09,0,0,7);c.fill();c.fillStyle="#4a4a58";c.fillRect(w*.12,h*.12,w*.76,h*.72);c.fillStyle=lgr(c,0,0,w,h,"#f4f8ff","#c8d4ea");c.fillRect(w*.2,h*.2,w*.6,h*.56);c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=3;c.beginPath();c.moveTo(w*.28,h*.64);c.lineTo(w*.5,h*.28);c.stroke()}
  else if(n==="lamp"){c.fillStyle="rgba(10,14,32,.4)";c.beginPath();c.ellipse(w/2,h*.95,w*.3,h*.04,0,0,7);c.fill();c.fillStyle=lgr(c,0,0,w,0,"#7a5628","#c89a50");c.fillRect(w*.44,h*.3,w*.12,h*.62);c.beginPath();c.ellipse(w/2,h*.92,w*.26,h*.05,0,0,7);c.fill();
    c.fillStyle=lgr(c,0,h*.04,0,h*.3,"rgba(230,240,255,.55)","rgba(160,180,220,.35)");c.beginPath();c.moveTo(w*.26,h*.06);c.lineTo(w*.74,h*.06);c.lineTo(w*.62,h*.3);c.lineTo(w*.38,h*.3);c.closePath();c.fill();c.strokeStyle="#c89a50";c.lineWidth=2.5;c.stroke()}
  else if(n==="candle"){c.fillStyle=lgr(c,0,0,w,0,"#e8dcc0","#fff6dc");c.fillRect(w*.3,h*.22,w*.4,h*.6);c.fillStyle="#b88a48";c.fillRect(w*.1,h*.8,w*.8,h*.14);c.fillStyle="#333";c.fillRect(w*.47,h*.14,w*.06,h*.1)}
  else if(n==="summa"){c.fillStyle="#6a4a2a";c.beginPath();c.moveTo(w*.3,h*.9);c.lineTo(w*.7,h*.9);c.lineTo(w*.62,h*.5);c.lineTo(w*.38,h*.5);c.closePath();c.fill();
    c.fillStyle="#f0e4c4";c.beginPath();c.moveTo(w*.08,h*.5);c.lineTo(w*.5,h*.4);c.lineTo(w*.5,h*.72);c.lineTo(w*.08,h*.62);c.closePath();c.fill();c.beginPath();c.moveTo(w*.92,h*.5);c.lineTo(w*.5,h*.4);c.lineTo(w*.5,h*.72);c.lineTo(w*.92,h*.62);c.closePath();c.fillStyle="#f8eed2";c.fill();
    c.strokeStyle="rgba(70,50,40,.5)";c.lineWidth=1.6;for(let i=0;i<4;i++){c.beginPath();c.moveTo(w*.14,h*(.52+i*.03));c.lineTo(w*.46,h*(.46+i*.03));c.stroke()}}
  else if(n==="ox"){c.fillStyle="rgba(10,14,32,.4)";c.beginPath();c.ellipse(w/2,h*.92,w*.4,h*.06,0,0,7);c.fill();c.fillStyle=lgr(c,0,h*.2,0,h*.9,"#c8ccd8","#7e8498");c.beginPath();c.ellipse(w*.46,h*.52,w*.3,h*.26,0,0,7);c.fill();c.fillRect(w*.24,h*.62,w*.07,h*.3);c.fillRect(w*.58,h*.62,w*.07,h*.3);
    c.beginPath();c.ellipse(w*.78,h*.44,w*.14,h*.16,0,0,7);c.fill();c.fillStyle="#e0e4ee";c.beginPath();c.moveTo(w*.74,h*.32);c.lineTo(w*.7,h*.16);c.lineTo(w*.8,h*.28);c.closePath();c.fill();c.fillStyle="#3e4460";c.fillRect(w*.84,h*.42,3,3)}
  else if(n==="screen"){c.fillStyle=lgr(c,0,0,0,h,"#c8c0b0","#8a8478");c.fillRect(0,h*.1,w,h*.8);c.fillStyle="rgba(255,255,255,.35)";c.fillRect(0,h*.1,w,5);
    for(let i=0;i<14;i++){const x=w*(i+.5)/14;c.fillStyle="#1a2036";c.beginPath();c.moveTo(x,h*.24);c.lineTo(x+w*.026,h*.5);c.lineTo(x,h*.76);c.lineTo(x-w*.026,h*.5);c.closePath();c.fill()}}
  else if(/ring/.test(n)){const R0=w/2,ri=n==="ringA"?108*2:n==="ringB"?72*2:38*2,m=w/2;c.translate(m,m);const g=c.createRadialGradient(0,0,ri,0,0,R0);g.addColorStop(0,"#26325a");g.addColorStop(.5,"#3a4a7c");g.addColorStop(1,"#1a2244");c.fillStyle=g;c.beginPath();c.arc(0,0,R0-2,0,7);c.arc(0,0,ri,0,7,true);c.fill("evenodd");
    c.strokeStyle="#b88a48";c.lineWidth=5;c.beginPath();c.arc(0,0,R0-4,0,7);c.stroke();c.beginPath();c.arc(0,0,ri+2,0,7);c.stroke();
    for(let i=0;i<NSTEP;i++){const a=(i+.5)*STEP-Math.PI/2;c.strokeStyle="rgba(10,14,32,.6)";c.lineWidth=3;c.beginPath();c.moveTo(Math.cos(a-STEP/2)*(ri+4),Math.sin(a-STEP/2)*(ri+4));c.lineTo(Math.cos(a-STEP/2)*(R0-6),Math.sin(a-STEP/2)*(R0-6));c.stroke();
      c.fillStyle="rgba(184,138,72,.5)";c.beginPath();c.arc(Math.cos(a)*(ri+R0)/2,Math.sin(a)*(ri+R0)/2,Math.max(3,(R0-ri)*.07),0,7);c.fill()}}
  else{c.fillStyle="#888";c.fillRect(0,0,w,h)}})}
/* the two back paintings: cover 468 x 832 units, drawn at .75 px per unit */
function backTex(n){const K=.75,CWd=468,CHt=832;return P.make("lg-back"+n,Math.round(CWd*K),Math.round(CHt*K),(c,w,h)=>{
  const X=x=>(x+54)*K,Y=y=>(y+26)*K,S=v=>v*K;
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#0f1630");sky.addColorStop(1,"#1a2547");c.fillStyle=sky;c.fillRect(0,0,w,h);
  const pointed=(x0,x1,yt,yb,fill)=>{const rr=(x1-x0)/2,mx=(x0+x1)/2;c.beginPath();c.moveTo(X(x0),Y(yb));c.lineTo(X(x0),Y(yt+rr));c.quadraticCurveTo(X(x0),Y(yt+rr*.2),X(mx),Y(yt));c.quadraticCurveTo(X(x1),Y(yt+rr*.2),X(x1),Y(yt+rr));c.lineTo(X(x1),Y(yb));c.closePath();c.fillStyle=fill;c.fill()};
  const col=(x,w2)=>{c.fillStyle=lgr(c,X(x-w2),0,X(x+w2),0,"#232c50","#4a5888");c.fillRect(X(x-w2),Y(150),S(w2*2),h);c.fillStyle="rgba(224,160,64,.18)";c.fillRect(X(x+(x<180?w2*.4:-w2*.9)),Y(150),S(w2*.5),h)};
  if(n===1){
    c.fillStyle=lgr(c,0,Y(-26),0,Y(196),"#141d3a","#27335e");c.fillRect(0,0,w,Y(196));
    for(const x of [70,180,290]){pointed(x-28,x+28,54,188,"#e0a040");pointed(x-24,x+24,60,188,lgr(c,0,Y(60),0,Y(188),"#3a5a9a","#1c2c5a"))}
    c.fillStyle=lgr(c,0,Y(196),0,Y(250),"#3a4570","#2a3458");c.fillRect(0,Y(196),w,S(54));c.fillStyle="rgba(255,255,255,.07)";c.fillRect(0,Y(224),w,S(3));c.fillRect(0,Y(240),w,S(3));
    c.fillStyle="rgba(10,14,32,.5)";c.beginPath();c.ellipse(X(180),Y(248),S(46),S(7),0,0,7);c.fill();
    c.fillStyle=lgr(c,0,Y(226),0,Y(246),"#f0e6cc","#b8a888");c.fillRect(X(145),Y(226),S(70),S(20));c.fillStyle="#b88a48";c.fillRect(X(145),Y(244),S(70),S(3));
    const fl=c.createLinearGradient(0,Y(250),0,h);fl.addColorStop(0,"#2c3a64");fl.addColorStop(1,"#18203e");c.fillStyle=fl;c.fillRect(0,Y(250),w,h-Y(250));
    const pool=c.createRadialGradient(X(180),Y(430),0,X(180),Y(430),S(260));pool.addColorStop(0,"rgba(224,160,64,.28)");pool.addColorStop(1,"rgba(224,160,64,0)");c.fillStyle=pool;c.fillRect(0,Y(250),w,h-Y(250));
    col(6,16);col(354,16);col(-6,16);col(366,16);
    c.fillStyle="rgba(10,14,32,.5)";c.fillRect(0,Y(250),w,S(3))}
  else{
    c.fillStyle=lgr(c,0,0,0,Y(520),"#141d3a","#223058");c.fillRect(0,0,w,Y(520));
    c.fillStyle="#26325c";c.beginPath();c.arc(X(180),Y(282),S(166),0,7);c.fill();c.fillStyle="#b88a48";c.beginPath();c.arc(X(180),Y(282),S(160),0,7);c.arc(X(180),Y(282),S(152),0,7,true);c.fill("evenodd");
    const bk=c.createRadialGradient(X(180),Y(282),S(30),X(180),Y(282),S(150));bk.addColorStop(0,"#1a2244");bk.addColorStop(1,"#0c1228");c.fillStyle=bk;c.beginPath();c.arc(X(180),Y(282),S(150),0,7);c.fill();
    const ro=c.createRadialGradient(X(180),Y(282),0,X(180),Y(282),S(36));ro.addColorStop(0,"#e0a040");ro.addColorStop(1,"#7a5028");c.fillStyle=ro;c.beginPath();c.arc(X(180),Y(282),S(36),0,7);c.fill();c.strokeStyle="#2a1a10";c.lineWidth=2;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(X(180),Y(282));c.lineTo(X(180+Math.cos(a)*36),Y(282+Math.sin(a)*36));c.stroke()}
    col(6,16);col(354,16);
    c.fillStyle=lgr(c,0,Y(520),0,h,"#26325c","#141c38");c.fillRect(0,Y(520),w,h-Y(520));c.fillStyle="rgba(10,14,32,.5)";c.fillRect(0,Y(520),w,S(4));
    c.fillStyle="rgba(10,14,32,.5)";c.beginPath();c.ellipse(X(180),Y(590),S(76),S(8),0,0,7);c.fill();c.fillStyle=lgr(c,0,Y(540),0,Y(588),"#eee4ca","#b4a484");c.fillRect(X(115),Y(540),S(130),S(48));c.fillStyle="#b88a48";c.fillRect(X(115),Y(540),S(130),S(4));c.fillRect(X(115),Y(585),S(130),S(3));
    const pool=c.createRadialGradient(X(180),Y(430),0,X(180),Y(430),S(240));pool.addColorStop(0,"rgba(224,160,64,.16)");pool.addColorStop(1,"rgba(224,160,64,0)");c.fillStyle=pool;c.fillRect(0,0,w,h)}
  const vg=c.createRadialGradient(w/2,h*.45,h*.3,w/2,h*.5,h*.75);vg.addColorStop(0,"rgba(8,10,24,0)");vg.addColorStop(1,"rgba(8,10,24,.5)");c.fillStyle=vg;c.fillRect(0,0,w,h)})}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#1a2547");g.addColorStop(.5,"#2a3560");g.addColorStop(1,"#141a34");c.fillStyle=g;c.fillRect(0,0,w,h);
  const cx0=w/2,cy0=h*.3,rr=w*.4;for(let i=0;i<24;i++){const a=i/24*Math.PI*2;c.fillStyle=["#e8a63a","#d8607a","#5a8ae0","#58b87a"][i%4];c.beginPath();c.moveTo(cx0,cy0);c.arc(cx0,cy0,rr,a,a+Math.PI*2/24*.9);c.closePath();c.fill()}
  c.strokeStyle="rgba(255,226,150,.9)";c.lineWidth=2;c.beginPath();c.moveTo(cx0,0);c.lineTo(cx0,h*.76);c.moveTo(0,cy0);c.lineTo(cx0,h*.76);c.stroke();
  c.fillStyle="#e8dcc0";c.fillRect(w*.3,h*.76,w*.4,h*.05);for(const x of [.4,.5,.6]){c.fillStyle="#fff2c0";c.fillRect(w*x-1,h*.72,2,h*.04);c.fillStyle="#ffd27a";c.beginPath();c.arc(w*x,h*.715,2.4,0,7);c.fill()}}
})();
