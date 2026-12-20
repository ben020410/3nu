const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dist=path.resolve(__dirname,'../dist');
const returns=require(path.join(dist,'return-stations145.js'));
const nav=require(path.join(dist,'data/walk.json')),data=require(path.join(dist,'data/campus.json'));
const window={};window.window=window;
for(const file of ['cafe-models145','cafe-outside145','cafe-library145','stores145','cafes145']){
 vm.runInNewContext(fs.readFileSync(path.join(dist,file+'.js'),'utf8'),window);
}
for(const file of ['library17','library37','library38'])require(path.join(dist,file+'.js')).prepare(data,nav);
window.CafeLibrary145.prepare(nav);
global.Library17=require(path.join(dist,"library17.js"));
const world=require(path.join(dist,'walk-core.js')).create(data,nav);
const items=Array.from(window.Cafes145.locations({nav}));
const sites=returns.sites({nav,world},items);
const pose=([x,z,y])=>({x,z,y:y+.95});
test('food and drink props have collection actions, tableware is returned',()=>{
 assert.deepEqual(Object.keys(returns.actions).sort(),['coffee','mango','berry','vanilla','mocha','latte',...Object.keys(window.CampusStores145.foodNames)].sort());
 assert.equal(returns.actions.tray[0],'식판 반납');
 assert.equal(returns.actions.noodles[0],'그릇 반납');
 assert.equal(returns.actions.teaCan[0],'캔 버리기');
});
test('each shop has an accessible spot away from the counter, with four outdoor stations',()=>{
 assert.equal(new Set(sites.map(s=>s.id)).size,items.length+4);
 for(const {id,geo} of items){
  const s=sites.find(q=>q.shop===id),[x,h,z]=geo.target;
  const distance=Math.hypot(x-s.x,z-s.z);
  assert.ok(distance>1.92&&distance<10,id);
  assert.ok(Math.abs(s.y-h)<.3,id);
 }
 for(const s of sites){
  const approach=pose(returns.offset(s,0,1.34)),clear={canWalkTo:()=>true};
  assert.ok(returns.nearby(s,approach,clear),s.id);
  assert.ok(!returns.nearby(s,approach,{canWalkTo:()=>false}),s.id);
  assert.ok(!returns.nearby(s,pose(returns.offset(s,0,-1)),clear));
  assert.ok(!returns.nearby(s,pose(returns.offset(s,0,2.5)),clear));
  assert.ok(!returns.nearby(s,{...approach,y:approach.y+4.16},clear));
  assert.ok(returns.obstacle(s,s.x,s.z,.42,s.y));
  assert.ok(!returns.obstacle(s,s.x,s.z,.42,s.y+4.16));
  assert.ok(!returns.obstacle(s,s.x,s.z,.42,s.y-4.16));
  assert.ok(!returns.obstacle(s,approach.x,approach.z,.42,s.y));
 }
});
test('station bodies leave the existing walk graph clear at player radius',()=>{
 for(let i=0;i<world.adj.length;i++){
  const [x,z,h]=world.points[i];
  for(const [j] of world.adj[i]){
   if(i>=j)continue;
   const [u,v,k]=world.points[j];
   for(const s of sites){
    if(s.x<Math.min(x,u)-1.2||s.x>Math.max(x,u)+1.2||s.z<Math.min(z,v)-1.2||s.z>Math.max(z,v)+1.2)continue;
    const steps=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/.06));
    for(let n=0;n<=steps;n++){
     const t=n/steps;
     assert.ok(!returns.obstacle(s,x+(u-x)*t,z+(v-z)*t,.42,h+(k-h)*t),s.id+' blocks '+i+' → '+j)
    }
   }
  }
 }
});

