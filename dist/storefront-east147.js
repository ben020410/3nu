/* 관정관 후생시설 보행로와 동원관 공용 현관.
   서울대학교 중앙도서관 VR 11920, snumall.tistory.com/328, 캠퍼스맵 동원생활관.
   점포 순서는 보행로 사진 기준. 문의 위치와 폭은 기존 모델 기둥 사이에 맞춘 추정값이다.
   창가 좌석·조명은 후생시설 보행로 쪽 통창에만 표현한다. 내부 진입 기능은 없다. */
window.buildEast147=function buildEast147(C){
 'use strict';
 const B=window.BABYLON,{scene,nav}=C,s=nav.library17;
 if(!s||scene._east147)return;
 const unit=B.VertexData.CreateBox({size:1}),round=B.VertexData.CreateCylinder({diameter:1,height:1,tessellation:10}),color=new Map(),built=[];
 const matte=new B.StandardMaterial('east147-metal',scene);
 matte.diffuseColor=new B.Color3(.86,.86,.86);matte.emissiveColor=new B.Color3(.2,.2,.2);matte.specularColor=new B.Color3(.07,.07,.07);
 const atlas=new B.DynamicTexture('east147-letters',{width:1024,height:512},scene,true),g=atlas.getContext();
 atlas.hasAlpha=true;atlas.anisotropicFilteringLevel=4;
 const type=new B.StandardMaterial('east147-signs',scene);
 type.diffuseTexture=atlas;type.useAlphaFromDiffuseTexture=true;type.transparencyMode=B.Material.MATERIAL_ALPHATEST;type.alphaCutOff=.35;
 type.emissiveColor=new B.Color3(.55,.55,.55);type.specularColor=B.Color3.Black();type.backFaceCulling=false;
 // Compressed shop interiors sit between the original opaque shell and the new glazing.
 // Photo guide: https://snumall.tistory.com/328 (관정관) and SNU Library VR 11920.
 const fabric=new B.DynamicTexture('east147-interiors',{width:1536,height:1024},scene,true),ctx=fabric.getContext();
 fabric.anisotropicFilteringLevel=4;
 const lined=new B.StandardMaterial('east147-room',scene);
 lined.diffuseTexture=fabric;lined.specularColor=B.Color3.Black();lined.emissiveColor=new B.Color3(.28,.28,.28);
 const glass=new B.StandardMaterial('east147-glazing',scene);
 glass.diffuseColor=new B.Color3(.7,.86,.97);glass.emissiveColor=new B.Color3(.24,.3,.36);
 glass.specularColor=new B.Color3(.42,.47,.49);glass.alpha=.225;glass.backFaceCulling=false;
 // Four small strips share one texture. No imported logos, photographs or menu claims.
 function room(row){
  const q=ctx,W=1536,H=256,up=row>1,bread=row===1;
  q.save();q.translate(0,H*row);q.beginPath();q.rect(0,0,W,H);q.clip();
  const rect=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(x,y,w,h)};
  const oval=(x,y,w,h,c)=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,w,h,0,0,Math.PI*2);q.fill()};
  const grad=(y,h,stops)=>{const g=q.createLinearGradient(0,y,0,y+h);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
  const glow=(x,y,r,c)=>{const g=q.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,182,83,0)');rect(x-r,y-r,2*r,2*r,g)};
  rect(0,0,W,H,grad(0,H,['#192329','#47423c','#504438','#2b292a','#201e20']));
  rect(0,30,W,103,grad(30,103,['#473b33','#8d7255','#504237']));
  for(let i=0;i<106;i++)rect(i*15,30,1,102,'#3d322c51');
  for(let x=20;x<W;x+=93){rect(x,1,2,22,'#090f13');rect(x+1,17,42,3,'#202426');}
  for(let x=50;x<W;x+=188){glow(x,22,50,'#ffeac098');oval(x,22,6,2.1,'#fff7d6')}
  if(up){
   rect(0,101,W,23,grad(101,23,['#997445','#f6c77c','#413327']));rect(0,121,W,25,'#282627');
   for(let x=18;x<W;x+=74){rect(x,123,2,22,'#473c33');rect(x+4,138,50,5,'#9f7651');rect(x+12,143,4,38,'#453e39')}
   for(let x=180;x<W;x+=405){rect(x,34,70,116,'#453f3d');rect(x,40,3,107,'#302e29')}
   if(row===3){for(let i=0;i<5;i++){rect(135+i*85,26,6,145,'#202326');rect(142+i*85,35,77,113,'#34545970')}
    rect(135,23,430,7,'#101f24');rect(80,139,525,8,'#a22c2c');rect(80,144,525,36,'#1f2d308d');}
   for(let x=100;x<W;x+=335){glow(x,74,85,'#ffe5b84b');rect(x,44,2,24,'#302927');oval(x,70,5,3,'#ffebbc')}
  }else if(bread){
   // From the lane, the photographed glazing reads as one dark frontage with
   // a modest display set back from it. Keep the doorway and both ends open.
   rect(0,0,W,H,grad(0,H,['#15252c','#2f3b3e','#495453','#354241','#253338']));
   rect(0,21,W,9,'#1d2b32');
   rect(0,29,W,2,'#566063');
   rect(0,72,W,2,'#53605f');
   for(let x of [42,241,1040,1202])rect(x,31,3,216,'#202e3266');
   for(const [x,w] of [[38,191],[1056,134]]){
    rect(x,88,w,107,grad(88,107,['#202e34','#344448','#263337']));
    rect(x,89,w,2,'#586568');rect(x,194,w,3,'#64665e');
   }
   rect(258,39,752,169,'#233033');rect(266,42,736,163,grad(42,163,['#332f2b','#65503b','#665540','#3b332c']));
   for(const x of [427,623,836])rect(x,42,1,140,'#342f2c80');
   // Keep objects visibly seated on the timber instead of lining every pane with merchandise.
   rect(266,44,736,7,grad(44,7,['#2d221a80','#2d221a00']));
   rect(274,44,719,3,'#e4ce9d');rect(274,47,719,36,grad(47,36,['#ffcf7940','#ffbb4815','#ffcc7400']));
   for(const [x,y] of [[365,50],[635,50],[908,50]]){glow(x,y,104,'#f9c57347');oval(x,y,5,2,'#ffe7b5')}
   const shelf=(x,y,w)=>{
    rect(x-3,y+4,w+6,14,grad(y+4,14,['#1c1814a1','#19150f00']));
    for(let t of [x+14,x+w-17]){rect(t,y+4,4,8,'#372f25');rect(t-3,y+5,9,2,'#604532')}
    rect(x,y,w,6,'#926b43');rect(x,y,w,1.8,'#e5c593');rect(x+5,y+6,w-10,1.5,'#b9824a');
   };
   const tray=(x,y,w)=>{
    oval(x,y-1,w*.49,3.5,'#31261ec0');rect(x-w/2,y-4,w,4,'#b7a185');rect(x-w/2,y-4,w,1.4,'#ebdcc1');
   };
   const score=(x,y,w,h,colour)=>{
    q.save();q.translate(x,y);q.rotate(-.64);oval(0,0,w,h,colour);q.restore();
   };
   function loaf(x,y,w,h,tone){
    q.save();q.translate(x,y);q.scale(w/76,h/40);
    q.beginPath();q.moveTo(-36,-2);q.bezierCurveTo(-41,-9,-34,-23,-24,-28);
    q.bezierCurveTo(-4,-40,21,-35,31,-21);q.quadraticCurveTo(42,-5,32,-2);
    q.quadraticCurveTo(-1,2,-36,-2);q.closePath();
    q.fillStyle=grad(-36,36,['#f0bb69',tone,'#a55e2a','#63371c']);q.fill();
    q.strokeStyle='#8d552c';q.lineWidth=1.4;q.stroke();
    for(const [dx,dy] of [[-18,-21],[-1,-24],[15,-22]]){
     score(dx,dy,10,2.9,'#994d24');score(dx+1,dy+1,8,1.9,'#f1cf8e');
    }
    for(let i=0;i<18;i++)oval((i*19%53)-26,-5-(i*11%10),.85,.67,'#ebc38f');
    q.restore();
   }
   function longBread(x,y,angle){
    q.save();q.translate(x,y);q.rotate(angle);
    oval(0,0,9,34,'#764021');oval(0,-1,8,33,grad(-32,60,['#ffca6e','#c08039','#a35328']));
    for(let i=-20;i<=20;i+=10){score(-1,i,7,2.3,'#8d4820');score(.4,i+1,6,1.4,'#f8d185')}
    q.restore();
   }
   function crescent(x,y,scale,tilt){
    q.save();q.translate(x,y);q.scale(scale,scale);q.rotate(tilt);
    oval(0,-1,27,2,'#48281988');
    q.beginPath();q.moveTo(-28,-1);q.bezierCurveTo(-23,-17,-10,-22,0,-22);
    q.bezierCurveTo(15,-22,25,-11,28,-1);q.quadraticCurveTo(22,1,13,-4);
    q.quadraticCurveTo(0,-8,-12,-4);q.quadraticCurveTo(-23,1,-28,-1);
    q.fillStyle=grad(-22,22,['#f6c477','#c57830','#8c431c']);q.fill();
    for(const [dx,dy,r,h,angle] of [[-15,-9,6,8,.68],[15,-9,6,8,-.68],[-8,-13,6,9,.36],[8,-13,6,9,-.36],[0,-14,7,10,0]]){
     q.save();q.translate(dx,dy);q.rotate(angle);
     oval(0,0,r,h,grad(-h,2*h,['#ffdb92','#d08a37','#97441c']));oval(-1,-h*.54,r*.65,1.2,'#ffd17f');q.restore();
    }
    q.restore();
   }
   // The exact products are illustrative. Vary their silhouettes and leave space between trays.
   shelf(295,127,411);tray(388,127,151);loaf(353,123,58,33,'#c57533');loaf(420,123,51,26,'#d59547');
   tray(599,127,131);crescent(564,123,.94,-.035);crescent(629,123,.8,.046);
   shelf(785,151,178);
   for(const [dx,dy,r] of [[-31,-44,-.37],[-10,-54,-.13],[13,-51,.21],[32,-38,.43]])longBread(873+dx,150+dy,r);
   rect(826,121,96,29,grad(121,29,['#c09d6c','#976a44','#805333']));
   for(let i=0;i<5;i++)rect(826,122+i*6,96,1.5,'#e1bd83');
   rect(821,117,106,6,'#e0bd86');
   for(const [x,y] of [[449,126],[642,126],[908,150]]){rect(x,y-6,17,7,'#eee6ce');rect(x+2,y-4,10,1,'#846b52')}
   // Low counter with a single cake stand and a pair of small fruit tarts.
   q.save();q.translate(0,4);
   rect(318,183,433,7,'#9b754c');rect(318,182,433,2,'#e4d5b7');
   rect(360,168,84,4,'#d8cbb5');rect(399,172,7,9,'#c6b79b');rect(381,179,42,3,'#dccbb5');
   rect(371,147,62,21,grad(147,21,['#fff2d5','#eac896','#a16d45']));rect(371,157,62,3,'#a76136');
   for(const dx of [379,390,415,425])oval(dx,146,5,4,'#b54335');
   tray(628,182,143);
   for(const x of [589,659]){
    oval(x,173,24,6,'#854620');oval(x,169,23,5,'#dba05c');oval(x,167,18,3.5,'#f3ddaf');
    const berry=x===589;
    for(let k=0;k<(berry?6:4);k++)oval(x-13+k*(berry?5:8),164-(k%2)*(berry?2:3),berry?3.2:4.6,berry?3:4.4,berry?'#4b3e4a':'#bc4530');
    oval(x+5,158,4,1.6,'#718547');
   }
   q.restore();
  }else{
   for(let x=116;x<1200;x+=680){rect(x,40,400,56,'#161b20');for(let i=0;i<4;i++){
    const t=x+5+i*99;rect(t,44,94,48,'#a0b9c4');rect(t+6,51,45,4,'#42555a');
    for(let j=0;j<6;j++)rect(t+6,61+j*4,26+(j*7)%19,1.5,'#65747c');oval(t+70,70,11,13,i===1?'#82583d':'#658c95')}}
   rect(0,143,W,113,grad(143,113,['#967257','#5e4534','#422e28']));
   for(let x=0;x<W;x+=10)rect(x,150,2,103,'#50362584');
   for(let x=40;x<W;x+=113){
    const n=Math.floor(x/113);if(n%3===0){rect(x,96,91,45,'#27282a');rect(x+4,100,83,12,'#777165');rect(x+7,124,70,12,'#857c72');}
    else{rect(x,109,20,31,n%2?'#a99374':'#bd6156');rect(x+22,120,25,19,'#856b55');rect(x,106,20,4,'#3c3330')}
   }
   rect(0,139,W,6,'#d2a26d');rect(0,145,W,5,'#282b2b');
  }
  if(!up){
   // Recessed door return, shaded lobby and warm downlights between the display windows.
   const door=bread?1383:682;
   rect(door-156,0,312,256,grad(0,256,['#243032','#4f5954','#3d4845','#21282b']));
   rect(door-137,58,274,12,'#7f7767');rect(door-98,71,196,125,'#222d2f');
   rect(door-78,76,154,110,'#303c3b');rect(door-4,77,7,108,'#232e2c');
   for(let x of [door-87,door+87]){
    glow(x,34,42,'#ffe7ac82');oval(x,34,12,2.5,'#fff3d1');
    rect(x-2,60,4,135,'#697b76');
   }
   if(!bread){
    // A painted cup print on a warm cream ground, like the window-height poster in the reference.
    const x=1065;rect(x,81,173,118,'#f1dfc4');rect(x,162,173,37,'#a84a3b');
    oval(x+87,133,50,49,'#b14937');oval(x+87,167,53,6,'#743229');
    rect(x+58,111,58,53,'#eac992');oval(x+87,164,29,4,'#f5dba9');
    oval(x+87,111,32,6,'#f8e9bc');oval(x+87,111,26,4,'#6e4029');
    rect(x+57,131,60,16,'#9a2a22');oval(x+87,139,6,5,'#f5e5ca');
    for(let i=0;i<3;i++)rect(x+35,177+i*5,103-i*10,1.4,'#f7e9d5');
   }
  }
  // Soft skylight only. No diagonal bands across the glass or doors.
  rect(0,0,W,H,grad(0,H,['#afc7d216','#a6c5cf04','#162a3009']));
  q.restore();
 }
 for(let r=0;r<4;r++)room(r);
 fabric.update();lined.freeze();glass.freeze();
 const steel='#747b7c',trim='#b6b9b6',onyx='#273035',soot='#374248';
 function batch(id,o,[a,b],base){
  const solid={positions:[],normals:[],indices:[],colors:[]},ink={positions:[],normals:[],indices:[],uvs:[]};
  const rooms={positions:[],normals:[],indices:[],uvs:[]},windows={positions:[],normals:[],indices:[],colors:[]};
  function pane(x,y,z,w,h,row){
   const data=row===undefined?windows:rooms,k=data.positions.length/3;
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    point(data,x+(.5-u)*w,y+(.5-v)*h,z);data.normals.push(-b,0,a);
    if(row!==undefined)data.uvs.push(u,1-(row+.008+v*.984)/4);
    else data.colors.push(...(v?[.49,.65,.67,1]:[1,1,1,1]));
   }
   data.indices.push(k,k+2,k+1,k,k+3,k+2);
  }
  function point(data,x,y,z){data.positions.push(o[0]+a*x-b*z,base+y,o[1]+b*x+a*z)}
  function box(x,y,z,w,h,d,hex,shape=unit){
   const k=solid.positions.length/3;
   if(!color.has(hex))color.set(hex,B.Color3.FromHexString(hex));
   const c=color.get(hex),{positions:p,normals:n}=shape;
   for(let i=0;i<p.length;i+=3){
    point(solid,x+p[i]*w,y+p[i+1]*h,z+p[i+2]*d);
    solid.normals.push(a*n[i]-b*n[i+2],n[i+1],b*n[i]+a*n[i+2]);solid.colors.push(c.r,c.g,c.b,1);
   }
   for(const i of shape.indices)solid.indices.push(k+i);
  }
  function sign(row,x,y,z,w,h,paint){
   const k=ink.positions.length/3,v=1-row/6;
   g.save();g.translate(512,(row+.5)*512/6);g.textAlign='center';g.textBaseline='middle';g.font='900 76px Arial, sans-serif';
   const word=(t,c,dx=0,width=990)=>{g.fillStyle='#19262c';g.fillText(t,dx+3,row===0?13:5,width);g.fillStyle=c;g.fillText(t,dx,row===0?8:0,width)};
   paint(word);g.restore();
   for(const [u,t] of [[0,0],[1,0],[1,1],[0,1]]){
    point(ink,x+(.5-u)*w,y+(.5-t)*h,z);
    ink.normals.push(-b,0,a);ink.uvs.push(u,v-t/6);
   }
   ink.indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  function finish(){
   for(const [data,material,part] of [[solid,matte,'frame'],[ink,type,'text'],[rooms,lined,'interior'],[windows,glass,'glass']]){
    if(!data.indices.length)continue;
    const mesh=new B.Mesh('east147-'+id+'-'+part+'-'+built.length,scene),vd=new B.VertexData();
    Object.assign(vd,data);vd.applyToMesh(mesh);mesh.material=material;mesh.isPickable=false;
    mesh.metadata={buildingId:id,facilityId:id,renderRole99:'building'};
    mesh.freezeWorldMatrix();C.viewDistance98?.register?.(mesh,'building');built.push(mesh);
   }
  }
  // A narrow reflective transom, separate leaves with paired tubular pulls and a recessed threshold.
  function door(x,z,frame,wide=2.08){
   box(x,1.32,z,wide+.26,2.64,.08,frame);
   for(let i of [-1,1]){
    box(x+i*wide*.25,1.265,z+.05,wide/2-.067,2.41,.041,i>0?'#293c40':'#354749');
    box(x+i*wide*.25,1.902,z+.074,wide/2-.07,.99,.014,i>0?'#475957':'#506568');
    box(x+i*wide*.25,.182,z+.076,wide/2-.07,.18,.017,steel);
    box(x+i*.139,1.13,z+.155,.032,.68,.035,trim);
    for(let y of [.815,1.444])box(x+i*.139,y,z+.109,.032,.033,.096,trim);
   }
   box(x,2.55,z+.072,wide+.05,.085,.105,steel);
   box(x,.045,z+.08,wide+.22,.09,.21,'#969a97');
  }
  return {box,sign,door,finish,pane};
 }
 // The annex's existing glass lies on d=-26. Keep its stone piers, through route and overhead bridge clear.
 {
  const {box,door,sign,finish,pane}=batch('329398175',[s.origin[0]-26*s.v[0],s.origin[1]-26*s.v[1]],s.u,s.base);
  const panes=(x1,x2,n)=>{
   const pitch=(x2-x1)/n;
   for(let i=0;i<n;i++){
    const x=x1+pitch*(i+.5);
    box(x,1.52,.084,pitch-.02,2.99,.026,['#4c636a','#4e6368','#567175','#455f67'][i%4]);
    box(x,.77,.103,pitch-.02,1.21,.019,['#64706d','#6d7975','#737c76'][i%3]);
    box(x,1.58,.107,pitch-.03,.36,.021,'#384b4c');
    box(x,2.71,.108,pitch-.03,.45,.018,'#34454a');
    box(x-pitch/2,1.565,.127,.044,3.13,.085,onyx);
    if(i%2===0)box(x,2.76,.128,.24,.039,.03,'#f8edcd');
    if(i%3!==1)box(x,2.285,.127,pitch*.63,.029,.024,'#c9bfa5');
    box(x,.946,.127,pitch-.053,.042,.022,'#8b9794');
    box(x,1.649,.129,pitch-.057,.039,.019,'#435758');
   }
   for(const y of [.145,2.48,3.012])box((x1+x2)/2,y,.131,x2-x1,.051,.054,onyx);
  };
  // The room above both shops continues along the annex. Its supporting piers are left intact.
  const mullion='#25363b',bronze='#715440',walnut='#805037';
  for(let i=0;i<7;i++){
   const left=i===0?39:38+12*i,right=48+12*i,x=(left+right)*.5,w=right-left;
   const sill=i>=3&&i<=5?4.19:3.68,top=6.295,h=top-sill;
   pane(x,sill+h*.5,.097,w,h,i%2===0?2:3);
   box(x,sill+.035,.257,w,.096,.43,'#4c5150');
   box(x,top-.087,.219,w,.178,.399,'#303e41');
   box(x,top-.202,.285,w,.042,.316,'#a18e79');
   box(x,sill-.072,.237,w,.149,.28,'#465659');
   if(i===2)box(x,3.43,.149,w,.38,.124,'#3c4e55');
   // Window-side desks and lounge chairs sit behind the glass. Dimensions are visual estimates.
   for(let j=0;j<5;j++){
    const u=left+(j+.5)*w/5,desk=i===1||i===2||i===4;
    box(u,sill+.663,.259,desk?w/5-.023:.78,.079,.265,desk?'#be8951':'#b47245',desk?unit:round);
    if((i+j)%4===1){box(u-.15,sill+.79,.268,.12,.173,.097,'#e3dfcf',round);box(u-.15,sill+.883,.268,.133,.024,.104,'#c3ac8c',round)}
    for(const d of [-.24,.24])box(u+d,sill+.346,.227,.046,.601,.061,'#372c28');
    const seat=u+(j%2?-.56:.55);
    box(seat,sill+.468,.25,.547,.143,.245,'#46342c');
    box(seat,sill+.659,.194,.552,.358,.103,desk?'#70634c':'#653e36');
    if(!desk)for(let side of [-1,1])box(seat+side*.254,sill+.589,.286,.072,.179,.204,'#633f36');
    for(const z of [-.204,.204])box(seat+z,sill+.241,.299,.044,.39,.048,'#241f20');
    if((j+i)%2===0){
     box(u,top-.402,.253,.026,.486,.029,'#27292a');
     box(u,top-.651,.245,.121,.136,.09,'#3b3834');
     box(u,top-.73,.246,.252,.066,.128,'#2d302e');
     box(u,top-.774,.245,.214,.027,.094,'#fff3cd');
    }
   }
   pane(x,sill+h/2,.424,w,h);
   for(let j=0;j<=6;j++){
    const u=left+j*w/6;
    box(u,sill+h/2,.455,.052,h,.069,mullion);
    if((j+i)%4===1&&j<6){
     box(u+w/12,top-.877,.46,w/6,.05,.055,mullion);
     box(u+w/12,top-.941,.46,.18,.04,.066,steel);
    }
   }
   for(let side of [left,right])box(side,sill+h/2,.209,.102,h,.491,'#303a3b');
  }
  // Recessed coffee and bakery windows flank two independent vestibules.
  for(const [left,right,entry,row,tone,w] of [[39,48,44,0,'#b81430',3.11],[50,60,51,1,'#183662',2.64]]){
   const center=(left+right)/2,width=right-left;
   pane(center,1.46,.105,width,2.83,row);
   box(center,2.99,.202,width,.273,.32,'#2a393e');
   box(center,3.37,.152,width,.55,.241,'#425862');
   box(center,3.632,.275,width,.046,.049,'#1c2d33');
   for(let i=0;i<6;i++){
    const u=left+(i+.5)*width/6;
    box(u,2.765,.192,.423,.034,.177,'#ffedc1');
    if(Math.abs(u-entry)<1.69)continue;
    if(row===1){
     if(i!==3)continue;
     // One low island rather than shelving up the full height and length of every window.
     const mid=56.62;
     box(mid,.397,.197,3.15,.696,.162,'#694e3b');
     box(mid,.764,.229,3.27,.059,.239,'#c1a27a');
     box(mid,.779,.349,3.27,.014,.013,'#e9ce9a');
     box(mid,.716,.237,3.17,.028,.18,'#392f29');
     box(mid,.085,.244,3.16,.074,.143,'#413c36');
     for(let j=-7;j<=7;j++)box(mid+j*.208,.414,.288,.017,.588,.027,'#88674b');
    }else{
     box(u,.456,.194,width/6-.01,.825,.15,walnut);
     box(u,.911,.216,width/6-.02,.091,.272,'#b29273');
     if(i<2)for(let j=0;j<4;j++){
      const x=u-.5+j*.245;box(x,1.075,.215,.14,.242,.106,j%2?'#9e4a34':'#d7bf96',round);
      box(x,1.197,.215,.154,.029,.12,'#e9ddba',round);
     }
    }
   }
   pane(center,1.448,.377,width,2.825);
   for(let i=0;i<=6;i++){
    const x=left+i*width/6;
    if(Math.abs(x-entry)>1.035)box(x,1.464,.401,.042,2.919,.064,mullion);
   }
   for(const y of [.118,2.482,2.868])box(center,y,.414,width,.051,.075,onyx);
   for(let x of [left,right])box(x,1.439,.231,.061,2.865,.431,mullion);
   // Keep the door glazing clear of the display cases. Each leaf has a distinct perimeter.
   for(let dx of [-.949,0,.949])box(entry+dx,1.283,.483,dx===0?.049:.113,2.545,.124,'#a0a5a0');
   for(let y of [.134,2.519])box(entry,y,.495,1.98,.114,.131,'#a9aaa1');
   for(let side of [-1,1]){
    box(entry+side*.14,1.27,.599,.032,1.026,.037,'#deddd0');
    for(let y of [.771,1.756])box(entry+side*.14,y,.516,.032,.037,.162,'#b8bbb5');
   }
   box(entry,.082,.522,2,.119,.325,'#878b87');
   box(entry,2.77,.789,w,.16,1.155,tone);box(entry,2.659,.838,w-.1,.065,1.052,onyx);
   box(entry,2.74,1.336,w,.222,.11,tone);
   for(let side of [-1,1]){
    box(entry+side*.59,2.618,.934,.184,.022,.14,'#fff6e0');

    box(entry+side*.117,1.788,.596,.078,.036,.044,'#c9c6bb');
   }
   for(let i=0;i<6;i++)box(entry,.026,.667+i*.104,2.03,.048,.097,i%2?'#959da0':'#b0b3b2');
  }
  for(const dx of [-1,1]){
   box(44+dx*.65,2.143,.532,.221,.23,.024,'#ad2336');
   box(44+dx*.65,2.149,.55,.135,.035,.017,'#f6e5cd');
   // Two low steel handrails run beside the textured ramp, outside the door opening.
   const x=44+dx*1.084;
   for(const d of [.59,1.415])box(x,.405,d,.046,.81,.046,'#2b3336');
   box(x,.821,1.002,.053,.049,.861,'#303b40');
  }
  // Narrow menu holder tucked against the jamb seen on the original coffee-shop photograph.
  box(45.68,1.218,.477,.61,1.35,.128,'#47403d');
  box(45.68,1.222,.549,.535,1.251,.03,'#f1e3cc');
  box(45.68,1.573,.571,.54,.54,.021,'#93334a');
  for(let i=0;i<4;i++)box(45.68,.846+i*.091,.572,.354,.021,.017,bronze);
  sign(0,44,3.368,.354,9.89,.639,word=>{g.font='900 63px Arial, sans-serif';word('CAFFÈ PASCUCCI','#f82a3b')});
  sign(1,55,3.34,.352,9.66,.609,word=>{g.font='700 68px Arial, sans-serif';word('PARIS BAGUETTE','#fffbf3')});
  C.world.registerLocalBlocker('east147-62-1-rail',(X,Z,r,feet)=>{
   if(X<31||X>39||Z<-39||Z>-30||feet>s.base+.9||feet<s.base-1.8)return false;
   const x=(X-s.origin[0])*s.u[0]+(Z-s.origin[1])*s.u[1]-44;
   const d=(X-s.origin[0])*s.v[0]+(Z-s.origin[1])*s.v[1]+26;
   return Math.hypot(Math.abs(x)-1.084,Math.max(0,Math.abs(d-1.003)-.438))<r+.027;
  });
  // Dark recessed fascia of the food and convenience bays behind the bridge.
  for(const [lo,hi,x] of [[74,84,79],[86,96,93],[98,108,106]]){
   panes(lo,hi,6);door(x,.185,onyx,1.93);
   box((hi+lo)/2,3.49,.158,hi-lo,1.43,.22,'#343b41');
   box((hi+lo)/2,2.79,.33,hi-lo,.116,.58,'#202b30');
   for(let dx of [-3.6,-1.8,0,1.8,3.6])box((lo+hi)/2+dx,3.5,.273,.024,1.405,.015,'#252d31');
   for(const x0 of [lo+.22,hi-.22])box(x0,1.36,.21,.44,2.71,.39,'#30393e');
  }
  sign(2,79,3.111,.314,10.6,.6,word=>{
   g.font='900 69px "Apple SD Gothic Neo",sans-serif';word('제이','#84cf46',-91);word('김밥','#fffef3',91);
   g.fillStyle='#ed914a';g.beginPath();g.arc(0,0,18,0,Math.PI*2);g.fill();
  });
  box(93,3.16,.33,3.35,.53,.13,'#86bd37');
  box(93,3.16,.42,1.18,.6,.091,'#faf9f5');
  sign(3,93,3.16,.48,8.73,.49,word=>{word('C','#7d469c',-26);word('U','#79a839',28)});
  box(106,2.675,.634,3.18,.129,1.25,'#841c29');box(106,2.605,1.214,3.18,.21,.136,'#9d2235');
  sign(4,105.84,3.161,.337,8.6,.54,word=>word('LOTTERIA','#fff7ea'));
  finish();
 }
 // The road-facing entrance of Dongwon Hall is shared. No dated tenant name on its overhang.
 {
  const L=Math.hypot(29.962,3.009),a=-29.962/L,b=3.009/L;
  const {box,door,finish}=batch('167663930',[1.149,655.682],[a,b],s.base);
  const x=5.76;
  // Walkable sill, flush with the existing level verge.
  box(x,.008,2.07,5.45,.017,4.13,'#b7b6ae');
  for(const dx of [-2.68,2.68])box(x+dx,.02,2.06,.085,.03,4.11,'#979b98');
  for(const z of [1.15,2.12,3.09])box(x,.018,z,5.29,.005,.019,'#868984');
  box(x,1.716,.352,7.9,3.432,.133,'#32494b');
  for(let i=-3;i<=3;i++){box(x+i*1.09,1.67,.439,1.05,3.19,.064,i%2?'#426664':'#456368');box(x+i*1.09-.544,1.69,.486,.047,3.38,.11,'#202f34')}
  door(x,.49,'#435857',2.38);
  box(x,3.455,1.13,8.25,.22,2.37,'#bdb8a5');box(x,3.35,1.56,8.23,.11,1.48,'#425c5b');
  box(x,3.457,2.3,8.25,.23,.08,'#426063');
  for(let dx of [-3,-1,1,3])box(x+dx,3.283,1.71,.23,.025,.2,'#fff4d0');
  finish();
 }
 // Former Lounge O frontage on the west glass return. The Preppers listing shows a
 // green window decal and three red stripes; the temporary OPEN text is omitted.
 {
  const L=Math.hypot(1.198,15.446),a=1.198/L,b=15.446/L;
  const {box,door,sign,finish}=batch('167663930',[-46.391,670.727],[a,b],s.base);
  const x=8.15;
  box(7.45,1.57,.343,14.7,3.14,.105,'#c3c3ba');
  for(let i=0;i<8;i++){
   const u=1.08+i*1.82;
   box(u,1.473,.42,1.763,2.75,.07,i%3?'#355956':'#466661');
   box(u,2.4,.466,1.764,.75,.022,i%2?'#476766':'#385252');
   for(let j=0;j<3;j++)box(u,.47+.12*j,.506,1.757,.058,.035,'#a32c3b');
   box(u+.881,1.474,.484,.043,2.78,.045,'#dfdcd1');
  }
  for(const u of [3.802,11.09]){
   box(u,1.51,.481,3.48,2.53,.022,'#186544');
   box(u,1.754,.499,3.48,.018,.01,'#becaa2');
  }
  box(7.43,3.195,.49,14.72,.27,.48,'#344546');
  for(const [y,col] of [[3.64,'#59888b'],[4.29,'#3d6e76'],[4.94,'#548385']]){
   box(7.43,y,.576,14.72,.644,.185,col);box(7.43,y-.303,.695,14.72,.06,.116,'#2e4b50');
   for(let i=0;i<8;i++)box(1.89+i*1.83,y,.68,.027,.61,.032,'#2e4b50');
  }
  door(x,.532,'#c7c9bd',2.05);
  box(x,.009,2.21,12.32,.02,4.37,'#a79586');
  // The west service lane (279275159) runs at a small angle to the glass.
  // Fit the connecting bricks to its eastern verge, including the skew at both ends.
  for(let i=0;i<16;i++){
   const u=x+(i-7.5)*.216;
   const slope=1.387/28.954;
   const verge=(-46.391+a*u+56.58-slope*(670.727+b*u-654.918)-3*Math.hypot(1,slope))/(b+slope*a);
   box(u,.009,(verge+4.395)*.5,.216,.02,verge-4.395,i%2?'#a79586':'#ad998a');
  }
  for(let i=0;i<13;i++)box(x,.021,.92+i*.269,12.32,.006,.012,'#857367');
  for(const side of [-1,1]){
   const u=x+side*2.26;
   box(u,.094,.99,2.31,.162,1.21,'#845b46');
   for(let i=0;i<3;i++)box(u,.36+i*.254,1.56,2.24,.035,.042,'#e7e4d7');
   for(let j of [-1,1])box(u+j*1.09,.54,1.56,.055,.923,.056,'#eee9d9');
  }
  sign(5,3.79,2.18,.526,8.5,.53,word=>{g.font='bold 76px Georgia,serif';word('Preppers','#fff7e5')});
  finish();
  C.world.registerLocalBlocker('east147-113-rail',(X,Z,r,feet)=>{
   if(X<-50||X>-44||Z<673||Z>685||feet>s.base+1||feet<s.base-1.8)return false;
   const u=(X+46.391)*a+(Z-670.727)*b-x,v=-(X+46.391)*b+(Z-670.727)*a;
   return Math.hypot(Math.max(0,Math.abs(Math.abs(u)-2.26)-1.15),Math.max(0,Math.abs(v-1.03)-.57))<r;
  });
 }
 // 54, music court. The campus map (F_BUILD_0000067) and SNUman's former
 // cafe photo show the brick arch, corner lights and bronze courtyard fins.
 // No tenancy is inferred from the December 2026 building completion notice.
 {
  const id='439693765',origin=[89.239,427.397],base=s.base;
  const tile=new B.DynamicTexture('east147-brick54',{width:512,height:512},scene,true);
  tile.wrapU=tile.wrapV=B.Texture.WRAP_ADDRESSMODE;tile.anisotropicFilteringLevel=4;
  const q=tile.getContext(),brick={positions:[],normals:[],uvs:[],indices:[]};
  q.fillStyle='#ac927f';q.fillRect(0,0,512,512);
  let seed=54;
  for(let j=0;j<32;j++)for(let k=-1;k<16;k++){
   const x=32*k+(j%2)*16,y=j*16;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   q.fillStyle=['#79584c','#78574a','#876254','#6d5550','#8a644c','#805d50','#826152','#6e5550'][seed>>>29];
   q.fillRect(x+.6,y+.65,30.8,14.7);
   q.fillStyle='#422f2d3b';q.fillRect(x+1,y+1,30,1.4);
   q.fillStyle='#f3c39c28';q.fillRect(x+1,y+14,30,.95);
  }
  tile.update();
  const masonry=new B.StandardMaterial('east147-masonry54',scene);
  masonry.diffuseTexture=tile;masonry.emissiveColor=new B.Color3(.21,.21,.21);masonry.specularColor=B.Color3.Black();masonry.freeze();
  function elevation(o,dx,dz,face){
   const L=Math.hypot(dx,dz),a=dx/L,b=dz/L,{box,finish}=batch(id,o,[a,b],base);
   const bronze='#a99884',shadow='#423831',edge='#796653';
   // Wrap the block and its returns in a single running bond. Preserve the
   // original long elevations' exposed windows by staying inside their reveals.
   function block(lo,hi,bottom,top,d,back=-.035,lowRight=bottom){
    const k=brick.positions.length/3;
    for(let i=0;i<unit.positions.length;i+=3){
     const u=unit.positions[i]>0?hi:lo,v=unit.positions[i+1]>0?top:u===hi?lowRight:bottom,w=unit.positions[i+2]>0?d:back;
     const nx=unit.normals[i],nz=unit.normals[i+2];
     brick.positions.push(o[0]+a*u-b*w,base+v,o[1]+b*u+a*w);
     brick.normals.push(a*nx-b*nz,unit.normals[i+1],b*nx+a*nz);
     brick.uvs.push((nx?w:u)/4.16,(nx||nz?v:w)/3.2);
    }
    for(const i of unit.indices)brick.indices.push(k+i);
   }
   function light(x,y,w,h,z,n=1){
    box(x,y,z,w+.135,h+.145,.136,shadow);
    box(x,y,z+.077,w,h,.044,'#5c777d');
    box(x,y-.14*h,z+.107,w-.024,.66*h,.023,'#365258');
    for(let i=0;i<=n;i++)box(x-w/2+i*w/n,y,z+.138,.05,h+.04,.051,edge);
    box(x,y-.15*h,z+.129,w,.038,.045,edge);
    box(x,y-h/2-.055,z+.138,w+.19,.079,.173,'#91877a');
   }
   function shopWindow(left,right,n,top,door=false){
    const w=right-left,c=(left+right)/2,lower=door?.127:.861;
    box(c,(top+lower)*.5,.11,w,top-lower,.079,shadow);
    const gap=(w-.09)/n;
    for(let i=0;i<n;i++){
     const u=left+.045+gap*(i+.5);
     box(u,(lower+2.48)/2,.168,gap-.039,2.48-lower,.039,['#364f4d','#375658','#385654','#496665'][i%4]);
     box(u,(top+2.51)/2,.167,gap-.039,top-2.51,.039,'#55747a');
     box(u,2.281,.192,gap-.045,.358,.014,'#425f61');
     if(!door){
      box(u,1.054,.196,gap-.042,.335,.016,'#364d4a');
      box(u,1.016,.208,gap-.052,.047,.033,'#82654b');
      box(u,1.187,.203,gap*.52,.19,.009,i%2?'#6f6651':'#695d4b');
      box(u,.941,.214,gap-.069,.097,.022,'#574639');
     }
    }
    for(let i=0;i<=n;i++)box(left+.045+gap*i,(lower+top)/2,.215,.055,top-lower,.072,bronze);
    for(const y of [lower,2.5,top])box(c,y,.217,w,.055,.075,bronze);
    if(door){
     box(c,.219,.221,w-.075,.142,.031,edge);
     box(left+.188,1.155,.332,.035,.615,.038,'#d6ccc0');
     for(const y of [.873,1.435])box(left+.188,y,.279,.033,.038,.114,'#aa9a86');
     box(c,.058,.366,w+.138,.116,.7,'#b0a598');
    }else{
     block(left,right,.232,.828,.312);
     box(c,.821,.341,w+.07,.096,.228,'#a49886');
     box(c,.751,.332,w,.039,.052,'#59453c');
    }
   }
   if(face==='return'){
    block(-.31,L,0,11.94,.038);
    block(-.31,8.44,3.361,11.94,.309);
    block(-.31,2.084,.229,3.361,.351);
    shopWindow(2.084,7.39,4,2.839);
    block(7.39,8.44,.229,3.361,.351);
    block(2.084,7.39,2.87,3.361,.351);
    for(const y of [1.65,5.85,9.45])light(10.357,y,2.315,1.285,.306,2);
    for(const x of [4.93,6.32])light(x,9.11,.575,1.53,.357);
    box(4.066,.118,.195,8.765,.236,.391,'#998c7f');
    box((8.44+L)/2,.118,.041,L-8.44,.236,.131,'#998c7f');
   }else if(face==='court'){
    block(-L,0,.205,4.368,.039);
    block(-L,0,4.368,11.94,.34);
    box(-L/2,4.335,.125,L,.063,.423,'#705243');
    box(-L/2,.107,.041,L,.222,.108,'#998c7f');
    // The low, metal-edged vestibule visible behind the tree in the campus photo.
    // Its placement follows the courtyard, without changing the game's entrance routing.
    const hall=-8.7;
    box(hall,1.582,.145,6.047,3.172,.226,'#453f3a');
    for(let i=0;i<6;i++){
     const u=hall+(i-2.5)*.958;
     box(u,1.511,.268,.902,2.962,.073,i===2||i===3?'#293739':'#3b5151');
     box(u,2.746,.317,.901,.424,.034,'#506063');
     box(u-.477,1.519,.34,.061,3.014,.116,'#978f80');
     box(u,.182,.345,.905,.193,.087,'#645f58');
    }
    box(hall+2.874,1.519,.34,.061,3.014,.116,'#978f80');
    box(hall,2.487,.344,5.797,.083,.103,'#978f80');
    for(const side of [-1,1]){
     box(hall+side*.143,1.114,.441,.035,.629,.06,'#c8c5bb');
     box(hall+side*3.136,1.655,.39,.28,3.31,.748,'#aca28f');
    }
    box(hall,3.251,.716,7.051,.175,1.486,'#585147');
    box(hall,3.337,1.405,7.066,.217,.161,'#c1b5a5');
    box(hall,.041,.46,6.02,.084,.89,'#ada59a');
    light(-16.16,1.65,2.281,1.285,.313,2);
    for(let i=0;i<6;i++){
     const x=-2.14-3.425*i;
     light(x,5.765,.61,1.61,.374);
     box(x,9.17,.386,2.978,3.03,.091,'#343738');
     for(let k=0;k<10;k++)box(x-1.396+k*.31,9.17,.576,.094,3.15,.321,k%3?'#8b4535':'#9b5940');
    }
   }else{
    block(-L,.039,0,11.94,.045);
    block(-10.294,.307,3.401,11.94,.31);
    // Complete the change of depth with the neighbouring window's reveal.
    for(const y of [1.65,5.85,9.45])light(-11.524,y,1.884,1.26,.308,2);
    block(-10.294,-5.027,3.36,3.401,.31);
    block(-5.027,.307,3.401,4.594,.796);
    block(-.456,.307,3.367,3.401,.487);
    block(-5.027,-4.53,3.367,3.401,.49);
    block(-.456,.307,.235,3.367,.487);
    block(-5.027,-4.53,.235,3.367,.49);
    block(-10.294,-9.886,.225,3.367,.312);
    block(-7.684,-7.25,.225,3.367,.312);
    block(-10.294,-5.027,3.02,3.367,.312);
    for(const [l,r] of [[-9.886,-7.684],[-7.25,-5.027]])shopWindow(l,r,2,3.015);
    shopWindow(-4.53,-1.705,2,3.394);
    shopWindow(-1.705,-.456,1,3.394,true);
    // A dark reveal behind the fanlight and the blue location plate on the pier.
    box(-2.495,2.87,.122,4.09,1.061,.031,'#314448');
    box(-.155,1.611,.51,.259,.467,.035,'#b0afa1');
    box(-.155,1.611,.533,.222,.418,.014,'#275278');
    for(let i=0;i<3;i++)box(-.155,1.668-i*.052,.544,i===0?.158:.11,.011,.009,'#b7c7ca');
    const arch=t=>2.843+.54*(1-t*t);
    for(let j=0;j<32;j++){
     const t=j/16-1,l=-2.493+2.039*t;
     block(l,l+2.039/16,arch(t),3.401,.795,.251,arch(t+1/16));
     const t1=t+1/16,verts=unit.positions.slice();
     for(let k=0;k<verts.length;k+=3){
      const f=verts[k]>0?t1:t,outer=verts[k+1]>0;
      verts[k]=-2.493+f*(outer?2.131:2.039)+(verts[k]>0?-.004:.004);
      verts[k+1]=arch(f)+(outer?.221:.002);
     }
     box(0,0,.805,1,1,.038,['#855d49','#9a7458','#886350','#805c4e'][j%4],{...unit,positions:verts});
    }
    for(const x of [-4.779,-.072])box(x,.12,.247,x< -1?.495:.763,.24,.506,'#998c7f');
    for(const [l,r] of [[-10.294,-5.027],[-4.53,-1.705]])box((l+r)/2,.119,.154,r-l,.239,.328,'#998c7f');
    box((-L-10.294)/2,.114,.039,L-10.294,.228,.114,'#998c7f');
    // The official view shows the white building number at the outer roof corner.
    function digit(points){
     for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i],dx=u-x,dy=v-y,len=Math.hypot(dx,dy),p=unit.positions.slice(),n=unit.normals.slice();
      for(let k=0;k<p.length;k+=3){
       const a=p[k]*(len+.022),b=p[k+1]*.096,nx=n[k],ny=n[k+1];
       p[k]=(a*dx-b*dy)/len;p[k+1]=(a*dy+b*dx)/len;
       n[k]=(nx*dx-ny*dy)/len;n[k+1]=(nx*dy+ny*dx)/len;
      }
      box(-.55+(x+u)*.5,10.849+(y+v)*.5,.384,1,1,.122,'#f0ede1',{...unit,positions:p,normals:n});
     }
    }
    digit([[-.386,.663],[-.043,.663],[-.016,.358],[-.194,.386],[-.303,.359],[-.37,.278],[-.379,.146],[-.309,.043],[-.204,.008],[-.088,.022],[-.012,.091]]);
    digit([[-.847,0],[-.847,.668],[-.803,.668],[-.526,.229],[-.526,.196],[-.952,.196]]);
    light(-2.228,5.769,3.334,1.52,.384,3);
    for(const x of [-1.428,-4.162,-7.992])light(x,9.178,.645,1.571,.372);
    for(const x of [-6.097,-7.656])light(x,5.734,.653,1.381,.375);
   }
   finish();
  }
  elevation(origin,-17.878,8.726,'front');elevation(origin,5.993,12.438,'return');
  elevation([107.117,418.671],-1.398,26.178,'court');
  const m=new B.Mesh('east147-439693765-masonry',scene),vd=new B.VertexData();
  Object.assign(vd,brick);vd.applyToMesh(m);m.material=masonry;m.isPickable=false;
  m.metadata={buildingId:id,facilityId:id,renderRole99:'building'};
  m.freezeWorldMatrix();C.viewDistance98?.register?.(m,'building');built.push(m);
 }
 atlas.update();type.freeze();matte.freeze();scene._east147=built;
};
