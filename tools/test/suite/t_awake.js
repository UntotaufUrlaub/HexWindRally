const {chromium,setup,open,sleep}=require('./harness');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'A');const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.evaluate(()=>__t.startGame('new'));await sleep(300);
 const look=()=>p.evaluate(()=>{const st=__t.W.statues[0];const c=st.parts[0].mt.color;return{awake:st.awake,k:st.k&&+st.k.toFixed(2),robe:[c.r,c.g,c.b].map(v=>+v.toFixed(2)),target:[st.parts[0].col.r,st.parts[0].col.g,st.parts[0].col.b].map(v=>+v.toFixed(2)),star:st.star.visible,figY:+st.fig.position.y.toFixed(2)}});
 console.log('asleep',JSON.stringify(await look()));
 await p.evaluate(()=>{const T=__t;for(const sd of T.W.seeds)T.collect(sd);const st=T.W.statues[0];for(let i=0;i<300;i++){T.me.x=st.o.x+3;T.me.z=st.o.z;T.me.y=T.groundL(0,st.o.x+3,st.o.z)+0.8;T.dlgOff();T.questTick(1/60,performance.now())}});
 console.log('just woke',JSON.stringify(await look()));await sleep(2500);const a=await look();console.log('after 2.5 s',JSON.stringify(a));
 // reload the save: awake instantly
 await p.evaluate(()=>__t.startGame('continue'));await sleep(200);console.log('continue',JSON.stringify(await look()));
 console.log(errs.length?'ERR '+errs:'no errors');await b.close()})();
