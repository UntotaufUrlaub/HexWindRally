const {chromium,setup,open,sleep}=require('./harness');
const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?'  '+JSON.stringify(x):''));if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'A');
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const r=await p.evaluate(()=>{const T=__t,me=T.me,lv=JSON.parse(JSON.stringify(T.level));
  lv.layers={1:{base:45}};lv.ground.push({id:'isle',shape:'circle',layer:1,x:-40,z:-30,r:18,h:0,tags:['test']});
  lv.objects.push({type:'rock',id:'irock',layer:1,x:-40,z:-22,r:1.5,tags:['t']},{type:'zone',id:'izone',layer:1,x:-44,z:-34,r:4,need:1,target:'',tags:['t']});
  T.level=lv;T.startGame('new');T.rebuildWorld();const R={};
  R.top=T.groundL(1,-40,-30);R.bottomMid=T.underL?null:null;const g=T.G.L.find(g=>g.l===1);R.layers=T.G.L.map(g=>g.l);
  const set=(o)=>Object.assign(me,{yaw:0,speed:0,vy:0,grounded:false,lastRise:0,steerS:0,stun:0,hitCd:0},o);
  const fly=(secs,inp,each)=>{let bonks=0;for(let t=0;t<secs;t+=1/60){const s0=me.stun;T.physics(1/60,inp);if(me.stun>s0+.1)bonks++;each&&each()}return bonks};
  // 1 drive on the hub under the island
  set({x:-40,z:-60,y:20.8,grounded:true,speed:20,yaw:0});let maxY=0;const bk=fly(3,{steer:0,pull:-1},()=>maxY=Math.max(maxY,me.y));R.under={bonks:bk,maxY:+maxY.toFixed(1),z:+me.z.toFixed(1),grounded:me.grounded};
  // 2 fall onto it from above
  set({x:-40,z:-30,y:60});fly(3,{steer:0,pull:0});R.landTop={y:+me.y.toFixed(1),grounded:me.grounded};
  // 3 climb from the hub into its bottom
  set({x:-40,z:-45,y:20.8,grounded:true,speed:24,yaw:0});let worst=-1e9;fly(2.5,{steer:0,pull:1},()=>{const u=T.underL(1,me.x,me.z);if(u>-1e3&&me.y<T.groundL(1,me.x,me.z))worst=Math.max(worst,me.y-u)});R.climb={closestToRock:+worst.toFixed(2),y:+me.y.toFixed(1),z:+me.z.toFixed(1),grounded:me.grounded};
  // 4 side approach just below the top
  set({x:-40,z:-55,y:42,speed:16});const b4=fly(1.6,{steer:0,pull:0});R.side3m={bonks:b4,grounded:me.grounded,y:+me.y.toFixed(1)};
  set({x:-40,z:-52,y:44.6,speed:16});fly(1.2,{steer:0,pull:0});R.side04m={grounded:me.grounded,y:+me.y.toFixed(1)};
  // 5 rock on the island does not hit a witch passing below
  set({x:-40,z:-35,y:20.8,grounded:true,speed:20});const b5=fly(1,{steer:0,pull:-1});R.rockBelow={bonks:b5};
  const rk=T.W.obs.find(o=>Math.abs(o.x+40)<.1&&Math.abs(o.z+22)<.1);R.rockBase=rk&&+rk.base.toFixed(1);
  // 6 zone on the island counts only witches on the island
  const z=T.W.zones.find(z=>z.o.id==='izone');set({x:-44,z:-34,y:20.8,grounded:true});T.questTick(0.016,performance.now());R.zoneFromBelow=z.count;
  set({x:-44,z:-34,y:45.8,grounded:true});T.questTick(0.016,performance.now());R.zoneOnTop=z.count;
  return R});
 console.log(JSON.stringify(r));
 ok(r.layers.join()==='0,1','two layers');ok(Math.abs(r.top-45)<0.01,'island top at base 45',r.top);
 ok(r.under.bonks===0&&r.under.maxY<21.5&&r.under.z>-10,'drive under the island on the hub',r.under);
 ok(r.landTop.grounded&&Math.abs(r.landTop.y-45.8)<0.2,'land on the island from above',r.landTop);
 ok(r.climb.closestToRock<=-0.29,'climbing never enters the island rock',r.climb);
 ok(r.side3m.bonks>=1&&!(r.side3m.grounded&&r.side3m.y>44),'side hit 3 m below the top bonks',r.side3m);
 ok(r.side04m.grounded&&r.side04m.y>45,'0.4 m below the top still lands',r.side04m);
 ok(r.rockBelow.bonks===0&&r.rockBase>44,'island rock sits on the island and does not hit below',r);
 ok(r.zoneFromBelow===0&&r.zoneOnTop>=1,'island zone counts only witches on the island',[r.zoneFromBelow,r.zoneOnTop]);
 // editor
 const e=await p.evaluate(()=>{const T=__t;T.openEditorNow();const out={};const btns=()=>[...document.querySelectorAll('#edBar button')].map(b=>b.textContent);
  out.bar=btns().filter(t=>/Ground|Island|▲|▼/.test(t));[...document.querySelectorAll('#edBar button')].find(b=>b.textContent==='▲').click();out.after=btns().filter(t=>/Ground|Island/.test(t));out.layer=T.ed.layer;
  [...document.querySelectorAll('#edBar button')].find(b=>b.textContent==='Island 1').click();out.props=document.getElementById('props').textContent.slice(0,60);
  const inp=document.querySelector('#props input');inp.value='50';inp.dispatchEvent(new Event('input'));out.base=T.level.layers[1].base;return out});
 console.log(JSON.stringify(e));ok(e.layer===1&&e.after.includes('Island 1')&&e.base===50,'editor layer picker and base height');
 ok(errs.length===0,'no page errors',errs);await b.close()})();
