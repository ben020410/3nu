/* Seoul Post notice 2026-12. The mailbox and room marker are illustrated
 * wayfinding details. The two dining venues are indoors, with no shop signs. */
window.buildPost147=function(C){
 'use strict';
 const B=BABYLON,scene=C.scene;
 const solid=new B.StandardMaterial('post147-finish',scene);
 solid.specularColor=B.Color3.Black();solid.emissiveColor=new B.Color3(.17,.17,.17);
 const block=B.VertexData.CreateBox({size:1}),round=B.VertexData.CreateCylinder({height:1,diameter:1,tessellation:20});
 const dome=B.VertexData.CreateSphere({diameter:1,segments:9});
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
  function sign(name,u,y,v,w,h,paint){
   const W=name==='office'?768:192,H=Math.round(W*h/w);
   const t=new B.DynamicTexture('post147-'+name,{width:W,height:H},scene,true),ctx=t.getContext();
   ctx.scale(W/100,H/100);ctx.fillStyle='#ca1830';ctx.fillRect(0,0,100,100);
   ctx.fillStyle='#fffdf4';ctx.textBaseline='middle';ctx.textAlign='center';
   function print(text,x,y,height,maxWidth){
    ctx.save();ctx.translate(x,y);ctx.scale(H/W,1);
    ctx.font='800 '+height+'px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    ctx.fillText(text,0,1,maxWidth*W/H);ctx.restore();
   }
   // A swept-wing postal bird and envelope fold, drawn in texture space.
   function bird(x,y,w,h){
    ctx.save();ctx.translate(x,y);ctx.scale(w/100,h/100);ctx.beginPath();
    ctx.moveTo(0,8);ctx.lineTo(55,8);ctx.bezierCurveTo(73,8,63,41,87,37);
    ctx.lineTo(100,49);ctx.bezierCurveTo(76,48,80,85,43,88);ctx.lineTo(0,88);
    ctx.lineTo(23,69);ctx.lineTo(46,69);ctx.lineTo(16,48);ctx.lineTo(58,48);
    ctx.closePath();ctx.fill();ctx.restore();
   }
   paint(print,bird,ctx);
   t.update();t.anisotropicFilteringLevel=4;
   const mat=new B.StandardMaterial('post147-'+name,scene);mat.diffuseTexture=t;mat.disableLighting=true;mat.emissiveColor=B.Color3.White();
   const plane=B.MeshBuilder.CreatePlane('post147-'+name,{width:w,height:h},scene);
   plane.position.set(...pos(u,y,v));plane.rotation.y=Math.atan2(-nx,-nz);plane.material=mat;put(plane);
  }
  draw(box,sign,pos);
  const vd=new B.VertexData(),m=new B.Mesh('post147-'+id,scene);
  Object.assign(vd,{positions,indices,normals,colors});vd.applyToMesh(m);m.material=solid;put(m);
 }
 // Dure Cultural Center, existing south-west entrance, clear center bay.
 site('231168242',-225.0185,499.9145,-6.419,-3.295,(box,sign,pos)=>{
  const red='#d31a2f',deep='#97142a',steel='#bbc6c3',ink='#25343d';
  box(0,3.865,.532,4.12,.724,.193,ink);
  sign('office',0,3.865,.635,4.046,.66,(print,bird,ctx)=>{
   bird(4,22,16,55);print('우체국',39,51,61,33);
   ctx.fillRect(59,24,.35,52);print('1층 105호',79,51,36,34);
  });
  for(const k of [-1,1]){
   box(k*.736,.117,.462,1.36,.139,.045,'#74848a');
   box(k*.15,1.12,.568,.043,.67,.043,steel,round);
   for(const y of [.85,1.39])box(k*.15,y,.503,.042,.043,.126,steel);
   box(k*.735,2.43,.444,1.402,.065,.051,'#79868b');
  }
  // The paving edge changes bearing in front of the doors. Trim the last
  // course of slabs to the two observed edges in the terrain mesh.
  const joints=[5.51,5.54,5.584,5.617,5.51,5.39,5.275,5.162,5.046];
  for(let i=0;i<8;i++){
   const u=(i-3.5)*.697;
   for(let j=0;j<7;j++){
    const lo=.347+j*.672,hi=j===6?(joints[i]+joints[i+1])/2:lo+.672;
    let shape=block;
    if(j===6){
     const p=Array.from(block.positions);
     for(let k=0;k<p.length;k+=3)if(p[k+2]<0)p[k+2]-=p[k]*(joints[i+1]-joints[i])/(hi-lo);
     shape={positions:p,normals:block.normals,indices:block.indices};
    }
    box(u,.004,(lo+hi)/2,.697,.017,hi-lo,['#c9c8bd','#cecec3','#cccbbf'][(i+2*j)%3],shape);
   }
   if(i>0)box(u-.3485,.013,(.35+joints[i])/2,.012,.003,joints[i]-.35,'#b0afa8');
  }
  for(let i=1;i<=6;i++)box(0,.013,.347+i*.672,5.573,.003,.013,'#b0afa8');
  // A small freestanding red column, recessed mail slot and collection-card pocket.
  const a=2.19,v=1.19;
  box(a,.046,v,.728,.092,.67,'#858881');
  box(a,.141,v,.564,.127,.519,ink);
  box(a,.595,v,.541,.808,.487,red);
  box(a,.59,v+.244,.459,.692,.014,deep);
  box(a,.59,v+.254,.436,.666,.011,red);
  box(a+.17,.785,v+.268,.038,.042,.022,steel,round);
  box(a,.97,v,.59,.058,.537,deep);
  box(a,1.104,v,.59,.226,.524,red);
  box(a,1.134,v+.265,.489,.115,.017,ink);
  box(a,1.077,v+.29,.483,.018,.064,steel);
  box(a,1.22,v+.031,.643,.071,.626,deep);
  box(a,1.275,v+.031,.647,.08,.622,red);
  box(a,1.301,v+.031,.644,.32,.617,red,dome);
  sign('mail',a,.679,v+.265,.341,.367,(print,bird)=>{
   bird(16,4,68,41);print('우체통',50,61,25,86);print('POST',50,86,17,71);
  });
  box(a,.38,v+.268,.293,.128,.012,steel);
  for(const k of [-1,1]){
   box(a+k*.069,.38,v+.276,.13,.106,.007,'#f3edda');
   for(let i=0;i<3;i++)box(a+k*.069,.407-i*.025,v+.281,.103,.008,.005,i?'#67717a':deep);
  }
  const [x,y,z]=pos(a,0,v);
  scene.onDisposeObservable.addOnce(C.world.registerLocalBlocker('post147-mailbox',(px,pz,r,feet)=>{
   if(Math.abs(px-x)>r+.54||Math.abs(pz-z)>r+.54||feet>y+1.46||feet<y-1.8)return false;
   const u=.4566683*(px-x)-.889637*(pz-z),d=-.889637*(px-x)-.4566683*(pz-z);
   return Math.hypot(Math.max(Math.abs(u)-.32,0),Math.max(Math.abs(d-.03)-.31,0))<r;
  }));
 });
 // KIRA west terrace photos 03, 06 and 07. Keep the 2.4 m passage open.
 site('430289534',63.8,-888.2,-1,0,(put,sign,pos)=>{
  const box=(u,y,...p)=>put(u,7.62+y,...p),dark='#213037',steel='#829193';
  box(0,2.431,.591,2.53,.164,1.25,dark);
  box(0,2.34,.579,2.44,.022,1.19,'#986b47');
  for(let i=0;i<10;i++)box(0,2.326,.056+i*.116,2.45,.012,.015,'#5f4634');
  for(const k of [-1,1]){
   box(k*1.221,1.178,.041,.109,2.356,.121,dark);
   box(k*1.221,1.161,.107,.032,2.318,.014,steel);
   box(k*2.301,.091,.028,2.105,.125,.082,dark);
   box(k*2.301,.161,.055,2.105,.018,.057,steel);
  }
  for(const v of [-.62,.62]){
   box(0,.008,v,1.884,.017,1.053,dark);
   box(0,.018,v,1.812,.009,.98,'#818783');
   for(let i=-4;i<=4;i++)box(0,.024,v+i*.104,1.786,.003,.012,'#737c77');
  }
  // The glazed leaves in the published view bear white lettering. Their
  // travel follows the player distance, so no timing or collision gate is needed.
  const t=new B.DynamicTexture('post147-door',{width:256,height:512},scene,true),ctx=t.getContext();
  const shade=ctx.createLinearGradient(0,0,0,512);
  shade.addColorStop(0,'rgba(28,58,68,.68)');shade.addColorStop(.46,'rgba(63,94,101,.51)');shade.addColorStop(1,'rgba(50,86,93,.34)');
  ctx.fillStyle=shade;ctx.fillRect(0,0,256,512);
  ctx.lineWidth=7;ctx.strokeStyle='#34434a';ctx.strokeRect(3,3,250,506);
  ctx.fillStyle='rgba(204,234,239,.109)';ctx.beginPath();ctx.moveTo(0,170);ctx.lineTo(256,48);ctx.lineTo(256,178);ctx.lineTo(0,296);ctx.fill();
  ctx.fillStyle='#f6f7ed';ctx.textAlign='center';ctx.font='bold 24px "Apple SD Gothic Neo",sans-serif';ctx.fillText('유회진학술정보관',128,248,198);
  ctx.fillRect(7,258,242,3);
  t.hasAlpha=true;t.update();t.anisotropicFilteringLevel=4;
  const glass=new B.StandardMaterial('post147-clear',scene);
  glass.diffuseTexture=t;glass.useAlphaFromDiffuseTexture=true;glass.backFaceCulling=false;glass.disableLighting=true;glass.emissiveColor=B.Color3.White();
  const leaves=[-1,1].map(k=>{
   const m=B.MeshBuilder.CreatePlane('post147-leaf'+k,{width:1.18,height:2.277},scene);
   m.position.set(...pos(k*.59,7.62+1.174,.091));m.rotation.y=Math.PI/2;
   m.material=glass;m.isPickable=false;m.metadata={facilityId:'430289534',renderRole99:'building'};
   C.viewDistance98?.register?.(m,'building');return m;
  });
  const [x,y,z]=pos(0,7.62,.091);
  let last=0;
  scene.onBeforeRenderObservable.add(()=>{
   const p=C.player.position,dx=Math.abs(p.x-x);
   if(!last&&dx>4.3)return;
   const d=Math.max(dx,Math.abs(p.z-z),Math.abs(p.y-y-.95));
   const a=Math.max(0,Math.min(1,(4.3-d)/2.25));
   if(a===last)return;
   last=a;
   const offset=.59+1.239*a*a*(3-2*a);
   leaves[0].position.z=z+offset;leaves[1].position.z=z-offset;
  });
  for(const [v,d,c] of [[2.339,1.06,'#b47c66'],[2.951,.16,'#d4c9af'],[3.602,1.136,'#b47c66']]){
   box(-4.2,.003,v,29.94,.008,d,c);
  }
 });
 // 500, corridor window divisions only. Existing glazing is 11 bays wide.
 site('297047750',-295.88,114.509,34.002,-8.59,(box)=>{
  const span=Math.hypot(34.002,8.59);
  for(const h of [.17,1.118,2.257,3.395,4.536]){
   box(0,h,.144,span-.128,.073,.138,'#879ea4');
   box(0,h+.025,.214,span-.128,.032,.025,'#c5cecb');
  }
 });
};
