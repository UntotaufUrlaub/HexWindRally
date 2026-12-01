// Pull curve: smooth, ordered, no jump; steady level flight possible over ground and void; jump distances.
const {chromium,setup,open,sleep}=require('./harness');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'A');await sleep(300);
 const out=await p.evaluate(()=>{const T=__t,me=T.me,R={};
  T.level={version:2,name:'t',spawn:{x:0,z:0,yaw:0},ground:[{shape:'circle',x:0,z:0,r:40,h:20},{shape:'circle',x:0,z:-2000,r:1500,h:20}],objects:[]};T.rebuildWorld();T.buildTerrain();
  // steady climb rate per pull (after 3 s), over ground (z<0 big island) and over void (z>40)
  const rate=(p,void_)=>{Object.assign(me,{x:0,z:void_?300:-1500,y:p<0?120:40,yaw:void_?0:Math.PI,speed:30,vy:0,grounded:false,stun:0,hitCd:0,steerS:0});for(let t=0;t<4;t+=1/60){me.speed=30;T.physics(1/60,{steer:0,pull:p})}return +me.vy.toFixed(2)};
  R.ground=[-1,-.5,-.1,-.04,0,.04,.1,.2,.5,1].map(p=>[p,rate(p,false)]);
  R.void=[-1,-.5,0,.2,.5,.6,1].map(p=>[p,rate(p,true)]);
  // jumps: run at speed v to the rim (z=40), take off just before it, then hold steady pull q; distance = furthest z-40 where y >= 19
  const jump=(v,q)=>{Object.assign(me,{x:0,z:30,y:20.8,yaw:0,speed:v,vy:0,grounded:true,lastRise:0,stun:0,hitCd:0,steerS:0});let best=0;
   for(let t=0;t<120;t+=1/60){if(me.grounded)me.speed=v;T.physics(1/60,{steer:0,pull:me.grounded?(me.z>39.5?1:0):q});if(me.grounded&&me.z>41)return -1;if(me.z>40){if(me.y>=19)best=me.z-40;else break}}return Math.round(best)};
  R.jumps={};for(const v of [16,26,32.75])R.jumps[v]=Math.max(...[...Array(41)].map((_,i)=>jump(v,0.3+i*0.01)));
  return R});
 console.log(JSON.stringify(out));
 const g=out.ground.map(x=>x[1]);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
 ok(g.every((v,i)=>i==0||v>=g[i-1]),'climb rate rises with pull (over ground)');
 ok(out.ground.slice(1).every((x,i)=>Math.abs(x[1]-g[i])/(x[0]-out.ground[i][0])<=16),'no jump: climb rate changes at most 15.5 per full pull');
 ok(g[4]===-2.5,'no pull sinks steady at 2.5');
 ok(g[0]===-14&&g[9]===13,'full push -14, full pull +13');
 ok(g[6]<0&&g[7]>0,'level flight between 10 and 20 % pull over ground');
 await b.close()})();
