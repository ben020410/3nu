/* Broad phase for the three campus camera/flight/name-occlusion queries only.
 * Native mesh triangle intersection, predicates, world transforms and tie order
 * remain unchanged. Rendering distance never owns collision candidates.
 * New/removed meshes are tracked. Ordinary moving meshes use current transforms;
 * thin instances/skinned geometry retain native scene picking.
 * Call invalidate() when editing a frozen building/terrain geometry at runtime. */
function createCampusRayQuery120(B,scene){
 const size=64,grid=new Map(),records=new Map(),wide=new Set(),dynamic=new Set(),pending=new Set();let ranks=new Map(),rankDirty=true,disposed=false,knownCount=scene.meshes.length;
 const native=(ray,predicate)=>scene.pickWithRay(ray,predicate),inverse=B.Matrix.Identity(),local=B.Ray.Zero();
 const physical=m=>m.name.startsWith('building-')||m.name.startsWith('roof-')||m.name.startsWith('terrain-')||m.name.startsWith('gate-')||m.metadata?.solid15||m.metadata?.facilityId==='snubear';
 const stats={queries:0,candidates:0,triangleMeshes:0,fallbacks:0,staticMeshes:0,dynamicMeshes:0,dynamicDirect125:0,dynamicNative125:0};
 function remove(m){const r=records.get(m);if(r){for(const key of r.cells){const bucket=grid.get(key);bucket?.delete(r);if(!bucket?.size)grid.delete(key);}wide.delete(r);records.delete(m);}dynamic.delete(m);}
 function register(m){remove(m);if(m.isDisposed()||!physical(m))return;
  if(!m.isWorldMatrixFrozen||m.hasThinInstances||m.skeleton||m.morphTargetManager||m.getClassName()!=='Mesh'||m.getVerticesDataKinds().some(k=>m.getVertexBuffer(k)?.isUpdatable())){dynamic.add(m);return;}
  const b=m.getBoundingInfo().boundingBox,r={mesh:m,min:b.minimumWorld.clone(),max:b.maximumWorld.clone(),cells:[]};records.set(m,r);
  const x0=Math.floor(r.min.x/size),x1=Math.floor(r.max.x/size),z0=Math.floor(r.min.z/size),z1=Math.floor(r.max.z/size);
  if(![x0,x1,z0,z1].every(Number.isFinite)||(x1-x0+1)*(z1-z0+1)>256){wide.add(r);return;}
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const key=x+','+z;r.cells.push(key);if(!grid.has(key))grid.set(key,new Set());grid.get(key).add(r);}
 }
 function flush(){if(scene.meshes.length!==knownCount){for(let i=Math.min(knownCount,scene.meshes.length);i<scene.meshes.length;i++)pending.add(scene.meshes[i]);knownCount=scene.meshes.length;rankDirty=true;}for(const m of pending)register(m);pending.clear();if(rankDirty){ranks=new Map(scene.meshes.map((m,i)=>[m,i]));rankDirty=false;}stats.staticMeshes=records.size;stats.dynamicMeshes=dynamic.size;}
 for(const m of scene.meshes)register(m);flush();
 const added=scene.onNewMeshAddedObservable.add(m=>{pending.add(m);rankDirty=true;}),removed=scene.onMeshRemovedObservable.add(m=>{pending.delete(m);remove(m);rankDirty=true;});
 // Epsilon is deliberately conservative: it can include extra meshes, never trim a hit.
 function overlaps(ray,r){let lo=0,hi=ray.length;for(const a of ['x','y','z']){const d=ray.direction[a],o=ray.origin[a],min=r.min[a]-.02,max=r.max[a]+.02;if(Math.abs(d)<1e-15){if(o<min||o>max)return false;}else{let t0=(min-o)/d,t1=(max-o)/d;if(t0>t1)[t0,t1]=[t1,t0];lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>hi)return false;}}return true;}

 // Merged campus meshes can contain tens of thousands of triangles in one
 // bounding box. Group consecutive triangles without changing their order or
 // the native intersection test. Build only for immutable meshes touched by a
 // ray, sharing a small construction budget across all queries in a frame.
 const trianglesPerBox = 64;
 let boxesLeft = 0, budgetFrame = -1;
 function mayTouchTriangles(record, ray) {
  const mesh = record.mesh;
  if (mesh.getTotalIndices() < 3072 || mesh.material?.fillMode !== 0 ||
      mesh.isUnIndexed || mesh.hasInstances || mesh.intersects !== B.Mesh.prototype.intersects ||
      mesh.getVertexBuffer(B.VertexBuffer.PositionKind)?.getSize() !== 3 || !mesh.subMeshes?.length ||
      mesh.subMeshes.some(s => s.indexStart % 3 || s.indexCount % 3 || s.getMaterial()?.fillMode !== 0)) return true;
  if (!record.blocks) {
   const positions = mesh.getVerticesData(B.VertexBuffer.PositionKind);
   const indices = mesh.getIndices();
   if (!positions || !indices || indices.length % 3) return true;
   const count = Math.ceil(indices.length / (trianglesPerBox * 3));
   record.blocks = {bounds: new Float64Array(count * 6), count, built: 0, epsilon: ray.epsilon, positions, indices};
  }
  const blocks = record.blocks;
  if (ray.epsilon > blocks.epsilon) return true;
  const frame = scene.getFrameId();
  if (frame !== budgetFrame) { budgetFrame = frame; boxesLeft = 16; }
  while (blocks.built < blocks.count && boxesLeft > 0) {
   const start = blocks.built * trianglesPerBox * 3;
   const stop = Math.min(start + trianglesPerBox * 3, blocks.indices.length);
   let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
   for (let i = start; i < stop; i++) {
    const v = blocks.indices[i] * 3;
    const x = blocks.positions[v], y = blocks.positions[v+1], z = blocks.positions[v+2];
    x0 = Math.min(x0,x); y0 = Math.min(y0,y); z0 = Math.min(z0,z);
    x1 = Math.max(x1,x); y1 = Math.max(y1,y); z1 = Math.max(z1,z);
   }
   const i = blocks.built++ * 6, b = blocks.bounds;
   // Babylon accepts barycentric edge tolerance, including just outside a
   // long triangle. Two negative weights can extend any axis by 2ε spans.
   const tolerance = 2 * blocks.epsilon;
   const px = (x1-x0)*tolerance, py = (y1-y0)*tolerance, pz = (z1-z0)*tolerance;
   b[i] = x0-px; b[i+1] = y0-py; b[i+2] = z0-pz;
   b[i+3] = x1+px; b[i+4] = y1+py; b[i+5] = z1+pz;
   if (blocks.built === blocks.count) blocks.positions = null;
   boxesLeft--;
  }
  if (blocks.built < blocks.count) return true;
  // A segment box is deliberately loose. A miss rules out every triangle.
  const o = ray.origin, d = ray.direction, len = ray.length;
  const ex = o.x + d.x * len, ey = o.y + d.y * len, ez = o.z + d.z * len;
  const x0 = Math.min(o.x,ex)-.02, x1 = Math.max(o.x,ex)+.02,
        y0 = Math.min(o.y,ey)-.02, y1 = Math.max(o.y,ey)+.02,
        z0 = Math.min(o.z,ez)-.02, z1 = Math.max(o.z,ez)+.02;
  const b = blocks.bounds, points = mesh._positions;
  let probed = 0;
  for (let i = 0; i < b.length; i += 6) {
   if (b[i] > x1 || b[i+3] < x0 || b[i+1] > y1 || b[i+4] < y0 ||
       b[i+2] > z1 || b[i+5] < z0) continue;
   // Inspect sparse candidates with Babylon's own local triangle test. A
   // possible hit (or a dense ray) goes through the normal nearest-hit path.
   if (!points || ++probed > 12) return true;
   const start = (i / 6) * trianglesPerBox * 3;
   const stop = Math.min(start + trianglesPerBox * 3, blocks.indices.length);
   for (let t = start; t < stop; t += 3) {
    const a = points[blocks.indices[t]], b = points[blocks.indices[t+1]], c = points[blocks.indices[t+2]];
    if (!a || !b || !c || ray.intersectsTriangle(a,b,c)) return true;
   }
  }
  return false;
 }
 function pick(ray,predicate){
  if(disposed||!Number.isFinite(ray.length)||ray.length<0||ray.length>256||Math.abs(ray.direction.lengthSquared()-1)>1e-6||scene.activeCameras?.length>1){stats.fallbacks++;return native(ray,predicate);}
  flush();stats.queries++;const end=ray.origin.add(ray.direction.scale(ray.length)),found=new Set(wide);
  for(let x=Math.floor((Math.min(ray.origin.x,end.x)-.02)/size);x<=Math.floor((Math.max(ray.origin.x,end.x)+.02)/size);x++)for(let z=Math.floor((Math.min(ray.origin.z,end.z)-.02)/size);z<=Math.floor((Math.max(ray.origin.z,end.z)+.02)/size);z++)for(const r of grid.get(x+','+z)||[])found.add(r);
  const list=[];for(const r of found)if(!r.mesh.isDisposed()&&predicate(r.mesh,-1)&&overlaps(ray,r))list.push(r.mesh);
  // Ordinary dynamic meshes use the same triangle test and current matrix. Unsupported geometry stays native.
  let best=null;const nativeDynamic=[];
  for(const m of dynamic){if(m.isDisposed()||!predicate(m,ranks.get(m)))continue;if(m.getClassName()==='Mesh'&&!m.hasThinInstances&&!m.skeleton&&!m.morphTargetManager){list.push(m);stats.dynamicDirect125++;}else nativeDynamic.push(m);}
  if(nativeDynamic.length){stats.fallbacks++;stats.dynamicNative125++;const selected=new Set(nativeDynamic),hit=native(ray,(m,i)=>selected.has(m)&&predicate(m,i));if(hit?.hit)best=hit;}
  list.sort((a,b)=>ranks.get(a)-ranks.get(b));stats.candidates+=found.size;
  for(const mesh of list){const matrix=mesh.computeWorldMatrix(false,scene.cameraToUseForPointers||scene.activeCamera);matrix.invertToRef(inverse);B.Ray.TransformToRef(ray,inverse,local);const record=records.get(mesh);if(record&&!mayTouchTriangles(record,local))continue;stats.triangleMeshes++;const hit=mesh.intersects(local,false,undefined,false,matrix);if(hit?.hit&&(!best||hit.distance<best.distance||hit.distance===best.distance&&ranks.get(mesh)<ranks.get(best.pickedMesh)))best=hit;}
  best=best||new B.PickingInfo();best.ray=ray;return best;
 }
 function invalidate(mesh){if(mesh)pending.add(mesh);else for(const m of scene.meshes)pending.add(m);rankDirty=true;}
 function dispose(){disposed=true;scene.onNewMeshAddedObservable.remove(added);scene.onMeshRemovedObservable.remove(removed);grid.clear();records.clear();wide.clear();dynamic.clear();pending.clear();ranks.clear();}
 scene.onDisposeObservable.addOnce(dispose);return{pick,invalidate,stats,dispose};
}
