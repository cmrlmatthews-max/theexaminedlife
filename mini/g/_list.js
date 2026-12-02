/* Plan 6: the painted games (engine "paint"). Metadata only: each game's code is in mini/g/<id>.js and loads when the game opens.
   A stub here replaces an old game of the same id. Phase 49B adds "leap"; the take-over run (December 2026) adds the rest, land by land. */
(function(){const LIST={
  leap:{who:"kierkegaard",land:"l1",title:"The Leap",stages:["The Edge","Either/Or","Over Deep Water"],pad:true,ab:true,bloomT:3.5}
};
/* DEV: built, but not shipped yet (the painted art is not in). These stubs load only with ?dev in the address, or in the test kit,
   so the live game keeps the old games. Move a stub up into LIST when its land ships. */
const DEV={
  idols:{who:"nietzsche",land:"l1",title:"Sounding the Idols",stages:["Tap and Listen","The Procession","New Tablets"],pad:true,ab:true,bloomT:3.8},
  sisyphus:{who:"camus",land:"l1",title:"Sisyphus’s Hill",stages:["Night","The Walk Down","Dawn"],pad:true,ab:true,bloomT:4},
  doors:{who:"sartre",land:"l1",title:"The Round Room",stages:["Bad Faith","Choosing for All","No Way Back"],pad:true,ab:false,bloomT:3.2},
  cages:{who:"beauvoir",land:"l1",title:"Open Together",stages:["Becoming","The Web of Chains","The Great Gate"],pad:true,ab:true,bloomT:4},
  rose:{who:"fromm",land:"l1",title:"The Well-Tended Rose",stages:["Not What Impresses","Respect","The Whole Garden"],pad:true,ab:true,bloomT:3},
  boss_b1:{who:"b1",land:"l1",boss:"b1",nofl:true,title:"Carry It Anyway",stages:["The Plain","The Pull","The Long Dark"],pad:true,ab:true,bloomT:3}
};if(/[?&]dev\b/.test(location.search)||window.__KIT_DEV)Object.assign(LIST,DEV);
for(const id in LIST)paintStub(id,LIST[id])})();
/* Test link (Phase 47): add ?paintdemo to the game's address to open the Paint Demo from the title screen. It returns to the title. */
if(/[?&]paintdemo\b/.test(location.search))addEventListener("load",()=>{paintStub("paint_demo",{hidden:true,who:"kierkegaard",land:"l1",title:"Paint Demo"});startMini("paint_demo",{replay:true});
  const w=setInterval(()=>{if(typeof MS!=="undefined"&&MS&&MS.id==="paint_demo"){MS.from="title";clearInterval(w)}},100);setTimeout(()=>clearInterval(w),20000)});
