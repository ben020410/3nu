const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const dist=path.resolve(__dirname,'../dist');
const {Vector3}=require(path.join(dist,'vendor/babylon.js'));
const nav=JSON.parse(fs.readFileSync(path.join(dist,'data/walk.json'),'utf8'));
const data=JSON.parse(fs.readFileSync(path.join(dist,'data/campus.json'),'utf8'));
const library=require(path.join(dist,'library17.js'));
const lib=library.prepare(data,nav);
require(path.join(dist,'library37.js')).prepare(data,nav);
require(path.join(dist,'library38.js')).prepare(data,nav);
const window={};
vm.runInNewContext(fs.readFileSync(path.join(dist,'cafe-library145.js'),'utf8'),{window});
const cafe=window.CafeLibrary145;
cafe.prepare(nav);
const {base,origin,u,v}=lib;
const point=(a,d,y)=>new Vector3(origin[0]+a*u[0]+d*v[0],base+y,origin[1]+a*u[1]+d*v[1]);
const axis=(q,dir)=>(q.x-origin[0])*dir[0]+(q.z-origin[1])*dir[1];
function shot(follow,a,d,feet,deg,pitch=.15,zoom=39){
  const ca=Math.cos(deg*Math.PI/180),sd=Math.sin(deg*Math.PI/180);
  const yaw=Math.atan2(-u[0]*ca-v[0]*sd,-u[1]*ca-v[1]*sd);
  const p=point(a,d,feet+.95);
  const result=follow(p,point(a,d,feet+1.75),point(a+ca*zoom,d+sd*zoom,feet+2.95),yaw,pitch,zoom,1/30);
  return result&&{...result,p};
}
test('the camera passes the former cutoff in both directions and stays under the soffit',()=>{
  for(const zoom of [6,32,39,65]){
    for(const [a,degree,dir,edge] of [[31.7,0,1,34.43],[103.5,180,-1,101]]){
      const {pos,p}=shot(cafe.createCamera(lib),a,39.6,4.45,degree,0,zoom);
      assert.ok((axis(pos,u)-edge)*dir>0 && pos.y<base+lib.levels.mainSoffit);
      assert.ok(Vector3.Distance(pos,p)>2.5);
    }
  }
});
test('stairs, cafe window, landing and lower passage keep the whole avatar in frame during an orbit',()=>{
  for(const xyz of [[20.2,37.38,4.45],[23.6,37.38,5.746],[26.25,37.38,6.07],[26.25,40,6.07],
    [26.25,44.8,6.07],[16.75,44.8,6.88],[14.1,44.61,4.45],[27.25,30.01,4.45],
    [26.25,45.95,6.07],[40.5,36.84,4.45],[60.25,33.29,4.45],[66.57,51.43,4.45],
    [64,39.6,4.45],[105.85,39.9,4.45]]){
    const follow=cafe.createCamera(lib);
    let last;
    for(let deg=-180;deg<180;deg+=4){
      const {pos,target,p,fov}=shot(follow,...xyz,deg,.21+.4*Math.sin(deg/25));
      const arm=pos.subtract(p);arm.y=0;
      const len=arm.length(),view=Math.atan2(pos.y-target.y,len);
      assert.ok(len>.03 && Vector3.Distance(pos,p)>1.1);
      assert.ok(fov>=.9 && fov<=1.46);
      const angle=deg*Math.PI/180;
      assert.ok(Math.abs(axis(pos,u)-xyz[0]-len*Math.cos(angle))<.0001);
      assert.ok(Math.abs(axis(pos,v)-xyz[1]-len*Math.sin(angle))<.0001);
      for(const y of [-.95,.93]) assert.ok(Math.abs(Math.atan2(pos.y-p.y-y,len)-view)<fov/2);
      arm.normalize();
      if(last)assert.ok(Vector3.Dot(last,arm)>Math.cos(.255));
      last=arm;
    }
  }
});
test('the roof and the rest of campus retain their own camera controls',()=>{
  const follow=cafe.createCamera(lib);
  assert.equal(shot(follow,27,40,22,0),null);
  assert.equal(shot(follow,-5,20,4.45,45),null);
});

test('the new passage has a level walkable floor, with solid piers, glazing and display wall',()=>{
  const feet=base+4.45;
  for(let a=34;a<=101;a+=.25){
    const {x,z}=point(a,39.6,4.45);
    assert.equal(library.floor(lib,x,z,feet),feet);
    assert.equal(library.blocked(lib,x,z,.42,feet),false);
  }
  for(const [a,d] of [[40.5,35.87],[85.5,48.1],[60,32.56],[67,52.16],[54,51.3]]){
    const {x,z}=point(a,d,4.45);
    assert.equal(library.blocked(lib,x,z,.42,feet),true);
  }
});
test('walking routes cross the library and take the stairs next to the cafe, avoiding the garage',t=>{
  // Library38 reads the library geometry through the browser global.
  const previous=globalThis.Library17;
  globalThis.Library17=library;
  t.after(()=>{if(previous===undefined)delete globalThis.Library17;else globalThis.Library17=previous;});
  const file=path.join(dist,'walk-core.js'),scope={module:{},require:require('node:module').createRequire(file),Library17:library};
  vm.runInNewContext(fs.readFileSync(file,'utf8'),scope);
  const w=scope.module.exports.create(data,nav),l=nav.outdoor.lawn;
  for(let a=30;a<=113;a+=.25){
    const {x,z}=point(a,39.6,4.45);
    assert.equal(w.floorAt(x,z,base+4.45),base+4.45);
    assert.ok(!w.blocked(x,z,.42,base+4.45));
  }
  for(const [a,b] of [[1053,1052],[4152,nav.anchors['main-lawn']]]){
    for(const [from,to] of [[a,b],[b,a]]){
      const path=w.path(from,to);
      assert.ok(path&&path.distance<125);
      assert.ok(path.nodes.includes((a===1053?lib.crossingNodes145:l.cafeStairs145)[3]));
      const points=path.nodes.map(i=>nav.points[i]);
      for(let i=1;i<points.length;i++)assert.ok(w.canWalkTo(points[i-1],points[i]));
    }
  }
  const local=(u,v,h=0)=>[l.center[0]+u*l.u[0]+v*l.v[0],l.center[1]+u*l.u[1]+v*l.v[1],l.base+h];
  const inside=local(-9.36,-30),apron=local(-9.36,-45.55);
  assert.ok(!w.canWalkTo(apron,inside));
  assert.ok(w.canWalkTo(nav.points[14354],apron));
  for(const u of [-46,-24,-1,18,44]){
    const [x,z,y]=local(u,-40);
    assert.ok(w.blocked(x,z,.42,y));
    assert.ok(!w.blocked(x,z,.42,y+l.rise));
  }
  assert.ok(w.canWalkTo(local(-32,1,l.rise),local(32,1,l.rise)));
});
