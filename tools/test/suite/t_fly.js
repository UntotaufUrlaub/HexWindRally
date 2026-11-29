const {chromium,setup,open,sleep}=require('./harness');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'A');await sleep(300);
 const out=await p.evaluate(()=>{const T=__t,me=T.me;T.buildTerrain();
  function run(st,plan,secs=8){Object.assign(me,{x:st.x,y:T.groundAt(st.x,st.z)+0.8,z:st.z,yaw:st.yaw,speed:st.speed||0,vy:0,grounded:true,lastRise:0,steerS:0,stun:0,hitCd:0});
   let bonks=0,air=false,res=null,t=0;for(;t<secs;t+=1/60){const wasStun=me.stun;T.physics(1/60,plan(t,me));if(me.stun>wasStun+0.1)bonks++;if(!me.grounded)air=true;else if(air){res={landed:true,x:+me.x.toFixed(1),z:+me.z.toFixed(1),y:+me.y.toFixed(1)};break}if(me.y<-30){res={fell:true};break}}
   return Object.assign(res||{end:[+me.x.toFixed(1),+me.y.toFixed(1),+me.z.toFixed(1)]},{bonks,t:+t.toFixed(2)})}
  const R={};const u=[0.607,0.795],yawU=Math.atan2(u[0],u[1]);
  // seed pad gap: course runs to z=-130, pad edge z=-136. take off at z=-128 at speed v
  for(const v of [13,15,18,22,26])R['pad v'+v]=run({x:0,z:-110,yaw:Math.PI},(t,m)=>({steer:0,pull:m.grounded?(m.z<-128?1:(m.speed<v?-1:0)):0}));
  // valley jump from the hub rim toward the outcrop, take off at u*60
  for(const v of [16,20,23,26])R['valley v'+v]=run({x:u[0]*10,z:u[1]*10,yaw:yawU},(t,m)=>{const d=m.x*u[0]+m.z*u[1];return{steer:0,pull:m.grounded?(d>60?1:(m.speed<v?-1:0)):(t<99?0:0)}});
  // drop below the hub rim then steer back in (3 m and 0.5 m under the top)
  for(const dy of [3,0.5]){me.x=0;me.z=73;me.y=20+0.8-dy;me.yaw=Math.PI;me.speed=14;me.vy=0;me.grounded=false;me.stun=0;me.hitCd=0;let landed=false,b2=0;for(let t=0;t<2;t+=1/60){const s0=me.stun;T.physics(1/60,{steer:0,pull:0});if(me.stun>s0+0.1)b2++;if(me.grounded){landed=true;break}}R['side '+dy+'m under']={landed,bonks:b2,z:+me.z.toFixed(1),y:+me.y.toFixed(1)}}
  // under the hub, climbing hard: must not pass through the rock
  if(T.underAt){const ub=T.underAt(0,40);me.x=0;me.z=40;me.y=ub-4;me.yaw=0;me.speed=30;me.vy=8;me.grounded=false;me.stun=0;let maxY=-1e9;for(let t=0;t<1.5;t+=1/60){T.physics(1/60,{steer:0,pull:1});const uu=T.underAt(me.x,me.z);if(uu>-1e3)maxY=Math.max(maxY,me.y-uu)}R['under hub climb']={endZ:+me.z.toFixed(1),endY:+me.y.toFixed(1),rockBottom:+ub.toFixed(1),closestBelowRock:+maxY.toFixed(2),grounded:me.grounded}}
  return R});
 for(const [k,v] of Object.entries(out))console.log(k.padEnd(18),JSON.stringify(v));await b.close()})();
