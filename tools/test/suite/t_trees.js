const {chromium,setup,open,sleep}=require('./harness');
const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?'  '+JSON.stringify(x):''));if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'A');const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.evaluate(()=>{const T=__t,lv=JSON.parse(JSON.stringify(T.level));lv.objects.push({type:'statue',id:'ash',name:'Ash',need:0,x:20,z:20,tags:['t']},{type:'tree',id:'oak',name:'Old Oak',needs:['ash'],story:'I am the old oak.',x:-30,z:-30,tags:['t']});T.level=lv;T.startGame('new');T.dlgOff()});await sleep(300);
 const slots=()=>p.evaluate(()=>__t.W.trees.map(t=>({id:t.o.id,slots:t.slots.map(s=>({id:s.id,cloud:s.cloud.visible,spark:s.spark.visible,t:s.t==null?null:+s.t.toFixed(2)}))})));
 let s0=await slots();ok(s0[0].slots.length===1&&s0[0].slots[0].cloud&&!s0[0].slots[0].spark&&s0[1].slots[0].id==='ash','Storyteller has one void cloud (Wren), Old Oak one (Ash)',s0);
 // crown before Wren: hint, no revive
 const crownTry=()=>p.evaluate(()=>{const T=__t,tr=T.W.trees[0];for(let i=0;i<200;i++){T.me.x=tr.crown.x+2;T.me.z=tr.crown.z;T.me.y=tr.crown.y;T.dlgOff();T.questTick(1/60,performance.now())}return{trees:[...T.prog.trees],hint:document.getElementById('hint').textContent}});
 let c0=await crownTry();ok(c0.trees.length===0&&/void cloud/.test(c0.hint),'no revive while a cloud is left; hint says so',c0);
 // wake Wren
 await p.evaluate(()=>{const T=__t;for(const sd of T.W.seeds)T.collect(sd);const st=T.W.statues.find(s=>s.o.id==='statue');for(let i=0;i<300;i++){T.me.x=st.o.x+3;T.me.z=st.o.z;T.me.y=T.groundL(0,st.o.x+3,st.o.z)+0.8;T.dlgOff();T.questTick(1/60,performance.now())}});
 await sleep(1200);const s1=await slots();await sleep(3500);const s2=await slots();
 ok(s1[0].slots[0].spark&&s1[0].slots[0].t>0&&s1[0].slots[0].t<1,'Wren\'s spark is flying to the tree',s1[0]);ok(s2[0].slots[0].t===1&&!s2[0].slots[0].cloud&&s2[0].slots[0].spark,'it took the cloud\'s place',s2[0]);
 ok(s2[1].slots[0].cloud,'Old Oak still has its cloud',s2[1]);
 // listen button near the trunk
 const l=await p.evaluate(async()=>{const T=__t,tr=T.W.trees[1];T.me.x=tr.o.x+6;T.me.z=tr.o.z;T.me.y=T.groundL(0,tr.o.x+6,tr.o.z)+0.8;await new Promise(r=>setTimeout(r,200));const btn=document.getElementById('talkBtn');const vis=!btn.classList.contains('hidden'),txt=btn.textContent;btn.click();return{vis,txt,who:document.getElementById('dlgWho').textContent,line:document.getElementById('dlgTxt').textContent}});
 ok(l.vis&&/Old Oak/.test(l.txt)&&l.who==='Old Oak'&&/old oak/.test(l.line),'Listen button near a tree replays its story',l);
 const lines=await p.evaluate(()=>{const out=[];for(let i=0;i<5&&document.getElementById('dlg').className!=='hidden';i++){out.push(document.getElementById('dlgTxt').textContent);document.getElementById('dlg').click()}return out});ok(lines.some(t=>/Wake Ash/.test(t)),'story ends with what is missing',lines);
 await p.evaluate(()=>__t.dlgOff());
 // revive the Storyteller now: Old Oak still sleeping, so no chapter end
 const c1=await crownTry();ok(c1.trees.includes('storyteller'),'all gathered at the crown: Storyteller revives',c1.trees);
 const st=await p.evaluate(()=>({revived:__t.prog.revived,mode:__t.mode}));ok(!st.revived&&st.mode==='play','chapter does not end while Old Oak sleeps',st);
 ok(errs.length===0,'no page errors',errs);await b.close()})();
