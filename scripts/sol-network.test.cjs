'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {on,once}=require('node:events');
const {WebSocket}=require('ws');
const {createCampusServer}=require('../server/local106.cjs');

test('Sol joins and changes in place with one fixed outfit, including legacy peers',async t=>{
 const server=createCampusServer(),sockets=[];
 t.after(async()=>{for(const socket of sockets)socket.terminate();await server.close()});
 const {port}=await server.listen(0,'127.0.0.1'),seat=server.anchors.seats[0];
 const base={x:seat.x,y:seat.y+.95,z:seat.z,yaw:0,name:'테스트',character:'rio',action:'idle',moving:false,bus:null};
 async function join(protocol,profile={}){
  const ws=new WebSocket('ws://127.0.0.1:'+port+'/multiplayer');
  sockets.push(ws);
  const frames=on(ws,'message',{close:['close'],signal:AbortSignal.timeout(6000)});
  async function next(match){
   for(;;){
    const frame=await frames.next();
    assert.ok(!frame.done,'Connection closed before the expected frame');
    const message=JSON.parse(frame.value[0]);
    if(match(message))return message;
   }
  }
  const send=message=>ws.send(JSON.stringify(message));
  await once(ws,'open');
  send({type:'hello',protocol,state:{...base,...profile}});
  const {id,epoch}=await next(m=>m.type==='welcome');
  const peer=async (other,kind)=>{
   const frame=await next(m=>m.type==='snapshot'&&m.peers.some(p=>p.id===other.id&&(!kind||p.character===kind)));
   return frame.peers.find(p=>p.id===other.id);
  };
  return {id,peer,update:state=>send({type:'state',state:{...base,...state}}),
   sync:()=>{send({type:'clock',client:123});return next(m=>m.type==='clock'&&m.epoch===epoch)}};
 }
 const modern=await join(125),legacy=await join(110),sol=await join(125,{character:'sol'});
 const first=await modern.peer(sol),fallback=await legacy.peer(sol);
 assert.equal(first.character,'sol');
 assert.deepEqual(first.style,{wear:'none',color:'navy'});
 assert.equal(fallback.character,'rio');
 assert.equal(fallback.style,undefined);
 const previous={wear:'scarf',color:'red'};
 sol.update({character:'cat',style:previous});
 assert.deepEqual((await modern.peer(sol,'cat')).style,previous);
 sol.update({character:'sol',style:previous});
 const changed=await modern.peer(sol,'sol');
 assert.equal(changed.character,'sol');
 assert.deepEqual(changed.style,first.style);
 const invalid=server.metrics.invalid;
 sol.update({character:'unknown'});
 sol.update({character:'sol',style:{...previous,model:'other'}});
 await sol.sync();
 assert.equal(server.metrics.invalid,invalid+2);
 assert.equal(server.sessions.get(sol.id).state.character,'sol');
});
