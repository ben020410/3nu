/* Exterior cutaways for seven campus facilities. Coordinates in building-local metres.
   Only artwork drawn by this module is used. The food and chalk are local props. */
(function(g){
'use strict';
const shops=[
 ['06','스누코스','아시아연구소 기념품점','#24395c','#fff9ed'],
 ['07','공간','공대간이식당 · 공깡','#7d392d','#fff7db'],
 ['08','중도 편의점','중앙도서관 · 중도터널','#12625b','#f4ffea'],
 ['09','버거운버거','아시아연구소점','#1c493d','#fff7e8'],
 ['10','학생회관 식당','학생회관 1층','#2c5649','#fff7dd'],
 ['11','301동 편의점','제1공학관 · 지하 1층','#204f78','#fff8dc'],
 ['12','302동 식당','제2공학관 · 1층','#914630','#fff5dc']
];
const specs={
 // centre, frontage width, solid depth, maximum height, approach x and z
 '06':[0,14.4,1.08,4.03,.1,2.65],
 '07':[0,9.84,.92,3.81,-.48,2.38],
 '08':[-.7,10.66,.81,3.68,-.7,2.1],
 '09':[0,13.8,1.12,4.03,-1.41,2.62],
 '10':[0,15.8,1.09,3.89,-.18,2.43],
 '11':[0,11.92,.97,3.72,0,2.59],
 '12':[0,14.12,1.36,3.93,.45,3.05]
};
const pathEdge=x=>12.827-.05155*(x+8.62);
const approachY=(x,z)=>.055-.042*(z-4.205)/(pathEdge(x)-4.205);
function layout(c,id){
 const li=c.nav.library17,s=c.nav.student21;
 const along=(o,u,a,v,b)=>o.map((e,i)=>e+a*u[i]+b*v[i]);
 let origin,normal,shift=0,floor=li.base;
 if(id==='06'||id==='09'){origin=[-134.08,471.63];normal=[.731,.6823];shift=id==='06'?13:31}
 else if(id==='07'){origin=[-111.21,-189.75];normal=[-.11036,.99389];shift=4.98}
 else if(id==='08'){origin=along(li.origin,li.u,89,li.v,32.6);normal=li.v;floor+=4.45}
 else if(id==='11'||id==='12'){
  const ground=c.nav.engineering35?.ground??95.47306874492949;
  origin=id==='11'?[19,-1012]:[24,-1144];normal=[-1,0];floor=ground+(id==='12'?2.4:0);
 }
 else {origin=along(s.origin,s.v,22,s.u,0);normal=s.u.map(k=>-k)}
 const length=Math.hypot(...normal),nx=normal[0]/length,nz=normal[1]/length;
 const ox=origin[0]-nz*shift,oz=origin[1]+nx*shift;
 const [mid,width,depth,height,ax,az]=specs[id];
 const point=(x,y,z)=>[ox-nz*x+nx*z,floor+y,oz+nx*x+nz*z];
 const loc=(x,z)=>[-nz*(x-ox)+nx*(z-oz),nx*(x-ox)+nz*(z-oz)];
 function blocked(x,z,r,feet){
  const reach=id==='07'?16:11;
  if(Math.abs(x-ox)>reach||Math.abs(z-oz)>reach||feet>floor+height||Number.isFinite(feet)&&feet<floor-1.73)return false;
  const [t,d]=loc(x,z),u=Math.max(0,Math.abs(t-mid)-width*.5),v=Math.max(0,-.07-d,d-depth);
  if(u*u+v*v<r*r)return true;
  if(id==='12'&&Math.abs(t-8.94)<r+.043&&d>=-r&&d<6+r&&feet<floor+1.06)return true;
  if(id==='07'&&t<-4){
   for(const [X,Z,angle,length] of bends){
    const cs=Math.cos(angle),sn=Math.sin(angle);
    const l=(t-X)*cs+(d-Z)*sn,k=-(t-X)*sn+(d-Z)*cs;
    if(Math.max(0,l,-length-l)**2+Math.max(0,-.07-k,k-.66)**2<r*r)return true;
   }
  }
  return false;
 }
 function near(x,z){const [t,d]=loc(x,z);return Math.abs(t-mid)<width*.5-.11&&d>depth-.01&&d<(id==='08'?3.1:id==='10'?3.19:3.96)}
 return {point,loc,nx,nz,mid,width,depth,height,near,blocked,target:point(ax,0,az),windowPoint:point(ax,1.64,.53)};
}
// Assemble the untextured parts into a single vertex-colour mesh. Template data
// is shared by the campus sites, so rows of books or trays cost no extra draws.
const bends=[[-4.92,.014,.2505,5.18],[-9.94,-1.264,.4685,4.42]];
let templates;
function solids(scene,root,name){
 const B=g.BABYLON,V=B.VertexData;
 templates??={box:V.CreateBox({size:1}),tiny:V.CreateSphere({segments:2,diameter:1}),ball:V.CreateSphere({segments:5,diameter:1}),tube:V.CreateCylinder({height:1,diameter:1,tessellation:14}),pot:V.CreateCylinder({height:1,diameterTop:1,diameterBottom:.64,tessellation:14}),cone:V.CreateCylinder({height:1,diameterTop:.13,diameterBottom:1,tessellation:10})};
 const pos=[],norm=[],col=[],ix=[],tones=new Map();
 function add(key,x,y,z,w,h,d,color,angle=0){
  const v=templates[key==='ball'&&Math.max(w,h,d)<.22?'tiny':key],cs=Math.cos(angle),sn=Math.sin(angle),off=pos.length/3;
  if(!tones.has(color)){const rgb=B.Color3.FromHexString(color);tones.set(color,[rgb.r,rgb.g,rgb.b,1])}
  const ink=tones.get(color);
  for(let j=0;j<v.positions.length;j+=3){
   const a=w*v.positions[j],b=h*v.positions[j+1],u=v.normals[j]/w,t=v.normals[j+1]/h,f=v.normals[j+2]/d;
   const len=Math.hypot(u,t,f)||1;
   pos.push(x+cs*a-sn*b,y+sn*a+cs*b,-z+d*v.positions[j+2]);
   norm.push((cs*u-sn*t)/len,(sn*u+cs*t)/len,f/len);col.push(...ink);
  }
  for(let k=0;k<v.indices.length;k++)ix.push(off+v.indices[k]);
 }
 function finish(){
  const data=new V();data.positions=pos;data.normals=norm;data.colors=col;data.indices=ix;
  const m=new B.Mesh(name,scene);data.applyToMesh(m);m.parent=root;m.isPickable=false;
  const mat=new B.StandardMaterial(name,scene);mat.specularColor=B.Color3.Black();mat.diffuseColor=new B.Color3(.78,.78,.78);mat.emissiveColor=new B.Color3(.31,.31,.31);m.material=mat;mat.freeze();return m
 }
 // End the five-centimetre apron at the existing oblique pavement edge.
 function paver(l,r,start,end,tone){
  const off=pos.length/3,c=B.Color3.FromHexString(tone);
  for(const [x,z] of [[l,start(l)],[r,start(r)],[r,end(r)],[l,end(l)]]){
   pos.push(x,approachY(x,z),-z);norm.push(0,1,0);col.push(c.r,c.g,c.b,1);
  }
  ix.push(off,off+2,off+1,off,off+3,off+2);
 }
 const unit=key=>(...v)=>add(key,...v);
 return {box:unit('box'),ball:unit('ball'),tube:unit('tube'),pot:unit('pot'),cone:unit('cone'),paver,finish};
}
function type(ctx,word,x,y,size,ink,max,weight=900,face=''){
 ctx.save();ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineJoin='round';
 ctx.font=weight+' '+size+'px '+face+'"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
 ctx.fillStyle=ctx.strokeStyle=ink;ctx.lineWidth=size*.031;
 if(weight>=800)ctx.strokeText(word,x,y,max);ctx.fillText(word,x,y,max);ctx.restore();
}
function rect(c,x,y,w,h,color,r=0){
 c.fillStyle=color;if(!r||typeof c.roundRect!=='function'){c.fillRect(x,y,w,h);return}
 c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function oval(c,x,y,w,h,k){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=k;c.fill()}
const ivory='#fff9e9',metal='#c2cacc',black='#283336',gold='#dcab66',navy='#1c3156',red='#bc3f2c',green='#315546';
// The indoor board shares the existing per-browser note even without a 3D room.
function noteBook(redraw){
  let note='';
  try{note=(localStorage.getItem('3nu.gonggan.note')||'').slice(0,24)}catch{}
  const readNote=()=>note;
  const writeNote=value=>{
   note=value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,24);redraw?.();
   try{if(note)localStorage.setItem('3nu.gonggan.note',note);else localStorage.removeItem('3nu.gonggan.note');return true}catch{return false}
  };
  return {readNote,writeNote};
}
function build(c,id,geo){
 const B=g.BABYLON,S=c.scene,root=new B.TransformNode('campus-store-'+id,S);
 root.position.set(...geo.point(0,0,0));root.rotation.y=Math.atan2(-geo.nx,-geo.nz);
 const kit=solids(S,root,'shop-fixtures-'+id),{box,ball,tube,pot,cone}=kit;
 const {width:w,depth:d,height:h,mid:m}=geo,a=m-w/2,b=m+w/2;
 const room={root,target:geo.target,windowPoint:geo.windowPoint};
 function art(x,y,z,width,height,W,H,draw){
  const tex=new B.DynamicTexture('store-print-'+id,{width:W,height:H},S,true,B.Texture.TRILINEAR_SAMPLINGMODE);
  tex.anisotropicFilteringLevel=4;const ctx=tex.getContext();
  const mat=new B.StandardMaterial('store-sign-'+id,S);mat.diffuseTexture=tex;mat.disableLighting=true;mat.emissiveColor=B.Color3.White();mat.specularColor=B.Color3.Black();
  const r=B.MeshBuilder.CreatePlane('store-face-'+id,{width,height},S);r.position.set(x,y,-z);r.parent=root;r.isPickable=false;r.material=mat;
  const paint=()=>{ctx.save();draw(ctx,W,H);ctx.restore();tex.update()};paint();return paint
 }
 const mark=g.ShopLetters145.draw;
 // All trim and window displays are static. They share the fixtures' single vertex buffer.
 function glint(x,y,z,width,height,tint='#819798'){
  for(const [dx,dy,len] of [[-.044,.072,.56],[.048,-.047,.45]])
   box(x+dx*width,y+dy*height,z,.016,len*height,.006,tint,-.56)
 }
 function pendantGlobe(x,y,z,r){
  box(x,(y+2.839)*.5,z,.017,2.84-y,.017,'#463f34');
  tube(x,y+r*.89,z,r*.58,r*.47,r*.58,'#b48249');
  ball(x,y,z,r*1.85,r*1.78,r*1.85,'#fff0c3')
 }
 function sparkle(q,x,y,r,k){
  q.fillStyle=k;q.beginPath();q.moveTo(x,y-r);
  for(const i of [1,2,3,4])q.quadraticCurveTo(x,y,x+Math.sin(i*Math.PI/2)*r,y-Math.cos(i*Math.PI/2)*r);
  q.fill()
 }
 function rim(q,x,y,w,h,r,ink,weight){
  q.beginPath();q.roundRect(x,y,w,h,r);q.lineWidth=weight;q.strokeStyle=ink;q.stroke()
 }
 function subway(x,y,z,width,height,base,accent){
  box(x,y,z,width,height,.03,base);
  for(let row=0;row<5;row++){
   const Y=y-height/2+row*height/5;
   box(x,Y,z+.022,width,.009,.008,accent);
   const pitch=.408;
   for(let j=-6;j<=6;j++){
    const off=(j+(row%2)*.5)*pitch;
    if(Math.abs(off)<width/2-.02)box(x+off,Y+height/10,z+.022,.009,height/5,.008,accent)
   }
  }
 }
 function hanging(x,y,z,tint){
  for(const side of [-1,1])box(x+side*.083,y+.268,z,.012,.528,.018,'#87674c',side*.312);
  pot(x,y,z,.331,.227,.25,tint);
  for(let i=-2;i<=2;i++){
   ball(x+i*.089,y+.123-.026*Math.abs(i),z,.145,.254,.156,i%2?'#77a65d':'#496d4a',-i*.575);
   if(i%2)for(let k=0;k<=4;k++)ball(x+i*(.136+.014*Math.sin(k)),y+.034-k*.083,z+.133,.099,.141,.079,k%2?'#91ae61':'#577e4c',k%2?.506:-.364);
  }
 }

 function title(x,y,z,width,height,text,bg,ink,ratio=.68,face=''){
  return art(x,y,z,width,height,width>4?1024:512,128,(q,W,H)=>{
   rect(q,0,0,W,H,bg);q.scale(W*height/(H*width),1);
   if(!mark(q,text,H*width/height/2,H*.506,H*width/height*.82,H*ratio,ink))type(q,text,H*width/height/2,H*.53,H*ratio,ink,H*width/height*.944,900,face);
  });
 }
 function glass(x,y,z,width,height){
  const mat=new B.StandardMaterial('store-glass-'+id,S);mat.alpha=.13;mat.diffuseColor=B.Color3.FromHexString('#96cbd5');mat.emissiveColor=new B.Color3(.24,.30,.34);mat.specularColor=B.Color3.Black();mat.freeze();
  const face=B.MeshBuilder.CreatePlane('store-glazing-'+id,{width,height},S);
  face.position.set(x,y,-z);face.parent=root;face.isPickable=false;face.material=mat;
 }
 function shell(wall,trim,base,top){
  box(m,h*.5,.005,w,h,.34,wall);
  box(m,.085,d*.48,w,.21,d+.04,base);
  for(const x of [a+.105,b-.105])box(x,h/2,d/2-.03,.214,h,d+.035,trim);
  box(m,h-.066,d*.52,w+.09,.132,d*1.16,top);
  box(m,h-.17,d-.12,w-.25,.09,.19,black);
 }
 function door(x,width,trim,top=2.64,z=d-.075){
  box(x,top/2,z-.09,width,top,.12,'#314649');
  for(const sign of [-1,1]){
   box(x+sign*width*.248,top*.526,z-.022,width*.449,top-.29,.045,'#436165');
   box(x+sign*width*.486,top/2,z,.09,top,.09,trim);
   box(x+sign*.11,1.24,z+.102,.042,.56,.063,'#e2dbc5');
   for(const yy of [.99,1.49])box(x+sign*.11,yy,z+.05,.046,.026,.119,metal);
  }
  for(const s of [-1,1]){
   box(x+width*.259*s,top*.767,z+.004,.405*width,.356*top,.011,'#557476');
   box(x+width*.25*s,top*.261,z+.003,.414*width,.245*top,.011,'#3c545a');
   box(x+width*.25*s,top*.588,z+.019,.414*width,.015,.013,'#829a97');
  }
  for(const sign of [-1,1])glint(x+sign*width*.261,top*.766,z+.021,width*.306,top*.412);
  box(x,top/2,z,.052,top,.06,trim);box(x,.173,z,width,.24,.064,trim);
  box(x,top-.034,z,width+.03,.092,.11,trim);box(x,1.02,z+.032,width,.038,.018,'#e1d6b7');
 }
 function pendant(x,Y,z,k){
  box(x,(Y+h-.28)/2,z,.019,h-.28-Y,.019,black);
  pot(x,Y,z,.38,.18,.38,k,Math.PI);ball(x,Y-.081,z,.305,.085,.305,'#ffe8a9')
 }
 function vertical(x,top,k){box(x,top/2,d-.046,.077,top,.102,k)}
 function bars(l,r,t,k,count){for(let i=0;i<=count;i++)vertical(l+i*(r-l)/count,t,k)}
 function sill(l,r,y,k,z=d-.03){box((l+r)/2,y,z,r-l,.073,.146,k)}
 function casework(x,width,base,tone,depth=d-.12){
  box(x,base/2,depth*.5+.073,width,base,depth-.13,tone);
  box(x,base,depth*.5+.113,width+.046,.072,depth-.061,ivory);
  box(x,.145,depth-.005,width,.099,.046,'#70553d');
 }
 function heroPlate(x,y,z,kind,scale){prop(kit,kind,x,y,z,scale)}
 function sprig(x,y,z){
  pot(x,y+.136,z,.29,.279,.29,'#c18561');
  for(let j=-1;j<=1;j++)ball(x+j*.088,y+.416-.039*Math.abs(j),z,.122,.361,.136,j===0?'#518460':'#74975b',-j*.55)
 }
 function menu(x,y,z,W,H,lines,shade=green){
  art(x,y,z,W,H,512,256,(q,n,t)=>{
   rect(q,0,0,n,t,shade);rect(q,14,14,n-28,3,'#ecd2a2');
   lines.forEach((s,i)=>type(q,s,n/2,24+(i+.5)*(t-32)/lines.length,i?37:44,i?'#fbf2d5':'#f6d58b',n*.88));
  })
 }

 // 101. The two shops share a single low stone doorstep, with its own walkable top.
 if(id==='06'||id==='09'){
  const left=id==='06'?-7.56:-9,right=id==='06'?9:7.56,ctr=(left+right)/2,span=right-left;
  box(ctr,-.029,2.01,span,.168,4.39,'#c8bbab');
  for(let k=1;k<6;k++)box(ctr,.0565,k*.69,span,.002,.011,'#a69e91');
  for(let k=1;k<=12;k++)box(left+span*k/12,.0565,2.01,.009,.002,4.36,'#ada291');
  box(ctr,.058,4.124,span,.009,.112,'#e1d9cb');
  if(id==='09'){
   // A narrow sloped connection to the nearest existing path. All bays
   // terminate on the measured edge, clear of the annex to the west.
   const row=j=>x=>4.205+(pathEdge(x)-4.205)*j/12;
   for(let j=0;j<12;j++){
    kit.paver(-8.62,-5.9,row(j),x=>row(j+1)(x)-.016,'#c8bbab');
    kit.paver(-8.62,-5.9,x=>row(j+1)(x)-.016,row(j+1),'#aa9d8a');
   }
  }
  const detach=c.world.registerLocalFloor('store-101-'+id,(x,z,feet)=>{
   if(Math.abs(x-geo.target[0])>16||Math.abs(z-geo.target[2])>16||Number.isFinite(feet)&&Math.abs(feet-geo.target[1])>2.6)return null;
   const [u,v]=geo.loc(x,z);
   if(id==='09'&&u>=-8.62&&u<=-5.90&&v>4.205&&v<=pathEdge(u))return geo.target[1]+approachY(u,v);
   return u>=left&&u<=right&&v>=-.18&&v<=4.205?geo.target[1]+.055:null
  });S.onDisposeObservable.addOnce(detach);room.target=[geo.target[0],geo.target[1]+.055,geo.target[2]];
 }
 if(id==='06'){
  // Dark gate-shaped bookshelf, ash display plinths, hung letter jackets.
  const ink='#182d4d',warm='#d8a267';
  shell('#eee8db',ink,'#cabcab',ink);
  // The campus shop and burger shop occupy adjacent bays of the same building.
  // Expose the stone lintel and keep lettering above the recessed book display.
  box(0,3.48,.48,w-.22,.85,1.21,'#d4cdbd');
  for(const j of [-6,-4,-2,2,4,6])box(j,3.46,1.092,.015,.819,.015,'#9e998f');
  box(0,3.46,1.105,6.41,.827,.246,ink);
  art(0,3.46,1.236,6.36,.786,1024,128,(q,W,H)=>{
   rect(q,0,0,W,H,ink);mark(q,'SNUCOS',333,63,469,79,ivory);
   rect(q,614,34,2,60,gold);mark(q,'스누코스',790,65,252,53,ivory);
  });
  for(const side of [-1,1]){
   box(1.996*side,1.523,.81,.226,3.047,.542,'#cfbfa5');
   box(1.996*side,1.517,1.084,.124,3.025,.021,ink);
   for(let j=0;j<5;j++)box(4.502*side,2.98,1.038+j*.135,4.82,.055,.093,ink);
  }
  for(const sign of [-1,1]){
   box(sign*7.021,1.54,.949,.155,3.026,.181,ink);
   box(sign*7.014,1.497,1.044,.027,2.928,.017,gold);
   box(sign*4.459,.294,.967,4.929,.28,.043,ink);
   box(sign*4.459,.377,.996,4.929,.015,.023,gold);
   box(sign*4.459,2.945,.953,5.032,.108,.183,'#ab7546');
  }
  for(const x of [-6.1,-4.18,-2.28,2.24,4.1,6.13])box(x,3.022,.635,.65,.033,.21,'#fff2bc');

  casework(-4.37,5.04,.49,warm);casework(4.48,4.98,.51,warm);
  for(const sign of [-1,1]){
   box(sign*.858,1.51,.5,.196,3.53,.50,'#202936',sign*.582);
   for(let j=0;j<7;j++){
    const x=sign*(1.736-j*.251),y=.14+j*.38;
    box(x,y,.653,.34,.042,.49,black);
    for(let k=0;k<3;k++)box(x+sign*(k-1)*.078,y+.134,.813,.065,.224+k*.021,.138,[ivory,navy,'#b98862'][k]);
   }
  }
  box(.997,2.91,.515,1.96,.126,.52,black);box(1.914,1.461,.515,.144,3.022,.525,black);
  door(0,1.6,navy,2.29,.282);
  for(let j=0;j<3;j++){
   const x=-6.04+j*1.62,k=[navy,'#556d80','#84373b'][j];
   box(x,2.89,.426,1.596,.053,.186,'#ad8255');
   box(x,2.805,.506,.026,.322,.031,black);
   for(const f of [-1,1]){
    box(x+.102*f,2.69,.61,.207,.046,.026,ivory,.376*f);
    box(x+.662*f,1.76,.578,.249,.031,.022,k,f*.236);
   }
   box(x,2.126,.49,.93,1.21,.122,k);box(x,1.534,.503,.946,.102,.143,black);
   for(const sign of [-1,1]){
    box(x+sign*.551,2.183,.474,.276,1.046,.173,'#fffae9',sign*.236);
    ball(x+sign*.433,2.639,.475,.29,.185,.19,'#fff8e7');
    box(x+sign*.676,1.654,.48,.27,.11,.161,k,sign*.236);
    box(x+sign*.317,1.918,.587,.048,.039,.018,gold);
   }
   ball(x,2.736,.51,.358,.16,.169,k);ball(x,2.752,.576,.273,.093,.089,'#252f39');
   for(const f of [-1,1])box(x+.222*f,1.866,.589,.256,.03,.018,ivory,f*.52);
   box(x,2.13,.565,.023,1.15,.018,ivory);
   for(let j=0;j<5;j++)box(x+.019,2.47-j*.164,.578,.025,.025,.01,ivory);
   box(x,1.55,.576,.912,.024,.02,ivory);
   title(x+.233,2.415,.571,.29,.319,'S',k,ivory,.885,'Georgia, ');
   for(let p=0;p<=3;p++)box(x,.595+p*.089,.633,.864,.083,.42,[k,k,'#f3e7da',k][p]);
   box(x,.591,.867,.155,.092,.013,ivory);
  }
  // Separate bays for canvas totes, small stationery and enamel drinkware.
  for(let j=0;j<3;j++){
   const X=2.808+j*1.638;
   const hue=[navy,'#517566','#944e3d'][j];
   for(const y of [.585,1.227,1.872]){
    box(X,y,.541,1.606,.088,.685,'#a16f49');
    box(X,y+.035,.899,1.606,.022,.015,'#e7c48a');
   }
   box(X,2.217,.494,.71,.584,.126,['#e6d5ae','#dedcc7','#f1e3c9'][j]);
   for(const side of [-1,1]){
    box(X+side*.123,2.57,.551,.042,.196,.029,hue,side*.258);
    box(X+side*.29,2.033,.569,.052,.164,.009,hue);
   }
   box(X,2.66,.55,.217,.043,.032,hue);
   box(X,1.986,.561,.69,.118,.011,hue);
   title(X,2.26,.566,.174,.193,'S',['#e6d5ae','#dedcc7','#f1e3c9'][j],hue,.95);
   for(let k=-2;k<=2;k++){
    const X1=X+k*.272,body=k<0?'#f1e3c7':hue,y=1.281;
    tube(X1,y+.172,.61,.197,.346,.197,body);tube(X1,y+.363,.61,.198,.045,.198,'#323e47');
    tube(X1,y+.216,.61,.201,.04,.201,k<0?hue:'#e8c190');
   }
   if(j===1){sprig(X,.632,.648);for(const f of [-1,1])for(let k=0;k<4;k++)box(X+f*.495,.675+.09*k,.634,.463,.079,.286,k===3?'#f6ce94':k%2?hue:ivory)}
   else for(let k=0;k<10;k++){
    const x=X+(k-4.5)*.134,y=.33+.121*Math.sin(7.497*k+4);
    box(x,.64+y/2,.63,.11,y,.246,[hue,ivory,'#ad8051',hue][k%4]);box(x,.699,.763,.101,.022,.008,'#dfb477');
   }
  }
  for(const side of [-1,1]){
   const X=side*1.798;
   pot(X,.369,.86,.394,.593,.395,'#af804f');
   for(let j=-2;j<=2;j++)ball(X+.09*j,.906-.074*Math.abs(j),.86,.174,.726,.192,j%2?'#537752':'#799659',-.34*j);
  }

  box(4.475,2.853,.455,4.927,.106,.426,'#c59462');
  for(const x of [2.765,4.47,6.132])box(x,2.791,.597,1.173,.045,.112,'#fff3d0');
  for(const x of [-6.93,-5.2,-3.59,-1.92,1.98,3.63,5.284,6.95])vertical(x,3.04,ink);
  glass(-4.42,1.744,d-.132,5.02,2.46);glass(4.445,1.744,d-.132,4.94,2.46);
  for(const x of [-6.98,6.98])box(x,1.502,d-.111,.194,3.07,.264,ink);
 }
 if(id==='07'){
  // The continuous silver window band and whiteboard belong to the curved 30-2 facade.
  const silver='#d6d7d2',claret='#993830',lead='#697984';
  shell('#566b72',silver,'#858f91',silver);
  // Project the chalkboard ledge; daylight strip above the window seating.
  box(0,3.446,.421,w,.624,.917,'#5c7378');
  for(const x of [-4.845,-3.001,-1.323,.361,2.009,4.812])box(x,3.438,.901,.065,.571,.072,silver);
  box(3.408,2.722,.521,2.85,.062,.904,claret);
  box(3.408,1.003,.628,2.638,.066,.47,'#c68c54');
  for(let k=0;k<3;k++)box(2.62+k*.14,1.059,.781,.11,.038,.037,k===0?'#f1b579':ivory,.07*k);
  box(0,3.168,.498,w+.09,.091,1.173,silver);
  for(const y of [.39,.79,2.864,3.576])sill(a,b,y,silver);
  box(0,.438,.444,w,.659,.869,lead);
  for(const x of [-4.845,-3.001,-1.323,.361,2.009,4.812])vertical(x,3.143,silver);
  for(const x of [-2.154,-.472,1.185,3.38])box(x,.572,.866,.054,.416,.06,silver);
  // Wood-backed dining nooks below the existing curved band of windows.
  const ramen='#b54930',wood='#b47847';
  for(let i=0;i<3;i++){
   const x=[-2.151,-.484,1.18][i];
   subway(x,1.725,.219,1.656,1.907,'#e9d8b6','#c9ab85');
   for(let k=-3;k<=3;k++)box(x+k*.227,1.056,.284,.21,.757,.084,k%2?'#916346':'#a87752');
   box(x,1.394,.277,1.662,.062,.099,'#754931');
   box(x,1.138,.502,1.593,.097,.659,'#c68953');
   box(x,1.096,.824,1.593,.044,.039,'#855032');
   for(const f of [-1,1]){
    box(x+f*.567,1.057,.396,.307,.75,.076,wood);
    box(x+f*.569,1.296,.44,.181,.053,.03,'#704835');
   }
   box(x,2.68,.335,1.647,.091,.229,'#a07b51');
   pendant(x,2.36,.583, i===1?'#b34128':'#98402a');
   tube(x,2.43,.58,.123,.127,.123,'#c58949');
   ball(x,2.249,.586,.121,.127,.12,'#fff6c7');
   // Hand-painted food studies on the wall, with different dishes in each pane.
   box(x-.4,1.843,.303,.564,.686,.054,'#875633');
   art(x-.4,1.843,.335,.515,.639,192,224,(q,W,H)=>{
    rect(q,0,0,W,H,['#d4e0c4','#f2ba66','#facfb3'][i]);
    oval(q,96,113,73,62,'#b76842');oval(q,96,107,73,60,ivory);oval(q,96,106,62,47,['#5e3927','#c5472a','#a16b32'][i]);
    for(let k=0;k<15;k++)oval(q,96+43*Math.sin(k*13.4),107+31*Math.cos(k*6.6),9,6,['#dca253','#f8d184','#619756','#733925'][k%4]);
    oval(q,91,94,28,20,ivory);oval(q,95,93,14,13,'#f5ac32');
    rect(q,66,190,60,5,'#844023');
   });
   heroPlate(x+.021,1.306,.627,'noodles',1.18);
   if(i===1)sprig(x+.494,1.189,.568);
   else{
    tube(x+.406,1.316,.565,.112,.247,.112,'#a93821');
    tube(x+.406,1.456,.565,.078,.047,.078,ivory);
    tube(x-.382,1.272,.612,.148,.161,.148,'#ece6dc');
   }
  }
  glass(-.505,1.797,.766,4.966,2.1);
  art(-3.927,1.817,.889,1.732,2.02,448,512,(q,W,H)=>{
   rect(q,0,0,W,H,'#fff0d4');rim(q,11,11,W-22,H-22,17,'#be573c',5);
   rim(q,21,21,W-42,H-42,10,'#dc9660',1.5);
   // Steaming noodle bowl, set above the inked name.
   for(let k=-1;k<=1;k++){
    q.strokeStyle=ramen;q.lineWidth=8;q.lineCap='round';q.beginPath();
    const u=194+k*32;q.moveTo(u,116);q.bezierCurveTo(u-26,90,u+26,88,u+4,k?71:56);q.stroke();
   }
   q.save();q.translate(299,140);q.rotate(.641);rect(q,-4,-109,8,126,claret,5);rect(q,12,-108,8,133,claret,5);q.restore();
   oval(q,225,154,104,27,claret);oval(q,225,154,93,18,'#65321f');
   for(let k=0;k<8;k++)oval(q,167+k*15,157+Math.sin(k*7.4)*6,8,4,k%3?'#ecb23e':'#a3bb54');
   rect(q,118,159,214,67,ramen,[4,4,75,75]);rect(q,173,227,103,9,claret,4);
   rect(q,127,175,196,5,'#fff2de');
   mark(q,'공간',W/2,322,293,129,'#942d1e');
   mark(q,'공대간이식당',W/2,433,246,36,'#6e3c2b');
   for(const x of [70,378])sparkle(q,x,429,12,'#d96d42')
  });

  box(3.41,1.838,.316,2.779,2.059,.256,claret);
  for(const k of [-1,1]){box(3.407+k*1.29,1.83,.655,.044,1.58,.128,'#d79959');box(3.407,1.824+k*.777,.665,2.62,.06,.139,'#dc9959')}
  const book=noteBook(()=>board());
  Object.assign(room,book);
  const board=art(3.407,1.824,.663,2.53,1.487,768,448,(q,W,H)=>{
   rect(q,0,0,W,H,'#f6f2df');const inks=['#465684','#9d4039','#365549','#253741'];
   const lines=['공깡 또 왔다','내일은 공강!','조별과제 끝','밥 먹고 중도 갈 사람','볶음밥도 맛있다','잘 먹고 갑니다','오늘은 짜장','우리 또 오자','다들 졸업하자','공대 파이팅','딱 한 입만','시험 끝나면 여기서!'];
   lines.forEach((s,i)=>{q.save();q.translate(128+i%3*252,[57,130,321,394][i/3|0]);q.rotate(.13*Math.sin(13*i+42));type(q,s,0,0,30+4*(i%3),inks[i%4],216,600,'"Nanum Pen Script","Chalkboard SE",');q.restore()});
   rect(q,53,175,660,94,'#ffea9f',8);
   const note=book.readNote();
   if(note)type(q,note,W/2,H*.503,42,'#264978',635,800);
   else mark(q,'오늘도 밥은 챙겨 먹기!',W*.5,H*.494,527,62,'#29436c');
   for(const x of [29,W-29])for(const y of [21,H-21])oval(q,x,y,7,7,x<100?'#ad3e30':'#537e78');
  });
  for(let j=0;j<3;j++)box(3.586+j*.299,1.023,.738,.217,.052,.063,[black,claret,navy][j]);
  box(0,.135,.637,9.76,.291,.562,'#7e8580');box(0,.388,.748,9.614,.327,.414,'#435f43');
  for(let j=0;j<23;j++)ball(-4.596+j*.414,.535+.058*Math.cos(j*9),.722,.851,.472+.133*Math.sin(j*11),.495,['#466740','#587944','#51703d'][j%3]);
  for(const x of [-2.727,1.73]){
   pot(x,1.298,.666,.208,.214,.197,'#8f5238');
   for(let i=-1;i<=1;i++){
    ball(x+i*.064,1.466,.682,.085,.209,.118,i?'#739858':'#4d7746',-i*.661);
    ball(x+i*.067,1.574-.049*Math.abs(i),.681,.084,.093,.102,i?'#ec9061':'#f8e8b4');
   }
  }
  // Follow the adjacent two facets of the original curved wall rather than
  // extending the flat central window through the pedestrian path.
  for(const [X,Z,angle,length]of bends){
   const joint=new B.TransformNode('gonggan-bend',S);joint.parent=root;
   joint.position.set(X,0,-Z);joint.rotation.y=angle;
   const f=solids(S,joint,'gonggan-silver');
   f.box(-length/2,1.961,.115,length,3.7,.32,'#859496');
   f.box(-length/2,1.82,.32,length,2.04,.107,'#617f8c');
   f.box(-length/2,3.425,.248,length,.734,.452,'#acb1b5');
   for(const y of [.78,2.864,3.154,3.576])f.box(-length/2,y,.399,length,.064,.176,silver);
   for(let j=0;j<4;j++)f.box(-length*j/3,1.836,.41,.069,2.57,.101,silver);
   f.box(-length/2,.134,.424,length,.29,.426,'#7e8580');f.box(-length/2,.366,.414,length,.345,.38,'#435f43');
   for(let j=0;j<10;j++)f.ball(-length*(j+.5)/10,.511,.406,.839,.462+.131*Math.sin(j*7),.495,j%2?'#4b7248':'#587842');
   f.finish();
  }
 }
  function riceball(q,x,y,r){
   const dark='#25434a';
   q.save();q.translate(x,y);q.scale(r/50,r/50);
   q.beginPath();q.moveTo(-43,37);q.quadraticCurveTo(-58,36,-49,16);q.lineTo(-12,-39);
   q.quadraticCurveTo(0,-55,13,-39);q.lineTo(49,16);q.quadraticCurveTo(59,36,43,37);q.closePath();
   q.fillStyle='#fff9db';q.fill();q.lineWidth=4;q.strokeStyle='#264449';q.stroke();
   rect(q,-15,12,30,28,'#254443',4);
   for(const k of [-1,1]){oval(q,k*15,-4,3,4,dark);oval(q,k*24,3,5,2.7,'#f5ae7f')}
   q.restore()
  }
 function stockWindow(x,side,depth,width){const dark="#25434a";
  const colors=['#ec8e4e','#4f98b4','#cd5240','#f6c452','#749754','#ecdcbd','#8f77a3','#469182','#975645'];
   art(x,1.467,depth,width,2.274,768,448,(q,W,H)=>{
    for(let j=0;j<5;j++){
     const shelf=q.createLinearGradient(0,j*H/5,0,(j+1)*H/5);
     shelf.addColorStop(0,side<0?'#62848a':'#694931');shelf.addColorStop(.74,side<0?'#d0dfd9':'#f7dda7');
     rect(q,0,j*H/5,W,H/5+1,shelf);
     const cols=(side<0?[15,18,15,18,15]:[12,10,14,12,10])[j];
     for(let i=0;i<cols;i++){
      const k=colors[(j*7+Math.floor(i/3)+j%2)%9],u=(i+.5)*W/cols,v=(j+1)*H/5-9;
      const group=Math.floor(i/3),mood=(j+group)%3;
      q.save();q.translate(u,v);
      if(side<0){
       if(j===2||j===0&&group===1){
        rect(q,-18,-61,36,61,ivory,2);rect(q,-18,-66,36,9,k);rect(q,-18,-18,36,18,k);
        oval(q,0,-36,10,10,k);rect(q,-15,-72,30,5,ivory);
       }else if(mood===1){
        rect(q,-14,-50,28,49,k,5);rect(q,-14,-50,28,3,ivory);rect(q,-14,-4,28,3,'#abc1bc');oval(q,0,-27,9,10,'#f5da6e');
       }else{
        const top=mood?-54:-61;
        rect(q,-14,top,28,-top,k,6);rect(q,-7,top-9,14,13,k,3);rect(q,-9,top-13,18,6,dark,2);
        rect(q,-14,top+14,28,24,ivory,2);oval(q,0,top+26,7,7,k);rect(q,-10,top+3,3,10,'#ffecb9');
       }
      }else if(j===1){
       riceball(q,0,-35,30);
      }else if(j===3||j===4&&group===1){
       rect(q,-27,-56,54,56,k,3);rect(q,-26,-53,52,9,ivory);oval(q,0,-24,18,16,'#8d4837');
       for(let r=-1;r<2;r++)oval(q,r*10,-23-5*Math.sin(r*8),4,5,'#f5cf78');
      }else{
       q.rotate((i%3-1)*.027);
       rect(q,-22,-67,44,66,k,5);rect(q,-24,-67,48,5,'#fff1cd');rect(q,-24,-6,48,5,'#edb468');
       if(mood===2){oval(q,0,-29,17,16,ivory);oval(q,0,-29,10,9,k)}
       else for(let l=0;l<3;l++)oval(q,Math.sin(l*8)*9,-28-Math.cos(l*7.9)*6,10,8,l?'#f5c65c':'#e88336');
       rect(q,-14,-55,28,6,ivory,2);
      }
      q.restore()
     }
    }
   });

 }
 if(id==='08'){
  const mint='#0e645e',lime='#d0e76b',dark='#25434a';
  shell(dark,'#d4d6c5',mint,ivory);
  // Library arcade: the soffit runs with the passage. A short lightbox hangs
  // above a recessed glass pair, with daylight and stock displays at either side.
  box(m,3.13,.43,w-.13,.815,.952,'#c6bfb0');
  for(let k=-13;k<=13;k++)box(k*.377,3.13,.935,.039,.799,.088,'#a59172');
  box(m,2.735,.47,w-.13,.083,1.029,'#385550');
  box(0,3.111,.966,4.12,.754,.169,mint);
  title(0,3.11,1.058,4.028,.709,'중도 편의점',mint,ivory,.677);
  door(m,1.875,mint,2.683,.384);
  for(const side of [-1,1]){
   box(side*.992,1.375,.535,.13,2.75,.601,'#ae8d66');
   box(side*.985,1.339,.85,.073,2.679,.04,'#624832');
   box(side*3.137,2.686,.555,4.118,.056,.298,ivory);
  }
  for(const side of [-1,1]){
   const x=m+side*3.106;
   stockWindow(x,side,.432,4.066);
   for(let j=0;j<=5;j++){
    const y=.33+j*.455;
    box(x,y,.553,4.078,.061,.325,ivory);
    for(let i=0;i<6;i++)box(x+(i-2.5)*.661,y,.724,.21,.056,.015,j%2?lime:'#f5bc58');
   }
   box(x,.203,.52,4.161,.214,.45,mint);
   if(side<0)for(let j=0;j<3;j++){
    box(x-1.24+1.343*j,1.421,.778,.038,.546,.06,metal);
    box(x-1.937+j*1.347,2.646,.624,1.167,.056,.27,'#fff9cc');
   }
   bars(x-2.042,x+2.042,2.694,dark,side<0?3:2);
  }
  glass(m-3.1,1.47,.739,4.066,2.31);
  for(const n of [-1,1])box(m+3.098*n,2.699,.812,4.093,.051,.12,'#ffe9a5');
 }
 if(id==='10'){
  const pine='#508d83',birch='#bf8048',slate='#707e7e',steel='#bbc6c5';
  shell('#d6d9cd','#e6e4d9',slate,'#e6e4d9');
  // White pilotis and a curved timber screen at the side entrance.
  box(0,3.496,.654,15.78,.716,1.35,'#ebe9dd');
  box(0,3.134,.719,15.72,.071,1.238,'#afb5ab');
  for(const x of [-7.56,-4.58,3.8,7.58])box(x,1.6,.632,.366,3.2,1.052,'#f0efea');
  door(-6.04,2.47,slate,3.074,.47);
  title(-5.735,3.5,1.34,3.6,.613,'학생회관 식당','#e7e5d9','#2d4846',.72);
  for(const x of [-6.65,-5.43,-2.4,.08,2.66,5.79])tube(x,3.086,1.012,.222,.03,.222,'#fff8db');
  // Continuous stainless counter with a stepped tray rail. Each bay is lettered once.
  box(-.385,2.738,.56,8.002,.719,.722,'#639f95');
  box(-.385,2.372,.68,8.005,.062,.508,'#eff8dc');
  box(-.385,.523,.595,8.003,.879,.858,steel);
  for(let i=0;i<5;i++)box(-.385,.236+i*.146,1.032,7.99,.016,.018,'#8b999b');
  box(-.385,1.003,.617,8.045,.091,.991,'#e2e6e1');
  for(let j=0;j<3;j++){
   const x=-3.05+j*2.668;
   box(x,1.72,.202,2.625,1.352,.046,'#677779');
   box(x,2.158,.474,2.61,.402,.169,'#efece0');
   box(x,1.922,.578,2.608,.058,.412,'#c7ceca');
   box(x-1.306,1.75,.723,.049,1.411,.059,slate);
   title(x-.969,2.624,.959,.406,.49,'ABC'[j],'#227e79','#fffcec',.64);
   title(x+.128,2.62,.934,1.45,.373,['한식','일품','덮밥'][j],'#639f95','#fffef7',.72);
   if(j!==1){
    for(const side of [-1,1]){const u=x+side*.552;
     box(u,1.218,.451,.915,.304,.43,'#9ca6a5');box(u,1.38,.47,.952,.039,.482,'#d7dfdc');
     pot(u,1.429,.47,.19,.064,.129,slate);
    }
    heroPlate(x-.28,1.105,.848,'tray',1.14);
   }
  }
  // A small meal-ticket alcove and a timber return, set back from the walking line.
  box(5.658,1.549,.264,3.29,3.072,.15,'#ad8460');
  for(let i=0;i<10;i++){
   const t=i/9;box(4.092+t*1.075,1.581,.462+.574*Math.sin(t*1.57),.079,3.111,.173,i%3?birch:'#a96a36');
  }
  for(const x of [5.767,6.793]){
   box(x,1.016,.642,.835,1.886,.531,'#efeee7');
   box(x,1.457,.924,.66,.795,.085,'#404c4d');
   box(x,1.504,.976,.534,.558,.021,'#cae3e4');
   box(x,.872,.94,.404,.061,.08,slate);
   box(x,.534,.936,.467,.166,.085,'#a1a9a7');
  }
  title(6.28,2.47,.44,1.608,.42,'식권','#795338',ivory,.68);
  // A small fixed server, with no navigation, network state or animation loop.
  const fur='#edc58f',ear='#bd794a',eye='#473631';
  ball(0,1.278,.527,.654,.671,.381,fur);
  box(0,1.227,.734,.506,.383,.071,pine);
  for(const sign of [-1,1]){box(.172*sign,1.291,.777,.046,.211,.026,'#e8bc6b',.14*sign);ball(.157*sign,1.253,.791,.046,.046,.021,ivory)}
  for(const s of [-1,1]){
   cone(.264*s,1.765,.484,.264,.331,.233,ear,-s*.21);
   cone(.258*s,1.766,.553,.194,.254,.15,'#ffbb9c',-s*.21);
  }
  ball(0,1.585,.509,.834,.63,.536,fur);
  // Soft white cook's cap leaves the ears clear of the menu rail.
  for(const i of [-1,0,1])ball(i*.118,1.901+.018*(1-Math.abs(i)),.632,.197,.15,.199,ivory);
  tube(0,1.841,.612,.361,.089,.368,ivory);tube(0,1.813,.612,.367,.019,.369,'#dccda2');
  for(const s of [-1,1]){
   ball(s*.16,1.58,.755,.087,.091,.044,eye);ball(s*.16-.009,1.597,.779,.022,.022,.012,ivory);
   ball(.238*s,1.512,.731,.094,.041,.029,'#d98973');
   ball(.218*s,1.737,.675,.045,.105,.072,ear,-s*.427);
   ball(s*.305,1.104,.825,.198,.151,.192,ivory);
   ball(s*.037,1.48,.774,.104,.08,.024,ivory);
  }
  ball(0,1.518,.79,.064,.039,.021,eye);heroPlate(0,1.107,.846,'tray',1.09);
  for(let i=0;i<6;i++)box(-1.105,1.066+i*.037,.608,.51,.034,.46,metal);
 }
 if(id==='09'){
  const spruce='#173d38',iron='#4e5958',yellow='#f7c24d';
  shell('#ebe4d1',iron,'#999c94','#485155');
  // Brushed lintel spans glass entry and the service passage.
  box(-1.696,3.377,.591,10.084,1.089,.903,'#928c82');
  art(-1.696,3.379,1.05,10.06,1.065,1536,164,(q,W,H)=>{
   const g=q.createLinearGradient(0,0,W,18);
   ['#77756d','#b6b1a5','#8a877e','#a6a097','#706e68','#aba89e','#817f77'].forEach((v,i)=>g.addColorStop(i/6,v));
   rect(q,0,0,W,H,g);
   for(let i=1;i<5;i++)rect(q,i*W/5,0,2,H,'#77746d');
   mark(q,'버거운버거',W*.49,H*.48,598,93,'#fffcf0','#615e58');
   rect(q,488,143,532,4,'#ffce59');
  });
  for(let j=0;j<26;j++)box(-6.5+j*.39,3.978,.775,.061,.106,1.49,'#465459');
  // Glazed shop bay. Keep the door and the collection counter at different depths.
  box(-4.79,1.495,.226,3.68,2.688,.075,'#e2d4b3');
  for(let x of [-6.28,-5.84,-5.4,-4.96,-4.52,-4.08,-3.64])box(x,1.615,.31,.082,2.49,.084,'#ad7343');
  box(-4.81,.827,.519,3.521,.117,.652,'#ab7c52');
  for(let x of [-5.65,-4.25]){box(x,.481,.682,.066,.596,.067,iron);box(x,.789,.777,.625,.066,.403,'#7a674b');box(x,1.006,.922,.641,.382,.054,'#6e8274')}
  sprig(-3.546,.912,.548);
  glass(-4.799,1.49,.989,3.777,2.629);
  door(-1.542,2.704,'#a8a9a2',2.819,.574);
  for(const x of [-6.613,-4.918,-2.962,-.131,3.337])vertical(x,2.85,'#a2a39c');
  for(let x of [-5.713,-3.88,1.03,2.39])pendant(x,2.48,.616,'#fae4b4');
  box(1.6,1.515,.235,3.29,2.717,.086,'#31504a');
  casework(1.6,3.32,1.004,spruce,1.046);
  box(1.599,1.029,.653,3.447,.072,.94,'#d4bc92');
  for(let j=0;j<3;j++){const x=2.068+j*.346;
   box(x,1.291,.579,.305,.453,.269,'#be935d');box(x,1.531,.579,.306,.046,.278,'#e0b77e');
  }
  heroPlate(.767,1.142,.732,'burger',1.13);
  title(1.557,1.996,.311,2.318,.425,'버거 받는 곳',spruce,ivory,.55);
  // The end graphic follows the receding side wall rather than a second signboard.
  for(let i=0;i<33;i++){
   const t=i/32;box(3.434+t*3.265,1.962,.204+.771*t,.114,3.851,.114,spruce);
  }
  art(5.067,1.982,.681,3.369,3.775,512,576,(q,W,H)=>{
   rect(q,0,0,W,H,'#163b34');
   // A warm poster in the glazed return. Only original shapes and lettering.
   const cream='#ffe9b7',k='#522718',sesame='#fff1ba';
   q.save();q.translate(251,313);q.rotate(-.12);q.scale(1.122,1.122);
   rect(q,-161,73,322,78,k,[7,7,74,74]);rect(q,-155,75,310,68,'#ed9541',[5,5,60,60]);
   rect(q,-154,93,308,18,'#f8bd64',[0,0,14,14]);
   rect(q,-174,34,348,64,k,32);rect(q,-164,39,329,48,'#904520',30);
   for(let t=0;t<20;t++)oval(q,-141+t*15,70-15*Math.cos(t*2.13),5,2,t%2?'#663521':'#b36a3d');
   rect(q,-167,13,334,36,'#ffba20',12);
   q.beginPath();q.moveTo(-133,38);q.lineTo(-43,76);q.lineTo(22,37);q.closePath();q.fillStyle='#ffc431';q.fill();
   rect(q,-164,-12,330,33,'#c94222',17);rect(q,-152,-13,301,13,'#fd6533',8);
   for(let i=0;i<8;i++)oval(q,-142+i*41,-22+Math.sin(i*3.93)*8,31,21,i%2?'#8aba49':'#54843f');
   rect(q,-168,-145,336,115,k,[135,135,16,16]);rect(q,-161,-139,322,102,'#ef9442',[128,128,10,10]);
   rect(q,-145,-135,290,74,'#ffbb58',[105,105,35,35]);
   for(let i=0;i<17;i++){
    q.save();q.translate(Math.sin(i*7.4)*110,-87+Math.cos(i*3.97)*24);q.rotate(i*.681);oval(q,0,0,7.3,3.3,sesame);q.restore();
   }
   q.restore();
   rect(q,0,H-11,W,11,yellow);
  });
  root.getChildMeshes().at(-1).rotation.y=.232;
 }
 // 301 and 302 are architectural cutaways at their respective levels.
 if(id==='11'){
  const deep='#16354c',blue='#204f78',cyan='#79cfcb',butter='#ffcd62',cream='#fff8dc';
  shell('#274251',deep,deep,blue);
  // One cooler and an engineering-student window bar, not another twin
  // refrigerator entrance. The concrete beam follows the undercroft.
  const stone='#c1c1b8',oak='#c89462';
  box(0,3.15,.513,w-.023,.976,1.171,stone);
  box(0,3.626,.645,w+.066,.128,1.574,'#9fa9ab');
  box(0,2.689,.61,w+.033,.08,1.285,deep);
  for(const x of [-5.74,-1.184,1.186,5.74]){
   box(x,1.331,.65,.214,2.664,.77,stone);
   box(x,.31,.691,.243,.364,.753,'#838d91');
  }
  box(-2.247,3.128,1.118,6.669,.795,.173,blue);
  art(-2.25,3.125,1.211,6.646,.745,1024,126,(q,W,H)=>{
   rect(q,0,0,W,H,blue);rect(q,0,0,19,H,butter);
   mark(q,'301동 편의점',437,62,561,77,cream);
   rect(q,822,24,2,78,'#7198ae');type(q,'B1',923,64,49,butter,119,800);
  });
  for(let j=0;j<9;j++)box(1.568+j*.462,3.122,1.149,.351,.545,.116,'#596b71');
  {
   const sign=-1,x=-3.453;
   stockWindow(x,sign,.48,4.414);
   for(let row=0;row<=5;row++){
    const yy=.33+row*.455;
    box(x,yy,.615,4.439,.057,.343,'#fff8dd');
    for(let j=0;j<7;j++)box(x+(j-3)*.615,yy,.792,.194,.055,.018,row%2?cyan:butter)
   }
   box(x,.214,.549,4.446,.204,.626,blue);
   for(let i=0;i<3;i++){
    const col=x+1.476*(i-1);
    box(col,2.606,.711,1.394,.051,.264,'#fffbd1');
    if(sign<0)box(col-.646,1.423,.975,.047,.501,.062,metal)
   }
   glass(x,1.457,.823,4.43,2.318);bars(x-2.221,x+2.221,2.674,deep,3);
   box(x,.238,.912,4.49,.174,.097,blue);
   box(x,.318,.967,4.486,.044,.022,cyan);
   box(sign*5.782,1.329,.914,.185,2.638,.154,blue);
   for(let j=0;j<2;j++)box(sign*5.779+(j-.5)*.076,1.345,1.012,.03,2.612,.033,j?butter:cyan);
  }
  door(0,2.14,deep,2.649,.382);
  for(const side of [-1,1])box(side*1.121,1.325,.641,.058,2.647,.797,deep);
  box(0,2.59,.858,2.364,.104,1.524,blue);
  box(0,2.537,1.568,2.358,.073,.081,butter);
  box(3.455,1.413,.217,4.339,2.411,.061,'#586f77');
  for(let k=0;k<4;k++)box(3.452,2.294-k*.122,.304,4.333,.045,.138,'#92a6a4');
  box(3.453,.96,.493,4.31,.088,.566,oak);
  box(3.453,.883,.563,4.31,.076,.257,deep);
  for(const x of [1.982,3.417,4.83]){
   tube(x,.42,.786,.066,.62,.067,deep);
   tube(x,.708,.786,.514,.085,.445,oak);
   tube(x,.185,.786,.344,.088,.308,deep);
   pendantGlobe(x,2.039,.564,.129);
  }
  sprig(5.292,1.01,.46);
  for(let k=0;k<3;k++)box(2.822,1.035+k*.051,.516,.406,.049,.265,[ivory,blue,butter][k]);
  glass(3.449,1.429,1.01,4.229,2.422);
  for(const x of [2.678,4.113])box(x,1.41,1.025,.042,2.45,.049,deep);
  sill(1.278,5.61,.245,deep,1.006);
 }

 if(id==='12'){
  // Meet the existing lip at x=18 and the top landing at z=-1135.
  // Close the recessed void with the *walkable* arcade extension, keeping
  // the stair, the main doorway and the entire existing promenade clear.
  const walnut='#885037',wood='#c28b59',linen='#fff1d1',trim='#343e41',rust='#994631';
  const G=geo.target[1],l=-9,r=9;
  box(0,-1.203,3,18,2.406,6,'#a7a8a0');
  for(let i=0;i<9;i++)box(-8+i*2,-.031,3,1.991,.072,5.99,i%2?'#c9c6b9':'#c6c4b9');
  // Narrow return at the downhill end of the terrace.
  for(let x of [8.94]){
   for(let k=0;k<=6;k++)box(x,.534,k+.012,.061,1.068,.061,trim);
   for(let h of [.24,.58,1.045])box(x,h,3,.085,.054,6,h>1?wood:trim);
  }
  const cut=c.world.registerLocalFloor('upper-dining-arcade145',(x,z,feet)=>{
   if(x>=17.999&&x<=24.002&&z>=-1153.001&&z<=-1134.999&&(!Number.isFinite(feet)||feet<G+4.59))return G;
  });
  S.onDisposeObservable.addOnce(cut);
  const fire='#a33927',cedar='#7c422e',greenTile='#295453',butter='#ffdb94',enamel='#fff5d8';
  shell('#4c493e',walnut,trim,cedar);
  // Recess the upper dining room between the existing arcade piers.
  // Its name belongs over the entry. The servery stays open below transoms.
  box(0,3.388,.558,14.092,.862,1.149,'#c9c6ba');
  box(0,3.779,.949,14.174,.176,2.222,'#aeb5b4');
  box(0,3.649,1.698,14.12,.088,.713,trim);
  for(let i=0;i<6;i++){
   const x=-3.47+i*1.386;
   box(x,3.292,1.171,1.34,.636,.08,trim);
   box(x,3.292,1.227,1.247,.531,.038,i%2?'#678383':'#799092');
  }
  for(const x of [-6.894,-4.239,4.239,6.894]){
   box(x,1.846,1.264,.274,3.68,.394,'#c1bbae');
   box(x,.193,1.257,.302,.376,.419,'#8e908b');
  }
  box(5.157,3.273,1.441,3.631,.764,.233,greenTile);
  title(5.157,3.263,1.568,3.602,.718,'302동 식당',greenTile,ivory,.668);
  for(let j=0;j<10;j++)box(-6.653+j*.232,3.275,1.248,.137,.741,.296,wood);
  // Dining doors at right, a full-height return niche at left.
  door(5.586,2.432,greenTile,2.838,.476);
  for(const sign of [-1,1]){
   const x=sign*4.239;
   box(x,1.457,.724,.174,2.894,1.36,cedar);
   box(x,1.457,1.424,.055,2.833,.047,wood);
   for(let j=0;j<4;j++)box(sign*(6.713+.071*j),1.408,1.169,.046,2.891,.16,wood)
  }
  for(const x of [5.036,6.147])pendantGlobe(x,2.488,1.115,.154);
  box(-5.604,1.415,.238,2.224,2.812,.078,greenTile);
  for(let i=0;i<15;i++)box(-6.631+i*.146,1.456,.343,.097,2.897,.122,'#bb8454');
  box(-5.681,1.723,.687,2.112,.76,.774,greenTile);
  title(-5.681,1.723,1.081,1.89,.621,'식판 반납',greenTile,linen,.449);
  hanging(-6.284,2.534,.856,'#bc603b');hanging(-4.945,2.534,.848,'#ffaa64');
  box(-5.595,.404,.64,2.146,.809,.711,greenTile);box(-5.595,.846,.738,2.17,.09,.986,wood);
  for(const j of [-1,1])sprig(-5.623+j*.806,.896,.862);
  // Counter in three bays. Open middle aligns with the walk-up position.
  const top='#f0d3a3';
  for(let i=0;i<22;i++)box(-3.99+i*.38,2.879,.938,.108,.093,1.47,wood);
  box(0,2.811,1.643,8.284,.134,.118,cedar);
  for(const x of [-2.757,0,2.757])box(x,2.806,1.238,1.53,.036,.254,'#fff0cd');
  box(0,.532,.722,8.304,.942,1.139,cedar);
  for(let j=0;j<45;j++)box(-4.036+j*.184,.553,1.308,.162,.742,.099,j%3?'#d7a26c':'#c98f5d');
  box(0,.136,1.289,8.344,.159,.161,greenTile);box(0,.906,1.293,8.34,.075,.183,cedar);
  box(0,.989,.804,8.394,.105,1.239,top);
  for(const x of [-1.421,1.421])box(x,1.958,.73,.104,1.944,.986,cedar);
  for(const i of [-1,0,1]){
   const x=i*2.793;
   subway(x,1.673,.197,2.777,1.351,'#f0d6b1','#caad8b');
   if(i===-1){
    box(x,2.538,.571,2.51,.643,.56,greenTile);
    art(x,2.545,.863,2.464,.578,512,120,(q,W,H)=>{rect(q,0,0,W,H,greenTile);for(const [k,t] of ['한식','국수','덮밥'].entries())mark(q,t,88+k*168,60,109,59,ivory)});
   }else{
    box(x,2.612,.331,2.671,.602,.216,trim);
    for(let j=0;j<6;j++)box(x,2.379+j*.089,.462,2.589,.04,.086,'#82918f');
   }
   box(x,2.228,.718,2.703,.052,.433,'#ffe6ae');
   if(i){
    box(x,1.704,.408,2.591,.063,.395,cedar);
    for(let j=-3;j<=3;j++){
     const X=x+j*.341;
     if(Math.abs(j)===3){tube(X,1.906,.426,.208,.309,.204,j===3?fire:greenTile);tube(X,2.057,.426,.239,.04,.237,walnut)}
     else for(let k=0;k<3+j%2;k++)pot(X,1.787+k*.059,.411,.277,.136,.247,j===1?'#92bbb2':ivory)
    }
    for(let j=-1;j<=1;j++)heroPlate(x+j*.811,1.113,.925,'tray',1.376);
    for(let j=0;j<4;j++)box(x+.025,1.073+j*.029,.4,.649,.03,.316,wood)
   }else for(let side of [-1,1]){
    box(side*.947,2.031,.38,.67,.036,.05,walnut);
    for(let k=0;k<3;k++){
     const pos=side*(.723+k*.217);
     box(pos,1.901,.372,.024,.265,.032,trim);
     ball(pos,1.741,.403,.145,.176,.045,k%2?'#927453':'#587675')
    }
   }
  }
  // A cream, grey-eared kitchen cat with a red kerchief and an apron.
  const fur='#fff3d6',ear='#696575',nose='#382a27';
  ball(.047,1.309,.718,.743,.633,.517,fur);
  box(.047,1.244,1.002,.545,.415,.039,greenTile);
  for(let s of [-1,1]){
   const x=.047+s*.299;
   cone(x,1.817,.704,.329,.414,.294,ear,-s*.17);
   cone(x,1.832,.773,.219,.286,.238,'#eeb4a2',-s*.17);
   box(.047+.129*s,1.401,1.026,.289,.066,.034,fire,s*.36);
   ball(.047+s*.33,1.144,1.051,.213,.161,.185,fur)
  }
  ball(.047,1.644,.731,.912,.696,.606,fur);
  for(let s of [-1,1]){
   ball(.047+s*.174,1.637,1.008,.092,.095,.047,nose);
   ball(.037+s*.174,1.653,1.031,.026,.025,.014,ivory);
   ball(.047+s*.264,1.558,.964,.121,.052,.041,'#e89078');
   ball(.047+s*.04,1.529,1.022,.1,.071,.034,ivory);
  }
  ball(.047,1.561,1.046,.064,.045,.033,nose);
  tube(.047,1.913,.754,.475,.132,.422,ivory);
  for(let j=-1;j<=1;j++)ball(.047+j*.174,2.019-.034*Math.abs(j),.771,.289,.206,.313,ivory);
  tube(.047,1.882,.754,.48,.036,.427,'#bf643c');
  heroPlate(.048,1.12,1.123,'tray',1.316);
  for(const s of [-1,1]){
   sprig(s*1.118,1.047,1.038);for(let k=0;k<5;k++)pot(s*.719,1.109+k*.051,.711,.276,.113,.284,'#a3c7b8')
  }
 }


 kit.finish();
 const unregister=c.world.registerLocalBlocker('store-'+id,geo.blocked);
 S.onDisposeObservable.addOnce(unregister);
 return room;
}

function prop(kit,kind,X,Y,Z,s){
 const shape=key=>(x,y,z,w,h,d,k,r)=>kit[key](X+x*s,Y+y*s,Z+z*s,w*s,h*s,d*s,k,r);
 const box=shape('box'),ball=shape('ball'),pot=shape('pot'),tube=shape('tube');
 if(kind==='noodles'){
  pot(0,0,0,.367,.174,.367,ivory);tube(0,-.087,0,.218,.021,.218,'#bd433a');
  tube(0,.045,0,.349,.021,.349,'#be3f37');tube(0,.091,0,.34,.009,.34,'#492c23');
  for(let j=0;j<7;j++)box(.118*Math.cos(3.74*j),.103,.085*Math.sin(3.74*j),.05,.031,.033,j%2?'#9a6445':'#634036');
  for(let j=0;j<4;j++)box(j*.024-.04,.134,.014,.025,.025,.15,j%2?'#758f41':'#94b361',.038);
  for(const f of [-1,1])box(.118,.214,f*.022,.017,.359,.014,'#ce9351',-.46+f*.05);
 }else if(kind==='burger'){
  const bun='#e29745';
  tube(0,-.08,0,.315,.066,.315,bun);tube(0,-.036,0,.352,.052,.352,'#693720');
  box(0,-.006,0,.288,.021,.285,'#ffbd2e',.074);
  tube(0,.016,0,.307,.037,.307,'#bc4329');
  for(let i=0;i<6;i++)ball(Math.cos(i*1.047)*.113,.043,Math.sin(i*1.047)*.114,.167,.055,.132,i%2?'#78983e':'#99b948');
  ball(0,.101,0,.364,.158,.364,'#f4ad55');
  for(let i=0;i<6;i++)ball(Math.cos(i*1.047)*.089,.173,Math.sin(i*1.047)*.089,.02,.01,.014,'#fbe3a5');
 }else if(kind==='rice'){
  // A folded rice triangle in a nori wrapper, with a contrasting pull tab.
  for(let j=0;j<11;j++){
   const w=.321-j*.026;
   box(0,-.106+j*.026,0,w,.028,.136,j<7?'#233734':'#f4ecd3');
  }
  for(const sign of [-1,1]){
   box(sign*.083,.019,0,.021,.302,.141,'#253734',sign*.466);
   box(0,-.023,sign*.073,.124,.114,.009,'#fff4d8');
   box(0,-.052,sign*.079,.125,.037,.009,'#cf5d37');
   ball(0,-.001,sign*.079,.054,.049,.014,'#ed9b46');
  }
  box(0,.164,0,.042,.031,.14,red);
 }else if(kind==='milk'){
  box(0,-.015,0,.197,.271,.184,ivory);
  box(0,-.037,0,.199,.151,.186,'#78bfba');
  for(const n of [-1,1]){
   box(n*.05,.158,0,.136,.017,.186,'#f5f3df',-n*.74);
   ball(0,-.03,n*.092,.101,.111,.016,ivory);
   ball(.021,.001,n*.102,.043,.025,.01,'#5b8e58',.54);
  }
  box(0,.208,0,.018,.044,.186,'#449592');
 }else if(kind==='teaCan'){
  tube(0,.02,0,.164,.309,.164,'#7f9d4d');tube(0,0,0,.166,.15,.166,ivory);
  tube(0,.183,0,.167,.017,.167,metal);tube(0,-.137,0,.166,.015,.166,metal);
  tube(.019,.195,0,.05,.009,.061,'#454f46');
 }else if(kind==='tray'){
  box(0,-.04,0,.526,.044,.395,'#836354');
  for(const n of [-1,1]){
   box(0,-.01,n*.186,.52,.04,.018,'#a58267');box(n*.255,-.01,0,.019,.04,.37,'#aa8465');
  }
  for(const n of [-1,1]){
   pot(n*.117,.032,.054,.207,.106,.207,ivory);
   ball(n*.117,.089,.054,.19,n<0?.091:.022,.19,n<0?ivory:'#99623e');
  }
  for(let i=0;i<3;i++){pot((i-1)*.148,.013,-.106,.136,.073,.136,ivory);ball((i-1)*.148,.054,-.106,.117,.046,.108,[red,'#82a052',gold][i])}
 }
}
const foodNames={noodles:'짜장면',rice:'삼각김밥',milk:'우유',teaCan:'녹차 캔',burger:'치즈버거',tray:'학식 한 상'};
function food(scene,kind){
 const kit=solids(scene,null,'campus-food-'+kind);
 prop(kit,kind,0,0,0,kind==='tray'?.884:1.035);
 const mesh=kit.finish();mesh.metadata={renderRole99:'actor',campusFood145:kind};return mesh
}
const actions={'06':'과잠 입기','07':'공깡 칠판','08':'간식 고르기','09':'버거 받기','10':'학식 받기','11':'간식 고르기','12':'식판 받기'};
const menus={'07':['noodles'],'08':['rice','milk','teaCan'],'09':['burger'],'10':['tray'],'11':['rice','milk','teaCan'],'12':['tray']};
// Hand-painted vector menu thumbnails. They describe the local props, not a live order.
function thumbnail(kind){
 const art={
  noodles:'<path d="m41 34 13-30m-7 31 16-26" stroke="#c98b48" stroke-width="3"/><path d="M7 34q7 30 31 30t31-30" fill="#f9faf6" stroke="#bfc6c3" stroke-width="2"/><ellipse cx="38" cy="34" rx="31" ry="10" fill="#5a372a"/><path d="M10 44q28 13 56 0" fill="none" stroke="#b34633" stroke-width="3"/><path d="m24 34 15-9m-7 12 14-8" stroke="#96b756" stroke-width="4"/>',
  rice:'<path d="M8 55 32 11q6-8 12 0l24 44q4 8-4 8H12q-8 0-4-8" fill="#243e3b"/><path d="m26 25 12-18 12 18z" fill="#f9f1da"/><path d="M23 31h30v23H23z" fill="#fff2cd"/><path d="M23 48h30v6H23z" fill="#b84b34"/><circle cx="38" cy="40" r="6" fill="#e8994e"/>',
  milk:'<path d="M19 22 29 10h21l8 12v39H19z" fill="#5da8a7"/><path d="M19 22h39l-8-12H29zM19 55h39v6H19z" fill="#fff9ec"/><path d="M29 10h21" stroke="#266f68" stroke-width="4"/><ellipse cx="38" cy="39" rx="10" ry="12" fill="#f8faf1"/>',
  teaCan:'<rect x="22" y="8" width="31" height="55" rx="6" fill="#70904d"/><path d="M23 10h29M23 61h29" stroke="#c7c9bc" stroke-width="4"/><path d="M22 22h31v25H22z" fill="#fff9ef"/><path d="M31 42q-4-14 14-14-1 14-14 14" fill="#7da560"/>',
  burger:'<rect x="8" y="35" width="60" height="25" rx="11" fill="#e89b48"/><rect x="5" y="35" width="66" height="13" rx="6" fill="#73412a"/><path d="M6 34h64L48 46 36 38H6Z" fill="#ffcc45"/><rect x="6" y="27" width="64" height="9" rx="4" fill="#679844"/><path d="M8 26q1-20 30-20t30 20" fill="#f3b263"/><path d="m26 16 2-1m10-3 2 1m9 3 2-1" stroke="#fff7c3" stroke-width="3" stroke-linecap="round"/>',
  tray:'<rect x="3" y="10" width="70" height="51" rx="7" fill="#a47b5d"/><g stroke="#fff3de" stroke-width="4"><circle cx="18" cy="23" r="7" fill="#c75939"/><circle cx="38" cy="23" r="7" fill="#8faa5e"/><circle cx="58" cy="23" r="7" fill="#f5c654"/><circle cx="22" cy="43" r="11" fill="#fff9ed"/><circle cx="53" cy="43" r="11" fill="#966641"/></g>'
 }[kind];
 return '<svg viewBox="0 0 76 74" width="59" height="57" aria-hidden="true"><ellipse cx="38" cy="64" rx="28" ry="3" fill="#55452b" opacity=".12"/>'+art+'</svg>'
}
function controls(id,held){
 const intro={'07':'칠판에 한 줄 남기고, 짜장면도 받아 가세요.','08':'공부하다 출출할 때, 하나 골라보세요.','09':'갓 나온 버거를 받아 가세요.','10':'밥과 국, 반찬 세 가지를 담았어요.',
  '11':'다음 수업 전, 뭘 챙겨 갈까요?','12':'따뜻한 밥에 국 한 그릇, 반찬도 담아 가세요.'};
 const board=id==='07'?'<form class="cf-note"><label for="gonggan-note">공깡 칠판</label><div><input id="gonggan-note" name="message" maxlength="24" autocomplete="off" placeholder="한 줄 남기기" enterkeyhint="done"><button type="submit">쓰기</button></div><small>이 브라우저에만 보여요.</small><button type="button" data-erase>지우기</button></form>':'';
 return '<p>'+intro[id]+'</p>'+board+'<div class="cf-props">'+menus[id].map(key=>'<button data-drink="'+key+'" type="button" aria-pressed="'+(held===key)+'">'+thumbnail(key)+'<b>'+foodNames[key]+'</b></button>').join('')+'</div><div class="cf-foot"><span>3NU 안에서 들고 다닐 수 있어요.</span>'+(held?'<button type="button" data-return>내려놓기</button>':'')+'</div>';
}
g.CampusStores145={noteBook,shops,layout,build,actions,menus,foodNames,food,controls};
})(window);
