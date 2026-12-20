/* Observed details: map.snu.ac.kr building photos 46,80,93,94,139,154
 * and the SNU souvenir shop article on the covered tables at 38.
 * Dimensions adjusted to the existing exterior faces, no photographs embedded. */
window.buildCampus147=function(C){
 'use strict';
 const B=BABYLON,scene=C.scene;
 let windowPane;
 const solid=new B.StandardMaterial('entrances147',scene);
 solid.specularColor=B.Color3.Black();solid.emissiveColor=new B.Color3(.17,.17,.17);
 const block=B.VertexData.CreateBox({size:1}),round=B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:20});
 const metal='#374853',edge='#aebfbd',light='#ede9db',night='#1a3039',warm='#b38055';
 const obstacles=[],leaf=B.VertexData.CreateSphere({segments:2,diameter:1}),twig=B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:7});
 function site(id,x,z,nx,nz,draw){
  const b=C.data.buildings.find(b=>b.id===id);if(!b)return;
  const y0=b.siteDatum,L=Math.hypot(nx,nz);nx/=L;nz/=L;
  const pos=(u,y,v)=>[x-nz*u+nx*v,y0+y,z+nx*u+nz*v];
  const positions=[],indices=[],normals=[],colors=[];
  function put(m){
   m.metadata={facilityId:id,renderRole99:'building'};m.isPickable=false;m.freezeWorldMatrix();C.viewDistance98?.register?.(m,'building');
  }
  function box(u,y,v,w,h,d,col,shape=block){
   const base=positions.length/3,c=B.Color3.FromHexString(col);
   for(let i=0;i<shape.positions.length;i+=3){
    const p=shape.positions,n=shape.normals;
    positions.push(...pos(u+w*p[i],y+h*p[i+1],v-d*p[i+2]));
    const a=n[i]/w,k=n[i+1]/h,r=-n[i+2]/d,s=Math.hypot(a,k,r);
    normals.push((-nz*a+nx*r)/s,k/s,(nx*a+nz*r)/s);colors.push(c.r,c.g,c.b,1);
   }
   for(const q of shape.indices)indices.push(base+q);
  }
  function label(u,y,v,w,h,text,bg,ink,vertical=false){
   const W=vertical?128:512,H=vertical?512:Math.max(48,Math.round(W*h/w));
   const t=new B.DynamicTexture('entry-label-'+id,{width:W,height:H},scene,true),ctx=t.getContext();
   ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='700 '+Math.floor(vertical?W*.56:H*.69)+'px "Apple SD Gothic Neo",Arial,sans-serif';
   ctx.fillStyle=ink;
   if(typeof text==='function')text(ctx,W,H);
   else if(vertical){ctx.fillStyle='#f8ce56';ctx.beginPath();ctx.arc(W/2,64,42,0,Math.PI*2);ctx.fill();ctx.fillStyle=night;ctx.fillText('65',W/2,66);ctx.fillStyle=ink;[...text].forEach((ch,i)=>ctx.fillText(ch,W/2,180+i*86))}
   else ctx.fillText(text,W/2,H*.53,W*.92);
   t.update();t.anisotropicFilteringLevel=4;
   const mat=new B.StandardMaterial('entry-type-'+id,scene);mat.diffuseTexture=t;mat.disableLighting=true;mat.emissiveColor=B.Color3.White();
   const plane=B.MeshBuilder.CreatePlane('entry-text-'+id,{width:w,height:h},scene);
   plane.position.set(...pos(u,y,v));plane.rotation.y=Math.atan2(-nx,-nz);plane.material=mat;put(plane);
  }
  function door(w,h,v,glass,trim){
   box(0,h/2,v,w,h,.12,night);
   for(const k of [-1,1]){
    box(k*w/4,h/2,v+.066,w*.5-.07,h-.11,.045,glass);
    box(k*.11,1.14,v+.165,.047,.65,.052,light);
    for(const y of [.846,1.435])box(k*.11,y,v+.126,.042,.038,.092,trim);
    box(k*(w/2-.03),h/2,v+.09,.087,h,.13,trim);
   }
   box(0,h*.78,v+.106,w,.062,.05,trim);box(0,.11,v+.105,w,.16,.06,trim);
   box(0,h/2,v+.104,.058,h,.047,trim);
  }
  function guard(u,v,w,d,height=1.07){obstacles.push({x,z,nx,nz,y0,u,v,w,d,height})}
  function doorAt(u,w,h,v,color,trim){
   box(u,h/2,v,w,h,.134,trim);
   for(const k of [-1,1]){
    box(u+k*w/4,h/2,v+.078,w*.5-.073,h-.115,.058,color);
    box(u+k*.102,1.156,v+.163,.039,.598,.064,light);
   }
   box(u,.123,v+.115,w,.151,.058,trim);
  }
  function pane(u,y,v,w,h){
   if(!windowPane){
    windowPane=new B.StandardMaterial('cafe147-window',scene);
    windowPane.disableLighting=true;windowPane.emissiveColor=B.Color3.FromHexString('#8db9bd');windowPane.alpha=.22;
   }
   const panel=B.MeshBuilder.CreatePlane('cafe147-street-pane',{width:w,height:h},scene);
   panel.position.set(...pos(u,y,v));panel.rotation.y=Math.atan2(-nx,-nz);panel.material=windowPane;put(panel);
  }
  draw(box,door,label,guard,detail,doorAt,pane);
  function detail(u,y,v,w,h,count,style='cool'){
   const wood=style==='warm',r=w/count,frame=wood?'#493a32':'#253d46';
   box(u,y,v,w+.15,h+.19,.14,frame);
   for(let i=0;i<count;i++){
    const a=u-w*.5+r*(i+.5);
    box(a,y,v+.087,r-.064,h,.064,(wood?['#383a36','#404138','#454338']:['#304e55','#39595e','#3c5b62'])[i%3]);
    box(a,y+h*.287,v+.126,r-.067,h*.414,.018,(wood?['#63655a','#5b6056']:['#54727b','#506f77'])[i%2]);
    box(a,y-h*.33,v+.127,r-.063,h*.33,.021,wood?'#565040':'#4e6465');
    box(a,y+h*.08,v+.15,r,.053,.073,frame);
    box(a,y+h*.39,v+.163,r*.5,.033,.024,wood?'#eac792':'#c4d5cd');
   }
   box(u,y-h*.5,v+.1,w+.22,.09,.35,wood?'#d7c8ae':'#9eacaa');
  }
  const vd=new B.VertexData(),m=new B.Mesh('campus-front-'+id,scene);
  Object.assign(vd,{positions,indices,normals,colors});vd.applyToMesh(m);m.material=solid;put(m);
 }
 // The glass is set back from the road behind the colonnade at 38.
 site('93549089',-127.783,-438.998,-.126,.992,(box,door,label,guard,glass,doorAt,pane)=>{
  door(3.48,2.95,.25,'#31525b',edge);
  box(0,3.27,.41,5.25,.56,.52,metal);
  label(0,3.27,.723,5.09,.49,'글로벌공학교육센터',metal,light);
  // The covered gallery runs along the inset glass. Keep a clear path to the crossing.
  box(.25,.021,2.41,6.59,.048,4.81,'#bebcb1');
  for(const u of [-1.93,-.84,.25,1.34,2.43])box(u,.047,2.405,.016,.005,4.8,'#a19e95');
  // GECE convention photos show a glazed gallery, a black doorway and red
  // high chairs indoors. The only outdoor furniture is the long shared run.
  const frame='#9ba9a6',black='#202d30',deck='#877263',oak='#be996b';
  box(-10.45,3.86,.165,15,7.72,.29,'#2e4348');
  for(let j=0;j<10;j++){
   const u=-17.2+j*1.5;
   box(u,5.94,.33,1.478,3.68,.06,j%3?'#47727e':'#527884');
   box(u,3.93,.33,1.475,.45,.04,'#467583');
   box(u,2.05,.338,1.46,3.19,.07,j%2?'#425359':'#405258');
   box(u,3.5,.401,1.45,.29,.06,'#353f3f');
   box(u,3.35,.477,.098,.18,.091,'#ffe0a0',round);
  }
  // The dark ribbed counter wall and its arched metal hood sit behind
  // the stools. Leave the top quarter of the high glazing unobstructed.
  for(let j=0;j<3;j++){
   const u=-16.24+j*2.565;
   box(u,2.025,.416,2.482,1.528,.059,'#57473d');
   box(u,2.041,.456,2.313,1.258,.065,'#302f2a');
   box(u,2.017,.512,2.308,.104,.092,'#98755a');
   for(let a=-2;a<=2;a++){
    const x=u+.378*a;
    box(x,1.779,.517,.17,.341,.127,(j+a)%2?'#674536':'#946b3e',round);
    box(x,1.827,.522,.173,.121,.135,'#d3bd8e',round);
   }
   box(u,2.293,.526,1.654,.368,.062,['#35605a','#954f38','#826339'][j]);
   box(u,2.294,.564,1.185,.064,.025,'#e5d1a7');
  }
  for(let j=0;j<6;j++){
   const t=j*Math.PI/12;
   box(-13.71,2.839+.481*Math.sin(t),.438+.376*Math.cos(t),8.15,.158,.096,j%2?'#857970':'#938479');
  }
  for(let j=0;j<11;j++)box(-17.57+j*.771,3.037,.835,.048,.46,.065,'#4b4441');
  // Long interior bar and brass pendants, screened by the street window mullions.
  for(const [u,w] of [[-12.753,10.13],[-3.844,1.48]]){
   box(u,.65,.59,w,1.3,.38,'#294244');
   box(u,1.316,.74,w,.102,.53,oak);
   box(u,2.68,.674,w-.16,.096,.082,'#9b754e');
   for(let j=0;j<Math.floor(w/.69);j++){
    const t=u-w/2+.4+j*.69;
    box(t,2.91,.68,.018,.41,.019,black);
    box(t,2.544,.68,.101,.155,.096,'#ffe0a4',leaf);
   }
   for(let j=0;j<Math.floor(w/1.0);j++){
    const t=u-w/2+.5+j*1.0;
    box(t,.79,1.054,.47,.082,.359,'#ae4438');
    box(t,1.062,1.17,.446,.236,.053,'#b3473f');
    for(const k of [-1,1])box(t+k*.19,.655,1.137,.037,1.11,.042,'#ac423a');
    box(t,.34,1.131,.398,.044,.04,'#b64636');
   }
  }
  // The smaller cafe mark lives on the interior portal, below the transom.
  box(-6.397,1.695,.552,2.44,3.39,.351,black);
  doorAt(-6.397,2.05,2.611,.782,'#628084',black);
  label(-6.762,3.01,.819,1.354,.493,'the Café','#202d30','#faf7e9');
  label(-5.678,3.01,.819,.82,.493,'bb.q','#202d30','#f05147');
  for(let j=0;j<=10;j++){
   const u=-17.95+j*1.5;
   box(u,5.755,1.35,.084,4.04,.128,frame);
   if(j!==8)box(u,1.875,1.346,.08,3.758,.12,frame);
  }
  for(let y of [.119,3.704,4.174,6.55,7.747])box(-10.45,y,1.345,15.04,.076,.13,frame);
  for(const [u,w] of [[-12.808,10.282],[-4.041,2.133]]){
   pane(u,1.91,1.294,w,3.54);
   box(u,.345,1.355,w,.399,.062,'#718789');
   box(u,2.883,1.356,w,.056,.08,frame);
  }
  for(const x of [-7.672,-5.137])box(x,1.881,1.354,.092,3.75,.143,frame);
  box(-6.4,3.598,1.354,2.536,.167,.143,frame);
  for(const k of [-1,1])box(-10.453+k*7.48,3.9,.798,.111,7.8,1.23,frame);
  box(-10.45,7.878,2.024,15.06,.163,4.06,'#53616a');
  box(-10.452,.018,2.863,15.07,.042,3.249,deck);
  for(let j=0;j<17;j++)box(-10.45,.042,1.33+j*.191,15.051,.005,.017,'#68574e');
  // Keep the existing column line and the opening before the door clear.
  for(let j=0;j<5;j++){
   let u=-17.022+j*1.585;
   box(u,.805,2.819,1.536,.07,.868,'#b99b78');
   for(const k of [-1,1]){
    box(u+k*.56,.426,2.819,.071,.752,.598,black);
    for(const d of [-.364,.364]){
     const v=2.819+k*.699;
     box(u+d,.489,v,.451,.061,.407,black);
     box(u+d,.762,v+k*.193,.424,.283,.058,'#303c40');
     for(const dx of [-.171,.171])for(const dv of [-.157,.157])box(u+d+dx,.266,v+dv,.033,.43,.037,black);
    }
   }
  }
  for(let i=0;i<4;i++){
   const u=-16.165+i*1.577;
   box(u,.863,2.824,.289,.041,.212,'#c4b4a0');
   box(u,.943,2.823,.198,.142,.098,'#dfdfce');
  }
  for(const x of [-7.533,-5.252]){
   box(x,1.52,1.072,.069,2.91,.65,'#193335');
   box(x,1.43,1.423,.063,.657,.051,'#b3bfb8');
  }
  box(-6.394,.06,1.921,2.253,.019,.905,'#4a5051');
  box(-6.4,2.59,.956,2.197,.144,.115,'#35454a');
  for(const dx of [-.553,.553]){
   box(-6.397+dx,2.017,.918,.936,.991,.019,'#779396');
   box(-6.397+dx,.873,.921,.946,.047,.021,'#b2c4bd');
  }
  guard(-13.852,2.819,7.97,1.884);
  box(-10.19,.022,4.735,15.575,.044,.731,'#bdbbb0');
  box(-4.89,.023,7.058,3.79,.048,4.113,'#bdbbb0');
  for(let j=1;j<6;j++)box(-4.89,.049,5.01+j*.68,3.78,.007,.017,'#a7a499');
  guard(-12.808,.9,10.282,1.02);guard(-4.041,.9,2.133,1.02);
 });
 // 75-1, stepped pale stone portal, green glazing, upper glass lettering.
 site('167660634',-290.287,-274.808,.996,.088,(box,door,label,guard)=>{
  box(0,3.31,.145,10.5,6.62,.31,'#336361');
  for(let i=0;i<10;i++){
   const u=(i-4.5)*1.034;
   box(u,3.32,.313,.996,6.49,.045,['#467b77','#497572','#467773'][i%3]);
   box(u-.51,3.32,.36,.047,6.56,.089,'#254e4f');
  }
  for(let y of [.24,1.58,2.76,3.94,5.11,6.54])box(0,y,.35,10.44,.057,.08,'#244e4d');
  door(3.75,2.48,.42,'#25464b',metal);
  box(0,2.61,.95,5.25,.18,1.89,'#847f74');
  box(0,2.98,.93,5.27,.65,1.9,'#e1dbcb');
  for(let i=-2;i<=2;i++)box(i*.99,2.5,1.48,.25,.049,.21,'#fff6d3');
  for(let k of [-1,1]){
   box(k*2.17,1.17,.46,.36,2.34,.15,metal);
   box(k*2.17,1.44,.55,.282,.64,.04,'#d9e5db');
   box(k*2.17,1.63,.58,.279,.132,.016,'#447474');
   for(let j=0;j<3;j++)box(k*2.17,1.49-j*.09,.58,.21,.014,.016,'#7c9695');
  }
  // Campus shop photos show discrete blue and white panes over a deep entrance.
  for(let i=0;i<7;i++){
   const x=(i-3)*1.034,bg=i<2?'#1256a3':'#edf3f3';
   box(x,4.532,.466,1.002,1.096,.12,bg);
   label(x,4.532,.532,.976,1.052,['NH','농협','두','레','미','담','5F'][i],bg,i<2?'#f8f7ed':'#194472');
  }
  for(let i=-1;i<=1;i++)box(i*1.7,1.24,.702,.045,2.46,.052,'#90a9ac');
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.84;
   box(x,1.319,.686,.796,2.279,.065,i%2?'#29464a':'#2f5252');
   box(x,1.896,.729,.797,.916,.056,i%2?'#456a6d':'#3e6161');
   box(x,.246,.743,.782,.169,.05,'#728786');
   box(x+(i%2?-.29:.29),1.167,.797,.031,.63,.085,'#d3d8ca');
   box(x,1.43,.785,.786,.065,.04,'#8da4a5');
  }
  for(let i=-4;i<5;i++)box(i*1.034,5.89,.424,.175,.06,.045,'#f9edc7');
  for(let k of [-1,1]){
   box(k*8.38,1.88,.157,5.61,3.76,.454,'#e2dfd5');
   for(let i=0;i<5;i++)box(k*8.38,.52+i*.749,.395,5.54,.022,.038,'#b5b4a9');
   box(k*5.72,1.786,.453,.27,3.58,.491,'#d8d7cf');
  }
  for(let k of [-1,1]){
   box(k*3.78,1.75,.443,2.34,3.41,.12,'#295058');
   for(let j=-1;j<=1;j++){
    box(k*3.78+j*.77,1.74,.525,.716,3.38,.06,'#376267');
    box(k*3.78+j*.77,2.84,.576,.716,.97,.038,'#507d7c');
    box(k*3.78+j*.77,2.13,.56,.316,.039,.025,'#f9e4c5');
   }
   box(k*5.34,3.385,.32,.297,6.78,.76,'#d3cfc0');
   box(k*2.639,1.37,1,.24,2.74,1.92,'#b6b09e');
   box(k*3.19,.17,4.37,.23,.34,7.12,'#b3b6ac');
   for(let i=0;i<7;i++){
    box(k*3.19,.7,1.11+i*1.09,.064,.95,.069,'#376e71');
    if(i<6)box(k*3.19,.67,1.65+i*1.09,.033,.621,1.017,'#68918e');
   }
   box(k*3.19,1.196,4.38,.093,.079,6.71,'#345a60');
   guard(k*3.19,4.37,.225,7.12);
  }
  box(0,.012,4.36,6.16,.035,7.19,'#cec9ba');
  for(let i=0;i<9;i++)box(0,.032,1.36+i*.795,6.125,.012,.018,'#a7a7a0');
  box(0,6.7,.24,10.96,.178,.54,'#d1cfbe');
  box(0,3.308,1.02,5.58,.097,2.16,'#e4dfcd');
  label(-4.37,7.28,.196,1.68,.67,'75-1','#d5d4c8','#32404a');
 });
 // Faculty Club and Hoam. Campus-map views 80 and 139. Each finish is
 // batched across the visible turns of its own building.
 {
  const F='167659979',H='424324200';
  const skins=new Map();
  let seed=17382;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  function tones(kind){
   const t=new B.DynamicTexture('club147-'+kind,512,scene,true),c=t.getContext();
   const brick=kind==='brick',rock=kind==='stone',rows=brick?32:rock?14:16;
   const palette=brick?['#88402f','#904735','#954c37','#914231','#783d33','#994d37','#884635','#804030']:
    rock?['#b5a48c','#b0a18e','#b7aa96','#a79886','#9c927f','#ad9c81','#b6aa92','#a1998d']:
    ['#965d4b','#955b48','#965845','#8e5545'];
   c.fillStyle=brick?'#ad7860':rock?'#796e5d':'#663d32';c.fillRect(0,0,512,512);
   for(let i=0;i<rows;i++){
    const y=i*512/rows,h=512/rows;
    let x=brick?-(i%2)*21.333:-rand()*80;
    while(x<512){
     const w=brick?512/12:rock?43+rand()*63:128+rand()*116;
     c.fillStyle=palette[Math.floor(rand()*palette.length)];
     c.fillRect(x,y,w-(rock?1.4:1),h-(brick?1.3:1.8));
     c.fillStyle=rock?'#ffffff28':'#ffffff16';c.fillRect(x+.7,y+.6,w-2,1);
     c.fillStyle='#1a120e22';c.fillRect(x+.5,y+h-3.4,w-1.2,1.6);
     x+=w;
    }
   }
   const pixels=c.getImageData(0,0,512,512),a=pixels.data;
   for(let i=0;i<a.length;i+=4){const grain=(rand()-.5)*(rock?26:brick?19:6);a[i]+=grain;a[i+1]+=grain;a[i+2]+=grain}
   c.putImageData(pixels,0,0);t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.update();t.anisotropicFilteringLevel=4;
   const m=new B.StandardMaterial('club147-'+kind,scene);m.diffuseTexture=t;
   m.specularColor=B.Color3.Black();m.emissiveColor=new B.Color3(.085,.085,.085);m.backFaceCulling=false;return m;
  }
  function face(id,i,draw){
   const b=C.data.buildings.find(q=>q.id===id);if(!b)return;
   const a=b.p[i],d=b.p[(i+1)%b.p.length],dx=d[0]-a[0],dz=d[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
   const x=(a[0]+d[0])/2,z=(a[1]+d[1])/2;
   function panel(kind,u,y,v,w,h){
    if(!skins.has(kind))skins.set(kind,{id,positions:[],uvs:[],normals:[],indices:[]});
    const s=skins.get(kind),base=s.positions.length/3,size=kind==='brick'?3.76:kind==='stone'?4.22:4.9;
    for(const [l,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const t=u+l*w/2,level=y+j*h/2;
     s.positions.push(x-nz*t+nx*v,b.siteDatum+level,z+nx*t+nz*v);
     s.normals.push(nx,0,nz);s.uvs.push(t/size,level/size);
    }
    s.indices.push(base,base+1,base+2,base,base+2,base+3);
   }
   site(id,x,z,nx,nz,(...args)=>draw(L,panel,...args));
  }
  // Tapered, leaning limbs and irregular needle fans keep the two stands
  // distinct without a separate mesh or material for every branch.
  function branch(box,a,b,r){
   const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
   const p=Array.from(twig.positions);
   for(let j=0;j<p.length;j+=3){
    const s=p[j+1];p[j]=p[j]*(1-.34*s)+s*dx/r;p[j+2]=p[j+2]*(1-.34*s)-s*dz/r;
   }
   box(x+dx/2,y+dy/2,z+dz/2,r,dy,r,'#554033',{...twig,positions:p});
  }
  const boughs=Array.from({length:6},(_,n)=>{
   const positions=Array.from(leaf.positions);
   for(let k=0;k<positions.length;k+=3){
    const [x,y,z]=positions.slice(k,k+3);
    const wobble=1+.119*Math.cos(x*19+n)*Math.sin(z*17+y*7+n);
    positions[k]=x*wobble;positions[k+1]=y*wobble+.18*x*Math.cos(n)+.087*Math.sin(x*19+z*27+n);
    positions[k+2]=z*wobble;
   }
   return {...leaf,positions};
  });
  function pine(box,u,v,h,lean,width){
   const base=[u,0,v],fork=[u+lean*.39,h*.53,v+.12],top=[u+lean,h*.96,v+.02];
   branch(box,base,fork,.216);branch(box,fork,top,.141);
   for(let i=0;i<7;i++){
    const r=i/7,d=(i%2?-1:1)*(1-r*.74)*width*(.71+rand()*.6);
    const a=[fork[0]+lean*.61*r,fork[1]+h*.43*r,v+.1];
    const end=[a[0]+d,a[1]+h*(.091+.047*rand()),v+.16+rand()*.46];
    branch(box,a,end,.073);
    for(let j=0;j<4;j++){
     const scale=.69+rand()*.67;
     box(end[0]+(rand()-.5)*width,end[1]+rand()*.52,end[2]+rand()-.52,width*scale,.456+rand()*.514,1.14*scale,
      ['#455d31','#50643b','#2c4636','#374d2e','#596c39'][Math.floor(rand()*5)],boughs[(j+i)%6]);
     if(j<2)box(end[0]+(j?-.49:.53)*width,end[1]+.382*rand(),end[2]+.416,.968,.411,.87,j?'#47663b':'#526c32',boughs[i%6]);
    }
   }
  }
  function border(box,u,v,w,h){
   const colours=['#59713e','#66773d','#738344','#455e36','#708347'];
   for(let k=0;k<Math.ceil(w*.97);k++){
    const x=u-w/2+(k+.15+.7*rand())*w/Math.ceil(w*.97),sz=.65+rand()*.64;
    box(x,.16,v-.07,.76+rand()*.73,.311+rand()*.31,.66+rand()*.4,rand()<.55?'#8f8170':'#766a5e',boughs[k%6]);
    if(k%3!==0)box(x-.54,.317,v+.253,.959,.574,.791,k%2?'#65793f':'#536638',boughs[(k+1)%6]);
    box(x,.363,v,.108,.669,.117,'#594735',twig);
    box(x+.17,h*sz*.506+.212,v+.11*rand(),sz*1.466,h*sz,sz*1.062,colours[Math.floor(rand()*5)],leaf);
   }
  }
  function windowBay(box,x,y,v,w,h,panes,stone=false){
   const dark=stone?'#3d3932':'#322f2c',s=w/panes;
   box(x,y,v,w+.112,h+.16,.16,dark);
   for(let j=0;j<panes;j++){
    const cx=x-w/2+s*(j+.5);
    box(cx,y,v+.096,s-.062,h,.045,stone?'#445052':'#293539');
    box(cx,y+h*.206,v+.124,s-.064,h*.56,.019,stone?['#586364','#535e60','#505c60'][j%3]:['#384448','#3d4746','#414949'][j%3]);
    box(cx,y-h*.098,v+.144,s,.043,.059,dark);
   }
   if(!stone){
    box(x,y+h*.5+.084,v+.149,w+.36,.128,.664,'#e4d9c4');
    box(x,y-h*.5-.082,v+.101,w+.224,.102,.404,'#c2ad94');
   }
  }
  for(const i of [12,13])face(F,i,(L,panel,box,door,label,guard)=>{
   const front=i===12,edge=L/2;
   box(0,2.434,.148,L+.49,4.888,.38,'#a79985');
   panel('stone',0,2.437,.355,L+.632,4.863);
   box(0,.199,.39,L+.713,.38,.136,'#464440');
   // The long masonry pier facing the identifier has no shop windows.
   const bays=front?[[-20.8,1.37],[-18.42,1.37],[-16.04,1.37],[-13.66,1.37],[-11.28,1.37],[-8.9,1.37],[-3.27,3.46],[1.06,3.46],[9.34,1.55],[12.1,1.55],[14.86,1.55],[22.3,3.84]]:
    [[-13.53,2.91],[-9.72,2.91],[-4.16,1.26],[-1.83,1.26],[.5,1.26],[2.83,1.26],[5.16,1.26]];
   for(const [u,w] of bays){
    const tall=w<2;
    windowBay(box,u,2.442,.432,w,tall?4.166:3.26,tall?1:3,true);
    for(const k of [-1,1]){
     box(u+k*(w*.5+.158),2.434,.47,.218,tall?4.52:3.59,.417,'#9b917e');
     if(tall)box(u+k*(w*.5+.151),2.434,.689,.186,4.51,.036,'#c3b8a4');
    }
    if(tall)for(const h of [1.31,3.485])box(u,h,.586,w,.048,.04,'#3a3937');
   }
   const trim='#303034';
   box(0,5.474,.551,L+2.196,1.74,1.195,trim);
   box(0,4.607,.532,L+2.28,.101,1.37,'#1f2122');
   box(0,6.369,.482,L+2.342,.09,1.501,'#454346');
   for(let j=-edge;j<edge;j+=front?.388:1.254)box(j,5.475,1.165,front?.041:.022,1.671,.057,front?'#54545a':'#202327');
   const span=L-1.17;
   box(0,8.599,-.241,span,4.346,.785,'#8b5944');
   panel('copper',0,8.588,.164,span,4.261);
   if(front){
    const start=-edge+1.023,end=-1.671,mid=(start+end)/2;
    windowBay(box,mid,9.114,.271,end-start,.888,19,true);
    box(mid,9.661,.28,end-start+.242,.181,.687,trim);
    box(mid,8.617,.353,end-start+.177,.117,.553,'#393538');
    for(let j=0;j<7;j++)box(start+j*3.59,7.478,.192,.021,2.071,.043,'#65473d');
   }
   for(const [a,b] of (front?[[.28,10.7],[16,24.2]]:[[-12.98,-8.65]])){
    const u=(a+b)/2;
    windowBay(box,u,8.57,.244,b-a,1.741,Math.ceil((b-a)/1.411),true);
    box(u,9.558,.39,b-a+.29,.18,.612,trim);
   }
   box(0,10.751,-.186,L-.774,.293,1.216,'#373438');
   box(0,10.917,-.168,L-.679,.056,1.256,'#5e5d58');
   if(!front){
    windowBay(box,13.57,9.114,.271,3.453,.888,3,true);
    box(13.57,9.661,.281,3.598,.181,.687,trim);
    box(13.57,8.617,.353,3.603,.117,.553,'#393538');
    box(7.5,8.6,.516,8.624,1.55,1.01,'#332f2e');
    for(let k=0;k<8;k++)box(3.628+1.063*k,8.62,1.026,.029,1.476,.032,'#201f20');
    for(const x of [8.34,12.3])box(x,2.434,.577,.137,4.348,.137,'#796e5f',twig);
   }
   for(const [x,w,h] of (front?[[-19,4.53,1.24],[-12.26,5.56,.87],[-3.89,5.61,1.28],[10.42,4.32,1.01],[21.86,6.1,.92]]:
    [[-10.65,6.33,.86],[-3.73,3.69,1.018],[5.32,3.27,.933],[9.67,3.75,1.357],[12.73,1.644,.655]])){
    border(box,x,1.18,w,h);guard(x,1.07,w+.41,.936);
   }
   const pines=front?[[-17.44,6.16,-.58,1.14],[11.6,4.26,.611,1.715]]:
    [[-12.753,6.127,1.062,1.613,1.126],[-3.947,9.84,-2.141,2.133,1.548],[3.592,7.396,.918,1.951,1.013],[7.982,11.43,-1.064,2.551,1.679],[9.84,8.543,1.501,2.099,1.105],[12.961,6.936,-.407,1.734,1.642]];
   for(const [u,h,lean,w,v=1.362] of pines){pine(box,u,v,h,lean,w);guard(u,v,.215,.215)}
  });
 site('167659979',198.62,-153.88,.649,-.761,(box,door,label,guard)=>{
  box(0,1.56,.841,.85,3.12,.21,'#243e48');label(0,1.59,.996,.81,3.04,'교수회관','#243e48',light,true);
  box(0,.09,.821,1.08,.18,.54,'#656969');
  for(let i=0;i<4;i++)box(.58+.337*i,.322,.88,.778,.633,.739,i%2?'#597446':'#708745',leaf);
 });
 site('167659979',198.05,-150.13,.746,.666,(box,door,label)=>{
  box(0,2.281,.325,3.935,4.521,.258,'#363a39');
  box(0,3.914,.468,3.5,1.016,.125,'#506165');
  door(3.22,2.98,.507,'#354d51',metal);
  box(0,3.29,1.32,5.64,.47,2.97,'#373b3c');
  box(0,3.046,1.32,5.44,.039,2.84,'#8d7e69');
  for(let u of [-1.75,0,1.75])box(u,3.01,2.29,.25,.045,.22,'#fff5c5');
  label(0,3.32,2.876,3.63,.396,'서울대학교 교수회관','#3d4142','#f2e7c7');
 });
  // Hoam. Separate the glazed joint beside the entrance from the broad
  // brick sign pier and the lower dining wing. Keep the old 12.5 m roof.
  for(const i of [0,1,2,3,4,5,6,7,8,9,11])face(H,i,(L,panel,box,door,label,guard)=>{
   const cap='#423b36',clay='#8d4634',cream='#d9c9ad',main=i===4;
   box(0,6.212,.094,L+.452,12.437,.48,clay);
   panel('brick',0,6.21,.351,L+.681,12.406);
   box(0,.287,.359,L+.62,.561,.123,'#665347');
   box(0,12.415,.316,L+.941,.368,.919,cap);
   box(0,12.614,.344,L+1.02,.052,.948,'#938578');
   const head=main?10.654:i===2||i===3?10.543:11.343;
   box(0,head,.396,L+.561,.139,.173,'#6c3929');
   for(let u=-L/2+.173;u<L/2;u+=.314)box(u,head+.068,.466,.103,.164,.1,'#a96145');
   if(main){
    // The raised sign pier returns over the roof of the glazed joint.
    box(2.936,12.044,-2.381,8.531,2.424,6.954,clay);
    panel('brick',2.936,12.044,1.121,8.54,2.427);
    box(2.936,13.248,-2.38,8.741,.119,7.201,cap);
    box(2.936,13.332,-2.38,8.804,.066,7.248,'#82776c');
    box(2.936,10.887,.527,8.55,.137,1.197,'#753f31');
    // The façade and the canopy have different centre lines.
    windowBay(box,-5.241,6.527,.432,2.725,4.563,2);
    box(-2.344,6.632,.396,2.276,7.947,.221,'#2f3d41');
    for(let k=-1;k<2;k++){
     const u=-2.344+k*.718;
     box(u,6.713,.526,.682,7.651,.055,['#485554','#516364','#3e5359'][k+1]);
     for(const h of [4.916,6.761,8.684])box(u,h,.577,.707,.077,.054,'#24323a');
    }
    for(let k=0;k<3;k++)box(-3.291+k*.873,10.127,.415,.312,1.375,.511,clay);
    windowBay(box,2.648,6.533,.43,5.317,4.129,4);
    for(let k of [-1,1])box(2.648+k*2.814,6.422,.593,.274,4.457,.534,'#844331');
    // Upper lettering follows the right-hand brick wall, not the canopy.
    label(3.2,12.408,1.185,4.028,.281,'SEOUL NATIONAL UNIVERSITY','#854635','#fff6e7');
    label(3.2,11.749,1.193,4.546,.713,'호암교수회관','#854635','#fff6ee');
    // Low frontage runs under the taller sign pier.
    box(4.152,2.127,.592,5.76,4.216,.666,clay);
    panel('brick',4.152,2.154,.946,5.766,4.223);
    box(4.152,4.245,.781,5.975,.154,.786,cap);
    box(4.152,4.152,.873,6.006,.079,.73,cream);
    windowBay(box,4.176,2.14,1.038,4.467,1.967,4);
    return;
   }
   // Widths are specific to each return. The sheltered ground-floor
   // glazing and the upper punched windows do not share a grid.
   const layouts={
    0:[[0,2.154,6.894,2.071,5],[-1.08,7.482,4.347,2.853,3]],
    1:[[.33,2.019,4.47,2.179,3],[.2,7.434,2.29,2.865,2]],
    2:[[.06,2.135,7.918,1.966,6],[-2.479,7.523,2.199,2.888,2],[1.91,7.523,3.633,2.888,3]],
    3:[[.662,2.19,2.869,2.021,3],[.15,7.224,2.21,3.576,2]],
    5:[[-.1,6.491,3.657,4.223,3]],
    6:[[-1.579,2.076,6.922,2.169,5],[-2.906,7.039,3.436,3.691,3],[1.516,7.039,3.752,3.691,3]],
    7:[[-.054,2.08,3.324,2.257,3],[-.47,7.193,2.36,3.388,2]],
    8:[[.09,2.16,5.194,2.013,4],[.395,6.671,4.037,2.851,3]]};
   const bays=layouts[i]||[[-4.635,2.363,7.151,2.282,5],[4.345,2.363,7.157,2.282,5],[-6.3,7.23,3.22,3.27,2],[-1.78,7.23,3.22,3.27,2],[5.16,7.23,4.609,3.27,3]];
   for(const [u,h,w,H,n] of bays)windowBay(box,u,h,.456,w,H,n);
   if(![0,1,2,3,6,7,8].includes(i))return;
   const level=[0,1,2,3].includes(i)?4.492:4.071;
   box(0,level,.528,L+.741,.247,1.083,cap);
   box(0,level+.146,.571,L+.826,.072,1.139,cream);
   if(![0,2,6,8].includes(i))return;
   if(i===2){
    // The dining room projects below the upper wing, towards the garden.
    box(0,2.379,2.223,8.931,4.733,4.636,'#894532');
    panel('brick',0,2.379,4.566,8.926,4.714);
    box(0,4.728,2.346,9.165,.155,4.898,cap);
    box(0,4.814,2.367,9.284,.062,4.946,'#c0ae92');
    windowBay(box,-.11,2.155,4.686,7.723,1.706,5);
    for(const k of [-1,1]){
     box(k*4.516,2.146,2.609,.134,1.857,3.717,'#313535');
     box(k*4.61,2.179,2.608,.071,1.64,3.593,'#374647');
     for(const z of [1.899,3.241])box(k*4.662,2.151,z,.055,1.664,.053,'#262c2c');
     for(const y of [1.197,3.075])box(k*4.592,y,2.683,.368,.117,3.986,cream);
    }
    border(box,-.216,5.173,7.821,.996);
    guard(0,2.377,9.12,4.754,4.845);
    guard(-.216,5.173,7.821,.996);
    return;
   }
   border(box,-.18,1.163,L-.684,1.221);
   guard(0,1.024,L-.7,1.174);
  });
  site(H,594.23,995.8,-.995,.101,(box,door,label,guard)=>{
   box(0,1.714,.463,6.888,3.465,.196,'#2a2926');
   for(const k of [-1,1]){
    box(k*2.19,1.613,.612,1.808,3.171,.063,'#2d393a');
    box(k*2.188,2.833,.667,1.817,.357,.084,'#876746');
    for(const t of [1.341,2.243,3.115])box(k*t,1.715,.689,.074,3.429,.126,'#a88a59');
    box(k*3.244,1.821,2.12,.172,3.642,.172,'#a78752',round);
    box(k*3.244,.394,2.12,.252,.792,.252,'#635741',round);
    guard(k*3.244,2.12,.268,.268,3.64);
   }
   door(2.456,2.79,.723,'#223331','#bba06b');
   box(0,3.713,1.332,7.517,.382,2.499,'#272c32');
   box(0,3.713,2.569,7.518,.382,2.893,'#292f35',round);
   box(0,3.488,2.569,7.319,.079,2.731,'#95754c',round);
   for(const i of [-2,0,2])box(i,3.441,2.577,.164,.044,.161,'#fae5b3',round);
   box(0,.018,1.674,6.811,.039,2.757,'#998e7f');
   for(let j=0;j<5;j++){
    const y=.104-j*.019,v=1.924+j*.417;
    box(0,y*.5,v,5.838,y,.416,'#bdb9b2');
    box(0,y-.008,v+.207,5.808,.016,.027,'#827b71');
   }
   border(box,-4.082,1.112,1.367,1.099);
   box(6.038,.132,1.638,5.17,.296,1.381,'#69533d');
   box(5.278,.491,1.961,3.941,.985,1.347,'#647333',leaf);
   box(7.084,.433,1.737,2.257,.867,1.233,'#57703a',leaf);
   border(box,5.962,1.735,4.955,1.549);
   pine(box,6.31,1.813,5.527,-1.087,2.676);
   guard(6.017,1.59,5.201,1.093);guard(-4.089,1.108,1.392,1.202);
  });
  for(const [kind,{id,positions,normals,uvs,indices}] of skins){
   const mesh=new B.Mesh('club147-'+kind,scene),vd=new B.VertexData();
   Object.assign(vd,{positions,normals,uvs,indices});vd.applyToMesh(mesh);mesh.material=tones(kind);
   mesh.metadata={facilityId:id,renderRole99:'building'};mesh.isPickable=false;mesh.freezeWorldMatrix();C.viewDistance98?.register?.(mesh,'building');
  }
 }
 // Daelim House. Campus photo and the shopfront pair in the Sirea visit record.
 site('439687815',182.44,841.662,-.0652,.9979,(box,door,label,guard,glass,doorAt,pane)=>{
  // The B105 fascia shares the canopy with the recessed noodle shop.
  const taupe='#b9b8a7',dark='#39413e',post='#66534a';
  // The recessed upper rail runs behind the concrete edge.
  for(let j=0;j<4;j++)box(2.84,4.04+j*.287,.867,24.97,.042,.056,'#817e72');
  for(let j=0;j<10;j++)box(-9.42+j*2.71,4.393,.873,.054,1.323,.054,'#605e56');
  box(2.88,3.661,.731,25.167,.229,.714,'#bbb7a3');
  box(2.8,3.36,.233,25.22,6.72,.34,'#526a6b');
  for(let i=0;i<16;i++){
   const u=-8.88+i*1.56;
   box(u,5.07,.442,1.518,2.94,.119,i%3===0?'#536e6e':'#456368');
   box(u,1.83,.442,1.51,3.43,.085,i%3===0?'#647777':'#526a68');
   box(u-.78,3.32,.53,.065,6.64,.13,'#a8aaa0');
  }
  for(let h of [.17,2.42,3.56,5.999,6.55])box(2.8,h,.547,25.18,.084,.146,taupe);
  box(2.8,6.83,.64,25.44,.631,1.722,'#d4cfbe');
  label(2.8,6.83,1.567,8.47,.44,'DAELIM INTERNATIONAL HOUSE','#d4cfbe','#245276');
  for(const u of [-9.71,15.25])box(u,3.33,.373,.26,6.68,.846,'#bab9ac');
  label(-7.43,3.04,.646,2.64,.543,'137-2동','#526c6a','#eeeee6');
  doorAt(-5.68,2.11,2.432,.672,'#415b5e','#9a9b89');
  // Local +u appears right from the court. Mirror the hardware, not the lettering.
  const phoBox=(u,...args)=>box(-u,...args),phoPrint=(u,...args)=>label(-u,...args),phoGuard=(u,...args)=>guard(-u,...args);
  // Muted horizontal blinds, dark timber door reveal and picture menus.
  for(const [u,w] of [[-1.867,2.475],[1.812,2.118]]){
   phoBox(u,1.297,.55,w,2.139,.084,'#536360');
   for(let j=0;j<22;j++)phoBox(u,.367+j*.09,.613,w,.044,.035,j%4?'#87948a':'#96a498');
  }
  // One sheet of frosted glass across the mullions, with lettering on the glass.
  phoPrint(.02,2.991,.745,5.95,1.041,(g,w,h)=>{
   const wash=g.createLinearGradient(0,0,0,h);wash.addColorStop(0,'#828e86');wash.addColorStop(.26,'#aab6ab');wash.addColorStop(1,'#91a198');
   g.fillStyle=wash;g.fillRect(0,0,w,h);
   g.fillStyle='#53605a';g.fillRect(w*.535,0,4,h);
   g.font='500 56px Arial,sans-serif';g.fillStyle='#733433';g.fillText('phopho in',w*.487,h*.412);
   g.font='700 15px sans-serif';g.fillStyle='#273732';g.fillText('베트남 쌀국수 전문점 포포인',w*.51,h*.824);
  },'#96a59b',dark);
  for(const h of [2.44,3.535])phoBox(0,h,.75,6.02,.064,.115,'#676e63');
  for(const u of [-2.96,2.965])phoBox(u,1.83,.703,.054,3.54,.074,taupe);
  // Boxes on the loading side and the narrow return on the wood door.
  for(let i=0;i<4;i++){
   const u=-2.637+i*.43;
   for(let k=0;k<[2,1,3,2][i];k++){
    const x=u+.024*k,y=.214+.347*k;
    phoBox(x,y,.961,.417,.334,.507,['#987149','#b08d62','#baa178'][(i+k)%3]);
    phoBox(x,y,1.221,.051,.327,.015,'#c5ac7f');
    phoBox(x+.098,y+.053,1.223,.096,.064,.014,'#e0c7a0');
   }
  }
  phoGuard(-2.021,1.011,1.46,.501);
  phoBox(0,1.226,.633,1.412,2.446,.151,'#51392b');
  phoBox(0,1.196,.724,1.234,2.326,.034,'#212a27');
  phoBox(.176,.539,.744,.631,.811,.022,'#3b3028');
  for(let n=0;n<3;n++)phoBox(.21,.621+.133*n,.771,.466,.021,.021,'#614c34');
  phoBox(-.39,1.207,.76,.391,2.245,.022,'#414739');
  phoBox(.12,2.202,.776,.546,.043,.03,'#ebc08b');
  phoBox(.05,.064,1.013,1.23,.052,.54,'#403a34');
  phoBox(.614,1.2,1.181,.044,2.342,1.019,'#65766b');
  for(const v of [.704,1.701])phoBox(.61,1.217,v,.089,2.421,.072,post);
  for(const h of [.139,1.012,2.381])phoBox(.61,h,1.186,.08,.084,1.032,post);
  phoBox(.542,1.233,1.595,.044,.651,.052,'#c2ab77');
  phoGuard(.624,1.193,.114,1.033);
  // Painted menu board, not a photograph. Bowls share one printed surface.
  phoPrint(2.224,1.316,.765,1.271,2.151,(g,w,h)=>{
   function oval(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}
   function bowl(x,y,r,n){
    oval(x,y+13,r+6,r*.89,'#342b27');oval(x,y,r,r*.89,'#e8dfca');oval(x,y,r*.87,r*.765,['#8e5634','#966528','#9b472d'][n]);
    for(let j=0;j<39;j++){
     const a=2.4*j,d=r*(.12+.64*Math.sqrt(j/39)),u=x+d*Math.cos(a),v=y+d*.87*Math.sin(a);
     if(j%3){g.strokeStyle=j%2?'#f2d69e':'#d6ae70';g.lineWidth=4;g.beginPath();g.arc(u,v,10+j%14,a,a+2.9);g.stroke()}
     else oval(u,v,15,10,['#567741','#af6755','#e9bb76','#688346'][j%4]);
    }
   }
   bowl(363,131,171,0);bowl(105,422,182,1);bowl(379,700,191,2);
   g.font='700 30px Arial';g.fillStyle='#fff7e5';g.fillText('phopho in',103,180);
  },'#4c4036',light);
  for(const u of [.992,1.34]){
   phoBox(u,1.303,.693,.319,.481,.05,'#e2ddc0');
   phoBox(u,1.364,.73,.286,.305,.027,u<1?'#688043':'#bc9729');
   phoBox(u,1.157,.728,.18,.032,.025,'#58422e');
  }
  for(const j of [-1,1])phoBox(2.132+j*.66,.218,1.063,.103,.367,.396,post);
  for(const v of [.914,1.059,1.204])phoBox(2.132,.431,v,1.713,.091,.135,'#a88664');
  phoGuard(2.132,1.07,1.716,.451);
  // B105. The white fascia and coloured emblem are visible beside the umbrellas.
  box(7.08,2.969,.649,7.732,1.022,.15,'#5a5c55');
  label(7.08,2.967,.796,7.655,.975,(g,w,h)=>{
   g.save();g.scale(w/768,h/100);
   g.fillStyle='#e9e8df';g.fillRect(0,0,768,100);
   g.fillStyle='#40352f';g.font='700 45px "Apple SD Gothic Neo",sans-serif';g.fillText('몽뜨레셰프',403,44);
   g.font='600 14px Georgia,serif';g.fillStyle='#7e4a37';g.fillText('P A S T A   ·   P I Z Z A',402,78);
   g.fillStyle='#383b37';g.font='600 16px sans-serif';g.fillText('서울대본점',99,66);
   g.fillRect(194,0,2,100);g.fillRect(610,0,2,100);
   g.fillStyle='#973d30';g.beginPath();g.arc(265,55,18,0,7);g.fill();
   g.fillStyle='#526647';g.beginPath();g.ellipse(276,30,12,6,-.52,0,7);g.fill();
   g.strokeStyle='#756b53';g.lineWidth=2;g.beginPath();g.arc(689,50,29,0,Math.PI*2);g.stroke();
   g.font='italic bold 32px Georgia,serif';g.fillStyle='#5b5043';g.fillText('M',689,52);
   g.restore();
  },'#e7e6dd',dark);
  for(const u of [4.208,9.039,10.511]){
   const width=u<5?1.62:1.445;
   box(u,1.261,.662,width,2.37,.153,'#3a3e38');
   box(u,1.389,.756,width-.08,2.022,.048,'#575549');
   box(u,1.72,.799,width-.103,.783,.027,'#6e6a5c');
   box(u,2.169,.831,width-.17,.069,.05,'#ffe6b3');
   for(const k of [-1,1]){
    box(u+k*.405,1.482,.821,.042,.929,.03,'#4b4a40');
    box(u+k*.405,1.698,.861,.163,.091,.08,'#d2b278');
   }
   box(u,.929,.892,width-.13,.069,.176,'#e6d9ba');
   for(const k of [-1,1]){
    box(u+k*.378,.831,.995,.414,.369,.071,k<0?'#728256':'#6a7651');
    box(u+k*.378,.565,.995,.414,.062,.105,'#626943');
    box(u+k*.378,.439,.99,.051,.434,.067,'#45453d');
   }
   box(u,.278,.949,width,.375,.093,'#75503d');
   for(const k of [-1,1])box(u+k*width*.5,1.272,1.071,.061,2.384,.092,'#544d41');
  }
  for(const u of [5.078,8.138]){
   box(u,1.21,.712,.24,2.42,.163,'#423c33');
   box(u,1.21,1.029,.096,2.42,.133,'#4b4339');
  }
  box(6.61,2.383,.972,3.144,.107,.41,'#554937');
  box(6.61,2.293,.936,2.72,.031,.047,'#dabc84');
  pane(7.268,1.433,1.054,7.645,1.931);
  for(const k of [-1,1]){
   const u=6.61+k*.742;
   box(u,1.232,.744,1.486,2.43,.124,'#403932');
   box(u,1.288,.823,1.362,2.185,.035,'#39443e');
   box(u,1.76,.866,1.34,.94,.032,'#4d5950');
   box(u,1.021,.933,1.368,.078,.074,'#ae9769');
   box(6.61+k*.143,1.269,1.125,.056,.81,.076,'#f0d39a');
   for(const y of [.919,1.599])box(6.61+k*.143,y,.977,.05,.052,.299,'#ac9165');
  }
  box(6.61,.057,1.473,2.822,.025,1.119,'#5c574c');
  label(5.136,1.55,1.183,.625,1.19,(g,w,h)=>{
   g.fillStyle='#814835';g.fillRect(0,0,w,125);g.fillStyle='#fff6d9';g.font='bold 61px Georgia';g.fillText('MENU',w/2,69);
   for(let i=0;i<6;i++){
    const x=133+246*(i%2),y=267+250*Math.floor(i/2);
    g.fillStyle='#d5c5a5';g.beginPath();g.arc(x,y,101,0,7);g.fill();
    g.fillStyle=['#c98042','#b96036','#828344'][i%3];g.beginPath();g.arc(x,y,78,0,7);g.fill();
    for(let j=0;j<10;j++){g.fillStyle=j%2?'#f2ca71':'#7a6f34';g.fillRect(x+50*Math.cos(j*2.4),y+47*Math.sin(j*2.4),16,15)}
    g.fillStyle='#6e554a';g.fillRect(x-68,y+109,136,9);
   }
  },'#ece2cc',dark);
  // A single group of low potted plants beside the end bay.
  for(const [u,h,v] of [[11.558,.611,1.289],[11.972,.458,1.48],[11.274,.327,1.634]]){
   box(u,h*.5,v,h*.755,h,h*.755,'#875c46',twig);
   box(u,h*.93,v,h*.822,h*.133,h*.822,'#ab795a',twig);
   for(let j=0;j<5;j++)box(u+.175*Math.sin(j*2.42),h*(1.18+.106*j),v+.166*Math.cos(j*2.42),h*.693,h*(.66+.19*(j%2)),h*.667,j%2?'#617442':'#4a653f',leaf);
  }
  guard(11.645,1.394,1.181,.841);
  // Keep the return to node 12054 outside the tree wells. The benches
  // and lower planting troughs share the inner edge of the paved strip.
  for(const x of [-6.51,14.407]){
   const depth=x<0?4.28:4.71;
   box(x,.28,depth,1.611,.526,1.627,'#736653');
   box(x,1.963,depth,.18,3.63,.193,'#6e5943',round);
   for(let i=0;i<7;i++){
    const t=i*2.4;
    box(x+.911*Math.cos(t),3.775+.623*Math.sin(t*1.331),depth+.846*Math.sin(t),2.86,2.851,2.382,['#507443','#638349','#456938'][i%3],leaf);
   }
   guard(x,depth,1.635,1.636);
  }
  for(let j=0;j<4;j++){
   const u=[-3.3,3.37,9.94,12.37][j],v=4.477;
   box(u,.408,v,.138,.759,.131,dark);
   for(let k of [-1,1]){
    box(u+.846*k,.42,v,.116,.782,.63,dark);
    box(u,.453,v+k*.646,2.208,.093,.292,'#795d49');
    for(const dx of [-.856,.856])box(u+dx,.235,v+k*.646,.096,.424,.188,dark);
   }
   for(let i=-2;i<=2;i++)box(u,.789,v+i*.169,2.174,.084,.157,i%2?'#8f674b':'#987659');
   box(u,1.398,v,.058,2.753,.058,dark,round);
   guard(u,v,2.414,1.655);
   const open=j===1;
   const canopy=B.VertexData.CreateCylinder({height:open?.617:1.403,diameterTop:.082,diameterBottom:1,tessellation:8});
   box(u,open?2.572:2.051,v,open?3.565:.695,1,open?3.565:.695,j===3?'#74664b':open?'#b53738':'#732d34',canopy);
   box(u,open?2.894:2.76,v,.147,.112,.147,dark,round);
   if(!open){
    box(u,2.312,v,.298,.069,.298,'#443536',round);
    box(u,2.706,v,.172,.151,.172,'#483932',round);
   }else{
    box(u,2.265,v,3.556,.064,3.556,'#952f30',B.VertexData.CreateCylinder({height:1,tessellation:8}));
   }
   if(open)box(u,2.856,v,.746,.187,.746,'#a32d34',B.VertexData.CreateCylinder({height:1,diameterTop:.195,diameterBottom:1,tessellation:8}));
  }
  box(2.772,.013,3.273,25.111,.041,6.564,'#bab3a4');
  box(-.621,.018,6.985,17.11,.039,1.084,'#c8c2b4');
  for(let i=0;i<13;i++){
   const u=-8.26+i*1.929;
   if(Math.abs(u)<1.53||Math.abs(u-6.61)<1.55||u<-.7)continue;
   box(u,.192,5.663,1.929,.384,.584,'#a19782');
   for(let j=-1;j<=1;j++)box(u+j*.613,.526,5.671,.921,.65+.21*Math.cos(4*i+j),.625,j?'#5c793c':'#779249',leaf);
   guard(u,5.663,1.929,.584);
  }
 });
 // Asia Center and Shinyang Hall have shared entrances. Do not expose
 // the indoor tenant signs on the street.
 site('231168241',-137.21,474.868,.719,.695,(box,door,label,guard,glass)=>{
  glass(6.46,1.884,.217,20.808,3.58,15);
  for(let i=0;i<=5;i++)box(-3.944+i*4.167,1.91,.458,.212,3.83,.33,'#b8b5ab');
  box(6.55,3.952,.43,21.51,.567,1.113,'#945f48');
  box(6.55,3.653,.44,21.53,.081,1.151,'#cfcbc2');
  box(6.55,4.261,.4,21.54,.101,1.159,'#9fa9a4');
  door(3.34,2.872,.578,'#3e5153','#a4a9a3');
  box(0,3.046,.288,4.684,.191,2.829,'#34474c');
  box(0,2.961,.981,4.556,.062,1.281,'#ab8965');
  for(let i=-2;i<3;i++)box(i*.81,2.921,1.459,.228,.039,.132,'#ffedbf');
  label(0,3.416,.624,3.567,.421,'아시아연구소','#2b434d','#f3f2ea');
 });
 site('347806722',1.314,-396.039,-.0344,.9994,(box,door,label,guard,glass)=>{
  glass(-2.019,1.795,.224,16.068,3.573,11);
  box(-2.019,3.875,.492,16.27,.44,1.838,'#dcdcd6');
  // Keep the structural bays clear of the two notice boards and shared doors.
  for(const u of [-9.88,-3.088,2.692,5.837])box(u,1.835,.749,.298,3.665,.298,'#c9cbc5',round);
  for(const h of [4.37,7.745,11.085]){
   box(-2.023,h,.512,16.339,.12,1.246,'#a1abaa');
   box(-2.023,h+.302,.965,16.339,.058,.065,'#c9d0cb');
   for(let j=0;j<12;j++)box(-9.969+j*1.445,h+.136,.89,.043,.43,.373,'#8c989b');
  }
  for(const u of [-1.54,1.54])box(u,1.395,.572,.095,2.79,.245,'#aeb6af');
  box(0,2.803,.595,3.177,.139,.247,'#aeb6af');
  door(3.01,2.76,.52,'#405961','#a5b0ab');
  label(0,3.324,.594,4.52,.526,'신양공학학술정보관','#354750','#f5f4ed');
  box(0,.012,2.121,4.565,.034,4.289,'#c5c2b7');
  box(-1.344,.019,5.128,7.254,.043,1.816,'#c5c2b7');
  for(let i=0;i<2;i++){
   box(-6.42+i*1.969,1.598,.47,1.657,2.617,.132,i?'#526b70':'#466161');
   for(const j of [-1,0,1])box(-6.42+i*1.969+j*.479,1.569,.558,.414,1.06,.04,['#e5debd','#dce8e7','#c3cdcb'][j+1]);
   box(-6.42+i*1.969,2.321,.582,1.366,.053,.07,'#efeae2');
  }
 });
 C.scene.onDisposeObservable.addOnce(C.world.registerLocalBlocker('campus147-tables',(x,z,r,feet)=>{
  if(!((x>159&&x<197&&z>834&&z<850)||(x>-300&&x<-275&&z>-290&&z<-255)||(x>-140&&x<-100&&z>-450&&z<-425)||(x>164&&x<216&&z>-182&&z<-118)||(x>577&&x<608&&z>973&&z<1012)))return false;
  return obstacles.some(o=>{
   if(feet>o.y0+o.height||feet<o.y0-1.8)return false;
   const a=x-o.x,b=z-o.z,u=-o.nz*a+o.nx*b-o.u,v=o.nx*a+o.nz*b-o.v;
   return Math.hypot(Math.max(0,Math.abs(u)-o.w/2),Math.max(0,Math.abs(v)-o.d/2))<r;
  });
 }));
};
