'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const read=name=>fs.readFileSync(require.resolve('../dist/'+name),'utf8');
const B=require('../dist/vendor/babylon.js');
const data=require('../dist/data/campus.json');
const manifest=require('../dist/data/static119/manifest.json');
const profiles=require('../dist/data/official-profiles.json');

test('150 exterior batches reuse each building ID and match baked attributes',()=>{
 const ext=vm.runInNewContext(read('exteriors149.js')+'\n'+read('exteriors150.js')+'\nExteriors150');
 const engine=new B.NullEngine(),scene=new B.Scene(engine);
 try{
  assert.equal(ext.ids.length,15);
  for(const id of ext.ids){
   const owner=manifest.buildings[id],b={...data.buildings.find(q=>q.id===id),...owner.changes,officialProfile:profiles[id]};
   const details=owner.meshes.filter(m=>m.record.metadata?.exterior150);
   assert.equal(details.length,1,id);
   const {geometry,record}=details[0],h=ext.plain.has(id)?b.h:profiles[id].height;
   const datum=ext.plain.has(id)?b.top-b.h:b.heightRecord.groundDatum;
   ext.build(B,scene,b,datum,h);
   const m=scene.meshes.at(-1);
   assert.equal(record.metadata.buildingId,id);
   assert.equal(m.name,record.name);
   assert.equal(m.checkCollisions,false);
   const bin=zlib.gunzipSync(fs.readFileSync(require.resolve('../dist/data/static119/'+owner.file)));
   for(const key of ['position','normal','color','indices']){
    const ref=key==='indices'?geometry.indices:geometry.fields[key].data;
    const a=key==='indices'?m.getIndices():m.getVerticesData(key);
    assert.equal(a.length,ref.count);
    assert.ok(a.every(Number.isFinite));
    assert.ok(Buffer.from(new global[ref.type](a).buffer).equals(bin.subarray(ref.offset,ref.offset+ref.count*global[ref.type].BYTES_PER_ELEMENT)),id+' '+key);
   }
  }
  assert.equal(scene.meshes.length,15);
 }finally{scene.dispose();engine.dispose()}
});

test('150 desktop grade and walking triangles use the same heights on both sides of the Culture Hall seam',()=>{
 const bytes=fs.readFileSync(require.resolve('../dist/data/ground.bin'));
 const p=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
 const atlas=require('../dist/data/repair85.json').nativeGrade150;
 // Clipping keeps some unused copies of a boundary point in the vertex
 // buffer. Collision triangles include only vertices used by the index buffer.
 const index=fs.readFileSync(require.resolve('../dist/data/ground-indices.bin'));
 const indices=new Uint32Array(index.buffer,index.byteOffset,index.byteLength/4),used=new Uint8Array(p.length/3);
 for(const c of require('../dist/data/ground.json').chunks){
  for(let j=c.indexOffset;j<c.indexOffset+c.indexCount;j++)used[c.offset/3+indices[j]]=1;
 }
 const keys=new Set();
 for(let i=0;i<atlas.v.length;i+=3)keys.add(atlas.v.slice(i,i+3).join(','));
 for(const [i,,bits]of require('../source-data/grade150.json').edits){
  assert.equal(bytes.readUInt32LE(i*12+4),bits);
  if(used[i])assert.ok(keys.has(Array.from(p.subarray(3*i,3*i+3),v=>Math.round(v*1e5)).join(',')));
 }
 for(const [x,z]of [[-141.5564,283.2396],[-113.1411,310.8622],[3.755,258.5453],[8.569,263.225]]){
  const found=[];
  for(let i=0;i<p.length;i+=3)if(Math.abs(p[i]-x)<.0003&&Math.abs(p[i+2]-z)<.0003)found.push(p[i+1]);
  assert.ok(found.length>=2&&Math.max(...found)-Math.min(...found)<.0001,x+' '+z);
 }
});

test('150 approach links stay bidirectional without blocking the undercroft',()=>{
 global.Library17=require('../dist/library17.js');
 const nav=structuredClone(require('../dist/data/walk.json')),d=structuredClone(data);
 for(const name of ['library17','library37','library38','acro39','landmarks30'])require('../dist/'+name+'.js').prepare(d,nav);
 for(const name of ['civic42','finish43','humanities45'])require('../dist/'+name+'.js').prepare(d,nav,structuredClone(require('../dist/data/'+name+'.json')));
 require('../dist/arts78.js').prepare(d,nav);
 require('../dist/plazas72.js').prepare(nav);
 require('../dist/repair85.js').prepare(d,nav,require('../dist/data/repair85.json'),require('../dist/vendor/earcut.js'));
 const w=require('../dist/walk-core.js').create(d,nav);
 assert.ok(Math.abs(w.floorAt(-126.22748,242.16409,88.66)-88.65926)<.02);
 assert.equal(nav.closedApron150,71);
 assert.equal(nav.stops150.length,33);
 assert.equal(new Set(nav.stops150.map(q=>q.id)).size,29);
 for(const {id,node,start}of nav.stops150){
  assert.ok(nav.exteriorArrivals[id].some(e=>e.node===node));
  for(const [a,b]of [[node,start],[start,node]]){
   assert.ok(w.adj[a].some(e=>e[0]===b));
   const [x,z]=nav.points[a],[u,v]=nav.points[b];
   const to=w.move({x,z,y:w.floorAt(...nav.points[a])+.95},u-x,v-z);
   assert.ok(Math.hypot(to.x-u,to.z-v)<.05,id);
  }
 }
});
