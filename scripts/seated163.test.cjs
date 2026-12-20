'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dist=path.resolve(__dirname,'../dist'),B=require('../dist/vendor/babylon.js');
const source=name=>fs.readFileSync(path.join(dist,name),'utf8');
const seats=JSON.parse(source('data/campus-life103.json')).spots.filter(a=>a.seated);
function room(t){
  const engine=new B.NullEngine(),scene=new B.Scene(engine);
  t.after(()=>engine.dispose());
  const reduced={matches:false},context=vm.createContext({
    document:{createElement:()=>({}),body:{append(){}}},matchMedia:()=>reduced,
    TextDecoder,performance:{now:()=>1000},
    fetch:async url=>{
      const data=fs.readFileSync(path.join(dist,url.split('?')[0]));
      return {ok:true,arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.length)};
    }
  });
  const cast=vm.runInContext(source('cast126.js')+'\nCampusCast126',context);
  const make=vm.runInContext(source('interactions103.js')+'\ncreateInteractions103',context);
  return {scene,cast,make,reduced};
}

test('seated activities place all four bodies on the seat and leave the ordinary bus pose intact',async t=>{
  const {scene,cast}=room(t);
  await cast.prepare(Object.values(cast.species));
  for(const id of Object.values(cast.species)){
    const visual=new B.TransformNode('appearance',scene);
    visual.scaling.setAll(id==='dongdong'?1.16:id==='jaha'?1:1.14);
    visual.position.y=.95-.32-.54;
    const body=cast.model(B,scene,id,visual);
    const xyz=body.mesh.getVerticesData('position'),joints=body.mesh.getVerticesData('part');
    body.pose('',0,'seat');
    const bus=()=>body.nodes.map(n=>[...n.position.asArray(),...n.rotationQuaternion.asArray()]);
    const original=bus();
    for(const {action} of seats){
      body.pose('',1,'seat',action);
      const transforms=body.nodes.map(n=>n.computeWorldMatrix(true));
      let bottom=Infinity;
      for(let i=0;i<xyz.length;i+=3){
        const p=B.Vector3.TransformCoordinates(B.Vector3.FromArray(xyz,i),transforms[joints[2*i/3]]);
        if(Math.abs(p.x)<.39&&Math.abs(p.z)<.39)bottom=Math.min(bottom,p.y);
        if(action!=='picnic'&&p.y>.08&&p.y<.46&&Math.abs(p.x)<.39){
          assert(p.z>-.431,id+' '+action+' clips through backrest at '+p.z);
        }
      }
      assert(Math.abs(bottom)<.01,id+' '+action+' seat gap '+bottom);
    }
    body.pose('',2,'seat');
    assert.deepEqual(bus(),original);
    body.dispose();visual.dispose();
  }
});

test('a reader reuses two book meshes, respects reduced motion and restores their exact starting point',t=>{
  const {scene,make,reduced}=room(t),player=new B.Mesh('player',scene);
  const spot={...seats.find(s=>s.action==='read')};
  const rig={player,head:{},styleAudit:()=>({kind:'sol'}),handAnchor:()=>player,actionPose(){}};
  const api=make(B,scene,rig,{}, {spots:[spot]}, {state:()=>({playing:true}),stop(){},clear(){}});
  const props=()=>scene.meshes.filter(m=>m.name==='life103-held-book'||m.name==='life103-held-page');
  assert.equal(props().length,0);
  player.position.set(spot.x,spot.y+.95,spot.z+1);
  const start=player.position.clone();
  for(let i=0;i<3;i++){
    api.update(1000+i*1000);
    assert(api.interact());assert(api.seated);
    assert.equal(props().length,2);assert(props().every(m=>m.isEnabled()&&!m.isPickable));
    const leaf=scene.getMeshByName('life103-held-page');
    reduced.matches=false;api.pose(1000);const rest=leaf.rotation.z;
    api.pose(4300);assert(leaf.rotation.z>rest+.8);
    reduced.matches=true;api.pose(4300);assert.equal(leaf.rotation.z,rest);
    if(i===1)api.update(2320,true);
    else api.end();
    assert(!api.active&&player.position.equals(start));
    assert(!props().some(m=>m.isEnabled()));
  }
});


function seatOrbit(){
 const text=source('app.js');
 const camera=text.slice(text.indexOf('function seatFrame163()'),text.indexOf('const frameSeat163='));
 assert.match(camera,/^function seatFrame163/);
 return vm.runInNewContext(camera+'\nseatFrame163()');
}

test('a seated close view takes the short arc, then restores walking without writing preferences',()=>{
 const step=seatOrbit();
 for(const seat of seats){
  for(const base of [6,32.22,65]){
   for(const offset of [-Math.PI,-2.87,-2.09,-.01,.01,2,3]){
    let prev=0,r;
    const tick=(active,d=1/30)=>step(active,d,seat.angle+offset,base,0,false,false);
    for(let i=0;i<54;i++){
     r=tick(seat);
     assert(r.mix>=prev&&r.mix<=1);prev=r.mix;
     assert(Math.abs(r.turn)<=2.181&&r.turn*offset>=0);
     if(Math.abs(offset)>2.4)assert.equal(Math.abs(r.turn),0);
    }
    assert.equal(r.mix,1);assert.equal(r.range,5.65);assert.equal(r.take,0);
    for(let i=0;i<45;i++){
     r=tick(null);assert(r.mix<=prev&&r.mix>=0);prev=r.mix;
    }
    assert.equal(r.mix,0);assert.equal(Math.abs(r.turn),0);assert.equal(r.take,0);
   }
  }
 }
});

test('manual camera input wins until standing, including a turn in progress and reduced motion',()=>{
 const seat=seats.find(s=>s.action==='read'),step=seatOrbit();
 for(let i=0;i<19;i++)step(seat,.033,seat.angle,32,0,false,false);
 const initial={...step(seat,.033,seat.angle,32,0,false,false)};
 assert(initial.turn>0);
 const moved=step(seat,.033,seat.angle+.12,32,3000,true,false);
 assert.equal(moved.turn,0);assert.equal(moved.take,initial.turn);
 for(let i=0;i<240;i++){
  const v=step(seat,.033,seat.angle+.12+initial.turn,32,3000,false,false);
  assert.equal(v.turn,0);assert.equal(v.take,0);
 }
 const close=step(seat,.033,0,25,3000,false,false).range;
 const far=step(seat,.033,0,39,3000,false,false).range;
 assert(close<5.65&&close>=4.1&&far>5.65);
 for(let i=0;i<90;i++){
  const v=step(seat,.033,0,25,3000,false,true);
  assert.equal(v.mix,0);assert.equal(v.turn,0);assert.equal(v.take,0);
 }
});
