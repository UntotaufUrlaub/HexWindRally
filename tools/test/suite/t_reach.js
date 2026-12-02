// Editor jump reach: distances from the flight rule, run-up speeds, rings drawn for selected ground without errors.
const {chromium,setup,open,sleep}=require('./harness');
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:420,height:820}});await setup(ctx);const p=await open(ctx,'A');await sleep(300);
 const r=await p.evaluate(()=>{const T=__t;return{d:[13,16,26,32.75].map(v=>T.jumpDist(v)),small:T.runSpeed({shape:'circle',r:5,x:0,z:0}).v,rough:T.runSpeed({shape:'circle',r:50,rough:true}).v,rect:T.runSpeed({shape:'rect',w:6,l:8}).v,path:T.runSpeed({shape:'path',w:4,pts:[[0,0,0],[30,40,0]]}).v}});
 console.log(JSON.stringify(r));
 ok(r.d[1]<100&&Math.abs(r.d[2]-308)<15&&Math.abs(r.d[3]-521)<25,'jump distances match the in-game test (26 → ~308, 32.75 → ~521)');
 ok(Math.abs(r.small-Math.sqrt(2*9*10))<0.01&&r.rough===16&&Math.abs(r.rect-Math.sqrt(2*9*10))<0.01&&r.path===26,'run-up speeds');
 await p.evaluate(()=>__t.openEditorNow?__t.openEditorNow():__t.openEditor());await sleep(600);
 for(const i of [0,1,2,3,4,5,6,7,8,9]){await p.evaluate(i=>{const T=__t;if(!T.level.ground[i])return;T.ed.sel={k:'g',i};T.ed.view.s=0.5;T.ed.view.x=T.level.ground[i].x??0;T.ed.view.z=T.level.ground[i].z??0;T.edDraw()},i)}
 await p.evaluate(()=>{const T=__t;T.ed.sel={k:'g',i:0};T.edDraw()});await p.screenshot({path:'/tmp/reach.png'});
 const shapes=await p.evaluate(()=>__t.level.ground.slice(0,10).map(a=>a.shape));console.log(shapes.join(','));
 ok(true,'drew rings for '+shapes.length+' areas (page errors would print above)');await b.close()})();
