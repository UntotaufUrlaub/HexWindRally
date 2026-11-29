const {chromium,setup,open,sleep}=require('./harness');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'A');const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.evaluate(()=>{__t.startGame('new');__t.dlgOff()});
 const r=await p.evaluate(async()=>{const T=__t;for(const sd of T.W.seeds)T.collect(sd);const st=T.W.statues[0];for(let i=0;i<300;i++){T.me.x=st.o.x+3;T.me.z=st.o.z;T.me.y=T.groundL(0,st.o.x+3,st.o.z)+0.8;T.dlgOff();T.questTick(1/60,performance.now())}
  const tr=T.W.trees[0];T.dlgOff();for(let i=0;i<200&&!T.prog.trees.size;i++){T.me.x=tr.crown.x;T.me.z=tr.crown.z+3;T.me.y=tr.crown.y;T.questTick(1/60,performance.now())}
  for(let i=0;i<4;i++)document.getElementById('dlg').click();await new Promise(r=>setTimeout(r,300));const end=!document.getElementById('endScreen').classList.contains('hidden');
  const save=T.progJSON();T.loadProg({seeds:['seed1','seed2','seed3'],statue:true,revived:true});return{end,revived:T.prog.revived,trees:save.trees,oldSave:[...T.prog.trees]}});
 console.log(JSON.stringify(r),errs);process.exitCode=r.end&&r.revived&&r.oldSave.join()==='storyteller'?0:1;console.log(process.exitCode?'FAIL':'PASS','chapter one ends at the Storyteller; old saves load');await b.close()})();
