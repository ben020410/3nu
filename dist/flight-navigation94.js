/* Local, static corridor planning. Route coordinates are [x,z,feetY].
   Geometry is inspected only on plan requests, never in the movement loop. */
(function(root,factory){if(typeof module==='object')module.exports=factory();else root.FlightNavigation94=factory();})(this,()=>{
 const R=.7,HEAD=2.15,CLEAR=1.2;
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 function clip(poly,axis,value,sign){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-value)*sign,db=(b[axis]-value)*sign;if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const t=da/(da-db);out.push(a.map((v,k)=>v+(b[k]-v)*t));}}return out;}
 function clipped(tri,box){let p=tri;for(const [axis,v,sign]of [[0,box[0],1],[0,box[2],-1],[1,box[1],1],[1,box[3],-1]]){p=clip(p,axis,v,sign);if(!p.length)break;}return p;}
 function plan({start,end,bounds,terrain,triangles,ceiling=()=>Infinity,landingSafe=()=>true}){
  const fail=(reason,code)=>({ok:false,reason,code});
  if(![...start,...end].every(Number.isFinite))return fail('도착 지점의 높이를 확인할 수 없어요.');
  if([start,end].some(p=>p[0]<bounds[0]+1||p[0]>bounds[2]-1||p[1]<bounds[1]+1||p[1]>bounds[3]-1))return fail('비행 가능한 캠퍼스 범위를 벗어나요.');

  const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz),ux=length?dx/length:1,uz=length?dz/length:0;
  let top=-Infinity;
  const count=Math.max(1,Math.ceil(length));
  for(let i=0;i<=count;i++)for(const side of [-R,0,R]){const t=i/count;top=Math.max(top,terrain(start[0]+dx*t-uz*side,start[1]+dz*t+ux*side));}
  const startBox=[start[0]-R,start[1]-R,start[0]+R,start[1]+R],endBox=[end[0]-R,end[1]-R,end[0]+R,end[1]+R],columns=[[],[]];
  for(const tri of triangles){
   const local=tri.map(p=>[(p[0]-start[0])*ux+(p[1]-start[1])*uz,-(p[0]-start[0])*uz+(p[1]-start[1])*ux,p[2]]),cut=clipped(local,[-R,-R,length+R,R]);
   for(const p of cut)top=Math.max(top,p[2]);
   for(let i=0;i<2;i++){
    const box=i?endBox:startBox;
    if(tri.every(p=>p[0]<box[0])||tri.every(p=>p[0]>box[2])||tri.every(p=>p[1]<box[1])||tri.every(p=>p[1]>box[3]))continue;
    const p=clipped(tri,box);
    if(p.length)columns[i].push([Math.min(...p.map(v=>v[2])),Math.max(...p.map(v=>v[2]))]);
   }
  }
  const cruise=Math.max(start[2],end[2],top+CLEAR);
  if(!Number.isFinite(cruise)||cruise+HEAD>600)return fail('장애물 위 안전 고도가 비행 범위를 넘어 안내를 시작할 수 없어요.');
  // A swept upright avatar occupies the entire launch/landing column.
  for(const [i,p]of [start,end].entries())if(ceiling(...p)<cruise+HEAD||columns[i].some(([lo,hi])=>hi>p[2]+.12&&lo<cruise+HEAD))return fail(i?'도착 지점 위 구조물 때문에 안전하게 하강할 수 없어요. 보행 안내를 이용해 주세요.':'머리 위 구조물을 통과할 수 없어요. 열린 공간으로 이동한 뒤 다시 시작해 주세요.',i?'landing':'launch');
  if(!landingSafe(end))return fail('등록된 도착 지점에 안전하게 착륙할 공간이 없어요. 보행 안내를 이용해 주세요.','landing');
  const coords=[start.slice()];for(const p of [[start[0],start[1],cruise],[end[0],end[1],cruise],end.slice()])if(distance(coords.at(-1),p)>.01)coords.push(p);
  if(coords.length===1)coords.push(end.slice());
  return{ok:true,mode:'flight',coords,distance:coords.slice(1).reduce((n,p,i)=>n+distance(coords[i],p),0),cruise,ascent:Math.max(0,cruise-start[2]),horizontal:length,descent:Math.max(0,cruise-end[2]),reason:''};
 }
 function nearbyLanding(start,end,anchor,{world,nav,safe,column,fly,checkWalk,indoors,inArea=()=>true}){
  // Only existing connected pedestrian nodes may become an alternative landing.
  const candidates=[],limit=45;
  for(let id=0;id<nav.points.length;id++){
   const p=nav.points[id],dist=Math.hypot(p[0]-end[0],p[1]-end[1]);
   if(dist>.35&&dist<=limit&&world.adj[id]?.length)candidates.push({id,dist});
  }
  candidates.sort((a,b)=>a.dist-b.dist);
  const ground=p=>[p[0],p[1],world.floorAt(p[0],p[1],p[2])];
  const endOpen=safe(end);
  let nearest=null;
  for(const {id} of candidates){
   const p=ground(nav.points[id]);
   if(Math.abs(p[2]-end[2])>6||Math.abs(p[2]-nav.points[id][2])>1||Math.abs(p[2]-world.terrain(p[0],p[1]))>6||!inArea(p)||indoors(p)||!safe(p)||!column(p))continue;
   // Check the public way out as well as the spot under the avatar.
   const exit=world.adj[id].some(([j])=>{
    const q=ground(nav.points[j]),d=Math.hypot(q[0]-p[0],q[1]-p[1]);
    return d>=1&&d<=20&&Math.abs(q[2]-p[2])<3&&checkWalk(world,[p,q]).ok;
   });
   if(!exit)continue;
   let walk=null;
   if(endOpen){
    const straight=[p,end];
    if(checkWalk(world,straight).ok)walk=straight;
    else{
     const path=world.path(id,anchor);
     if(path&&path.distance<=limit*2){
      const coords=[p];
      for(const node of path.nodes.slice(1,-1))coords.push(world.lawnRoutePoint(nav.points[node],coords.at(-1)));
      coords.push(end);
      if(checkWalk(world,coords).ok)walk=coords;
     }
    }
   }
   if(!walk&&nearest)continue;
   const flight=fly(start,p);
   if(!flight.ok){if(flight.code!=='landing')return flight;continue;}
   const result={...flight,landing:p,walk,nearbyOnly:!walk};
   if(walk||!endOpen)return result;
   nearest=result;
  }
  return nearest;
 }
 function create(B,scene,world,nav,buildings=[],zones=[]){
  const residency=scene.metadata?.residency123,cellRoofs=new WeakMap();
  const outlines=buildings.filter(b=>b.p?.length>=3&&!b.synthetic&&!b.facility).map(b=>b.collisionOutline||b.p);
  const indoors=p=>outlines.some(poly=>WalkCore.inside(p[0],p[1],poly));
  let sources=null,lastKey='',lastResult=null;const geometry=new WeakMap();
  const physical=m=>!m.isDisposed()&&!m.metadata?.navigationOverlay52&&(m.name.startsWith('building-')||m.name.startsWith('roof-')||m.name.startsWith('gate-')||m.metadata?.solid15||m.metadata?.facilityId==='snubear');
  function invalidate(mesh){if(mesh.name.startsWith('building-')||mesh.name.startsWith('roof-')||mesh.name.startsWith('gate-')||mesh.metadata?.solid15){sources=null;lastKey='';}}
  scene.onNewMeshAddedObservable.add(invalidate);
  scene.onMeshRemovedObservable.add(invalidate);
  function sourceList(){if(!sources)sources=scene.meshes.filter(physical).map(mesh=>{mesh.computeWorldMatrix(true);const b=mesh.getBoundingInfo().boundingBox;return{mesh,min:b.minimumWorld.clone(),max:b.maximumWorld.clone()};});return sources;}
  function* corridor(start,end){const box=[Math.min(start[0],end[0])-R,Math.min(start[1],end[1])-R,Math.max(start[0],end[0])+R,Math.max(start[1],end[1])+R];
   // Project the bounds onto the corridor normal. A square at either end can
   // reach beyond this strip on diagonal routes, so keep both endpoint boxes.
   const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz),nx=length?-dz/length:0,nz=length?dx/length:1;
   const axisOffset=nx*start[0]+nz*start[1],absX=Math.abs(nx),absZ=Math.abs(nz);
   function intersects(x0,z0,x1,z1){
    if(x1<box[0]||x0>box[2]||z1<box[1]||z0>box[3])return false;
    if(x1>=start[0]-R&&x0<=start[0]+R&&z1>=start[1]-R&&z0<=start[1]+R||
       x1>=end[0]-R&&x0<=end[0]+R&&z1>=end[1]-R&&z0<=end[1]+R)return true;
    return Math.abs((x0+x1)*nx+(z0+z1)*nz-2*axisOffset)<=2*R+(x1-x0)*absX+(z1-z0)*absZ+1e-8;
   }
   // On streamed clients the roof bounds come from the same baked meshes.
   // A missing building is treated conservatively until its exact geometry arrives.
   if(residency)for(const [id,b] of Object.entries(residency.bounds.buildings)){
    if(!intersects(...b)||residency.isBuildingReady(id))continue;
    const y=residency.bounds.buildingTops?.[id]??600;
    const cells=residency.bounds.flightCells?.[id];
    if(cells){
     const hull=residency.bounds.flightFootprints[id];
     for(const rectangle of cells){
      if(!intersects(...rectangle))continue;
      let roof=cellRoofs.get(rectangle);
      if(!roof){roof=clipped(hull.map(([x,z])=>[x,z,y]),rectangle);cellRoofs.set(rectangle,roof);}
      for(let i=2;i<roof.length;i++)yield [roof[0],roof[i-1],roof[i]];
     }
     continue;
    }
    const hull=residency.bounds.flightFootprints?.[id];
    if(hull?.length>=3){
     const point=p=>[p[0],p[1],y],first=point(hull[0]);
     let last=point(hull[1]);
     for(let i=2;i<hull.length;i++){const next=point(hull[i]);yield [first,last,next];last=next;}
     continue;
    }
    const a=[b[0],b[1],y],c=[b[2],b[3],y];
    yield [a,[b[2],b[1],y],c];yield [a,c,[b[0],b[3],y]];
   }
   for(const {mesh,min,max}of sourceList()){
    if(!intersects(min.x,min.z,max.x,max.z))continue;
    let g=geometry.get(mesh);if(!g){const pos=mesh.getVerticesData(B.VertexBuffer.PositionKind),idx=mesh.getIndices();if(!pos||!idx)continue;const out=new Float32Array(pos.length),matrix=mesh.getWorldMatrix();for(let i=0;i<pos.length;i+=3){const p=B.Vector3.TransformCoordinates(new B.Vector3(pos[i],pos[i+1],pos[i+2]),matrix);out[i]=p.x;out[i+1]=p.z;out[i+2]=p.y;}g={pos:out,idx};geometry.set(mesh,g);}
    const {pos,idx}=g;for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;if(!intersects(Math.min(pos[a],pos[b],pos[c]),Math.min(pos[a+1],pos[b+1],pos[c+1]),Math.max(pos[a],pos[b],pos[c]),Math.max(pos[a+1],pos[b+1],pos[c+1])))continue;yield [[pos[a],pos[a+1],pos[a+2]],[pos[b],pos[b+1],pos[b+2]],[pos[c],pos[c+1],pos[c+2]]];}
   }
  }
  const safe=p=>!world.blocked(p[0],p[1],.5,p[2])&&Math.abs(world.floorAt(p[0],p[1],p[2])-p[2])<.15&&world.ceilingAt(p[0],p[1],p[2])-p[2]>HEAD;
  function openColumn(p,top=600){
   if(!safe(p)||world.ceilingAt(p[0],p[1],p[2])<top+HEAD)return false;
   const box=[p[0]-R,p[1]-R,p[0]+R,p[1]+R];
   for(const triangle of corridor(p,p)){
    const cut=clipped(triangle,box);
    if(cut.length&&Math.max(...cut.map(v=>v[2]))>p[2]+.12&&Math.min(...cut.map(v=>v[2]))<top+HEAD)return false;
   }
   return true;
  }
  const fly=(start,end)=>plan({start,end,bounds:nav.bounds,terrain:world.terrain,triangles:corridor(start,end),ceiling:world.ceilingAt,landingSafe:safe});
  return{openColumn,plan(start,end,anchor=null){
   const key=JSON.stringify([start,end,anchor,residency?.geometryRevision()]);
   if(key===lastKey)return lastResult;
   const before=performance.now();
   let result=fly(start,end);
   if(!result.ok&&result.code==='landing'&&Number.isInteger(anchor)&&globalThis.CampusJourney125?.checkWalk){
    const areas=zones.filter(zone=>zone.polygons.some(poly=>WalkCore.inside(end[0],end[1],poly)));
    const inArea=p=>!areas.length||areas.some(zone=>zone.polygons.some(poly=>WalkCore.inside(p[0],p[1],poly)));
    result=nearbyLanding(start,end,anchor,{world,nav,safe,column:openColumn,fly,checkWalk:globalThis.CampusJourney125.checkWalk,indoors,inArea})||result;
   }
   lastResult={...result,planMs:performance.now()-before};lastKey=key;
   return lastResult;
  }};
 }
 function remaining(coords,index,p){let n=0,a=p;for(let i=index;i<coords.length;i++){n+=distance(a,coords[i]);a=coords[i];}return n;}
 return{plan,create,nearbyLanding,remaining,distance,clipped};
});
