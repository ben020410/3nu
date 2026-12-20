const test=require('node:test'),assert=require('node:assert/strict');
const s=require('../dist/seodang147.js'),arts=require('../dist/arts78.js');
global.Library17=require('../dist/library17.js');
const nav=require('../dist/data/walk.json'),data=require('../dist/data/campus.json');
arts.prepare(data,nav);
const w=require('../dist/walk-core.js').create(data,nav),end=nav.anchors['167983986'];
test('76 both flights and full-width upper landing support actual walk steps',()=>{
 for(const u of [-5.8,-2.6,-.8,.8,2.5,5.8]){
  const xy=s.point(u,19.2);
  let p={x:xy[0],z:xy[1],y:w.floorAt(...xy)+.95};
  for(const d of [1.65,19.2]){
   const [x,z]=s.point(u,d);
   p=w.move(p,x-p.x,z-p.z);
   assert.ok(Math.hypot(p.x-x,p.z-z)<.001);
   assert.ok(Math.abs(p.y-.95-(s.base+(d<2?s.rise:0)))<.001);
  }
 }
 assert.equal(w.blocked(...s.point(0,11),.42,s.base+2),true);
 assert.equal(w.blocked(...s.point(0,5),.42,s.base+4.2),false);
});
test('76 directions in both lanes converge at the upper entrance and preserve side access',()=>{
 assert.notEqual(end,1582);
 for(const id of [441,442,585,1582,1587]){
  const route=w.path(id,end);
  assert.ok(route);
  if(id===442)assert.ok(!route.nodes.includes(441));
  for(let i=1;i<route.nodes.length;i++){
   const a=nav.points[route.nodes[i-1]],b=nav.points[route.nodes[i]];
   assert.ok(w.canWalkTo(a,b)&&w.canWalkTo(b,a),id+' at '+i);
  }
 }
 assert.equal(w.floorAt(...nav.points[end]),s.base+s.rise);
 assert.equal(w.floorAt(...nav.points[1582]),nav.points[1582][2]);
});
test('74 threshold has a low passage and a separate accessible upper walk',()=>{
 const [x,z]=[67.26398,334.31174],p=arts.passage147;
 assert.ok(Math.abs(w.ceilingAt(x,z,s.base)-s.base-p.soffit)<.001);
 assert.ok(w.ceilingAt(x,z,s.base+p.rise)>s.base+p.rise+1.8);
 assert.equal(p.floor(x,z,s.base),undefined);
 assert.ok(Math.abs(p.floor(x,z,s.base+p.rise)-s.base-p.rise)<.001);
 assert.ok(Math.abs(p.ramp(4.14)-p.rise)<.001&&p.ramp(17.65)===0);
});
