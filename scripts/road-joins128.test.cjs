const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const root = process.env.ROAD_REVIEW_ROOT || path.resolve(__dirname, '..');
const data = path.join(root, 'dist/data');
const read = name => JSON.parse(fs.readFileSync(path.join(data, name)));
const ring = require(path.join(root, 'dist/ring-road33.js'));
const nav = read('walk.json');

function at(point, triangles) {
  const [x, z] = point, hits = [];
  for (const { kind, positions, indices } of triangles) {
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i]*3, b = indices[i+1]*3, c = indices[i+2]*3;
      const dx = x-positions[a], dz = z-positions[a+2];
      const ux = positions[b]-positions[a], uz = positions[b+2]-positions[a+2];
      const vx = positions[c]-positions[a], vz = positions[c+2]-positions[a+2];
      const det = ux*vz-uz*vx;
      if (Math.abs(det)<1e-10) continue;
      const u = (dx*vz-dz*vx)/det, v = (ux*dz-uz*dx)/det;
      if (u>=0 && v>=0 && u+v<=1) hits.push({kind, y:positions[a+1]+u*(positions[b+1]-positions[a+1])+v*(positions[c+1]-positions[a+1])});
    }
  }
  return hits;
}

test('only the continuous outer edge is painted at single-sided junctions', () => {
  const meshes = [];
  class Mesh { constructor(name) { this.name=name; meshes.push(this); } freezeWorldMatrix() {} }
  class VertexData {
    static ComputeNormals() {}
    applyToMesh(m) { m.positions=this.positions; m.indices=this.indices; }
  }
  const engine = { Mesh, VertexData, StandardMaterial:class {}, Color3:{FromHexString:()=>({}),Black:()=>({})} };
  const spec = nav.ring33, route = ring.alignment(spec.route, true);
  ring.build(engine, {}, spec, ()=>0);
  const signs = new Map([
    ["-147.94,-700.97", -1],
    ["-238.19,-1180.41", -1],
    ["-54.52,-1322.61", -1],
    ["3.27,-1197.80", 1],
    ["30.29,-883.83", 1],
    ["117.09,-623.80", -1],
    ["138.37,-575.51", -1],
    ["222.34,-442.97", -1],
    ["284.19,-335.42", -1],
    ["434.17,143.50", -1],
    ["383.56,241.01", 1],
    ["265.97,754.25", -1],
    ["217.26,794.04", 1],
    ["74.58,784.60", -1]
  ]);
  let verified=0;
  for (const j of spec.junctions) {
    const sign=signs.get(j.point.map(v=>v.toFixed(2)).join(','));
    if(sign) verified++;
    for(const offset of [-spec.edgeMark.offset,-spec.laneWidth,-spec.centerMark.offset,spec.centerMark.offset,spec.laneWidth,spec.edgeMark.offset]){
      const q=route.at(j.s+.073,offset);
      const found=at([q.x,q.z],meshes);
      assert.equal(found.length>0,Boolean(sign && offset===sign*spec.edgeMark.offset),j.point+' at '+offset);
    }
  }
  assert.equal(verified,14);
});

const centres=[
  ['167609801','167609802'],['167658426','456144029'],['167663929','456922944'],
  ['424949443','483828705'],['456487333','456356735'],['456534589','168003063']
];
function expectedProbes(){
  const probes=[];
  for(const [rid,pid] of centres){
    const road=nav.roads.find(r=>r.id===rid),foot=nav.roads.find(r=>r.id===pid);
    const q=[road.p[0],road.p.at(-1)].find(p=>foot.p.some(v=>Math.hypot(v[0]-p[0],v[1]-p[1])<.001));
    const prev=q===road.p[0]?road.p[1]:road.p.at(-2);
    const d=Math.hypot(q[0]-prev[0],q[1]-prev[1]),u=[(q[0]-prev[0])/d,(q[1]-prev[1])/d];
    const near=(f,s)=>[q[0]+f*u[0]-s*u[1],q[1]+f*u[1]+s*u[0]];
    probes.push({rid,xy:near(-3,.08),kind:'road'});
    if(rid==='167658426'){
      for(const f of [-.7,.2,.8])probes.push({rid,xy:near(f,.07),kind:'path'});
      probes.push({rid,xy:near(2.6,.09),kind:'plaza'});
    }else{
      const v=q[0]===foot.p[0][0]&&q[1]===foot.p[0][1]?foot.p[1]:foot.p.at(-2);
      const l=Math.hypot(v[0]-q[0],v[1]-q[1]);
      for(const t of [.3,1.3,2.8])probes.push({rid,xy:[q[0]+(v[0]-q[0])*t/l+.023,q[1]+(v[1]-q[1])*t/l],kind:'path'});
      for(const side of [-1,1])probes.push({rid,xy:near(.05,side*2.4),kind:'grass'});
    }
  }
  return probes;
}
function array(buf,offset,count,T){return new T(buf.buffer,buf.byteOffset+offset,count);}
function shortlist(tiles,probes){
  const result=[];
  const xs=probes.map(q=>q.xy[0]), zs=probes.map(q=>q.xy[1]);
  const extent=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
  for(const t of tiles){
    const it=t.indices,p=t.positions,ids=[];
    for(let i=0;i<it.length;i+=3){const a=3*it[i],b=3*it[i+1],c=3*it[i+2];
      const x0=Math.min(p[a],p[b],p[c]),x1=Math.max(p[a],p[b],p[c]);
      const z0=Math.min(p[a+2],p[b+2],p[c+2]),z1=Math.max(p[a+2],p[b+2],p[c+2]);
      if(x0>extent[1]||x1<extent[0]||z0>extent[3]||z1<extent[2])continue;
      if(probes.some(({xy:[x,z]})=>x>=x0&&x<=x1&&z>=z0&&z<=z1))ids.push(it[i],it[i+1],it[i+2]);
    }
    if(ids.length)result.push({...t,indices:ids});
  }
  return result;
}
test('six shared nodes have one continuous ground surface in both delivery formats',()=>{
  const probes=expectedProbes(),meta=read('ground.json'),pb=fs.readFileSync(path.join(data,'ground.bin')),ib=fs.readFileSync(path.join(data,'ground-indices.bin'));
  const raw=shortlist(meta.chunks.map(c=>({kind:c.kind,positions:array(pb,c.offset*4,c.count*3,Float32Array),indices:array(ib,c.indexOffset*4,c.indexCount,Uint32Array)})),probes);
  const mobile=[];
  for(const c of read('static119/ground.json').chunks){
    const buf=zlib.gunzipSync(fs.readFileSync(path.join(data,'static119',c.file)));
    const tiles=c.meshes.map(m=>{const p=m.fields.position,i=m.indices;return{kind:m.material.replace(/^ground-/,''),positions:array(buf,p.offset,p.count,Float32Array),indices:array(buf,i.offset,i.count,i.type==='Uint16Array'?Uint16Array:Uint32Array)};});
    mobile.push(...shortlist(tiles,probes));
  }
  for(const q of probes){
    const desktop=at(q.xy,raw),cached=at(q.xy,mobile);
    assert.deepEqual(desktop.map(h=>h.kind),[q.kind],q.rid+' desktop '+q.xy);
    assert.deepEqual(cached.map(h=>h.kind),[q.kind],q.rid+' mobile '+q.xy);
    assert(Math.abs(desktop[0].y-cached[0].y)<.001,q.rid+' height');
  }
});

test('the Student Center guidance follows the paved side of the stair and tree',()=>{
  const corridor=nav.roads.find(r=>r.id==='193893594');
  const ids=[4252,...Array.from({length:17},(_,i)=>14921+i),1711];
  assert.deepEqual(corridor.p,ids.map(i=>nav.points[i].slice(0,2)));
  const edges=new Set(nav.edges.map(([a,b])=>Math.min(a,b)+':'+Math.max(a,b)));
  const probes=[];
  for(let i=1;i<ids.length;i++){
    assert(edges.has(Math.min(ids[i-1],ids[i])+':'+Math.max(ids[i-1],ids[i])));
    if(i>11)continue;
    const a=corridor.p[i-1],b=corridor.p[i];
    const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.12);
    for(let j=0;j<count;j++){
      const t=(j+.5)/count;
      probes.push({xy:[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]});
    }
  }
  const terrain=read('ground.json'),p=fs.readFileSync(path.join(data,'ground.bin')),ix=fs.readFileSync(path.join(data,'ground-indices.bin'));
  const faces=shortlist(terrain.chunks.map(c=>({kind:c.kind,positions:array(p,c.offset*4,c.count*3,Float32Array),indices:array(ix,c.indexOffset*4,c.indexCount,Uint32Array)})),probes);
  const paved=new Set(['plaza','path','acroStone39','acroStone43']);
  for(const {xy} of probes){
    const hits=at(xy,faces);
    assert.equal(hits.length,1,xy.toString());
    assert(paved.has(hits[0].kind),hits[0].kind+' at '+xy);
  }
});
