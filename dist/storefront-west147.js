// Public-facing elements only. Local depth is measured out from each surveyed
// footprint edge. The upper terraces are scenery; there is no indoor walk mesh.
window.buildWest147=function(C){
 'use strict';
 const B=BABYLON,S=C.scene,s=C.nav.student21;
 if(!s||S.getMeshByName('west147-109-8'))return;
 const base=s.base,solid=new B.StandardMaterial('west147-finish',S);
 solid.diffuseColor=new B.Color3(.87,.87,.87);solid.emissiveColor=new B.Color3(.26,.26,.26);solid.specularColor=B.Color3.Black();
 const frame='#35474a',steel='#b8bdbc',stone='#ddd9cd',wood='#a06b42',wine='#973048',charcoal='#2c383c';
 const cube=B.VertexData.CreateBox({size:1}),drum=B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:16}),hood=B.VertexData.CreateCylinder({height:1,diameterTop:.14,diameterBottom:1,tessellation:10}),leaf=B.VertexData.CreateSphere({segments:3,diameter:1});
 const obstacles=[],colors=new Map();
 function site(num,edge,t,draw,custom){
  const b=C.data.buildings.find(q=>String(q.officialNumber)===num);if(!b)return;
  const a=b.p[edge],e=b.p[(edge+1)%b.p.length],l=Math.hypot(e[0]-a[0],e[1]-a[1]);
  let nx=(a[1]-e[1])/l,nz=(e[0]-a[0])/l,ox=a[0]+nz*t,oz=a[1]-nx*t;
  if(custom)[ox,oz,nx,nz]=custom;
  const datum=base+(num==='76'?Seodang147.rise:0);
  const vec=(x,y,z)=>[ox-nz*x+nx*z,datum+y,oz+nx*x+nz*z];
  const vd=new B.VertexData(),positions=[],indices=[],normals=[],rgba=[];
  function put(m){
   m.metadata={facilityId:b.id,renderRole99:'building'};m.isPickable=false;m.freezeWorldMatrix();C.viewDistance98?.register?.(m,'building')
  }
  function box(x,y,z,w,h,d,k,shape=cube,tilt=0){
   const offset=positions.length/3,cos=Math.cos(tilt),sin=Math.sin(tilt);
   if(!colors.has(k))colors.set(k,B.Color3.FromHexString(k));const c=colors.get(k);
   for(let i=0;i<shape.positions.length;i+=3){
    const p=shape.positions,n=shape.normals,X=p[i]*w,Y=p[i+1]*h,Z=-p[i+2]*d;
    positions.push(...vec(x+X,y+Y*cos+Z*sin,z+Z*cos-Y*sin));
    const u=n[i]/w,v=n[i+1]/h,q=-n[i+2]/d,r=Math.hypot(u,v,q)||1;
    normals.push((-nz*u+nx*(q*cos-v*sin))/r,(v*cos+q*sin)/r,(nx*u+nz*(q*cos-v*sin))/r);
    rgba.push(c.r,c.g,c.b,1);
   }
   for(const i of shape.indices)indices.push(offset+i)
  }
  function block(x,z,w,d,lo,hi){obstacles.push({ox,oz,nx,nz,x,z,w:w/2,d:d/2,lo:datum+lo,hi:datum+hi})}
  function plate(x,y,z,w,h,word,bg,ink,style=''){
   const W=style==='outline'?1024:style==='led'?768:512,H=Math.max(64,Math.min(style==='dining'?1024:512,Math.round(W*h/w)));
   const tex=new B.DynamicTexture('west147-letters-'+num,{width:W,height:H},S,true);
   const q=tex.getContext();q.fillStyle=bg;q.fillRect(0,0,W,H);
   if(style==='vinyl'){tex.hasAlpha=true;q.clearRect(0,0,W,H)}
   if(word==='공간'){
    q.fillStyle=ink;q.beginPath();q.ellipse(W*.5,H*.278,W*.175,H*.066,0,0,Math.PI);q.fill();
    for(const u of [.45,.52,.59]){q.strokeStyle=ink;q.lineWidth=W*.014;q.beginPath();q.moveTo(W*(u-.029),H*.24);q.quadraticCurveTo(W*(u+.047),H*.204,W*u,H*.158);q.stroke()}
   }
   if(style==='led'){
    q.fillStyle='#244d69';q.beginPath();q.moveTo(0,H);for(let i=0;i<=W;i+=12)q.lineTo(i,H*(.81+.09*Math.sin(i/38)+.06*Math.sin(i/19)));q.lineTo(W,H);q.fill();
    q.fillStyle='#7dccde';q.fillRect(22,15,4,H-30)
   }
   q.fillStyle=ink;q.textAlign='center';q.textBaseline='middle';
   const lines=word.split('|');lines.forEach((line,i)=>{q.font=(style==='serif'?'bold ':'700 ')+Math.round(H/lines.length*(word==='공간'?.36:i?.58:.62))+'px '+(style==='serif'?'Georgia,serif':'"Apple SD Gothic Neo",Arial,sans-serif');q.fillText(line,W*.5,H*(i+(word==='공간'?.596:.53))/lines.length,W*.9)});
   if(style==='led'){q.fillStyle='#05182870';for(let j=0;j<H;j+=4)q.fillRect(0,j,W,1);for(let j=0;j<W;j+=4)q.fillRect(j,0,1,H)}
   if(style==='outline'||style==='seal'){
    tex.hasAlpha=true;q.clearRect(0,0,W,H);
    if(style==='outline'){
     q.save();q.translate(W*.5,H*.531);q.font='300 81px Helvetica Neue,Arial';q.scale(W*.964/q.measureText(word).width,1.19);
     q.lineJoin='round';q.strokeStyle='#362515';q.lineWidth=5;q.strokeText(word,0,0);q.fillStyle='#ffdb98';q.fillText(word,0,0);q.restore()
    }else{
     q.fillStyle='#f1d397';q.beginPath();q.arc(256,256,249,0,Math.PI*2);q.fill();
     q.fillStyle='#5d452d';
     for(const side of [-1,1]){
      q.save();q.translate(256,242);q.scale(side,1);
      q.beginPath();q.moveTo(13,-38);q.lineTo(64,-92);q.lineTo(178,-92);q.lineTo(178,-26);q.lineTo(60,-26);q.lineTo(60,2);q.lineTo(13,2);q.fill();
      q.fillRect(13,92,44,76);q.restore()
     }
     q.font='bold 66px Arial';q.fillText(word,256,287,421)
    }
   }
   if(style==='dining'){
    // Keep this directory independent of changing suppliers, hours and prices.
    q.fillStyle='#a9c957';q.fillRect(0,0,W,H);
    q.fillStyle='#fff7e1';q.fillRect(0,H*.67,W,H*.33);
    q.fillStyle='#335145';q.font='bold 99px "Apple SD Gothic Neo",sans-serif';
    q.fillText('식당 안내',W*.5,H*.179,W*.9);q.font='bold 68px "Apple SD Gothic Neo",sans-serif';q.fillText('예술계 식당',W*.5,H*.317,W*.94);
    for(let i=0;i<3;i++){
     q.fillStyle=['#cd6942','#dfaa44','#45847b'][i];q.beginPath();q.arc((.219+i*.28)*W,H*.514,52,0,Math.PI*2);q.fill();
     q.fillStyle='#fffaf3';q.beginPath();q.arc((.219+i*.28)*W,H*.518,34,0,Math.PI);q.fill();
     q.fillRect((.219+i*.28)*W-25,H*.495,50,4)
    }
    q.fillStyle='#344f48';q.font='bold 76px Arial';q.fillText('DINING',W*.5,H*.769);
    q.fillRect(68,H*.856,W-136,5);q.fillRect(115,H*.906,W-230,4)
   }
   tex.update();tex.anisotropicFilteringLevel=4;
   const m=B.MeshBuilder.CreatePlane('west147-panel-'+num,{width:w,height:h},S);m.position.set(...vec(x,y,z));m.rotation.y=Math.atan2(-nx,-nz);
   const mat=new B.StandardMaterial('west147-type-'+num,S);mat.diffuseTexture=tex;mat.emissiveColor=new B.Color3(.96,.96,.96);mat.disableLighting=true;mat.backFaceCulling=false;m.material=mat;put(m)
  }
  function glass(x,y,z,w,h,count,trim=steel,door=false){
   box(x,y+h/2,z-.049,w,h,.112,trim);
   const step=w/count;
   for(let i=0;i<count;i++){
    const u=x+(i+.5)*step-w/2;
    box(u,y+h*.5,z+.022,step-.065,h-.11,.05,['#46616a','#53737a','#436068','#55747e'][i%4]);
    box(u,y+h*.85,z+.056,step-.078,h*.22,.028,i%2?'#77949a':'#749299');
    box(u,y+h*.73,z+.079,step,.05,.034,trim);
    box(u,y+h*.19,z+.055,step-.07,h*.31,.025,door?'#35484e':'#3e5559');
    box(u,y+h*.35,z+.078,step,.052,.038,trim);
    if(!door&&(num!=='30-2'||(edge+i)%4!==1))box(u,y+h*.642,z+.066,step*(num==='30-2'?.49+.13*Math.sin(edge+i):.65),.035,.028,'#fbe1b2')
   }
   for(let i=0;i<=count;i++)box(x-w/2+i*step,y+h/2,z+.077,.055,h,.066,trim);
   if(door)for(const side of [-1,1]){box(x+side*.15,y+1.17,z+.16,.043,.78,.042,'#ecc89a');for(const ht of [.82,1.52])box(x+side*.15,y+ht,z+.12,.043,.045,.108,steel)}
  }
  function paving(x,z,w,d){
   const n=Math.ceil(w/1.27),m=Math.ceil(d/.94);
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)box(x-w/2+(i+.5)*w/n,-.017,z-d/2+(j+.5)*d/m,w/n-.009,.068,d/m-.009,['#bcb7aa','#c4bfb4','#c7c3b9'][(i+2*j)%3]);
  }
  function seats(x,y,z,shade=false){
   box(x,y+.75,z,1.23,.073,1.23,shade?charcoal:wood,drum);box(x,y+.36,z,.11,.75,.11,frame,drum);
   box(x,y+.045,z,.56,.074,.56,frame,drum);
   for(const sign of [-1,1]){
    const u=x+sign*.89;
    for(let j=0;j<4;j++)box(u,y+.45,z+(j-1.5)*.129,.5,.055,.115,'#bb8957');
    for(let j=0;j<3;j++)box(u+sign*.24,y+.63+j*.105,z,.055,.086,.51,wood);
    for(const k of [-1,1])for(const e of [-1,1])box(u+e*.217,y+(e===sign?.45:.22),z+k*.219,.035,e===sign?.90:.44,.035,shade?steel:frame);
   }
   if(shade){box(x,y+1.38,z,.054,2.75,.054,steel,drum);box(x,y+2.48,z,3.04,.60,3.04,'#aa3054',hood);box(x,y+2.81,z,.81,.14,.81,'#8f2944',hood);box(x,y+2.915,z,.093,.13,.093,stone,drum);block(x,z,2.34,1.1,y,y+2.25)}
  }
  function garden(x,y,z,w){
   box(x,y+.18,z,w,.35,.53,'#8a7161');box(x,y+.367,z,w+.04,.053,.59,'#cab39c');
   const count=Math.max(2,Math.round(w*2.83)),seed=edge*4.19+x*1.36;
   for(let i=0;i<count;i++){
    const t=seed+i*2.343,h=.422+.111*Math.cos(t)+.063*Math.sin(t*.63);
    const u=x-w/2+(i+.5)*w/count;
    box(u,y+.347+h*.43,z+.042*Math.cos(t),.465+.057*Math.sin(t),h,.43+.044*Math.cos(t*1.7),['#456444','#69804c','#54754a','#628049','#3e6448'][Math.floor(2.49+2.46*Math.sin(t*1.34))],leaf)
   }
  }
  function terrace(x,y,w,d,shade){
   // Beams run back inside the existing wall. Diagonal struts keep the
   // walkway clear; their footplates sit above a standing avatar.
   box(x,y-.153,d/2-.15,w,.286,d+.45,frame);
   box(x,y-.31,-.016,w+.06,.372,.55,'#57656a');
   box(x,y-.32,d-.11,w+.02,.303,.23,'#46555a');
   const count=4;
   for(let i=0;i<count;i++){
    const u=x+(i/(count-1)-.5)*(w-.56),end=d-.18,rise=1.12;
    box(u,y-.374,(d-.58)/2,.183,.265,d+.458,'#526367');
    // The bracing lands on a continuous structural mullion, not a glass pane.
    // Keep its face within the existing ground-floor reveal and off the footway.
    if(num!=='111'){
     box(u,(y-.41)/2,.007,.293,y-.37,.313,'#66787a');
     box(u,.147,.019,.366,.316,.323,'#999e99');
     box(u,(y-.36)/2,.167,.113,y-.35,.027,'#99a3a0');
    }
    box(u,y-.939,.111,.321,1.509,.35,'#455557');
    box(u,y-1.502,.175,.393,.312,.361,'#7b8884');
    box(u,y-.963,(end+.16)/2,.157,.176,Math.hypot(end-.16,rise)+.072,'#687b7e',cube,Math.atan2(rise,end-.16));
    for(const side of [-1,1])box(u+side*.13,y-1.485,.367,.04,.048,.024,steel)
   }
   for(const side of [-1,1]){
    const u=x+side*(w/2-.046);
    box(u,y-.165,d/2,.12,.36,d+.20,frame);
    for(const k of [.21,.58])box(u,y+.56,d*k,.056,1.12,.065,frame);
   }
   for(let i=0;i<12;i++)box(x,y-.018,d*(i+.5)/12,w,.055,d/12-.01,i%2?'#966d51':'#a57955');
   for(let i=0;i<=8;i++)box(x-w/2+w*i/8,y+.56,d,.052,1.12,.052,frame);
   for(const h of [.22,.47,.72,1.09]){
    box(x,y+h,d,w+.1,.042,.048,h>1?wood:steel);
    for(const sign of [-1,1])box(x+sign*w/2,y+h,d/2,.048,.045,d,frame)
   }
   for(const side of [-1,1]){
    const sx=x+side*w*.23;
    seats(sx,y,d*.53);garden(x+side*(w/2-.46),y,d*.64,.78);
    if(num==='63'){
     for(let i=0;i<4;i++)box(sx,y+.44,.43+i*.114,2.35,.064,.101,wood);
     for(let i=0;i<3;i++)box(sx,y+.57+.128*i,.36,2.35,.10,.072,'#bc8653');
     for(const k of [-1,1])box(sx+.86*k,y+.206,.60,.09,.41,.48,frame);
    }
   }
   if(shade){
    for(const side of [-1,1]){
     const u=x+side*(w/2-.169);
     box(u,y+1.325,d-.108,.078,2.74,.078,frame);
     box(u,y+2.734,d/2,.073,.097,d+.18,frame,cube,-.128)
    }
    box(x,y+2.84,d*.50,w+.19,.083,d+.36,'#912338',cube,-.128);box(x,y+2.59,d+.157,w+.2,.23,.087,'#a42337');for(let i=0;i<=4;i++)box(x+(i/4-.5)*w,y+2.77,d*.5,.065,.092,d+.37,frame,cube,-.128)}
   block(x,d/2,w,d,y-.3,y+1.2)
  }
  function panes(sheets){
   const a=positions.length,i=indices.length;
   for(const p of sheets)box(...p,'#84b2c4');
   const skin=new B.VertexData(),g=new B.Mesh('west147-glazing-'+num,S);
   Object.assign(skin,{positions:positions.splice(a),normals:normals.splice(a),indices:indices.splice(i).map(j=>j-a/3),colors:rgba.splice(a/3*4)});
   skin.applyToMesh(g);const tint=solid.clone('west147-tinted');tint.alpha=.29;g.material=tint;put(g)
  }
  function face(triangle,hex){
   const verts=triangle.flatMap(q=>vec(...q)),c=B.Color3.FromHexString(hex),n=[];
   B.VertexData.ComputeNormals(verts,[0,1,2],n);
   const start=positions.length/3;
   positions.push(...verts);indices.push(start,start+1,start+2,start,start+2,start+1);
   for(let i=0;i<3;i++){
    const k=n[1]<0?-1:1; normals.push(k*n[0],k*n[1],k*n[2]);rgba.push(c.r,c.g,c.b,1)
   }
  }
  draw({box,plate,glass,block,seats,terrace,garden,paving,panes,face,footprint:b.p});
  Object.assign(vd,{positions,indices,normals,colors:rgba});const m=new B.Mesh('west147-'+num+'-'+edge,S);vd.applyToMesh(m);m.material=solid;put(m)
 }
 // Stair landing at 109: the same local axes as the existing retaining wall.
 site('109',8,0,({box,plate,glass,block,garden})=>{
  const y=4.16;
  box(17.95,y+1.77,.35,10.34,3.54,.88,stone);
  glass(15.38,y,.84,3.96,3.09,4,steel,true);glass(20.38,y,.84,4.39,3.09,4,steel,true);
  for(const x of [12.97,17.82,22.91])box(x,y+1.78,.81,.342,3.57,1.73,stone);
  box(15.42,y+3.21,2.21,5.09,.13,3.48,wine,cube,-.115);
  for(let j=0;j<6;j++)box(13.03+.952*j,y+3.117,2.21,.04,.078,3.48,'#602634',cube,-.115);
  box(15.42,y+2.99,3.94,5.12,.402,.12,wine);
  plate(15.42,y+2.99,4.008,4.91,.387,'CAFE 109   by SNUCOS',wine,'#fff4dd','serif');
  plate(20.66,y+3.27,.927,2.61,.43,'자하연식당','#e4e0d5','#374443');
  for(const x of [13.08,17.78]){garden(x,y,1.6,.91);block(x,1.6,.92,.53,y,y+.79)}
  block(17.95,.52,10.39,1.02,y,y+3.5);
 },[33.70864,211.05696,-.53032155160935,-.84779658639243]);
 // Gonggan: low metal fascia and continuous glazing following the curved bays.
 for(const [i,w] of [[0,10.04],[1,5.04],[2,4.58],[3,4.92]])site('30-2',i,w/2,({box,glass,plate,garden,block})=>{
  box(0,2.19,.06,w,4.38,.26,'#a7adaf');
  for(let j=0;j<8;j++)box(0,.47+j*.53,.194,w,.019,.026,'#81898d');
  box(0,4.29,.25,w+.08,.14,.69,steel);
  if(i===0){
   for(let j=0;j<5;j++)box(0,.007,.505+j*.535,4.17,.068,.527,j%2?'#c0bbae':'#b9b5aa');
   glass(0,.044,.23,3.62,2.9,4,steel,true);
   box(0,3.12,.72,4.04,.178,1.46,'#7e898d');plate(0,3.14,1.464,3.15,.32,'공 대 간 이 식 당','#626c71','#fff9e9');
   for(const side of [-1,1]){glass(side*3.39,.73,.239,2.75,2.46,3);garden(side*3.48,0,.68,2.71);block(side*3.48,.68,2.71,.54,0,.8)}
   plate(-4.28,1.98,.41,.837,1.54,'공간','#d8e9da','#a9332d');
  }else{glass(0,.75,.24,w-.29,2.51,4);garden(0,0,.65,w-.3);block(0,.65,w-.3,.56,0,.81)}
 });
 // 74. arts78 already owns the folded glass, recessed opening and walk.
 // Match the silver surround and directory seen beside the southwest entrance.
 site('74',8,0,({box,plate,block})=>{
  const edge='#d1d5cf',trim='#2b4146',mesh='#68848a',ivory='#fbf7e7';
  // Narrow the glazed return at the orange wing. Each terracotta course
  // stops beneath the existing diagonal, leaving the white steel leg exposed.
  const jamb=-4.299,slope=14.25/Math.hypot(16.67,3.73);
  const cut=y=>Math.max(-8.735,Math.min(jamb,(6.974-y)/slope));
  for(let j=0;j<47;j++){
   const y=.156+j*.308,end=cut(y-.1515),upper=cut(y+.1515),w=end+8.735;
   if(w<.001)break;
   let course=cube;
   if(upper<end){
    const pos=Array.from(cube.positions);
    for(let i=0;i<pos.length;i+=3)if(pos[i]>0&&pos[i+1]>0)pos[i]-=(end-upper)/w;
    course={positions:pos,normals:cube.normals,indices:cube.indices}
   }
   box((end-8.735)*.5,y,.123,w,.303,.213,j%4?'#c5764c':'#c27a52',course)
  }
  for(let j=0;j<7;j++){
   const x=-8.735+j*.741,h=6.966-x*slope;
   box(x,h/2,.232,.012,h,.017,'#a4603a')
  }
  for(const y of [2.153,6.403]){
   for(let x of [-7.458,-5.991]){
    box(x,y,.246,.761,2.661,.041,'#613925');
    box(x+.076,y-.112,.271,.565,2.388,.046,'#365061');
    box(x+.076,y+.629,.302,.563,.877,.031,'#4b657a');
    box(x+.067,y-.278,.336,.617,.043,.062,steel);
    box(x,y-1.347,.298,.781,.081,.22,'#af6d4d')
   }
  }
  box(-4.464,5.115,.319,.085,10.23,.085,steel,drum);
  for(let y of [.51,3.34,6.22,9.12])box(-4.464,y,.304,.143,.073,.18,frame);
  for(const sign of [-1,1]){
   box(sign*1.596,1.637,.028,.255,3.274,.361,edge);
   box(sign*1.434,1.528,-.051,.081,3.056,.295,trim);
   box(sign*.703,1.549,-.191,1.317,3.028,.067,sign<0?'#243a42':'#304c56');
   box(sign*.703,2.69,-.129,1.352,.435,.055,mesh);
   box(sign*.703,.167,-.123,1.364,.111,.087,steel);
   box(sign*.703,2.426,-.121,1.368,.087,.086,steel);
   box(sign*.131,1.259,-.047,.041,.625,.07,edge);
   for(let y of [1.006,1.525])box(sign*.131,y,-.091,.043,.042,.125,steel)
  }
  box(0,3.171,.049,3.442,.256,.401,edge);
  box(0,2.99,.048,2.95,.114,.282,trim);
  box(0,2.919,.016,2.31,.024,.083,'#ffe2ad');
  box(0,1.508,-.062,.062,2.983,.147,steel);
  box(0,.065,.074,3.419,.072,.38,steel);
  for(let x of [-2.952,5.469]){
   const h=6.97-.834*x;
   box(x,h*.5,.035,.032,h-.13,.062,trim)
  }
  for(let h of [1.61,4.8,8,11.2]){
   const end=(7.017-h)/.834-.126,begin=-8.776;
   box((begin+(h===1.61?-1.702:end))/2,h,.043,(h===1.61?-1.702:end)-begin,.036,.049,trim);
   if(h===1.61)box((1.702+end)/2,h,.043,end-1.702,.036,.049,trim);
  }
  plate(-2.361,1.986,.108,1.069,.748,'74',trim,ivory,'vinyl');
  plate(2.961,2.114,.121,2.323,.352,'예술복합연구동',trim,ivory,'vinyl');
  plate(2.961,1.824,.121,2.417,.206,'ARTS RESEARCH CENTER',trim,ivory,'vinyl');
  // Flat, inset paving follows the existing grade. No raised step on the link.
  for(let j=0;j<5;j++)for(let i=0;i<13;i++){
   const shade=(j*11+i*3+i*j*2)%19;
   box((i-6)*.622,.001,.32+j*.592,.617,.043,.587,shade===0?'#989d98':shade===3?'#cfba96':shade===6?'#d9dad1':'#c3c4bd')
  }
  box(-3.719,.079,.514,.946,.111,.503,frame);
  box(-3.719,1.166,.462,.869,2.055,.085,frame);
  plate(-3.719,1.168,.515,.823,1.94,'식당 안내',frame,ivory,'dining');
  block(-3.719,.484,.931,.491,0,2.22)
 },[69.3684,303.3604,-.21835585849,-.97586921207]);
 // 74 northwest. The cafeteria entrance is below the upper academic walk.
 // The planted banks and crossover are outside the existing loadable shell.
 const artsPass=window.Arts78?.passage147;
 if(artsPass){
  const {frame:origin,local,soffit,rise,ramp}=artsPass;
  const mouth=5.71,inner=2.27,outer=2.57;
  site('74',0,0,({box,glass,plate})=>{
   const cement='#ada99f',concrete='#cbc7b9',dark='#344044',light='#ffefd1',deck='#c1beb2';
   function section(x0,x1,d0,d1,y0,y1,k){
    // End distances and heights may vary at every corner of the slab.
    const p=Array.from(cube.positions),n=[];
    for(let i=0;i<p.length;i+=3){
     const x=p[i]<0?x0:x1,d=p[i+2]>0?d0:typeof d1==='function'?d1(x):d1;
     const h=p[i+1]>0?y1:y0;
     p[i]=x;p[i+1]=typeof h==='function'?h(x,d):h;p[i+2]=-d
    }
    B.VertexData.ComputeNormals(p,cube.indices,n);
    box(0,0,0,1,1,1,k,{positions:p,indices:cube.indices,normals:n})
   }
   function tube(x,a,b,ya,yb,r,k){
    box(x,(ya+yb)/2,(a+b)/2,r,r,Math.hypot(b-a,yb-ya),k,cube,Math.atan2(yb-ya,b-a))
   }
   // Four frosted leaves and a separate fixed transom. Retain a visible jamb.
   box(0,1.517,.264,4.67,3.046,.54,'#6f6b60');
   for(let j=0;j<4;j++){
    const x=(j-1.5)*1.012;
    box(x,1.382,.556,1.008,2.691,.061,j%2?'#2c4043':'#344347');
    box(x,2.424,.609,.963,.489,.032,j===1?'#44514e':'#425956');
    for(let i=0;i<7;i++)box(x,.114+i*.132,.606,.962,.134,.026,['#a9b6b8','#a4b1b2','#95a5ac','#879ba0','#748b92','#60757b','#506267'][i]);
    box(x,1.239,.63,.264,.079,.021,'#b8c2c1');
    if(j===1||j===2)box(x,1.891,.625,.945,.044,.042,light)
   }
   for(let j=0;j<=4;j++)box((j-2)*1.011,1.377,.658,.053,2.698,.087,steel);
   for(const y of [.087,2.132,2.714])box(0,y,.659,4.123,.078,.091,steel);
   box(0,2.066,.715,.275,.083,.106,dark);
   box(0,2.059,.777,.036,.024,.022,'#7ec098');
   box(0,1.102,.703,.038,2.026,.058,frame);
   // Low, square concrete hood and two splayed cheek walls.
   box(0,(rise+soffit)/2,mouth/2,outer*2,rise-soffit,mouth,cement);
   for(const side of [-1,1]){
    const x=side*(inner+outer)/2;
    section(x-.152,x+.152,0,mouth,-.027,soffit,concrete);
    section(x-.152,x+.152,mouth,7.09,-.04,(_,d)=>soffit-(d-mouth)*2.111,cement);
    for(let i=0;i<4;i++){
     box(side*2.263,1.524,1.165+i*1.317,.015,2.992,.017,'#928e82');
     for(let y of [.52,2.486])box(side*2.251,y,1.12+i*1.31,.03,.043,.043,'#827e76')
    }
    tube(side*2.118,.947,5.65,.936,.936,.052,steel);
    for(let z of [1.16,3.263,5.43])box(side*2.186,.931,z,.188,.045,.045,frame);
    for(let j=0;j<3;j++){
     box(side*.898,3.002,1.493+j*1.674,.21,.089,.21,'#f8f3e6',drum);
     box(side*.898,2.951,1.493+j*1.674,.148,.029,.148,light,drum)
    }
   }
   for(let j=0;j<13;j++)box(-2.453+j*.409,3.369,5.712,.018,.652,.013,j%2?'#9d9c93':'#b6b3a9');
   box(0,3.379,5.758,2.087,.619,.102,'#d9dbd8');
   plate(0,3.471,5.816,1.893,.353,'아름드리','#f6f6f2','#243248');
   plate(0,3.202,5.819,1.873,.149,'C A F E T E R I A','#f6f6f2','#273747');
   // Side notice stands are kept clear of the central aisle.
   for(const side of [-1,1]){
    const x=side*1.846,z=side<0?2.873:1.312,h=side<0?1.593:1.058;
    box(x,.07,z,.564,.101,.381,dark);
    box(x,h/2,z,.078,h,.077,steel);
    box(x,h*.708,z,.494,h*.822,.103,side<0?'#394d62':'#70584c');
    box(x,h*.71,z+.058,.434,h*.727,.035,'#e1e1d8');
    for(let i=0;i<6;i++)box(x,h*(.963-.085*i),z+.081,i%3?.255:.343,i?.021:.073,.014,i?'#687e81':side<0?'#516688':'#a24d47')
   }
   // Small neutral pavers with occasional dark and apricot insets.
   for(let j=0;j<18;j++)for(let i=0;i<10;i++){
    const k=(i*37+j*19+i*j*3)%43;
    box((i-4.5)*.447,.002,.682+j*.484,.441,.038,.477,k<=1?'#797e7b':k===3?'#caa485':k<7?'#d6d6cf':j%2?'#b6b3a9':'#bab8ae')
   }
   for(let j=0;j<5;j++)for(let i=0;i<4;i++)box(2.452+i*.441,.001,7.382+j*.463,.435,.037,.457,(j+i)%4?'#b6b3a9':'#d3d2c8');
   // Higher door, inclined walk, and rail returns.
   box(-6.774,rise/2,2.029,8.415,rise,4.222,cement);
   section(-10.98,-7.26,4.14,17.65,-.041,(_,d)=>ramp(d),'#b2aea0');
   for(let j=0;j<12;j++){
    const d=4.331+j*1.16;
    box(-9.123,ramp(d)+.006,d,3.651,.012,.022,'#87847a')
   }
   for(let x of [-10.963,-7.29]){
    tube(x,4.14,17.65,rise+.059,.059,.118,concrete);
    for(let i=0;i<=10;i++){
     const d=4.14+i*1.351;
     box(x,ramp(d)+.536,d,.058,1.067,.055,dark)
    }
    for(let h of [.46,1.072])tube(x,4.14,17.65,rise+h,h,.054,dark)
   }
   for(let i=0;i<20;i++)box(-7.219+i*.508,rise+.551,4.097,.039,1.097,.052,frame);
   for(let h of [.563,1.093])box(-2.366,rise+h,4.094,9.819,.057,.057,frame);
   for(let x of [-10.971,2.464]){
    for(let j=0;j<8;j++)box(x,rise+.537,.356+j*.534,.044,1.084,.046,frame);
    for(let h of [.52,1.091])box(x,rise+h,2.059,.058,.053,4.085,frame)
   }
   // Close the generic slot windows that were behind the upper entrance.
   box(-6.781,6.461,.171,7.874,5.496,.364,'#a56243');
   for(let j=0;j<19;j++)box(-6.781,3.831+j*.287,.358,7.873,.012,.014,'#91553a');
   for(let j=0;j<5;j++)box(-9.888+j*1.576,6.472,.357,.011,5.476,.016,'#945638');
   box(-6.713,5.659,.312,4.601,3.953,.177,'#ae6743');
   glass(-6.663,rise,.443,4.241,3.42,4,steel,true);
   plate(-4.021,5.354,.402,.83,.484,'74','#905838','#ebdfc4');
   // The grass and exposed rocks meet the paving, never the adjacent roads.
   const lip=x=>x<0?10.46+.27*(x+7.26):x<3.31?5.75-(x-2.57)*2.71:3.745-(x-3.31)*.72;
   const bank=(x,d)=>x<0?rise*Math.min(1,Math.max(.005,(lip(x)-d)/(lip(x)-4.14))):rise*Math.max(0,(5.23-x)/2.66)*Math.max(.004,1-d/lip(x));
   for(let [a,b] of [[-7.26,-2.57],[2.57,3.31],[3.31,5.23]]){
    const start=a<0?4.14:0;
    for(let j=0;j<5;j++){
     const l=a+(b-a)*j/5,r=a+(b-a)*(j+1)/5;
     section(l,r,start,lip,-.031,bank,j%2?'#738e4f':'#7d9657');
    }
   }
   // Link both forecourts to the existing footway; retain the road mesh.
   section(-2.23,1.566,9.161,x=>11.254-x*1.333,-.016,.017,'#c3c0b7');
   section(-10.984,-7.26,17.642,20.37,-.033,.017,'#bfbbb2');
   section(-7.26,-3.128,17.642,20.37,-.033,.017,'#bfbbb2');
   for(let j=0;j<11;j++)box(-10.609+j*.714,.018,18.467,.012,.012,1.593,'#aba89f');
   for(let i=0;i<39;i++){
    const x=-6.845+(i%7)*.628+Math.sin(i*17)*.123,d=5.038+Math.floor(i/7)*1.077+.363*Math.sin(i*4.72),h=bank(x,d);
    box(x,h+.024,d,.712+.394*Math.sin(i*2.14),.54+.34*Math.cos(i*2.2),.85,['#8a8b81','#a6a292','#808580','#9d9a90'][i%4],leaf,.3*Math.sin(i))
   }
   for(let i=0;i<27;i++){
    const x=-6.87+(i%7)*.658+.123*Math.cos(i*3),d=8.21+Math.floor(i/7)*.586+.183*Math.sin(i*2.8);
    box(x,bank(x,d)+.091,d,.898,.685+.324*Math.cos(i),.814,['#577437','#829551','#688741','#618147'][i%4],leaf)
   }
   for(let i=0;i<30;i++){
    const x=i<18?-6.926+(i%9)*.492:2.838+(i%4)*.568,d=i<18?4.484+Math.floor(i/9)*.517: .59+Math.floor((i-18)/4)*.816;
    box(x,bank(x,d)+.192,d,.783,.859+.381*Math.sin(i*7),.908,['#4c7039','#708d3f','#658446','#638349'][i%4],leaf)
   }
   for(let j=0;j<9;j++){
    const x=2.785+(j%3)*.132,d=3.745+j*.329;
    box(x,.371,d,.791,.941+.255*Math.cos(j*2),.937,j%2?'#5d7837':'#738c42',leaf)
   }
   for(let j=0;j<7;j++){
    const x=2.78+(j%2)*.358,d=1.72+j*.439;
    box(x,bank(x,d)+.238,d,.834,.737,.837,j%3?'#8f9083':'#aba99c',leaf)
   }
  },origin);
  const shell=S.getMeshByName('west147-74-0');
  if(shell){shell.metadata.solid15=true;shell.metadata.buildingId='439693758';shell.isPickable=true}
  S.onDisposeObservable.addOnce(C.world.registerLocalFloor('arts-north147',artsPass.floor));
  S.onDisposeObservable.addOnce(C.world.registerLocalBlocker('arts-north147',(x,z,r,feet)=>{
   if(x<48||x>83||z<321||z>358||feet>base+5.3)return false;
   const [u,d]=local(x,z),h=feet-base;
   if(d< -r||d>17.9+r||u< -11.05-r||u>5.29+r)return false;
   const near=(x0,x1,d0,d1)=>Math.hypot(Math.max(0,x0-u,u-x1),Math.max(0,d0-d,d-d1))<=r;
   if(h>soffit&&d<=4.14+r&&u>=-11.11-r&&u<2.687+r){
    return near(-7.27,2.51,4.057,4.137)||near(-11.013,-10.939,0,4.18)||near(2.42,2.502,0,4.185)||near(-8.96,-4.361,0,.553)
   }
   if(near(-11.012,-10.903,4.105,17.65)||near(-7.34,-7.226,4.114,17.65))return true;
   if(near(-7.26,-2.57,0,10.46+.27*(u+7.26)))return true;
   if(near(-10.98,-7.26,0,4.14)&&h<soffit)return true;
   if(near(2.57,5.23,0,u<3.31?5.75-Math.max(0,u-2.57)*2.71:3.745-(u-3.31)*.72))return true;
   if(near(2.55,3.156,3.856,6.483))return true;
   if(near(-outer,-inner,0,7.09)||near(inner,outer,0,7.09))return true;
   if(near(-inner,inner,0,.71)||near(-2.104,-1.581,2.663,3.065)||near(1.581,2.104,1.119,1.498))return true;
   return false
  }))
 }
 // 76. Long front, opposite the basketball courts. The small lateral
 // footway still serves a separate lower door.
 Seodang147.attach(S);
 site('76',3,0,({box,plate,block,face,footprint})=>{
  Seodang147.draw({box,face,footprint,leaf,cube});
  box(-.72,3.29,1.003,11.99,.28,1.56,'#513e30');
  box(-.72,3.95,.99,11.65,1.11,1.47,'#aa7245');
  box(-.61,5.88,.211,11.6,2.49,.58,'#344f5b');
  box(-.65,1.63,.175,11.83,3.26,.47,'#263a42');
  for(let j=-4;j<=4;j++)box(j*1.223+.61,5.9,.536,.06,2.13,.117,frame);
  box(0,5.675,.539,11.18,.103,.119,frame);
  for(let x of [-.16,.16])box(x,1.19,.642,.047,.84,.046,steel);
  const bronze='#644a37',joint='#403e38',lobby='#24383f',ivory='#fff3dc';
  for(let j=0;j<3;j++){
   const d=.53+j*.088;
   box(-.61,7.008+j*.071,d,11.915,.072,.106,j%2?bronze:joint);
   for(const side of [-1,1])box(-.61+side*(5.87+j*.064),5.866,d,.065,2.32+j*.142,.111,j%2?bronze:joint)
  }
  for(let j=0;j<9;j++){
   const x=(j-4)*1.223;
   box(x,6.31,.543,1.165,1.129,.042,['#3e5367','#495e76','#496178'][j%3]);
   box(x,5.256,.537,1.164,.693,.038,j%2?'#43566a':'#35475c');
   box(x+.19,5.251,.638,.043,.707,.092,frame)
  }
  // Right-hand return: preserve the paired openings in the brick shell.
  // Recess the three panes behind the stepped dark metal and brick surround.
  const bay=7.88;
  for(const h of [1.725,5.95]){
   for(const side of [-1,1]){
    box(bay+side*1.486,h,.209,.134,1.872,.409,'#805235');
    box(bay+side*1.363,h,.316,.108,1.603,.2,'#483d36');
    box(bay,h+side*.864,.24,3.046,.153,.394,'#85573a');
    box(bay,h+side*.763,.319,2.832,.079,.207,frame)
   }
   for(let j=-1;j<=1;j++){
    const x=bay+j*.878;
    box(x,h,.144,.854,1.444,.069,(h>4?['#4d6076','#536b81','#495e75']:['#43606a','#51686f','#445c65'])[j+1]);
    box(x,h+.459,.191,.847,.484,.067,h>4?'#607b92':'#69818b');
    box(x,h-.512,.185,.842,.35,.058,h>4?'#465b6d':'#314449');
    if(j<1)box(x+.439,h,.27,.059,1.459,.154,frame)
   }
   box(bay,h+.181,.299,2.644,.055,.083,'#303d43');
   box(bay,h-.814,.37,3.089,.08,.291,'#af8972')
  }
  // Low plantings stay against the masonry, away from the paved approach.
  for(const [x,len] of [[6.457,2.33],[10.083,2.924]]){
   box(x,-.002,.817,len,.32,.773,'#675c44');
   for(let j=0;j<8;j++){
    const u=x+(j/7-.5)*(len-.358),h=[.532,.708,.812,.691,.87,.745,.617,.587][j];
    box(u,h*.535+.119,.774+Math.sin(j*2)*.143,.726,h,.782,['#577041','#768739','#6b813e','#456b47'][j%4],leaf);
    box(u-.048,h*.598,.999,.535,h*.703,.589,j%2?'#537338':'#748844',leaf)
   }
   block(x,.829,len+.218,1.019,0,1.045)
  }
  // Projecting horizontal fascia with a timber return and recessed downlights.
  for(let i=0;i<51;i++){
   const x=-6.419+i*.228;
   box(x,3.96,1.751,.219,1.024,.047,['#aa7347','#ad7a52','#986643','#b17c4e','#b6804e'][i%5]);
  }
  // Staggered brick reveals return to the original lobby. These frame
  // the dark inset entrance while leaving the pedestrian spur open.
  for(const x of [-6.577,-4.249,4.286]){
   box(x,1.613,.621,.447,3.219,.608,'#88573a');
   for(let j=0;j<23;j++){
    box(x,.072+j*.138,.932,.453,.129,.035,['#97603b','#965e36','#aa7750','#895b3c'][(j+Math.round(x*2)+32)%4]);
    if(j%2)box(x,.072+j*.138,.954,.028,.130,.01,'#b2855e')
   }
   box(x,.104,.728,.51,.226,.521,'#998b79')
  }
  for(let x of [-1.175,1.175]){
   box(x,1.506,.689,.172,2.987,.304,'#313b3c');
   box(x,1.499,.851,.051,2.965,.038,'#848d8c')
  }
  box(0,2.848,.692,2.49,.268,.336,lobby);
  box(0,2.724,.819,2.344,.063,.167,'#b9bdbc');
  box(-.721,4.501,1.741,11.735,.07,.205,bronze);
  box(-.721,3.443,1.744,11.754,.057,.221,'#694733');
  for(let x of [-5.56,-2.03,.03,2.073,4.447]){
   box(x,3.121,1.375,.375,.074,.206,frame);
   box(x,3.075,1.375,.257,.035,.136,'#ffe4b3')
  }
  for(let x of [-3.114,-1.56,-.524,.524,1.56,3.114]){
   const w=Math.abs(x)>2?1.922:.938;
   box(x,1.382,.481,w,2.361,.048,Math.abs(x)<2?lobby:'#334850');
   box(x,2.202,.521,w-.034,.651,.027,Math.abs(x)<2?'#3d555d':'#526870');
   box(x,1.896,.553,w,.04,.038,steel);
   box(x,.24,.539,w,.13,.041,frame);
  }
  for(let j=0;j<3;j++){
   const x=2.427+j*.682;
   box(x,1.355,.614,.622,2.487,.068,j%2?'#566f79':'#4e656d');
   box(x,.714,.664,.629,.657,.038,'#7a9195');
   box(x,1.825,.674,.634,.051,.054,frame)
  }
  for(let x of [2.08,2.766,3.448,4.107])box(x,1.387,.718,.06,2.544,.054,frame);
  // The base model has a pair of pull handles. Reuse both, add only their mounts.
  for(let x of [-.16,.16])for(let y of [.881,1.499])box(x,y,.614,.063,.067,.135,steel);
  for(const x of [-2.946,2.958])box(x,.062,.546,2.026,.124,.333,bronze);
  for(let x of [-1.036,0,1.036])box(x,1.34,.619,.074,2.59,.069,steel);
  plate(2.892,4.113,1.812,3.128,.599,'제4식당',bronze,ivory,'vinyl');
  plate(2.892,3.677,1.813,2.322,.398,'서당골',bronze,ivory,'vinyl');
  box(-5.295,2.19,.562,1.03,.67,.223,frame);
  plate(-5.295,2.192,.686,.946,.522,'76',frame,ivory,'vinyl');
  for(let x of [-5.762,-4.845])box(x,1.225,.514,.054,1.157,.05,steel);
  box(-5.302,1.245,.523,.928,1.093,.053,'#23343c');
  for(let j=0;j<3;j++){
   const x=-5.595+j*.301;
   box(x,1.245,.561,.264,.769,.036,['#c4b899','#c6ceba','#e3dccd'][j]);
   for(let k=0;k<3;k++)box(x,1.284-k*.103,.593,.173,.022,.022,frame)
  }
 },[320.65,180.655,-.5205889676757549,-.8538074295380029]);
 site('76',2,0,({box})=>{
  const h=-Seodang147.rise;
  box(0,h+1.41,.075,3.3,2.82,.22,'#534f46');
  for(const x of [-.697,.697]){
   box(x,h+1.24,.202,1.36,2.48,.11,'#354c56');
   box(x,h+1.65,.27,1.27,1.45,.036,'#506e7b');
   box(x*.22,h+1.18,.31,.052,.58,.05,'#b4c0c1');
  }
  box(0,h+2.88,.61,3.65,.16,1.29,'#82776a');
 },[339.028,180.056,.87503113048,-.48406664901]);
 // 111. Keep the original pickable shell. The upstairs room extends over
 // the open ground floor seats. A second skin of glass wraps a furnished bay.
 site('111',3,7.9,({box,plate,block,paving,panes})=>{
  const ink='#303940',alu='#74828b',cream='#e9ded0',light='#ffe7ae',bronze='#785439';
  const left=-9.42,right=13.87,front=2.61,back=-9.42;
  const mid=(left+right)/2,width=right-left,depth=front-back,cz=(front+back)/2;
  const slab=5.64,ceiling=11.97;
  // Wraparound aluminium fascia, soffit joints and recessed lamps.
  for(const y of [slab,12.29]){
   box(mid,y,cz,width+.18,.655,depth+.18,alu);
   box(mid,y-.319,cz,width+.21,.046,depth+.21,ink);
   for(let i=0;i<18;i++)box(left+i*width/17,y,front+.101,.018,.637,.016,'#566471');
  }
  for(let i=0;i<17;i++)box(left+i*width/16,5.286,cz,.022,.024,depth,alu);
  for(let z of [1.92,-.44,-3.11,-5.72,-8.2])for(let x of [-8,-3,2,7,9.41,12.75]){
   box(x,5.261,z,.256,.054,.256,'#141d27',drum);
   box(x,5.231,z,.157,.018,.157,light,drum)
  }
  // Separate, paired steel blades flank each tall sheet. Timber sunscreens
  // have line-of-sight gaps, including at the return around the left corner.
  const span=width/8;
  for(let i=0;i<=8;i++)for(let f of [-1,1]){
   const x=left+i*span+f*.408;if(x<left||x>right)continue;
   box(x,8.946,2.389,.104,6.04,.588,ink);
   box(x-.029,8.946,2.694,.034,6.04,.037,'#9babb6');
   for(let y of [7.47,10.47])box(x, y,2.71,.114,.081,.052,alu)
  }
  for(let x of [left,right]){
   for(let i=0;i<=5;i++){
    const z=back+i*depth/5;
    box(x,8.95,z,.332,6.055,.142,ink);
    box(x,8.95,z-.057,.345,6.055,.03,alu);
   }
   for(let j=0;j<6;j++)box(x,10.077+j*.196,cz,.107,.082,depth,bronze)
  }
  for(let i=0;i<6;i++)box(mid,10.077+i*.196,2.44,width,.078,.115,i%2?'#976e46':'#ad8357');
  for(let j=0;j<24;j++)box(left-.05,6.068+j*.218,-6.79,.132,.135,5.167,wood);
  // The original roof and glass stay behind this shallow interior.
  for(let x of [-6.044,-2.89,1.997,4.389,9.951,12.246]){
   box(x,10.767,1.356,.028,2.103,.026,ink);
   box(x,9.683,1.356,.334,.207,.334,bronze,hood);
   box(x,9.552,1.356,.22,.091,.22,light,drum)
  }
  box(-.04,8.94,.452,16.47,6.01,.107,'#414b4f');
  for(let i=0;i<9;i++){
   const x=-7.56+i*1.776;
   box(x,8.99,.54,1.69,5.868,.07,['#58686c','#718586','#53696b'][i%3]);
   box(x,8.2,.604,1.62,2.72,.067,i%3?'#86958c':'#687c7c');
   box(x,10.057,.651,1.73,.063,.092,ink)
  }
  box(8.38,8.95,-3.9,.19,6.09,9.147,'#ded7c6');
  box(-8.36,8.95,-3.9,.18,6.04,9.14,'#76614c');
  box(mid,8.95,back+.15,width,6.02,.11,'#637677');
  for(let j=0;j<14;j++)box(left+j*width/13,8.943,back-.008,.102,6.015,.269,ink);
  box(mid,11.88,cz,width,.176,depth,'#d0c6b0');
  for(const x of [-7,-3.1,.8,4.7,8.96,12.12]){
   box(x,11.603,cz,.104,.116,depth,'#ecd6a3');
   for(let z of [1.47,-2.87,-6.93]){
    box(x,11.502,z,.204,.24,.204,cream,drum);
    box(x,11.365,z,.179,.05,.179,light,drum)
   }
  }
  for(let x of [-7.27,-.45,6.55,11.33]){
   box(x,8.93,1.04,.37,6.057,.37,cream,drum);
   box(x,11.682,1.04,.545,.211,.545,steel,drum)
  }
  function chair(x,z,y,shade){
   box(x,y+.482,z,.546,.109,.557,shade);
   box(x,y+.772,z-.238,.54,.569,.099,shade);
   for(const u of [-.224,.224])for(const t of [-.21,.21])box(x+u,y+.228,z+t,.037,.477,.037,ink)
  }
  for(const x of [-5.82,-2.44,1.34,4.55,10.03,12.292]){
   box(x,6.803,1.681,1.69,.104,.693,'#ae7d50');
   for(const f of [-1,1]){box(x+f*.72,6.36,1.681,.081,.85,.463,ink);chair(x+f*.39,1.095,5.967,f<0?'#7a4c41':ink)}
  }
  for(const z of [-1.41,-4.47,-7.54]){
   box(11.54,6.79,z,2.27,.128,.946,wood);
   for(const u of [-.83,.83]){box(11.54+u,6.38,z,.086,.805,.734,ink);chair(11.54+u,z-.89,5.971,ink)}
  }
  // A low interior glass guard and slender handrail behind the glazing.
  for(let i=0;i<=16;i++)box(left+width*i/16,6.624,1.987,.033,1.315,.04,steel);
  box(mid,7.276,1.987,width,.046,.042,steel);
  box(mid,11.23,2.056,width,.059,.051,ink);
  // Separate dimensional letters on the shopfront and circular gold seal.
  plate(1.73,4.331,1.548,10.22,.91,'CAFFÈ PASCUCCI',ink,light,'outline');
  plate(8.038,8.68,2.743,1.864,1.864,'PASCUCCI',ink,light,'seal');
  for(let x of [-3.19,.05,3.41,6.714])box(x,4.995,1.52,.026,.628,.026,steel);
  function brick(x,w){
   box(x,2.63,.392,w,5.321,.852,'#845242');
   for(let i=0;i<31;i++){
    box(x,.15+i*.166,.826,w,.016,.023,'#c29c83');
    for(let u=.12+i%2*.217;u<w;u+=.438)box(x+u-w/2,.231+i*.166,.825,.018,.157,.026,'#b7967f')
   }
  }
  brick(-6.31,3.493);
  {
   const x=-8.224;
   box(x,2.63,-4.22,.475,5.315,9.13,'#805243');
   for(let i=0;i<30;i++)box(x, .15+i*.17,-4.22,.495,.015,9.13,'#c29579');
   for(let z of [-2.39,-5.62])box(x,2.855,z,.514,4.676,.708,ink);
  }
  // Return glazing, separate outer jambs and recessed lighting at the entrance.
  box(8.435,2.632,-3.765,.112,5.262,10.036,'#354247');
  for(let j=0;j<7;j++){
   const z=.542-j*1.437;
   box(8.509,2.635,z,.046,4.938,1.331,j%2?'#486269':'#586c6c');
   box(8.551,3.112,z,.062,.055,1.427,light);
   box(8.805,2.621,z+.705,.092,5.236,.074,alu);
   box(8.634,1.104,z,.236,.084,1.44,wood)
  }
  for(let y of [.121,3.209,4.826])box(8.803,y,-3.776,.091,.065,10.055,alu);
  box(8.421,2.654,1.257,.918,5.304,.146,alu);
  block(8.53,-3.74,.564,10.039,0,5.22);
  box(-4.471,2.62,1.06,.111,5.22,.612,alu);
  box(0,2.604,-8.814,16.38,5.27,.481,'#895946');
  box(1.075,2.634,.431,13.42,5.335,.145,'#524940');
  for(let i=0;i<11;i++){
   const x=-4.024+i*1.135;
   box(x,2.582,.529,1.108,4.984,.052,i%3?'#625849':'#687574');
   box(x,3.812,.563,1.117,1.21,.046,'#384141');
   box(x,2.549,.598,1.128,.075,.05,'#fac57e');
  }
  box(-2.21,.81,.701,3.413,1.46,.248,'#812f38');
  for(let y of [.726,1.1,1.495]){
   box(-2.21,y,.821,3.408,.046,.154,'#fce7be');
   for(let j=0;j<9;j++)box(-3.639+.353*j,y+.123,.816,.247,.181,.138,j%2?'#b2764c':'#f0c88b')
  }
  // Backlit menu board and warm timber shelving, seen through the front.
  box(-2.096,2.956,.695,3.789,.826,.093,'#222d33');
  for(let u of [-3.505,-2.633,-1.749,-.849]){
   for(let j=0;j<6;j++)box(u,3.229-.116*j,.768,j%2?.544:.685,.025,.023,j?'#dad9c6':'#ffca79')
  }
  for(let j=0;j<7;j++){
   const x=2.252+.853*j;
   box(x,1.853,.643,.722,1.249,.05,'#8b6248');
   for(let y of [1.571,2.009]){box(x,y,.697,.819,.048,.097,'#e2ab71');box(x-.156,y+.144,.724,.162,.234,.081,j%2?cream:ink)}
  }
  for(let x of [-4.504,-3.46,-1.41,0,1.41,3.284,5.028,6.77,8.025])box(x,2.645,1.343,.064,5.315,.103,alu);
  for(let y of [.103,3.12,4.982])box(1.76,y,1.338,12.59,.075,.117,alu);
  for(let x of [-.704,.704])box(x,1.554,1.369,1.297,2.986,.042,'#3d575d');
  for(let x of [-.163,.163])box(x,1.477,1.471,.047,1.148,.071,'#d2be92');
  box(4.866,1.215,1.016,5.992,.117,.486,wood);
  for(let x of [2.44,3.65,4.86,6.07,7.28]){
   box(x,.806,.869,.484,.104,.484,'#bc854e',drum);box(x,.407,.869,.078,.809,.078,ink)
  }
  paving(0,2.57,15.84,5.13);paving(10.971,-2.24,6.08,14.63);
  block(0,.622,16.12,1.314,0,5.25);
  for(let z of [-7.86,.403]){
   box(11.291,2.638,z,.61,5.348,.61,'#e1ddce',drum);
   block(11.291,z,.621,.621,0,5.28)
  }
  for(let z of [-6.49,-3.356,-.74])for(let x of [9.924,12.501]){
   box(x,.796,z,1.147,.078,1.147,ink,drum);
   box(x,.408,z,.102,.802,.102,ink,drum);
   for(let f of [-1,1])chair(x+f*.742,z,0,ink);
   block(x,z,2.092,1.039,0,1.066)
  }
  panes([
   [mid,8.951,2.153,width,6.003,.024],
   [left+.075,8.951,cz,.025,6.003,depth],[right-.075,8.951,cz,.025,6.003,depth],
   [1.748,2.659,1.292,12.594,5.284,.021],
   [8.744,2.635,-3.755,.032,5.281,10.117]
  ])
 });
 // The terrace is documented. Its rear placement is an estimate.
 site('111',1,7.9,({terrace,glass})=>{
  glass(0,5.963,.945,9.36,5.92,7,frame);
  terrace(0,5.979,8.89,3.42,true)
 });
 site('137-1',1,6.83,({box,glass,plate,seats,block,paving})=>{
  paving(0,2.67,13.52,5.31);
  for(const e of [-1,1])box(e*1.46,.026,2.78,.137,.015,4.92,'#ceb273');
  glass(0,0,.21,12.96,3.53,10,steel);
  glass(0,.03,.36,2.56,2.85,2,steel,true);
  for(const side of [-1,1]){
   box(side*3.92,.63,.329,5.15,.70,.058,'#698b84');
   for(const x of [2.51,6.36]){box(side*x,1.92,.74,.392,3.84,1.56,stone);block(side*x,.74,.392,1.56,0,3.84)}
   seats(side*3.63,0,3.23,true)
  }
  box(0,3.87,.83,13.55,.42,1.81,'#d0d0cb');plate(0,3.217,.418,2.40,.486,'SNUCOS','#263f46','#87b6ff')
 });
 site('28',0,11,({terrace,glass,box})=>{
  // Ray samples along the whole bay put the upstairs glazing 2.8935
  // behind the lower facade. Extend the landing to that recessed wall.
  // The original sill cap ends at 5.10; avoid burying the deck behind it.
  const inset=2.8935;
  box(0,4.955,-inset/2,10.58,.308,inset+.22,frame);
  for(let j=0;j<12;j++)box(0,5.106,-inset*(j+.5)/12,10.56,.045,inset/12-.008,j%2?'#9e7250':'#ad835f');
  glass(0,5.113,-inset+.17,10.38,4.65,8,frame);
  box(0,5.082,-.04,10.57,.094,.371,'#b4a489');
  glass(0,5.12,-inset+.312,2.36,3.42,2,steel,true);
  for(const side of [-1,1]){
   const x=side*5.27;
   for(const f of [0,.5,.957])box(x,5.68,-inset*f,.069,1.124,.089,frame);
   for(const y of [5.34,5.59,5.84,6.21])box(x,y,-inset/2,.05,.055,inset+.03,y>6?wood:steel);
   box(x,7.498,-inset+.15,.201,4.77,.42,stone)
  }
  terrace(0,5.12,10.58,2.96,false)
 });
 const xy=(a,d,n)=>[...s.origin.map((q,i)=>q+a*s.u[i]+d*s.v[i]),...n];
 site('63',8,0,({box,glass,plate})=>{
  glass(0,4.3,.216,8.7,2.68,8,steel);
  for(const side of [-1,1]){
   box(side*4.53,6.16,.199,.31,3.73,.686,stone);
   box(side*3.06,5.79,.356,.562,.836,.087,'#243e55');
   for(let i=0;i<6;i++)box(side*3.06,6.06-.103*i,.405,.416-(i%3)*.041,.032,.022,i?'#f2efe1':'#72c1cd');
  }
  box(0,8.009,.36,9.39,.206,1.56,stone);glass(0,4.3,.36,3.53,2.62,4,frame,true);
  box(0,7.47,.481,7.2,1.17,.31,charcoal);
  plate(0,7.47,.645,6.99,1.023,'SNU Commons    학생회관','#102d43','#faf2c9','led');
 },xy(-15,-5,s.v));
 site('63',9,0,({terrace,glass})=>{
  for(const x of [-5.64,5.64]){glass(x,4.3,.225,9.38,3.09,7);glass(x,4.3,.362,1.82,2.68,2,frame,true);terrace(x,4.3,9.72,2.92,false)}
 },xy(0,22,s.u.map(q=>-q)));
 const off=C.world.registerLocalBlocker('west147-furniture',(x,z,r,feet)=>{
  for(const o of obstacles){
   const X=x-o.ox,Z=z-o.oz;
   if(Math.abs(X)>26||Math.abs(Z)>26||feet>o.hi||feet<o.lo-1.82)continue;
   const u=Math.max(0,Math.abs(-o.nz*X+o.nx*Z-o.x)-o.w),v=Math.max(0,Math.abs(o.nx*X+o.nz*Z-o.z)-o.d);
   if(u*u+v*v<r*r)return true
  }
  return false
 });
 S.onDisposeObservable.addOnce(off)
}
