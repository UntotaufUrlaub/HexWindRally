const {chromium,setup,open,st,sleep}=require('./harness');
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
async function waitFor(p,fn,ms){const t0=Date.now();while(Date.now()-t0<ms){const s=await st(p);if(fn(s))return [s,(Date.now()-t0)/1000];await sleep(250)}return [await st(p),null]}
async function world(ctx,code,n){const ps=[];for(let i=0;i<n;i++)ps.push(await open(ctx,'P'+i));await ps[0].evaluate(c=>__t.openWorld(c,true),code);await sleep(1200);for(let i=1;i<n;i++){await ps[i].evaluate(c=>__t.openWorld(c,false),code);await sleep(1500)}return ps}
(async()=>{const b=await chromium.launch();
 // 1 host tab killed without closing
 {const ctx=await b.newContext();await setup(ctx);const [A,B]=await world(ctx,'KILL01',2);
  await A.close({runBeforeUnload:false});
  const [s,t]=await waitFor(B,s=>s.role==='host'&&s.mode==='play',20000);ok(t!=null,`1 killed host: B is host after ${t}s (${JSON.stringify(s)})`);
  ok(s.remotes===0,'1 ghost of old host removed');
  await B.evaluate(()=>__t.openEditor());await sleep(500);ok((await st(B)).ed,'1 B can open the editor');await ctx.close()}
 // 2 host frozen: keeps its id for 25 s, then dies
 {const ctx=await b.newContext();await setup(ctx);const [A,B]=await world(ctx,'FROZ01',2);
  await A.evaluate(()=>window.__fakeFreeze=true);
  const [s1]=await waitFor(B,s=>/host left|waiting/i.test(s.status),20000);ok(/host left|waiting/i.test(s1.status),'2 B waits while old id is taken: '+s1.status);
  await sleep(15000);ok((await st(B)).mode==='menu'&&/host left|waiting/i.test((await st(B)).status),'2 still retrying after 15 s');await A.close({runBeforeUnload:false});
  const [s,t]=await waitFor(B,s=>s.role==='host'&&s.mode==='play',15000);ok(t!=null,`2 B takes over ${t}s after the frozen host died`);await ctx.close()}
 // 3 three witches, host killed: one hosts, the other joins it
 {const ctx=await b.newContext();await setup(ctx);const [A,B,C]=await world(ctx,'KILL03',3);
  await A.close({runBeforeUnload:false});await sleep(16000);const sb=await st(B),sc=await st(C);
  ok([sb.role,sc.role].sort().join()==='client,host'&&sb.mode==='play'&&sc.mode==='play'&&sb.remotes===1&&sc.remotes===1,`3 one host one client: ${JSON.stringify([sb,sc])}`);await ctx.close()}
 // 4 a client is frozen: host drops it, its editor pen is freed
 {const ctx=await b.newContext();await setup(ctx);const [A,B]=await world(ctx,'CLFR01',2);
  await B.evaluate(()=>__t.openEditor());await sleep(800);ok((await st(A)).pen===1,'4 B holds the pen');
  await B.evaluate(()=>window.__fakeFreeze=true);
  const [s,t]=await waitFor(A,s=>s.remotes===0&&s.pen===null,16000);ok(t!=null,`4 host drops silent client after ${t}s, pen freed`);await ctx.close()}
 // 5 healthy session stays together (client in editor, host playing)
 {const ctx=await b.newContext();await setup(ctx);const [A,B]=await world(ctx,'CALM01',2);
  await B.evaluate(()=>__t.openEditor());await sleep(15000);const a=await st(A),bb=await st(B);
  ok(a.role==='host'&&bb.role==='client'&&a.remotes===1&&bb.ed&&a.pen===1,'5 no false timeouts in 15 s');await ctx.close()}
 // 6 leaving during a takeover stops the retries
 {const ctx=await b.newContext();await setup(ctx);const [A,B]=await world(ctx,'LEAV01',2);
  await A.evaluate(()=>window.__fakeFreeze=true);await waitFor(B,s=>s.mode==='menu',12000);
  await B.evaluate(()=>__t.leaveWorld(''));await sleep(9000);const s=await st(B);ok(s.role==='solo'&&s.mode==='menu','6 leave cancels takeover: '+JSON.stringify(s));await ctx.close()}
 await b.close()})();
