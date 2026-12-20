const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const dist=path.resolve(__dirname,'../dist');
const B=require(path.join(dist,'vendor/babylon.js'));
const nav=JSON.parse(fs.readFileSync(path.join(dist,'data/walk.json'),'utf8'));
nav.library17=nav.precinct29.library;
const window={BABYLON:B};
vm.runInNewContext(fs.readFileSync(path.join(dist,'stores145.js'),'utf8'),{window});
const stores=window.CampusStores145;
const sites=stores.shops.map(([id])=>stores.layout({nav},id));
test('new shopfronts face a reachable interaction strip without stealing neighbouring actions',()=>{
 assert.deepEqual(Array.from(stores.shops,v=>v[0]),['06','07','08','09','10','11','12']);
 for(const place of sites){
  const [x,y,z]=place.target;
  assert.equal(sites.filter(s=>s.near(x,z)).length,1);
  assert.ok(place.near(x,z));assert.ok(!place.blocked(x,z,.44,y));
  const [u,,v]=place.point(place.mid,0,.43);
  assert.ok(place.blocked(u,v,.38,y));
  assert.ok(!place.blocked(u,v,.38,y+place.height+1));
  assert.ok(!place.blocked(u,v,.38,y-3));
  const [l,d]=place.loc(u,v);
  assert.ok(Math.abs(l-place.mid)<1e-6&&Math.abs(d-.43)<1e-6);
 }
});
test('food props fit one unpickable mesh and are released with their material',()=>{
 const engine=new B.NullEngine(),scene=new B.Scene(engine);
 try{
  const baseline=scene.meshes.length;
  const choices=Object.values(stores.menus).flat();
  assert.deepEqual(Array.from(new Set(choices)).sort(),Object.keys(stores.foodNames).sort());
  for(const name of choices){
   const mesh=stores.food(scene,name);
   assert.equal(scene.meshes.length,baseline+1);
   assert.equal(mesh.metadata.campusFood145,name);
   assert.equal(mesh.isPickable,false);assert.ok(mesh.getTotalVertices()>0);
   assert.ok(mesh.getVerticesData('position').every(Number.isFinite));
   assert.ok(mesh.getVerticesData('normal').every(Number.isFinite));
   assert.ok(mesh.getIndices().every(i=>i>=0&&i<mesh.getTotalVertices()));
   const mat=mesh.material;mesh.dispose(false,true);
   assert.equal(scene.meshes.length,baseline);assert.ok(!scene.materials.includes(mat));
  }
 }finally{scene.dispose();engine.dispose()}
});
test('shop solids leave the library gallery, student-union walk and dining hall approach clear',()=>{
 for(const [index,rows] of [[1,[[ -6.11,4.54],[2.42,4.96],[6.69,5.18]]],[2,[[-12,7],[-1,7],[10,7]]],[4,[[-11.25,2.4],[12.15,2.74]]]]){
  const s=sites[index];
  for(let i=1;i<rows.length;i++)for(let j=0;j<=180;j++){
   const [u,v]=rows[i].map((q,k)=>q*j/180+rows[i-1][k]*(1-j/180));
   const [x,y,z]=s.point(u,0,v);assert.ok(!s.blocked(x,z,.44,y));
  }
 }
});
test('only the engineering canteen offers a local whiteboard',()=>{
 for(const id of Object.keys(stores.menus)){
  const html=stores.controls(id,'burger');
  assert.equal(html.includes('gonggan-note'),id==='07');
  assert.equal(html.match(/data-drink=/g).length,stores.menus[id].length);
  assert.ok(html.includes('data-return'));
 }
});
