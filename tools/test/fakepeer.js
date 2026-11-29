// Stand-in for PeerJS: a BroadcastChannel broker so two browser tabs can play a shared world offline. Not used by the game.
// Set window.__fakeFreeze=true in a tab to mimic a frozen phone: it keeps its id but sends and answers nothing.
(()=>{const bc=new BroadcastChannel('fakepeer');const mine=new Map(),conns=new Map(),pend=new Map();
class Ev{constructor(){this.h={}}on(e,f){(this.h[e]=this.h[e]||[]).push(f)}emit(e,...a){(this.h[e]||[]).slice().forEach(f=>{try{f(...a)}catch(err){console.error(err)}})}}
class Conn extends Ev{constructor(cid,side,peer){super();this.cid=cid;this.side=side;this.peer=peer;this.open=false;conns.set(cid+side,this)}
 send(d){if(window.__fakeFreeze)return;bc.postMessage({k:'data',cid:this.cid,to:this.side==='i'?'r':'i',d:JSON.parse(JSON.stringify(d))})}
 close(){if(!conns.has(this.cid+this.side))return;conns.delete(this.cid+this.side);this.open=false;if(!window.__fakeFreeze)bc.postMessage({k:'close',cid:this.cid,to:this.side==='i'?'r':'i'});this.emit('close')}}
class Peer extends Ev{constructor(id){super();this.id=typeof id==='string'?id:'anon'+Math.random().toString(36).slice(2);const n=Math.random();
  if(typeof id==='string'){pend.set(n,()=>{this.dead=true;this.emit('error',{type:'unavailable-id'})});bc.postMessage({k:'claim',id:this.id,n});setTimeout(()=>{if(!pend.has(n))return;pend.delete(n);mine.set(this.id,this);this.emit('open',this.id)},250)}
  else setTimeout(()=>{mine.set(this.id,this);this.emit('open',this.id)},30)}
 connect(to,opts){const cid=Math.random().toString(36).slice(2),c=new Conn(cid,'i',this);c.metadata=opts&&opts.metadata;bc.postMessage({k:'conn',cid,to,from:this.id,meta:opts&&opts.metadata});setTimeout(()=>{if(!c.open){conns.delete(cid+'i');this.emit('error',{type:'peer-unavailable'})}},600);return c}
 destroy(){mine.delete(this.id);for(const c of [...conns.values()])if(c.peer===this)c.close()} reconnect(){}}
bc.onmessage=({data:m})=>{
 if(window.__fakeFreeze&&m.k!=='claim')return; // tests: a frozen page keeps its id at the broker but answers nothing
 if(m.k==='claim'&&mine.has(m.id))bc.postMessage({k:'taken',n:m.n});
 else if(m.k==='taken'){const f=pend.get(m.n);if(f){pend.delete(m.n);f()}}
 else if(m.k==='conn'&&mine.has(m.to)){const p=mine.get(m.to),c=new Conn(m.cid,'r',p);c.metadata=m.meta;p.emit('connection',c);setTimeout(()=>{c.open=true;c.emit('open');bc.postMessage({k:'ok',cid:m.cid})},20)}
 else if(m.k==='ok'){const c=conns.get(m.cid+'i');if(c){c.open=true;c.emit('open')}}
 else if(m.k==='data'){const c=conns.get(m.cid+m.to);if(c)c.emit('data',m.d)}
 else if(m.k==='close'){const c=conns.get(m.cid+m.to);if(c){conns.delete(m.cid+m.to);c.open=false;c.emit('close')}}};
window.Peer=Peer;})();
