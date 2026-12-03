/* Plan 6: the painted games (engine "paint"). Metadata only: each game's code is in mini/g/<id>.js and loads when the game opens.
   A stub here replaces an old game of the same id. Phase 49B adds "leap"; the take-over run (December 2026) adds the rest, land by land. */
(function(){const LIST={
  leap:{who:"kierkegaard",land:"l1",title:"The Leap",stages:["The Edge","Either/Or","Over Deep Water"],pad:true,ab:true,bloomT:3.5},
  idols:{who:"nietzsche",land:"l1",title:"Sounding the Idols",stages:["Tap and Listen","The Procession","New Tablets"],pad:true,ab:true,bloomT:3.8},
  sisyphus:{who:"camus",land:"l1",title:"Sisyphus’s Hill",stages:["Night","The Walk Down","Dawn"],pad:true,ab:true,bloomT:4},
  doors:{who:"sartre",land:"l1",title:"The Round Room",stages:["Bad Faith","Choosing for All","No Way Back"],pad:true,ab:false,bloomT:3.2},
  cages:{who:"beauvoir",land:"l1",title:"Open Together",stages:["Becoming","The Web of Chains","The Great Gate"],pad:true,ab:true,bloomT:4},
  rose:{who:"fromm",land:"l1",title:"The Well-Tended Rose",stages:["Not What Impresses","Respect","The Whole Garden"],pad:true,ab:true,bloomT:3},
  boss_b1:{who:"b1",land:"l1",boss:"b1",nofl:true,title:"Carry It Anyway",stages:["The Plain","The Pull","The Long Dark"],pad:true,ab:true,bloomT:3},
  /* Level II (group p51) and its boss round */
  gadfly:{who:"socrates",land:"l2",title:"The Gadfly",stages:["The Sleepers","The Chain","Athens"],pad:true,ab:true,bloomT:3.8},
  mean:{who:"aristotle",land:"l2",title:"The Golden Mean",stages:["Courage","Generosity","Truthfulness"],pad:true,ab:false,bloomT:3.2},
  garden:{who:"epicurus",land:"l2",title:"The Garden Table",stages:["Bread and Water","The Garden’s Gate","The Four-Part Cure"],pad:true,ab:true,bloomT:3},
  thieves:{who:"seneca",land:"l2",title:"Time Thieves",stages:["Morning","Afternoon","Evening"],pad:true,ab:true,bloomT:3.8},
  yours:{who:"epictetus",land:"l2",title:"Only What’s Yours",stages:["Up to Us","Test the Impression","Use What Falls"],pad:true,ab:true,bloomT:3.6},
  above:{who:"marcus",land:"l2",title:"The View from Above",stages:["Rising","The Quiet","The Return"],pad:true,ab:true,bloomT:3.4},
  boss_b2:{who:"b2",land:"l2",boss:"b2",nofl:true,title:"The Still Center",stages:["The Turning","Her Gifts","The Storm"],pad:true,ab:true,bloomT:3},
  /* Level III (group p52) and its boss round */
  lute:{who:"buddha",land:"l3",title:"Tune the Lute",stages:["One String","Three Strings","The Turning Seasons"],pad:true,ab:true,bloomT:3.4},
  water:{who:"laozi",land:"l3",title:"Be Water",stages:["The Terraces","Carried","The Gorge"],pad:true,ab:true,bloomT:3.4},
  butterfly:{who:"zhuangzi",land:"l3",title:"Butterfly Dream",stages:["Two Worlds","Following the Gaps","The River Hao"],pad:true,ab:true,bloomT:3.4,long:true},
  shared:{who:"confucius",land:"l3",title:"The Shared Table",stages:["The Family Meal","A Guest Arrives","The New Year"],pad:true,ab:true,bloomT:3.2},
  kitchen:{who:"dogen",land:"l3",nofl:true,title:"The Tenzo’s Kitchen",stages:["Dawn: Sitting, then Rice","Noon: The Mushrooms","Evening: The Meal"],pad:true,ab:true,bloomT:3.2,long:true,noflLine:"Only rice and greens."},
  boss_b3:{who:"b3",land:"l3",boss:"b3",nofl:true,title:"Open Hands",stages:["Full Hands","Heavy Things","Open"],pad:true,ab:true,bloomT:3}
};
/* DEV: built, but not shipped yet (Levels I to III are in LIST; Level IV waits for its art). These stubs load only with ?dev in the address, or in the test kit,
   so the live game keeps the old games. Move a stub up into LIST when its land ships. */
const DEV={
  /* Level IV (group p53) */
  lights:{who:"aquinas",land:"l4",title:"Two Lights, One Window",stages:["Objection and Reply","Beyond Reason’s Reach","The Rose Window"],pad:true,ab:true,bloomT:3.4},
  rule:{who:"kant",land:"l4",title:"If Everyone Did It",stages:["Clockwork Town","Ends, Not Means","The Kingdom of Ends"],pad:true,ab:true,bloomT:3.4},
  corner:{who:"mill",land:"l4",title:"Speakers’ Corner",stages:["The Corner","The Crowd","The Door"],pad:true,ab:true,bloomT:3},
  web:{who:"gilligan",land:"l4",title:"The Web",stages:["Listening","Needs Change","Your Own Home"],pad:true,ab:true,bloomT:3.4},
  boss_b4:{who:"b4",land:"l4",boss:"b4",nofl:true,title:"The Three Lenses",stages:["The Late Delivery","The Broken Promise","Waiting for Each Other"],pad:true,ab:true,bloomT:3}
};if(/[?&]dev\b/.test(location.search)||window.__KIT_DEV)Object.assign(LIST,DEV);
for(const id in LIST)paintStub(id,LIST[id])})();
/* Test link (Phase 47): add ?paintdemo to the game's address to open the Paint Demo from the title screen. It returns to the title. */
if(/[?&]paintdemo\b/.test(location.search))addEventListener("load",()=>{paintStub("paint_demo",{hidden:true,who:"kierkegaard",land:"l1",title:"Paint Demo"});startMini("paint_demo",{replay:true});
  const w=setInterval(()=>{if(typeof MS!=="undefined"&&MS&&MS.id==="paint_demo"){MS.from="title";clearInterval(w)}},100);setTimeout(()=>clearInterval(w),20000)});
