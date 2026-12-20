// Photo references: map.snu.ac.kr F_BUILD_0000124, 0000158, 0000004;
// Kakao panorama 1212805317 (12); SNU ECE 56550, PM photo inventory.
// Model-relative dimensions. No photographs or third-party textures shipped.
window.buildOutdoor149=function(C){
 'use strict';
 const B=BABYLON,S=C.scene,V=B.Vector3,world=C.world;
 const solid=new B.StandardMaterial('out149-metal',S);
 solid.specularColor=B.Color3.Black();solid.emissiveColor=new B.Color3(.16,.16,.16);
 const cube=B.VertexData.CreateBox({size:1}),tube=B.VertexData.CreateCylinder({diameter:1,height:1,tessellation:8});
 const leaf=B.VertexData.CreateSphere({diameter:1,segments:3});
 const top=B.VertexData.CreateCylinder({diameterBottom:1,diameterTop:.12,height:1,tessellation:8});
 const obstacles=[],floors=[],stone='#c9c6ba',pale='#ebe9dd',steel='#99a6a4',iron='#34434a',dark='#24313b',wood='#a26b47',slate='#44535b';
 function edge(num,i,t,fn){
  const b=C.data.buildings.find(b=>b.officialNumber==num);if(!b)return;
  const [x,z]=b.p[i],[a,d]=b.p[(i+1)%b.p.length],l=Math.hypot(a-x,d-z),nx=(z-d)/l,nz=(a-x)/l;
  site(num+'-'+i,b.id,x+t*nz,z-t*nx,b.siteDatum,nx,nz,fn);
 }
 function site(key,id,X,Z,Y,nx,nz,draw){
  const positions=[],indices=[],normals=[],colors=[],name='out149-'+key;
  const pos=(u,y,v)=>[X-nz*u+nx*v,Y+y,Z+nx*u+nz*v];
  const loc=(x,z)=>[-nz*(x-X)+nx*(z-Z),nx*(x-X)+nz*(z-Z)];
  function put(m){
   m.metadata={facilityId:id,renderRole99:'building'};m.isPickable=false;
   m.freezeWorldMatrix();C.viewDistance98?.register?.(m,'building');
  }
  const group={X,Z,items:[]};
  function block(u,v,w,d,lo=0,hi=2){
   const [x,,z]=pos(u,0,v);
   group.items.push({x,z,nx,nz,a:w/2,b:d/2,r:Math.max(w,d)+1,lo:Y+lo,hi:Y+hi});
  }
  function floor(u,v,w,d,h){
   floors.push({X,Z,loc,u,v,w:w/2,d:d/2,y:Y+h});
  }
  function box(x,y,z,w,h,d,color,shape=cube,rot){
   const i0=positions.length/3,c=B.Color3.FromHexString(color),p=shape.positions,n=shape.normals;
   for(let i=0;i<p.length;i+=3){
    let a=new V(w*p[i],h*p[i+1],d*p[i+2]),b=new V(n[i]/w,n[i+1]/h,n[i+2]/d).normalize();
    if(rot){a=V.TransformNormal(a,rot);b=V.TransformNormal(b,rot)}
    positions.push(...pos(x+a.x,y+a.y,z-a.z));normals.push(-nz*b.x-nx*b.z,b.y,nx*b.x-nz*b.z);colors.push(c.r,c.g,c.b,1);
   }
   for(const i of shape.indices)indices.push(i0+i);
  }
  function rod(a,b,d,c=iron,shape=tube){
   const v=new V(b[0]-a[0],b[1]-a[1],a[2]-b[2]),l=v.length();
   if(l<.00001)return;
   const r=B.Quaternion.FromUnitVectorsToRef(B.Axis.Y,v.normalize(),new B.Quaternion());
   box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,d,l,d,c,shape,B.Matrix.FromQuaternionToRef(r,new B.Matrix()));
  }
  function line(pts,d,c){for(let j=1;j<pts.length;j++)rod(pts[j-1],pts[j],d,c)}
  function label(x,y,z,w,h,txt,bg,fg,vertical=false){
   const W=vertical?96:512,H=Math.round(W*h/w),t=new B.DynamicTexture(name+'-type',{width:W,height:H},S,true),ctx=t.getContext();
   ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle=fg;ctx.font='bold '+Math.round(vertical?W*.76:H*.68)+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
   if(vertical)Array.from(txt).forEach((ch,j)=>ctx.fillText(ch,W*.5,H*(.2+.209*j),W*.94));
   else ctx.fillText(txt,W*.5,H*.53,W*.94);
   t.update();const mat=new B.StandardMaterial(name+'-letters',S);
   mat.diffuseTexture=t;mat.disableLighting=true;mat.emissiveColor=B.Color3.White();
   const m=B.MeshBuilder.CreatePlane(name+'-type',{width:w,height:h},S);
   m.position.set(...pos(x,y,z));m.rotation.y=Math.atan2(-nx,-nz);m.material=mat;put(m);
  }
  function glass(x,y,v,w,h,n,frame=iron,door=false){
   const step=w/n;
   box(x,y+h/2,v,w,h,.09,frame);
   for(let i=0;i<n;i++){
    const u=x-w/2+step*(i+.5);
    box(u,y+h*.5,v+.052,step-.072,h-.14,.035,['#486570','#526f78','#425f6c','#54717a'][i%4]);
    box(u,y+h*.878,v+.071,step-.069,h*.195,.028,'#779098');
    if(door){
     box(u,y+1.04,v+.092,step-.068,.067,.026,'#c4d6d4');
     box(u,y+.16,v+.088,step-.068,.21,.018,slate);
    }
   }
   box(x,y+h*.763,v+.085,w,.053,.05,frame);
   if(door)for(const s of [-1,1])box(x+s*.13,y+1.12,v+.168,.039,.68,.054,pale);
  }
  draw({box,block,floor,glass,rod,line,label,pos,loc});
  if(group.items.length)obstacles.push(group);
  const vd=new B.VertexData();Object.assign(vd,{positions,indices,normals,colors});
  const m=new B.Mesh(name,S);vd.applyToMesh(m);m.material=solid;put(m);
 }
 // 220. Use the mapped doorway (OSM 4531515085), not the centre of the wing.
 // Glass, pale mullions and blue numbering follow SNU map F_BUILD_0000175.
 // The sidelights and proportions on this return are estimated. Keep the footpath clear.
 edge(220,16,0,({box,glass,label})=>{
  const alloy='#bac6c7', trim='#4b646c', lintel='#d5dad9';
  box(0,1.62,.17,4.43,3.24,.31,trim);
  glass(0,.006,.343,2.18,2.89,2,trim,true);
  for(const d of [-1,1]){
   glass(1.602*d,.018,.345,.97,2.87,1,trim);
   box(1.606*d,1.049,.441,.91,.053,.022,'#b7cbcd');
   for(const u of [1.10,2.133])box(d*u,1.496,.423,u>2?.144:.071,2.992,.117,alloy);
   box(1.59*d,.078,.439,.906,.117,.06,steel);
   box(d*.13,1.135,.524,.039,.60,.025,alloy);
  }
  box(0,2.988,.384,4.396,.305,.202,lintel);
  box(0,3.207,.497,4.553,.154,.687,alloy);
  box(0,3.132,.782,4.436,.057,.088,slate);
  box(0,2.26,.464,2.115,.068,.053,alloy);
  label(0,2.982,.489,.84,.303,'220',lintel,'#155288');
 });
 // 109. Turn the dark stone fascia around the existing corner, with the
 // recessed 365 bay immediately beside the door. Keep the corner waypoint clear.
 edge(109,8,4.5,({box,block,glass,label,rod,floor})=>{
  const clay='#514245',brown='#40383b',trim='#6b5b58';
  box(-.68,1.975,.185,10.41,3.95,.40,brown);
  box(-.68,3.598,.562,10.51,.82,1.19,clay);
  box(-.68,4.018,.562,10.57,.057,1.22,trim);
  for(let i=0;i<9;i++)box(-5.87+i*1.21,3.598,1.161,.017,.80,.02,brown);
  for(const [x,w] of [[-5.58,.64],[-1.10,.62],[2.91,.67]]){
   box(x,1.60,.586,w,3.20,1.08,clay);block(x,.59,w,1.08,0,3.2);
   for(let j=1;j<=3;j++)box(x,j*.8,1.13,w,.015,.02,brown);
  }
  glass(-3.18,.04,.43,3.47,3.09,4,brown);glass(.91,.04,.432,3.22,3.09,4,brown,true);
  glass(3.89,.04,.44,1.17,3.09,1,brown);
  for(const [x,w] of [[-3.18,3.44],[.91,3.19]]){
   box(x,.61,.534,w,1.09,.022,'#728286');
   box(x,1.20,.552,w,.085,.026,'#299b91');box(x,1.285,.551,w,.036,.029,'#437ba2');
  }
  for(const x of [.79,1.03])box(x,1.07,.62,.035,.81,.056,steel);
  box(2.11,1.72,.558,.48,.69,.032,'#eabe46');
  for(let j=0;j<4;j++)box(2.11,1.91-j*.07,.578,.37,.017,.01,'#785622');
  label(-3.19,3.6,1.187,2.98,.50,'365 Auto Bank','#43383b',pale);
  label(1.15,3.575,1.19,2.52,.54,'NH농협은행','#43383b','#fffdf1');
  box(-.405,3.51,1.18,.23,.23,.08,'#efaf24',tube,B.Matrix.RotationX(Math.PI/2));
  for(const s of [-1,1])rod([-.405,3.57,1.2],[-.405+s*.139,3.76,1.2],.067,'#efaf24');
  for(const u of [-4.07,-2.28]){
   box(u,.67,.79,1.12,1.33,.47,'#47565c');box(u,1.35,.752,1.13,.68,.36,'#bec8c5');
   box(u,1.37,.94,.85,.41,.03,dark);box(u,1.39,.962,.73,.28,.021,'#6296a4');
   box(u,.98,1.04,1.16,.09,.36,steel);box(u,.71,1.037,.48,.068,.022,iron);
   block(u,.78,1.12,.65);
  }
  // Landing runs into the existing corner path on the right.
  box(-.63,.008,1.26,10.43,.075,2.56,'#b7b4a9');floor(-.63,1.26,10.43,2.56,.046);
  for(let j=0;j<10;j++)box(-5.3+j*1.02,.047,1.825,.013,.003,1.419,'#948f83');
  for(const x of [-4.68,-1.64])box(x,3.18,.856,.23,.026,.21,'#f4e5af');
  for(const u of [-5.35,-1.36,2.65])box(u,1.6,1.137,.027,3.18,.023,trim);
  block(-.94,.12,9.93,.61,0,3.46);
 });
 edge(109,7,2.42,({box,glass,block})=>{
  box(.47,3.598,.56,5.87,.82,1.18,'#514245');box(.47,4.018,.56,5.91,.057,1.22,'#6b5b58');
  glass(.19,.07,.234,4.41,3.06,5,'#443a3c');
  box(2.61,1.61,.38,.53,3.22,.79,'#514245');block(2.61,.38,.53,.79,0,3.22);
 });
 // 140. The photo predates the current tenant. Retain the architecture,
 // terrace seating and alternating parasols without the former trade name.
 edge(140,0,19.67,({box,block,floor,rod,glass,label})=>{
  const H=.127;
  // Both sides of the deck open onto the inner pedestrian path.
  for(const u of [-9.24,9.52]){
   const end=u>0?8.16:8.53;
   box(u,-.011,(4.37+end)/2,3.31,.049,end-4.37,'#d3cfc2');
   for(let j=1;j<=4;j++)box(u,.015,4.37+j*(end-4.37)/5,3.31,.002,.012,'#aaa598');
  }
  for(const u of [-5.522,1.88,5.59]){
   box(u,.323,4.713,1.21,.57,.554,'#938478');block(u,4.713,1.21,.554,0,.91);
   for(let j=0;j<4;j++)box(u-.43+j*.285,.737+.063*Math.sin(j+u),4.711,.55,.49,.528,j%2?'#507347':'#64854f',leaf);
  }
  box(0,.023,2.17,23.74,.208,4.39,'#b7b2a6');floor(0,2.17,23.74,4.39,H);
  for(const u of [-10.82,10.87]){
   box(u,.406,2.54,.74,.553,1.64,'#766354');block(u,2.54,.74,1.64,H,1.01);
   for(let j=0;j<5;j++)box(u+Math.sin(j)*.119,.761+Math.sin(j*1.5)*.054,2.026+j*.25,.55,.51,.539,j%2?'#607f4e':'#527044',leaf);
  }
  box(0,3.39,1.99,24,.14,4.12,'#acb8b7');box(0,3.45,4.049,24.04,.19,.092,pale);
  for(const x of [-11.66,-7.55,-3.73,0,3.73,7.55,11.66]){
   box(x,1.72,3.82,.112,3.24,.112,steel,tube);block(x,3.82,.11,.11,H,3.26);
   box(x,3.31,2.05,.1,.085,3.86,steel);
  }
  glass(-.14,H,.29,14.87,3.12,14,slate);
  for(const x of [-9.238,9.52])glass(x,H,.33,3.34,3.07,4,steel,true);
  block(0,.17,22,.41,0,3.21);
  label(-9.24,2.986,.48,2.13,.44,'GSIS','#445058',pale);
  box(0,H+.011,2.18,14.98,.022,4.23,'#997a60');
  for(let i=0;i<17;i++)box(0,H+.024,.42+i*.23,14.97,.008,.012,'#684c39');
  for(let j=0;j<5;j++){
   const x=(j-2)*2.911,z=2.46+(j%2)*.21,c=j%2?'#ad5947':'#f4e4c5';
   box(x,1.32,z,.047,2.37,.047,iron,tube);box(x,.895,z,.89,.059,.89,'#c5b099',tube);
   box(x,.208,z,.53,.108,.53,slate,tube);
   box(x,2.506,z,2.50,.405,2.50,c,top);box(x,2.267,z,2.499,.087,2.499,c,tube);
   box(x,2.735,z,.086,.114,.086,iron,tube);
   for(let i=0;i<8;i++){let a=i*Math.PI/4;rod([x,2.635,z],[x+1.18*Math.sin(a),2.295,z+1.18*Math.cos(a)],.021,stone)}
   for(const s of [-1,1]){
    const u=x+s*.736;
    box(u,.586,z,.474,.069,.5,wood);
    for(let i=0;i<3;i++)box(u+.223*s,.81+i*.102,z,.052,.084,.47,wood);
    for(const k of [-1,1])for(const l of [-1,1])box(u+.2*k,k===s?.61:.36,z+l*.212,.04,k===s?.925:.43,.04,iron);
   }
   block(x,z,2,.96,H,1.1);
  }
  for(let i=0;i<=12;i++)box(-7.48+1.247*i,.668,4.197,.048,1.05,.049,iron);
  for(let j=0;j<3;j++)box(0,.42+j*.38,4.197,15,.053,.048,iron);
  block(0,4.197,15,.065,H,1.2);
 });
 // Thin steel return hoops, a low rail, and occasional parked bicycles.
 function rack({box,rod,line,block},u,v,count=5,bikes=[1,3]){
  const step=.685,w=(count-1)*step;
  for(const dz of [-.41,.41])box(u,.065,v+dz,w+.34,.091,.078,steel);
  for(let j=0;j<count;j++){
   const x=u-w/2+j*step;
   line([[x,.08,v-.4],[x,.65,v-.4],[x,.753,v-.347],[x,.786,v-.237],[x,.786,v+.233],[x,.753,v+.345],[x,.65,v+.4],[x,.08,v+.4]],.048,steel);
   if(!bikes.includes(j))continue;
   const a=x+.158,c=j%3?'#356276':'#b36a40',f=v+.135;
   for(const z of [f-.539,f+.539]){
    const pts=Array.from({length:17},(_,k)=>[a,.335+.31*Math.cos(k*Math.PI/8),z+.31*Math.sin(k*Math.PI/8)]);
    line(pts,.046,dark);
    for(let k=0;k<4;k++)rod(pts[k*2],pts[k*2+8],.009,steel);
   }
   const A=[a,.335,f-.539],D=[a,.317,f-.067],T=[a,.72,f-.193],F=[a,.681,f+.37];
   line([A,D,T,A],.04,c);line([T,F,D],.043,c);
   rod([a,.335,f+.539],[a,1.038,f+.302],.035,iron);
   rod([a-.234,1.038,f+.302],[a+.234,1.038,f+.302],.041,dark);
   box(a,.816,f-.214,.143,.069,.264,dark);
   rod(T,[a,.8,f-.21],.037,steel);
  }
  block(u,v+.1,w+.54,1.8,0,1.02);
 }
 // Shinyang humanities library: a light open frame, not an enclosed shop.
 edge(4,7,1.94,({box,glass,label,block,floor})=>{
  glass(0,.02,.24,4.72,3.29,6,slate,true);
  box(0,3.484,.51,5.28,.228,1.19,steel);
  box(0,.008,.918,5.05,.063,1.91,stone);floor(0,.918,5.05,1.91,.04);
  for(const u of [-2.36,2.36])box(u,1.702,.302,.154,3.38,.47,pale);
  box(1.952,1.49,.75,.426,2.98,.232,'#12649e');
  label(1.952,1.712,.877,.419,2.015,'우리은행','#0868ad','#ffffff',true);
  block(1.952,.75,.43,.24,0,2.98);block(0,.119,4.86,.29,0,3.38);
 });
 edge(4,5,4.38,({box,glass,block,floor,rod,line})=>{
  glass(0,0,.127,7.04,3.35,7,slate);
  box(0,.013,1.18,7.06,.078,2.37,'#b5afa1');floor(0,1.18,7.06,2.37,.052);
  for(const x of [-3.39,-1.13,1.13,3.39]){
   const hoop=[[x,.044,2.073],[x,1.27,2.19],[x,2.14,2.22]];
   for(let i=1;i<=7;i++){const a=i*Math.PI/14;hoop.push([x,2.14+.67*Math.sin(a),1.55+.67*Math.cos(a)])}
   hoop.push([x,2.81,.38],[x,.04,.38]);line(hoop,.075,pale);
   block(x,2.10,.07,.12,0,2.75);
  }
  for(const z of [.41,1.52])box(0,2.81,z,6.86,.078,.071,pale);
  for(const x of [-2.26,0,2.26]){
   for(let i=0;i<4;i++)box(x,.498,.847+i*.138,2.11,.064,.123,wood);
   for(let i=0;i<3;i++)box(x,.689+i*.147,.83,2.11,.12,.054,wood);
   for(const s of [-1,1]){
    const u=x+s*.756;
    rod([u,.093,1.22],[u,1,.762],.063,iron);box(u,.082,1.103,.134,.061,.54,iron);
   }
   block(x,1,2.08,.55,0,1.03);
  }
 });
 edge(4,6,2.22,({box,glass,block})=>{
  box(0,.014,1.032,4.42,.045,2.13,'#bdbbb2');
  glass(0,.02,.163,4.29,3.32,4,slate);
  for(const x of [-1.09,0,1.09])box(x,1.67,.241,.042,3.26,.064,steel);
  box(.04,3.48,.37,4.71,.18,.87,steel);
  block(.04,.12,4.5,.215,0,3.35);
 });
 edge(4,7,6.48,a=>{a.box(0,.005,1.106,3.99,.059,2.214,'#bdbbb1');rack(a,0,1.01,6,[0,2,3])});
 // 12. The recessed gallery is behind the open pilotis. Do not claim an
 // individual cafe entrance. The lower doors meet the existing slope.
 edge(12,15,3.7,({box,glass,block,floor,rod})=>{
  const deck=94.23-88.65926;
  glass(-1.32,deck,-2.13,16.12,3.56,13,slate);
  glass(.26,deck,-1.98,3.13,3.17,4,steel,true);
  box(-1.32,deck+3.29,-1.46,16.7,.16,1.62,pale);
  box(-1.32,deck+.018,-1.61,16.7,.038,.68,'#a3a39a');
  glass(-2.92,.005,.089,9.31,5.21,9,iron);
  box(2.755,1.466,.132,3.027,2.926,.21,'#8e938f');
  glass(2.81,2.908,.178,2.72,2.323,4,slate,true);
  box(2.8,2.190,.97,2.91,1.436,1.97,'#ada799');
  floor(2.8,.97,2.91,1.97,2.908);
  for(const x of [1.41,2.12,2.83,3.54,4.25])box(x,2.911,1.23,.011,.007,1.44,'#797d79');
  box(2.78,5.24,.637,3.59,.139,1.41,pale);
  for(const v of [.38,1.12,1.86])box(1.386,3.343,v,.04,.89,.04,slate);
  for(const y of [3.219,3.508,3.782])rod([1.386,y,.35],[1.386,y,1.90],.048,slate);
  block(1.386,1.125,.061,1.59,2.39,3.79);
  box(1.33,2.905,.966,.13,.074,1.96,'#e7b937');box(-1.65,5.47,.118,12.84,.204,.296,stone);
  for(const x of [-7.37,-4.86,-2.35,.16,1.381,4.285])box(x,2.643,.163,.125,5.25,.301,stone);
  block(-1.66,.09,12.02,.186,0,5.39);
  // An amber arris and a return at the exposed, downhill side.
  box(1.381,2.397,1.94,.112,1.033,.062,stone);
  for(const v of [.68,1.58])box(2.779,5.161,v*.7,.39,.021,.123,'#f7eacf');
 });
 edge(12,14,5.5,({box,glass})=>{
  glass(-.1,5.57,-2.17,11.85,3.56,9,slate);
  box(-.1,8.87,-1.47,11.86,.134,1.59,pale);
  glass(-2.99,2.43,.095,5.87,2.78,6,iron);
  box(-2.87,5.47,.115,6.21,.204,.294,stone);
 });
 // Photo IDs 1, 5, 6, 7, 10, 14, 19, 22, 24 and 31. Each marker is fitted to the
 // nearest clear strip beside the mapped walk, never to a road centreline.
 const bays=[
  [966,-231.101,491.321,.8,.6,5.1,2.8,'blue'],
  [970,-10,767.02,-.035,.999,7.2,2.72,'blue',true],
  [971,89.11,609.89,.91,-.415,4.84,2.8,'brick'],
  [972,141.779,641.378,.87,-.49,4.9,2.74,'brick'],
  [975,-279.22,-79.11,.982,.19,5.72,2.79,'brick'],
  [987,-46.2,-214.3,-1,.06,5.8,2.8,'blue'],
  [996,-329.47,736.9,.998,.07,5.66,2.82,'stone',true],
  [979,545.856,457.443,-0.053,-0.999,4.04,2.52,'brick'],
  [984,17.446,-1008.671,-1,0,4.04,2.52,'stone'],
  [989,-129.72,-321.59,0.098,-0.995,4.04,2.52,'blue']
 ];
 const paint=new Map();
 function parkingPaint(ground){
  if(paint.has(ground))return paint.get(ground);
  const mat=new B.StandardMaterial('out149-paint-'+ground,S);
  const tex=new B.DynamicTexture('out149-pavement-'+ground,{width:768,height:384},S,true);
  const g=tex.getContext(),blue=ground==='blue',brick=ground==='brick';
  g.fillStyle=blue?'#267eb3':brick?'#9f7160':'#a7a9a4';g.fillRect(0,0,768,384);
  if(!blue){
   const w=brick?36:74,h=brick?18:37;
   g.fillStyle='#2b27241c';
   for(let y=0;y<384;y+=h){
    g.fillRect(0,y,768,1.4);
    for(let x=(y/h%2)*w/2;x<768;x+=w)g.fillRect(x,y,1.4,h);
   }
  }
  g.strokeStyle=g.fillStyle='#fffdf5';g.lineWidth=10;g.strokeRect(10,10,748,364);
  g.lineWidth=7;g.lineJoin=g.lineCap='round';
  for(const x of [319,386]){g.beginPath();g.arc(x,233,10,0,2*Math.PI);g.stroke()}
  g.beginPath();g.moveTo(319,219);g.lineTo(367,219);g.lineTo(382,202);g.lineTo(386,232);g.lineTo(375,158);g.lineTo(356,158);g.stroke();
  g.font='bold 96px sans-serif';g.fillText('P',410,238);
  g.textAlign='center';g.font='bold 39px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  g.fillText('개인형이동장치 주차',384,311,480);
  tex.update();mat.diffuseTexture=tex;mat.specularColor=B.Color3.Black();
  mat.emissiveColor=new B.Color3(.13,.13,.13);paint.set(ground,mat);return mat;
 }
 for(const [seq,x,z,a,b,w,d,finish,bikes] of bays){
  const L=Math.hypot(a,b),nx=a/L,nz=b/L,y=world.floorAt(x,z,world.height(x,z));
  site('pm'+seq,null,x,z,y,nx,nz,o=>{
   const {box,rod,label,pos,block}=o;
   const pad=B.MeshBuilder.CreatePlane('out149-mark-'+seq,{width:w,height:d},S);
   pad.position.set(...pos(0,.033,0));pad.rotation.set(Math.PI/2,Math.atan2(-nx,-nz),0);
   pad.material=parkingPaint(finish);pad.isPickable=false;pad.metadata={renderRole99:'building'};
   pad.freezeWorldMatrix();C.viewDistance98?.register?.(pad,'building');
   box(0,-.045,0,w+.18,.132,d+.16,finish==='brick'?'#916857':'#aeafa6');
   box(0,.066,-d/2-.046,w+.24,.153,.14,stone);
   const sx=seq===966?0:-w*.5+.511;
   box(sx,.975,-d/2,.071,1.96,.071,steel,tube);block(sx,-d/2,.11,.11);
   box(sx,1.792,-d/2,.82,.594,.055,'#1a446e');
   label(sx,1.817,-d/2+.034,.78,.35,'P   킥보드','#183f68','#ffffff');
   box(sx,1.586,-d/2+.036,.717,.027,.014,'#72b6ce');
   // 301: the marked strip sits under an open-sided shelter.
   if(seq===984){
    for(const u of [-1.92,1.92]){
     for(const v of [-1.14,1.14]){
      box(u,1.225,v,.074,2.45,.074,steel);
      block(u,v,.074,.074,0,2.45);
     }
     box(u,2.424,0,.086,.112,2.66,iron);
    }
    box(0,2.491,0,4.23,.074,2.71,'#ccd1cd');
    for(const v of [-1.33,1.33])box(0,2.47,v,4.26,.105,.066,slate);
   }
   if(seq===966)for(const u of [-1.59,1.59]){
    for(let j=0;j<4;j++)box(u,.52,-1.96+j*.107,1.85,.061,.095,wood);
    for(let j=0;j<3;j++)box(u,.686+j*.117,-1.994,1.85,.098,.046,wood);
    for(const k of [-.69,.69]){box(u+k,.256,-1.79,.083,.53,.362,iron);box(u+k,.70,-2,.044,.615,.057,iron)}
    block(u,-1.82,1.85,.53,0,.98);
   }
   if(bikes){
    const u=seq===970?-1.82:-1.408;
    rack(o,u,-.14,seq===970?5:4,[0,2]);
   }
   const colors=['#516865','#dda644','#26927d','#414e62'];
   const count=seq===971||seq===975?1:seq===970?3:2;
   for(let j=0;j<count;j++){
    const u=w*.5-.52-j*.56,v=-.197+.125*Math.sin(seq+j),c=colors[(j+seq)%4];
    const pt=(t,h)=>[u+t*(j%2?.17:-.074),h,v+t];
    for(const t of [-.486,.495]){
     const p=pt(t,.152);
     rod([p[0]-.048,p[1],p[2]],[p[0]+.048,p[1],p[2]],.235,dark);
     rod([p[0]-.052,p[1],p[2]],[p[0]+.052,p[1],p[2]],.107,steel);
    }
    rod(pt(-.454,.166),pt(.351,.166),.104,iron,cube);
    rod(pt(-.317,.221),pt(.271,.221),.028,c,cube);
    rod(pt(.348,.17),pt(.46,.397),.074,slate);
    rod(pt(.495,.153),pt(.407,1.263),.063,c);
    rod(pt(.435,.977),pt(.414,1.158),.079,dark);
    const [h,,k]=pt(.407,1.262);rod([h-.245,1.262,k],[h+.245,1.262,k],.044,dark);
    box(h,1.274,k,.104,.068,.097,slate);
    rod(pt(-.187,.158),[u-.124,.04,v-.227],.018,iron);
    block(u,v,.335,1.068,0,1.3);
   }
  });
 }
 // SNU campus map bicycle stands. Keep each group off the through path.
 for(const [seq,x,z,a,b,bikes] of [
  [1000,32.01,68.67,0.682,-0.731,[0,2]],
  [1008,-132.476,-30.027,0.923,-0.384,[1]],
  [1028,522.146,173.882,-0.409,0.913,[1,3]]
 ]){
  const L=Math.hypot(a,b),y=world.floorAt(x,z,world.height(x,z));
  site('rack'+seq,null,x,z,y,a/L,b/L,o=>{
   if(seq===1028)o.box(0,-.03,0,2.94,.077,2.11,'#bdbab0');
   rack(o,0,0,4,bikes);
  });
 }
 const off=world.registerLocalBlocker('out149-furniture',(x,z,r,feet)=>{
  for(const group of obstacles){
   if(Math.abs(x-group.X)>20+r||Math.abs(z-group.Z)>20+r)continue;
   for(const o of group.items){
   const dx=x-o.x,dz=z-o.z;
   if(Math.abs(dx)>o.r||Math.abs(dz)>o.r||feet>o.hi||feet<o.lo-1.82)continue;
   const a=Math.max(0,Math.abs(-o.nz*dx+o.nx*dz)-o.a),b=Math.max(0,Math.abs(o.nx*dx+o.nz*dz)-o.b);
   if(a*a+b*b<r*r)return true;
   }
  }
  return false;
 });
 const clear=world.registerLocalFloor('out149-thresholds',(x,z,feet)=>{
  for(const f of floors){
   if(Math.abs(x-f.X)>16||Math.abs(z-f.Z)>16||feet<f.y-.38)continue;
   const [u,v]=f.loc(x,z);
   if(Math.abs(u-f.u)<=f.w&&Math.abs(v-f.v)<=f.d)return f.y;
  }
 });
 S.onDisposeObservable.addOnce(()=>{clear();off()});
};
