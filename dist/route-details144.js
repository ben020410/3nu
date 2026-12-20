/* 3NU outdoor route. Photo references: Haeahn prjctSeq 2850, SNU People 70/10.
 * All dimensions follow the installed 3NU structures; details are estimates. */
(() => {
 'use strict';
 function basin(B,scene,nav){
  if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('bake119')==='1')return;
  const fallback=scene.getMaterialByName('ground-gateWater44');
  const skin=scene.getMeshByName('gate-steel-skin');
  if(!fallback||!skin||!B.ShaderMaterial)return;
  const {center:[x,z],plaza12:{angle}}=nav.gate,axis=Math.cos(angle),side=Math.sin(angle);
  // A one-time silhouette generated from the actual steel skin, never a
  // second rendering of the campus. Reflect its plane in the existing water.
  const mask=new B.DynamicTexture('route144-gate-outline',256,scene,true);
  const c=mask.getContext(),vertices=skin.getVerticesData(B.VertexBuffer.PositionKind);
  c.fillStyle='#000';c.fillRect(0,0,256,256);c.fillStyle='#fff';c.beginPath();
  for(let i=0;i<vertices.length/2;i+=3){
   const u=(vertices[i]-x)*axis+(vertices[i+2]-z)*side;
   const px=128+u*8,py=256-(vertices[i+1]-88.65926)*10;
   if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
  }
  c.closePath();c.fill();mask.update(true);mask.wrapV=mask.wrapU=B.Texture.CLAMP_ADDRESSMODE;
  const vertexSource='precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 pos;void main(){pos=position;gl_Position=worldViewProjection*vec4(position,1.);}';
  const fragmentSource=`precision highp float;
   varying vec3 pos;
   uniform sampler2D emblem;
   uniform vec3 eye;
   uniform vec4 frame;
   uniform float time;
   vec2 local(vec2 v){return vec2(dot(v,frame.zw),dot(v,vec2(-frame.w,frame.z)));}
   void main(){
    vec2 a=local(pos.xz-frame.xy),dir=local(pos.xz-eye.xz);
    float rise=max(.025,eye.y-pos.y);
    float shallow=1.-rise/max(.025,length(vec3(dir,rise)));
    float phase=a.y*14.5+sin(a.x*2.3+time*.69)*1.4;
    float wave=sin(phase+time*1.63)*.56+sin(a.y*31.-a.x*3.8-time*1.77)*.28+sin(a.y*8.3+a.x*2.5-time*1.1)*.16;
    float dist=-a.y/min(-.1,dir.y);
    vec2 uv=(a.x+dir.x*dist)*vec2(.03125,0.)+vec2(.5,rise*dist*.0390625);
    uv+=vec2(.002,.007)*wave;
    float arch=texture2D(emblem,uv).r*step(dir.y,-.1);
    float rim=min(a.y-24.,(43.-a.y)*.28947-abs(a.x));
    float tier=smoothstep(30.05,30.15,a.y)+smoothstep(36.15,36.25,a.y);
    vec3 water=mix(vec3(.115,.194,.22),vec3(.425,.56,.625),shallow*.93)+tier*.013;
    water=mix(water,vec3(.81,.85,.84),arch*.84);
    water+=.023*wave+.009*sin(a.x*10.7+a.y*9.2);
    gl_FragColor=vec4(water*(.68+.32*smoothstep(.0,.21,rim)),1.);
   }`;
  const mat=new B.ShaderMaterial('route144-reflecting-basin',scene,{vertexSource,fragmentSource},{attributes:['position'],uniforms:['worldViewProjection','eye','frame','time'],samplers:['emblem']});
  mat.setVector4('frame',new B.Vector4(x,z,axis,side));mat.setTexture('emblem',mask);mat.backFaceCulling=false;
  let revision=-1,failed=false,seconds=0;
  mat.onError=()=>{failed=true;for(const m of scene.meshes)if(m.material===mat)m.material=fallback};
  function update(){
   if(failed)return;
   const eye=scene.activeCamera?.position;if(!eye)return;
   const id=scene.metadata?.residency123?.geometryRevision()??0;
   if(revision!==id){
    revision=id;
    for(const m of scene.meshes)if(m.material===fallback&&m.name.endsWith('-gateWater44'))m.material=mat;
   }
   if((eye.x-x)**2+(eye.z-z)**2>270**2)return;
   seconds+=Math.min(scene.getEngine().getDeltaTime(),64)*.001;
   mat.setFloat('time',seconds);mat.setVector3('eye',eye);
  }
  update();
  const watch=scene.onBeforeRenderObservable.add(update);
  scene.onDisposeObservable.addOnce(()=>scene.onBeforeRenderObservable.remove(watch));
 }
 // One vertex-colour draw per shelter. Work in the selected visual's own local
 // frame so a compact fallback follows its actual footprint on sloping sites.
 function fixtureBatch(B,scene,material,name,parent,group){
  const v=new B.VertexData(),cube=B.VertexData.CreateBox({size:1});v.positions=[];v.normals=[];v.indices=[];v.colors=[];
  function box(x,y,z,w,h,d,col,angle=0){
   const c=Math.cos(angle),s=Math.sin(angle),base=v.positions.length/3,p=cube.positions,n=cube.normals;
   for(let i=0;i<p.length;i+=3){
    const dx=p[i]*w,dz=p[i+2]*d;
    v.positions.push(x+c*dx-s*dz,y+p[i+1]*h,z+s*dx+c*dz);
    v.normals.push(c*n[i]-s*n[i+2],n[i+1],s*n[i]+c*n[i+2]);
    v.colors.push(...col,1);
   }
   for(const t of cube.indices)v.indices.push(base+t);
  }
  function tube(start,end,r,c,rEnd=r,n=8){
   const p=B.Vector3.FromArray(start),q=B.Vector3.FromArray(end),axis=q.subtract(p).normalize();
   const u=B.Vector3.Cross(axis,Math.abs(axis.y)>.9?B.Axis.X:B.Axis.Y).normalize(),b=B.Vector3.Cross(axis,u);
   const base=v.positions.length/3;
   for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,d=u.scale(Math.cos(a)).add(b.scale(Math.sin(a)));
    v.positions.push(...p.add(d.scale(r)).asArray(),...q.add(d.scale(rEnd)).asArray());
    v.colors.push(...c,1,...c,1);v.normals.push(...d.asArray(),...d.asArray());
    const j=base+i*2,k=base+(i+1)%n*2;
    v.indices.push(j,j+1,k,k,j+1,k+1);
   }
   for(let i=1;i<n-1;i++)v.indices.push(base,base+2*i,base+2*i+2,base+1,base+2*i+3,base+2*i+1);
  }
  function finish(){
   if(!v.positions.length)return;
   const m=new B.Mesh('route144-'+name,scene);v.applyToMesh(m);m.material=material;m.isPickable=false;
   if(parent)m.parent=parent;
   m.metadata={renderGroup99:group};m.computeWorldMatrix(true);m.freezeWorldMatrix();
   return m;
  }
  return {box,tube,finish};
 }
 function shelters(B,scene,material){
  const specs={large:[8,3,3,2.35],standard:[4.8,2.4,2.8,2.6],compact:[2.8,1.65,2.7,1.9],poleOnly:[.6,.24,2.9,0]};
  const steel=[.19,.27,.33],navy=[.105,.175,.265],seal=[.40,.49,.53],frost=[.82,.88,.86],wood=[.36,.23,.14];
  for(const root of scene.transformNodes){
   if(!/^shuttle-stop-S\d\d$/.test(root.name))continue;
   const variant=root.getChildMeshes().find(m=>m.name.includes('.stop:'))?.name.split('.stop:')[1].split(':')[0];
   if(!specs[variant])continue;
   const [w,d,h,l]=specs[variant],{box,finish}=fixtureBatch(B,scene,material,root.name,root,root.name);
   if(l){
    const rear=-d/2+.11;
    // Individual glass panes, narrow frit and continuous retainers.
    const panels=variant==='large'?5:3;
    for(let i=1;i<panels;i++){
     const x=(w-.34)*(i/panels-.5);
     box(Math.sign(x)*Math.max(Math.abs(x),variant==='large'?1.005:.655),h/2,rear,.047,h-.36,.045,steel);
    }
    for(const [y,thick,colour] of [[.18,.075,steel],[1.17,.042,frost],[h-.18,.06,steel]]){
     box(0,y,rear,w-.20,thick,.042,colour);
     for(const k of [-1,1])box(k*(w/2-.1),y,-.1,.042,thick,d-.48,colour);
    }
    for(const k of [-1,1]){
     box(k*(w/2-.1),h/2,d/2-.34,.053,h-.36,.045,steel);
     box(k*(w/2-.1),1.15,d/2-.22,.04,.04,.25,steel);
     box(k*(w/2-.1),.18,d/2-.22,.046,.065,.25,steel);
    }
    for(const x of (variant==='large'?[-2.05,2.05]:[0])){
     const z=-d/2+.6;
     for(const k of [-1,1]){
      box(x+k*(l/2-.22),.66,z-.246,.071,.52,.082,steel);
      box(x+k*(l/2-.22),.45,z-.16,.071,.065,.26,steel);
     }
     for(const y of [.733,.849])box(x,y,z-.181,l-.025,.011,.005,wood);
     for(const dz of [-.078,.078])box(x,.531,z+dz,l-.025,.004,.011,wood);
    }
    // The old timetable sits just in front of the glass. Frame rather than replace its lettering.
    const mw=variant==='large'?1.9:1.2;
    for(const k of [-1,1]){
     box(k*(mw/2+.018),1.7,rear+.038,.035,.548,.045,steel);
     box(0,1.7+k*.257,rear+.038,mw,.034,.045,steel);
    }
    box(0,h+.035,d/2+.096,w+.24,.042,.02,seal);
    box(0,h-.1,d/2-.2,w-.48,.026,.095,[.99,.97,.86]);
   }
   const px=l?w/2+.45:0;
   box(px,2.49,.056,.616,.857,.039,navy);
   box(px,2.156,.169,.578,.058,.015,navy);
   box(px,1.994,.12,.104,.087,.105,seal);
   finish();
  }
 }
 // SNU aerial 132067 and campus facility 234. Use the same field frame as
 // campus-facilities.js. The existing two pieces of turf keep their triangles.
 function pitchFrame(nav){
  const p=nav.facilities?.find(f=>f.kind==='stadium')?.pitch;
  if(!p?.length)return null;
  let x=0,z=0,a=0,b=0,length=0;
  p.forEach(([px,pz],i)=>{
   x+=px/p.length;z+=pz/p.length;
   const [qx,qz]=p[(i+1)%p.length],l=Math.hypot(qx-px,qz-pz);
   if(l>length){length=l;a=(qx-px)/l;b=(qz-pz)/l;}
  });
  const extent=(u,v)=>{const t=p.map(q=>q[0]*u+q[1]*v);return Math.max(...t)-Math.min(...t)};
  if(extent(a,b)<extent(-b,a))[a,b]=[-b,a];
  if(extent(a,b)<109||extent(-b,a)<72)return null;
  return {x,z,a,b};
 }
 function lawn(B,scene,f){
  const old=scene.getMaterialByName('ground-turf');
  if(!old)return;
  const t=new B.DynamicTexture('route144-105x68',{width:1024,height:512},scene,true),g=t.getContext();
  g.scale(1024/105,512/68);g.translate(52.5,34);
  for(let i=0;i<18;i++){
   g.fillStyle=i%2?'#417a4b':'#386940';
   g.fillRect(-52.5+i*105/18-.04,-34,105/18+.08,68);
  }
  g.strokeStyle='#e7ead4';g.fillStyle='#e7ead4';g.lineJoin='round';g.lineWidth=.145;
  g.strokeRect(-52.44,-33.94,104.88,67.88);
  g.beginPath();g.moveTo(0,-34);g.lineTo(0,34);g.stroke();
  g.beginPath();g.arc(0,0,9.15,0,Math.PI*2);g.stroke();
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1);g.translate(-52.5,0);
   g.strokeRect(0,-20,16.5,40);g.strokeRect(0,-9.16,5.5,18.32);
   g.beginPath();g.arc(11,0,.19,0,Math.PI*2);g.fill();
   const cut=Math.acos(5.5/9.15);
   g.beginPath();g.arc(11,0,9.15,-cut,cut);g.stroke();
   for(const z of [-34,34]){g.beginPath();g.arc(0,z,1,0,Math.PI*2);g.stroke();}
   g.restore();
  }
  t.update();t.wrapU=t.wrapV=B.Texture.CLAMP_ADDRESSMODE;t.anisotropicFilteringLevel=8;
  const turf=new B.StandardMaterial('route144-stadium-turf',scene);turf.diffuseTexture=t;turf.specularColor=B.Color3.Black();
  const apply=m=>{
   if(m.material!==old||!m.name.endsWith('-turf'))return;
   const p=m.getVerticesData('position');if(!p)return;
   const uv=new Float32Array(p.length*2/3);
   for(let i=0,j=0;i<p.length;i+=3){
    const dx=p[i]-f.x,dz=p[i+2]-f.z,u=(dx*f.a+dz*f.b)/105+.5,v=(-dx*f.b+dz*f.a)/68+.5;
    if(u<-.0001||u>1.0001||v<-.0001||v>1.0001)return;
    uv[j++]=u;uv[j++]=v;
   }
   m.setVerticesData('uv',uv,false,2);m.material=turf;
  };
  let last=-1;
  function bind(){
   const revision=scene.metadata?.residency123?.geometryRevision()??0;
   if(last===revision)return;
   last=revision;scene.meshes.forEach(apply);
  }
  bind();const watch=scene.onBeforeRenderObservable.add(bind);
  scene.onDisposeObservable.addOnce(()=>scene.onBeforeRenderObservable.remove(watch));
 }
 function stadium(B,scene,world,nav,material){
  if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('bake119')==='1')return;
  const f=pitchFrame(nav);if(!f)return;
  lawn(B,scene,f);
  const root=new B.TransformNode('route144-stadium',scene);
  root.position.set(f.x,world.floorAt(f.x,f.z),f.z);root.rotation.y=-Math.atan2(f.b,f.a);
  const {box,finish}=fixtureBatch(B,scene,material,'goal-frames',root,'route144-goals'),paint=[.92,.92,.88];
  const v=new B.VertexData();v.positions=[];v.indices=[];v.uvs=[];v.normals=[];
  function net(a,b,c,d,l,w){
   const i=v.positions.length/3;
   v.positions.push(...a,...b,...c,...d);v.uvs.push(0,0,l,0,l,w,0,w);
   v.indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  for(const side of [-1,1]){
   const x=side*52.5,r=x+side*1.75;
   for(const k of [-1,1]){
    const z=k*3.66;
    box((x+r)/2,2.43,z,1.75,.068,.067,paint);
    box((x+r)/2,.049,z,1.75,.08,.068,paint);
    box(r,1.225,z,.067,2.45,.067,paint);
    net([x,.045,z],[r,.045,z],[r,2.43,z],[x,2.43,z],9,12);
   }
   box(r,2.43,0,.067,.067,7.32,paint);box(r,.045,0,.067,.07,7.32,paint);
   net([r,.045,-3.66],[r,.045,3.66],[r,2.43,3.66],[r,2.43,-3.66],36,12);
   net([x,2.43,-3.66],[x,2.43,3.66],[r,2.43,3.66],[r,2.43,-3.66],36,9);
  }
  finish();
  B.VertexData.ComputeNormals(v.positions,v.indices,v.normals);
  const mesh=new B.Mesh('route144-goal-net',scene),tex=new B.DynamicTexture('route144-thread',32,scene,true),g=tex.getContext();
  g.clearRect(0,0,32,32);g.fillStyle='white';g.fillRect(0,0,2,32);g.fillRect(0,0,32,2);tex.update();tex.hasAlpha=true;tex.wrapU=tex.wrapV=B.Texture.WRAP_ADDRESSMODE;
  const netting=new B.StandardMaterial('route144-netting',scene);
  netting.opacityTexture=tex;netting.alpha=.79;netting.disableLighting=true;netting.emissiveColor=new B.Color3(.91,.94,.89);netting.backFaceCulling=false;
  v.applyToMesh(mesh);mesh.parent=root;mesh.material=netting;mesh.isPickable=false;mesh.metadata={renderGroup99:'route144-goals'};mesh.freezeWorldMatrix();
 }
 // Facility 168: rolled front fascia, paired suspended cabinets and canopy
 // attachments. The model's fit frame uses depth away from the infield.
 function tribune(B,scene,nav,material){
  const g=nav.landmark44?.models?.find(m=>m.number==='149')?.fit;
  const f=pitchFrame(nav);
  if(!g||!f)return;
  const silver=[.825,.854,.85],steel=[.42,.49,.52],edge=[.63,.67,.675],dark=[.16,.19,.205],grille=[.085,.10,.12];
  const root=new B.TransformNode('route144-tribune',scene);
  root.position.set(g.origin[0],g.datum,g.origin[1]);root.rotation.y=-Math.atan2(g.u[1],g.u[0]);
  const {box,tube,finish}=fixtureBatch(B,scene,material,'grandstand-detail',root,'route144-149');
  const a=8.832,b=35.33;
  tube([a,11.26,-2.625],[b,11.26,-2.625],.455,silver,.455,16);
  for(let i=1;i<26;i++){
   const x=a+(b-a)*i/26;
   tube([x-.014,11.26,-2.625],[x+.014,11.26,-2.625],.466,steel,.466,16);
   box(x,11.71,-6.6,.023,.025,7.55,edge);
  }
  for(const x of [13.64,17.9,22.08,26.26,30.52])box(x,10.69,-2.84,.09,.336,.158,steel);
  for(const x of [11.11,33.05]){
   for(const k of [-1,1]){
    box(x+k*.823,10.62,-3.16,.073,.439,.076,steel);
    box(x+k*.464,9.94,-3.16,.907,1.087,.795,dark);
    box(x+k*.464,9.94,-2.75,.776,.912,.037,grille);
    box(x+k*.464,10.173,-2.723,.737,.022,.023,steel);
   }
   box(x,10.5,-3.16,1.994,.103,.82,edge);
  }
  finish();
  // A ~4 mm gap behind the old lettering shimmered obliquely at street level.
  const sign=scene.getMeshByName('grandstand-clock-crest44');
  if(sign){
   sign.position.x-=g.v[0]*.041;sign.position.z-=g.v[1]*.041;sign.computeWorldMatrix(true);
  }
  // Four light banks observed in SNU's aerial. Keep bases on the apron outside
  // the nine existing lane polylines. No additional lights or realtime shadows.
  const field=new B.TransformNode('route144-track',scene);field.position.set(f.x,g.datum,f.z);
  field.rotation.y=-Math.atan2(f.b,f.a);
  const m=fixtureBatch(B,scene,material,'stadium-floodlights',field,'route144-floodlights');
  for(const [x,z] of [[49,51],[-49,51],[51,-51],[-51,-51]]){
   const yaw=Math.atan2(x,-z),c=Math.cos(yaw),s=Math.sin(yaw);
   const pt=(u,y,d)=>[x+c*u-s*d,y,z+s*u+c*d];
   const bar=(u,y,d,l,h,w,colour)=>m.box(...pt(u,y,d),l,h,w,colour,yaw);
   m.tube([x,-.08,z],[x,17.3,z],.22,steel,.11,10);
   m.tube([x,0,z],[x,.53,z],.32,edge,.295,10);
   for(const y of [6.7,12.45,16.45])m.tube([x,y,z],[x,y+.064,z],.209,dark,.209,10);
   for(const y of [16.63,17.48,18.33])bar(0,y,0,3.56,.064,.062,steel);
   for(const u of [-1.73,-.88,0,.88,1.73])bar(u,17.48,0,.06,1.7,.069,steel);
   for(const u of [-1.30,-.435,.435,1.30])for(const y of [17.065,17.89]){
    m.tube(pt(u,y+.16,-.27),pt(u,y-.07,.285),.159,steel,.315,8);
    m.tube(pt(u,y-.07,.285),pt(u,y-.085,.322),.266,[.86,.897,.879],.262,8);
   }
  }
  m.finish();
 }
 function create(B,scene,world,data,nav){
  if(scene._routeDetails144)return;
  scene._routeDetails144=true;
  basin(B,scene,nav);
  const material=new B.StandardMaterial('route144-fixtures',scene);
  material.specularColor=new B.Color3(.055,.065,.078);
  shelters(B,scene,material);
  stadium(B,scene,world,nav,material);
  tribune(B,scene,nav,material);
 }
 window.RouteDetails144={create};
})();
