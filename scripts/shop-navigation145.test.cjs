const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dist=path.resolve(__dirname,'../dist');
const index=require(path.join(dist,'shop-navigation145.js'));
const data=require(path.join(dist,'data/campus.json')),nav=require(path.join(dist,'data/walk.json'));
const window={};window.window=window;
for(const file of ['cafe-models145','cafe-outside145','cafe-library145','stores145','cafes145']){
 vm.runInNewContext(fs.readFileSync(path.join(dist,file+'.js'),'utf8'),window);
}
for(const file of ['library17','library37','library38'])require(path.join(dist,file+'.js')).prepare(data,nav);
window.CafeLibrary145.prepare(nav);
nav.library17.crossingNodes145=[1053,...nav.library17.crossing145.map(p=>nav.points.push(p)-1),1052];
const items=Array.from(window.Cafes145.locations({nav})),rows=items.map(index.listing);
const ids=q=>index.matches(rows,q).map(b=>b.shop145.id);
const inside=['04','05','06','07','09','10','11','12'];
test('only outdoor and passage shops have walk-up counters',()=>{
 assert.deepEqual(ids('편의시설'),['01','02','03','08']);
 for(const b of rows)assert.ok(ids(b.name).includes(b.shop145.id),b.name);
 assert.deepEqual(ids('카페'),['01','02','03']);
 assert.deepEqual(ids('느티나무'),['02']);
 for(const [q,id]of [['메가 커피','01'],['MeGaCoffee','01'],['중도점','02'],['투썸','03'],['중도 편의점','08']])assert.deepEqual(ids(q),[id],q);
 assert.deepEqual(ids('62동'),['02','08']);
 assert.deepEqual(ids('60-1동'),['01']);
 const buildings=[{id:'original'}];assert.equal(index.merge(rows,'62동',buildings)[0],buildings[0]);
 assert.equal(index.merge(rows,'느티나무',buildings)[0].id,'shop-02');
 for(const q of ['   ','자하연 느티나무','동원관점','과잠','공깡','햄버거','학식','301동 편의점','302동식당','101동','30-2동','109동']){
  assert.deepEqual(ids(q),[],q);
  assert.equal(index.merge(rows,q,buildings),buildings);
 }
 const {routes,count}=fixture();
 for(const id of inside){
  assert.equal(routes.find('shop-'+id),undefined);
  assert.equal(routes.route({shop145:{id}},[0,0,0]),null);
 }
 assert.equal(count(),0);
});
function fixture(){
 let builds=0;
 const world={
  floorAt:(x,z,h)=>h,canWalkTo:()=>false,walkRoutePoint:p=>p,
  pathFromPosition:(_,i)=>({nodes:[i]}),path:(i,j)=>({nodes:i===j?[i]:[i,j]})
 };
 const routes=index.create({world,nav},items,item=>{builds++;return item.geo});
 return {routes,count:()=>builds};
}
test('search stays lazy and each spur ends at the model interaction point, including the terrace',()=>{
 const {routes,count}=fixture(),origin=[-169,173,92.96];
 const hits=routes.search('편의시설',[]);assert.equal(count(),0);
 for(const b of hits){
  const shop=items.find(o=>o.id===b.shop145.id);
  assert.equal(routes.find(b.id),b);const [x,y,z]=shop.geo.target;
  const r=routes.route(b,origin,new Set());assert.deepEqual(r.coords.at(-1),[x,z,y]);
  assert.ok(r.distance>0&&r.coords.every(q=>q.length===3&&q.every(Number.isFinite)));
  if(shop.geo.near)assert.ok(shop.geo.near(x,z));
  routes.route(b,origin,new Set());
 }
 assert.equal(count(),4);
});
test('library approaches land outside and keep walking to the correct counter, or reject a blocked descent',()=>{
 const {routes}=fixture(),origin=[-169,173,128];
 for(const [id,key]of [['02',1053],['08',434]]){
  const b=routes.find('shop-'+id);
  const result=routes.route(b,origin,new Set(),{openColumn:()=>true,plan:(_,p)=>({ok:true,distance:3,coords:[origin,p]})});
  assert.deepEqual(result.landing,nav.points[key]);assert.deepEqual(result.walk[0],result.landing);
  assert.deepEqual(result.walk.at(-1),b.shop145.end);
  assert.ok(result.distance>3);
  assert.equal(routes.route(b,origin,new Set(),{openColumn:()=>false}).ok,false);
 }
});


test('indoor Gonggan keeps notes without creating a counter or mesh',()=>{
 const db=new Map([['3nu.gonggan.note','기존 한 줄']]);
 window.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
 const book=window.CampusStores145.noteBook();
 assert.equal(book.readNote(),'기존 한 줄');
 assert.equal(book.writeNote('  한 줄\n  '),true);
 assert.equal(window.CampusStores145.noteBook().readNote(),'한 줄');
 assert.equal(book.writeNote(''),true);assert.equal(db.size,0);
 delete window.localStorage;
 assert.equal(book.writeNote('세션 저장'),false);assert.equal(book.readNote(),'세션 저장');
});
test('Jahayeon steps remain accessible and the old counter is clear',()=>{
 const g=window.CafeOutside145.stairLayout();
 let base=g.pt([0,0,0])[1],feet=base;
 for(let i=0;i<=24;i++){
  const [x,,z]=g.pt([12.78+(i-23.5)*.326,0,4.03]);
  const y=g.floor(x,z,feet);assert.ok(y>=feet-1e-6&&y-feet<.18);
  assert.equal(g.blocked(x,z,.42,y),false);feet=y;
 }
 assert.ok(Math.abs(feet-base-4.16)<1e-6);
 const [x,,z]=g.pt([19.26,0,2.4]);
 assert.equal(g.blocked(x,z,.42,feet),false);
});
