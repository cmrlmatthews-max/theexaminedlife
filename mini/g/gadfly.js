/* The Gadfly (gadfly): Socrates, Level II. Brief C.8 of examined-life-build-plan-6.md (take-over run, December 2026).
   Fixed camera (180,390), tight cover 468 x 832 (art/FRAMES-l1.md). The player is the gadfly (no Wanderer). Art handoff: tools/kits/p51/gadfly.art.md.
   Rules: drag and the fly follows the finger (sting on release); tap darts to the point and stings on arrival; pad arrows fly, A stings. Sting rest .22 s.
   A sleeper mumbles now and then: a bubble with a belief icon shows 3.4 s. Sting it: it cracks and the person wakes and questions both neighbours;
   a neighbour with the same belief wakes after a ripple and questions on. A sting on a sleeper who is not speaking = useless++ (swatted, .3 s knock-back).
   Stage I six citizens (one bubble at a time, no chain, no hazard). Stage II twelve in two rows, runs of 2-4, two bubbles at once, the horse's tail
   glows 1.25 s then swishes (tail++ if it catches the fly). Stage III three districts (runs of 3-5, one speaker per district); a district awake lights a lamp
   on the horse; three lamps light the nose; one sting on it stands the horse. Lanterns: 2 = tail <= 2 and useless <= 2; 3 = tail 0, useless 0, a chain of 4+. */
(function(){const P=window.PAINT,W=360,H=780;
const ART={back1:"ddf9096e54bc29897b35deb57057f0d0.webp",back2:"70128ebab68c92d0d90aabe04e9f0e6d.webp",props:"d22c0fbdea8f870b9eff6f3b43cb550d.webp",horse:"87959651b89b9aecd761727163904939.webp",people:"46f952f6ecf37034c4404f7d98155833.webp",plate:"607dc19207f735a2297878efe2cd239b.webp"}; /* back1: the painted agora with its light strip evened out; people, props and horse are repacked at about 2 px per unit */
/* ---------- constants (design units 360 x 780) ---------- */
const COVER=[468,832,-54,-26],B2DY=-12; /* tight cover; back2 (the painted city) sits B2DY units higher so its three strips meet D3Y */ /* tight cover: node width, height, x, y (FRAMES-l1.md) */
const GROUND=322,THUMB=660; /* ridge crest y (the horse lies on it); taps below this y are the thumb zone */
const FLYB=[12,348,62,652],FLY0=[180,560]; /* fly bounds x0,x1,y0,y1; start position */
const VMAX=620,KEYV=190,ARR=5,REST=.22,BUBT=3.4,RIP=.45,WAKET=.9; /* fly top speed u/s, arrow speed, arrival radius, sting rest s, bubble life s, ripple hop s, wake blink s */
const SOC=[168,700],SOCCL=[150,640],FING=[-12,-101]; /* Socrates feet; where he walks to drop the cloak; fingertip offset from his feet in the finger pose */
const CUP=[236,592],CLOAK=[128,592]; /* artifacts on the paving at the foot of the steps */
const ROWY=[446,528],D3Y=[410,524,628],SC3=.8,BOFF=[82,73]; /* Stage I-II row feet y; Stage III band feet y; Stage III citizen scale; bubble centre above feet (stage I-II, III) */
const HT={doze:44,wake:54,argue:64}; /* citizen heights in units (the painted figures) */
const S12X=i=>78+48*i; /* Stage I-II x of citizen i in a row */
const TAILR=[44,262],TAILL=190; /* tail root; tail length = hit radius */
const WARN=1.25,SWISH=.5,TREST=.7,TAILGAP=[null,[2.2,3.4],[.2,1.4]]; /* tail glow s, swish s, return s, idle gap by stage */
const GAPS=[[3,4.5],[9,12],[6.5,9.5]],CD0=[[1.8],[1.8,5],[2,6,10]]; /* seconds between one bubble and the next in a slot, by stage; first delays */
const HB={body:[150.56,GROUND],tail:TAILR,stand:[180,GROUND]},SS=.92; /* horse part positions; SS = standing horse scale (hooves on y 320 both lying and standing) */
const LK=.96,HSC=.82,HROT=14,HJ=[245.6,172.2],HJP=[28,190]; /* painted lying horse: body and head scaled LK about the ground point under the tail root (44,322); the head piece scaled HSC and turned HROT degrees nose-down about its neck joint HJ (world), whose anchor in the head cell is HJP px; the head covers the neck stump */ /* horse part positions (art order: horse sheet) */
const LAMPS=[[120,214],[208,183],[282,171]],NOSE=[338,242]; /* flank (on the body), neck (on the mane crest), ear (behind the ears); the painted muzzle */ /* lamps: flank (market), neck (gymnasium), ear (harbour); the nose */
const PE={cw:240,ch:286,fy:272,k:2.25,gw:240/2.25,gh:286/2.25}; /* people sheet cell px (960 x 1716), feet line px (soles), px per unit, cell size in units */ /* people sheet cell px, feet line px, px per unit, cell size in units */
const PR={bubble:[0,0,62],crack:[1,0,62],"shard-a":[2,0,20],"shard-b":[3,0,20],"shard-c":[4,0,20],crown:[0,1,36],coin:[1,1,36],laurel:[2,1,36],scroll:[3,1,36],sword:[4,1,36],mask:[0,2,36],
  ring:[1,2,70],cup:[2,2,36],cloak:[3,2,64],lamp:[4,2,40],"lamp-lit":[0,3,40],"fly-a":[1,3,36],"fly-b":[2,3,36]}; /* props: col,row of the code stand-in sheet (cell 64 px), game size of the cell in units */
const PRA={"bubble":[2,2,124,124],"crack":[128,2,124,124],"shard-a":[254,2,40,40],"shard-b":[296,2,40,40],"shard-c":[338,2,40,40],"crown":[380,2,72,72],"coin":[454,2,72,72],"laurel":[528,2,72,72],"scroll":[2,128,72,72],"sword":[76,128,72,72],"mask":[150,128,72,72],"ring":[224,128,140,140],"cup":[366,128,72,72],"cloak":[440,128,128,128],"lamp":[2,270,80,80],"lamp-lit":[84,270,80,80],"fly-a":[166,270,72,72],"fly-b":[240,270,72,72]}; /* painted props atlas rects px (640 x 352), each cell drawn at its game size (2 px per unit) */
const HR={"stand-a":[0,0,640,640],"stand-b":[640,0,640,640],body:[0,640,800,384],head:[800,640,320,384],tail:[1120,640,160,384]}; /* horse sheet rects px (game size = half) */
const BEL=["crown","coin","laurel","scroll","sword","mask"];
const SAY=["Power makes right","Money is the good life","Fame is what matters","I already know","Might wins","Looking good is being good"];
const GOLD=0xF5C66A,LEAD=0x100B15,BT=3.8;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,eo=k=>1-Math.pow(1-k,3),eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const snd=n=>{if(typeof sfx==="function")try{sfx("gf_"+n)}catch(e){}};
/* sounds (code synth, short and soft; each has a visual cue in view) */
if(typeof SFX!=="undefined"&&typeof aTone==="function"&&!SFX.gf_sting){Object.assign(SFX,{
  gf_mumble:()=>{aTone(AN(-17),.5,{v:.035,type:"triangle",lp:500,to:AN(-14)});aTone(AN(-8),.3,{v:.022,at:.2,lp:900,to:AN(-3)})},
  gf_sting:()=>{aNoise(.09,{type:"highpass",f:3200,to:5200,q:.7,v:.04});aTone(AN(24),.06,{v:.035,type:"square",lp:3000})},
  gf_crack:()=>aNoise(.14,{type:"bandpass",f:2600,to:1800,q:1.2,v:.04}),
  gf_wake:()=>{aTone(AN(-5),.55,{v:.04,type:"triangle",lp:1600,to:AN(2)});aArp([0,4,7],.07,{d:.5,v:.035,lp:2000,at:.12})},
  gf_ripple:()=>aArp([7,11,14,19],.06,{d:.45,v:.04,lp:3200}),
  gf_tailwarn:()=>aNoise(1.15,{type:"bandpass",f:260,to:900,q:.8,a:.9,v:.05}),
  gf_swish:()=>aNoise(.42,{type:"bandpass",f:1500,to:280,q:.7,a:.05,v:.07}),
  gf_useless:()=>{aTone(AN(-12),.14,{to:AN(-17),v:.05,type:"triangle",lp:700});aNoise(.06,{f:600,q:.5,v:.03})},
  gf_lamp:()=>{aTone(AN(12),1.2,{v:.06,type:"triangle",lp:2400});aTone(AN(12)*2.76,.8,{v:.02,lp:3200});aArp([0,7],.1,{d:.6,v:.03,lp:2600,at:.1})},
  gf_nose:()=>aArp([12,16,19,24],.12,{d:.9,v:.04,lp:3200}),
  gf_horse:()=>{aTone(AN(-24),1.3,{to:AN(-17),v:.07,type:"sawtooth",lp:520,a:.12});aTone(AN(-12),.9,{at:.15,to:AN(-6),v:.04,type:"triangle",lp:1100});aArp([0,4,7,12,16],.09,{d:1.6,v:.05,lp:3000,at:.5})},
  gf_gift:()=>aArp([12,19,24],.12,{d:.7,v:.04,lp:3000})});
  if(typeof GAP!=="undefined"){Object.assign(GAP,{gf_mumble:.5,gf_sting:.1,gf_crack:.1,gf_wake:.12,gf_ripple:.2,gf_tailwarn:1,gf_swish:.4,gf_useless:.2,gf_lamp:1,gf_horse:2})}}

/* ---------- rules ---------- */
const rnd=s=>{s.seed=(s.seed*16807)%2147483647;return s.seed/2147483647};
const rr=(s,a,b)=>a+(b-a)*rnd(s);
const bubY=c=>c.y-BOFF[c.sc<1?1:0]; /* bubble centre y */
function cit(s,L,x,y,sc,d,b,rid,ty){const c={i:L.length,x,y,sc,d,b,r:rid,ty,nb:[],st:"doze",wt:0,bub:null,ph:rnd(s)*6.28};L.push(c);return c}
/* a row of citizens in runs (same belief); neighbours are the citizens beside them in the row */
function row(s,L,xs,y,sc,d,runs,bels,t0){const i0=L.length;let k=0;
  runs.forEach((n,ri)=>{const rid=s.rid++;for(let j=0;j<n;j++,k++)cit(s,L,xs[k],y,sc,d,bels[ri],rid,(k+t0)%6)});
  for(let i=i0;i<L.length;i++){if(i>i0)L[i].nb.push(i-1);if(i<L.length-1)L[i].nb.push(i+1)}}
function mkCit(s,n){const L=[];s.rid=0;
  if(n===0){const B=[2,0,4,1,5,3];for(let i=0;i<6;i++)cit(s,L,S12X(i),ROWY[i%2],1,-1,B[i],s.rid++,i)}
  else if(n===1){const xs=[0,1,2,3,4,5].map(S12X);row(s,L,xs,ROWY[0],1,-1,[2,2,2],[0,1,2],0);row(s,L,xs,ROWY[1],1,-1,[3,3],[3,4],3)}
  else{const a=[0,1,2,3,4,5,6,7,8].map(k=>196+(k-4)*32),b=[0,1,2,3,4,5,6,7].map(k=>180+(k-3.5)*38),c=[0,1,2,3,4,5,6].map(k=>180+(k-3)*40);
    row(s,L,a,D3Y[0],SC3,0,[3,3,3],[4,5,2],0);row(s,L,b,D3Y[1],SC3,1,[4,4],[0,3],3);row(s,L,c,D3Y[2],SC3,2,[3,4],[1,2],1)}
  return L}
function setStage(s,n){s.st=n;s.stT=0;s.out=null;s.rip=[];s.cap=null;s.cit=mkCit(s,n);
  s.slots=CD0[n].map((cd,i)=>({cd,who:-1,d:n===2?i:-1}));
  s.hz={ph:"idle",t:0,nx:n?rr(s,TAILGAP[n][0],TAILGAP[n][1])+1:0,ang:90,pang:90,hit:false,lamps:[0,0,0],lampT:[0,0,0],nose:false,up:0,upT:0};
  s.fly={x:FLY0[0],y:FLY0[1],tx:FLY0[0],ty:FLY0[1],hold:false,arm:false,armT:0,rest:0,stun:0,face:1,sw:0,key:false,kx:0,ky:0};
  s.soc={x:SOC[0],y:SOC[1],pose:"stand",face:1}}
function goStage(s,n){if(typeof stageUp==="function")stageUp(s,n);setStage(s,n)} /* stageUp (page) gives the cleared stage's artifact and shows the banner */
const setT=(f,x,y)=>{f.tx=cl(x,FLYB[0],FLYB[1]);f.ty=cl(y,FLYB[2],FLYB[3])};
const inTail=(x,y,pad)=>{const dx=x-TAILR[0],dy=y-TAILR[1],d=Math.hypot(dx,dy);if(d>TAILL+pad)return false;const a=Math.atan2(dy,dx)*57.2958;return a>=-10&&a<=100};
const hot=s=>s.st>0&&!s.hz.up&&(s.hz.ph==="warn"||s.hz.ph==="swish");
function tryCount(s){if((s.useless+s.tail)%3===0&&typeof miniTry==="function")miniTry()} /* every 3rd wrong sting or tail hit counts as a try (Walk on can show after a struggle) */
/* input: taps (press), the held finger, releases (arm the sting), arrows, A */
const camOf=s=>{if(s.st===2&&!s.rm&&!P.rm){const e=eio(cl(s.stT/1.6,0,1));return{z:lerp(1.18,1,e),y:lerp(470,390,e)}}return{z:1,y:390}}; /* Stage III pull-back: zoom 1.18 on the market row, easing to the full view over 1.6 s */
const w2=(s,p)=>{const c=camOf(s);return{x:180+(p.x-180)/c.z,y:c.y+(p.y-390)/c.z}}; /* screen point to world point */
/* input: taps (press), the held finger, releases (a TAP arms the sting; a drag only flies), arrows, A */
function input(s,inp){const f=s.fly;
  for(const tp of inp.taps||[]){if(tp.y>THUMB)continue;const w=w2(s,tp);setT(f,w.x,w.y);f.hold=true;f.arm=false;f.key=false;f.px=tp.x;f.py=tp.y;f.pt=s.t;f.mv=false;s.fx.push(["tap",w.x,w.y])}
  if(inp.down&&f.hold){const w=w2(s,inp.down);setT(f,w.x,w.y);if(Math.hypot(inp.down.x-f.px,inp.down.y-f.py)>=12)f.mv=true}
  if(f.hold&&((inp.ups&&inp.ups.length)||(!inp.down&&!(inp.taps&&inp.taps.length)))){f.hold=false;if(!f.mv&&s.t-f.pt<.35){f.arm=true;f.armT=0}}
  const dx=inp.dx||0,dy=inp.dy||0;
  if(dx||dy){const m=Math.hypot(dx,dy);f.key=true;f.kx=dx/m;f.ky=dy/m;f.hold=false;f.arm=false}else if(f.key){f.key=false;f.tx=f.x;f.ty=f.y}
  if(inp.aTap)sting(s)}
function flyStep(s,dt){const f=s.fly;f.rest=Math.max(0,f.rest-dt);f.sw=Math.max(0,f.sw-dt);
  if(f.stun>0){f.stun-=dt;f.arm=false}
  else if(f.key){f.x=cl(f.x+f.kx*KEYV*dt,FLYB[0],FLYB[1]);f.y=cl(f.y+f.ky*KEYV*dt,FLYB[2],FLYB[3]);f.tx=f.x;f.ty=f.y;if(f.kx)f.face=f.kx>0?1:-1}
  else{const dx=f.tx-f.x,dy=f.ty-f.y,d=Math.hypot(dx,dy);if(d>.01){const v=Math.min(VMAX,Math.max(70,d*10)),st=Math.min(d,v*dt);f.x+=dx/d*st;f.y+=dy/d*st;if(Math.abs(dx)>3)f.face=dx>0?1:-1}}
  if(f.arm){f.armT+=dt;if(Math.hypot(f.tx-f.x,f.ty-f.y)<=ARR){f.arm=false;sting(s)}else if(f.armT>1.6)f.arm=false}}
/* a sting at the fly's place: the nose (Stage III, lit), a bubble, a speaker's body, a sleeper who is not speaking (swat) */
function sting(s){const f=s.fly;if(s.out||f.stun>0||f.rest>0)return;f.rest=REST;f.sw=.18;s.stings++;snd("sting");s.fx.push(["sting",f.x,f.y]);
  if(s.st===2&&s.hz.nose&&!s.hz.up&&Math.abs(f.x-NOSE[0])<=30&&Math.abs(f.y-NOSE[1])<=30){horseUp(s);return}
  let best=null,bd=1e9;
  for(const c of s.cit){if(!c.bub)continue;const dx=Math.abs(f.x-c.x),dy=Math.abs(f.y-bubY(c));if(dx<=22&&dy<=22&&dx+dy<bd){bd=dx+dy;best=c}}
  if(best){hitBubble(s,best);return}
  for(const c of s.cit){if(c.st!=="doze")continue;const k=c.sc;
    if(Math.abs(f.x-c.x)<=20*k&&f.y>=c.y-(HT.doze+4)*k&&f.y<=c.y+8){if(c.bub)hitBubble(s,c);else swat(s,c);return}}}
function swat(s,c){const f=s.fly;s.useless++;tryCount(s);let ax=f.x-c.x,ay=f.y-(c.y-20);if(!ax&&!ay)ay=-1;const n=Math.hypot(ax,ay);
  f.x=cl(f.x+ax/n*30,FLYB[0],FLYB[1]);f.y=cl(f.y+ay/n*30,FLYB[2],FLYB[3]);f.tx=f.x;f.ty=f.y;f.arm=false;f.hold=false;f.stun=.3;snd("useless");s.fx.push(["useless",f.x,f.y])}
function wake(s,c){c.st="wake";c.wt=0;c.bub=null;s.fx.push(["wake",c.x,c.y])}
function hitBubble(s,c){const ch={n:1};s.fx.push(["crack",c.x,bubY(c)]);snd("crack");snd("wake");wake(s,c);s.chain=Math.max(s.chain,1);if(c.nb.length)s.rip.push({i:c.i,t:RIP,b:c.b,ch})}
/* the ripple: a woken citizen questions both neighbours; the same belief wakes after RIP s and questions on, another belief only gets a "?" */
function ripples(s,dt){const q=s.rip;for(let k=q.length-1;k>=0;k--){const e=q[k];e.t-=dt;if(e.t>0)continue;q.splice(k,1);const c=s.cit[e.i];
  s.fx.push(["ripple",c.x,c.y-HT.wake*c.sc*.5]);snd("ripple");
  for(const j of c.nb){const n=s.cit[j];if(n.st!=="doze")continue;
    if(n.b===e.b){wake(s,n);e.ch.n++;s.chain=Math.max(s.chain,e.ch.n);q.push({i:j,t:RIP,b:e.b,ch:e.ch})}
    else s.fx.push(["q",n.x,n.y-HT.doze*n.sc-8*n.sc])}}}
function bubbles(s,dt){if(s.cap)s.cap.t+=dt;for(const c of s.cit){c.wt+=dt;if(c.st==="wake"&&c.wt>=WAKET)c.st="argue";
  if(c.bub){c.bub.t+=dt;if(c.bub.t>=BUBT){c.bub=null;s.fx.push(["fade",c.x,bubY(c)])}}}}
const speaking=(s,r)=>{for(const c of s.cit)if(c.bub&&c.r===r)return true;return false};
/* mumbling: each slot opens one bubble, waits a gap, opens the next (a run never has two speakers) */
function mumble(s,dt){if(s.out)return;const g=GAPS[s.st];
  for(const sl of s.slots){
    if(sl.who>=0){const c=s.cit[sl.who];if(c.bub&&c.st==="doze")continue;sl.who=-1;sl.cd=rr(s,g[0],g[1])}
    if(sl.cd>0){sl.cd-=dt;continue}
    let n=0;for(const c of s.cit)if(c.st==="doze"&&!c.bub&&(sl.d<0||c.d===sl.d)&&!speaking(s,c.r))n++;
    if(!n){sl.cd=.4;continue}
    let k=Math.floor(rnd(s)*n);
    for(const c of s.cit)if(c.st==="doze"&&!c.bub&&(sl.d<0||c.d===sl.d)&&!speaking(s,c.r)){if(k--===0){c.bub={t:0};sl.who=c.i;s.cap={t:0,b:c.b};snd("mumble");s.fx.push(["mumble",c.x,bubY(c)]);break}}}}
/* the horse's tail: glows WARN s (the wedge shows its reach), swishes SWISH s from hanging to nearly level, returns; a swish that crosses the fly knocks it back */
function tail(s,dt){const h=s.hz;if(s.st===0||h.up)return;h.t+=dt;h.pang=h.ang;
  if(h.ph==="idle"){if(h.t>=h.nx){h.ph="warn";h.t=0;h.hit=false;snd("tailwarn")}}
  else if(h.ph==="warn"){if(h.t>=WARN){h.ph="swish";h.t=0;h.pang=90;snd("swish")}}
  else if(h.ph==="swish"){h.ang=90-85*eo(Math.min(1,h.t/SWISH));hitTail(s);if(h.t>=SWISH){h.ph="rest";h.t=0}}
  else{h.ang=5+85*eio(Math.min(1,h.t/TREST));if(h.t>=TREST){h.ph="idle";h.t=0;h.ang=90;h.nx=rr(s,TAILGAP[s.st][0],TAILGAP[s.st][1])}}}
function hitTail(s){const h=s.hz,f=s.fly;if(h.hit||f.stun>0)return;const dx=f.x-TAILR[0],dy=f.y-TAILR[1],d=Math.hypot(dx,dy);if(d>TAILL+8||d<4)return;
  const a=Math.atan2(dy,dx)*57.2958;if(a<h.ang-7||a>Math.max(h.pang,h.ang)+7)return;
  h.hit=true;s.tail++;tryCount(s);f.x=cl(f.x+dx/d*70,FLYB[0],FLYB[1]);f.y=cl(f.y+dy/d*70,FLYB[2],FLYB[3]);f.tx=f.x;f.ty=f.y;f.arm=false;f.hold=false;f.stun=.5;s.fx.push(["tailhit",f.x,f.y]);snd("useless")}
/* Stage III: a district fully awake lights its lamp; three lamps light the nose */
function districts(s,dt){if(s.st!==2)return;const h=s.hz;
  for(let d=0;d<3;d++){if(h.lamps[d]){h.lampT[d]+=dt;continue}let all=true,any=false;for(const c of s.cit)if(c.d===d){any=true;if(c.st==="doze"){all=false;break}}
    if(any&&all){h.lamps[d]=1;h.lampT[d]=0;snd("lamp");s.fx.push(["lamp",LAMPS[d][0],LAMPS[d][1]])}}
  if(!h.nose&&h.lamps[0]&&h.lamps[1]&&h.lamps[2]){h.nose=true;snd("nose")}}
function horseUp(s){s.hz.up=1;s.hz.upT=0;s.out={k:"horse",t:0};snd("horse");s.fx.push(["horse",NOSE[0],NOSE[1]])}
function checkEnd(s){if(s.st>1)return;for(const c of s.cit)if(c.st==="doze")return;s.out={k:s.st===0?"cup":"cloak",t:0}}
/* each stage ends with an outro that shows its artifact; the last one returns "win" */
function stepOut(s,dt){const o=s.out,so=s.soc;o.t+=dt;const t=o.t;
  if(o.k==="cup"){so.pose=t>.3&&t<1.7?"ask":"stand";if(t>.4&&!o.a){o.a=1;snd("gift")}if(t>=2.2){goStage(s,1)}return}
  if(o.k==="cloak"){if(t<1.2){const e=eio(t/1.2);so.pose="stride";so.x=lerp(SOC[0],SOCCL[0],e);so.y=lerp(SOC[1],SOCCL[1],e);so.face=-1}
    else{so.x=SOCCL[0];so.y=SOCCL[1];so.pose=t<2.1?"ask":"stand"}
    if(t>1.3&&!o.a){o.a=1;snd("gift")}if(t>=2.9){goStage(s,2)}return}
  s.hz.upT=t;so.pose=t>1.4?"finger":"stand";if(t>=3.8)return"win"}

P.game({id:"gadfly",who:"socrates",land:"l2",title:"The Gadfly",
  setup:["Athens is a noble horse, and a very sleepy one.","Someone has to keep it awake. Mind the tail."],
  how:"Fly with your finger. Sting a belief while someone’s saying it.",
  goal:"Wake the sleepers by stinging each belief while it’s spoken.",
  ctl:"Drag to fly; tap a speech bubble to sting it (arrow keys fly, Z stings).",
  stages:["The Sleepers","The Chain","Athens"],
  lines:[null,"Look, they’re asking each other now. That’s how it spreads.","Now the horse itself. It won’t thank you."],
  win:"Wide awake, and furious with us both. Good. That’s the job.",
  walk:["Take the cup. I kept my promise to the city’s laws, even when it cost me.","Take the cloak. I never needed a better one to ask good questions.","Keep the little fly. Cities always need one."],
  fl:["The sleepers stirred.","You stung what was spoken, and kept clear of the tail.","No swats, no swishes, and a whole row woke at one word."],
  flNext:["Sting only a bubble that’s showing, and keep clear of the tail.","Stay clean: no swats, no swishes, and wake a whole row with one sting."],
  art:ART,
  init(s){Object.assign(s,{seed:4217,fx:[],tail:0,useless:0,chain:0,stings:0});setStage(s,0)},
  toStage(s,n){goStage(s,n)},
  step(s,dt,inp){if(s.won)return"win";s.stT+=dt;
    if(!s.out)input(s,inp);else{const f=s.fly;f.hold=false;f.arm=false;if(inp.down||(inp.taps&&inp.taps.length))f.key=false}
    flyStep(s,dt);bubbles(s,dt);ripples(s,dt);mumble(s,dt);tail(s,dt);districts(s,dt);
    if(s.out){if(stepOut(s,dt)==="win"){s.won=true;return"win"}}else checkEnd(s)},
  rate(s){const t=s.tail||0,u=s.useless||0;return t===0&&u===0&&(s.chain||0)>=4?3:t<=2&&u<=2?2:1},
  /* auto: taps the oldest bubble that still has a second left, keeps out of the tail's wedge, stings the nose when it is lit */
  auto(s,inp){if(s.out||s.won)return;const f=s.fly;if(f.stun>0||f.arm||f.hold)return;const h=s.hz,hz=hot(s);
    if(hz&&inTail(f.x,f.y,24)){P.autoTap(inp,300,455);return}
    if(s.st===2&&h.nose){P.autoTap(inp,NOSE[0],NOSE[1]);return}
    let best=null,bt=-1;for(const c of s.cit){const b=c.bub;if(!b||b.t>BUBT-1.2||(hz&&inTail(c.x,bubY(c),34)))continue;if(b.t>bt){bt=b.t;best=c}}
    if(best)P.autoTap(inp,best.x,bubY(best))},

  /* ---------- view ---------- */
  build(s){const V={T:{},stg:null,bst:-1,ext:[],crk:[],shd:[],rng:[],qs:[]};s.V=V;
    V.scene=P.scene({land:"l2",layers:[{key:"back1",depth:1},{key:"back2",depth:1,alpha:0}],fallback:{sky:["#16313c","#d9a56a"]}});
    if(!P.tex("back1"))V.scene.setLayer("back1",P.make("gf6-back1",234,416,(c,w,h)=>paintBack(c,w,h,0)));
    if(!P.tex("back2"))V.scene.setLayer("back2",P.make("gf6-back2",234,416,(c,w,h)=>paintBack(c,w,h,1)));
    V.lay={};for(const L of V.scene.layers){const n=L.node;n.width=COVER[0];n.height=COVER[1];n.x=COVER[2];n.y=COVER[3]+(L.key==="back2"&&P.tex("back2")?B2DY:0);V.lay[L.key]=L}
    V.grade=P.grade&&P.grade("l2");P.vignette&&P.vignette({strength:.4});V.bloomF=P.bloom&&P.bloom({strength:.4});
    V.key=P.light({x:70,y:120,r:260,color:0xFFD9A0,intensity:.25,flicker:.15});
    V.dust=P.particles&&P.particles("dust",{x:0,y:200,w:W,h:520,parent:P.over,rate:5});
    V.hc=new PIXI.Container();V.hc.zIndex=5;V.hc.sortableChildren=true;P.world.addChild(V.hc);
    V.figs=new PIXI.Container();V.figs.zIndex=15;V.figs.sortableChildren=true;P.world.addChild(V.figs);
    V.top=new PIXI.Container();V.top.zIndex=30;V.top.sortableChildren=true;P.world.addChild(V.top);
    buildHorse(V);
    V.soc=mkSoc(V,s);V.sh=P.shadow&&V.soc.c?P.shadow(V.soc.c,{w:54,h:12,alpha:.4}):null;
    V.fly=P.sprite(ptex(V,"fly-a"),{x:FLY0[0],y:FLY0[1],w:PR["fly-a"][2],h:PR["fly-a"][2],parent:V.top,z:50});V.flyL=P.light({r:30,color:0xFFF0C0,intensity:.55});
    for(let i=0;i<4;i++)V.crk.push({sp:P.sprite(ptex(V,"crack"),{w:PR.crack[2],h:PR.crack[2],parent:V.top,z:40,alpha:0}),t:9,x:0,y:0});
    for(let i=0;i<9;i++)V.shd.push({sp:P.sprite(ptex(V,["shard-a","shard-b","shard-c"][i%3]),{w:20,h:20,parent:V.top,z:41,alpha:0}),t:9,x:0,y:0,vx:0,vy:0,r:0});
    for(let i=0;i<6;i++)V.rng.push({sp:P.sprite(ptex(V,"ring"),{w:70,h:70,parent:V.top,z:12,alpha:0,blend:"add"}),t:9,x:0,y:0});
    for(let i=0;i<4;i++)V.qs.push({sp:P.sprite(qTex(),{w:22,h:22,parent:V.top,z:42,alpha:0}),t:9,x:0,y:0});
    V.cap=P.sprite(capTex(0),{x:W/2,y:86,parent:P.ui,alpha:0,z:20});V.capB=-1;
    V.dawn=P.sprite(P.make("gf6-dawn",8,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(255,201,138,0)");g.addColorStop(.55,"rgba(255,190,120,.55)");g.addColorStop(1,"rgba(255,150,90,.15)");c.fillStyle=g;c.fillRect(0,0,w,h)}),{x:W/2,y:H/2,w:W+40,h:H+40,parent:P.ui,alpha:0,z:-2,blend:"add"});
    V.plate=P.sprite(P.tex("plate")||P.make("gf6-plate",90,195,paintPlate),{x:W/2,y:H/2,w:W,h:H,parent:P.ui,alpha:0,z:50});
    P.paperGrain&&P.paperGrain(.08);Object.assign(P.cam,{x:W/2,tx:W/2,y:H/2,ty:H/2,k:3});if(P.wash)P.wash("in",{dur:.6})},
  view(s,t){const V=s.V;if(!V)return;const rm=P.rm||!!s.rm,f=s.fly,h=s.hz;
    if(V.bst!==s.st)buildStage(s,V);
    const k=Math.min(1,s.stT/.7);if(V.old){V.old.alpha=1-k;if(k>=1){V.old.destroy({children:true});V.old=null}}V.stg.alpha=V.old?k:1;
    V.lay.back1.node.alpha=s.st===2?(V.old?1-k:0):1;V.lay.back2.node.alpha=s.st===2?(V.old?k:1):0;
    const dw=dawnOf(s);V.dawn.alpha=(h&&h.up?.3:.42)*dw;V.key.set({intensity:.25+.3*dw,r:260+90*dw});
    const cm=camOf(s);V.cam=cm;Object.assign(P.cam,{x:W/2,tx:W/2,y:cm.y,ty:cm.y,zoom:cm.z,tz:cm.z});
    for(const e of s.fx)fxEvent(V,e,rm);s.fx.length=0;
    viewHorse(s,V,t,rm);viewStage(s,V,t,rm);
    /* Socrates: calm; breathes a little */
    const so=s.soc;V.soc.pose(so.pose);V.soc.face(so.face);V.soc.move(so.x,so.y);
    /* the fly: wings flap, a sting is a quick squash, a knock-back blinks */
    const fr=Math.floor(t/(rm?260:70))%2;V.fly.texture=ptex(V,fr?"fly-a":"fly-b");const sq=f.sw>0?1+.35*Math.sin(Math.PI*(1-f.sw/.18)):1;
    V.fly.position.set(f.x,f.y+(rm?0:Math.sin(t/60)*1.4));V.fly.scale.set(PR["fly-a"][2]/ (V.fly.texture.width||1)*(f.face<0?-1:1)*sq,PR["fly-a"][2]/(V.fly.texture.height||1)/Math.sqrt(sq));
    V.fly.alpha=f.stun>0&&Math.floor(t/90)%2?.45:1;V.flyL.set({x:f.x,y:f.y,intensity:.55});
    if(s.cap){const c=s.cap;if(V.capB!==c.b){V.capB=c.b;V.cap.texture=capTex(c.b)}V.cap.alpha=cl(1-(c.t-2.2)/.8,0,1)*cl(c.t/.2,0,1)}else V.cap.alpha=0;fxTick(V,rm)},
  bloom(s,k,t){const V=s.V;if(!V)return;this.view(s,t);bloomView(s,V,k)},
  release(){}});

/* ---------- view helpers ---------- */
const dawnOf=s=>{const h=s.hz;if(!h)return 0;if(h.up)return .6+.4*Math.min(1,h.upT/2.4);return [0,.18,.34][s.st]+.07*(h.lamps[0]+h.lamps[1]+h.lamps[2])};
/* a texture for one cell: the painted sheet, or the code stand-in sheet (same layout at a quarter size) */
function cell(V,key,sheet,rect,k,base,prect){const n=sheet+key;if(V.T[n])return V.T[n];let T=P.tex(sheet)?P.frameTex(sheet,prect||rect):null;
  if(!T){const b=base();T=new PIXI.Texture({source:b.source,frame:new PIXI.Rectangle(rect[0]*k,rect[1]*k,rect[2]*k,rect[3]*k)})}return V.T[n]=T}
const ptex=(V,n)=>{const r=PR[n];return cell(V,n,"props",[r[0]*256,r[1]*256,256,256],.25,()=>P.make("gf6-props",320,256,paintProps),PRA[n])};
const htex=(V,n)=>cell(V,n,"horse",HR[n],.25,()=>P.make("gf6-horse",320,256,paintHorse));
const ctex=(V,ty,st)=>{const col=st==="doze"?0:st==="wake"?1:2;return cell(V,"c"+ty+col,"people",[col*384,ty*458,384,458],.25,()=>P.make("gf6-people",384,687,paintPeople),[col*PE.cw,ty*PE.ch,PE.cw,PE.ch])};
const qTex=()=>P.make("gf6-q",32,32,(c)=>{c.font="bold 26px Georgia,serif";c.textAlign="center";c.textBaseline="middle";c.lineWidth=4;c.strokeStyle="rgba(16,11,21,.9)";c.strokeText("?",16,17);c.fillStyle="#FFE9A8";c.fillText("?",16,17)});
const capTex=b=>P.make("gf6-cap"+b,320,30,(c,w,h)=>{c.font="italic 19px Georgia,serif";c.textAlign="center";c.textBaseline="middle";c.lineWidth=5;c.strokeStyle="rgba(16,11,21,.85)";const t="“"+SAY[b]+"”";c.strokeText(t,w/2,h/2);c.fillStyle="#FFF4DC";c.fillText(t,w/2,h/2)});
function buildHorse(V){const sp=(n,x,y,ay,w,h)=>P.sprite(htex(V,n),{x,y,ax:.5,ay,w,h,parent:V.hc});const A=(384-12)/384;
  const art=!!P.tex("horse");V.hs={body:art?sp("body",HB.body[0],GROUND,A,400*LK,192*LK):sp("body",155,GROUND,A,400,192),head:art?P.sprite(htex(V,"head"),{x:HJ[0],y:HJ[1],ax:HJP[0]/320,ay:HJP[1]/384,w:160*LK*HSC,h:192*LK*HSC,rotation:HROT*Math.PI/180,parent:V.hc}):sp("head",300,GROUND,A,160,192),tail:sp("tail",HB.tail[0],HB.tail[1],8/384,80,192),sa:sp("stand-a",HB.stand[0],HB.stand[1],(640-12)/640,320*SS,320*SS),sb:sp("stand-b",HB.stand[0],HB.stand[1],(640-12)/640,320*SS,320*SS)};
  V.hsh=P.sprite(P.make("gf6-hsh",64,16,(c,w,h)=>{c.save();c.scale(1,h/w);const g=c.createRadialGradient(w/2,w/2,1,w/2,w/2,w/2);g.addColorStop(0,"rgba(16,38,26,.8)");g.addColorStop(.55,"rgba(16,38,26,.38)");g.addColorStop(1,"rgba(16,38,26,0)");c.fillStyle=g;c.fillRect(0,0,w,w);c.restore()}),{x:152,y:GROUND-1,w:310,h:30,parent:V.hc,z:0,alpha:.7}); /* soft dark-green contact shadow on the ridge under the lying horse */
  if(art)V.hs.head.rotation=HROT*Math.PI/180;
  V.hs.body.zIndex=1;V.hs.head.zIndex=2;V.hs.tail.zIndex=3;V.hs.sa.zIndex=4;V.hs.sb.zIndex=4;V.hs.sa.alpha=V.hs.sb.alpha=0;
  V.wedge=new PIXI.Graphics();V.wedge.zIndex=6;V.hc.addChild(V.wedge);V.tailL=P.light({x:TAILR[0]+20,y:TAILR[1]+70,r:70,color:0xFFC870,intensity:0});
  V.noseL=P.light({x:NOSE[0],y:NOSE[1],r:60,color:0xFFE3A0,intensity:0})}
function mkSoc(V,s){const x=s.soc.x,y=s.soc.y;
  if(P.tex("people")){const T=n=>cell(V,"s"+n,"people",[3*384,n*458,384,458],.25,()=>P.make("gf6-people",384,687,paintPeople),[3*PE.cw,n*PE.ch,PE.cw,PE.ch]),idx={stand:0,ask:1,stride:2,finger:3};
    const sp=P.sprite(T(0),{x,y,ax:.5,ay:PE.fy/PE.ch,w:PE.gw,h:PE.gh,parent:V.figs});let cur="stand";
    return{c:sp,pose(n){if(n!==cur){cur=n;sp.texture=T(idx[n])}},face(d){const a=Math.abs(sp.scale.x);sp.scale.x=d<0?-a:a},move(px,py){sp.position.set(px,py);sp.zIndex=py}}}
  const h=P.frames({tex:null,style:{kind:"thinker",height:100,palette:{cloak:"#7A6444",skin:"#E3C9A8",trim:"#4A3828"}}},{x,y,scale:1,parent:V.figs});h.play("idle");let cur="stand";
  return{c:h.c,pose(n){if(n!==cur){cur=n;h.play(n==="stride"?"walk":n==="finger"?"reach":"idle")}},face(d){h.face(d)},move(px,py){h.c.position.set(px,py);h.c.zIndex=py}}}
/* the stage container: citizens, bubbles, icons; Stage III also the lamps and the nose ring; the artifacts */
function buildStage(s,V){if(V.old)V.old.destroy({children:true});V.old=V.stg;V.bst=s.st;const C=V.stg=new PIXI.Container();C.sortableChildren=true;C.zIndex=10;P.world.addChild(C);
  const O=V.o={cs:[]};if(V.ext)for(const x of V.ext)try{x.destroy()}catch(e){}V.ext=[];
  for(const c of s.cit){const sc=c.sc,ic=PR.crown[2],o={st:"",bt:-1};
    o.sp=P.sprite(ctex(V,c.ty,"doze"),{x:c.x,y:c.y,ax:.5,ay:PE.fy/PE.ch,w:PE.gw*sc,h:PE.gh*sc,parent:C,z:c.y});o.sx=o.sp.scale.x;o.sy=o.sp.scale.y;
    o.ic=P.sprite(ptex(V,BEL[c.b]),{x:c.x,y:c.y-(HT.doze+13)*sc,w:ic*.8*sc,h:ic*.8*sc,parent:C,z:c.y+1,alpha:0});
    o.bb=P.sprite(ptex(V,"bubble"),{w:PR.bubble[2]*sc,h:PR.bubble[2]*sc,parent:V.top,z:60+c.i,alpha:0});o.bs=PR.bubble[2]*sc;
    o.bi=P.sprite(ptex(V,BEL[c.b]),{w:ic*.85*sc,h:ic*.85*sc,parent:V.top,z:61+c.i,alpha:0});V.ext.push(o.bb,o.bi);O.cs.push(o)}
  if(s.st===0){O.cup=P.sprite(ptex(V,"cup"),{x:CUP[0],y:CUP[1],w:PR.cup[2],h:PR.cup[2],parent:C,z:CUP[1],alpha:0});O.cupL=P.light({x:CUP[0],y:CUP[1]-8,r:44,color:GOLD,intensity:0});V.ext.push(O.cupL)}
  else if(s.st===1){O.cloak=P.sprite(ptex(V,"cloak"),{x:CLOAK[0],y:CLOAK[1],w:PR.cloak[2]*.8,h:PR.cloak[2]*.8,parent:C,z:CLOAK[1],alpha:0})}
  else{O.lamp=LAMPS.map(p=>P.sprite(ptex(V,"lamp"),{x:p[0],y:p[1],ay:.1,w:PR.lamp[2],h:PR.lamp[2],parent:V.hc,z:7}));
    O.lit=LAMPS.map(p=>P.sprite(ptex(V,"lamp-lit"),{x:p[0],y:p[1],ay:.1,w:PR["lamp-lit"][2],h:PR["lamp-lit"][2],parent:V.hc,z:8,alpha:0}));
    O.ll=LAMPS.map(p=>P.light({x:p[0],y:p[1]+16,r:52,color:0xFFC870,intensity:0}));V.ext.push(...O.lamp,...O.lit,...O.ll);
    O.nr=P.sprite(ptex(V,"ring"),{x:NOSE[0],y:NOSE[1],w:56,h:56,parent:V.hc,z:9,alpha:0,blend:"add"});V.ext.push(O.nr)}}
function viewHorse(s,V,t,rm){const h=s.hz,H_=V.hs,warn=h.ph==="warn",up=h.up?(rm?Math.min(1,h.upT/.8):eo(Math.min(1,h.upT/1.1))):0;
  H_.tail.rotation=(h.ang-90)*Math.PI/180;const wk=warn?(rm?.7:.5+.5*Math.sin(h.t*10)):h.ph==="swish"?.5:0;H_.tail.tint=wk>0?0xFFE6A8:0xFFFFFF;
  V.hsh.width=lerp(300,240,up);V.hsh.x=lerp(152,180,up);
  const lying=1-up;H_.body.alpha=H_.head.alpha=lying;H_.tail.alpha=lying;
  if(h.up){const shake=h.upT>1.3&&h.upT<2.9&&!rm?Math.floor((h.upT-1.3)/.27)%2:0;H_.sa.alpha=shake?0:up;H_.sb.alpha=shake?up:0;
    const sy=rm?1:lerp(.5,1,eo(Math.min(1,h.upT/1.1)))*(1+.025*Math.sin(Math.PI*Math.min(1,(h.upT-.9)/.5)));H_.sa.scale.y=H_.sb.scale.y=Math.abs(H_.sa.scale.x)*sy;
    const rot=!rm&&h.upT>1.3&&h.upT<2.9?Math.sin(h.upT*22)*.03:0;H_.sa.rotation=H_.sb.rotation=rot}
  const g=V.wedge;g.clear();
  if(s.st>0&&!h.up&&(warn||h.ph==="swish")){const a=rm?.14:(warn?.07+.1*Math.min(1,h.t/WARN):.17),r=TAILL+8,pts=[TAILR[0],TAILR[1]];for(let i=0;i<=10;i++){const an=(5+90*i/10)*Math.PI/180;pts.push(TAILR[0]+Math.cos(an)*r,TAILR[1]+Math.sin(an)*r)}
    g.poly(pts).fill({color:GOLD,alpha:a});g.poly(pts).stroke({width:2,color:0xFFE9B0,alpha:a*1.6})}
  V.tailL.set({x:TAILR[0]+40*Math.cos((h.ang)*Math.PI/180)+10,y:TAILR[1]+60,intensity:warn?(rm?.5:.35+.3*Math.sin(h.t*10)):0});
  V.noseL.set({intensity:h.nose&&!h.up&&s.st===2?(rm?.55:.4+.25*Math.sin(t/260)):0})}
function viewStage(s,V,t,rm){const O=V.o,cs=O.cs,h=s.hz;
  for(let i=0;i<cs.length;i++){const c=s.cit[i],o=cs[i],sc=c.sc;
    if(o.st!==c.st){o.st=c.st;o.sp.texture=ctex(V,c.ty,c.st)}
    let sy=1,dy=0;if(c.st==="doze"){if(!rm)sy=1+.012*Math.sin(t/520+c.ph)}else if(c.st==="wake"){const k=Math.min(1,c.wt/.25);if(!rm)sy=1+.14*Math.sin(Math.PI*k)}else if(!rm)dy=-1.5*Math.abs(Math.sin(t/260+c.ph));
    o.sp.scale.y=o.sy*sy;o.sp.y=c.y+dy;
    const showIc=s.st>=1&&c.st==="doze"&&!c.bub;o.ic.alpha=showIc?.4:0;
    const b=c.bub;if(b){const k=Math.min(1,b.t/.18),out=cl((BUBT-b.t)/.4,0,1),pop=rm?1:.6+.4*eo(k),by=bubY(c)+(rm?0:(1-eo(k))*8-1.5*Math.sin(t/300+c.ph));
      o.bb.alpha=out*k;o.bi.alpha=out*k;o.bb.position.set(c.x,by);o.bi.position.set(c.x,by-3*sc);
      const w=o.bs*pop;o.bb.width=o.bb.height=w;o.bi.width=o.bi.height=PR.crown[2]*.85*sc*pop}
    else{o.bb.alpha=0;o.bi.alpha=0}}
  const so=s.out;
  if(s.st===0&&O.cup){const k=so&&so.k==="cup"?cl((so.t-.3)/.5,0,1):0;O.cup.alpha=k;O.cupL.set({intensity:k*(rm?.5:.35+.15*Math.sin(t/400))})}
  if(s.st===1&&O.cloak){const o=so&&so.k==="cloak"?so:null;if(!o){O.cloak.alpha=0}else{const k=cl((o.t-1.3)/.5,0,1);O.cloak.alpha=k>0?1:0;
      const x0=s.soc.x+10,y0=s.soc.y-60;O.cloak.position.set(lerp(x0,CLOAK[0],eio(k)),lerp(y0,CLOAK[1],eio(k))-(rm?0:26*Math.sin(Math.PI*k)))}}
  if(s.st===2&&O.lamp){const lf=h.up?1-(rm?Math.min(1,h.upT/.8):eo(Math.min(1,h.upT/1.1))):1; /* the lamps leave with the lying horse */
    for(let d=0;d<3;d++){const k=h.lamps[d]?Math.min(1,h.lampT[d]/.6):0,l=O.lit[d];l.alpha=k*lf;O.ll[d].set({intensity:.85*k*lf*(rm?1:.92+.08*Math.sin(t/200+d))});O.lamp[d].alpha=(1-k)*lf}
    const a=h.nose&&!h.up?1:0;O.nr.alpha=a*(rm?.8:.55+.3*Math.sin(t/260));const sz=56*(rm?1:1+.12*Math.sin(t/260));O.nr.width=O.nr.height=sz}}
function fxEvent(V,e,rm){const k=e[0],x=e[1],y=e[2],c=V.cam||{z:1,y:390},px=W/2+(x-W/2)*c.z,py=H/2+(y-c.y)*c.z;if(!P.burst)return;
  if(k==="sting"){P.burst(px,py,{preset:"sparks",n:7,color:GOLD});P.pulse(px,py,{color:0xFFF4D6,r:24,dur:.3})}
  else if(k==="tap")P.pulse(px,py,{color:0xFFE9B0,r:16,dur:.25});
  else if(k==="crack"){const c=V.crk.find(q=>q.t>=.3)||V.crk[0];c.t=0;c.x=x;c.y=y;let n=0;for(const q of V.shd){if(q.t<.9)continue;q.t=0;q.x=x;q.y=y;q.vx=(n-1)*55+(Math.random()-.5)*30;q.vy=-70-Math.random()*40;q.r=(Math.random()-.5)*6;if(++n>=3)break}
    P.burst(px,py,{preset:"dust",n:6,color:0xFFF4DC})}
  else if(k==="wake"){P.burst(px,py-26,{preset:"dust",n:10,color:0xF5E6B8});P.pulse(px,py-26,{color:GOLD,r:34,dur:.5})}
  else if(k==="ripple"){const r=V.rng.find(q=>q.t>=.7)||V.rng[0];r.t=0;r.x=x;r.y=y}
  else if(k==="q"){const q=V.qs.find(z=>z.t>=.9)||V.qs[0];q.t=0;q.x=x;q.y=y}
  else if(k==="useless"){P.burst(px,py,{preset:"dust",n:8,color:0xB8AFC4});P.pulse(px,py,{color:0xA9A8B6,r:30,dur:.4})}
  else if(k==="tailhit"){P.burst(px,py,{preset:"dust",n:10,color:0xE8D8B0});P.pulse(px,py,{color:0xFFE3A0,r:36,dur:.45})}
  else if(k==="lamp"){P.burst(px,py+10,{preset:"sparks",n:18,color:GOLD});P.pulse(px,py+10,{color:GOLD,r:60,dur:.7})}
  else if(k==="horse"){P.burst(px,py,{preset:"sparks",n:40,color:GOLD});if(!rm)P.pulse(180,260,{color:0xFFE3A0,r:150,dur:1.1})}}
/* pooled effects: bubble cracks, shards, ripple rings, question marks (advance by frame time; they only read nothing from the state) */
function fxTick(V,rm){const dt=1/60;
  for(const c of V.crk){if(c.t>=.3){c.sp.alpha=0;continue}c.t+=dt;c.sp.position.set(c.x,c.y);c.sp.alpha=1-c.t/.3}
  for(const q of V.shd){if(q.t>=.9){q.sp.alpha=0;continue}q.t+=dt;q.vy+=260*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.sp.position.set(q.x,q.y);q.sp.rotation+=q.r*dt;q.sp.alpha=1-q.t/.9}
  for(const r of V.rng){if(r.t>=.7){r.sp.alpha=0;continue}r.t+=dt;const k=r.t/.7;r.sp.position.set(r.x,r.y);r.sp.width=r.sp.height=rm?60:30+60*eo(k);r.sp.alpha=.8*(1-k)}
  for(const q of V.qs){if(q.t>=.9){q.sp.alpha=0;continue}q.t+=dt;const k=q.t/.9;q.sp.position.set(q.x,q.y-(rm?8:18*eo(k)-6*Math.sin(k*12)*(1-k)));q.sp.alpha=Math.min(1,k*6)*(1-k)}}
/* bloom 3.8 s: dawn rises, the city argues, the horse stands, the fly settles on Socrates's raised finger; 2 lanterns add light shafts, 3 add motes; the plate fades in over the last second */
function bloomView(s,V,k){const rm=P.rm||!!s.rm,fl=s._fl||1;
  if(!V.bl){V.bl={};if(fl>=2&&P.shafts)V.bl.sh=P.shafts({x:250,y:-220,angle:16,count:5,length:900,width:80,color:GOLD,alpha:0});if(fl>=3&&P.particles)V.bl.mo=P.particles("fireflies",{x:20,y:120,w:320,h:520,parent:P.fx,rate:9});V.bl.f0={x:s.fly.x,y:s.fly.y}}
  const B=V.bl,e=rm?1:eio(cl(k/.55,0,1)),fx=s.soc.x+FING[0],fy=s.soc.y+FING[1];
  V.fly.position.set(lerp(B.f0.x,fx,e),lerp(B.f0.y,fy,e)-(rm?0:30*Math.sin(Math.PI*e)));V.flyL.set({x:V.fly.x,y:V.fly.y,intensity:.7});
  V.dawn.alpha=.5*(.8+.2*Math.min(1,k*2));if(B.sh)B.sh.set({alpha:.2*Math.min(1,k*2)});
  V.plate.alpha=rm?1:cl((k-(BT-1)/BT)/(1/BT),0,1)}

/* ---------- code stand-ins (used only while the painted art is missing) ---------- */
const ROBE=["#8a4f6a","#c4983f","#3f8a82","#7d6f4f","#b07a3e","#d8d0c4"],SKIN=["#e6c6a4","#d6a47c","#c48a62","#ecd2b6","#b87e58","#dfb88e"],HAIR=["#3a2a22","#6a5a4a","#d8d2c0","#22201e","#7a4a2a","#9a9086"];
/* the stand-in people sheet: 4 x 6 cells of 96 x 114.5 px, feet at y 110 of each cell (the painted sheet at a quarter size) */
function paintPeople(c,w,h){for(let ty=0;ty<6;ty++)for(let col=0;col<3;col++)citFig(c,col*96+48,ty*114.5+110,ty,["doze","wake","argue"][col])}
function citFig(c,cx,fy,ty,st){const rb=ROBE[ty],sk=SKIN[ty],hr=HAIR[ty];c.save();c.translate(cx,fy);
  c.fillStyle="rgba(20,40,50,.28)";c.beginPath();c.ellipse(0,1,24,5,0,0,7);c.fill();
  const body=(hh,w,y)=>{c.save();c.translate(0,y);const g=c.createLinearGradient(0,-hh,0,0);g.addColorStop(0,rb);g.addColorStop(1,"#2b4a52");c.fillStyle=g;c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w-2,-hh*.7,-w*.55,-hh);c.lineTo(w*.55,-hh);c.quadraticCurveTo(w+2,-hh*.7,w,0);c.closePath();c.fill();
    c.fillStyle="rgba(255,244,220,.22)";c.beginPath();c.moveTo(-w*.55,-hh);c.lineTo(w*.2,-hh);c.lineTo(w*.7,0);c.lineTo(w*.2,0);c.closePath();c.fill();c.restore()};
  const head=(x,y,eyes)=>{c.fillStyle=sk;c.beginPath();c.arc(x,y,7.2,0,7);c.fill();c.fillStyle=hr;c.beginPath();c.arc(x,y-1,7.8,Math.PI*1.05,Math.PI*1.95);c.fill();
    c.strokeStyle="#3a2a22";c.fillStyle="#fff";c.lineWidth=1.2;
    if(eyes===0){c.beginPath();c.arc(x-2.6,y+.4,1.8,.2,Math.PI-.2);c.arc(x+2.8,y+.4,1.8,.2,Math.PI-.2);c.stroke()}
    else{c.beginPath();c.arc(x-2.8,y,1.9,0,7);c.arc(x+2.8,y,1.9,0,7);c.fill();c.fillStyle="#2a2018";c.beginPath();c.arc(x-2.6,y,1,0,7);c.arc(x+3,y,1,0,7);c.fill()}};
  if(st==="doze"){body(24,17,0);c.fillStyle="rgba(255,244,220,.3)";c.beginPath();c.ellipse(0,-10,12,4,0,0,7);c.fill();head(5,-32.5,0)}
  else if(st==="wake"){body(29,17,0);head(1,-41,1);c.strokeStyle="#5a3a2a";c.lineWidth=1.2;c.beginPath();c.moveTo(-1,-37.5);c.lineTo(3,-37.5);c.stroke();c.fillStyle="rgba(255,244,220,.3)";c.fillRect(-15,-14,8,3);c.fillRect(7,-14,8,3)}
  else{c.strokeStyle="#2b4a52";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(-5,0);c.lineTo(-5,-18);c.moveTo(5,0);c.lineTo(5,-18);c.stroke();body(26,15,-16);
    c.strokeStyle=sk;c.lineWidth=5;c.beginPath();c.moveTo(11,-38);c.lineTo(22,-56);c.moveTo(-11,-38);c.lineTo(-19,-25);c.stroke();c.fillStyle=sk;c.beginPath();c.arc(22,-58,3,0,7);c.fill();
    head(0,-50,1);c.fillStyle="#5a2a2a";c.beginPath();c.ellipse(0,-45.5,2.6,2,0,0,7);c.fill()}
  c.restore()}
/* the stand-in props sheet: 5 x 4 cells of 64 px */
function paintProps(c){const cx=n=>PR[n][0]*64+32,cy=n=>PR[n][1]*64+32;
  const at=(n,fn)=>{c.save();c.translate(cx(n),cy(n));fn();c.restore()};
  const bub=k=>{c.fillStyle="rgba(255,250,240,.96)";c.strokeStyle="#100B15";c.lineWidth=2;c.beginPath();c.roundRect(-25,-24,50,38,13);c.fill();c.stroke();c.beginPath();c.moveTo(-6,14);c.lineTo(0,25);c.lineTo(6,14);c.closePath();c.fillStyle="rgba(255,250,240,.96)";c.fill();c.stroke();
    if(k){c.strokeStyle="#6a5a4a";c.lineWidth=2;c.beginPath();c.moveTo(-8,-24);c.lineTo(-2,-12);c.lineTo(-10,-4);c.lineTo(0,6);c.lineTo(-4,14);c.stroke()}};
  at("bubble",()=>bub(false));at("crack",()=>bub(true));
  ["shard-a","shard-b","shard-c"].forEach((n,i)=>at(n,()=>{c.fillStyle="rgba(255,250,240,.95)";c.strokeStyle="#100B15";c.lineWidth=1.2;c.beginPath();c.moveTo(-6+i,-8);c.lineTo(8,2-i);c.lineTo(-3,9);c.closePath();c.fill();c.stroke()}));
  at("crown",()=>{c.fillStyle="#F5C66A";c.strokeStyle="#6a4a14";c.lineWidth=2;c.beginPath();c.moveTo(-18,12);c.lineTo(-20,-10);c.lineTo(-9,0);c.lineTo(0,-16);c.lineTo(9,0);c.lineTo(20,-10);c.lineTo(18,12);c.closePath();c.fill();c.stroke();c.fillStyle="#C23A48";c.beginPath();c.arc(0,4,3,0,7);c.fill()});
  at("coin",()=>{const g=c.createRadialGradient(-5,-5,2,0,0,19);g.addColorStop(0,"#E7B070");g.addColorStop(1,"#8a5a28");c.fillStyle=g;c.strokeStyle="#4a2e10";c.lineWidth=2;c.beginPath();c.arc(0,0,18,0,7);c.fill();c.stroke();c.strokeStyle="rgba(255,230,180,.7)";c.beginPath();c.arc(0,0,12,0,7);c.stroke()});
  at("laurel",()=>{c.fillStyle="#5E9A4E";c.strokeStyle="#274a22";c.lineWidth=1;
    for(let i=0;i<10;i++){const a=.6+i*.5;for(const sd of[-1,1]){c.save();c.scale(sd,1);c.translate(Math.cos(a)*15,Math.sin(a)*15);c.rotate(a+1.2);c.beginPath();c.ellipse(0,0,7,3.2,0,0,7);c.fill();c.stroke();c.restore()}}});
  at("scroll",()=>{c.fillStyle="#F1E4C4";c.strokeStyle="#6a5230";c.lineWidth=2;c.fillRect(-14,-17,28,34);c.strokeRect(-14,-17,28,34);c.fillStyle="#D9C79E";c.beginPath();c.ellipse(0,-17,14,4,0,0,7);c.ellipse(0,17,14,4,0,0,7);c.fill();c.stroke();c.strokeStyle="#8a7a5a";c.lineWidth=1.4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-8,-9+i*7);c.lineTo(8,-9+i*7);c.stroke()}});
  at("sword",()=>{c.fillStyle="#C6CCD6";c.strokeStyle="#3a4252";c.lineWidth=2;c.beginPath();c.moveTo(0,-22);c.lineTo(5,-6);c.lineTo(5,8);c.lineTo(-5,8);c.lineTo(-5,-6);c.closePath();c.fill();c.stroke();c.fillStyle="#B07A3E";c.fillRect(-13,8,26,5);c.strokeRect(-13,8,26,5);c.fillRect(-3,13,6,9);c.strokeRect(-3,13,6,9)});
  at("mask",()=>{c.fillStyle="#C9794A";c.strokeStyle="#4a2410";c.lineWidth=2;c.beginPath();c.ellipse(0,0,15,19,0,0,7);c.fill();c.stroke();c.fillStyle="#2a1408";c.beginPath();c.ellipse(-6,-5,3.6,2,.3,0,7);c.ellipse(6,-5,3.6,2,-.3,0,7);c.fill();c.strokeStyle="#2a1408";c.beginPath();c.arc(0,4,8,.2,Math.PI-.2);c.stroke()});
  at("ring",()=>{const g=c.createRadialGradient(0,0,10,0,0,30);g.addColorStop(0,"rgba(255,244,214,0)");g.addColorStop(.62,"rgba(255,230,160,.85)");g.addColorStop(1,"rgba(255,230,160,0)");c.fillStyle=g;c.beginPath();c.arc(0,0,30,0,7);c.fill()});
  at("cup",()=>{const g=c.createLinearGradient(-14,0,14,0);g.addColorStop(0,"#B8683A");g.addColorStop(1,"#7a3e1e");c.fillStyle=g;c.strokeStyle="#3a1a0a";c.lineWidth=2;c.beginPath();c.moveTo(-14,-14);c.lineTo(14,-14);c.lineTo(10,14);c.lineTo(-10,14);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(17,-2,7,-1.4,1.4);c.stroke();});
  at("cloak",()=>{const g=c.createLinearGradient(0,-16,0,16);g.addColorStop(0,"#9a8266");g.addColorStop(1,"#5f5040");c.fillStyle=g;c.strokeStyle="#2e251c";c.lineWidth=2;c.beginPath();c.moveTo(-24,6);c.quadraticCurveTo(-20,-16,-4,-14);c.quadraticCurveTo(14,-18,24,-4);c.lineTo(20,10);c.lineTo(14,6);c.lineTo(8,12);c.lineTo(2,7);c.lineTo(-6,13);c.lineTo(-12,7);c.lineTo(-18,13);c.closePath();c.fill();c.stroke()});
  const lamp=lit=>{c.strokeStyle="#4a3418";c.lineWidth=1.6;c.beginPath();c.moveTo(0,-30);c.lineTo(0,-14);c.stroke();const g=c.createLinearGradient(0,-14,0,10);g.addColorStop(0,"#D9A24A");g.addColorStop(1,"#7a5420");c.fillStyle=g;c.beginPath();c.moveTo(-12,-8);c.quadraticCurveTo(0,-16,12,-8);c.quadraticCurveTo(10,8,0,10);c.quadraticCurveTo(-10,8,-12,-8);c.fill();c.stroke();
    if(lit){c.fillStyle="#FFE9A0";c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(7,-16,0,-9);c.quadraticCurveTo(-7,-16,0,-26);c.fill()}};
  at("lamp",()=>lamp(false));at("lamp-lit",()=>lamp(true));
  const fly=up=>{c.fillStyle="rgba(235,245,255,.7)";c.strokeStyle="rgba(60,70,90,.8)";c.lineWidth=1;for(const sd of[-1,1]){c.beginPath();c.ellipse(-2+sd*3,up?-12:-3,10,4.5,up?-.9+(sd>0?.3:0):-.2,0,7);c.fill();c.stroke()}
    c.fillStyle="#2a2a30";c.beginPath();c.ellipse(-2,2,13,5,0,0,7);c.fill();c.fillStyle="#E0A040";c.fillRect(-6,-3,3,10);c.fillRect(0,-3,3,10);c.fillStyle="#2a2a30";c.beginPath();c.arc(12,0,5,0,7);c.fill();c.fillStyle="#C23A48";c.beginPath();c.arc(14,-1,2,0,7);c.fill();c.strokeStyle="#2a2a30";c.beginPath();c.moveTo(-14,3);c.lineTo(-20,5);c.stroke()};
  at("fly-a",()=>fly(true));at("fly-b",()=>fly(false))}
/* the stand-in horse sheet: stand-a/b 160 px, body 200 x 96, head 80 x 96, tail 40 x 96 (quarter size) */
function paintHorse(c){const coat=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,"#F3E9D2");g.addColorStop(.6,"#D8C49A");g.addColorStop(1,"#A8844E");return g};
  const mane="#2F7470",edge="rgba(40,30,20,.55)";
  /* body (lying): cell [0,160,200,96] */
  c.save();c.translate(0,163);c.fillStyle=coat(0,30,0,90);c.strokeStyle=edge;c.lineWidth=1.4;c.beginPath();c.moveTo(38,90);c.quadraticCurveTo(28,58,48,40);c.quadraticCurveTo(84,28,122,34);c.quadraticCurveTo(150,34,158,18);c.lineTo(166,48);c.quadraticCurveTo(170,80,150,90);c.closePath();c.fill();c.stroke();
  c.fillStyle="rgba(150,115,70,.55)";c.beginPath();c.ellipse(70,86,22,6,0,0,7);c.ellipse(132,86,20,6,0,0,7);c.fill();
  c.strokeStyle=mane;c.lineWidth=6;c.lineCap="round";c.beginPath();c.moveTo(60,36);c.quadraticCurveTo(110,26,150,24);c.lineTo(160,22);c.stroke();c.restore();
  /* head (asleep): cell [200,160,80,96] */
  c.save();c.translate(200,163);c.fillStyle=coat(0,50,0,92);c.strokeStyle=edge;c.lineWidth=1.4;c.beginPath();c.moveTo(14,60);c.quadraticCurveTo(30,50,42,60);c.quadraticCurveTo(60,64,66,76);c.quadraticCurveTo(66,90,50,90);c.quadraticCurveTo(26,92,14,86);c.closePath();c.fill();c.stroke();
  c.fillStyle=coat(0,40,0,60);c.beginPath();c.moveTo(38,58);c.lineTo(42,44);c.lineTo(48,58);c.closePath();c.fill();c.stroke();c.strokeStyle="#3a2a1a";c.lineWidth=1.4;c.beginPath();c.arc(48,72,3,.2,Math.PI-.2);c.stroke();
  c.strokeStyle=mane;c.lineWidth=5;c.beginPath();c.moveTo(14,62);c.quadraticCurveTo(26,52,38,58);c.stroke();c.restore();
  /* tail: cell [280,160,40,96], root at the top centre */
  c.save();c.translate(280,160);const tg=c.createLinearGradient(0,4,0,92);tg.addColorStop(0,"#2F7470");tg.addColorStop(1,"#F3E9D2");c.fillStyle=tg;c.strokeStyle=edge;c.lineWidth=1.2;c.beginPath();c.moveTo(15,4);c.lineTo(25,4);c.quadraticCurveTo(34,40,26,70);c.quadraticCurveTo(22,92,18,90);c.quadraticCurveTo(8,60,15,4);c.fill();c.stroke();c.restore();
  /* standing, two poses: cells [0,0,160,160] and [160,0,160,160] */
  for(let p=0;p<2;p++){c.save();c.translate(p*160,11);c.strokeStyle=edge;c.lineWidth=1.4;
    c.fillStyle=coat(0,64,0,112);c.beginPath();c.ellipse(76,92,48,24,-.05,0,7);c.fill();c.stroke();
    for(const lx of[44,58,92,106]){c.fillStyle=coat(0,100,0,150);c.fillRect(lx-4,100,8,46);c.strokeRect(lx-4,100,8,46)}
    c.fillStyle=coat(0,30,0,100);c.beginPath();c.moveTo(104,84);c.quadraticCurveTo(122,64,120,34+(p?-4:0));c.lineTo(138,32+(p?-8:0));c.quadraticCurveTo(142,64,126,100);c.closePath();c.fill();c.stroke();
    c.beginPath();c.ellipse(136+(p?6:0),32-(p?10:0),19,9,p?-.6:-.25,0,7);c.fill();c.stroke();c.fillStyle=coat(0,20,0,40);c.beginPath();c.moveTo(126+(p?4:0),20-(p?8:0));c.lineTo(129+(p?4:0),8-(p?8:0));c.lineTo(134+(p?4:0),20-(p?8:0));c.fill();c.stroke();
    c.strokeStyle=mane;c.lineWidth=7;c.lineCap="round";c.beginPath();c.moveTo(118+(p?4:0),32);c.quadraticCurveTo(110+(p?-6:0),52,98,80);c.stroke();
    c.lineWidth=6;c.beginPath();c.moveTo(30,84);c.quadraticCurveTo(14+(p?-4:0),104,22,134);c.stroke();c.restore()}}
/* the stand-in back paintings: the shared pre-dawn sky and ridge, then the agora steps (kind 0) or the terraced city (kind 1); design units mapped to the canvas */
function paintBack(c,w,h,kind){const X=x=>(x+54)/468*w,Y=y=>(y+26)/832*h,rect=(x,y,x2,y2,f)=>{c.fillStyle=f;c.fillRect(X(x),Y(y),X(x2)-X(x),Y(y2)-Y(y))};
  const vg=(y0,y1,a,b)=>{const g=c.createLinearGradient(0,Y(y0),0,Y(y1));g.addColorStop(0,a);g.addColorStop(1,b);return g};
  c.fillStyle=vg(-26,255,"#14303b","#2f6670");c.fillRect(0,0,w,Y(255));
  const sg=c.createLinearGradient(0,Y(190),0,Y(300));sg.addColorStop(0,"rgba(233,183,120,0)");sg.addColorStop(.45,"rgba(240,190,120,.95)");sg.addColorStop(1,"rgba(150,150,130,.8)");c.fillStyle=sg;c.fillRect(0,Y(190),w,Y(322)-Y(190));
  const rg=c.createRadialGradient(X(330),Y(255),2,X(330),Y(255),X(330)-X(150));rg.addColorStop(0,"rgba(255,226,170,.8)");rg.addColorStop(1,"rgba(255,226,170,0)");c.fillStyle=rg;c.fillRect(0,Y(100),w,Y(300)-Y(100));
  c.fillStyle="#3b6a70";c.beginPath();c.moveTo(0,Y(262));for(let x=0;x<=468;x+=26)c.lineTo(X(x-54),Y(246+10*Math.sin(x*.03)+6*Math.sin(x*.08)));c.lineTo(w,Y(330));c.lineTo(0,Y(330));c.fill();
  c.fillStyle="#4f6a6a";c.beginPath();c.moveTo(X(8),Y(260));c.lineTo(X(34),Y(196));c.lineTo(X(120),Y(184));c.lineTo(X(140),Y(262));c.fill();
  c.fillStyle="#d6c9ac";c.fillRect(X(44),Y(160),X(112)-X(44),Y(184)-Y(160));c.fillStyle="#a89a7c";c.beginPath();c.moveTo(X(40),Y(160));c.lineTo(X(78),Y(148));c.lineTo(X(116),Y(160));c.fill();c.fillStyle="rgba(60,50,40,.45)";for(let i=0;i<7;i++)c.fillRect(X(48+i*9.6),Y(162),X(51+i*9.6)-X(48+i*9.6),Y(184)-Y(162));
  c.fillStyle=vg(300,360,"#3e6a4e","#26453c");c.beginPath();c.moveTo(0,Y(330));for(let x=0;x<=468;x+=20)c.lineTo(X(x-54),Y(GROUND+3*Math.sin(x*.05)));c.lineTo(w,Y(440));c.lineTo(0,Y(440));c.fill();
  c.fillStyle="#2c5240";for(const x of[-30,-8,352,380,404]){c.beginPath();c.ellipse(X(x),Y(336),X(22)-X(0),Y(16)-Y(0),0,0,7);c.fill()}
  if(kind===0){rect(-54,340,414,398,vg(340,398,"#2b4a47","#41585a"));
    rect(-54,395,414,430,vg(395,430,"#f1e8d8","#d2c7b3"));rect(-54,430,414,478,vg(430,478,"#bdb29d","#8a8274"));rect(-54,478,414,490,"#6e685e");
    rect(-54,490,414,530,vg(490,530,"#efe5d3","#cdc2ae"));rect(-54,530,414,575,vg(530,575,"#b8ad98","#877f71"));rect(-54,575,414,806,vg(575,806,"#d9cfbd","#8e8676"));
    c.strokeStyle="rgba(90,84,72,.35)";c.lineWidth=1;for(let i=0;i<6;i++){const y=590+i*i*7+i*14;c.beginPath();c.moveTo(X(-54),Y(y));c.lineTo(X(414),Y(y));c.stroke()}
    for(let i=0;i<8;i++){c.beginPath();c.moveTo(X(-54+i*66),Y(478));c.lineTo(X(-54+i*66),Y(490));c.stroke()}}
  else{const roofs=["#b8643f","#a85a38","#c97a4a"],walls=["#efe6d6","#e0d4bc","#d6c9ac"];
    const band=(y0,y1,seed)=>{for(let x=-54,i=0;x<414;i++){const bw=34+((i*37+seed)%30),bh=y1-y0-((i*13+seed)%14);rect(x,y1-bh,x+bw-3,y1,walls[(i+seed)%3]);c.fillStyle=roofs[(i+seed)%3];c.beginPath();c.moveTo(X(x-3),Y(y1-bh));c.lineTo(X(x+bw/2),Y(y1-bh-12));c.lineTo(X(x+bw+1),Y(y1-bh));c.fill();rect(x+bw*.35,y1-bh*.55,x+bw*.35+7,y1-bh*.55+11,"rgba(255,200,110,.75)");x+=bw}};
    rect(-54,322,414,392,vg(322,392,"#2b4a47","#41585a"));band(330,392,1);rect(-54,392,414,440,vg(392,440,"#e2d3b2","#c7b68f"));
    rect(-54,440,414,477,"#6e655a");band(440,477,5);rect(-54,477,414,525,vg(477,525,"#e2d3b2","#c7b68f"));
    rect(-54,525,414,562,"#6a6a68");band(525,562,9);rect(-54,562,414,610,vg(562,610,"#d6c8a6","#b8a77e"));
    rect(-54,525,70,562,"#3e7a8c");c.strokeStyle="#3a2a1a";c.lineWidth=2;for(const x of[-30,0,28]){c.beginPath();c.moveTo(X(x),Y(560));c.lineTo(X(x),Y(500));c.stroke()}
    rect(-54,610,414,640,vg(610,640,"#8c8272","#756c5f"));rect(-54,640,414,806,vg(640,806,"#bdb3a0","#6f6759"));rect(-54,636,414,642,"#a69c8a")}
  const vgn=c.createLinearGradient(0,Y(640),0,Y(806));vgn.addColorStop(0,"rgba(10,16,22,0)");vgn.addColorStop(1,"rgba(10,16,22,.45)");c.fillStyle=vgn;c.fillRect(0,Y(640),w,h-Y(640))}
function paintPlate(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#2b4f66");g.addColorStop(.42,"#f0b070");g.addColorStop(.5,"#8a6a5a");g.addColorStop(1,"#2a2430");c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=c.createRadialGradient(w*.6,h*.4,2,w*.6,h*.4,w*.7);r.addColorStop(0,"rgba(255,235,180,.9)");r.addColorStop(1,"rgba(255,235,180,0)");c.fillStyle=r;c.fillRect(0,0,w,h);
  c.fillStyle="#f0e4cc";c.strokeStyle="#5a4a3a";c.lineWidth=.8;c.beginPath();c.ellipse(w*.5,h*.37,w*.3,h*.07,-.05,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(w*.66,h*.35);c.quadraticCurveTo(w*.74,h*.25,w*.72,h*.2);c.lineTo(w*.82,h*.19);c.quadraticCurveTo(w*.8,h*.3,w*.72,h*.4);c.fill();c.stroke();
  for(const x of[.34,.42,.58,.66]){c.fillRect(w*x,h*.4,w*.025,h*.07)}c.fillStyle="#3a2e3a";for(let i=0;i<16;i++)c.fillRect(w*(.1+i*.052),h*(.62+(i%3)*.05),2,3);
  c.fillStyle="#fff4d6";c.beginPath();c.arc(w*.68,h*.13,1.6,0,7);c.fill()}
})();
