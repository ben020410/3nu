const test=require('node:test'),assert=require('node:assert/strict');
global.Library17=require('../dist/library17.js');
const nav=require('../dist/data/walk.json'),data=require('../dist/data/campus.json');
require('../dist/arts78.js').prepare(data,nav);
global.Library17.prepare(data,nav);
require("../dist/acro39.js").prepare(data,nav);
require("../dist/humanities45.js").prepare(data,nav,require("../dist/data/humanities45.json"));
require("../dist/plazas72.js").prepare(nav);
const core=require('../dist/walk-core.js'),w=core.create(data,nav),P=nav.points;
function walk(a,b,limit){
 const route=w.path(a,b);
 assert.ok(route&&route.distance<limit,a+' to '+b);
 let [x,z,y]=P[a],q={x,z,y:y+.95};
 for(const i of route.nodes.slice(1)){
  const [x,z]=P[i];q=w.move(q,x-q.x,z-q.z);
  assert.ok(Math.hypot(q.x-x,q.z-z)<.01,'blocked before '+i);
 }
 assert.ok(Math.abs(q.y-.95-P[b][2])<.08,'wrong level at '+b);
 return route;
}
test('Seodanggol to 10-1 clears both building corners, even on the return',()=>{
 const i=nav.anchors['167983986'],j=nav.anchors['238937145'];
 for(const [a,b] of [[i,j],[j,i]]){
  const route=walk(a,b,73);
  assert.ok(nav.educationWalk147.every(n=>route.nodes.includes(n)));
 }
 const p=nav.educationWalk147[0],blocked=new Set(['5676:'+p]);
 assert.ok(!w.path(i,j,blocked).nodes.includes(p));
});
test('Timber stair ascends to the dorm junction and leaves the sidewalk open',()=>{
 assert.ok(P[584][2]-P[579][2]>1.8);
 for(const end of [11619,11650]){
  walk(5676,end,140);walk(end,5676,140);
 }
 const [x,z]=P[579],[u,v]=P[584];let last=P[579][2],steps=0;
 for(let j=0;j<=223;j++){
  const h=w.floorAt(x+(u-x)*j/223,z+(v-z)*j/223,last);
  assert.ok(h-last>=-1e-4&&h-last<=.17);
  if(h-last>.1)steps++;
  last=h;
 }
 assert.equal(steps,12);
});
test('58 and 59 share a walkable turn, with no duplicate points on re-entry',()=>{
 walk(5300,10861,40);walk(10861,5300,40);
 const size=P.length,again=core.create(data,nav);
 assert.equal(P.length,size);
 assert.ok(again.path(5300,10861).distance<40);
});
test('137-2 terrace connects to the adjacent service lane',()=>{
 walk(12054,3678,9);walk(3678,12054,9);
});
test('140 to 221 keeps the outdoor corner and reaches the existing flight',()=>{
 for(const [a,b] of [[4605,6531],[6531,4605]]){
  const route=walk(a,b,90);
  assert.ok(route.nodes.includes(6398)&&nav.passages147[4605].every(i=>route.nodes.includes(i)));
 }
 walk(5704,5707,12);walk(5707,5704,12);
});
test('48 to 48-1 follows the mapped forest bend instead of cutting across the slope',()=>{
 for(const [a,b] of [[3507,7409],[7409,3507]]){
  const route=walk(a,b,440);
  assert.ok(nav.passages147[7439].every(i=>route.nodes.includes(i)));
  assert.ok(route.distance>400);
 }
 const edge='7439:'+nav.passages147[7439][0];
 // With the trail closed, the restored sidewalk beside 138 is now the fallback.
 const side=nav.passages148['8467:8468'][0];
 const detour=w.path(3507,7409,new Set([edge]));
 assert.ok(!detour.nodes.includes(nav.passages147[7439][0])&&detour.nodes.includes(side));
 assert.ok(detour.distance>720&&detour.distance<740);
 assert.ok(w.path(3507,7409,new Set([edge,'8467:'+side])).distance>1000);
});
test('walks between existing paved nodes are bidirectional',()=>{
 for(const [a,b] of [[7393,7395],[14811,1094],[14230,1815]]){
  walk(a,b,31);walk(b,a,31);
 }
});
test('surveyed exterior links keep both directions walkable, including the covered passage and pitch perimeter',()=>{
 const size=P.length;
 for(const {a,b,points} of core.passages148){
  const ids=[a,...nav.passages148[a+':'+b],b];
  assert.equal(ids.length,points.length);
  for(const [i,id] of ids.entries()){
   assert.ok(Math.hypot(P[id][0]-points[i][0],P[id][1]-points[i][1])<.01);
   if(!i)continue;
   const u=ids[i-1];
   assert.ok(w.canWalkTo(P[u],P[id])&&w.canWalkTo(P[id],P[u]),a+' to '+b+' at '+i);
   assert.equal(w.adj[u].filter(e=>e[0]===id).length,1);
   assert.equal(w.adj[id].filter(e=>e[0]===u).length,1);
  }
 }
 const again=core.create(data,nav);
 assert.equal(P.length,size);
 assert.ok(again.path(8436,8423).distance<80);
 assert.ok(again.path(8436,8423,new Set(['8426:'+nav.passages148['8426:8427'][0]])).distance>200);
});
test('close campus destinations do not fall back to long detours',()=>{
 for(const [a,b,m] of [[4380,5788,55],[12068,3049,30],[8436,8423,80],[7265,12763,60],[2233,2234,14],[7615,7661,62],[4709,4713,44]]){
  walk(a,b,m);walk(b,a,m);
 }
});
test('faculty, engineering, stadium, dentistry, observatory and library routes remain connected both ways',()=>{
 walk(nav.anchors['148286730'],1240,65);
 for(const [a,b,m] of [[3125,423,230],[3166,11582,210],[3085,11102,155],[1980,7194,160],[3753,7870,55],[12465,2398,220],[1240,11222,105]]){
  walk(a,b,m);walk(b,a,m);
 }
});
test('16–101 forecourt, institute footway and lower 312 crossing are walkable in both directions',()=>{
 const r=nav.anchors['439703629'],m=nav.anchors['439703632'];
 assert.notEqual(r,11582);assert.notEqual(m,13609);
 assert.ok(P[r][0]>-140&&P[m][0]<-155);
 for(const [a,b,max,via] of [
  [nav.anchors['231167704'],8423,100,5021],
  [r,m,99,13595],[11582,13609,80,13595],[8454,2763,145,8579]
 ]){
  for(const [from,to] of [[a,b],[b,a]]){
   const route=walk(from,to,max);assert.ok(route.nodes.includes(via));
   if(a===8454)assert.ok(route.nodes.every(i=>Math.abs(P[i][2]-P[a][2])<.1));
  }
 }
});
test('the shuttle clears parking along 1513607848 and keeps all boarding offsets',()=>{
 const R=require('../dist/ring-road33.js'),plan=require('../dist/data/shuttle100.json');
 const {start,end,inner}=R.campusEdge;
 const offset=s=>R.shuttleOffset(s,plan.laneOffset);
 for(const stop of plan.stops)assert.equal(offset(stop.routeS),plan.laneOffset);
 for(let s=start;s<=end;s+=.5){
  assert.ok(offset(s)+1.44<0&&offset(s)-1.44> -inner);
  assert.ok(Math.abs(offset(s)-offset(s-.5))<.11);
 }
});
