// Story graph in the editor + stone witches' wake-up lines from the level data.
const {chromium,setup,open,sleep}=require('./harness');
const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?'  '+JSON.stringify(x):''));if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:420,height:860},deviceScaleFactor:2});await setup(ctx);const p=await open(ctx,'A');const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const graph=()=>p.evaluate(()=>{const g=document.querySelector('#sg svg');const nodes=[...document.querySelectorAll('#sg .sgN')].map(n=>({k:n.dataset.k,t:[...n.querySelectorAll('text')].map(t=>t.textContent).join(' | ')}));return{shown:!document.getElementById('sg').classList.contains('hidden'),nodes,paths:g?g.querySelectorAll('path[d]').length-3:0,dashed:g?g.querySelectorAll('path[stroke-dasharray]').length:0,bus:!!(g&&g.querySelector('line')),bad:[...document.querySelectorAll('#sg .sgN')].filter(n=>/!/.test(n.lastElementChild.textContent)&&n.lastElementChild.textContent==='!').map(n=>n.dataset.k),warn:document.getElementById('edWarn').textContent}});
 await p.evaluate(()=>{__t.openEditor()});await sleep(200);
 await p.evaluate(()=>{[...document.querySelectorAll('#edBar button')].find(b=>b.textContent==='Story').click()});await sleep(200);
 let g=await graph();
 const names=g.nodes.map(n=>n.t.split(' | ')[0]);
 ok(g.shown,'Story button shows the graph');
 ok(names.filter(n=>n==='Wind seed').length===3&&names.includes('Wren of the Leaves')&&names.includes('The Storyteller')&&names.filter(n=>/^Ring/.test(n)).length===3&&names.includes('Gate')&&names.includes('Ground rises')&&names.includes('Nest tree')&&names.includes('Fence'),'chapter one steps are all there',names);
 ok(!names.some(n=>/rock/i.test(n)),'rocks and plain ground are left out');
 ok(g.dashed===4&&!g.bus,'four dashed links: three seeds for Wren, the gate for the Storyteller; no merge line',{dashed:g.dashed,bus:g.bus});
 ok(g.bad.length===0,'no broken steps in chapter one',g.bad);
 // layout: rows top to bottom in story order
 const rows=await p.evaluate(()=>{const N=[...__t.ed&&document.querySelectorAll('#sg .sgN')].map(n=>({t:n.querySelector('text').textContent,y:+n.querySelector('rect').getAttribute('y'),x:+n.querySelector('rect').getAttribute('x')}));return N});
 const Y=t=>rows.filter(r=>r.t===t).map(r=>r.y);
 ok(Math.max(...Y('Wind seed'))<Y('Wren of the Leaves')[0]&&Y('Wren of the Leaves')[0]<Y('Ground rises')[0]&&Y('Ground rises')[0]<Y('Gate')[0]&&Y('Wren of the Leaves')[0]<Y('The Storyteller')[0],'order: seeds, Wren, ramp, gate; Storyteller after Wren',rows);
 const G=Y('All gather').sort((a,b)=>a-b);ok(Y('Gate')[0]<G[1],'the crown gathering comes after the gate',{gate:Y('Gate'),G});
ok(G.length===2&&G[0]<Y('Wren of the Leaves')[0]&&Y('Wren of the Leaves')[0]<=G[1]&&G[1]<Y('The Storyteller')[0],'each highlight has an All gather step right above it',G);
 const ov=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const a=rows[i],c=rows[j];if(Math.abs(a.y-c.y)<50&&Math.abs(a.x-c.x)<156)ov.push([a.t,c.t])}ok(ov.length===0,'no steps overlap',ov);
 await p.screenshot({path:'/tmp/story1.png'});
 // zoom: mouse wheel around the pointer, Fit to width; fold the panel
 const zw=()=>p.evaluate(()=>+document.querySelector('#sg svg').getAttribute('width'));const w0=await zw();
 await p.mouse.move(200,400);await p.mouse.wheel(0,400);await sleep(100);const w1=await zw();ok(w1<w0*0.9,'mouse wheel zooms the graph out',{w0,w1});
 await p.evaluate(()=>[...document.querySelectorAll('#edBar button')].find(b=>b.textContent==='Fit').click());await sleep(50);
 const fit=await p.evaluate(()=>({w:+document.querySelector('#sg svg').getAttribute('width'),cw:document.getElementById('sg').clientWidth}));ok(fit.w<=fit.cw&&fit.w>fit.cw-40,'Fit shows the whole width',fit);
 const before=await p.evaluate(()=>document.getElementById('sg').clientHeight);
 await p.click('#propsFold');await sleep(150);const fo=await p.evaluate(()=>({props:document.getElementById('props').classList.contains('hidden'),h:document.getElementById('sg').clientHeight,label:document.getElementById('propsFold').textContent}));
 ok(fo.props&&fo.h>before+100&&/Panel/.test(fo.label),'folding the panel gives the graph the room',{before,...fo});
 await p.screenshot({path:'/tmp/story-folded.png'});
 await p.click('#propsFold');await sleep(100);ok(await p.evaluate(()=>!document.getElementById('props').classList.contains('hidden')),'unfold brings it back');
 await p.evaluate(()=>{const b=document.getElementById('sg'),svg=b.querySelector('svg');const r=b.getBoundingClientRect();window.__z=1});
 await p.evaluate(()=>{__t.ed.sgZ=1;__t.edDraw()});
 // tap Wren: her lines from the level, editable
 const wren=g.nodes.find(n=>/^Wren/.test(n.t)).k;
 await p.evaluate(k=>document.querySelector(`#sg [data-k="${k}"] rect`).dispatchEvent(new MouseEvent('click',{bubbles:true})),wren);await sleep(100);
 const pr=await p.evaluate(()=>({title:document.querySelector('#props .title').textContent,ta:document.querySelector('#props textarea').value,btn:!![...document.querySelectorAll('#props button')].find(b=>b.textContent==='Show on map')}));
 ok(pr.title==='Wren of the Leaves'&&pr.ta.split('\n').length===3&&/raised a ramp/.test(pr.ta)&&pr.btn,'tapping Wren shows her three wake-up lines and Show on map',pr);
 await p.screenshot({path:'/tmp/story2.png'});
 await p.evaluate(()=>{const ta=document.querySelector('#props textarea');ta.value='Hello there.\nSecond line.';ta.dispatchEvent(new Event('change'))});
 ok(await p.evaluate(()=>__t.level.objects.find(o=>o.id==='statue').story)==='Hello there.|Second line.','editing the lines writes the story field');
 // untag one seed: it joins the merge line; a tag naming nobody is flagged
 await p.evaluate(()=>{const l=__t.level;l.objects.find(o=>o.id==='seed3').tags=['collectible'];l.objects.find(o=>o.id==='seed1').tags=['for Nobody'];__t.edDraw()});await sleep(100);
 g=await graph();ok(g.bus&&g.dashed===2,'untagged seeds join the merge line, tagged one stays dashed',{bus:g.bus,dashed:g.dashed});
 ok(g.bad.length===1,'"for Nobody" is flagged',g.bad);
 await p.evaluate(()=>{const l=__t.level;l.objects.find(o=>o.id==='gate1').tags=['for Nobody'];__t.edDraw()});await sleep(50);g=await graph();ok(g.bad.length===2&&g.dashed===1,'a dead end\'s tag naming nothing is flagged too',{bad:g.bad,dashed:g.dashed});
 await p.evaluate(()=>{const l=__t.level;l.objects.find(o=>o.id==='gate1').tags=['to seed2'];__t.edDraw()});await sleep(50);g=await graph();ok(g.bad.length===2,'a tag pointing back up is flagged, not drawn',g.bad);
 await p.evaluate(()=>{const l=__t.level;l.objects.find(o=>o.id==='gate1').tags=['storyteller'];__t.edDraw()});await sleep(50);g=await graph();ok(g.bad.length===1&&g.dashed===2,'a tag with just the id links as well',{bad:g.bad,dashed:g.dashed});
 await p.evaluate(()=>{__t.renderProps()});
 await p.evaluate(()=>{const l=__t.level;l.objects.find(o=>o.id==='zone4').target='seedX';l.objects.find(o=>o.id==='seed1').tags=['for Wren'];__t.edDraw()});await sleep(100);
 g=await graph();ok(g.nodes.some(n=>/^Missing/.test(n.t))&&g.bad.length>=2,'missing target shows a red Missing step, caged seed 1 is flagged',g.bad);
 await p.screenshot({path:'/tmp/story3.png'});
 // Show on map: back to the map, the object picked
 await p.evaluate(()=>{const l=__t.level;l.objects.find(o=>o.id==='zone4').target='seed1';__t.edDraw()});await sleep(50);
 const gate=(await graph()).nodes.find(n=>/^Gate/.test(n.t)).k;
 await p.evaluate(k=>document.querySelector(`#sg [data-k="${k}"] rect`).dispatchEvent(new MouseEvent('click',{bubbles:true})),gate);
 await p.evaluate(()=>[...document.querySelectorAll('#props button')].find(b=>b.textContent==='Show on map').click());await sleep(100);
 const sm=await p.evaluate(()=>({story:__t.ed.story,hidden:document.getElementById('sg').classList.contains('hidden'),sel:__t.ed.sel&&__t.level.objects[__t.ed.sel.i].id}));
 ok(!sm.story&&sm.hidden&&sm.sel==='gate1','Show on map closes the graph and picks the gate',sm);
 // a statue's story field is what she says when she wakes; empty = default lines
 await p.evaluate(()=>{__t.ed.on=false;document.getElementById('editor').classList.add('hidden');const T=__t,lv=JSON.parse(JSON.stringify(T.level));lv.objects.find(o=>o.id==='statue').story='Line A|Line B';lv.objects.push({type:'statue',id:'ash',name:'Ash',need:0,story:'',x:20,z:20,tags:['t']});T.level=lv;T.startGame("new");T.dlgOff()});await sleep(1500);await p.evaluate(()=>__t.dlgOff());
 const wake=id=>p.evaluate(async id=>{const T=__t;if(id==='statue')for(const sd of T.W.seeds)T.collect(sd);T.dlgOff();const st=T.W.statues.find(s=>s.o.id===id);let said=[];for(let i=0;i<300&&!said.length;i++){T.me.x=st.o.x+3;T.me.z=st.o.z;T.me.y=T.groundL(0,st.o.x+3,st.o.z)+0.8;T.questTick(1/60,performance.now());const D=document.getElementById('dlg');if(!D.classList.contains('hidden')&&!document.getElementById('dlgWho').textContent){T.dlgOff();D.classList.add('hidden')}if(!D.classList.contains('hidden'))for(let j=0;j<5&&!D.classList.contains('hidden');j++){said.push(document.getElementById('dlgWho').textContent+': '+document.getElementById('dlgTxt').textContent);D.click()}}return said},id);
 const sa=await wake('statue');ok(sa.length===2&&sa[0]==='Wren of the Leaves: Line A'&&sa[1]==='Wren of the Leaves: Line B','Wren says the lines from her story field',sa);
 const sb=await wake('ash');ok(sb.length===2&&/^Ash: …wind\?/.test(sb[0]),'a witch without lines says the default',sb);
 // older saved level without the story field: Wren gets her lines back
 const old=await p.evaluate(()=>{const T=__t,lv=JSON.parse(JSON.stringify(T.level));const w=lv.objects.find(o=>o.id==='statue');delete w.story;localStorage.setItem('hexgrove.level',JSON.stringify(lv));return true});
 const p2=await open(ctx,'B');const s2=await p2.evaluate(()=>__t.level.objects.find(o=>o.id==='statue').story);ok(/raised a ramp/.test(s2||''),'an older level without the field gets Wren\'s lines',s2);
 ok(errs.length===0,'no page errors',errs);await b.close()})();
