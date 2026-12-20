/* BUILD11: geometric outdoor facilities; coordinates in metres, evidence in outdoor data. */
function buildOutdoor(B,scene,nav,height){
 const o=nav.outdoor;if(!o)return;const V=(x,y,z)=>new B.Vector3(x,y,z),groups=new Map();
 function mat(n,c){const m=new B.StandardMaterial('outdoor-'+n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor=B.Color3.Black();return m;}
 const white=mat('lines','#f0ede1'),stone=mat('stone','#c7c6b9'),wall=mat('wall','#afafa4'),green=mat('lawn','#78964c'),soil=mat('bed','#5f714c'),metal=mat('fence','#53685d'),wood=mat('seat','#958167'),bark=mat('trunk','#716b52'),leaf=mat('leaf','#6b854e');
 const turfTex=new B.DynamicTexture('lawn-fine-grain',256,scene,true),ctx=turfTex.getContext();const grass=ctx.createImageData(256,256);
 let seed=317;
 const wave=Array.from({length:256},(_,i)=>Math.sin(2*Math.PI*i/256));
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const k=(y*256+x)*4,tone=2.2*wave[(2*x+y)&255]+1.7*wave[(x-3*y)&255]+(seed/4294967296-.5)*9;
  grass.data[k]=122+tone;grass.data[k+1]=150+tone*.85;grass.data[k+2]=82+tone*.7;grass.data[k+3]=255;
 }
 ctx.putImageData(grass,0,0);turfTex.update();turfTex.wrapU=turfTex.wrapV=B.Texture.WRAP_ADDRESSMODE;
 turfTex.uScale=6;turfTex.vScale=4;turfTex.anisotropicFilteringLevel=8;green.diffuseTexture=turfTex;
 function add(m,mtrl){
  if(mtrl===leaf){
   const positions=m.getVerticesData(B.VertexBuffer.PositionKind),colors=[];
   const warmth=.5+.5*Math.sin(m.position.x*2.7+m.position.z*.89);
   for(let i=1;i<positions.length;i+=3){
    const light=.87+.12*positions[i];
    colors.push(light*(1+.18*warmth),light*(1-.04*warmth),light*(1-.20*warmth),1);
   }
   m.setVerticesData(B.VertexBuffer.ColorKind,colors);
  }
  m.material=mtrl;m.isPickable=false;if(!groups.has(mtrl))groups.set(mtrl,[]);groups.get(mtrl).push(m);return m;}
 function box(name,p,y,w,h,d,rot,m){const mesh=B.MeshBuilder.CreateBox('outdoor-'+name,{width:w,height:h,depth:d},scene);mesh.position=V(p[0],y+h/2,p[1]);mesh.rotation.y=rot;return add(mesh,m);}
 function beam(name,a,b,width,m){const d=b.subtract(a),mesh=B.MeshBuilder.CreateCylinder('outdoor-'+name,{height:d.length(),diameter:width,tessellation:5},scene);mesh.position=a.add(b).scale(.5);mesh.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,d.normalize(),new B.Quaternion());return add(mesh,m);}
 function line(ps,y,width=.14){for(let i=1;i<ps.length;i++)beam('line',V(ps[i-1][0],y,ps[i-1][1]),V(ps[i][0],y,ps[i][1]),width,white);}
 Tennis81.build(B,scene,nav,height);
 for(const f of o.fences){if(Tennis81.selectedFence(f))continue;const d=Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1]),y=height(...f.a),p=t=>[f.a[0]+(f.b[0]-f.a[0])*t,f.a[1]+(f.b[1]-f.a[1])*t],ls=[];for(let x=0;x<=d;x+=.4){const c=p(x/d);ls.push([V(c[0],y+.15,c[1]),V(c[0],y+f.h,c[1])]);}for(let h=.15;h<=f.h;h+=.4)ls.push([V(f.a[0],y+h,f.a[1]),V(f.b[0],y+h,f.b[1])]);for(let x=0;x<=d;x+=4){const c=p(x/d);beam('fence-post',V(c[0],y,c[1]),V(c[0],y+f.h,c[1]),.07,metal);}const net=B.MeshBuilder.CreateLineSystem('outdoor-fence-mesh',{lines:ls},scene);net.color=B.Color3.FromHexString('#687c69');net.isPickable=false;}
 for(const q of o.basketball||[]){const p=(x,z)=>[q.center[0]+q.axis[0]*x+q.side[0]*z,q.center[1]+q.axis[1]*x+q.side[1]*z],y=q.elevation+.04;line([p(-7.5,-14),p(7.5,-14),p(7.5,14),p(-7.5,14),p(-7.5,-14)],y);line([p(-7.5,0),p(7.5,0)],y);line(Array.from({length:49},(_,i)=>p(1.8*Math.cos(i*Math.PI/24),1.8*Math.sin(i*Math.PI/24))),y);for(const z of[-12.4,12.4]){const c=p(0,z),d=p(0,z+Math.sign(z)*1.8);beam('hoop-support',V(d[0],y,d[1]),V(d[0],y+3.5,d[1]),.15,metal);beam('hoop-arm',V(d[0],y+3.5,d[1]),V(c[0],y+3.5,c[1]),.12,metal);box('backboard',c,y+2.9,1.8,1.05,.08,-Math.atan2(q.axis[1],q.axis[0]),white);const rim=B.MeshBuilder.CreateTorus('basketball-rim',{diameter:.45,thickness:.035,tessellation:16},scene);rim.position=V(c[0],y+3.05,c[1]);add(rim,wood);}}
 // Retain the planted centres for the seasonal canopy, including the terrace beds.
 const lawnTrees=[],lawnShrubs=[];
 const l=o.lawn;if(l){const stone=mat('lawn-stone42','#c8cac2'),green=mat('lawn-green42','#88a36d');stone.metadata={gwanjeong37:true};green.metadata={gwanjeong37:true};green.diffuseTexture=turfTex;green.diffuseColor=B.Color3.White();const p=(u,v)=>[l.center[0]+l.u[0]*u+l.v[0]*v,l.center[1]+l.u[1]*u+l.v[1]*v],rot=-Math.atan2(l.u[1],l.u[0]);
 const tile=new B.DynamicTexture('lawn-stone-joints42',512,scene,true),tc=tile.getContext();tc.fillStyle='#b6b8b0';tc.fillRect(0,0,512,512);
 const granite=['#d0cfc5','#c8c9c1','#cccdc4','#d1d0c8'];
 for(let row=0;row<4;row++)for(let col=-1;col<4;col++){
  tc.fillStyle=granite[(row*3+(col+4)%4)%4];
  tc.fillRect(col*128+(row%2)*64+.5,row*128+.5,127,127);
 }tile.update();tile.uScale=tile.vScale=2;stone.diffuseTexture=tile;stone.diffuseColor=B.Color3.White();function slab(a,b,w,d,y,m,name){const stair=name.includes('stair'),bottom=stair?l.base:y-.55;if(m===green){box(name+'-slab',p(a+w/2,b+d/2),bottom,w,y-bottom-.06,d,rot,stone);return box(name,p(a+w/2,b+d/2),y-.06,w,.06,d,rot,m)}const mesh=box(name,p(a+w/2,b+d/2),bottom,w,y-bottom,d,rot,m);if(m===stone){const uv=mesh.getVerticesData(B.VertexBuffer.UVKind),ps=mesh.getVerticesData(B.VertexBuffer.PositionKind),ns=mesh.getVerticesData(B.VertexBuffer.NormalKind);for(let i=0;i<uv.length/2;i++){uv[i*2]=(Math.abs(ns[i*3+1])>.5?ps[i*3]+a+w/2:ps[i*3]+ps[i*3+2])/4;uv[i*2+1]=(Math.abs(ns[i*3+1])>.5?ps[i*3+2]+b+d/2:ps[i*3+1])/4;}mesh.setVerticesData(B.VertexBuffer.UVKind,uv);}return mesh;}
 for(const q of l.columns15||[])box('parking-column',q,l.base,1.1,l.rise-.55,1.1,rot,stone);
 // Parking markings are a visual approximation, not an asserted parking-bay count.
 for(const a of [-42,-34,-26,-18,-10,-2,6,14,22,30,38])for(const v of [-35,29]){line([p(a,v),p(a,v+5.5)],l.base+.045,.09);}
 // Partition the raised floor into central lawn, perimeter walks, planting strips, stairs.
 for(const [a,b,w,d]of[[-49,-34,98,7],[-49,27,98,7],[-49,-27,4,54],[45,-27,4,54]])slab(a,b,w,d,l.base+l.rise,stone,'lawn-perimeter-paving');slab(-45,-27,90,54,l.base+l.rise,green,'central-lawn');
 for(const s of [-1,1]){const b=s<0?-44:34;slab(-49,b,37,10,l.base+l.rise,stone,'terrace');slab(12,b,37,10,l.base+l.rise,stone,'terrace');if(s<0)slab(-12,b,24,10,l.base+l.rise,stone,'terrace');}
 
 for(let i=0;i<24;i++){const d=10/24,y=l.base+l.rise*(i+1)/24;const u=59-(i+1)*d,landing=l.cultureLanding;
  if(!landing||u>=landing.endU){slab(u,-44,d,78,y,stone,'east-stair');}
  else{
   slab(u,-44,d,landing.minV+44,y,stone,'east-stair');
   slab(u,landing.maxV,d,34-landing.maxV,y,stone,'east-stair');
   if(u+d>landing.endU)slab(landing.endU,landing.minV,u+d-landing.endU,landing.maxV-landing.minV,y,stone,'east-stair');
  }
  slab(-59+i*d,-44,d,78,y,stone,'west-stair');const sy=l.base+l.rise+(24-i)*1.8/24;slab(-12,44-(i+1)*d,5,d,sy,stone,'south-stair');slab(7,44-(i+1)*d,5,d,sy,stone,'south-stair');}
 // Replace the middle treads at the culture entrance with the registered landing.
 const landing=l.cultureLanding;
 if(landing)slab(49,landing.minV,landing.endU-49,landing.maxV-landing.minV,landing.y,stone,'east-stair-landing');
 // BUILD16: LAK December 2023, central reflecting basin and stepped water axis.
 const pool=mat('reflecting-water','#566963');pool.specularColor=new B.Color3(.32,.38,.39);
 const deckY=l.base+l.rise;
 // Four stone edges surround the recessed water. The open middle has no second top.
 for(const u of [-8.85,8.85])box('basin-side',p(u,31),deckY,.3,.22,5,rot,stone);
 for(const v of [28.65,33.35])box('basin-end',p(0,v),deckY,17.4,.22,.30,rot,stone);
 const waterPositions=[],waterIndices=[],waterColors=[];
 function waterFace(corners,shade){
  const start=waterPositions.length/3;
  for(const [u,v,h] of corners){const [x,z]=p(u,v);waterPositions.push(x,deckY+h,z);waterColors.push(shade,shade,shade,1);}
  waterIndices.push(start,start+1,start+2,start,start+2,start+3);
 }
 function waterTop(u,v,end,h,shade){
  waterFace([[-u,v,h],[-u,end,h],[u,end,h],[u,v,h]],shade);
 }
 waterTop(8.7,28.8,33.2,.145,1);
 const steps=8,run=10/steps,rise=1.8/steps;
 for(let i=0;i<steps;i++){
  const v=34+i*run,lo=i*rise,hi=lo+rise;
  waterTop(6.5,v,v+run,hi,.95);
  waterFace([[-6.5,v,lo],[-6.5,v,hi],[6.5,v,hi],[6.5,v,lo]],.68);
  for(const u of [-6.75,6.75])box('cascade-stone-edge',p(u,v+run/2),deckY,.5,hi+.055,run,rot,stone);
 }
 const water=new B.Mesh('lawn-reflecting-basin-and-cascade',scene),waterData=new B.VertexData();
 waterData.positions=waterPositions;waterData.indices=waterIndices;waterData.colors=waterColors;waterData.normals=[];
 B.VertexData.ComputeNormals(waterPositions,waterIndices,waterData.normals);waterData.applyToMesh(water);add(water,pool);

 // Gradual access behind the raised central terrace, shared with walking height.
 for(const a of[-59,49])slab(a,34,10,10,l.base+l.rise,stone,'admin-level-join');
 const rampPos=[],rampIx=[];for(let i=0;i<=20;i++){const z=44+i,y=l.base+l.rise+1.8*(1-i/20);for(const a of[-12,12]){const q=p(a,z);rampPos.push(q[0],y,q[1]);}if(i<20){const k=i*2;rampIx.push(k,k+2,k+1,k+1,k+2,k+3);}}
 const ramp=new B.Mesh('honors-terrace-access-ramp',scene),rd=new B.VertexData(),rn=[];B.VertexData.ComputeNormals(rampPos,rampIx,rn);Object.assign(rd,{positions:rampPos,indices:rampIx,normals:rn,uvs:Array(rampPos.length/3*2).fill(0)});rd.applyToMesh(ramp);stone.backFaceCulling=false;add(ramp,stone);
 // Narrow joints, seats and planting islands follow observed edge composition; dimensions estimated.
 for(const s of[-1,1])for(const a of[-40,-22,22,40]){const b=s<0?-41:38;box('planter',p(a,b),l.base+l.rise,a%3===0?8:10,.28,3,rot,soil);
  for(const dx of [-3.25,-.9,1.05,3.15])plant(a+dx,b+.35*Math.sin(dx),l.base+l.rise+.28,1.14,.55+.18*Math.cos(dx+a),.78,dx*.24);
  box('bench',p(a,b-s*2.2),l.base+l.rise+.35,6,.12,.65,rot,wood);for(const dx of[-2,2])box('bench-leg',p(a+dx,b-s*2.2),l.base+l.rise,.15,.35,.5,rot,metal);}
 for(const [index,a] of [-43,-28,-13,2,17,32,45].entries()){const b=-40.5,q=p(a,b),y=l.base+l.rise;const h=4.8+.32*(index%3),fork=V(q[0],y+h*.65,q[1]);
  lawnTrees.push([q[0],y,q[1],h]);
  beam('plaza-tree',V(q[0],y,q[1]),fork,.20,bark);
  for(let j=0;j<3;j++){
   const angle=index*1.73+j*2.09,r=j===2?.28:1.05,dx=r*Math.cos(angle),dz=r*Math.sin(angle);
   const tip=V(q[0]+dx,y+h+(j===2?.72:0),q[1]+dz);
   beam('plaza-branch',fork,tip,.10,bark);
   const crown=B.MeshBuilder.CreateIcoSphere('plaza-tree-crown',{radius:1,subdivisions:2,flat:false},scene);
   crown.position=tip;crown.rotation.y=angle;crown.scaling=V(1.62,1.38+.18*j,1.48);add(crown,leaf);
  }
 }
 // The planting sits inside the existing soil beds, with a clear edge next to the walk.
 function plant(a,d,floor,width,height,depth,turn){
  const q=p(a,d),crown=B.MeshBuilder.CreateIcoSphere('lawn-bed-foliage',{radius:1,subdivisions:width>1?2:1,flat:false},scene);
  lawnShrubs.push([q[0],floor,q[1],width,height,Math.cos(rot+turn),-Math.sin(rot+turn),depth]);
  crown.position=V(q[0],floor+height*.52,q[1]);crown.rotation.y=rot+turn;
  crown.scaling=V(width,height*.62,depth);add(crown,leaf);
 }
 // LAK photographs: offset rectangular planting / timber seating modules, not a uniform ring.
 for(const side of[-1,1])for(let row=0;row<3;row++)for(let col=0;col<3;col++){
 const a=side*(19+col*10+row*1.4),d=28.2+row*2.15,y=l.base+l.rise;
 box('honors-terrace-planter',p(a,d),y,7.5,.18+row*.08,1.5,rot,stone);
 box('honors-terrace-planting',p(a,d),y+.18+row*.08,7,.12,1.1,rot,soil);for(let k=0;k<4;k++){
  const dx=-2.44+1.62*k,phase=k*1.8+row+col;
  plant(a+dx,d+.10*Math.sin(phase),y+.30+row*.08,.94,.48+.13*Math.cos(phase),.48,.08*Math.sin(phase));
 }
 const seatBase=.28+row*.08;
 box('honors-seat-plinth',p(a,d-.94),y,5.32,seatBase,.42,rot,stone);
 box('honors-timber-seat',p(a,d-1),y+seatBase,5.6,.14,.62,rot,wood);
 }
 for(const a of[-35,-18,15,32]){box('front-garden-border',p(a,-30.7),l.base+l.rise,10,.2,4,rot,stone);box('front-garden',p(a,-30.7),l.base+l.rise+.2,9.5,.1,3.5,rot,soil);
  for(let k=0;k<6;k++)plant(a-3.55+k*1.4,-30.7+.48*Math.sin(k*2+a),l.base+l.rise+.30,1.03,.47+.15*Math.cos(k+a),.75,k*.27);
 }
 // Low glass pavilion beside a perimeter walkway, with a slim projecting roof.
 const pavilionGlass=mat('pavilion-glass','#91aba5');pavilionGlass.alpha=.62;
 const pc=p(-43,30);box('lawn-pavilion',pc,l.base+l.rise,5,2.8,4,rot,pavilionGlass);box('lawn-pavilion-roof',pc,l.base+l.rise+2.8,6,.18,5,rot,metal);
 // Safety rail on the road-facing wall; openings coincide with the usable stairs.
 for(const [a,b]of[[p(-59,-44),p(49,-44)]]){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),y=l.base+l.rise;beam('rail',V(a[0],y+1.05,a[1]),V(b[0],y+1.05,b[1]),.055,metal);for(let k=0;k<=d;k+=1.5){const t=k/d;beam('rail-upright',V(a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t),V(a[0]+(b[0]-a[0])*t,y+1.05,a[1]+(b[1]-a[1])*t),.04,metal);}}
 }
 if(o.baseball){const f=o.baseball,y=f.elevation+.035;for(const ps of f.lines)line(ps,y,.09);for(const p of f.bases)box('base',p,y,.5,.06,.5,0,white);}
 for(const [m,list]of groups){if(!list.length)continue;const mesh=B.Mesh.MergeMeshes(list,true,true);mesh.material=m;mesh.metadata={solid15:true,...(m===bark?{lawnTrees}:m===leaf?{lawnShrubs}:{}),...(m===stone||m===green||m===soil?{facilityId:'main-lawn'}:{})};mesh.isPickable=true;mesh.freezeWorldMatrix();}
}
