const {chromium,setup,open,sleep}=require('./harness');
const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?'  '+JSON.stringify(x):''));if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'A');const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const hud=()=>p.evaluate(()=>({seeds:document.getElementById('seeds').textContent,diamonds:document.querySelectorAll('#seeds i').length,got:document.querySelectorAll('#seeds i.got').length,obj:document.getElementById('obj').textContent,sw:document.getElementById('seeds').classList.contains('switch')}));
 const step=(n=200)=>p.evaluate(n=>{for(let i=0;i<n;i++)__t.questTick(1/60,performance.now()+i*16)},n);
 // 1 default level: Wren needs 3
 await p.evaluate(()=>{__t.startGame('new')});await sleep(400);await p.evaluate(()=>{const d=document.getElementById('dlg');if(d)d.classList.add('hidden')});
 let h=await hud();ok(h.diamonds===3&&/0\/3/.test(h.seeds)&&/Wren of the Leaves/.test(h.seeds),'HUD shows Wren 0/3',h);
 const r1=await p.evaluate(()=>{const T=__t;for(const sd of T.W.seeds)T.collect(sd);const st=T.W.statues[0];Object.assign(T.me,{x:st.o.x+3,z:st.o.z,y:30});return 1});
 await p.evaluate(()=>{window.__dlgOff=true});
 // close any dialogue so gathering can start
 const wake=await p.evaluate(()=>{const T=__t,st=T.W.statues[0];for(let i=0;i<400;i++){T.me.x=st.o.x+3;T.me.z=st.o.z;T.me.y=T.groundL(0,st.o.x+3,st.o.z)+0.8;T.dlgOff();T.questTick(1/60,performance.now())}return{woke:[...T.prog.woke],raised:[...T.raised]}});
 ok(wake.woke.includes('statue')&&wake.raised.includes('finalRamp'),'all players gathered with 3 seeds: Wren wakes and raises the ramp',wake);
 // 2 two statues, nearest sleeping one is the goal
 const r2=await p.evaluate(()=>{const T=__t,lv=JSON.parse(JSON.stringify(T.level));lv.objects.push({type:'statue',id:'ash',name:'Ash',need:1,x:20,z:20,tags:['t']});T.level=lv;T.startGame('new');return 1});await sleep(300);
 await p.evaluate(()=>{const T=__t;T.me.x=22;T.me.z=20;T.renderHud()});h=await hud();ok(/Ash/.test(h.seeds)&&h.diamonds===1,'near Ash: goal is Ash 0/1',h);
 await p.evaluate(()=>{const T=__t,w=T.W.statues.find(s=>s.o.id==='statue');T.me.x=w.o.x;T.me.z=w.o.z;});await sleep(200);h=await hud();ok(/Wren/.test(h.seeds)&&h.sw,'moving to Wren switches the goal with a glow',h);
 const two=await p.evaluate(()=>{const T=__t;T.collect(T.W.seeds[0]);const a=T.W.statues.find(s=>s.o.id==='ash');for(let i=0;i<400;i++){T.me.x=a.o.x+3;T.me.z=a.o.z;T.me.y=T.groundL(0,a.o.x+3,a.o.z)+0.8;T.dlgOff();T.questTick(1/60,performance.now())}return{woke:[...T.prog.woke],last:T.prog.last}});
 ok(two.woke.join()==='ash'&&two.last==='ash','1 seed wakes Ash only; respawn goes to Ash',two);
 await p.evaluate(()=>{__t.renderHud()});h=await hud();ok(/Wren/.test(h.seeds)&&/0\/3/.test(h.seeds),'Ash spent the seed: Wren shows 0/3',h);
 // 3 saves
 const sv=await p.evaluate(()=>{const T=__t,j=T.progJSON();T.loadProg(JSON.parse(JSON.stringify(j)));const a=[...T.prog.woke],spentNew=T.prog.spent;T.loadProg({seeds:['seed1'],statue:true,last:'seed1'});return{a,spentNew,old:[...T.prog.woke],last:T.prog.last,spentOld:T.prog.spent}});
 ok(sv.a.join()==='ash'&&sv.old.join()==='statue'&&sv.last==='statue'&&sv.spentNew===1&&sv.spentOld===3,'save round trip and older save format',sv);
 ok(errs.length===0,'no page errors',errs);await b.close()})();
(async()=>{const {chromium,setup,open,sleep}=require('./harness');const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'W');
 const w=await p.evaluate(()=>{const T=__t,lv=JSON.parse(JSON.stringify(T.level));lv.objects.push({type:'statue',id:'ash',name:'Ash',need:1,x:20,z:20,tags:['t']});T.level=lv;T.openEditorNow();const a=document.getElementById('edWarn').textContent;lv.objects.find(o=>o.id==='ash').need=0;T.level=lv;T.openEditorNow();return[a,document.getElementById('edWarn').textContent]});
 const good=/need 4 seeds together, the level has 3/.test(w[0])&&!/together/.test(w[1]);console.log((good?'PASS':'FAIL')+' editor warns when the witches need more seeds than the level has',JSON.stringify(w));if(!good)process.exitCode=1;await b.close()})();
