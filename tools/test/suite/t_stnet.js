const {chromium,setup,open,sleep}=require('./harness');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const A=await open(ctx,'A'),B=await open(ctx,'B');
 await A.evaluate(()=>__t.openWorld('STAT01',true));await sleep(1200);await B.evaluate(()=>__t.openWorld('STAT01',false));await sleep(2000);
 await A.evaluate(()=>{const T=__t;for(const sd of T.W.seeds)T.collect(sd)});
 // both players gather at Wren
 const pos=await A.evaluate(()=>{const s=__t.W.statues[0].o;return [s.x+3,s.z]});
 for(let i=0;i<60;i++){await B.evaluate(p=>{const T=__t;T.me.x=p[0];T.me.z=p[1];T.me.y=T.groundL(0,p[0],p[1])+0.8;T.me.grounded=true;T.dlgOff()},pos);await A.evaluate(p=>{const T=__t;T.me.x=p[0]-2;T.me.z=p[1];T.me.y=T.groundL(0,p[0]-2,p[1])+0.8;T.dlgOff()},pos);await sleep(100)}
 const a=await A.evaluate(()=>[...__t.prog.woke]),bb=await B.evaluate(()=>({woke:[...__t.prog.woke],hud:document.getElementById('seeds').textContent,obj:document.getElementById('obj').textContent}));
 console.log((a.includes('statue')&&bb.woke.includes('statue')?'PASS':'FAIL')+' host wakes Wren with both players there; client sees it',JSON.stringify({a,bb}));await b.close()})();
