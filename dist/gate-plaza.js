/* BUILD12: attachment + SNU People vol70 + Haeahn 2022 photos. Dimensions remain estimates. */
function buildGatePlaza(B,scene,nav,height){
const V=(x,y,z)=>new B.Vector3(x,y,z),g=nav.gate,c=g.center,base=height(...c),a=Math.PI+.105,C=Math.cos(a),S=Math.sin(a),P=(x,y,z=0)=>V(c[0]+C*x-S*z,base+y,c[1]+S*x+C*z),groups=new Map(),gs=g.modelScale||1,GP=(x,y,z=0)=>P(x*gs,y*gs,z*gs);
const mat=(n,c)=>{const m=new B.StandardMaterial('gate12-'+n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor=B.Color3.Black();return m},ivory=mat('ivory','#d7dcd9'),edge=mat('edge','#aebbb9'),dark=mat('inlay','#626c68'),metal=mat('metal','#536362'),soil=mat('soil','#73835e'),water=mat('water','#293e49');water.specularColor=new B.Color3(.3,.4,.42);water.specularPower=64;
function add(m,t){m.material=t;m.isPickable=false;if(!groups.has(t))groups.set(t,[]);groups.get(t).push(m);return m;}
function beam(n,from,to,w,d,t){if(n.startsWith('gate-')){w*=gs;d*=gs;}const v=to.subtract(from),m=B.MeshBuilder.CreateBox(n,{height:v.length(),width:w,depth:d},scene);m.position=from.add(to).scale(.5);m.rotationQuaternion=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,v.normalize(),new B.Quaternion());return add(m,t);}
function box(n,x,z,w,d,h,y,t){if(n.startsWith('gate-')){x*=gs;z*=gs;w*=gs;d*=gs;h*=gs;y*=gs;}const m=B.MeshBuilder.CreateBox(n,{width:w,depth:d,height:h},scene);m.position=P(x,y+h/2,z);m.rotation.y=-a;return add(m,t);}
function poly(n,ring,y,depth,t){const shape=ring.map(q=>P(q[0],0,q[1]));const m=B.MeshBuilder.ExtrudePolygon(n,{shape,depth,sideOrientation:B.Mesh.DOUBLESIDE},scene,earcut);m.position.y=base+y;return add(m,t);}
// Two steel skins and transverse webs: the oblique photograph shows open depth between them.
const outline=[[-9.6,.15],[-8.1,.15],[0,7.45],[8.35,.15],[9.55,.15],[9.55,11.25],[11.35,11.25],[11.35,12.35],[9.55,12.35],[9.55,13.25],[11.35,13.25],[11.35,14.35],[9.55,14.35],[9.55,16.6],[5.15,16.6],[5.15,15.45],[8.35,15.45],[8.35,1.95],[0,9.05]],tr=earcut(outline.flat());
for(const z of[-.98,.98]){const pos=[],ix=[],n=outline.length;for(const dz of[-.09,.09])for(const [x,y]of outline)pos.push(...GP(x,y,z+dz).asArray());for(let i=0;i<tr.length;i+=3)ix.push(tr[i],tr[i+2],tr[i+1],tr[i]+n,tr[i+1]+n,tr[i+2]+n);for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(i,j,j+n,i,j+n,i+n);}const mesh=new B.Mesh('gate-steel-skin',scene),vd=new B.VertexData(),norm=[];B.VertexData.ComputeNormals(pos,ix,norm);Object.assign(vd,{positions:pos,indices:ix,normals:norm});vd.applyToMesh(mesh);mesh.material=ivory;mesh.isPickable=true;mesh.freezeWorldMatrix();}
for(const [x,y]of[[-8.7,.6],[-6,3],[-3,5.7],[0,8.2],[3,5.7],[6,3],[8.95,.6],[8.95,5],[8.95,10],[8.95,16],[5.7,16],[10.8,13.8],[10.8,11.8]])beam('gate-cross-web',GP(x,y,-1),GP(x,y,1),.6,.15,edge);
for(const side of[-1,1]){box('gate-foot',side*8.9,0,3.8,4.4,.15,0,ivory);for(const x of[-1.5,1.5])for(const z of[-1.9,1.9]){box('gate-bollard',side*8.9+x,z,.32,.32,.72,.15,ivory);const cap=B.MeshBuilder.CreateSphere('bollard-soft-cap',{diameter:.32*gs,segments:8},scene);cap.scaling.y=.3;cap.position=GP(side*8.9+x,.87,z);add(cap,ivory);}}
// Continuous low pale boundary; function deliberately not labelled bench or retaining wall.
const wall=g.plaza12.wallLocal;for(let i=1;i<wall.length;i++){const p=wall[i-1],q=wall[i];const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz),ox=-dz/len*.24,oz=dx/len*.24,ring=[[p[0]+ox,p[1]+oz],[q[0]+ox,q[1]+oz],[q[0]-ox,q[1]-oz],[p[0]-ox,p[1]-oz]];poly('plaza-white-boundary',ring,.95,.95,ivory);poly('plaza-boundary-cap',ring,1.0,.05,ivory);}
// BUILD44: water is an exclusive terrain partition; only low physical rims remain.
const ring=g.plaza12.basinLocal;for(const z of [30.1,36.2]){const h=5.5*(43-z)/19;beam('plaza-basin-divider',P(-h,.045,z),P(h,.045,z),.07,.10,edge);}
for(let i=0;i<3;i++){const p=ring[i],q=ring[(i+1)%3];beam('plaza-basin-rim',P(p[0],.04,p[1]),P(q[0],.04,q[1]),.075,.1,ivory);}
// Official full emblem, including laurels, book, pen and torch; monochrome stone inlay.
const tex=new B.DynamicTexture('official-emblem-inlay',{width:2048,height:2048},scene,true),em=mat('emblem','#ffffff');em.diffuseTexture=tex;tex.hasAlpha=true;em.useAlphaFromDiffuseTexture=true;em.transparencyMode=B.Material.MATERIAL_ALPHATEST;em.backFaceCulling=false;em.zOffset=-2;tex.anisotropicFilteringLevel=8;
const printSeal=mountGateBanner153(B,scene,GP,tex.getContext().canvas);
const img=new Image();img.onload=()=>{const ctx=tex.getContext();ctx.clearRect(0,0,2048,2048);ctx.drawImage(img,0,0,2048,2048);const im=ctx.getImageData(0,0,2048,2048);for(let i=0;i<im.data.length;i+=4){const alpha=im.data[i+3]*(255-im.data[i])/255;im.data[i]=139;im.data[i+1]=139;im.data[i+2]=129;im.data[i+3]=alpha;}ctx.putImageData(im,0,0);tex.update();printSeal();};img.src='snu-emblem.png';
const decal=B.MeshBuilder.CreateGround('plaza-official-emblem',{width:14,height:14.525},scene);decal.position=P(0,.025,13);decal.rotation.y=-a;decal.material=em;decal.isPickable=false;
// BUILD16: clip decorative bands and fixtures to the actual plaza, excluding road buffers.
function safe(x,z,margin=.6){const q=P(x,0,z);if(!WalkCore.inside(q.x,q.z,g.plazaOutline))return false;
 for(const road of nav.roads){for(let j=1;j<road.p.length;j++){const a=road.p[j-1],b=road.p[j],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((q.x-a[0])*dx+(q.z-a[1])*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(q.x-a[0]-t*dx,q.z-a[1]-t*dz)<(road.width||road.w||4)/2+margin)return false;}}return true;}
for(let z=-30;z<=64;z+=10){let start=null;for(let x=-16;x<=16.25;x+=.25){const ok=x<=16&&safe(x,z,.3);if(ok&&start===null)start=x;if(!ok&&start!==null){if(x-start>.25)beam('plaza-band',P(start,.018,z),P(x-.25,.018,z),.035,.08,dark);start=null;}}}
for(let i=0;i<40;i++){const z=-28+(i%10)*9,x=-13+Math.floor(i/10)*8;if(!safe(x,z,1)||(Math.abs(x)<6&&z>3&&z<44))continue;const m=B.MeshBuilder.CreateDisc('plaza-leaf-inlay',{radius:.5,tessellation:12,sideOrientation:B.Mesh.DOUBLESIDE},scene);m.position=P(x,.025,z);m.scaling=V(.7,1.7,1);m.rotation.x=Math.PI/2;m.rotation.y=a+(i%3)*.65;add(m,dark);}
// Haeahn's overhead completion photograph shows a wide open-grown pine
// and a line of much younger trees along the woodland. Reuse their roots.
{
 const geometry=()=>({positions:[],normals:[],indices:[],colors:[]});
 const grove=geometry(),wood=geometry(),pine=[geometry(),geometry()],palette=new Map();
 const mix=(a,b,k)=>a.add(b.subtract(a).scale(k));
 const TAU=2*Math.PI;
 function point(m,v,n,col,f){
   let rgb=palette.get(col);if(!rgb){rgb=B.Color3.FromHexString(col);palette.set(col,rgb)}
   m.positions.push(v.x,v.y,v.z);m.normals.push(n.x,n.y,n.z);m.colors.push(rgb.r*f,rgb.g*f,rgb.b*f,1);
 }
 function stem(m,a,b,r,t,col='#75583d',count=6){
   const d=b.subtract(a).normalize(),u=B.Vector3.Cross(d,Math.abs(d.y)<.92?B.Axis.Y:B.Axis.X).normalize(),v=B.Vector3.Cross(d,u).normalize();
   const k=m.positions.length/3;
   for(let j=0;j<count;j++){
    const w=u.scale(Math.cos(TAU*j/count)).add(v.scale(Math.sin(TAU*j/count)));
    point(m,a.add(w.scale(r)),w,col,.9);point(m,b.add(w.scale(t)),w,col,1.05);
    const l=k+j*2,p=k+((j+1)%count)*2;m.indices.push(l,l+1,p,p,l+1,p+1);
   }
 }
 // Uneven shoulders and fans of leaves with a lighter sun-facing edge.
 function fan(m,o,rx,ry,rz,phase,col,glow=1,n=8){
   const k=m.positions.length/3,s=Math.sin(phase),c=Math.cos(phase);
   const node=(x,y,z,f)=>point(m,o.add(V(x*rx*c-z*rz*s,y*ry,z*rz*c+x*rx*s)),
    V(x*c-z*s,y*1.35,z*c+x*s).normalize(),col,glow*f);
   node(-.1,-.74,.04,.63);
   for(let l=0;l<3;l++)for(let i=0;i<n;i++){
     const a=TAU*i/n+l*.16, q=Math.cos(3*a+phase),t=Math.sin(5*a+2.7*phase);
     const r=[.74,1,.67][l]*(1+.13*q+.074*t),y=[-.46,.10,.62][l]+q*.14+t*.09;
     node(r*Math.cos(a)+.08*l,y,r*Math.sin(a),.86+.145*l+.06*q);
   }
   node(.15,.91,-.14,1.13);
   for(let j=0;j<n;j++){
    const a=k+1+j,b=k+1+(j+1)%n,top=k+3*n+1;
    m.indices.push(k,b,a,top,a+n*2,b+n*2);
    for(let l=0;l<2;l++){const u=a+n*l,v=b+n*l;m.indices.push(u,v,v+n,u,v+n,u+n)}
   }
 }
 const greens=['#62854a','#568255','#759852','#5a8144','#6d904c','#457457'];
 function tree(x,z,h,r,i){
   const q=P(x,0,z),y=height(q.x,q.z),small=h<8,phase=i*2.68;
   const root=V(q.x,y-.04,q.z),offset=(a,d,v)=>V(q.x+d*r*Math.cos(a),y+v*h,q.z+d*r*Math.sin(a));
   const fork=offset(phase,.035,small?.42:.29),leader=offset(phase+.6,.13,.68);
   const d=small?.083:.21;
   stem(grove,root,fork,d,d*.72);stem(grove,fork,leader,d*.74,d*.4);
   const limbs=small?5:7+(i%3),tall=i%3===0;
   for(let j=0;j<limbs;j++){
    const a=phase+j*2.399, u=j/(limbs-1),top=j===limbs-1;
    const radius=top?.14:(small?.44:tall?.45:.63)*(.91+.18*Math.cos(2*a));
    const tip=offset(a,radius,(small?.61:.51)+.36*u+.045*Math.sin(a));
    const mid=mix(fork,tip,.58).add(V(.06*r*Math.cos(a+1.2),-.042*h,.06*r*Math.sin(a+1.2)));
    stem(grove,mix(fork,leader,u*.67),mid,d*.48,d*.28,'#735d45',5);
    stem(grove,mid,tip,d*.3,.012,'#735d45',4);
    const w=(small?.73:.61)*r*(.94+.16*Math.cos(a));
    fan(grove,tip,w,(small?.178:.17)*h*(tall?1.2:1),w*.82,a,greens[i%6],.97+.15*u);
    if(!small||j%2===0){
     const near=tip.add(V(.59*w*Math.cos(a+.86),h*.046,.55*w*Math.sin(a+.86)));
     fan(grove,near,.69*w,.104*h,.61*w,a+2,greens[i%6],1.09+.075*u,7);
    }
   }
 }
 for(let i=0;i<8;i++){const z=-29+i*12,x=-17.6+(z>20?(z-20)*.055:0);box('tree-grate',x,z,1.4,1.4,.025,.01,dark);tree(x,z,4.3+(i%3)*.6,1.19+.17*Math.cos(i*4),i);}
 for(let i=0;i<14;i++)tree(-26-(i%3)*5,-32+i*7,11+(i%4)*2,4.4+(i%3)*.7,i+10);
 for(let i=0;i<5;i++)tree(34,18+i*13,10+(i%2)*2,2.7,i+30);
 function fit(mesh,source){
   const vd=new B.VertexData();Object.assign(vd,source);vd.applyToMesh(mesh);mesh.refreshBoundingInfo();
 }
 const row=new B.Mesh('plaza-canopy-woodland',scene);
 row.material=mat('leaf-row','#ffffff');fit(row,grove);row.freezeWorldMatrix();row.isPickable=false;
 const originals=['bark','pine0','pine1'].map(k=>scene.getMeshByName('building-gate-landmark44-gate-'+k));
 if(originals.every(Boolean)){
   const center=nav.landmark44.gate.elements.F.center_local;
   const at=(x,y,z)=>P(center[0]+x,y,center[1]+z);
   const axis=[at(0,-.05,0),at(.06,2.62,.02),at(-.21,3.86,.07),at(.34,5.2,.31),at(.16,6.63,.07),at(.63,7.43,-.15)];
   const size=[.264,.197,.159,.124,.088,.042];
   for(let j=1;j<axis.length;j++)stem(wood,axis[j-1],axis[j],size[j-1]*1.07,size[j],'#77543c',8);
   const jets=[[-3.94,4.65,.8],[-2.1,5.45,-3.22],[2.9,5.1,-1.4],[3.85,5.69,1.66],[-.78,5.78,3.65],[-2.72,6.44,1.35],[1.15,6.34,-2.54],[2.2,6.81,1.4],[-1.7,7.14,-.56],[.53,7.59,-.26]];
   for(const [j,[x,y,z]] of jets.entries()){
    const start=axis[[1,2,2,2,3,3,3,4,4,4][j]],a=Math.atan2(z,x);
    const elbow=at(.55*x,y-.92,.46*z),tip=at(x,y,z);
    stem(wood,start,elbow,.116-.004*j,.070,'#795b45');stem(wood,elbow,tip,.073,.032,'#765741');
    for(let k=0;k<5;k++){
     const t=a+k*2.391+j*.22,span=k===0?0:.68+.37*Math.sin(t*2);
     const end=at(x+span*Math.cos(t),y+.36*Math.sin(t)+.16*k/5,z+span*Math.sin(t));
     if(k)stem(wood,mix(elbow,tip,.55),end,.035,.016,'#745441',4);
     const w=.705+.19*Math.cos(t+2*j);
     fan(pine[j%2],end,w,.41+.12*Math.sin(t),w*.83,t,j%2?'#548057':'#426e4b',1.08+.15*k/5);
    }
   }
   // The old landmark's baked stone, trunk collision volume and pick IDs stay
   // untouched. Only these three existing visual buffers and their colours change.
   for(const [i,data] of [wood,...pine].entries()){
     fit(originals[i],data);originals[i].material=mat('pine-'+i,'#ffffff');
   }
 }
}
for(const x of[-15.8,14.5])for(let i=0;i<6;i++){const z=-27+i*17;if(!safe(x,z,1.2))continue;beam('plaza-lamp',P(x,0,z),P(x,5.8,z),.11,.11,metal);beam('plaza-lamp-arm',P(x-1,5.8,z),P(x+1,5.8,z),.11,.14,metal);box('plaza-lamp-light',x,z,1.8,.2,.05,5.75,ivory);}
// Follow the retained road centreline; paint does not widen or relocate the road.
const road=nav.roads.find(r=>r.id==='468202819'),yellow=mat('road-yellow','#d4af66');if(road&&!nav.ring33)for(let i=1;i<road.p.length;i++){const q=road.p[i-1],r=road.p[i];if(q[1]>866||r[1]<746)continue;const dx=r[0]-q[0],dz=r[1]-q[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;for(const off of[-.16,.16])beam('plaza-centreline',V(q[0]+nx*off,height(...q)+.03,q[1]+nz*off),V(r[0]+nx*off,height(...r)+.03,r[1]+nz*off),.025,.11,yellow);for(const off of[-3.2,3.2])for(let k=0;k<len;k+=7){const e=Math.min(len,k+3);beam('plaza-lane-dash',V(q[0]+dx*k/len+nx*off,height(...q)+.035,q[1]+dz*k/len+nz*off),V(q[0]+dx*e/len+nx*off,height(...r)+.035,q[1]+dz*e/len+nz*off),.025,.1,ivory);}}
for(const [m,list]of groups){const merged=B.Mesh.MergeMeshes(list,true,true);merged.material=m;merged.isPickable=false;merged.freezeWorldMatrix();}
}

// The cloth sits between the two steel skins. Both faces read left to right.
// Keep it out of the picking, collision and baked terrain layers.
function mountGateBanner153(B,scene,GP,seal){
 const options=[
  ['admit','합격','합격을 축하합니다'],
  ['enter','입학','입학을 축하합니다'],
  ['graduate','졸업','졸업을 축하합니다'],
  ['off','없음','']
 ];
 let choice=options[0],crest;
 const fabric=new B.DynamicTexture('plaza-fabric',{width:1024,height:512},scene,true);
 const ctx=fabric.getContext(),mat=new B.StandardMaterial('plaza-fabric',scene);
 mat.disableLighting=true;mat.emissiveTexture=fabric;mat.specularColor=B.Color3.Black();
 fabric.anisotropicFilteringLevel=4;
 const mesh=new B.Mesh('plaza-congratulations',scene),vd=new B.VertexData();
 // The arch's clear slope is 7.30 / 8.10. Tuck each edge slightly inside the frame.
 vd.positions=[];vd.indices=[];vd.uvs=[];
 for(const side of [-1,1]){
  const i=vd.positions.length/3;
  for(const [x,y] of [[-4.96,3.16],[0,7.63],[4.96,3.16]])
   vd.positions.push(...GP(-side*x,y,side*.025).asArray());
  vd.indices.push(i,i+2,i+1);vd.uvs.push(0,0,.5,1,1,0);
 }
 vd.applyToMesh(mesh);mesh.material=mat;mesh.isPickable=false;mesh.freezeWorldMatrix();
 function draw(){
  const g=ctx.createLinearGradient(0,0,80,512);
  g.addColorStop(0,'#101d49');g.addColorStop(.67,'#193b7c');g.addColorStop(1,'#102657');
  ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
  ctx.fillStyle='#d1af70';ctx.fillRect(0,494,1024,4);
  if(crest)ctx.drawImage(crest,459,91,106,110);
  ctx.textAlign='center';ctx.textBaseline='middle';
  const print=(s,size,weight,y,color,limit)=>{
   ctx.font=weight+' '+size+'px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
   ctx.fillStyle=color;ctx.fillText(s,512,y,limit);
  };
  print('서울대학교',52,600,245,'#ffedc2',308);
  ctx.fillStyle='#d6bd83';ctx.fillRect(333,300,358,3);
  print(choice[2],90,800,401,'#ffffff',659);
  fabric.update();
 }
 function set(id){
  const item=options.find(o=>o[0]===id);
  if(!item)return;
  choice=item;mesh.setEnabled(!!item[2]);if(item[2])draw();
 }
 draw();
 // Reuse the monochrome crest decoded for the plaza inlay.
 function ready(){
  crest=document.createElement('canvas');crest.width=crest.height=160;
  const c=crest.getContext('2d');c.drawImage(seal,0,0,160,160);
  c.globalCompositeOperation='source-in';c.fillStyle='#fff8df';c.fillRect(0,0,160,160);
  if(choice[2]&&!mesh.isDisposed())draw();
 }
 // Render the selected cloth itself into the picker, even on low-resolution displays.
 function preview(canvas){
  const c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,320);
  sky.addColorStop(0,'#9fcdf6');sky.addColorStop(1,'#f0f9fe');
  c.fillStyle=sky;c.fillRect(0,0,680,320);
  const fill=(color,...points)=>{
   c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill();
  };
  fill('#b1d1c2',[0,267],[136,209],[310,287],[474,227],[680,265],[680,320],[0,320]);
  fill('#7fb2a1',[0,320],[127,264],[291,309],[406,264],[607,320]);
  if(choice[2]){
   c.save();c.beginPath();c.moveTo(340,70);c.lineTo(109,278);c.lineTo(571,278);c.closePath();c.clip();
   c.drawImage(ctx.canvas,109,70,462,208);c.restore();
  }
  for(const [color,y] of [['#a3b6bf',28],['#f8f9f5',15]])
   fill(color,[-15,320],[340,y],[695,320],[627,320],[340,y+60],[53,320]);
  canvas.setAttribute('aria-label',choice[2]||'현수막 없는 정문');
 }
 scene.metadata.gateBanner153={options,set,preview,get id(){return choice[0]}};
 return ready;
}

