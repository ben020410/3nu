/* Exclusive terrain partitions: road boundaries are geometry, never stretched pixels. */
async function buildGround(B,scene,nav,yieldWork=async()=>{}){
 const cached119=useStatic119();
 const [meta,raw,indexRaw]=await Promise.all([fetch('data/ground.json?v=47').then(r=>r.json()),cached119?null:fetch('data/ground.bin?v=150b').then(r=>r.arrayBuffer()),cached119?null:fetch('data/ground-indices.bin?v=47').then(r=>r.arrayBuffer())]);
 const textureSize118=matchMedia('(pointer:coarse)').matches?256:512;
 const materials={};let seed=7123;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const colors={tennisClay81:[197,167,120],tennisTurf81:[113,156,120],tennisApron81:[172,108,86],finishStone45:[211,207,192],finishGrass45:[124,172,103],gateStone44:[211,215,209],gateWater44:[41,62,73],pondWater44:[104,132,111],mint44:[151,191,165],civicPlant42:[124,157,101],civicStone42:[202,204,196],parking41:[108,115,116],parkingLine41:[201,202,191],edging41:[167,170,159],rearPaving:[207,211,210],clay:[193,175,137],courtGreen:[95,137,119],courtApron:[151,116,97],baseballDirt:[190,171,131],infield:[178,155,116],wood:[89,132,84],planting:[99,146,82],soil:[155,137,103],parking:[103,109,107],lawn:[113,170,91],sportApron:[139,175,157],plazaBand:[153,152,143],water:[77,143,147],bank:[126,132,113],track:[161,80,69],turf:[64,116,71],grass:[124,172,103],road:[131,139,146],path:[216,213,203],steps:[207,206,197],plaza:[222,220,211]};
 for(const [kind,rgb]of Object.entries(colors)){await yieldWork();
  const m=new B.StandardMaterial('ground-'+kind,scene),t=new B.DynamicTexture('4m-'+kind,{width:textureSize118,height:textureSize118},scene,true),c=t.getContext(),im=c.createImageData(textureSize118,textureSize118);
  for(let i=0;i<im.data.length;i+=4){const noise=(random()-.5)*(kind==='grass'?6:3);for(let k=0;k<3;k++)im.data[i+k]=rgb[k]+noise;im.data[i+3]=255}c.putImageData(im,0,0);c.save();c.scale(textureSize118/512,textureSize118/512);
  if(kind==='civicStone42'||kind==='gateStone44'||kind==='finishStone45'){c.strokeStyle='rgba(100,108,100,.12)';c.lineWidth=1;for(let y=0;y<=512;y+=128){c.beginPath();c.moveTo(0,y);c.lineTo(512,y);c.moveTo(y,0);c.lineTo(y,512);c.stroke();}}if(kind==='path'||kind==='plaza'||kind==='rearPaving'){c.strokeStyle='rgba(110,106,95,.10)';c.lineWidth=1.5;for(let y=0;y<=512;y+=64){c.beginPath();c.moveTo(0,y);c.lineTo(512,y);c.stroke();for(let x=(y%128?32:0);x<=512;x+=64){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+64);c.stroke()}}}
  if(kind==='pondWater44'){c.strokeStyle='rgba(213,230,210,.09)';c.lineWidth=1;for(let j=0;j<38;j++){const x=(j*83)%512,y=(j*47)%512;c.beginPath();c.ellipse(x,y,10+j%7,1.1,0,0,Math.PI*1.45);c.stroke();}}
  c.restore();t.update();t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;m.diffuseTexture=t;m.specularColor=kind.toLowerCase().includes('water')?new B.Color3(.45,.5,.48):B.Color3.Black();if(kind.toLowerCase().includes('water'))m.specularPower=96;materials[kind]=m;
 }

 materials.plaza89=Plaza89.material(B,scene);materials.plaza88=Plaza88.material(B,scene);materials.field87=Field87.material(B,scene);materials.brick84=Brick84.material(B,scene);
 // Use a single world-aligned brick texture across both paths and the forecourt.
 for (const [name, color] of [
   ['artsDrive139', new B.Color3(.565, .555, .535)],
   ['artsWalk139', new B.Color3(1, 1, 1)]
 ]) {
   const finish = new B.StandardMaterial(name, scene);
   finish.diffuseTexture = materials.brick84.diffuseTexture;
   finish.diffuseColor = color;
   finish.specularColor = B.Color3.Black();
   materials[name] = finish;
 }
 Object.assign(materials,Plazas72.materials(B,scene));materials.red90=materials.plazaWood72;materials.redGravel90=Red90.gravel(B,scene);materials.waterfallWater73=Waterfall73.material(B,scene);
 if(nav.acro39){materials.acroStone39=Acro39.material(B,scene,'paving');materials.acroLawn39=Acro39.material(B,scene,'lawn');}
 // BUILD23 close designed grade boundaries with retaining faces, never a second paving deck.
 // Adjacent walking edges at equal height create no wall. Side banks retain their elevation.
 const inside23=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};
 const ground23=(x,z)=>{for(const q of nav.designGround23||[])if(inside23(x,z,q.outer)&&!(q.holes||[]).some(h=>inside23(x,z,h)))return q.groundY;const [x0,z0,x1,z1]=nav.bounds,n=nav.terrain.n,h=nav.terrain.values,u=(x-x0)/(x1-x0)*(n-1),v=(z-z0)/(z1-z0)*(n-1),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,A=h[j*n+i],C=h[(j+1)*n+i],B=h[j*n+i+1],D=h[(j+1)*n+i+1];return a+b<=1?A+a*(B-A)+b*(C-A):D+(1-a)*(C-D)+(1-b)*(B-D);};
 const walls23=[];
 for(const q of nav.designGround23||[])for(const ring of [q.outer,...q.holes||[]])for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),count=Math.ceil(len/1.5);if(!len)continue;
  let nx=dz/len,nz=-dx/len;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(inside23(mx+nx*.04,mz+nz*.04,q.outer)&&!(q.holes||[]).some(h=>inside23(mx+nx*.04,mz+nz*.04,h))){nx=-nx;nz=-nz;}
  for(let k=0;k<count;k++){const p=[a[0]+dx*k/count,a[1]+dz*k/count],r=[a[0]+dx*(k+1)/count,a[1]+dz*(k+1)/count],h0=ground23(p[0]+nx*.03,p[1]+nz*.03),h1=ground23(r[0]+nx*.03,r[1]+nz*.03),hi=q.groundY;if(Math.max(Math.abs(hi-h0),Math.abs(hi-h1))<.05)continue;walls23.push(p[0],hi,p[1],r[0],hi,r[1],r[0],h1,r[1],p[0],hi,p[1],r[0],h1,r[1],p[0],h0,p[1]);}
 }
 if(walls23.length){const mesh=new B.Mesh('rear23-retaining-grade-faces',scene),vd=new B.VertexData();vd.positions=walls23;vd.indices=Array.from({length:walls23.length/3},(_,i)=>i);vd.normals=[];B.VertexData.ComputeNormals(vd.positions,vd.indices,vd.normals);vd.applyToMesh(mesh);const m=new B.StandardMaterial('rear23-retaining-stone',scene);m.diffuseColor=B.Color3.FromHexString('#a5aaa1');m.backFaceCulling=false;mesh.material=m;mesh.isPickable=false;mesh.receiveShadows=true;}
 // BUILD28 vertical boundary faces close the partitioned solid ground. No extra top faces.
 if(nav.precinct29?.gradeFaces?.length){const mesh=new B.Mesh('precinct29-grade-boundaries',scene),vd=new B.VertexData();vd.positions=nav.precinct29.gradeFaces;vd.indices=Array.from({length:vd.positions.length/3},(_,i)=>i);vd.normals=[];B.VertexData.ComputeNormals(vd.positions,vd.indices,vd.normals);vd.applyToMesh(mesh);const m=new B.StandardMaterial('precinct29-grade-stone',scene);m.diffuseColor=B.Color3.FromHexString('#bdc0b8');m.specularColor=B.Color3.Black();m.backFaceCulling=false;mesh.material=m;mesh.isPickable=false;mesh.receiveShadows=true;}
 materials.finishStone43=materials.civicStone42;materials.finishGrass43=materials.grass;materials.civicPlant42=materials.grass;materials.acroStone43=materials.acroStone39;materials.acroGrass43=materials.acroLawn39;
 if(cached119){await loadStaticGround119(B,scene,yieldWork,nav);}else{
 const firstTerrain150=scene.meshes.length;
 const all=new Float32Array(raw),allIndices=new Uint32Array(indexRaw),outdoorTiles=new Set();
 for(const part of meta.chunks){await yieldWork();
 const tile=part.x+'-'+part.z;
 if(!outdoorTiles.has(tile)){Repair85.buildOutdoorGround(B,scene,materials,tile);outdoorTiles.add(tile);}
 const pos=all.slice(part.offset,part.offset+part.count*3),indices=allIndices.slice(part.indexOffset,part.indexOffset+part.indexCount),_unused=0;if(part.x===240&&part.z===240){
  for(let j=0;j<pos.length;j+=3)pos[j+1]=Seodang147.grade(pos[j],pos[j+2],pos[j+1],true);
 }
 if(!part.baked46&&!part.kind.startsWith('acro')&&!part.kind.startsWith('finish'))Library37.reshapeGround(nav.library17,pos,indices);for(const original0 of Library37.partitionGround(nav.library17,pos,indices,part.kind))for(const original of Surface74.partition(original0.pos,original0.indices,original0.kind))for(const waterPiece of Waterfall73.partition(original.pos,original.indices,original.kind))for(const pp81 of Plazas72.partition(waterPiece.pos,waterPiece.indices,waterPiece.kind))for(const old84 of Tennis81.partition(pp81.pos,pp81.indices,pp81.kind))for(const piece84 of Brick84.partition(old84.pos,old84.indices,old84.kind))for(const piece85 of Repair85.partition(piece84.pos,piece84.indices,piece84.kind))for(const piece86 of Remove86.partition(piece85.pos,piece85.indices,piece85.kind))for(const piece87 of Field87.partition(piece86.pos,piece86.indices,piece86.kind))for(const removed88 of Remove88.partition(piece87.pos,piece87.indices,piece87.kind))for(const piece88 of Plaza88.partition(removed88.pos,removed88.indices,removed88.kind))for(const piece89 of Plaza89.partition(piece88.pos,piece88.indices,piece88.kind))for(const piece90 of Red90.partition(piece89.pos,piece89.indices,piece89.kind))for(const originalEnd of Surface74.plazaFinish(piece90.pos,piece90.indices,piece90.kind))for(const finished of Surface74.terminalFinish(originalEnd.pos,originalEnd.indices,originalEnd.kind)){const piece={...old84,...piece90,...finished};if(piece90.kind==='red90')piece.labelSurfaceId49='place-red';if(piece90.kind==='plaza89')piece.labelSurfaceId49='place-justice';if(piece90.kind==='plaza88')piece.labelSurfaceId49='place-liberation';const {kind}=piece,{pos,indices}=Arts78.partition(piece.pos,piece.indices,kind),norm=[],uv=[];if(!indices.length)continue;for(let i=0;i<pos.length;i+=3){if(kind==='plaza88'){uv.push(...Plaza88.uv(pos[i],pos[i+2]));}else if(kind.startsWith('acro')){const q=Acro39.local(nav.library17,pos[i],pos[i+2]);uv.push(q[0]/4,q[1]/4);}else uv.push(...Plazas72.uv(kind,pos[i],pos[i+2]));}B.VertexData.ComputeNormals(pos,indices,norm);if(kind.endsWith('43')||kind.endsWith('45'))for(let i=0;i<pos.length;i+=3){const k=[pos[i],pos[i+1],pos[i+2]].map(x=>Math.round(x*10000)).join(','),n=(kind.endsWith('45')?nav.humanities45:nav.finish43).normals.get(k);if(n){norm[i]=n[0];norm[i+1]=n[1];norm[i+2]=n[2];}}const vd=new B.VertexData();vd.positions=pos;vd.indices=indices;vd.normals=norm;vd.uvs=uv;const mesh=new B.Mesh(`terrain-${part.x}-${part.z}-${part.kind}`,scene);vd.applyToMesh(mesh);mesh.material=materials[kind];mesh.isPickable=!!piece.labelSurfaceId49;if(piece.labelSurfaceId49)mesh.metadata={labelSurfaceId49:piece.labelSurfaceId49,plaza72:true};mesh.freezeWorldMatrix();}}
 continuousGround150(scene.meshes.slice(firstTerrain150));
 }
 Repair85.buildGround(B,scene,materials);
 return meta;
}

// A surface split for materials, tile boundaries or clipping can have many
// independent vertices at the same point. Average top faces by projected
// area across those cuts. Never share a floor with a riser or another deck.
function continuousGround150(meshes){
 const surface=/^ground-(grass|wood|soil|planting|road|path|parking|plaza)$/;
 const parts=meshes.filter(m=>m.name.startsWith('terrain-')&&!m.name.includes('-steps132-')&&surface.test(m.material?.name));
 // Open addressing keeps the working set bounded. Store millimetre coordinates
 // separately from the sums so a hash collision cannot join two positions.
 const size=1<<21,mask=size-1,keys=new Float64Array(size),elevation=new Int32Array(size);
 const sums=new Float32Array(size*3);
 let used=0;
 function slot(p,i){
  const x=Math.round(Math.fround(p[i])*1000),y=Math.round(Math.fround(p[i+1])*1000),z=Math.round(Math.fround(p[i+2])*1000);
  const key=(x+1500000)*4000000+z+2000000;
  let h=(Math.imul(x,73856093)^Math.imul(z,19349663)^Math.imul(y,83492791))&mask;
  while(keys[h]!==0&&(keys[h]!==key||elevation[h]!==y))h=(h+1)&mask;
  if(!keys[h]){
   if(++used>=size*.86)throw Error('Terrain normal table capacity');
   keys[h]=key;elevation[h]=y;
  }
  return 3*h;
 }
 function add(i,x,y,z){sums[i]+=x;sums[i+1]+=y;sums[i+2]+=z}
 for(const mesh of parts){
  const p=mesh.getVerticesData('position'),ix=mesh.getIndices(),ref=new Uint32Array(p.length/3);
  for(let i=0;i<ref.length;i++)ref[i]=slot(p,3*i);
  for(let i=0;i<ix.length;i+=3){
   const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
   const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2];
   const vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
   const x=uz*vy-uy*vz,y=ux*vz-uz*vx,z=uy*vx-ux*vy;
   if(Math.abs(y)<1e-6||x*x+z*z>y*y*1.45)continue;
   const scale=Math.sign(y)*Math.min(1,8/Math.abs(y));
   for(let k=i;k<i+3;k++)add(ref[ix[k]],x*scale,y*scale,z*scale);
  }
 }
 for(const mesh of parts){
  const p=mesh.getVerticesData('position'),n=mesh.getVerticesData('normal');
  const target=new Float32Array(n);
  for(let i=0;i<p.length;i+=3){
   const k=slot(p,i),x=sums[k],y=sums[k+1],z=sums[k+2];
   if(y<1e-5||n[i+1]<.45)continue;
   const r=1/Math.sqrt(x*x+y*y+z*z);
   target[i]=x*r;target[i+1]=y*r;target[i+2]=z*r;
  }
  mesh.setVerticesData('normal',target,false);
 }
}
