// Offline test harness: serves a test copy of world/index.html (three-stub, fakepeer, in-memory Firestore) and injects the window.__t debug hook into that copy only. Usage: node tools/test/suite/t_trees.js  (needs Playwright + Chromium). HTML=/path/to/other.html runs against another file.
// Test harness: serves a test copy of world/index.html with offline stand-ins.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const REPO=path.resolve(__dirname,'../../..');
function testPage(){let h=fs.readFileSync(process.env.HTML||path.join(REPO,'world/index.html'),'utf8');
 h=h.replace(/<script src="https:\/\/unpkg.com\/peerjs[^"]*"><\/script>/,'<script src="/tools/test/fakepeer.js"></script>');
 h=h.replace('https://unpkg.com/three@0.160.0/build/three.module.js','/tools/test/three-stub.js');
 h=h.replace(/<link[^>]*fonts.g[^>]*>/g,'');
 const hook="let mode='menu';";if(!h.includes(hook))throw new Error('hook spot missing');
 h=h.replace(hook,hook+"window.__t={get NET(){return NET},openWorld,openEditor,leaveWorld,get mode(){return mode},get ed(){return ed},get prog(){return prog},get underMesh(){return underMesh},get terrainMesh(){return terrainMesh},buildTerrain,get G(){return G},me,physics,groundAt,groundL,underL,get underAt(){return (x,z)=>underL(0,x,z)},startGame,get level(){return level},set level(v){level=v},rebuildWorld,get W(){return W},questTick,players,openEditorNow,get ed(){return ed},edDraw,renderProps,buildBar,get toS(){return toS},collect,progJSON,loadProg,raised,get gather(){return gather},renderHud,get talkTree(){return talkTree},get jumpDist(){return jumpDist},get runSpeed(){return runSpeed},dlgOff:()=>{dlg.queue=[];dlg.active=false}};");
 return h}
const db=new Map();
async function setup(ctx){
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());
  if(u.hostname==='firestore.googleapis.com'){const code=u.pathname.split('/').pop();if(r.request().method()==='PATCH'){db.set(code,r.request().postData());return r.fulfill({status:200,body:'{}'})}const d=db.get(code);return d?r.fulfill({status:200,contentType:'application/json',body:d}):r.fulfill({status:404,body:'{}'})}
  if(u.hostname!=='hex.test')return r.fulfill({status:404,body:''});
  if(u.pathname==='/world/'||u.pathname==='/world/index.html')return r.fulfill({status:200,contentType:'text/html',body:testPage()});
  const f=path.join(REPO,u.pathname);if(fs.existsSync(f))return r.fulfill({status:200,contentType:f.endsWith('.js')?'text/javascript':'text/plain',body:fs.readFileSync(f)});
  return r.fulfill({status:404,body:''})})}
async function open(ctx,name){const p=await ctx.newPage();p.on('pageerror',e=>console.log(name,'ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(name,'console',m.text())});await p.goto('http://hex.test/world/');await p.waitForFunction(()=>window.__t);return p}
const st=p=>p.evaluate(()=>({role:__t.NET.role,mode:__t.mode,id:__t.NET.myId,pen:__t.NET.pen,remotes:__t.NET.remote.size,status:document.getElementById('netStatus').textContent,ed:!!__t.ed.on}));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports={chromium,setup,open,st,sleep};
