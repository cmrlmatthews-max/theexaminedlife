/* The Shared Table (shared): Confucius, Level III. Plan 6, brief C.18 of examined-life-build-plan-6.md.
   Fixed camera (180,390), tight cover 468 x 832 (FRAMES-l1.md). World units = screen units (360 x 780). One hall for all three stages.
   Stage I: drag six people to seats (the seat of honour takes the eldest waiting: a younger one bows back, order++), pour tea then rice, eldest first
   (pouring past an empty higher cup: the pot comes back, order++). Serve yourself last: the family then serves you (ret++). Slips and a saying. The Analects.
   Stage II: a guest; the door (tap) lets a draft onto two seats, the brazier (drag to the window) smokes one. Hold a person over a seat: an inset shows
   how you would feel there. Seating anyone but you in a bad seat: imposing++. Tea, then the harmony: tap your zither only in the rests (clash: phrase again). A Zither.
   Stage III: offerings onto gold outlines, incense to the burner, eight take places (elders at the head, guests in honour, you last), rice in order. An Ancestral Tablet.
   Mash guard: drops snap only to valid spots; a drop on nothing returns the piece; a zither tap counts once per rest.
   Art handoff: tools/kits/p52/shared.art.md. Stand-ins are painted in code (fbTex, paintBack, paintPlate). */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back:"7089ce21a0f668c8ed4e5297771b3829.webp",s1:"e9fd906f6abf8f80e42cbc8bbabfbd71.webp",s2:"14af7aa7f405e19dc3b568a7d072f3cb.webp",ppl:"c9a790afdbaf5eee0211d2e1a00dd7eb.webp",sit:"aef2f0587d4928b0eab10ccd4b56a0c3.webp",plate:"67a2036792ccbfcf84d60f194deda7ce.webp"}; /* back (1280 x 2293, one layer), s1 (12 main props, 1992 x 260), s2 (8 small props, 588 x 112), ppl (people sheet 4 x 3 cells of 160 x 200 px), sit (the shared Wanderer sit pose, cut at the lap, 128 x 156), plate */
/* ---- constants (design units 360 x 780; atlas rects R = [sheet,x,y,w,h] in px; game sizes SZ in units, so the art scale does not matter) ---- */
const COVER=[468,832,-54,-26],CAM=[180,390],BACKY=-52; /* tight cover: node width, height, x, y; fixed camera; the painted back is shifted up 26 (the painting hangs low), so a unit y is fy*832-52 */
const THUMB=660,LIFT=18,PADV=170; /* taps below this y are the thumb zone; a held piece rides this far above the finger; cursor speed (units/s) */
const WALL=379,FLOOR=431; /* painted wall base line (measured: fy .517 of the image) and the floor start under the dark skirting (fy .581); stand-in back uses the same lines */
const TABLE=[180,438,344,70],LAP=474; /* table: centre x, top y, w, h; seated people are cut at this line (the table hides below y 438) */
const BENCH=[180,584,344,42],BLAP=602; /* bench: centre x, top y, w, h; people on the bench are cut at BLAP */
const SP={6:52,7:46,8:40},BP={6:54,7:48,8:42}; /* seat pitch and bench pitch by number of people */
const DOOR=[322,410,58.9,88],DZ=[286,312,352,392]; /* door feet x,y, w, h; tap zone x0,y0,x1,y1 (above the seated heads, so a tap on a head still picks the person) */
const BRZ0=[250,410],BRZW=[116,410,48],SMOKE=4; /* brazier start (feet), the window spot (feet) with its drop radius, the seat the smoke reaches (Stage II) */
const CON=[40,408],SRC=[180,566],ZIT=[180,596]; /* Confucius feet; tea pot / rice tub rest; the player's zither (Stage II) */
const ALTAR=[246,402],TABLET=[246,322],BURN=[246,396,34]; /* the altar stands before the plain screen panel (x 180 to 297) */ /* altar feet, tablet base, burner centre and drop radius */
const OSP=[[186,307],[218,307],[274,307],[306,307]],ORAD=28; /* offering spots on the altar (candles, tea, rice, oranges) and drop radius */
const TRAY=[[52,568],[116,568],[180,568],[244,568],[308,568]]; /* offering tray: candles, tea, rice, oranges, incense */
const LANT=[[39,93],[181,86],[324,92]],WIN=[115,293]; /* painted lantern glows; window centre */ /* painted hanging lanterns (lights); window centre (lanterns rise past it) */
const SZ={table:[344,46.7],bench:[344,57.6],altar:[150,88.9],tablet:[34,60.8],zither:[120,25.5],doorO:[58.9,88],doorS:[56.4,88],brazier:[44,37.7],pot:[36,24.6],tub:[38,30.3],cup:[17.2,16],bowl:[19.3,15],
  cushion:[24.8,16],candles:[26,30],oranges:[30,21.1],incense:[10.8,36],burner:[24.7,24],flute:[28,28.8],clapper:[22,23.9],slips:[36,29.7],fill:[14,6]}; /* game size of each sprite */
const R={table:["s1",1299,2,688,93],bench:["s1",609,2,688,115],altar:["s1",2,2,300,178],tablet:["s1",539,2,68,122],zither:["s1",320,182,240,51],doorO:["s1",304,2,118,176],doorS:["s1",424,2,113,176],brazier:["s1",2,182,88,75],pot:["s1",562,182,72,49],tub:["s1",163,182,76,61],cup:["s1",92,182,69,64],bowl:["s1",241,182,77,60],
  incense:["s2",2,2,32,108],candles:["s2",36,2,78,90],flute:["s2",116,2,84,86],burner:["s2",202,2,74,72],clapper:["s2",278,2,66,72],oranges:["s2",346,2,90,63],slips:["s2",438,2,72,59],cushion:["s2",512,2,74,48]}; /* atlas rects [sheet,x,y,w,h] px of sheets s1 and s2 (props cut at 2x to 4x of their game size); "fill" has no art (drawn in code) */
const PCELL=[160,200],PSC=.5,SIT=[64,78],SITD=0; /* people cell px (feet / lap cut at the bottom centre), cell px -> units, Wanderer sit pose size (cut at the lap) and how far its bottom hangs below the lap line */
const BEAT=.5,LAT=.15,NPH=4,GAPT=.5,RETT=1.2; /* harmony beat (s), tap latency allowance, phrases, gap, wait before the family serves you */
const TRK=[56,548,35.4]; /* harmony track: first dot x, y, pitch */
const PAT=[{g:[0,4],c:[2,6],m:[]},{g:[0,3,6],c:[1,5],m:[]},{g:[0,3],c:[2,5],m:[1,6]},{g:[0,2,5],c:[1,4],m:[7]}]; /* who plays on which beat; the other beats are rests */
const OC=PAT.map(p=>{const a=[0,0,0,0,0,0,0,0];p.g.forEach(b=>a[b]|=1);p.c.forEach(b=>a[b]|=2);p.m.forEach(b=>a[b]|=4);return a});
const IC=[0xF5C66A,0x9FC4E8,0xFF9AAE],BACKT=.8,BT=3.2;
const GOLD=0xF5C66A,LEAD=0x100B15,JADE=0x4F7E3E;
const PE={gm:{n:"Grandmother",rk:1,c:0,k:"f",h:80,rb:"#7A4A6C",hr:"#E6E2DA",st:"bun"},gf:{n:"Grandfather",rk:0,c:1,k:"f",h:82,rb:"#A8543A",hr:"#ECE8E0",st:"beard"},
  fa:{n:"Father",rk:2,c:2,k:"f",h:86,rb:"#C79A4B",hr:"#1A1620",st:"knot"},mo:{n:"Mother",rk:3,c:3,k:"f",h:82,rb:"#6C86B0",hr:"#2A2028",st:"bun"},
  ch:{n:"Child",rk:4,c:4,k:"f",h:62,rb:"#E9DEC4",hr:"#1A1620",st:"knot"},gu:{n:"Guest",rk:50,c:5,k:"g",h:86,rb:"#3A4A7A",hr:"#2A2020",st:"cap"},
  ca:{n:"Cousin",rk:50,c:6,k:"g",h:80,rb:"#8A6A3A",hr:"#1A1620",st:"knot"},cb:{n:"Cousin",rk:50,c:7,k:"g",h:78,rb:"#D9B8A4",hr:"#2A1A20",st:"bun"},
  me:{n:"You",rk:5,c:-1,k:"y",h:84,rb:"#5A5A6A",hr:"#3C3A46",st:"hood"}};
const LS=[["mo","gf","me","ch","fa","gm"],["ch","gu","gm","mo","me","fa","gf"],["cb","fa","me","gm","ca","ch","mo","gf"]]; /* bench order of each stage */
const ORD=[["gf","gm","fa","mo","ch","me"],["gu","gf","gm","fa","mo","ch","me"],["ca","cb","gf","gm","fa","mo","ch","me"]]; /* pouring order (you last) */
const SEATT=[["h","","","","",""],["h","g","","","","",""],["h","h","g","g","","","",""]]; /* h = seat of honour (eldest waiting), g = guest seat */
const AO=["gf","gm","gu","ca","cb","fa","mo","ch","me"]; /* the order auto seats people in */
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const snd=n=>{if(typeof sfx==="function")try{sfx("sh_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.sh_pick){Object.assign(SFX,{
  sh_pick:()=>aTone(AN(12),.05,{v:.03,type:"triangle",lp:2400}),
  sh_seat:()=>{aTone(AN(-17),.14,{to:AN(-24),v:.07,type:"triangle",lp:500});aNoise(.08,{type:"lowpass",f:500,q:.5,v:.03})},
  sh_bow:()=>aArp([7,12],.09,{d:.6,v:.04,lp:2600}),
  sh_pour:()=>{aNoise(.55,{type:"bandpass",f:1800,to:900,q:.7,a:.08,v:.035});aTone(AN(10),.4,{to:AN(15),v:.02,lp:1800})},
  sh_ret:()=>aArp([7,14],.14,{d:.9,v:.06,lp:3000}),
  sh_door:()=>{aTone(AN(-19),.12,{to:AN(-26),v:.09,type:"triangle",lp:420});aNoise(.1,{f:300,q:.8,v:.05})},
  sh_zit:()=>{aTone(AN(2),.7,{v:.07,type:"triangle",lp:2200});aTone(AN(14),.4,{v:.02,lp:3000})},
  sh_clash:()=>aTone(AN(-5),.22,{to:AN(-8),v:.04,type:"triangle",lp:500}),
  sh_ng:()=>aTone(AN(-10),.7,{v:.045,type:"triangle",lp:1400}),
  sh_nc:()=>aTone(AN(16),.5,{v:.03,lp:2400}),
  sh_nm:()=>aNoise(.07,{type:"bandpass",f:1800,q:2,v:.03}),
  sh_bell:()=>{aTone(AN(-19),2.2,{v:.07,type:"triangle",lp:700});aTone(AN(-19)*2.4,1.2,{v:.02,lp:1200})},
  sh_place:()=>aTone(AN(9),.1,{v:.04,type:"triangle",lp:2000}),
  sh_inc:()=>{aNoise(.4,{type:"highpass",f:3000,q:.4,a:.1,v:.02});aTone(AN(14),.5,{v:.03,lp:2400})},
  sh_brz:()=>aNoise(.35,{type:"lowpass",f:900,to:400,q:.4,a:.08,v:.05}),
  sh_slip:()=>aNoise(.3,{type:"highpass",f:2400,to:3800,q:.5,a:.06,v:.025}),
  sh_phr:()=>aArp([0,4,7],.1,{d:.7,v:.045,lp:2800}),
  sh_lant:()=>aArp([12,16,19,24],.15,{d:1.2,v:.04,lp:3000})});
  if(typeof GAP!=="undefined"){GAP.sh_ng=.05;GAP.sh_nc=.05;GAP.sh_nm=.05;GAP.sh_bell=1;GAP.sh_zit=.04}}

/* ---------- rules ---------- */
const sxOf=(s,i)=>180+(i-(s.n-1)/2)*SP[s.n],bxOf=(s,i)=>180+(i-(s.n-1)/2)*BP[s.n];
const idxOf=(s,id)=>{for(let i=0;i<s.pp.length;i++)if(s.pp[i].id===id)return i;return -1};
/* the seat under a held piece centre (x,y), or -1 */
function seatAt(s,x,y){if(y<372||y>496)return -1;let b=-1,bd=1e9;for(let i=0;i<s.n;i++){const d=Math.abs(sxOf(s,i)-x);if(d<bd){bd=d;b=i}}return bd<=SP[s.n]/2+4?b:-1}
/* may person p take seat i? h: only the eldest waiting; g: a guest first; you sit last in Stage III */
function mayTake(s,p,i){const t=SEATT[s.st][i],me=PE[p.id];
  if(t==="h"){for(const q of s.pp)if(q!==p&&q.seat<0&&PE[q.id].rk<me.rk)return false}
  if(t==="g"&&me.k!=="g"){for(const q of s.pp)if(q!==p&&q.seat<0&&PE[q.id].k==="g")return false}
  if(s.st===2&&p.id==="me"){for(const q of s.pp)if(q!==p&&q.seat<0)return false}
  return true}
const badSeat=(s,i)=>s.st===1&&((s.door&&i>=s.n-2)||(!s.brz.moved&&i===SMOKE));
const feelOf=(s,i)=>s.st===1&&s.door&&i>=s.n-2?"shiver":s.st===1&&!s.brz.moved&&i===SMOKE?"squint":"smile";
const mistake=s=>{if(++s.mst%3===0&&typeof miniTry==="function")miniTry()};
const allSeated=s=>{for(const p of s.pp)if(p.seat<0||p.st!=="seat")return false;return true};
function setStage(s,n){s.st=n;s.stT=0;s.ph=n===2?"offer":"seat";s.phT=0;s.ph2=0;s.out=null;s.hd=null;s.pa=null;s.bk=null;s.inset=null;s.hm=null;s.hint="";s.idle=0;
  const ids=LS[n];s.n=ids.length;s.pp=ids.map((id,i)=>({id,slot:i,seat:-1,x:bxOf(s,i),y:BLAP,st:"bench",bt:0,bow:0,bw:0,sq:0,arr:1,ad:0,fs:-1,bx0:0,by0:0,bi:-1}));
  if(n===1){const g=s.pp[idxOf(s,"gu")];g.arr=0;g.ad=.2}
  if(n===2)for(const p of s.pp){p.arr=0;p.ad=1e9}
  s.occ=Array(s.n).fill(-1);s.cup=Array(s.n).fill(0);s.bowl=Array(s.n).fill(0);s.stm=Array(s.n).fill(0);s.door=n===1?1:0;s.brz={x:BRZ0[0],y:BRZ0[1],moved:0,t:0};
  s.off=[0,0,0,0];s.inc=0;s.retT=0;s.zg=0;s.slip=0;s.lan=0;
  if(n===2){s.cx=TRAY[0][0];s.cy=TRAY[0][1]}else{s.cx=bxOf(s,0);s.cy=BLAP-44}}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
/* every piece the player can take now: {k,id,x,y,hw,hh} (centre and half sizes; at least 44 x 44) */
function pieces(s){const L=[];if(s.out||s.pa)return L;
  if(s.ph==="seat"){for(let i=0;i<s.pp.length;i++){const p=s.pp[i];if(p.arr<1||p.st==="back"||p.st==="held")continue;L.push({k:"p",id:i,x:p.x,y:p.y-44,hw:22,hh:40})}
    if(s.st===1&&!s.brz.moved)L.push({k:"brz",id:0,x:s.brz.x,y:s.brz.y-26,hw:26,hh:30})}
  else if(s.ph==="tea"||s.ph==="rice"){L.push({k:s.ph==="tea"?"pot":"tub",id:0,x:SRC[0],y:SRC[1],hw:28,hh:26});if(s.st===1&&!s.brz.moved)L.push({k:"brz",id:0,x:s.brz.x,y:s.brz.y-26,hw:26,hh:30})}
  else if(s.ph==="offer"){for(let i=0;i<4;i++)if(!s.off[i])L.push({k:"o",id:i,x:TRAY[i][0],y:TRAY[i][1],hw:26,hh:26})}
  else if(s.ph==="incense")L.push({k:"i",id:0,x:TRAY[4][0],y:TRAY[4][1],hw:26,hh:26});
  return L}
function grab(s,q,m,fx,fy){const h=s.hd={k:q.k,id:q.id,m,x:q.x,y:q.y,ox:0,oy:0,x0:q.x,y0:q.y};
  if(m==="t"){h.ox=q.x-fx;h.oy=q.y-fy-LIFT;h.y=fy+h.oy}else{s.cx=q.x;s.cy=q.y}
  if(q.k==="p"){const p=s.pp[q.id];p.st="held";p.fs=p.seat;p.bow=0}
  snd("pick");s.fx.push(["pick",q.x,q.y]);s.idle=0}
function pick(s,x,y,m){let b=null,bd=1e9;for(const q of pieces(s)){const dx=Math.abs(q.x-x),dy=Math.abs(q.y-y);if(dx<=q.hw&&dy<=q.hh){const d=dx*dx+dy*dy;if(d<bd){bd=d;b=q}}}
  if(!b)return false;grab(s,b,m,x,y);return true}
function pickNear(s){let b=null,bd=2600;for(const q of pieces(s)){const d=(q.x-s.cx)*(q.x-s.cx)+(q.y-s.cy)*(q.y-s.cy);if(d<bd){bd=d;b=q}}if(b)grab(s,b,"p",s.cx,s.cy)}
function doorTap(s,x,y){if(s.st!==1||!s.door||(s.ph!=="seat"&&s.ph!=="tea")||x<DZ[0]||x>DZ[2]||y<DZ[1]||y>DZ[3])return false;
  s.door=0;snd("door");s.fx.push(["door",DOOR[0],DOOR[1]-46]);s.idle=0;return true}
/* a piece goes home (drops that find nothing, or B) */
function giveBack(s,h){if(h.k==="p"){goBack(s,s.pp[h.id],false,-1);return}s.bk={k:h.k,id:h.id,x:h.x,y:h.y,t:0};snd("pick")}
function goBack(s,p,bow,i){const fromSeat=p.fs>=0;p.st="back";p.bt=0;p.bow=bow?1:0;p.bi=i;p.bx0=p.x;p.by0=p.y;
  if(bow){p.bw=1;snd("bow");s.fx.push(["bowb",p.x,p.y-60])}else snd("pick");p.back=fromSeat}
function dropPerson(s,h){const p=s.pp[h.id],i=seatAt(s,h.x,h.y);p.x=h.x;p.y=h.y+44;
  if(i<0||(s.occ[i]>=0&&s.occ[i]!==h.id)){goBack(s,p,false,-1);return}
  if(i===p.fs){p.st="seat";p.x=sxOf(s,i);p.y=LAP;p.sq=1;snd("seat");s.fx.push(["seat",p.x,LAP-30]);return}
  if(!mayTake(s,p,i)){s.order++;mistake(s);p.bx0=p.x;p.by0=p.y;goBack(s,p,true,i);return}
  if(p.fs>=0)s.occ[p.fs]=-1;
  p.seat=i;s.occ[i]=h.id;p.st="seat";p.x=sxOf(s,i);p.y=LAP;p.sq=1;snd("seat");s.fx.push(["seat",p.x,LAP-30]);
  if(s.st===1&&p.id!=="me"&&badSeat(s,i)){s.imposing++;s.fx.push(["imp",p.x,LAP-90])}}
const pourNext=s=>{const arr=s.ph==="tea"?s.cup:s.bowl;for(const id of ORD[s.st]){const k=idxOf(s,id);if(k>=0&&s.pp[k].seat>=0&&arr[s.pp[k].seat]!==2)return id}return null};
function pourAttempt(s,h){const arr=s.ph==="tea"?s.cup:s.bowl,i=seatAt(s,h.x,h.y);
  if(i<0||s.occ[i]<0||arr[i]!==1){s.bk={k:h.k,id:0,x:h.x,y:h.y,t:0};snd("pick");return}
  const p=s.pp[s.occ[i]],nx=pourNext(s);
  if(p.id!==nx){s.order++;mistake(s);p.bw=1;snd("bow");s.fx.push(["bowb",p.x,p.y-60]);s.bk={k:h.k,id:0,x:h.x,y:h.y,t:0};return}
  if(p.id==="me"){s.selfPour++;s.pa={k:"ret",i,t:0,done:0};return} /* your own cup, last: the family pours it for you (same as waiting) */
  s.pa={k:"pour",i,t:0,done:0,x0:h.x,y0:h.y}}
function dropHeld(s){const h=s.hd;s.hd=null;s.inset=null;s.idle=0;
  if(h.k==="p")dropPerson(s,h);
  else if(h.k==="pot"||h.k==="tub")pourAttempt(s,h);
  else if(h.k==="brz"){if(Math.hypot(h.x-BRZW[0],h.y-(BRZW[1]-26))<=BRZW[2]){s.brz.x=BRZW[0];s.brz.y=BRZW[1];s.brz.moved=1;s.brz.t=0;snd("brz");s.fx.push(["brz",BRZW[0],BRZW[1]-26])}else giveBack(s,h)}
  else if(h.k==="o"){const q=OSP[h.id];if(Math.hypot(h.x-q[0],h.y-q[1])<=ORAD){s.off[h.id]=1;snd("place");s.fx.push(["place",q[0],q[1]])}else giveBack(s,h)}
  else if(h.k==="i"){if(Math.hypot(h.x-BURN[0],h.y-BURN[1])<=BURN[2]){s.inc=1;snd("inc");s.fx.push(["inc",BURN[0],BURN[1]-10])}else giveBack(s,h)}}
function cancelHeld(s){const h=s.hd;s.hd=null;s.inset=null;giveBack(s,h)}
function zTap(s){s.zg=1;snd("zit");const h=s.hm;if(!h||h.ph!=="play")return;const b=Math.floor((h.pt-LAT)/BEAT);if(b<0||b>7)return;
  if(OC[h.pi][b]){h.ph="fail";h.t=0;s.clash++;mistake(s);snd("clash");s.fx.push(["clash",b,0]);return}
  if(h.used[b])return;h.used[b]=1;h.n++;s.fx.push(["zit",b,0])}
function inputs(s,inp,dt){if(s.out)return;const taps=inp.taps||[];
  if(s.ph==="harm"){for(const tp of taps)if(tp.y<=THUMB)zTap(s);if(inp.aTap)zTap(s);return}
  const free=!s.pa;
  for(const tp of taps){if(tp.y>THUMB||s.hd||!free)continue;if(doorTap(s,tp.x,tp.y))continue;pick(s,tp.x,tp.y,"t")}
  const h=s.hd;
  if(h&&h.m==="t"){if(inp.down){h.x=inp.down.x+h.ox;h.y=inp.down.y+h.oy}if(!inp.down||(inp.ups&&inp.ups.length))dropHeld(s)}
  const dx=inp.dx||0,dy=inp.dy||0;if(dx||dy||inp.aTap||inp.bTap)s.padOn=1;
  if(dx||dy){s.cx=cl(s.cx+dx*PADV*dt,8,352);s.cy=cl(s.cy+dy*PADV*dt,50,740);if(s.hd&&s.hd.m==="p"){s.hd.x=s.cx;s.hd.y=s.cy}}
  if(inp.aTap){if(s.hd&&s.hd.m==="p")dropHeld(s);else if(!s.hd&&free){if(!doorTap(s,s.cx,s.cy))pickNear(s)}}
  if(inp.bTap&&s.hd&&s.hd.m==="p")cancelHeld(s)}
function nextPhase(s){s.ph2=0;s.retT=0;s.pa=null;
  if(s.ph==="seat"){if(s.st===2){s.ph="rice";s.bowl.fill(1)}else{s.ph="tea";s.cup.fill(1)}s.cx=SRC[0];s.cy=SRC[1]}
  else if(s.ph==="tea"){if(s.st===0){s.ph="rice";s.bowl.fill(1)}else{s.ph="harm";initHarm(s)}}
  else if(s.ph==="rice"){if(s.st===0){s.ph="slips";s.out={k:"slips",t:0};snd("slip")}else{s.ph="end";s.out={k:"bow",t:0}}}}
function initHarm(s){s.hm={ph:"lead",t:0,ld:1,pi:0,pt:0,used:[0,0,0,0,0,0,0,0],n:0,bi:-1,gl:[0,0,0]};s.hint="Play in the rests. Harmony isn’t sameness."}
function stepHarm(s,dt){const h=s.hm;s.zg=Math.max(0,s.zg-dt*3);for(let i=0;i<3;i++)h.gl[i]=Math.max(0,h.gl[i]-dt*2.2);
  if(h.ph==="lead"){h.t+=dt;if(h.t>=h.ld){h.ph="play";h.pt=0;h.n=0;h.used=[0,0,0,0,0,0,0,0];h.bi=-1;h.t=0;if(h.pi>0)s.hint=""}}
  else if(h.ph==="play"){h.pt+=dt;const b=Math.min(7,(h.pt/BEAT)|0);
    while(h.bi<b){h.bi++;const m=OC[h.pi][h.bi];if(m&1){h.gl[0]=1;snd("ng")}if(m&2){h.gl[1]=1;snd("nc")}if(m&4){h.gl[2]=1;snd("nm")}}
    if(h.pt>=8*BEAT+LAT+.05){if(h.n>=2){h.ph="gap";h.t=0;snd("phr")}else{h.ph="fail";h.t=0}}}
  else if(h.ph==="gap"){h.t+=dt;if(h.t>=GAPT){h.pi++;if(h.pi>=NPH){h.ph="done";s.out={k:"zither",t:0}}else{h.ph="lead";h.t=0;h.ld=.6}}}
  else if(h.ph==="fail"){h.t+=dt;if(h.t>=1.1){h.ph="lead";h.t=0;h.ld=.6}}}
function stepPour(s,dt){s.zg=0;const arr=s.ph==="tea"?s.cup:s.bowl,pa=s.pa;
  if(pa){pa.t+=dt;if(!pa.done&&pa.t>=.34){pa.done=1;arr[pa.i]=2;s.stm[pa.i]=3.2;snd(pa.k==="ret"?"ret":"pour");s.fx.push([pa.k==="ret"?"ret":"pour",sxOf(s,pa.i),LAP-30]);if(pa.k==="ret")s.ret++}
    if(pa.t>=.55)s.pa=null;return}
  if(arr.every(v=>v===2)){s.ph2+=dt;if(s.ph2>=.6)nextPhase(s);return}
  const nx=pourNext(s);
  if(nx==="me"&&!s.hd){s.retT+=dt;if(s.retT>=RETT){s.retT=0;s.pa={k:"ret",i:s.pp[idxOf(s,"me")].seat,t:0,done:0}}}else if(nx!=="me")s.retT=0}
function timers(s,dt){
  for(const p of s.pp){if(p.sq>0)p.sq=Math.max(0,p.sq-dt*4);if(p.bw>0)p.bw=Math.max(0,p.bw-dt/.6);
    if(p.st==="back"){p.bt+=dt;if(p.bt>=BACKT*(p.bow?1:.5)){p.st=p.back?"seat":"bench";if(p.st==="seat"){p.x=sxOf(s,p.seat);p.y=LAP}else{p.x=bxOf(s,p.slot);p.y=BLAP}p.bow=0}}
    if(p.arr<1){p.ad-=dt;if(p.ad<=0)p.arr=Math.min(1,p.arr+dt/.9)}}
  for(let i=0;i<s.n;i++)if(s.stm[i]>0)s.stm[i]-=dt;
  if(s.bk){s.bk.t+=dt;if(s.bk.t>=.25)s.bk=null}
  s.brz.t+=dt;s.idle+=dt;
  const h=s.hd;s.inset=null;
  if(h&&h.k==="p"){const p=s.pp[h.id];p.x=h.x;p.y=h.y+44;const i=seatAt(s,h.x,h.y);if(i>=0)s.inset={i,feel:feelOf(s,i)}}
  switch(s.ph){
    case "seat":if(allSeated(s)&&!s.hd){s.ph2+=dt;if(s.ph2>=.5)nextPhase(s)}else s.ph2=0;break;
    case "tea":case "rice":stepPour(s,dt);break;
    case "harm":stepHarm(s,dt);break;
    case "offer":if(s.off.every(v=>v)){s.ph2+=dt;if(s.ph2>=.6){s.ph="incense";s.ph2=0}}break;
    case "incense":if(s.inc){s.ph2+=dt;if(s.ph2>=1){s.ph="seat";s.ph2=0;s.pp.forEach((p,i)=>{p.arr=0;p.ad=.2+i*.2});s.cx=bxOf(s,0);s.cy=BLAP-44}}break}}
function stepOut(s,dt){const o=s.out;o.t+=dt;
  if(o.k==="slips"){s.slip=Math.min(1,o.t/.8);if(o.t>=3.4){goStage(s,1);return}}
  else if(o.k==="zither"){s.zg=Math.max(s.zg,Math.min(1,o.t/.8));if(o.t>=1.8){goStage(s,2);return}}
  else if(o.k==="bow"){s.lan=Math.min(1,o.t/3);if(o.t>=.5&&!o.b){o.b=1;snd("bell")}if(o.t>=1.4&&!o.l){o.l=1;snd("lant")}if(o.t>=3.4)return"win"}}

PAINT.game({id:"shared",who:"confucius",land:"l3",title:"The Shared Table",
  setup:["At my table, the eldest sits first and the guest is served first.","Serve yourself last. Then see what happens."],
  how:"Drag people to their seats and pour for them. Elders first.",
  goal:"Seat and serve the family with respect, and serve yourself last.",
  ctl:"Drag people, tea, rice, and offerings into place; tap the door; tap your zither in the rests (arrows, Z picks up, X cancels).",
  stages:["The Family Meal","A Guest Arrives","The New Year"],
  lines:[null,"A guest has come. Before you give a seat away, ask if you’d want it.","Tonight we remember the ones who came before us. Then we eat together."],
  win:"You put everyone before yourself, and they did the same for you. That’s ren.",
  walk:["Take the slips. My students wrote down what I said. I only passed on what I learned.","Take the zither. Good music, like a good family, needs everyone to listen.","Good manners take practice. Sit down and eat with us."],
  fl:["You seated and served them all.","Elders first, and no seat given that you would not take.","Everyone cared for in turn, you last, and the bowl came back to you."],
  flNext:["Seat the eldest first, and pour for elders first.","Ask if you’d take the seat yourself, and serve yourself last."],
  art:ART,
  init(s){Object.assign(s,{order:0,imposing:0,ret:0,clash:0,selfPour:0,mst:0,padOn:0,fx:[]});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;s.phT+=dt;inputs(s,inp,dt);timers(s,dt);
    if(s.out){const r=stepOut(s,dt);if(r==="win"){s.won=true;return"win"}}},
  rate(s){const o=s.order|0,i=s.imposing|0;return o===0&&i===0&&(s.ret|0)>=4&&!(s.clash|0)?3:o<=2&&i<=1?2:1},
  /* auto: seats people in a legal order, pours in order and waits for the family to serve it, shuts the door, moves the brazier, places offerings, taps in the rests */
  auto(s,inp){if(s.out||s.won){s.au=null;return}
    if(s.ph==="harm"){const h=s.hm;if(h&&h.ph==="play"){let c=0,k=0;for(let b=0;b<8&&k<2;b++)if(!OC[h.pi][b]){k++;if(h.used[b])c++;else if(h.pt>=b*BEAT+LAT+.3*BEAT){P.autoTap(inp,180,500);return}}}return}
    const A=s.au||(s.au={m:null,cool:0}),N=8;
    if(A.m){const m=A.m;m.n++;
      if(m.n===1){P.autoDrag(inp,m.from,m.to,0);inp.tap={x:m.from.x,y:m.from.y};inp.taps=[{x:m.from.x,y:m.from.y}]}
      else if(m.n<=N)P.autoDrag(inp,m.from,m.to,m.n/N);
      else if(m.n===N+1)P.autoDrag(inp,m.from,m.to,1);
      else{P.autoDrag(inp,m.from,m.to,1.5);A.m=null;A.cool=5}return}
    if(A.cool>0){A.cool--;return}
    if(s.hd||s.pa||s.bk)return;
    const go=(q,tx,ty)=>{A.m={from:{x:q.x,y:q.y},to:{x:tx,y:ty+LIFT},n:0}};
    if(s.ph==="seat"||s.ph==="tea"||s.ph==="rice")for(const p of s.pp)if(p.arr<1||p.st==="back")return;
    if(s.st===1&&s.door&&(s.ph==="seat"||s.ph==="tea")){P.autoTap(inp,(DZ[0]+DZ[2])/2,(DZ[1]+DZ[3])/2);A.cool=3;return}
    const L=pieces(s);
    if(s.ph==="seat"){const b=L.find(q=>q.k==="brz");if(b){go(b,BRZW[0],BRZW[1]-26);return}
      for(const id of AO){const k=idxOf(s,id);if(k<0)continue;const p=s.pp[k];if(p.seat>=0)continue;
        for(let i=0;i<s.n;i++){if(s.occ[i]>=0||!mayTake(s,p,i)||(id!=="me"&&badSeat(s,i)))continue;go({x:p.x,y:p.y-44},sxOf(s,i),LAP-44);return}return}}
    else if(s.ph==="tea"||s.ph==="rice"){const nx=pourNext(s);if(!nx||nx==="me")return;const p=s.pp[idxOf(s,nx)];go(L.find(q=>q.k==="pot"||q.k==="tub")||{x:SRC[0],y:SRC[1]},sxOf(s,p.seat),440)}
    else if(s.ph==="offer"){const q=L[0];if(q)go(q,OSP[q.id][0],OSP[q.id][1])}
    else if(s.ph==="incense"){const q=L[0];if(q)go(q,BURN[0],BURN[1])}},

  /* ---------- view ---------- */
  build(s){const V={T:{},stg:null,bst:-1,ext:[],tg:""};s.V=V;
    V.scene=P.scene({land:"l3",layers:[{key:"back",depth:0}],fallback:{sky:["#1c2622","#3a3226"]}});
    if(!P.tex("back"))V.scene.setLayer("back",P.make("sh-back",234,416,paintBack));
    for(const L of V.scene.layers){const n=L.node;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=P.tex("back")?BACKY:COVER[3]}
    V.grade=P.grade&&P.grade("l3");P.vignette&&P.vignette({strength:.4});V.bloom=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:180,y:70,r:300,color:0xE8C873,intensity:.28,flicker:.2});V.tl=P.light({x:180,y:470,r:170,color:0xFFC878,intensity:.26,flicker:.3});
    V.lamps=LANT.map(p=>P.light({x:p[0],y:p[1],r:100,color:0xFFC878,intensity:.3,flicker:.4}));
    V.root=new PIXI.Container();V.root.sortableChildren=true;V.root.zIndex=10;P.world.addChild(V.root);
    V.art=!!P.tex("ppl");V.con=P.frames({tex:"ppl",cols:4,rows:3,count:12,fps:4,anchor:[.5,1],clips:{idle:[8,8],stand:[8,8],bow:[9,9],set:[10,10]},style:{kind:"thinker",height:100,palette:{cloak:"#26304A",skin:"#E3CDB4",trim:"#C9C2B0"}}},{x:CON[0],y:CON[1],scale:V.art?PSC:1,parent:V.root});
    V.con.c.zIndex=15;V.con.face(1);V.csh=P.shadow&&P.shadow(V.con.c,{w:44,h:10,alpha:.4});
    V.hud=new PIXI.Graphics();V.hud.zIndex=40;P.ui.addChild(V.hud);
    V.tag=new PIXI.Text({text:"",style:{fontFamily:"Georgia, serif",fontSize:16,fill:"#FFF4DC",stroke:{color:LEAD,width:4,join:"round"}}});V.tag.anchor.set(.5);V.tag.zIndex=45;V.tag.visible=false;P.ui.addChild(V.tag);
    V.note=new PIXI.Container();V.note.zIndex=44;V.note.visible=false;V.nb=new PIXI.Graphics();V.nt=new PIXI.Text({text:"",style:{fontFamily:"Georgia, serif",fontSize:18,fill:"#FFF4DC",wordWrap:true,wordWrapWidth:290,align:"center",stroke:{color:LEAD,width:4,join:"round"}}});V.nt.anchor.set(.5);V.note.addChild(V.nb,V.nt);V.note.position.set(180,170);P.ui.addChild(V.note);
    V.plate=P.sprite(P.tex("plate")||P.make("sh-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:CAM[0],tx:CAM[0],y:CAM[1],ty:CAM[1],k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm;
    if(V.bst!==s.st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    viewAll(s,V,t,rm);for(const e of s.fx)fxEvent(V,e,rm);s.fx.length=0},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
/* atlas sprite or a code-painted stand-in; game size from SZ */
function tex(V,n){if(V.T[n]!==undefined)return V.T[n];const r=R[n];let T=r?P.frameTex(r[0],r.slice(1)):null;if(!T)T=fbTex(n);return V.T[n]=T}
function spr(V,n,o){const z=SZ[n]||[40,30];return P.sprite(tex(V,n),{x:o.x,y:o.y,ax:o.ax,ay:o.ay,w:(o.w||z[0])*(o.sc||1),h:(o.h||z[1])*(o.sc||1),parent:o.parent,z:o.z,alpha:o.alpha,tint:o.tint})}
function ptex(V,id){const k="p_"+id;if(V.T[k]!==undefined)return V.T[k];let T=null;
  if(id==="me")T=P.tex("sit")||null;else if(P.tex("ppl")){const c=PE[id].c;T=P.frameTex("ppl",[(c%4)*PCELL[0],((c/4)|0)*PCELL[1],PCELL[0],PCELL[1]])}
  if(!T)T=fbTex(k);return V.T[k]=T}
function mkPerson(V,id,parent){const sit=id==="me"&&!!P.tex("sit"),c=new PIXI.Container(),sz=sit?SIT:[PCELL[0]*PSC,PCELL[1]*PSC];
  const sp=P.sprite(ptex(V,id),{x:0,y:sit?SITD:0,ax:.5,ay:1,w:sz[0],h:sz[1],parent:c});c.addChild(sp);parent.addChild(c);return {c,sp}}
function buildStage(s,V){if(V.old){V.old.destroy({children:true})}V.old=V.stg;V.bst=s.st;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;V.root.addChild(C);
  for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];const O=V.o={};
  O.cu=[];for(let i=0;i<s.n;i++)O.cu.push(spr(V,"cushion",{x:sxOf(s,i),y:441,ax:.5,ay:1,parent:C,z:5,tint:SEATT[s.st][i]==="h"?0xFFD070:SEATT[s.st][i]==="g"?0xBFE0C0:0xFFFFFF}));
  O.pv=s.pp.map(p=>mkPerson(V,p.id,C));
  O.table=spr(V,"table",{x:TABLE[0],y:TABLE[1],ax:.5,ay:0,parent:C,z:30});O.bench=spr(V,"bench",{x:BENCH[0],y:BENCH[1],ax:.5,ay:0,parent:C,z:32});
  O.cup=[];O.cf=[];O.bowl=[];O.bf=[];
  for(let i=0;i<s.n;i++){const x=sxOf(s,i);O.cup.push(spr(V,"cup",{x:x-9,y:444,ax:.5,ay:1,parent:C,z:35,alpha:0}));O.cf.push(spr(V,"fill",{x:x-9,y:437,parent:C,z:36,alpha:0,tint:0xC88A3A}));
    O.bowl.push(spr(V,"bowl",{x:x+10,y:446,ax:.5,ay:1,parent:C,z:35,alpha:0}));O.bf.push(spr(V,"fill",{x:x+10,y:440,parent:C,z:36,alpha:0,tint:0xF4EBD0,sc:1.2}))}
  O.pot=spr(V,"pot",{x:SRC[0],y:SRC[1],parent:C,z:60,alpha:0});O.tub=spr(V,"tub",{x:SRC[0],y:SRC[1],parent:C,z:60,alpha:0});
  O.g=new PIXI.Graphics();O.g.zIndex=50;C.addChild(O.g);
  if(s.st===1){O.dO=spr(V,"doorO",{x:DOOR[0],y:DOOR[1],ax:.5,ay:1,parent:C,z:3});O.dS=spr(V,"doorS",{x:DOOR[0],y:DOOR[1],ax:.5,ay:1,parent:C,z:3,alpha:0});
    O.brz=spr(V,"brazier",{x:s.brz.x,y:s.brz.y,ax:.5,ay:1,parent:C,z:6});O.bl=P.light({x:s.brz.x,y:s.brz.y-20,r:46,color:0xFF9A4A,intensity:.5,flicker:.5});V.ext.push(O.bl);
    O.zi=spr(V,"zither",{x:ZIT[0],y:ZIT[1],parent:C,z:33,alpha:0});O.gz=spr(V,"zither",{x:0,y:446,parent:C,z:38,alpha:0,sc:.5});O.fl=spr(V,"flute",{x:0,y:440,parent:C,z:38,alpha:0,sc:.9});O.cp=spr(V,"clapper",{x:0,y:436,parent:C,z:38,alpha:0,sc:.8})}
  if(s.st===2){O.al=spr(V,"altar",{x:ALTAR[0],y:ALTAR[1],ax:.5,ay:1,parent:C,z:2});O.tb=spr(V,"tablet",{x:TABLET[0],y:TABLET[1],ax:.5,ay:1,parent:C,z:3});
    O.bu=spr(V,"burner",{x:BURN[0],y:BURN[1]+12,ax:.5,ay:1,parent:C,z:4});O.of=[];
    for(const [i,n] of [[0,"candles"],[1,"cup"],[2,"bowl"],[3,"oranges"]])O.of.push(spr(V,n,{x:TRAY[i][0],y:TRAY[i][1],parent:C,z:40,sc:i===1||i===2?1.4:1}));
    O.inc=spr(V,"incense",{x:TRAY[4][0],y:TRAY[4][1],parent:C,z:40});
    O.cl=[0,1].map(i=>{const l=P.light({x:i?OSP[3][0]-4:OSP[0][0]+4,y:300,r:60,color:0xFFC070,intensity:0,flicker:.6});V.ext.push(l);return l});O.tl=P.light({x:ALTAR[0],y:300,r:130,color:0xFFD88A,intensity:0});V.ext.push(O.tl)}
  O.sl=spr(V,"slips",{x:TABLE[0],y:TABLE[1]+4,ax:.5,ay:1,parent:C,z:41,alpha:0});O.ls=[];
  const g=V.hud;g.clear()}
function face(g,x,y,r,f){g.circle(x,y,r).fill({color:f==="shiver"?0xC8DCEA:0xF2D9B8}).stroke({width:2.5,color:LEAD});
  if(f==="squint"){g.moveTo(x-r*.55,y-r*.15).lineTo(x-r*.15,y-r*.15).moveTo(x+r*.15,y-r*.15).lineTo(x+r*.55,y-r*.15).stroke({width:2,color:LEAD});g.circle(x,y+r*.4,r*.14).fill({color:LEAD})}
  else{g.circle(x-r*.35,y-r*.15,r*.1).fill({color:LEAD});g.circle(x+r*.35,y-r*.15,r*.1).fill({color:LEAD});
    if(f==="shiver"){g.moveTo(x-r*.4,y+r*.4).lineTo(x-r*.2,y+r*.25).lineTo(x,y+r*.4).lineTo(x+r*.2,y+r*.25).lineTo(x+r*.4,y+r*.4).stroke({width:2,color:LEAD});g.moveTo(x-r-5,y-r*.5).lineTo(x-r-5,y+r*.5).moveTo(x+r+5,y-r*.5).lineTo(x+r+5,y+r*.5).stroke({width:2,color:0x7AA8D8})}
    else g.arc(x,y+r*.05,r*.5,.25,Math.PI-.25).stroke({width:2,color:LEAD})}}
function setNote(V,str){if(V.ns===str)return;V.ns=str;V.note.visible=!!str;if(!str)return;V.nt.text=str;const w=Math.min(312,V.nt.width+30),h=V.nt.height+22;V.nb.clear();V.nb.roundRect(-w/2,-h/2,w,h,12).fill({color:0x100B15,alpha:.72}).stroke({width:2,color:GOLD,alpha:.8})}
function viewAll(s,V,t,rm){const O=V.o,g=O.g,hud=V.hud;g.clear();hud.clear();const h=s.hd,tt=t/1000;
  V.con.c.visible=true;const bowC=s.out&&s.out.k==="bow"&&s.out.t>1&&s.out.t<2.6||(s.won&&false),setC=s.out&&s.out.k==="slips"&&s.out.t<1.8;
  if(V.art)V.con.play(bowC?"bow":setC?"set":"stand");else V.con.c.rotation=rm?0:bowC?.1:0;
  /* people */
  for(let i=0;i<s.pp.length;i++){const p=s.pp[i],v=O.pv[i];let x=p.x,y=p.y,z=p.st==="seat"?20:25,a=p.arr,rot=0;
    if(p.st==="held"&&h){x=h.x;y=h.y+44;z=60}
    else if(p.st==="back"){const tx=p.back?sxOf(s,p.seat):bxOf(s,p.slot),ty=p.back?LAP:BLAP,k=p.bt/(BACKT*(p.bow?1:.5)),m=p.bow?cl((k-.45)/.55,0,1):k;x=rm?(k>.5?tx:p.bx0):lerp(p.bx0,tx,eio(m));y=rm?(k>.5?ty:p.by0):lerp(p.by0,ty,eio(m))}
    else if(p.arr<1&&s.st>=1){x+=(rm?0:(1-eo(a))*(s.st===1?60:(i%2?-50:50)))}
    if(p.bw>0&&!rm)rot=.16*Math.sin(Math.PI*(1-p.bw));
    if(s.out&&s.out.k==="bow"&&!rm){const o=s.out.t;if(o>1&&o<2.6)rot=.12*Math.sin(Math.PI*(o-1)/1.6)}
    v.c.position.set(x,y);v.c.zIndex=z;v.c.alpha=a;v.c.rotation=rot;v.c.scale.set(1+.04*p.sq,1-.08*p.sq);
    const fe=p.seat>=0&&p.st==="seat"?feelOf(s,p.seat):"smile";
    if(p.st==="seat"&&fe!=="smile"&&s.ph!=="harm")face(g,x,LAP-PE[p.id].h-16,13,fe)}
  /* seat rings, honour stars, drag highlight */
  const ins=s.inset;for(let i=0;i<s.n;i++){const x=sxOf(s,i),e=s.occ[i]<0,tp=SEATT[s.st][i];
    if(e&&s.ph==="seat"){const hot=ins&&ins.i===i;g.ellipse(x,432,SP[s.n]*.42,7).stroke({width:hot?3:2,color:tp==="h"?GOLD:tp==="g"?0xBFE0C0:0xE8D8B0,alpha:hot?1:.5});
      if(tp==="h"){g.poly([x,396,x+4,404,x+12,405,x+6,410,x+8,418,x,413,x-8,418,x-6,410,x-12,405,x-4,404]).fill({color:GOLD,alpha:.85}).stroke({width:1.5,color:LEAD})}}}
  /* cups, bowls, steam */
  const nx=s.ph==="tea"||s.ph==="rice"?pourNext(s):null,hint=s.idle>8;
  for(let i=0;i<s.n;i++){const x=sxOf(s,i),pn=O.cup[i];pn.alpha=s.cup[i]?1:0;O.cf[i].alpha=s.cup[i]===2?1:0;O.bowl[i].alpha=s.bowl[i]?1:0;O.bf[i].alpha=s.bowl[i]===2?1:0;
    if(s.stm[i]>0){const q=s.stm[i]/3.2;for(let j=0;j<2;j++){const yy=432-(1-q)*22-j*8+(rm?0:Math.sin(tt*2+i+j)*1.5);g.moveTo(x-4+j*8,yy+8).quadraticCurveTo(x-1+j*8+(rm?0:Math.sin(tt*2+j)*3),yy+2,x-4+j*8,yy-5).stroke({width:2,color:0xFFFFFF,alpha:.5*q})}}
    if(nx&&s.occ[i]>=0&&s.pp[s.occ[i]].id===nx&&(hint||(nx==="me"&&s.retT>.2))){g.ellipse(x,442,15,8).stroke({width:3,color:GOLD,alpha:.5+(rm?0:.3*Math.sin(tt*4))})}}
  /* pot, tub and the held piece */
  const pour=s.pa,bk=s.bk;let pk=s.ph==="tea"?O.pot:O.tub;O.pot.alpha=O.tub.alpha=0;
  if(s.ph==="tea"||s.ph==="rice"){let x=SRC[0],y=SRC[1],rot=0,al=1;
    if(h&&(h.k==="pot"||h.k==="tub")){x=h.x;y=h.y;const i=seatAt(s,x,y);rot=i>=0?-.35:0}
    else if(pour){const k=pour.t/.55,cx=sxOf(s,pour.i);if(pour.k==="pour"){const m=cl(k/.25,0,1),r=cl((k-.7)/.3,0,1);x=lerp(lerp(pour.x0,cx+16,eo(m)),SRC[0],eio(r));y=lerp(lerp(pour.y0,412,eo(m)),SRC[1],eio(r));rot=-.7*Math.sin(Math.PI*cl(k,0,.8)/.8)}
      else{x=cx+16;y=412;rot=-.7*Math.sin(Math.PI*k);al=Math.sin(Math.PI*k)*1.4}
      if(k>.2&&k<.75){g.moveTo(x-16,y+8).lineTo(cx-(s.ph==="tea"?9:-10),436).stroke({width:3,color:s.ph==="tea"?0xE8B860:0xFFF4D6,alpha:.85})}}
    else if(bk&&(bk.k==="pot"||bk.k==="tub")){const m=bk.t/.25;x=lerp(bk.x,SRC[0],eo(m));y=lerp(bk.y,SRC[1],eo(m))}
    pk.position.set(x,y);pk.rotation=rot;pk.alpha=Math.min(1,al)}
  /* the brazier, door, draft, smoke, offerings, instruments */
  if(s.st===1){const b=s.brz;let bx=b.x,by=b.y;if(h&&h.k==="brz"){bx=h.x;by=h.y+26}else if(bk&&bk.k==="brz"){const m=eo(bk.t/.25);bx=lerp(bk.x,b.x,m);by=lerp(bk.y+26,b.y,m)}
    O.brz.position.set(bx,by);O.bl.set({x:bx,y:by-22});O.dO.alpha=s.door?1:0;O.dS.alpha=s.door?0:1;
    if(s.door&&s.ph!=="harm"){for(let i=0;i<6;i++){const q=rm?.45+.1*i:((tt*.55+i*.17)%1),tx=sxOf(s,s.n-2+(i&1))+(i%3-1)*10,ty=398+(i%3)*6,x0=DOOR[0]-20,y0=290+(i%3)*14;
        g.moveTo(lerp(x0,tx,q),lerp(y0,ty,q)).lineTo(lerp(x0,tx,Math.min(1,q+.13)),lerp(y0,ty,Math.min(1,q+.13))+2).stroke({width:2,color:0xDCE8F0,alpha:.5*Math.sin(Math.PI*q)})}}
    if(s.ph!=="harm"){for(let i=0;i<5;i++){const q=rm?.3+.12*i:((tt*.35+i*.2)%1),sm=!b.moved,tx=sm?sxOf(s,SMOKE)-bx:WIN[0]-bx;
        g.circle(bx+tx*q*(sm?.9:.5)+(rm?0:Math.sin(tt*2+i)*4),by-44-q*(sm?36:70),5+q*9).fill({color:0xC8C4C0,alpha:.32*Math.sin(Math.PI*q)})}}
    const hm=s.hm,on=s.ph==="harm";O.zi.alpha=on?1:0;
    if(on){const gi=idxOf(s,"gf"),ci=idxOf(s,"ch"),mi=idxOf(s,"mo"),ps=[gi,ci,mi],os=[O.gz,O.fl,O.cp];
      for(let j=0;j<3;j++){const p=s.pp[ps[j]];if(!p||p.seat<0)continue;const x=sxOf(s,p.seat);os[j].alpha=1;os[j].x=x+(j===2?10:j===1?3:2);const gl=hm.gl[j];
        if(gl>0){g.circle(x,LAP-PE[p.id].h-18,10+8*gl).fill({color:IC[j],alpha:.35*gl});g.circle(x,LAP-PE[p.id].h-18,6).fill({color:IC[j],alpha:.9*gl}).stroke({width:2,color:LEAD,alpha:gl});g.moveTo(x+5,LAP-PE[p.id].h-18).lineTo(x+5,LAP-PE[p.id].h-34).stroke({width:2,color:IC[j],alpha:gl})}}
      for(let b=0;b<8;b++){const x=TRK[0]+b*TRK[2],m=OC[Math.min(hm.pi,NPH-1)][b],lit=hm.ph==="play"&&hm.pt>=b*BEAT,c=m&1?IC[0]:m&2?IC[1]:m&4?IC[2]:0;
        if(m){g.circle(x,TRK[1],11).fill({color:c,alpha:lit?.95:.3}).stroke({width:2,color:LEAD})}else{g.circle(x,TRK[1],11).fill({color:hm.used[b]?0xFFF4D6:0x100B15,alpha:hm.used[b]?.95:.35}).stroke({width:2.5,color:GOLD,alpha:.9})}}
      if(hm.ph==="play"){const px=TRK[0]-TRK[2]/2+cl((hm.pt-LAT)/BEAT,0,8)*TRK[2];g.moveTo(px,TRK[1]-18).lineTo(px,TRK[1]+18).stroke({width:3,color:0xFFF4D6,alpha:.9})}
      for(let i=0;i<NPH;i++)g.circle(150+i*20,520,5).fill({color:i<hm.pi?GOLD:0x100B15,alpha:.8}).stroke({width:1.5,color:GOLD})}}
  if(s.st===2){const al=s.ph==="offer"||s.ph==="incense";const on=O.al;O.cl[0].set({intensity:s.off[0]?.5:0});O.cl[1].set({intensity:s.off[0]?.5:0});
    O.tl.set({intensity:s.out&&s.out.k==="bow"?.9*cl(s.out.t/1.2,0,1):s.ph==="end"?.9:.12+.1*Math.sin(tt*2)});
    for(let i=0;i<4;i++){const q=OSP[i],o=O.of[i];let x=TRAY[i][0],y=TRAY[i][1];
      if(s.off[i]){x=q[0];y=q[1]+(i===3||i===0?4:2)}else if(h&&h.k==="o"&&h.id===i){x=h.x;y=h.y}else if(bk&&bk.k==="o"&&bk.id===i){const m=eo(bk.t/.25);x=lerp(bk.x,x,m);y=lerp(bk.y,y,m)}
      o.position.set(x,y);o.visible=true;
      if(!s.off[i]&&al&&s.ph==="offer"){const hot=h&&h.k==="o"&&h.id===i;g.ellipse(q[0],q[1]+8,15,7).stroke({width:hot?3:2,color:GOLD,alpha:hot?1:.6})}}
    let ix=TRAY[4][0],iy=TRAY[4][1];if(s.inc){ix=BURN[0];iy=BURN[1]+2}else if(h&&h.k==="i"){ix=h.x;iy=h.y}else if(bk&&bk.k==="i"){const m=eo(bk.t/.25);ix=lerp(bk.x,ix,m);iy=lerp(bk.y,iy,m)}
    O.inc.position.set(ix,iy-(s.inc?16:0));O.inc.visible=s.ph==="offer"||s.ph==="incense"||true;O.bu.alpha=1;
    if(s.ph==="incense"){const hot=h&&h.k==="i";g.circle(BURN[0],BURN[1],22).stroke({width:hot?3:2,color:GOLD,alpha:hot?1:.6})}
    if(s.inc){for(let i=0;i<4;i++){const q=rm?.3+.15*i:((tt*.25+i*.25)%1);g.circle(BURN[0]+(rm?0:Math.sin(tt*1.5+i*2)*5),BURN[1]-32-q*40,3+q*6).fill({color:0xE0DCD8,alpha:.35*Math.sin(Math.PI*q)})}}
    if(s.out&&s.out.k==="bow"||s.ph==="end"){const lt=s.lan;for(let i=0;i<6;i++){const q=rm?1:cl(lt*1.3-i*.1,0,1),x=WIN[0]-30+i*22,y=lerp(372,205,eo(q))-(i%2)*18;if(q>0){g.ellipse(x,y,7,9).fill({color:0xFFC070,alpha:.9*Math.min(1,q*3)}).stroke({width:1.5,color:LEAD});g.circle(x,y,16).fill({color:0xFFC070,alpha:.2})}}}}
  /* slips and the saying (Stage I) */
  O.sl.alpha=s.slip;O.sl.y=TABLE[1]+4-6*(1-s.slip);
  const sy=s.out&&s.out.k==="slips"&&s.out.t>.7;setNote(V,sy?"Isn’t it a joy to learn something, and then practise it?":s.ph==="harm"&&s.hint?s.hint:"");
  /* zither glow */
  if(s.st===1){O.zi.tint=s.zg>0?0xFFF0C0:0xFFFFFF;if(s.zg>0)hud.circle(ZIT[0],ZIT[1],34+14*s.zg).fill({color:GOLD,alpha:.25*s.zg});if(s.out&&s.out.k==="zither")hud.circle(ZIT[0],ZIT[1],40).fill({color:GOLD,alpha:.18+.1*Math.sin(tt*3)})}
  /* the self-test inset, the name tag, the cursor */
  const tg=h&&h.k==="p"?PE[s.pp[h.id].id].n:"";V.tag.visible=!!tg;if(tg){if(V.tg!==tg){V.tg=tg;V.tag.text=tg}V.tag.position.set(cl(h.x,40,320),h.y-62)}
  if(ins&&h&&h.k==="p"){const fx=cl(h.x+(h.x>250?-44:44),30,330),fy=h.y-36;face(hud,fx,fy,19,ins.feel)}
  if(s.padOn&&!(h&&h.m==="t")){const x=s.cx,y=s.cy;for(const [w,col] of [[5,LEAD],[2.5,GOLD]])hud.moveTo(x-16,y).lineTo(x-5,y).moveTo(x+5,y).lineTo(x+16,y).moveTo(x,y-16).lineTo(x,y-5).moveTo(x,y+5).lineTo(x,y+16).stroke({width:w,color:col})}
}
function fxEvent(V,e,rm){if(!P.burst)return;const x=e[1],y=e[2];
  if(e[0]==="pick"){P.pulse(x,y,{color:GOLD,r:24,dur:.3})}
  else if(e[0]==="seat"){P.burst(x,y+20,{preset:"dust",n:8,color:0xE8D8B0});P.pulse(x,y,{color:GOLD,r:36,dur:.45})}
  else if(e[0]==="bowb"){P.pulse(x,y,{color:0xBFE0C0,r:30,dur:.5})}
  else if(e[0]==="imp"){P.pulse(x,y,{color:0x9FC4E8,r:30,dur:.6})}
  else if(e[0]==="pour"||e[0]==="ret"){P.burst(x,y,{preset:"dust",n:10,color:0xFFF4E0});P.pulse(x,y,{color:e[0]==="ret"?GOLD:0xFFE3A0,r:e[0]==="ret"?48:34,dur:.6})}
  else if(e[0]==="door"){P.burst(x,y,{preset:"dust",n:8,color:0xC8D4E0});P.pulse(x,y,{color:0xC8D4E0,r:36,dur:.4})}
  else if(e[0]==="brz"){P.burst(x,y,{preset:"embers",n:8,color:0xFFB060});P.pulse(x,y,{color:0xFFB060,r:34,dur:.5})}
  else if(e[0]==="place"||e[0]==="inc"){P.burst(x,y,{preset:"sparks",n:12,color:GOLD});P.pulse(x,y,{color:GOLD,r:32,dur:.5})}
  else if(e[0]==="zit"){P.burst(ZIT[0],ZIT[1]-10,{preset:"sparks",n:8,color:GOLD});P.pulse(TRK[0]+x*TRK[2],TRK[1],{color:GOLD,r:22,dur:.35})}
  else if(e[0]==="clash"){P.pulse(TRK[0]+x*TRK[2],TRK[1],{color:0x8A7A9A,r:26,dur:.5})}}
/* bloom 3.2 s: a bowl of light passes round the table to you, the tablet glows, Confucius bows; 2 lanterns add shafts, 3 add motes; the plate fades in last */
function bloomView(s,V,k){const O=V.o,fl=s._fl||1,rm=P.rm||!!s.rm,g=O.g;if(s.st!==2||!O.al)return;
  if(!V.bl){V.bl={sp:spr(V,"bowl",{x:180,y:410,parent:V.stg,z:70,sc:1.8})};
    if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:180,y:-40,angle:0,count:5,length:700,width:70,color:GOLD,alpha:0});
    if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:30,y:120,w:300,h:420,parent:P.fx,rate:9})}
  const B=V.bl,ids=ORD[2],n=ids.length,m=cl((k-.08)/.72,0,1),f=m*(n-1),i0=Math.min(n-1,f|0),i1=Math.min(n-1,i0+1),q=f-i0;
  const seat=i=>s.pp[idxOf(s,ids[i])].seat,x=rm?sxOf(s,seat(n-1)):lerp(sxOf(s,seat(i0)),sxOf(s,seat(i1)),eio(q)),y=rm?412:410-14*Math.sin(Math.PI*q);
  B.sp.position.set(x,y);B.sp.alpha=rm?.9:Math.min(1,k*8)*(1-cl((k-.9)*10,0,1)*.4);
  g.circle(x,y,26+(rm?0:4*Math.sin(k*20))).fill({color:0xFFE3A0,alpha:.28});g.circle(x,y,12).fill({color:0xFFF4D6,alpha:.5});
  for(let i=0;i<n;i++){const sx=sxOf(s,seat(i));if(rm||i<=f+.2)g.circle(sx,LAP-86,10).fill({color:0xFFE3A0,alpha:.22})}
  O.tl.set({intensity:.9+(rm?0:.1*Math.sin(k*9)),r:150});if(B.sh)B.sh.set({alpha:.18*Math.min(1,k*2)});
  if(V.art)V.con.play(k>.1&&k<.75?"bow":"stand");else V.con.c.rotation=rm?0:k>.1&&k<.75?.1:0;
  V.plate.alpha=rm?1:cl((k-(BT-1)/BT)/(1/BT),0,1)}

/* ---------- code-painted stand-ins (used while the art is missing) ---------- */
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const lg=(c,x0,y0,x1,y1,a,b,m)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);if(m)g.addColorStop(.5,m);g.addColorStop(1,b);return g};
function fbTex(n){if(n.slice(0,2)==="p_")return P.make("sh-"+n,PCELL[0],PCELL[1],(c,w,h)=>paintPerson(c,w,h,n.slice(2)));
  const z=SZ[n]||[40,30],k=z[0]>100?1.5:3,w=Math.round(z[0]*k),h=Math.round(z[1]*k);return P.make("sh-"+n,w,h,(c,w,h)=>paintProp(c,w,h,n))}
function paintPerson(c,w,h,id){const e=PE[id],hp=e.h*2,cx=w/2,top=h-hp,hr=hp*.17,sy=top+hp*.4,bw=hp*(id==="ch"?.23:.23),rb=e.rb;
  c.save();c.shadowColor="rgba(0,0,0,.25)";c.shadowBlur=6;
  c.beginPath();c.moveTo(cx-bw*1.1,h);c.lineTo(cx-bw,sy+14);c.quadraticCurveTo(cx-bw*.7,sy-2,cx-hr*.6,sy-4);c.lineTo(cx+hr*.6,sy-4);c.quadraticCurveTo(cx+bw*.7,sy-2,cx+bw,sy+14);c.lineTo(cx+bw*1.1,h);c.closePath();
  c.fillStyle=lg(c,cx-bw,sy,cx+bw,h,rb,"#201820");c.fill();c.restore();
  c.fillStyle="rgba(255,240,210,.35)";c.beginPath();c.moveTo(cx-hr*.7,sy-3);c.lineTo(cx,sy+hr*1.1);c.lineTo(cx+hr*.7,sy-3);c.lineTo(cx+hr*.4,sy-3);c.lineTo(cx,sy+hr*.7);c.lineTo(cx-hr*.4,sy-3);c.fill();
  c.fillStyle="rgba(20,12,24,.35)";c.fillRect(cx-bw,sy+hp*.28,bw*2,8);
  const hy=top+hr*1.05;c.fillStyle="#D9B590";c.fillRect(cx-hr*.3,hy+hr*.7,hr*.6,hr*.6);
  if(e.st==="hood"){c.fillStyle=e.hr;c.beginPath();c.ellipse(cx,hy,hr*1.25,hr*1.3,0,0,7);c.fill()}
  if(e.st==="beard"){c.fillStyle=e.hr;c.beginPath();c.moveTo(cx-hr*.8,hy+hr*.2);c.quadraticCurveTo(cx,hy+hr*3.2,cx+hr*.8,hy+hr*.2);c.fill()}
  c.fillStyle=lg(c,cx-hr,hy-hr,cx+hr,hy+hr,"#EBCBA4","#C79C74");c.beginPath();c.ellipse(cx,hy,hr*.92,hr,0,0,7);c.fill();
  if(e.st!=="hood"){c.fillStyle=e.hr;c.beginPath();c.ellipse(cx,hy-hr*.4,hr*.98,hr*.7,0,Math.PI,0);c.fill()}
  if(e.st==="bun"||e.st==="knot"){c.fillStyle=e.hr;c.beginPath();c.arc(cx,hy-hr*1.15,hr*(e.st==="bun"?.4:.28),0,7);c.fill()}
  if(e.st==="cap"){c.fillStyle="#1A1A28";c.fillRect(cx-hr*.95,hy-hr*1.15,hr*1.9,hr*.55)}
  c.fillStyle="#2A1A14";c.beginPath();c.arc(cx-hr*.34,hy+hr*.05,hr*.09,0,7);c.arc(cx+hr*.34,hy+hr*.05,hr*.09,0,7);c.fill();
  c.strokeStyle="#7A4A3A";c.lineWidth=2;c.beginPath();c.arc(cx,hy+hr*.28,hr*.3,.3,Math.PI-.3);c.stroke()}
function paintProp(c,w,h,n){const wd="#6A4630",wk="#3A2418";
  if(n==="table"){c.fillStyle=lg(c,0,0,0,h*.14,"#8A5E3C",wd);c.fillRect(0,0,w,h*.14);c.fillStyle=lg(c,0,h*.14,0,h,"#D8C8A4","#9A8860");c.fillRect(w*.02,h*.14,w*.96,h*.7);
    c.fillStyle=wk;c.fillRect(w*.03,h*.5,w*.03,h*.5);c.fillRect(w*.94,h*.5,w*.03,h*.5);c.strokeStyle="rgba(90,70,40,.25)";c.lineWidth=2;for(let x=.1;x<1;x+=.1){c.beginPath();c.moveTo(w*x,h*.2);c.lineTo(w*x,h*.8);c.stroke()}
    c.fillStyle="rgba(120,40,40,.5)";c.fillRect(w*.02,h*.2,w*.96,h*.05)}
  else if(n==="bench"){c.fillStyle=lg(c,0,0,0,h*.3,"#9A6E48",wd);c.fillRect(0,0,w,h*.3);c.fillStyle=lg(c,0,h*.3,0,h,"#5A3A26",wk);c.fillRect(w*.01,h*.3,w*.98,h*.7)}
  else if(n==="cushion"){c.fillStyle=lg(c,0,0,0,h,"#F4E8CC","#BFA980");rr(c,2,3,w-4,h-5,h*.4);c.fill();c.strokeStyle="rgba(100,70,30,.4)";c.lineWidth=2;c.stroke()}
  else if(n==="cup"){c.fillStyle=lg(c,0,0,w,0,"#C98258","#7A4630");c.beginPath();c.moveTo(w*.1,h*.2);c.lineTo(w*.9,h*.2);c.lineTo(w*.72,h*.95);c.lineTo(w*.28,h*.95);c.fill();c.fillStyle="#EBCBA0";c.beginPath();c.ellipse(w/2,h*.2,w*.4,h*.14,0,0,7);c.fill();c.fillStyle="#3A2418";c.beginPath();c.ellipse(w/2,h*.22,w*.32,h*.09,0,0,7);c.fill()}
  else if(n==="bowl"){c.fillStyle=lg(c,0,0,w,0,"#F0E6D4","#A89878");c.beginPath();c.moveTo(w*.04,h*.25);c.quadraticCurveTo(w*.1,h*.98,w/2,h*.98);c.quadraticCurveTo(w*.9,h*.98,w*.96,h*.25);c.fill();c.fillStyle="#FFF8E8";c.beginPath();c.ellipse(w/2,h*.25,w*.46,h*.16,0,0,7);c.fill();c.fillStyle="#7A5A40";c.beginPath();c.ellipse(w/2,h*.27,w*.36,h*.1,0,0,7);c.fill()}
  else if(n==="fill"){c.fillStyle="#FFFFFF";c.beginPath();c.ellipse(w/2,h/2,w*.45,h*.4,0,0,7);c.fill()}
  else if(n==="pot"){c.fillStyle=lg(c,0,0,w,h,"#C98258","#6A3A26");c.beginPath();c.ellipse(w*.5,h*.62,w*.34,h*.34,0,0,7);c.fill();c.fillRect(w*.04,h*.4,w*.2,h*.1);c.fillStyle="#8A5A3A";c.beginPath();c.ellipse(w*.5,h*.3,w*.2,h*.1,0,0,7);c.fill();c.fillStyle="#4A2A1A";c.beginPath();c.arc(w*.5,h*.16,w*.05,0,7);c.fill();
    c.strokeStyle="#4A2A1A";c.lineWidth=4;c.beginPath();c.arc(w*.86,h*.55,h*.2,-1.2,1.4);c.stroke()}
  else if(n==="tub"){c.fillStyle=lg(c,0,0,w,0,"#A87850","#5A3A22");c.fillRect(w*.1,h*.2,w*.8,h*.78);c.fillStyle="#C8A070";c.beginPath();c.ellipse(w/2,h*.2,w*.4,h*.1,0,0,7);c.fill();c.fillStyle="#F2E8D0";c.beginPath();c.ellipse(w/2,h*.2,w*.34,h*.07,0,0,7);c.fill();
    c.fillStyle="#3A2418";c.fillRect(w*.1,h*.45,w*.8,4);c.fillRect(w*.1,h*.75,w*.8,4);c.strokeStyle="#7A5A38";c.lineWidth=5;c.beginPath();c.moveTo(w*.55,h*.2);c.lineTo(w*.8,h*.02);c.stroke()}
  else if(n==="doorO"||n==="doorS"){c.fillStyle=wk;c.fillRect(0,0,w,h);c.fillStyle=n==="doorO"?lg(c,0,0,0,h,"#2A3A5A","#8A9AB0"):lg(c,0,0,0,h,"#7A5232","#4A2E1C");c.fillRect(w*.1,h*.06,w*.8,h*.94);
    if(n==="doorO"){c.fillStyle="#6A4630";c.beginPath();c.moveTo(w*.1,h*.06);c.lineTo(w*.3,h*.12);c.lineTo(w*.3,h*.98);c.lineTo(w*.1,h);c.fill()}
    else{c.strokeStyle="#2A180E";c.lineWidth=3;c.strokeRect(w*.2,h*.14,w*.6,h*.34);c.strokeRect(w*.2,h*.54,w*.6,h*.38);c.fillStyle="#B89A4A";c.fillRect(w*.7,h*.5,w*.08,h*.06)}}
  else if(n==="brazier"){c.fillStyle="#6A4A24";c.fillRect(w*.2,h*.55,5,h*.45);c.fillRect(w*.75,h*.55,5,h*.45);c.fillRect(w*.47,h*.6,5,h*.4);c.fillStyle=lg(c,0,h*.3,0,h*.65,"#B8883E","#5A3C1A");c.beginPath();c.moveTo(w*.08,h*.3);c.lineTo(w*.92,h*.3);c.lineTo(w*.74,h*.65);c.lineTo(w*.26,h*.65);c.fill();
    const g=c.createRadialGradient(w/2,h*.28,2,w/2,h*.28,w*.4);g.addColorStop(0,"#FFE08A");g.addColorStop(.5,"#FF8A3A");g.addColorStop(1,"rgba(255,90,30,0)");c.fillStyle=g;c.beginPath();c.ellipse(w/2,h*.28,w*.42,h*.2,0,0,7);c.fill()}
  else if(n==="altar"){c.fillStyle=lg(c,0,0,0,h*.14,"#9A4A34","#5A2418");c.fillRect(0,0,w,h*.14);c.fillStyle=lg(c,0,h*.14,0,h,"#7A3626","#3A1A12");c.fillRect(w*.04,h*.14,w*.92,h*.34);c.fillRect(w*.06,h*.45,w*.06,h*.55);c.fillRect(w*.88,h*.45,w*.06,h*.55);c.strokeStyle="#D9A93A";c.lineWidth=2;c.strokeRect(w*.08,h*.2,w*.84,h*.22)}
  else if(n==="tablet"){c.fillStyle="#3A1A12";c.fillRect(w*.2,h*.9,w*.6,h*.1);c.fillStyle=lg(c,0,0,w,0,"#8A4A32","#5A2418");rr(c,w*.18,0,w*.64,h*.92,6);c.fill();c.strokeStyle="#E8C873";c.lineWidth=3;c.beginPath();c.moveTo(w*.5,h*.1);c.lineTo(w*.5,h*.7);c.stroke();c.strokeRect(w*.28,h*.06,w*.44,h*.78)}
  else if(n==="zither"){c.fillStyle=lg(c,0,0,0,h,"#6A4630","#2A180E");rr(c,0,h*.15,w,h*.7,h*.2);c.fill();c.strokeStyle="#E8D8A8";c.lineWidth=1.5;for(let i=0;i<7;i++){c.beginPath();c.moveTo(w*.06,h*(.28+i*.07));c.lineTo(w*.94,h*(.28+i*.07));c.stroke()}c.fillStyle="#E8C873";for(let i=1;i<=7;i++){c.beginPath();c.arc(w*(.1+i*.1),h*.2,2.4,0,7);c.fill()}}
  else if(n==="candles"){for(const x of [.28,.72]){c.fillStyle="#B8883E";c.fillRect(w*(x-.12),h*.75,w*.24,h*.22);c.fillStyle="#C03A32";c.fillRect(w*(x-.07),h*.2,w*.14,h*.58);c.fillStyle="#FFD27A";c.beginPath();c.ellipse(w*x,h*.12,w*.05,h*.1,0,0,7);c.fill()}}
  else if(n==="oranges"){c.fillStyle="#E8DCC0";c.beginPath();c.ellipse(w/2,h*.85,w*.5,h*.14,0,0,7);c.fill();for(const [x,y] of [[.3,.6],[.7,.6],[.5,.3]]){c.fillStyle=lg(c,0,0,w,h,"#FFB04A","#D9701A");c.beginPath();c.arc(w*x,h*y,w*.2,0,7);c.fill()}}
  else if(n==="incense"){c.fillStyle="#8A5A32";c.fillRect(w*.42,h*.15,w*.16,h*.85);c.fillStyle="#FF8A3A";c.fillRect(w*.38,h*.05,w*.24,h*.12)}
  else if(n==="burner"){c.fillStyle=lg(c,0,0,w,0,"#C8984A","#6A4A20");c.beginPath();c.moveTo(w*.12,h*.3);c.lineTo(w*.88,h*.3);c.lineTo(w*.8,h*.9);c.lineTo(w*.2,h*.9);c.fill();c.fillStyle="#B8883E";c.beginPath();c.ellipse(w/2,h*.28,w*.42,h*.14,0,0,7);c.fill();c.fillStyle="#E0DCD8";c.beginPath();c.ellipse(w/2,h*.3,w*.3,h*.08,0,0,7);c.fill()}
  else if(n==="flute"){c.save();c.translate(w/2,h/2);c.rotate(-.12);c.fillStyle=lg(c,0,-h/2,0,h/2,"#E0C080","#8A6A32");c.fillRect(-w*.46,-h*.3,w*.92,h*.6);c.fillStyle="#3A2418";for(let i=0;i<5;i++){c.beginPath();c.arc(-w*.2+i*w*.12,0,2.2,0,7);c.fill()}c.restore()}
  else if(n==="clapper"){c.fillStyle=lg(c,0,0,w,0,"#B8884A","#6A4A28");c.fillRect(w*.1,h*.1,w*.34,h*.8);c.fillRect(w*.56,h*.1,w*.34,h*.8);c.fillStyle="#E8C873";c.fillRect(w*.1,h*.4,w*.8,h*.1)}
  else if(n==="slips"){for(let i=0;i<9;i++){c.fillStyle=lg(c,0,0,0,h,"#E8D8A0","#B89E62");c.fillRect(w*(.06+i*.1),h*.1,w*.08,h*.8)}c.fillStyle="#7A4A32";c.fillRect(w*.3,h*.1,w*.05,h*.8);c.fillRect(w*.65,h*.1,w*.05,h*.8)}
  else{c.fillStyle="#aa8866";c.fillRect(0,0,w,h)}}
function paintBack(c,w,h){const X=x=>(x+54)/468*w,Y=y=>(y+26)/832*h,D=WALL-300,Z=y=>Y(y+D); /* Z: wall lines drawn D below their ordered place */
  c.fillStyle=lg(c,0,0,0,Z(300),"#1E1A16","#4A3A2A","#3A2E22");c.fillRect(0,0,w,Z(300));
  c.fillStyle="#2A1E16";c.fillRect(0,0,w,Y(70));for(let x=-40;x<420;x+=90){c.fillRect(X(x),0,X(x+14)-X(x),Y(70))}
  c.fillStyle="rgba(210,180,120,.1)";c.fillRect(0,Y(70),w,Z(300)-Y(70));c.strokeStyle="rgba(60,40,24,.7)";c.lineWidth=2;for(let x=-40;x<420;x+=50){c.beginPath();c.moveTo(X(x),Z(90));c.lineTo(X(x),Z(290));c.stroke()}
  c.fillStyle="#3A2818";c.fillRect(0,Z(120),w,Z(128)-Z(120));
  c.fillStyle=lg(c,0,Z(196),0,Z(286),"#1A2A4A","#3A4A6A");c.fillRect(X(51),Z(196),X(180)-X(51),Z(286)-Z(196));c.strokeStyle="#2A1A10";c.lineWidth=3;c.strokeRect(X(51),Z(196),X(180)-X(51),Z(286)-Z(196));for(let i=1;i<4;i++){c.beginPath();c.moveTo(X(51+i*32),Z(196));c.lineTo(X(51+i*32),Z(286));c.stroke()}
  c.fillStyle="rgba(240,226,190,.5)";c.fillRect(X(180),Z(196),X(297)-X(180),Z(300)-Z(196));
  for(const l of LANT){const g=c.createRadialGradient(X(l[0]),Y(l[1]),2,X(l[0]),Y(l[1]),X(58)-X(0));g.addColorStop(0,"rgba(255,210,120,.9)");g.addColorStop(1,"rgba(255,160,60,0)");c.fillStyle=g;c.fillRect(X(l[0]-70),Y(l[1]-70),X(140)-X(0),Y(140)-Y(0));c.fillStyle="#C8603A";c.beginPath();c.ellipse(X(l[0]),Y(l[1]),X(20)-X(0),Y(28)-Y(0),0,0,7);c.fill()}
  c.fillStyle="#2A1810";c.fillRect(0,Y(WALL),w,Y(WALL+6)-Y(WALL));
  c.fillStyle=lg(c,0,Y(WALL+6),0,h,"#4A3220","#120C08","#2A1C12");c.fillRect(0,Y(WALL+6),w,h);
  c.strokeStyle="rgba(10,6,4,.5)";c.lineWidth=1.5;for(let y=WALL+24;y<780;y+=26){c.beginPath();c.moveTo(0,Y(y));c.lineTo(w,Y(y));c.stroke()}
  const g=c.createRadialGradient(X(180),Y(480),4,X(180),Y(480),X(190)-X(0));g.addColorStop(0,"rgba(255,200,120,.35)");g.addColorStop(1,"rgba(255,160,60,0)");c.fillStyle=g;c.fillRect(0,Y(WALL),w,h-Y(WALL));
  c.fillStyle=lg(c,0,Y(690),0,h,"rgba(0,0,0,0)","rgba(8,5,3,.85)");c.fillRect(0,Y(690),w,h-Y(690))}
function paintPlate(c,w,h){c.fillStyle=lg(c,0,0,0,h,"#2A2418","#120C08","#4A3220");c.fillRect(0,0,w,h);
  let g=c.createRadialGradient(w/2,h*.34,2,w/2,h*.34,w*.6);g.addColorStop(0,"rgba(255,224,150,.95)");g.addColorStop(1,"rgba(255,160,60,0)");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="#7A3626";c.fillRect(w*.34,h*.4,w*.32,h*.04);c.fillStyle="#FFE3A0";c.fillRect(w*.47,h*.31,w*.06,h*.09);
  c.fillStyle="#6A4630";c.fillRect(w*.05,h*.56,w*.9,h*.07);for(let i=0;i<8;i++){c.fillStyle=["#A8543A","#7A4A6C","#C79A4B","#6C86B0","#E9DEC4","#3A4A7A","#8A6A3A","#D9B8A4"][i];c.fillRect(w*(.08+i*.11),h*.48,w*.08,h*.08);c.fillStyle="#E8C8A0";c.beginPath();c.arc(w*(.12+i*.11),h*.46,w*.03,0,7);c.fill()}
  for(let i=0;i<6;i++){c.fillStyle="rgba(255,190,100,.9)";c.beginPath();c.ellipse(w*(.62+i*.06),h*(.2-(i%3)*.04),3,4,0,0,7);c.fill()}}
})();
