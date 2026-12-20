/* R02: replacement ground atlas, stair floors and narrow guard collision share one geometry. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Repair85=api;})(this,()=>{
let outdoorMeshes=[],outdoorGrid=new Map();
let config=null,masks=[],grid=new Map();const cell=4;
function cut(vs,a,b){const d=v=>(b[0]-a[0])*(v[2]-a[1])-(b[1]-a[1])*(v[0]-a[0]),pos=[],neg=[];for(let i=0;i<vs.length;i++){const p=vs[i],q=vs[(i+1)%vs.length],dp=d(p),dq=d(q);if(dp>=0)pos.push(p);if(dp<=0)neg.push(p);if(dp*dq<0){const t=dp/(dp-dq),r=p.map((x,j)=>x+(q[j]-x)*t);pos.push(r);neg.push(r);}}return[pos,neg];}
function split(vs,mask){let inner=vs,out=[];for(let k=0;k<3&&inner.length>=3;k++){const[a,b]=cut(inner,mask[k],mask[(k+1)%3]);if(b.length>=3)out.push(b);inner=a;}return{inner,out};}
function fan(p,out){for(let i=1;i<p.length-1;i++){const a=p[0],b=p[i],c=p[i+1],u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]);if(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-9)out.push(...a,...b,...c);}}
function near(p,b){return !(p.every(v=>v[0]<b[0])||p.every(v=>v[0]>b[2])||p.every(v=>v[2]<b[1])||p.every(v=>v[2]>b[3]));}
function partition(pos,indices,kind){if(!config)return[{pos,indices,kind}];let xmin=Infinity,xmax=-Infinity,zmin=Infinity,zmax=-Infinity;for(let i=0;i<pos.length;i+=3){xmin=Math.min(xmin,pos[i]);xmax=Math.max(xmax,pos[i]);zmin=Math.min(zmin,pos[i+2]);zmax=Math.max(zmax,pos[i+2]);}// Only the masks overlapping this terrain piece can change one of its faces.
 const localMasks=masks.filter(({bounds:b})=>xmin<=b[2]&&xmax>=b[0]&&zmin<=b[3]&&zmax>=b[1]);
 if(!localMasks.length)return[{pos,indices,kind}];const out=[];let changed=false;for(let i=0;i<indices.length;i+=3){const tri=Array.from(indices.slice(i,i+3),j=>Array.from(pos.slice(j*3,j*3+3)));let rest=[tri];for(const region of localMasks){if(!near(tri,region.bounds))continue;for(const mask of region.tris){const next=[];for(const p of rest){const q=split(p,mask);if(q.inner.length>=3)changed=true;next.push(...q.out);}rest=next;}}for(const p of rest)fan(p,out);}return changed?[{pos:out,indices:Array.from({length:out.length/3},(_,i)=>i),kind}]:[{pos,indices,kind}];}
function triangleY(t,x,z){const[a,b,c]=t,d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-9)return null;const u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;return u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7?u*a[1]+v*b[1]+(1-u-v)*c[1]:null;}
function height(x,z,fallback=null){let out=null;for(const t of grid.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]){const h=triangleY(t,x,z);if(h!==null&&(out===null||h>out))out=h;}return out??fallback;}
function prepare(data,nav,cfg,triangulate){if(nav.repair85)return;config=cfg;grid=new Map();masks=cfg.regions.map(r=>{const ix=triangulate(r.p.flat()),tris=[];for(let i=0;i<ix.length;i+=3){const t=ix.slice(i,i+3).map(j=>r.p[j]);if((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0])<0)t.reverse();tris.push(t);}return{bounds:r.bounds,tris};});
// The same indexed top faces drive walking heights, desktop geometry and the mobile bake.
outdoorGrid=new Map();
outdoorMeshes=(cfg.steps132?.meshes||[]).map(g=>({kind:g.kind,risers:g.risers,tile:g.tile,positions:Float32Array.from(g.v,n=>n/100000),indices:g.ix}));
for(const m of outdoorMeshes){
 if(m.risers)continue;
 for(let i=0;i<m.indices.length;i+=3){
  const tri=[0,1,2].map(k=>{const j=3*m.indices[i+k];return [m.positions[j],m.positions[j+1],m.positions[j+2]];});
  for(let x=Math.floor(Math.min(...tri.map(p=>p[0]))/cell);x<=Math.floor(Math.max(...tri.map(p=>p[0]))/cell);x++)for(let z=Math.floor(Math.min(...tri.map(p=>p[2]))/cell);z<=Math.floor(Math.max(...tri.map(p=>p[2]))/cell);z++){
   const k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(tri);
   if(!outdoorGrid.has(k))outdoorGrid.set(k,[]);outdoorGrid.get(k).push(tri);
  }
 }
}
// Some native ground vertices are regraded in the existing terrain file. Mirror
// their finished triangles here for the player, including on the cached mobile path.
for(const nativeGrade of [cfg.nativeGrade136,cfg.nativeGrade150]){
 if(!nativeGrade)continue;
 const vertices=[];
 for(let i=0;i<nativeGrade.v.length;i+=3){
  vertices.push([nativeGrade.v[i]/100000,nativeGrade.v[i+1]/100000,nativeGrade.v[i+2]/100000]);
 }
 for(let i=0;i<nativeGrade.ix.length;i+=3){
  const triangle=[vertices[nativeGrade.ix[i]],vertices[nativeGrade.ix[i+1]],vertices[nativeGrade.ix[i+2]]];
  if(nativeGrade===cfg.nativeGrade150){
   // The lawn already supplies a deck and a separate drive-through floor.
   // Clipped fragments of the upper verge must not create a third level.
   const lawn=nav.outdoor?.lawn;
   if(lawn?.deck15){
    const [a,b,c]=triangle;
    const x=(a[0]+b[0]+c[0])/3-lawn.center[0],z=(a[2]+b[2]+c[2])/3-lawn.center[1];
    if(Math.abs(x*lawn.u[0]+z*lawn.u[1])<=49&&Math.abs(x*lawn.v[0]+z*lawn.v[1])<=44)continue;
   }
  }
  const xs=triangle.map(p=>p[0]),zs=triangle.map(p=>p[2]);
  for(let x=Math.floor(Math.min(...xs)/cell);x<=Math.floor(Math.max(...xs)/cell);x++){
   for(let z=Math.floor(Math.min(...zs)/cell);z<=Math.floor(Math.max(...zs)/cell);z++){
    const key=x+','+z;
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push(triangle);
   }
  }
 }
}
// The old 73 apron closed height differences with a stone skirt. Both
// sides now meet, so the skirt protrudes through the grass. Keep the
// original design data available when preparing a pre-150 walk atlas.
if(cfg.nativeGrade150&&nav.civic42){
 const apron=nav.civic42.models.find(m=>m.id==='civic42-grade')?.groups?.stone;
 if(apron){
  const p=apron.positions,indices=[];
  for(let i=0;i<apron.indices.length;i+=3){
   const face=apron.indices.slice(i,i+3);
   const joined=face.every(j=>{
    const x=p[3*j],y=p[3*j+1],z=p[3*j+2];
    return y>92.73&&y<92.96&&((x>=-71&&x<=-68&&z>204&&z<207)||
      (x>=-1&&x<9&&z>=254&&z<270));
   });
   if(!joined)indices.push(...face);
  }
  nav.closedApron150=(apron.indices.length-indices.length)/3;
  apron.indices=indices;
 }
}
const floorGroups=[...cfg.ground,...Object.values(cfg.heightOnly135||{}).map(positions=>({positions}))];
for(const g of floorGroups)for(let i=0;i<g.positions.length;i+=9){const t=[g.positions.slice(i,i+3),g.positions.slice(i+3,i+6),g.positions.slice(i+6,i+9)];for(let x=Math.floor(Math.min(...t.map(p=>p[0]))/cell);x<=Math.floor(Math.max(...t.map(p=>p[0]))/cell);x++)for(let z=Math.floor(Math.min(...t.map(p=>p[2]))/cell);z<=Math.floor(Math.max(...t.map(p=>p[2]))/cell);z++){const k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t);}}
const lib=nav.library17,remove=new Set(cfg.removeSurfaces),removed=lib.surfaces.filter(q=>remove.has(q.id));if(removed.length!==cfg.removeSurfaces.length)throw Error('R02 source stair registration changed');lib.surfaces=lib.surfaces.filter(q=>!remove.has(q.id));lib.groundSolids=lib.groundSolids.filter(q=>!cfg.removeGuards.includes(q.id));lib.surfaces.push(...cfg.surfaces);lib.rails.push(...cfg.rails);
for(const r of cfg.guards){const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz),nx=-dz/len*.04,nz=dx/len*.04;lib.groundSolids.push({id:r.id,p:[[r.a[0]+nx,r.a[1]+nz],[r.b[0]+nx,r.b[1]+nz],[r.b[0]-nx,r.b[1]-nz],[r.a[0]-nx,r.a[1]-nz]],lo:Math.min(r.y0,r.y1),hi:Math.max(r.y0,r.y1)+1.1,rail37:r});}
// Remove legacy grade faces within the repair polygons at their generating source.
if(nav.precinct29.gradeFaces?.length){const p=nav.precinct29.gradeFaces;nav.precinct29.gradeFaces=partition(p,Array.from({length:p.length/3},(_,i)=>i),'gradeFaces')[0].pos;}
// The approach name is also used by the library walk inspector. Keep it
// on the replacement stair/landing graph in both directions.
const floors={base:lib.base,surfaces:cfg.surfaces};
const libraryFloor=typeof require==='function'?require('./library17.js'):globalThis.Library17;
const stairRoute=cfg.route.map(([x,z,y])=>[x,z,libraryFloor.floor(floors,x,z)??height(x,z,y)]);
lib.routes['pharmacy-road23']=stairRoute.map(([x,z,y])=>{
 const dx=x-lib.origin[0],dz=z-lib.origin[1];
 return [dx*lib.u[0]+dz*lib.u[1],dx*lib.v[0]+dz*lib.v[1],y-lib.base];
});
nav.repair85={revision:'R02-BUILD85',removedSurfaces:removed.map(q=>q.id),removedGuards:cfg.removeGuards,route:stairRoute};
}
// Match navigation elevations to the rebuilt terrain only in the reviewed stair neighborhoods.
// Keep unrelated layers and externally added anchors on their authored floors.
function alignOutdoorStairs(nav,cfg){
 if(!cfg.steps132)return;
 for(const p of nav.points){
  const [x,z,y]=p,triangles=outdoorGrid.get(Math.floor(x/cell)+','+Math.floor(z/cell));
  if(!triangles)continue;
  let h=null;
  for(const tri of triangles){
   const top=triangleY(tri,x,z);
   if(top!==null&&(h===null||top>h))h=top;
  }
  if(h!==null&&Math.abs(h-y)<4)p[2]=h;
 }
}
function prepareNav(nav){if(!nav.repair85||nav.repair85.navigation)return;const cfg=config;alignOutdoorStairs(nav,cfg);const old=new Set(cfg.retiredNodes),removed=[];nav.edges=nav.edges.filter(e=>{if(old.has(e[0])||old.has(e[1])){removed.push(e);return false;}return true;});const nodes=[];for(const p of nav.repair85.route){const i=nav.points.length;nav.points.push([p[0],p[1],p[2]]);nodes.push(i);}for(let i=1;i<nodes.length;i++)nav.edges.push([nodes[i-1],nodes[i]]);nav.edges.push([cfg.lowAnchor,nodes[0]],[nodes.at(-1),cfg.highAnchor]);for(const e of cfg.reconnectEdges||[])nav.edges.push(e);nav.repair85.navigation={nodes,removedEdges:removed};}
function blocked(x,z,r,feet){if(!config)return false;for(const footprint of config.stairFootprints||[]){const p=footprint.p;let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;let near=null;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),xx=a[0]+t*dx,zz=a[1]+t*dz,d=Math.hypot(x-xx,z-zz);if(!near||d<near.d)near={d,x:xx,z:zz};}if(!inside&&near.d>=r)continue;const xx=inside?x:near.x,zz=inside?z:near.z;let h=null;for(const t of config.stairTreads){const pp=t.p,vs=pp.map(q=>[q[0],config.base+t.lo,q[1]]);for(let j=1;j<vs.length-1;j++){const y=triangleY([vs[0],vs[j],vs[j+1]],xx,zz);if(y!==null)h=Math.max(h??-Infinity,y);}}if(h!==null&&feet<h-.24&&feet+1.79>config.base-.3)return true;}return false;}
// Tiny clipped triangles can round to the same line in Float32. Equal weighting
// would let one reversed sliver cancel the normal of a full-size paved face.
function outdoorNormals(vertices,indices,risers){
 const normals=new Float32Array(vertices.length);
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
  const ux=vertices[c]-vertices[a],uy=vertices[c+1]-vertices[a+1],uz=vertices[c+2]-vertices[a+2];
  const vx=vertices[b]-vertices[a],vy=vertices[b+1]-vertices[a+1],vz=vertices[b+2]-vertices[a+2];
  let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
  if(!risers&&y<0){x=-x;y=-y;z=-z;}
  for(const k of [a,b,c]){normals[k]+=x;normals[k+1]+=y;normals[k+2]+=z;}
 }
 for(let i=0;i<normals.length;i+=3){
  const n=Math.hypot(normals[i],normals[i+1],normals[i+2]);
  if(n>1e-9){normals[i]/=n;normals[i+1]/=n;normals[i+2]/=n;}
  else normals[i+1]=1;
 }
 return normals;
}
function buildOutdoorGround(B,scene,materials,tile){
 for(const [i,g] of outdoorMeshes.entries()){
  if(!g.indices.length||g.tile.join('-')!==tile)continue;
  // Stair batches own their adjacent ground. Clip the 74-dong approach in the
  // original batch, preserving the source stair treads and vertical risers.
  // The stair apron owns a short turf seam beside the lower landing.
  // Repartition only that turf, never a tread or a riser.
  const pieces=!g.risers&&tile==='160-240'&&g.kind==='grass'
   ? Surface74.plazaFinish(g.positions,g.indices,g.kind)
   : !g.risers&&(tile==='160-280'||tile==='200-280')
   ? Surface74.entryFinish(g.positions,g.indices,g.kind)
   : [{pos:g.positions,indices:g.indices,kind:g.kind}];
  for(const originalEnd of pieces)for(const piece of (g.risers?[originalEnd]:Surface74.terminalFinish(originalEnd.pos,originalEnd.indices,originalEnd.kind))){
   const m=new B.Mesh('terrain-'+g.tile.join('-')+'-steps132-'+i+'-'+piece.kind,scene),v=new B.VertexData();
   v.positions=piece.pos;v.indices=piece.indices;v.normals=outdoorNormals(piece.pos,piece.indices,g.risers);v.uvs=[];
   for(let j=0;j<v.positions.length;j+=3)v.uvs.push(v.positions[j]/4,v.positions[j+2]/4);
   v.applyToMesh(m);m.material=materials[piece.kind]??scene.getMaterialByName(piece.kind);
   if(!m.material)throw new Error('Stair source material is missing: '+piece.kind);
   m.isPickable=false;m.receiveShadows=true;m.freezeWorldMatrix();
  }
 }
}
function buildGround(B,scene,materials){if(!config)return;const stone=new B.StandardMaterial('repair85-stone',scene);stone.diffuseTexture=materials.steps.diffuseTexture;stone.diffuseColor=new B.Color3(1,1,1);stone.specularColor=B.Color3.Black();stone.backFaceCulling=false;for(const g of [...config.ground,{kind:'steps',positions:config.stairFaces}]){const m=new B.Mesh('repair85-'+g.kind,scene),v=new B.VertexData();v.positions=g.positions;v.indices=Array.from({length:g.positions.length/3},(_,i)=>i);v.normals=[];v.uvs=[];B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);for(let i=0;i<v.positions.length;i+=3)v.uvs.push(v.positions[i]/4,v.positions[i+2]/4);if(g.kind==='grass'){const sums=new Map();for(let i=0;i<v.positions.length;i+=3){const key=v.positions.slice(i,i+3).map(x=>Math.round(x*1e5)).join(','),n=sums.get(key)||[0,0,0];for(let j=0;j<3;j++)n[j]+=v.normals[i+j];sums.set(key,n);}for(let i=0;i<v.positions.length;i+=3){const key=v.positions.slice(i,i+3).map(x=>Math.round(x*1e5)).join(','),n=sums.get(key),len=Math.hypot(...n)||1;for(let j=0;j<3;j++)v.normals[i+j]=n[j]/len;}}v.applyToMesh(m);m.material=g.kind==='steps'?stone:materials[g.kind];m.isPickable=false;m.receiveShadows=true;m.freezeWorldMatrix();}const rails=[],posts=new Set(),V=(x,y,z)=>new B.Vector3(x,y,z),material=new B.StandardMaterial('repair85-brushed-steel',scene);material.diffuseColor=B.Color3.FromHexString('#687a7e');material.specularColor=new B.Color3(.15,.15,.15);for(const r of config.guards.filter(r=>r.render85)){const a=r.a,b=r.b,len=Math.hypot(b[0]-a[0],b[1]-a[1]),path=[V(a[0],config.base+r.y0+1.05,a[1]),V(b[0],config.base+r.y1+1.05,b[1])];rails.push(B.MeshBuilder.CreateTube('repair85-rail',{path,radius:.035,tessellation:6},scene));for(let k=0;k<=Math.ceil(len/2);k++){const t=k/Math.ceil(len/2),x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]),y=config.base+r.y0+t*(r.y1-r.y0),key=[x,y,z].map(v=>v.toFixed(4)).join(',');if(posts.has(key))continue;posts.add(key);const m=B.MeshBuilder.CreateCylinder('repair85-post',{diameter:.06,height:1.05,tessellation:6},scene);m.position=V(x,y+.525,z);rails.push(m);}}if(rails.length){const m=B.Mesh.MergeMeshes(rails,true,true);m.name='repair85-guards';m.material=material;m.isPickable=false;m.freezeWorldMatrix();}}
return{prepare,prepareNav,partition,height,blocked,buildGround,buildOutdoorGround};
});
