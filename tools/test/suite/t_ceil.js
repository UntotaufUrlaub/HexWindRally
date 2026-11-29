const {chromium,setup,open,sleep}=require('./harness');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();await setup(ctx);const p=await open(ctx,'A');await sleep(300);
 console.log(await p.evaluate(()=>{const T=__t,me=T.me;T.buildTerrain();const R={};
  const go=(x,z,y,yaw,speed,vy,secs)=>{Object.assign(me,{x,z,y,yaw,speed,vy,grounded:false,stun:0,hitCd:0,steerS:0});let mx=-1e9,top=false,bonks=0;for(let t=0;t<secs;t+=1/60){const s0=me.stun;T.physics(1/60,{steer:0,pull:1});if(me.stun>s0+.1)bonks++;const u=T.underAt(me.x,me.z),g=T.groundAt(me.x,me.z);if(u>-1e3){mx=Math.max(mx,me.y-u);if(me.y>u&&me.y<g)top=true}if(me.grounded)top=true}return{inRockOrOnTop:top,closestToRock:+mx.toFixed(2),bonks,end:[+me.x.toFixed(1),+me.y.toFixed(1),+me.z.toFixed(1)]}};
  const u0=T.underAt(0,30);R.straightUp=go(0,30,u0-1.5,0,0,25,0.5);
  // fly inward under the bowl at constant-ish height near the rim: the bottom gets deeper toward the middle
  const ur=T.underAt(0,62);R.intoBowl=go(0,68,ur-0.6,Math.PI,25,0,1.2);
  return R}));await b.close()})();
