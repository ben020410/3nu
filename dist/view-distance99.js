/* BUILD099: render ownership is independent of simulation, picking geometry and navigation.
 * Originals remain unchanged for collisions. Small cross-site decorative batches get
 * render-only partitions; when every partition is resident we draw the original batch. */
function createViewDistance99(B,scene,player,data,environment){
 const profiles=[{range:60,prepare:12,retain:24,lead:20},{range:110,prepare:18,retain:36,lead:30},{range:180,prepare:26,retain:52,lead:45},{range:450,prepare:50,retain:100,lead:80},{range:6000,prepare:0,retain:0,lead:0}];
 const cell=64,groups=new Map(),grid=new Map(),owners=new Map(),batches=new Map(),resident=new Set(),pending=new Set(),pinned=new Set(),active=new Set(),shadowMaps=new WeakMap();
 let level=NUSettings.read('distance'),dirty=true,last=-Infinity,lastPos=null,lastCamera=null,revision=0,candidates={data:[],length:0},shown=new Set(),creating=false,enabled=true;
 const native=scene.getActiveMeshCandidates.bind(scene),camera=scene.activeCamera,buildings=data.renderBuildings.map(b=>({id:String(b.id).replace(/-part\d+$/,''),p:b.p,x0:Math.min(...b.p.map(p=>p[0])),x1:Math.max(...b.p.map(p=>p[0])),z0:Math.min(...b.p.map(p=>p[1])),z1:Math.max(...b.p.map(p=>p[1]))}));
 const buildingIds=new Set(buildings.map(b=>b.id));
 const bound=m=>{m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;return{x0:b.minimumWorld.x,x1:b.maximumWorld.x,z0:b.minimumWorld.z,z1:b.maximumWorld.z}};
 const dist=(g,p)=>Math.hypot(Math.max(g.x0-p.x,0,p.x-g.x1),Math.max(g.z0-p.z,0,p.z-g.z1));
 const actor=m=>m===player||m.isDescendantOf(player)||m.metadata?.navigationOverlay52||m.metadata?.renderRole99==='actor'||m.metadata?.renderRole99==='sky'||m.name==='sky-dome'||m.name.startsWith('cloud97-')||m.skeleton||m.morphTargetManager;
 function identity(m){if(m.metadata?.renderGroup99)return{key:'group:'+m.metadata.renderGroup99,category:'facilities'};const id=m.metadata?.buildingId||m.name.match(/^(?:building|roof)-(\d+)(?:-|$)/)?.[1];if(id)return{key:'building:'+String(id).replace(/-part\d+$/,''),category:'buildings'};const f=m.metadata?.facilityId||m.metadata?.labelSurfaceId49;if(f)return{key:(buildingIds.has(String(f))?'building:':'facility:')+f,category:buildingIds.has(String(f))?'buildings':'facilities'};return null;}
 function role(m){if(m.metadata?.renderRole99)return m.metadata.renderRole99; // explicit future producers
  if(m.name.startsWith('terrain-')||m.name.startsWith('ring33-')||['repair85-road','repair85-grass','field87-ground','precinct29-grade-boundaries'].includes(m.name))return 'terrain';
  if(m.hasThinInstances||/^(?:jaha82-(?:bark|leaf)|plaza-(?:trunk|canopy|tree)|outdoor-plaza-tree)/.test(m.name))return 'trees';return 'facilities';}
 function add(m,key,category){let g=groups.get(key);if(!g){g={key,category,meshes:new Set(),cells:new Set(),x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity};groups.set(key,g);}const b=bound(m);g.meshes.add(m);owners.set(m,g);for(const k of ['x0','z0'])g[k]=Math.min(g[k],b[k]);for(const k of ['x1','z1'])g[k]=Math.max(g[k],b[k]);for(let x=Math.floor(g.x0/cell);x<=Math.floor(g.x1/cell);x++)for(let z=Math.floor(g.z0/cell);z<=Math.floor(g.z1/cell);z++){const k=x+','+z;if(!grid.has(k))grid.set(k,new Set());grid.get(k).add(g);g.cells.add(k);}return g;}
 function nearestBuilding(x,z){let best=null,d=12;for(const b of buildings){if(Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.z0-z,0,z-b.z1))>d)continue;let inside=false,edge=Infinity;for(let i=0,j=b.p.length-1;i<b.p.length;j=i++){const a=b.p[j],c=b.p[i],dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));edge=Math.min(edge,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));if((a[1]>z)!==(c[1]>z)&&x<(c[0]-a[0])*(z-a[1])/(c[1]-a[1])+a[0])inside=!inside;}const q=inside?0:edge;if(q<d){d=q;best=b;}}return best;}

 // Components welded by position keep individual poles/frames intact. No union between buildings.
 function partition(m){const pos=m.getVerticesData('position'),ix=m.getIndices();if(!pos||!ix||ix.length%3||m.subMeshes?.length!==1||m.material?.fillMode!==0)return false;
  const n=pos.length/3,parent=new Int32Array(n),weld=new Map(),world=m.computeWorldMatrix(true);for(let i=0;i<n;i++)parent[i]=i;
  function find(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;}function union(a,b){a=find(a);b=find(b);if(a!==b)parent[b]=a;}
  for(let i=0;i<n;i++){const k=Math.round(pos[i*3]*10000)+','+Math.round(pos[i*3+1]*10000)+','+Math.round(pos[i*3+2]*10000);if(weld.has(k))union(i,weld.get(k));else weld.set(k,i);}for(let i=0;i<ix.length;i+=3){union(ix[i],ix[i+1]);union(ix[i],ix[i+2]);}
  const components=new Map();for(let i=0;i<ix.length;i+=3){const k=find(ix[i]);if(!components.has(k))components.set(k,[]);components.get(k).push(ix[i],ix[i+1],ix[i+2]);}
  const buckets=new Map(),facade=m.name.startsWith('facade-');for(const ids of components.values()){let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(const i of new Set(ids)){const v=B.Vector3.TransformCoordinates(B.Vector3.FromArray(pos,i*3),world);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}const x=(x0+x1)/2,z=(z0+z1)/2,b=facade?nearestBuilding(x,z):null,key=b?'building:'+b.id:'decor:'+Math.floor(x/cell)+','+Math.floor(z/cell);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(...ids);}
  if(buckets.size<2)return false;const entry={source:m,pieces:[]};batches.set(m,entry);creating=true;
  for(const [key,ids]of buckets){const mesh=new B.Mesh('range99-'+m.uniqueId+'-'+key,scene),map=new Map(),indices=[],verts=[];for(const i of ids){if(!map.has(i)){map.set(i,verts.length);verts.push(i);}indices.push(map.get(i));}
   for(const kind of m.getVerticesDataKinds()){const values=m.getVerticesData(kind),stride=m.getVertexBuffer(kind).getSize(),out=[];for(const i of verts){if(kind==='position'||kind==='normal'){const v=B.Vector3.FromArray(values,i*stride),q=kind==='position'?B.Vector3.TransformCoordinates(v,world):B.Vector3.TransformNormal(v,world).normalize();out.push(q.x,q.y,q.z);}else for(let j=0;j<stride;j++)out.push(values[i*stride+j]);}mesh.setVerticesData(kind,out,false,stride);}mesh.setIndices(indices);mesh.material=m.material;mesh.receiveShadows=m.receiveShadows;mesh.visibility=m.visibility;mesh.isVisible=m.isVisible;mesh.layerMask=m.layerMask;mesh.renderingGroupId=m.renderingGroupId;mesh.alphaIndex=m.alphaIndex;if(!m.isEnabled())mesh.setEnabled(false);mesh.isPickable=false;mesh.checkCollisions=false;mesh.metadata={renderProxy99:true};mesh.freezeWorldMatrix();entry.pieces.push(mesh);add(mesh,key,facade?'buildings':'facilities');
  }creating=false;return true;
 }
 const forest=new Map(),forestActive=new Set(),woodlots=[];
 let forestTotal=0,forestShown=0,forestSignature=null;
 for(const m of scene.meshes){
  if(!m.metadata?.forest144||!m.thinInstanceCount)continue;
  const tm=Float32Array.from(m.thinInstanceGetWorldMatrices().flatMap(a=>Array.from(a.asArray())));
  const tint=m._userThinInstanceBuffersStorage?.data?.color;
  const group={m,tm,tint:tint?Float32Array.from(tint):null,out:new Float32Array(tm.length),paint:tint?new Float32Array(tint.length):null,n:0};
  woodlots.push(group);forestTotal+=tm.length/16;
  for(let i=0;i<tm.length/16;i++){
   const x=Math.floor(tm[i*16+12]/32)*32,z=Math.floor(tm[i*16+14]/32)*32,key=x+','+z;
   if(!forest.has(key))forest.set(key,{key,x0:x,x1:x+32,z0:z,z1:z+32,ids:[]});
   forest.get(key).ids.push({group,i});
  }
 }
 function register(m){if(m.isDisposed()||m.metadata?.renderProxy99||m.metadata?.forest144)return;if(actor(m)){resident.add(m);return;}if(!m.getTotalVertices())return;const id=identity(m);if(id){add(m,id.key,id.category);return;}const category=role(m),b=bound(m);if(!m.hasThinInstances&&category!=='terrain'&&(m.name.startsWith('facade-')||Math.max(b.x1-b.x0,b.z1-b.z0)>192)&&partition(m))return;
  // These known vegetation producers share one local site, never a campus-wide parent.
  const site=category==='trees'?m.name.match(/^(humanities45|acro39|pungsan48|arts78|jaha82)/)?.[1]:null;
  const key=site?'planting:'+site:m.name.startsWith('gate-')?'facility:main-gate':'mesh:'+m.uniqueId;add(m,key,category);
 }
 for(const m of [...scene.meshes])register(m);

 // Visual-only distant relief. Sample conservatively below original terrain tiles so
 // close paths, underpasses and water are never replaced by this fallback surface.
 creating=true;const backdrop=new B.Mesh('range99-distant-relief',scene),bd=new B.VertexData(),bp=[],bi=[],bn=[];
 const [xmin,zmin,xmax,zmax]=environment.nav.bounds,cols=Math.ceil((xmax-xmin)/48),rows=Math.ceil((zmax-zmin)/48),terrainTiles=scene.metadata?.residency123?.bounds.terrain||scene.meshes.filter(m=>/^terrain-\d+-\d+-/.test(m.name)).map(m=>{const b=bound(m);return{...b,y:m.getBoundingInfo().boundingBox.minimumWorld.y};});
 for(let z=0;z<=rows;z++)for(let x=0;x<=cols;x++){const px=xmin+x/cols*(xmax-xmin),pz=zmin+z/rows*(zmax-zmin);let y=environment.world.terrain(px,pz);for(const t of terrainTiles)if(px>=t.x0-48&&px<=t.x1+48&&pz>=t.z0-48&&pz<=t.z1+48)y=Math.min(y,t.y);bp.push(px,y-.5,pz);}
 for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){const a=z*(cols+1)+x;bi.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);}B.VertexData.ComputeNormals(bp,bi,bn);bd.positions=bp;bd.indices=bi;bd.normals=bn;bd.uvs=[];for(let i=0;i<bp.length;i+=3)bd.uvs.push(bp[i]/4,bp[i+2]/4);bd.applyToMesh(backdrop);backdrop.material=scene.getMaterialByName('ground-grass');backdrop.isPickable=false;backdrop.checkCollisions=false;backdrop.metadata={renderProxy99:true};backdrop.freezeWorldMatrix();creating=false;
 // Continue the map beyond the playable rectangle, using the original
 // Skadi elevation tile. No extra render pass or collision surface.
 function horizon144(){
  const table=window.Ridges144;if(!table)return;
  const [x0,z0,x1,z1]=environment.nav.bounds,N=table.x.length;
  const positions=[],indices=[],normals=[],inside=(x,z)=>x>x0&&x<x1&&z>z0&&z<z1;
  const smooth=t=>Math.min(1,Math.max(0,t))**2*(3-2*Math.min(1,Math.max(0,t)));
  for(const [j,z] of table.z.entries())for(const [i,x] of table.x.entries()){
   const v=j*N+i,dx=Math.max(0,x0-x,x-x1),dz=Math.max(0,z0-z,z-z1),distance=Math.hypot(dx,dz);
   const bx=Math.min(x1,Math.max(x0,x)),bz=Math.min(z1,Math.max(z0,z));
   // Keep the lower edge on the same proxy as the distant campus.
   const fx=(bx-x0)/(x1-x0)*cols,fz=(bz-z0)/(z1-z0)*rows;
   const cx=Math.min(cols-1,Math.floor(fx)),cz=Math.min(rows-1,Math.floor(fz));
   const at=(a,b)=>bp[3*((cz+b)*(cols+1)+cx+a)+1];
   const lerp=(a,b,t)=>a+t*(b-a);
   const base=lerp(lerp(at(0,0),at(1,0),fx-cx),lerp(at(0,1),at(1,1),fx-cx),fz-cz);
   const mix=smooth(distance/335);
   positions.push(x,base*(1-mix)+table.y[v]*mix,z);
   if(!i||!j||inside((x+table.x[i-1])*.5,(z+table.z[j-1])*.5))continue;
   const a=v-N-1;indices.push(a,a+1,v,a,v,v-1);
  }
  B.VertexData.ComputeNormals(positions,indices,normals);
  const m=new B.Mesh('gwanak-ridges144',scene),vd=new B.VertexData();
  Object.assign(vd,{positions,indices,normals});vd.applyToMesh(m);
  const vertexSource=`
  precision highp float;
  attribute vec3 position;
  attribute vec3 normal;
  uniform mat4 worldViewProjection;
  uniform vec3 eye;
  uniform vec3 edgeFog;
  varying vec3 tint;
  void main(){
   vec3 delta=position-eye;
   float radius=length(delta.xz);
   float t=clamp(dot(normal,normalize(vec3(-.55,.8,.33)))*.83+.16,0.,1.);
   vec3 forest=mix(vec3(.22,.38,.325),vec3(.44,.605,.439),t);
   float haze=.28+.72*smoothstep(360.,4420.,radius);
   vec3 horizon=vec3(.855,.937,.984);
   vec3 air=mix(horizon,vec3(.416,.695,.902),sqrt(clamp(delta.y/max(length(delta),1.),0.,1.)));
   vec2 offset=position.xz-clamp(position.xz,vec2(-895.,-1637.5),vec2(1195.,1387.5));
   float apron=smoothstep(0.,410.,length(offset));
   float standard=1.-exp(-pow(edgeFog.x*length(delta),2.));
   float fog=mix(.62*smoothstep(85.,2150.,radius),standard,edgeFog.y);
   fog=mix(min(standard,.72),fog,smoothstep(140.,360.,radius));
   float altitude=smoothstep(110.,370.,position.y);
   vec3 baseTone=mix(vec3(.478,.656,.39),vec3(.331,.514,.374),.66*altitude);
   vec3 toe=mix(baseTone*(.80+.26*t),mix(vec3(.77,.88,.929),horizon,edgeFog.y),fog);
   tint=mix(toe,mix(forest,air,haze),apron);
   gl_Position=worldViewProjection*vec4(position,1.);
  }`;
  const fragmentSource='precision mediump float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}';
  const mat=new B.ShaderMaterial('hills144',scene,{vertexSource,fragmentSource},{attributes:['position','normal'],uniforms:['eye','worldViewProjection','edgeFog']});
  mat.backFaceCulling=false;
  mat.onBindObservable.add(()=>{
   const e=mat.getEffect();e.setVector3('eye',scene.activeCamera.globalPosition);
   e.setFloat3('edgeFog',scene.fogMode?scene.fogDensity:0,level===5||!enabled?1:0,0);
  });
  backdrop.material=mat;m.material=mat;m.isPickable=false;m.checkCollisions=false;m.applyFog=false;m.metadata={renderRole99:'sky'};
  m.freezeWorldMatrix();resident.add(m);
  const dome=scene.getMeshByName('sky-dome');if(dome)dome.scaling.setAll(2.16);
 }
 horizon144();
 const ui=document.createElement('section');ui.id='viewDistance98';ui.innerHTML='<label for="distance98">표시 거리 <output id="distanceValue98"></output></label><input id="distance98" type="range" min="1" max="5" step="1"><div class="rangeEnds"><span>가까이</span><span>멀리</span></div><p>가까이 설정하면 먼 풍경을 덜 표시해 성능을 높여요.</p>';document.getElementById('qualitySettings99').before(ui);const slider=ui.querySelector('input'),output=ui.querySelector('output');
 function set(v,persist=true){level=NUSettings.normalize('distance',v);slider.value=level;output.textContent=level+' / 5';slider.setAttribute('aria-valuetext',level+'단계');dirty=true;if(persist)try{localStorage.setItem('3nu.viewDistance',level)}catch{}}slider.oninput=()=>set(slider.value);set(level,false);
 function updateForest(points,p){
  const distance=g=>Math.min(dist(g,points[0]),dist(g,points[1]),dist(g,points[2]));
  for(const g of forestActive)if(level!==5&&distance(g)>p.range+p.retain)forestActive.delete(g);
  for(const g of forest.values())if(!forestActive.has(g)&&(level===5||distance(g)<=p.range+p.prepare))forestActive.add(g);
  const sig=[...forestActive].map(g=>g.key).join(';');if(sig===forestSignature)return;forestSignature=sig;
  for(const g of woodlots)g.n=0;
  for(const tile of forestActive)for(const {group:g,i} of tile.ids){
   g.out.set(g.tm.subarray(i*16,i*16+16),g.n*16);
   if(g.paint)g.paint.set(g.tint.subarray(i*4,i*4+4),g.n*4);
   g.n++;
  }
  forestShown=0;
  for(const {m,out,paint,n} of woodlots){
   if(n){m.thinInstanceSetBuffer('matrix',out,16,false);if(paint)m.thinInstanceSetBuffer('color',paint,4,false)}
   m.thinInstanceCount=n;forestShown+=n;
  }
 }
 function update(now,force=false){if(force)dirty=true;if(!dirty&&(level===5||!enabled)&&!pending.size)return;if(!dirty&&now-last<200)return;const p=player.position,c=camera.position;if(!dirty&&lastPos&&B.Vector3.Distance(p,lastPos)<4&&B.Vector3.Distance(c,lastCamera)<4&&!pending.size)return;
  for(const m of pending)register(m);pending.clear();const policy=profiles[level-1],dt=Math.max(.2,(now-last)/1000),lead=lastPos?p.subtract(lastPos).scale(.6/dt):B.Vector3.Zero();if(lead.length()>policy.lead)lead.normalize().scaleInPlace(policy.lead);const points=[p,c,p.add(lead)],distance=g=>Math.min(dist(g,p),dist(g,c),dist(g,points[2]));lastPos=p.clone();lastCamera=c.clone();last=now;dirty=false;
  if(level===5||!enabled){active.clear();for(const g of groups.values())active.add(g);}else{
   for(const g of active){const r=g.category==='terrain'?Math.max(160,policy.range):policy.range;if(distance(g)>r+policy.retain&&!pinned.has(g))active.delete(g);}
   const reach=Math.max(160,policy.range)+policy.prepare;
   // A building can span many cells in all three searches. The distance
   // already covers the player, the camera and projected motion together.
   const pass=revision+1;
   for(const point of points){
    for(let x=Math.floor((point.x-reach)/cell);x<=Math.floor((point.x+reach)/cell);x++){
     for(let z=Math.floor((point.z-reach)/cell);z<=Math.floor((point.z+reach)/cell);z++){
      const bucket=grid.get(x+','+z);if(!bucket)continue;
      for(const g of bucket){
       if(g.rangePass===pass||active.has(g))continue;
       g.rangePass=pass;
       const r=g.category==='terrain'?Math.max(160,policy.range):policy.range;
       if(distance(g)<=r+policy.prepare)active.add(g);
      }
     }
    }
   }
   for(const g of pinned)active.add(g);
  }
  updateForest(points,enabled?policy:{range:Infinity,prepare:0,retain:0});const selected=new Set([...resident].filter(m=>!m.isDisposed()));for(const g of active)for(const m of g.meshes)if(!m.isDisposed())selected.add(m);
  for(const [source,batch]of batches){const pieces=batch.pieces.filter(m=>selected.has(m));if(pieces.length===batch.pieces.length){for(const m of pieces)selected.delete(m);selected.add(source);}}
  for(const g of woodlots)if(g.n)selected.add(g.m);
  if(level!==5&&enabled)selected.add(backdrop);shown=selected;const list=[...selected];candidates={data:list,length:list.length};revision++;
 }
 scene.getActiveMeshCandidates=()=>candidates;
 scene.onNewMeshAddedObservable.add(m=>{if(!creating&&!m.metadata?.renderProxy99&&!m.isDisposed()){pending.add(m);dirty=true;}});
 scene.onMeshRemovedObservable.add(m=>{resident.delete(m);pending.delete(m);const g=owners.get(m);g?.meshes.delete(m);owners.delete(m);if(g&&!g.meshes.size){groups.delete(g.key);active.delete(g);pinned.delete(g);for(const key of g.cells){const bucket=grid.get(key);bucket?.delete(g);if(!bucket?.size)grid.delete(key);}}if(batches.has(m)){for(const piece of batches.get(m).pieces)piece.dispose();batches.delete(m);}dirty=true;});
 scene.onBeforeRenderObservable.add(()=>{for(const light of scene.lights){const map=light.getShadowGenerator?.()?.getShadowMap?.();if(!map?.renderList)continue;let source=map._sourceCasters123||shadowMaps.get(map);if(!source){source=map.renderList.slice();shadowMaps.set(map,source);}if(map._range99===revision)continue;map._range99=revision;map.renderList=source.flatMap(m=>shown.has(m)?[m]:(batches.get(m)?.pieces||[]).filter(q=>shown.has(q)));}});
 function isMeshShown(m){return shown.has(m)||!!batches.get(m)?.pieces.some(q=>shown.has(q));}
 function allowsHit(m,point){if(!isMeshShown(m))return false;if(!batches.has(m)||shown.has(m))return true;const p=profiles[level-1];return Math.min(B.Vector3.Distance(new B.Vector3(point.x,0,point.z),new B.Vector3(player.position.x,0,player.position.z)),B.Vector3.Distance(new B.Vector3(point.x,0,point.z),new B.Vector3(camera.position.x,0,camera.position.z)))<=p.range+p.retain;}
 function audit(){const counts={buildings:{total:0,shown:0},facilities:{total:0,shown:0},trees:{total:0,shown:0},terrain:{total:0,shown:0}};for(const g of groups.values()){const row=counts[g.category]||counts.facilities;row.total++;if(active.has(g))row.shown++;}for(const row of Object.values(counts))row.excluded=row.total-row.shown;return{level,...profiles[level-1],counts,forest:{total:forestTotal,shown:forestShown,excluded:forestTotal-forestShown},distantRelief:{vertices:backdrop.getTotalVertices(),triangles:backdrop.getTotalIndices()/3,shown:shown.has(backdrop)},groups:groups.size,candidates:candidates.length,totalMeshes:scene.meshes.length,resident:[...resident].map(m=>m.name),partitions:[...batches].map(([m,b])=>({source:m.name,pieces:b.pieces.length})),wideGroups:[...groups.values()].filter(g=>g.category!=='terrain'&&Math.max(g.x1-g.x0,g.z1-g.z0)>192).map(g=>({key:g.key,category:g.category,width:g.x1-g.x0,depth:g.z1-g.z0,active:active.has(g)}))};}
 const api={get level(){return level},set,update,audit,isMeshShown,allowsHit,pin(m){const g=owners.get(m);if(g)pinned.add(g);else resident.add(m);dirty=true;},register(m,role){m.metadata={...m.metadata,renderRole99:role};pending.add(m);dirty=true;},setEnabled(v){enabled=v;dirty=true;}};scene.metadata={...scene.metadata,viewRange99:api};update(performance.now());return api;
}
