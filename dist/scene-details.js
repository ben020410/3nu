/* Photo-informed landmarks; generic facades elsewhere. No downloaded imagery is shipped. */
window.addCampusDetails=function(B,scene,data,nav,height){
 const V=(x,y,z)=>new B.Vector3(x,y,z),make=(name,color)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=B.Color3.Black();return m;};
 const mats={};for(const kind of ['campus','library','kwanjeong','urban']){const tex=new B.DynamicTexture('facade-'+kind,{width:256,height:256},scene,true),c=tex.getContext();c.fillStyle=kind==='kwanjeong'?'#b6a47e':kind==='library'?'#b8b3a1':kind==='urban'?'#987f72':'#e0dcd2';c.fillRect(0,0,256,256);if(kind==='kwanjeong'){for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y*3)%5<2?'#718b90':(x+y)%3?'#c9b588':'#8b8876';c.fillRect(x*32+1,y*32+1,30,30)}}else{c.fillStyle='#d8d2bf';c.fillRect(0,8,256,20);c.fillRect(0,218,256,15);for(let i=0;i<4;i++){c.fillStyle='#bdc9c9';c.fillRect(i*64+9,66,49,106);c.fillStyle='#86acbe';c.fillRect(i*64+13,70,41,98);c.fillStyle='#d6d6ce';c.fillRect(i*64+32,70,3,98)}c.fillStyle='#8d9282';c.fillRect(0,238,256,6)}tex.update();tex.anisotropicFilteringLevel=8;tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;const mat=make(kind+'-facade','#ffffff');mat.diffuseTexture=tex;mat.backFaceCulling=false;mat.zOffset=-1;mats[kind]=mat;}
 const groups={};for(const b of data.renderBuildings||data.buildings){if(Exteriors150.plain.has(b.id)||b.facade53||b.utilityHeight14||b.structure13||b.landmarkOnly||b.reviewModel||b.model||b.clusterProfile||b.engineering||b.officialProfile)continue;const kind=b.urban?'urban':b.id==='329398175'?'kwanjeong':b.id==='148286730'?'library':'campus',key=kind+':'+Math.floor(b.center[0]/200)+':'+Math.floor(b.center[1]/200);if(!groups[key])groups[key]={kind,pos:[],ind:[],uv:[]};const g=groups[key],top=b.top;
 // The generic shell extends below the street. Mapping its whole height to
 // the windows buried the sills and cut the end lights at every corner.
 // Leave the foundation plain and fit an integer number of bays per edge.
 const base=Number.isFinite(b.h)&&b.h>0?Math.max(b.base,top-b.h):b.base;
 for(let i=0;i<b.p.length;i++){const a=b.p[i],d=b.p[(i+1)%b.p.length],dx=d[0]-a[0],dz=d[1]-a[1],length=Math.hypot(dx,dz);if(length<1)continue;
 const bays=Math.round(length/3);
 if(!bays)continue;
 const k=g.pos.length/3;g.pos.push(a[0],base,a[1],d[0],base,d[1],d[0],top,d[1],a[0],top,a[1]);const area=b.p.reduce((a,q,i)=>a+q[0]*b.p[(i+1)%b.p.length][1]-b.p[(i+1)%b.p.length][0]*q[1],0);g.ind.push(...(area<0?[k,k+2,k+1,k,k+3,k+2]:[k,k+1,k+2,k,k+2,k+3]));const u=kind==='kwanjeong'?Math.max(1,Math.round(length))/8:bays/4;
 const floors=Math.max(1,Math.round(b.levels||b.h/3.8));
 g.uv.push(0,0,u,0,u,floors,0,floors);}}
 for(const[key,g]of Object.entries(groups)){const m=new B.Mesh('facade-'+key,scene),vd=new B.VertexData(),norm=[];B.VertexData.ComputeNormals(g.pos,g.ind,norm);vd.positions=g.pos;vd.indices=g.ind;vd.normals=norm;vd.uvs=g.uv;vd.applyToMesh(m);m.material=mats[g.kind];m.isPickable=false;m.freezeWorldMatrix();}
 buildGatePlaza(B,scene,nav,height);
 // Instanced landscaping is decorative and kept clear of the walk network and buildings.
 // Place each branch and its leaf mass together. The local XZ unit is the
 // existing clearance ellipse; Y is the height of the tree before foliage.
 const woodMat=make('woodland144','#ffffff'),stands=[];
 const treePositions=[...(nav.trees||[])],annexCrowns=[],world=window.campusWorld;
 let seed=1329;
 function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 function fraction(i){const n=Math.sin(i*73.71+11.3)*43758.5453;return n-Math.floor(n)}
 // Zelkova spreading off a high fork, rounded deciduous groups, narrow ginkgo
 // and broken evergreen tiers. Branch layout and colour are fixed per grove.
 for(const [id,shape,base] of [
  ['zelkova',0,[.393,.596,.26]],['ash',1,[.32,.546,.27]],
  ['oak',2,[.304,.505,.244]],['ginkgo',3,[.455,.629,.276]],
  ['pine',4,[.268,.486,.291]],['maple',5,[.426,.577,.233]],
  ['hornbeam',6,[.324,.557,.314]],['red-pine',7,[.275,.482,.27]]
 ]){
  const pos=[],norm=[],colors=[],ix=[],m=new B.Mesh('woodland144-'+id,scene);
  let seq=120+shape*137;
  const rng=()=>fraction(++seq);
  function point(x,y,z,nx,ny,nz,tone,gain){
   const n=Math.hypot(nx,ny,nz)||1;
   pos.push(x,y,z);norm.push(nx/n,ny/n,nz/n);colors.push(tone[0]*gain,tone[1]*gain,tone[2]*gain,1);
  }
  const bark=shape===7?[.524,.34,.234]:[.435,.346,.266];
  function shoot(a,b,r0,r1,sides=3){
   const offset=pos.length/3;
   for(const [o,rad] of [[a,r0],[b,r1]])for(let i=0;i<sides;i++){
    const phi=i*2*Math.PI/sides+.4,u=Math.cos(phi),v=Math.sin(phi);
    point(o[0]+rad*u,o[1],o[2]+rad*v,u,.08,v,bark,.78+.35*o[1]);
   }
   for(let i=0;i<sides;i++){
    const a=offset+i,b=offset+(i+1)%sides;ix.push(a,b,b+sides,a,b+sides,a+sides);
   }
  }
  function spray(o,rx,ry,rz,light,sides){
   // Lower leaves are shaded by the branches above. Unequal ring heights
   // leave scalloped outlines instead of identical circular skirts.
   const start=pos.length/3,rot=rng()*6.283;
   const [x,y,z]=o,lean=(rng()-.5)*.35;
   function leaf(dx,dy,dz){
    let X=x+rx*(dx+lean*dy),Y=y+ry*dy,Z=z+rz*dz;
    const l=Math.hypot(X,Z,(Y-.80)/.465);
    if(l>.998){X*=.998/l;Y=.80+(Y-.80)*.998/l;Z*=.998/l}
    const lightness=light*(.966+.206*dy+.07*(rng()-.5)+.152*(Y-.72));
    point(X,Y,Z,dx*.73,dy+.43,dz*.73,base,lightness);
   }
   leaf(-.06,-.74,.035);
   for(let row=0;row<3;row++)for(let i=0;i<sides;i++){
    const t=rot+(i+[.19,0,.26][row])*Math.PI*2/sides;
    const radius=[.75,1.03,.73][row]*(.87+rng()*.20);
    leaf(radius*Math.cos(t),[-.466,.015,.511][row]+.224*(rng()-.5),radius*Math.sin(t));
   }
   leaf(.06,.766,-.14);
   for(let i=0;i<sides;i++){
    const a=start+1+i,b=start+1+(i+1)%sides,c=a+sides,d=b+sides;
    ix.push(start,b,a,a,b,c,b,d,c,c,d,c+sides,d,d+sides,c+sides,c+sides,d+sides,start+1+sides*3);
   }
  }
  // Each row specifies a whorl: number, spread, elevation, width, depth,
  // phase. Multiple branch orders grow from different sections of the stem.
  const patterns=[
   [[4,.52,.765,.48,.253,.2],[3,.282,.96,.46,.261,1.04]],
   [[3,.447,.658,.408,.251,.81],[3,.345,.882,.45,.257,1.75],[1,.08,1.063,.35,.20,.25]],
   [[4,.471,.69,.475,.309,1.3],[3,.26,.925,.52,.34,.52]],
   [[3,.295,.62,.338,.238,.12],[3,.308,.862,.305,.237,1.01],[1,.101,1.015,.359,.254,2.1]],
   [[3,.358,.597,.435,.182,.1],[3,.264,.801,.395,.197,.95],[1,.07,.97,.402,.237,1.99]],
   [[3,.476,.699,.46,.234,1.75],[2,.342,.855,.492,.239,.43],[1,.12,.998,.439,.22,.18]],
   [[3,.385,.62,.416,.263,2.4],[3,.34,.86,.397,.287,.83],[1,.087,1.033,.361,.24,1.68]],
   [[2,.499,.692,.391,.148,1.4],[3,.42,.875,.477,.18,.22],[2,.228,1.012,.41,.187,2.43]]
  ];
  const lean=(shape===7?.16:shape===5?-.112:.066),fork=[lean*.47,.295+(.07*rng()),-.024],axis=[lean,.67,.032];
  shoot([0,-.031,0],fork,.052,.036,5);shoot(fork,axis,.037,.022,4);
  for(const [count,spread,y,r,h,phase] of patterns[shape])for(let j=0;j<count;j++){
   const phi=phase+j*Math.PI*2/count+.25*(rng()-.5);
   const length=spread*(.9+.21*rng()),height=y+(rng()-.5)*(count===1?.02:.113);
   const center=[lean+Math.cos(phi)*length,height,Math.sin(phi)*length];
   const t=Math.min(.97,Math.max(.015,(height-.655)*2.4));
   const start=fork.map((q,k)=>q*(1-t)+axis[k]*t);
   const tip=[center[0]*.88,height-.018,center[2]*.88];
   shoot(start,tip,.021,.009);
   const size=1.059+.13*rng();
   spray(center,r*size,h*(1.155+.135*rng()),r*(1.006+.19*rng()),.94+.143*rng(),(j+shape)%3?5:6);
  }
  const v=new B.VertexData();Object.assign(v,{positions:pos,indices:ix,normals:norm,colors});v.applyToMesh(m);
  m.material=woodMat;m.isPickable=false;m.checkCollisions=false;
  m.metadata={forest144:true};stands.push({mesh:m,matrices:[],tones:[],lobes:patterns[shape].reduce((a,r)=>a+r[0],0)});
 }
 const roadGrid27=new Map(),cell27=40;for(const r of nav.roads)for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],pad=r.width/2+3;for(let x=Math.floor((Math.min(a[0],b[0])-pad)/cell27);x<=Math.floor((Math.max(a[0],b[0])+pad)/cell27);x++)for(let z=Math.floor((Math.min(a[1],b[1])-pad)/cell27);z<=Math.floor((Math.max(a[1],b[1])+pad)/cell27);z++){const k=x+','+z;if(!roadGrid27.has(k))roadGrid27.set(k,[]);roadGrid27.get(k).push({a,b,width:r.width});}}const roadClear27=(x,z)=>!(roadGrid27.get(Math.floor(x/cell27)+','+Math.floor(z/cell27))||[]).some(r=>WalkCore.segment(x,z,r.a,r.b).d<r.width/2+2.2);
 // Low, discontinuous groups only within existing mapped groves. Each crown
 // fits under an existing tree and the four extrema stay on the wood surface.
 function understory144(){
  const index=new Map(),clusters=new Map(),key=(x,z)=>Math.floor(x/48)+','+Math.floor(z/48);
  for(const patch of nav.surfaces||[]){
   if(patch.kind!=='wood'||!patch.outer?.length)continue;
   let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
   for(const [x,z] of patch.outer){l=Math.min(l,x);t=Math.min(t,z);r=Math.max(r,x);b=Math.max(b,z)}
   for(let a=Math.floor(l/48);a<=Math.floor(r/48);a++)for(let j=Math.floor(t/48);j<=Math.floor(b/48);j++){
    const id=a+','+j;if(!index.has(id))index.set(id,[]);index.get(id).push(patch);
   }
  }
  const seed=B.VertexData.CreateIcoSphere({radius:1,subdivisions:1,flat:false});
  let clumps=0,bushes=0;
  function add(x,y,z,i){
   // Randomness is isolated from tree placement. Thin away whole groups,
   // keeping the glades and the existing sightlines through the forest.
   const wave=Math.sin(x*.11+z*.046)+Math.sin(z*.074-x*.025);
   if(wave<-.68||Math.sin(i*38.3)<-.36)return;
   // Distant forest interiors are already hidden by the canopy.
   const list=index.get(key(x,z));if(!list)return;
   const gx=Math.floor(x/cell27),gz=Math.floor(z/cell27);
   let near=false;
   for(let u=gx-1;!near&&u<=gx+1;u++)for(let v=gz-1;!near&&v<=gz+1;v++){
    const segments=roadGrid27.get(u+','+v);
    if(segments)near=segments.some(r=>WalkCore.segment(x,z,r.a,r.b).d<=44+r.width/2);
   }
   if(!near)return;
   const wood=list.find(g=>WalkCore.inside(x,z,g.outer)&&!g.holes?.some(h=>WalkCore.inside(x,z,h)));
   if(!wood)return;
   for(const [a,b] of [[2.1,0],[-2.1,0],[0,2.1],[0,-2.1]])
    if(!WalkCore.inside(x+a,z+b,wood.outer)||wood.holes?.some(h=>WalkCore.inside(x+a,z+b,h)))return;
   const a=i*59.42,count=wave>.94?4:3;
   const id=Math.floor(x/212)+','+Math.floor(z/212);
   let first=true;
   for(let j=0;j<count;j++){
    const t=a+j*1.64,r=j===0?.42:1.08,px=x+Math.cos(t)*r,pz=z+Math.sin(t)*r;
    const base=height(px,pz),sz=.74+.18*Math.cos(i-j*7.1),sy=.52+.19*Math.sin(i+j*2.2)+(j===0?.34+.16*Math.sin(a):0);
    if(Math.abs(base-y)>.37||!roadClear27(px,pz)||Math.abs(base-height(px+.65,pz))>.24||Math.abs(base-height(px,pz+.65))>.24)continue;
    if(!clusters.has(id))clusters.set(id,{positions:[],indices:[],normals:[],colors:[]});
    const m=clusters.get(id),k=m.positions.length/3;
    const warm=.5+.5*Math.cos(t*.2),shade=.99+.12*Math.sin(i*.63-j*.67);
    for(let h=0;h<seed.positions.length;h+=3){
     const nx=seed.positions[h],ny=seed.positions[h+1],nz=seed.positions[h+2],v=shade*(.91+.22*ny);
     m.positions.push(px+nx*sz*1.13,base+.29*sy+ny*sy,pz+nz*sz);
     m.normals.push(nx,ny,nz);m.colors.push(v*(.315+.105*warm),v*(.585+.052*warm),v*(.355-.072*warm),1);
    }
    for(const a of seed.indices)m.indices.push(k+a);
    if(first){first=false;clumps++}bushes++;
   }
  }
  function finish(){
   if(!clusters.size)return;
   const mat=make('wood-understory144','#ffffff');
   for(const [id,d] of clusters){
    const m=new B.Mesh('wood-edge144-'+id,scene),v=new B.VertexData();
    Object.assign(v,d);v.applyToMesh(m);m.material=mat;m.metadata={renderGroup99:'wood-edge144-'+id};
    m.isPickable=false;m.checkCollisions=false;m.freezeWorldMatrix();
   }
   scene.metadata={...scene.metadata,understory144:{clumps,bushes,batches:clusters.size}};
  }
  return {add,finish};
 }
 const grove144=understory144();
 const planting=Library38.protectTrees(nav,Landscape36.prepare(nav));const stride=matchMedia('(pointer:coarse)').matches?3:1;
 for(let i=0;i<treePositions.length;i++){
  const [x,z,scale]=treePositions[i];
  if(!roadClear27(x,z)||(nav.acro39?nav.acro39.forestBlocked38[i]:world.blocked(x,z,3))||x>-340&&x<-280&&z>748&&z<862)continue;
  // Consume the same six random values as BUILD35 before any new exclusion.
  // Removing one interfering tree must not resize/recolour the remaining forest.
  if(i%stride){for(let j=0;j<6;j++)random();continue}
  const h=(6+scale*2.5)*(.85+random()*.3),y=height(x,z),sx=h*(.38+random()*.2),sy=h*(.46+random()*.22),sz=h*(.38+random()*.2),yaw=random()*6.28,rr=random();
  const hit41=Finish41.treeHit(nav.finish41,x,z,Math.max(sx,sz));
  const hit42=Engineering40.treeHit(nav.civic42,x,z,Math.max(sx,sz),y+h*.8-sy,y+h*.8+sy);
  const hit40=Engineering40.treeHit(nav.engineering40,x,z,Math.max(sx,sz),y+h*.8-sy,y+h*.8+sy);
  const shape=Landscape36.describeTree(x,y,z,h,sx,sy,sz,yaw),hit=Landscape36.interferes(planting,shape);planting.stats.candidates++;
  if(Waterfall73.treeHit(x,z)||Arts78.treeHit(x,z,Math.max(sx,sz))||hit42||hit41||hit40||hit||(nav.acro39&&Acro39.ground(nav.library17,x,z)!==null)){planting.stats.removed++;planting.stats.removedTrees.push({index:i,x,z,height:h,reason:hit42?'civic42 building/rail crown clearance':hit41?'finish41 paved/parking crown clearance':hit40?'engineering40 facade/entrance crown clearance':hit||'acro39 scoped landscape replacement'});continue;}planting.stats.kept++;
  // Preserve random draws and the surrounding canopy, clear the new trail only.
  if(x>295&&x<379&&z> -660&&z< -559){
   const trail=WalkCore.passages147.find(p=>p.a===7439).points;
   if(trail.some((q,j)=>j&&WalkCore.segment(x,z,trail[j-1],q).d<2.5))continue;
  }
  grove144.add(x,y,z,i);
  // Per-tree tones remain stable as the view streams in and out.
  const warm=(Math.sin(i*41.21)+1)*.5;
  // Broad colonies with mixed edges. The same coordinate has the same habit
  // on a phone even when the coarse pointer budget keeps only every third tree.
  const patch=Math.sin(.028*x+.011*z)+.79*Math.sin(.024*z-.009*x)+.36*Math.sin((x-z)*.053);
  const pick=fraction(i*43+7),origin=fraction(i*31+4);
  const family=patch>.92?[4,7,4,6,2,7,1,4]:patch<-.76?[0,0,1,2,0,6,5,1]:[0,1,2,3,5,6,2,7];
  // Keep the dish visible between the two trees outside the observatory.
  const openHabit=x===266.02&&z===-500.79?7:x===269.31&&z===-487.85?0:null;
  const stand=stands[openHabit??family[Math.floor(8*pick)]];
  const size=.83+.168*origin,spread=.946+.052*fraction(i+3),light=.90+.172*rr;
  const mat=B.Matrix.Compose(V(sx*size*spread,h*size,sz*size*spread),B.Quaternion.RotationYawPitchRoll(yaw,0,0),V(x,y,z));
  stand.matrices.push(...mat.asArray());
  stand.tones.push(light*(.963+.145*warm),light,light*(1.11-.21*warm),1);
  if(x===27.62&&z===-60.16)annexCrowns.push({matrix:mat,inverse:B.Matrix.Invert(mat),mesh:stand.mesh});
 }
 // The two lines of street trees share existing thin-instance batches.
 // Use separate deterministic variation so the campus forest is unchanged.
 if(nav.ring33?.route){
  const road=RingRoad33.alignment(nav.ring33.route,true);
  for(const sign of [-1,1])for(let i=0;i<15;i++){
   const s=1331+i*7.75+sign*1.2;
   if(sign>0&&Math.abs(s-1360)<5||sign<0&&s>1420)continue;
   const {x,z}=road.at(s,sign*(10.1+.68*Math.sin(i*2.4)));
   if(world.blocked(x,z,1.2)||treePositions.some(t=>Math.hypot(t[0]-x,t[1]-z)<3.25))continue;
   const h=7.6+fraction(i*29+sign)*2.8,w=h*(.47+.06*Math.sin(i));
   const stand=stands[[0,1,2,6][(i+sign+4)%4]];
   const m=B.Matrix.Compose(V(w,h,w*.94),B.Quaternion.RotationYawPitchRoll(i*1.7,0,0),V(x,height(x,z),z));
   stand.matrices.push(...m.asArray());stand.tones.push(.98,1,.94,1);
  }
 }
 // A few occupied bays make the difference between parking and a travel
 // lane visible at eye level. One vertex-colour batch for the whole block.
 if(nav.ring33?.route){
  const road=RingRoad33.alignment(nav.ring33.route,true),pos=[],ix=[],colors=[],cars=[];
  const glass='#344c5c',rubber='#27333c',lamp='#f7edd0';
  for(const [s,side,paint,suv] of [
   [1335.3,1,'#c7d1d7',0],[1342,-1,'#e5e8e7',1],[1348.6,1,'#435977',0],
   [1369.2,-1,'#e8e8df',0],[1375.6,1,'#a54e42',1],[1382,-1,'#48565e',0],
   [1394.8,1,'#e3e2da',0],[1401.3,-1,'#c3ced4',1],[1421.3,1,'#788e9c',0],
   [1428,-1,'#485975',0],[1434.7,1,'#ecebe4',1]
  ]){
   const {x,z,tx,tz}=road.at(s,side*4.78),dx=-tx*side,dz=-tz*side;
   const y=height(x,z),grade=(height(x+dx*2,z+dz*2)-height(x-dx*2,z-dz*2))/4;
   cars.push({x,z,dx,dz,y});
   const point=([u,h,v])=>[x+v*dx-u*dz,y+h+grade*v,z+v*dz+u*dx];
   function face(c,...ps){
    const a=pos.length/3,col=B.Color3.FromHexString(c);
    for(const p of ps){pos.push(...point(p));colors.push(col.r,col.g,col.b,1)}
    for(let i=2;i<ps.length;i++)ix.push(a,a+i,a+i-1);
   }
   function section(w,h,a,b,r=.12){
    return [[-w+r,h,a],[w-r,h,a],[w,h,a+r],[w,h,b-r],[w-r,h,b],[-w+r,h,b],[-w,h,b-r],[-w,h,a+r]];
   }
   function band(lo,hi,c){for(let j=0;j<8;j++){const k=(j+1)%8;face(c,lo[j],lo[k],hi[k],hi[j])}}
   const h=suv?1.56:1.36,belt=suv?.92:.84;
   const base=section(.81,.20,-2.12,2.12),body=section(.87,.36,-2.17,2.17),hood=section(.84,belt,-2.11,2.05);
   band(base,body,rubber);band(body,hood,paint);face(paint,...hood);
   const cabin=section(.81,belt,suv?-2:-1.65,1.25),roof=section(.67,h,suv?-1.76:-1.08,.53);
   band(cabin,roof,glass);band(roof,section(.66,h+.065,suv?-1.74:-1.06,.5),paint);
   face(paint,...section(.66,h+.065,suv?-1.74:-1.06,.5));
   for(const sign of [-1,1]){
    const panel=(c,v,hh,w,t)=>face(c,[sign*(w-.33),hh,v],[sign*w,hh,v],[sign*w,hh+t,v],[sign*(w-.33),hh+t,v]);
    panel('#b84339',-2.175,.55,.70,.16);panel(lamp,2.178,.55,.69,.13);
    face(rubber,[sign*.82,belt,-.27],[sign*.82,belt,-.18],[sign*.68,h,-.18],[sign*.68,h,-.27]);
    for(const axle of [-1.38,1.38]){
     const disc=(u,r)=>Array.from({length:10},(_,j)=>[u*sign,.31+r*Math.sin(j*Math.PI/5),axle+r*Math.cos(j*Math.PI/5)]);
     const a=disc(.73,.31),b=disc(.885,.31);
     for(let j=0;j<10;j++){const k=(j+1)%10;face(rubber,a[j],a[k],b[k],b[j])}
     face(rubber,...b);face('#a1afb5',...disc(.894,.175));
    }
   }
  }
  const m=new B.Mesh('research-parking',scene),v=new B.VertexData(),norm=[];
  B.VertexData.ComputeNormals(pos,ix,norm);Object.assign(v,{positions:pos,indices:ix,normals:norm,colors});v.applyToMesh(m);
  m.material=make('research-car-paint','#ffffff');m.material.backFaceCulling=false;m.material.twoSidedLighting=true;
  m.isPickable=false;m.freezeWorldMatrix();
  const off=world.registerLocalBlocker('research-parking',(x,z,r,feet)=>{
   if(x< -168||x> -136||z< -700||z> -575)return false;
   return cars.some(c=>feet<c.y+1.6&&Math.abs((x-c.x)*c.dx+(z-c.z)*c.dz)<2.16+r&&Math.abs((x-c.x)*c.dz-(z-c.z)*c.dx)<.87+r);
  });
  scene.onDisposeObservable.addOnce(off);
 }
 grove144.finish();
 let trees=0,crowns=0;
 for(const g of stands){
  if(!g.matrices.length){g.mesh.dispose();continue}
  const count=g.matrices.length/16;trees+=count;crowns+=count*g.lobes;
  g.mesh.thinInstanceSetBuffer('matrix',new Float32Array(g.matrices),16,false);
  g.mesh.thinInstanceSetBuffer('color',new Float32Array(g.tones),4,false);
 }
 scene.metadata={...scene.metadata,trees38:{trees,crowns,exclusions:planting.stats}};
 const crownRay=B.Ray.Zero();
 function annexCameraDistance(ray,safe){
  if(!annexCrowns.length||Math.abs(ray.origin.x-27.62)>safe+10||Math.abs(ray.origin.z+60.16)>safe+10)return safe;
  for(const crown of annexCrowns){
   B.Ray.TransformToRef(ray,crown.inverse,crownRay);
   if(!crownRay.intersectsSphere({center:B.Vector3.ZeroReadOnly,radius:1.65}))continue;
   const hit=crown.mesh.intersects(crownRay,false,undefined,false,crown.matrix,true);
   if(hit.hit)safe=Math.min(safe,Math.max(.3,hit.distance-.6));
  }
  return safe;
 }
 return{annexCameraDistance,facadeChunks:Object.keys(groups).length,trees,treeExclusions36:planting.stats};
};
