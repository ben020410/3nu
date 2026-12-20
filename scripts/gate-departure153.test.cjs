'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
global.Library17=require('../dist/library17.js');
const data=require('../dist/data/campus.json'),nav=require('../dist/data/walk.json');
for(const file of ['library17','library37','library38','acro39','landmarks30'])require('../dist/'+file+'.js').prepare(data,nav);
for(const file of ['civic42','finish43','humanities45'])require('../dist/'+file+'.js').prepare(data,nav,require('../dist/data/'+file+'.json'));
require('../dist/arts78.js').prepare(data,nav);
require('../dist/plazas72.js').prepare(nav);
require('../dist/repair85.js').prepare(data,nav,require('../dist/data/repair85.json'),require('../dist/vendor/earcut.js'));
const w=require('../dist/walk-core.js').create(data,nav);
const {points:P,anchors}=nav,[gx,gz]=nav.gate.center,angle=nav.gate.plaza12.angle,c=Math.cos(angle),s=Math.sin(angle);
const depth=([x,z])=>(z-gz)*c-(x-gx)*s;
const entry=anchors.gate,end=nav.exteriorArrivals['297046999'][0].node;
function plaza(d,side=0){
 const x=gx+s*d+c*side,z=gz-c*d+s*side;
 return [x,z,w.floorAt(x,z,w.height(x,z))];
}
function original(start,node,excluded){
 return w.path(w.nearest(start[0],start[1],true),node,excluded);
}
test('The freshman and photo positions approach 220 through the arch and reach its entrance',()=>{
 for(const d of [23,21,25]){
  const start=plaza(d),route=w.pathFromPosition(start,end,new Set()),portal=P[entry];
  assert.equal(route.nodes[0],entry);
  assert.ok(depth(portal)>0&&depth(P[route.nodes[1]])>depth(portal));
  assert.ok(w.canWalkTo(start,portal));
  const distance=route.distance+Math.hypot(start[0]-portal[0],start[1]-portal[1]);
  assert.ok(distance<785);
  if(d!==23)continue;
  let q={x:start[0],z:start[1],y:start[2]+.95};
  for(const node of route.nodes){
   const [x,z]=P[node];
   q=w.move(q,x-q.x,z-q.z);
   assert.ok(Math.hypot(x-q.x,z-q.z)<.01,'blocked before '+node);
  }
  assert.equal(route.nodes.at(-1),end);
  assert.ok(Math.abs(q.y-.95-P[end][2])<.05);
 }
});
test('A pause before or beneath the gate keeps the route facing the campus',()=>{
 const start=plaza(23),portal=P[entry];
 for(const t of [.15,.5,.82,.94]){
  const from=start.map((v,i)=>v+(portal[i]-v)*t);
  assert.equal(w.pathFromPosition(from,end).nodes[0],entry);
 }
});
test('A blocked arch, outer approach, nearby museum and road closures retain ordinary routing',()=>{
 const start=plaza(23),museum=anchors['252233408'];
 for(const [from,to] of [[start,museum],[plaza(33),end],[plaza(18,18),end],[plaza(-40,-10),end],[start,anchors['605434649']]]){
  const originalRoute=original(from,to);
  assert.ok(originalRoute);
  assert.deepEqual(w.pathFromPosition(from,to),originalRoute);
 }
 const [outer]=w.adj[entry].find(([node])=>depth(P[node])<0);
 const blocked=new Set([[outer,entry].sort((a,b)=>a-b).join(':')]);
 assert.deepEqual(w.pathFromPosition(start,end,blocked),original(start,end,blocked));
 const release=w.registerLocalBlocker('arch-test',(x,z)=>Math.abs(depth([x,z]))<.25&&Math.abs(x-gx)<10);
 try{assert.deepEqual(w.pathFromPosition(start,end),original(start,end));}finally{release();}
});
