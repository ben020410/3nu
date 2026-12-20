/* F06: West-facing engineering spillway after SNU Walk and the April 2021 field views, approximate dimensions. Shared ground partition, no overlay or grade change. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Waterfall73=api;})(this,()=>{
// Model axes for the stone face: +v leads upstream, +u points towards building 105.
// The shared, prepartitioned pool and drainage line are left unchanged.
const cs=.97618706018,sn=.21693045782,ox=101.38,oz=-588.16;
const local=(x,y,z)=>[(x-ox)*cs-(z-oz)*sn,y,(x-ox)*sn+(z-oz)*cs];
const worldPoint=([v,y,u])=>[ox+v*cs+u*sn,y,oz+u*cs-v*sn];
const columns=[[-10.7,-.2,-6.1],[-9.2,1.68,-4.9],[-8,3.65,-2.8],[-6.8,5.38,-1.42],[-5.55,6.95,-.7],[-3.84,7.59,-.34],[-2.2,8.04,-.16],[0,8.4,0],[2.37,8.13,-.04],[4.7,7.48,-.37],[6.22,6.04,-1.41],[7.47,4.2,-2.7],[8.71,2.62,-3.9],[10.32,-.15,-5.28]];
function wallAt(u) {
  const a=columns[Math.max(0,columns.findIndex(p=>p[0]>=u)-1)],b=columns[columns.indexOf(a)+1];
  if(u<columns[0][0]||u>columns[columns.length-1][0])return {h:0,toe:0};
  const t=(u-a[0])/(b[0]-a[0]);return{h:a[1]+(b[1]-a[1])*t,toe:a[2]+(b[2]-a[2])*t};
}
const front=(u,y)=>wallAt(u).toe+Math.max(0,y)*.46;
const back=(u)=>13.03-.092*u*u;
const replacements=[[109,-605.5,7.1],[97.4,-579.62,7.87],[101.76,-579.94,8.42],[91.5,-595.71,7.66],[82.7,-576.5,7.4],[70.4,-590.54,6.2],[58.7,-584.75,5.6],[76.9,-595.1,6.36],[114.92,-586.08,7.98],[111.1,-599.7,8.08],[106.25,-581.36,10.21],[109,-582.09,9.48],[110.62,-597.94,9.94],[99.25,-597.26,8.85]];
const spec={outerExisting:[[62.757,-593.046],[78.211,-599.692],[100.479,-602.742],[104.076,-600.594],[107.124,-597.176],[108.388,-592.69],[113.23,-586.757],[110.721,-581.369],[109.104,-579.031],[104.076,-577.962],[96.892,-581.547],[92.217,-579.933],[80.368,-582.092],[51.525,-583.996],[51.737,-589.306]], pool:{center:[99.3,-587.2],radii:[7.2,4.4]},channel:[[92.8,-588.4],[84,-589.4],[75,-588.2],[65,-587.8],[52,-587.2]],channelWidth:2.4,falls:[{id:'spillway',width:1.73,points:[[3.94,8.39,0],[3.34,8.24,0],[2.58,7.34,.025],[1.86,5.9,.052],[1.54,5.42,.12],[1.35,4.92,.19],[1.27,4.54,.18],[.81,3.42,.18],[.18,2.31,.08],[-.08,1.27,.15],[-.61,.03,.15]].map(worldPoint)}],treeRelocation:{affectedTrees:[{oldXZ:[102.72000122070312,-576.3099975585938],policy:'retain local relocation'}],replacements}},outer=spec.outerExisting;
function inside(x,z,p=outer){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;}
const circle=(x,z,rx,rz,n)=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*Math.PI/n),z+rz*Math.sin(i*2*Math.PI/n)]);
const waterPolys=[circle(...spec.pool.center,...spec.pool.radii,40)];for(let i=1;i<spec.channel.length;i++){const a=spec.channel[i-1],b=spec.channel[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l*1.2,nz=dx/l*1.2;waterPolys.push([[a[0]+nx,a[1]+nz],[a[0]-nx,a[1]-nz],[b[0]-nx,b[1]-nz],[b[0]+nx,b[1]+nz]]);if(i<spec.channel.length-1)waterPolys.push(circle(...b,1.2,1.2,12));}
function segment(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);}
function prepare(nav){nav.waterfall73={outer,revision:'waterfall83',waterPolys};}
function blocked(x,z,r,feet,terrain){
 if(x<48||x>117||z< -608||z> -576)return false;
 for(const p of waterPolys)if(inside(x,z,p)||p.some((a,i)=>segment(x,z,a,p[(i+1)%p.length])<r))return true;
 const y=Number.isFinite(feet)?feet-terrain(98,-590):0;
 if(x>89){
   const [v,_,u]=local(x,0,z),{h,toe}=wallAt(u);
   if(h>-.1&&Math.abs(u)<=10.58&&y<h+.18){
     const top=toe+h*.46,crest=top+1.3,edge=back(u);
     const heel=edge-(edge-crest)*Math.min(1,Math.max(0,y)/Math.max(.01,h));
     if(v>toe+.46*Math.max(0,y)-r-.3&&v<heel+r)return true;
   }
 }
 for(const [a,b,h]of replacements)if(y<h*.72&&Math.hypot(x-a,z-b)<r+.17)return true;
 for(const a of banks)if(y<a.h-.12&&Math.hypot(a.x-x,a.z-z)<a.r+r*.82)return true;
 return false;
}
function treeHit(x,z){return spec.treeRelocation.affectedTrees.some(t=>Math.hypot(x-t.oldXZ[0],z-t.oldXZ[1])<.08);}
function clip(p,a,b,positive){const out=[],d=v=>((b[0]-a[0])*(v[2]-a[1])-(b[1]-a[1])*(v[0]-a[0]))*(positive?1:-1);for(let i=0;i<p.length;i++){const A=p[i],B=p[(i+1)%p.length],da=d(A),db=d(B);if(da>=-1e-8)out.push(A);if((da>1e-8&&db< -1e-8)||(da< -1e-8&&db>1e-8)){const t=da/(da-db);out.push(A.map((v,j)=>v+t*(B[j]-v)));}}return out;}
const masks=waterPolys.map(p=>({p,b:[Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))]}));
const triangles=[[[62.757, -593.046], [78.211, -599.692], [100.479, -602.742]], [[51.737, -589.306], [62.757, -593.046], [100.479, -602.742]], [[51.737, -589.306], [100.479, -602.742], [104.076, -600.594]], [[51.737, -589.306], [104.076, -600.594], [107.124, -597.176]], [[51.737, -589.306], [107.124, -597.176], [108.388, -592.69]], [[51.737, -589.306], [108.388, -592.69], [113.23, -586.757]], [[51.737, -589.306], [113.23, -586.757], [110.721, -581.369]], [[110.721, -581.369], [109.104, -579.031], [104.076, -577.962]], [[110.721, -581.369], [104.076, -577.962], [96.892, -581.547]], [[51.737, -589.306], [110.721, -581.369], [96.892, -581.547]], [[51.737, -589.306], [96.892, -581.547], [92.217, -579.933]], [[51.737, -589.306], [92.217, -579.933], [80.368, -582.092]], [[80.368, -582.092], [51.525, -583.996], [51.737, -589.306]]];
function landPartition(pos,indices,kind){if(kind!=='grass')return[{pos,indices,kind}];let hit=false;for(let i=0;i<pos.length;i+=3)if(pos[i]>45&&pos[i]<120&&pos[i+2]>-610&&pos[i+2]<-570){hit=true;break;}if(!hit)return[{pos,indices,kind}];const groups={};function put(p,k){if(p.length<3)return;const g=groups[k]||(groups[k]={pos:[],indices:[],kind:k}),off=g.pos.length/3;g.pos.push(...p.flat());for(let i=1;i<p.length-1;i++)g.indices.push(off,off+i,off+i+1);}
for(let i=0;i<indices.length;i+=3){let fragments=[Array.from(indices.slice(i,i+3),j=>Array.from(pos.slice(j*3,j*3+3)))];for(const tri of triangles){const next=[];for(const f of fragments){let inner=f;for(let k=0;k<3;k++){if(inner.length<3)break;const outside=clip(inner,tri[k],tri[(k+1)%3],false);if(outside.length>=3)next.push(outside);inner=clip(inner,tri[k],tri[(k+1)%3],true);}if(inner.length>=3)put(inner,'planting');}fragments=next;}for(const f of fragments)put(f,kind);}return Object.values(groups);}
function waterPartition(pos,indices,kind){if(!['grass','planting','wood','lawn','water'].includes(kind))return[{pos,indices,kind}];let hit=false;for(let i=0;i<pos.length;i+=3)if(pos[i]>45&&pos[i]<120&&pos[i+2]>-610&&pos[i+2]<-570){hit=true;break;}if(!hit)return[{pos,indices,kind}];const groups={};function put(p,k){if(p.length<3)return;const g=groups[k]||(groups[k]={pos:[],indices:[],kind:k}),off=g.pos.length/3;g.pos.push(...p.flat());for(let i=1;i<p.length-1;i++)g.indices.push(off,off+i,off+i+1);}
for(let i=0;i<indices.length;i+=3){let fragments=[Array.from(indices.slice(i,i+3),j=>Array.from(pos.slice(j*3,j*3+3)))];for(const m of masks){const next=[];for(const f of fragments){const bb=[Math.min(...f.map(p=>p[0])),Math.max(...f.map(p=>p[0])),Math.min(...f.map(p=>p[2])),Math.max(...f.map(p=>p[2]))];if(bb[1]<m.b[0]||bb[0]>m.b[1]||bb[3]<m.b[2]||bb[2]>m.b[3]){next.push(f);continue;}let inner=f;for(let k=0;k<m.p.length;k++){if(inner.length<3)break;const outside=clip(inner,m.p[k],m.p[(k+1)%m.p.length],false);if(outside.length>=3)next.push(outside);inner=clip(inner,m.p[k],m.p[(k+1)%m.p.length],true);}if(inner.length>=3)put(inner,'waterfallWater73');}fragments=next;}for(const f of fragments)put(f,kind);}return Object.values(groups);}
function partition(pos,indices,kind){return landPartition(pos,indices,kind).flatMap(q=>waterPartition(q.pos,q.indices,q.kind));}
function material(B,scene){const m=new B.StandardMaterial('waterfall73-water',scene),t=new B.DynamicTexture('waterfall83-ripples',256,scene,true),c=t.getContext();c.fillStyle='#537e77';c.fillRect(0,0,256,256);for(let i=0;i<55;i++){c.strokeStyle='rgba(180,212,192,.17)';c.lineWidth=1;c.beginPath();c.ellipse(i*89%256,i*53%256,4+i%13,.6,0,0,5);c.stroke();}t.update();t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;m.diffuseTexture=t;m.specularColor=B.Color3.FromHexString('#455e59');m.specularPower=70;m.metadata={facade53:true};let time=0;const ob=scene.onBeforeRenderObservable.add(()=>{time+=Math.min(scene.getEngine().getDeltaTime(),50)/1000;t.uOffset=time*.0015;t.vOffset=time*.0007;});m.onDisposeObservable.add(()=>scene.onBeforeRenderObservable.remove(ob));return m;}
// Long, roughly coursed granite revetment and one spillway. Shapes are procedural
// and do not sample photographs. Local datum is the existing stream surface.
function sequence(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
function streamBanks(){
  const random=sequence(84221),a=[];
  const put=(x,z,r,h)=>a.push({x,z,r,h});
  for(const side of [-1,1]){
    for(let i=1;i<spec.channel.length;i++){
      const [x,z]=spec.channel[i-1],[xb,zb]=spec.channel[i],n=Math.hypot(xb-x,zb-z),dx=(xb-x)/n,dz=(zb-z)/n;
      let d=.05;while(d<n){
        const r=.32+random()*.49,off=1.16+r*.48+random()*.18;
        put(x+dx*d-dz*side*off,z+dz*d+dx*side*off,r,.2+random()*.54);d+=r*1.71+.04;
      }
    }
  }
  for(let i=0;i<38;i++){
    const t=(.5+i)*Math.PI/19,x=99.3+Math.cos(t)*7.4,z=-587.2+Math.sin(t)*4.69;
    if(x>102.8||x<94&&z< -586.77&&z> -590.3)continue;
    put(x,z,.48+.53*random(),.28+.61*random());
  }
  return a;
}
const banks=streamBanks();
function build(B,scene,world){
 const D=world.terrain(98,-590),random=sequence(144469),mix=(a,b,t)=>a+(b-a)*t;
 const v3=p=>{const [x,y,z]=worldPoint(p);return new B.Vector3(x,D+y,z)};
 const palette=new Map(),rgb=c=>{if(!palette.has(c))palette.set(c,B.Color3.FromHexString(c));return palette.get(c)};
 const solid=(name)=>{
   const positions=[],colors=[],indices=[],normals=[],uvs=[],softNormals=[];
   let soft=null;
   const softShape=(center,rx,ry,rz)=>{soft=[center,rx,ry,rz]};
   function vertex(p,c,k=1,alpha=1,uv){
     const [x,y,z]=worldPoint(p),q=rgb(c);positions.push(x,D+y,z);colors.push(q.r*k,q.g*k,q.b*k,alpha);
     if(uv)uvs.push(...uv);
     if(soft){
       const [center,rx,ry,rz]=soft;
       const nx=(p[0]-center[0])/rx,ny=(p[1]-center[1])/ry+.16,nz=(p[2]-center[2])/rz,scale=Math.hypot(nx,ny,nz)||1;
       softNormals.push((nx*cs+nz*sn)/scale,ny/scale,(nz*cs-nx*sn)/scale);
     }
   }
   function face(c,ps,out=[0,1,0],lit=1){
     const [a,b,d]=ps,A=b.map((t,i)=>t-a[i]),B=d.map((t,i)=>t-a[i]),n=positions.length/3;
     const dot=(A[1]*B[2]-B[1]*A[2])*out[0]+(A[2]*B[0]-B[2]*A[0])*out[1]+(A[0]*B[1]-B[0]*A[1])*out[2];
     if(dot>0)ps.reverse();for(const p of ps)vertex(p,c,lit);
     for(let i=1;i<ps.length-1;i++)indices.push(n,n+i,n+i+1);
   }
   function ribbon(left,right,u,v,alpha=1,color='#ffffff'){
     const n=positions.length/3;vertex(left,color,1,alpha,[u,v]);vertex(right,color,1,alpha,[1-u,v]);
     if(v>0)indices.push(n-2,n-1,n,n,n-1,n+1);
   }
   function finish(material,pickable=false){
     const m=new B.Mesh('waterfall83-'+name,scene),vd=new B.VertexData();
     if(softNormals.length===positions.length){for(const n of softNormals)normals.push(n)}else B.VertexData.ComputeNormals(positions,indices,normals);
     Object.assign(vd,{positions,colors,indices,normals});if(uvs.length)vd.uvs=uvs;
     vd.applyToMesh(m);m.material=material;m.isPickable=pickable;
     m.metadata={waterfall83:true,facilityId:'waterfall73',...(pickable?{solid15:true}:{})};
     m.freezeWorldMatrix();return m;
   }
   return {face,ribbon,finish,softShape};
 };
 const stone=solid('rock-revetment'),leaves=solid('green-bank'),flow=solid('falling-water'),spume=solid('foam');
 const rockPalette=['#9f8d74','#8b8070','#b4a38b','#766e62','#a39178','#978671','#86765f','#938b7f'];
 const green=['#527c42','#609653','#527f47','#85a851','#6f9f48','#3e783d','#427347'];
 const pick=list=>list[Math.floor(random()*list.length)],p=(v,h,u)=>[v,h,u];
 function box(v,h,u,d,y,w,c){
   const a=p(v,h,u),b=p(v,h,u+w),k=p(v,h+y,u+w),g=p(v,h+y,u),q=p(v+d,h,u),r=p(v+d,h,u+w),s=p(v+d,h+y,u+w),t=p(v+d,h+y,u);
   stone.face(c,[a,b,k,g],[-1,0,0]);stone.face(c,[q,r,s,t],[1,0,0]);stone.face(c,[a,g,t,q],[0,0,-1]);stone.face(c,[b,k,s,r],[0,0,1]);stone.face(c,[g,k,s,t]);
 }
 // Rows recede at the same batter as the collision surface. Their beveled
 // front polygons vary independently, while the continuous mortar stays behind.
 let stones=0;
 for(let i=1;i<columns.length;i++){
   const [a,y,v]=columns[i-1],[b,t,w]=columns[i];
   const low=p(v+.27,-.19,a),high=p(v+.27+y*.46,y,a),next=p(w+.27+t*.46,t,b),end=p(w+.27,-.19,b);
   stone.face('#625b4e',[low,high,next,end],[-1,.5,0]);
   const shelf=(x,h,d)=>[p(d+.27+h*.46,h,x),p(d+1.29+h*.46,h-.045,x),p(mix(d+1.29+h*.46,back(x),.48),h*.64,x),p(back(x),-.18,x)];
   const l=shelf(a,y,v),r=shelf(b,t,w);
   for(let j=0;j<3;j++)stone.face(j===0?'#7d8655':pick(['#6e874a','#768e51','#71894d']),[l[j],r[j],r[j+1],l[j+1]],[.4,1,0]);
 }
 for(let row=0;row<11;row++){
   const y=-.18+row*.773;
   for(let u=-10.55-random()*.34;u<10.4;){
     const w=.62+random()*.96,k=u+w,h=Math.min(wallAt(u+w*.54).h,y+.86+random()*.1);
     if(h-y>.29){
       const edge=front(u+w*.5,(h+y)/2),d=.03+random()*.28;
       const pt=(s,t,r=0)=>[edge+(t-.5)*(h-y)*.44-d+r,y+(h-y)*t,u+w*s];
       const A=pt(.012,.07+random()*.49),E=pt(.07+random()*.23,.72+random()*.28,random()*.09),C=pt(.63+random()*.31,.75+random()*.26,random()*.12),F=pt(.984,.27+random()*.39),G=pt(.62+random()*.29,random()*.23),K=pt(.14+random()*.27,random()*.17);
       const P=pt(-.16,.01,.55),Q=pt(.03,1.03,.54),R=pt(1.03,1,.59),S=pt(1.12,-.032,.52);
       const c=pick(rockPalette),k1=Math.abs((k+u)*.5),light=(k1<1.5?.66:k1<2.35?.88:1)*(.9+.12*random());
       stone.face(c,[A,E,C,F,G,K],[-1,.4,0],light);
       stone.face(c,[P,A,E,Q],[-1,0,-1],light*.83);
       stone.face(c,[Q,E,C,R],[-.4,1,0],light*1.06);
       stone.face(c,[R,C,F,S],[-1,0,1],light*.8);
       stone.face(c,[K,G,F,S,P],[-.8,-1,0],light*.73);
       stone.face(c,[P,A,K],[-1,-.6,-1],light*.8);stones++;
     }
     u=k;
   }
 }
 // A narrow concrete inlet between abutments and open safety rails.
 box(3.52,8.12,-1.02,1.94,.22,2.04,'#9c9789');
 for(const sign of [-1,1]){
    const a=sign<0?-4.03:1.19;
    box(3.28,7.24,a,1.25,.69,2.84,'#b6a68c');
    box(3.21,7.89,a,1.42,.12,2.84,'#c5b69c');
 }
 box(3.77,8.34,-.94,1.49,.032,1.88,'#4e7777');
 for(const side of [-1,1]) {
   const a=side<0?-1.23:.97;
   box(3.57,8.10,a,1.94,.84,.26,'#c7bea9');box(3.54,8.93,a-.035,2,.10,.33,'#d3cebb');
   for(let j=0;j<5;j++){
     const u=side*(1.16+j*1.17),h=wallAt(u).h,v=front(u,h)+1.09;
     box(v,h-.2,u-.046,.086,1.27,.092,'#5c645b');
     if(j===4)continue;
     const u2=u+side*1.17,h2=wallAt(u2).h,v2=front(u2,h2)+1.09;
     for(let level of [.29,.66,1.04]){
       stone.face('#61695f',[[v,h+level,u],[v,h+level+.052,u],[v2,h2+level+.052,u2],[v2,h2+level,u2]],[-1,0,0]);
     }
   }
 }
 function clump(batch,q,r,h,d,c,n=6,wobble=.2) {
   const [x,y,z]=q,angle=random()*6.28, ring=[],cap=[];
   if(batch===leaves)batch.softShape(q,r,h,d);
   for(let i=0;i<n;i++){
     const a=angle+2*Math.PI*i/n,k=1+wobble*(random()-.5),dx=r*k*Math.cos(a),dz=d*k*Math.sin(a);
     ring.push([x+dx,y+h*(random()*.35-.22),z+dz]);
     cap.push([x+dx*.66,y+h*(.57+random()*.35),z+dz*.7]);
   }
   const bottom=[x,y-h*.85,z],top=[x+r*.1,y+h,z];
   for(let i=0;i<n;i++){
     const j=(i+1)%n,normal=[ring[i][0]-x,h*.33,ring[i][2]-z];
     batch.face(c,[ring[i],ring[j],cap[j],cap[i]],normal,.90+random()*.11);
     batch.face(c,[ring[i],ring[j],bottom],[normal[0],-h,normal[2]],batch===leaves?.94:.76);
     batch.face(c,[cap[i],cap[j],top],[0,1,0],1.02);
   }
 }
 for(const a of banks)clump(stone,local(a.x,a.h*.19,a.z),a.r,a.h*.88,a.r*.78,pick(rockPalette),5,.48);
 function shrub(x,y,z,r,h,d,n=5){clump(leaves,[x,y,z],r,h,d,pick(green),n,.52)}
 for(let i=0;i<90;i++){
   const u=(random()>.28?1:-1)*(2.91+random()*5.9),h=wallAt(u).h;
   const y= i%4===0 || u>3&&i%2===0 ? h*random() : h-.29+random()*.71,v=front(u,y)+(y<h-.28?-.22:random()*1.8+.15);
   const r=(.15+random()*.68)*(u>2.5?1.45:.73);shrub(v+.16,y-.11,u,r,r*(.49+random()*.46),r*.84);
 }
 for(let i=0;i<54;i++){
   const a=pick(banks);
   if(a.x<68&&i%2)continue;
   const q=local(a.x,a.h*.66,a.z),r=.43+random()*.68;
   shrub(q[0],q[1],q[2]+(a.z< -588?-.38:.38),r,r*.61,r*.85);
 }
 for(let i=0;i<12;i++){
   const x=95.3+.72*i,z=-591.6+.13*random()-.47*Math.sin(i*.33);
   const [v,y,u]=local(x,0,z);shrub(v,.19,u,.57,.29+.33*random(),.46);
 }
 for(let i=0;i<51;i++){
   const u=(random()-.5)*15.6,h=wallAt(u).h,start=front(u,h)+1.3,t=.04+.93*random();
   const v=mix(start,back(u),t),y=h*(t<.48?1-t*.75:.64-(t-.48)*1.23);
   shrub(v-.19,y-.18,u,1.48,.74+random()*.79,1.31,5);
 }
 for(const side of [-1,1]){
    for(let i=0;i<14;i++){
      const u=side*(6.1+random()*4.0),{h}=wallAt(u),y=random()*Math.max(0,h)*.72;
      shrub(front(u,y)+.09,y, u,1.11,.48+random()*.91,1.02);
    }
    for(let j=0;j<12;j++){
      const u=side*(.12+j*.68),v=back(u)-1.97+random()*1.62;
      const r=.69+random()*.95;
      shrub(v,.43+random()*.69,u,r,r*.81,r*.86);
    }
   }
 // The planted strip has a high bank on the side of 105 and a lower
 // stream edge. Use the old foot points, keeping the sightline to the weir.
 // Red pine-like tiers, spreading shade trees and upright woodland forms;
 // these are approximate silhouettes, not a tree-by-tree species survey.
 function grove(){
   const rnd=sequence(737281),tau=Math.PI*2;
   const shift=(q,a,r,y)=>[q[0]+r*Math.cos(a),q[1]+y,q[2]+r*Math.sin(a)];
   function bough(a,b,w,t,c,stem=false){
     const mesh=stem?stone:leaves;
     const axis=B.Vector3.FromArray(b).subtract(B.Vector3.FromArray(a)).normalize();
     const i=B.Vector3.Cross(axis,Math.abs(axis.y)>.88?B.Axis.X:B.Axis.Y).normalize();
     const j=B.Vector3.Cross(axis,i);
     const radial=theta=>i.scale(Math.cos(theta)).add(j.scale(Math.sin(theta)));
     const point=(q,dir,r)=>q.map((x,k)=>x+[dir.x,dir.y,dir.z][k]*r);
     const N=stem?6:4;
     if(!stem)leaves.softShape(a,1,1,1);
     for(let l=0;l<N;l++){
       const d=radial(tau*l/N),e=radial(tau*(l+1)/N),n=d.add(e);
       mesh.face(c,[point(a,d,w),point(a,e,w),point(b,e,t),point(b,d,t)],n.asArray(),.93+.045*(l%3));
     }
   }
   // An asymmetric outer skirt and tilted shoulders read as a spray of
   // leaves, with soft light at the top and shaded branch attachment.
   function spray(q,a,r,h,d,col,light,n){
     const skirt=[],shoulder=[],curl=[],tilt=.48*(rnd()-.5);
     const [vx,y,uz]=q;
     leaves.softShape(q,r,h*1.2,d);
     const localPoint=(x,b,z)=>[vx+Math.cos(a)*x-Math.sin(a)*z,y+h*b,uz+Math.cos(a)*z+Math.sin(a)*x];
     for(let k=0;k<n;k++){
       const u=tau*k/n,j=.78+.39*rnd(),x=Math.cos(u)*j,z=Math.sin(u)*j;
       skirt.push(localPoint(r*x,tilt*x-.18+.41*rnd(),d*z));
       curl.push(localPoint(r*(x*.65+.04),tilt*x-.33-.34*rnd(),d*z*.75));
       shoulder.push(localPoint(r*(x*.66-.09),.47+.39*rnd()+tilt*x,d*(z*.64+.04)));
     }
     const top=localPoint(-.12*r,1,.08*d),heel=localPoint(-.16*r,-.69,0);
     for(let k=0;k<n;k++){
       const l=(k+1)%n,v=skirt[k],w=skirt[l],normal=[v[0]-vx+w[0]-vx,0,v[2]-uz+w[2]-uz];
       leaves.face(col,[heel,curl[k],curl[l]],[0,-1,0],light*.87);
       leaves.face(col,[curl[k],v,w,curl[l]],[normal[0],-h,normal[2]],light*.9);
       leaves.face(col,[v,w,shoulder[l],shoulder[k]],normal,light*(.92+.1*rnd()));
       leaves.face(col,[shoulder[k],shoulder[l],top],[0,1,0],light*1.04);
     }
   }
   const sets=[
    ['#326049','#386e50','#428054','#4c8855','#57935a'],
    ['#47743f','#52854a','#639347','#719d4a','#83a954'],
    ['#385f39','#427443','#4b8347','#5f984a','#72a34d'],
    ['#447143','#4d8346','#53904d','#639f50','#79a654']
   ];
   // Form, crown span, direction of the main lean, relative crown base.
   const plan=[
    [0,2.45,1.27,.43],[2,2.98,-.8,.29],[1,2.5,1.61,.36],
    [3,2.33,.85,.29],[0,2.03,2.84,.41],[2,2.41,-1.8,.36],
    [1,1.9,.65,.3],[0,2.14,-1.61,.36],[0,2.38,-2.31,.4],
    [1,2.2,.48,.31],[3,3.14,-.98,.36],[2,2.68,1.26,.38],
    [2,2.72,.77,.31],[1,2.5,1.1,.37]
   ];
   replacements.forEach(([x,z,h],index)=>{
     const root=local(x,world.terrain(x,z)-D-.1,z);
     const [type,span,direction,start]=plan[index],colors=sets[type],pine=type===0;
     const bark=pine?'#76563f':'#645341',w=.115+.004*h;
     const ankle=shift(root,direction,.052,h*.212),fork=shift(ankle,direction,.18,h*(start-.21));
     const elbow=shift(fork,direction,span*(pine?.21:.16),h*(.63-start));
     const leader=shift(elbow,direction-1.44,span*.135,h*.27);
     bough(root,ankle,w,w*.83,bark,true);
     bough(ankle,fork,w*.85,w*.70,bark,true);
     bough(fork,elbow,w*.75,w*.49,bark,true);
     bough(elbow,leader,w*.54,.033,bark,true);
     const n=pine?7:6;
     for(let k=0;k<n;k++){
       const f=k/(n-1),ax=direction+k*2.4+.53*rnd(),at=f*.96;
       const from=fork.map((v,j)=>mix(v,elbow[j],at));
       const reach=span*(.61+.24*rnd())*(1-f*.31);
       const y=h*((pine?.09:.145)+rnd()*.06+f*(pine?.18:.157));
       const knee=shift(from,ax+.26,reach*.49,y*(pine?.29:.57));
       const tip=shift(from,ax,reach,y);
       bough(from,knee,.079,.047,bark);bough(knee,tip,.05,.02,bark);
       const radius=span*(pine?.48:.58)*(.91+.24*rnd());
       const deep=radius*(.77+.24*rnd()),height=radius*(pine?.55:type===3?.71:.91);
       const col=colors[Math.min(4,Math.floor(f*3+.93*rnd()))];
       spray(tip,ax,radius,height,deep,col,.92+.1*f,7);
       if(k%2===0){
         const twig=shift(tip,ax+1.4,radius*.77,height*(.07+.18*rnd()));
         bough(knee,twig,.033,.012,bark);
         spray(twig,ax+.9,radius*.71,height*.73,deep*.74,col,1,5);
         const edge=shift(tip,ax-.74,radius*.84,height*(rnd()*.42-.17));
         spray(edge,ax-.42,radius*.53,height*.49,deep*.53,col,1.08,5);
       }
     }
     if(index!==3&&index!==5&&index!==7){
       for(let k=0;k<4;k++){
         const a=k*2.51+direction,r=.55+.36*rnd();
         const q=shift(root,a,r,.32);
         spray(q,a,r*.83,.41+rnd()*.38,r*.77,colors[1+k%3],1,6);
       }
     }
     spray(leader,direction,span*.57,h*(pine?.092:.136),span*.55,colors[4],1,8);
   });
 }
 grove();
 // Preserve the water and spray stream independently of the new geometry.
 // Six former crown lobes took 5 × 34 + 33 samples per tree.
 for(let j=0;j<(5*34+33)*14;j++)random();
 // Several filaments share one channel, widening with gravity. The moving
 // texture supplies small discontinuities instead of intersecting solid planes.
 const fall=spec.falls[0].points.map(q=>local(...q));
 for(let i=0;i<fall.length;i++){
   const [v,y,u]=fall[i],t=i/(fall.length-1),s=.66+t*1.16;
   flow.ribbon([v+.068,y,u-s],[v+.061,y,u+s],0,t*1.34,.83);
 }
 for(let l=0;l<15;l++){
   const rel=(l-7)/7,seed=random(),w=.061+.067*random();
   for(let i=0;i<fall.length;i++){
     const [v,y,u]=fall[i],t=i/(fall.length-1);
     const zn=u+rel*(.79+t*1.14)+.13*t*Math.sin(seed*22+i*.9),spread=w*(.78+t*1.75);
     const vx=v-.15*seed-t*.12+.084*Math.sin(i*.77+l*1.51);
     flow.ribbon([vx,y+.024,zn-spread],[vx+.051,y+.024,zn+spread],0,t*2.4,Math.abs(rel)>.94?.6:.91);
   }
 }
 const make=(label,color)=>{
   const m=new B.StandardMaterial('waterfall83-'+label,scene);m.diffuseColor=rgb(color);m.specularColor=B.Color3.Black();
   m.backFaceCulling=false;m.metadata={facade53:true};return m;
 };
 const rock=make('rock','#ffffff'),plant=make('leaf','#ffffff'),water=make('water','#e6f6f7'),bubbles=make('bubbles','#ffffff');
 rock.emissiveColor=rgb('#151513');plant.emissiveColor=rgb('#0f200d');
 const tex=new B.DynamicTexture('waterfall144-thread',{width:128,height:512},scene,true),ctx=tex.getContext();
 ctx.fillStyle='rgba(167,199,205,.43)';ctx.fillRect(0,0,128,512);
 for(let i=0;i<212;i++){
   const x=random()*128,y=random()*512,w=1+random()*8.2,h=8+random()*75;
   for(const k of [-512,0]){const g=ctx.createLinearGradient(x,y+k,x,y+k+h);
     g.addColorStop(0,'rgba(252,255,251,0)');g.addColorStop(.45,'rgba(246,255,254,'+(.17+.69*random())+')');g.addColorStop(1,'rgba(232,250,250,0)');
     ctx.fillStyle=g;ctx.fillRect(x,y+k,w,h);
   }
 }
 for(let i=0;i<500;i++){
   const x=random()*128,y=random()*512;ctx.fillStyle='rgba(240,255,255,'+(.08+.46*random())+')';
   ctx.fillRect(x,y,1+random()*3,random()*9);
 }
 tex.update(false);tex.hasAlpha=true;tex.wrapV=B.Texture.WRAP_ADDRESSMODE;
 water.diffuseTexture=tex;water.useAlphaFromDiffuseTexture=true;water.emissiveColor=rgb('#72949e');
 water.transparencyMode=B.Material.MATERIAL_ALPHABLEND;water.alpha=.94;
 const [vx,,uz]=fall.at(-1);
 for(let i=0;i<54;i++){
   const x=vx+(random()-.54)*1.25,z=uz+(random()-.5)*4.11;
   clump(spume,[x,.047+random()*.12,z],.09+random()*.28,.049+random()*.071,.13+random()*.24,pick(['#cde2da','#d7ede7','#edf4eb']),4);
 }
 for(let i=0;i<36;i++){
   const a=random()*3.14-.5*Math.PI,ds=.12+random()*.4,r=.9+random()*2.14;
   const wave=(rad,t)=>[vx-rad*.89*Math.cos(t),.032+i*.00032,uz+rad*.99*Math.sin(t)];
   spume.face('#b7d8ca',[wave(r,a),wave(r,a+ds*.54),wave(r,a+ds),wave(r+.06,a+ds*.48)]);
 }
 bubbles.emissiveColor=rgb('#28352f');
 const rocky=stone.finish(rock,true),greenery=leaves.finish(plant),splash=spume.finish(bubbles),streams=flow.finish(water);
 streams.hasVertexAlpha=true;
 const sprite=new B.DynamicTexture('waterfall83-spray',32,scene,true),c=sprite.getContext(),g=c.createRadialGradient(16,16,0,16,16,15);
 g.addColorStop(0,'rgba(246,253,253,.87)');g.addColorStop(1,'rgba(235,251,246,0)');c.fillStyle=g;c.fillRect(0,0,32,32);sprite.hasAlpha=true;sprite.update();
 const ps=new B.ParticleSystem('waterfall83-spray',32,scene);ps.particleTexture=sprite;
 ps.emitter=v3([vx,.18,uz]);ps.minEmitBox=new B.Vector3(-.28,0,-1.65);ps.maxEmitBox=new B.Vector3(.16,.07,1.7);
 ps.direction1=new B.Vector3(-1,1.2,-.56);ps.direction2=new B.Vector3(-.18,1.7,.57);
 Object.assign(ps,{minSize:.065,maxSize:.33,minLifeTime:.37,maxLifeTime:.73,emitRate:42,minEmitPower:.87,maxEmitPower:1.47,gravity:new B.Vector3(0,-4,0),color1:new B.Color4(.97,.99,1,.73),color2:new B.Color4(.89,.99,.98,.56),colorDead:new B.Color4(.87,.95,.98,0),blendMode:B.ParticleSystem.BLENDMODE_STANDARD});
 const meshes=[rocky,greenery,splash,streams];
 let t=0,active=false;const info={datum:D,rocks:stones+banks.length,falls:1,dropletsBudget:32,meshes:meshes.length,triangles:meshes.reduce((s,m)=>s+m.getTotalIndices()/3,0),flowOffset:0,waterPolys:waterPolys.length,treeMoved:spec.treeRelocation,finite:true};
 const ob=scene.onBeforeRenderObservable.add(()=>{
   const eye=scene.activeCamera?.position;if(!eye)return;
   const near=(eye.x-ox)**2+(eye.z-oz)**2+(eye.y-D)**2<140**2;
   if(near!==active){if(near)ps.start();else ps.stop();active=near}
   if(!near)return;
   t+=Math.min(scene.getEngine().getDeltaTime(),50)*.001;tex.vOffset=-(t*.83)%1;info.flowOffset=tex.vOffset;
 });
 scene.onDisposeObservable.add(()=>scene.onBeforeRenderObservable.remove(ob));scene.metadata={...scene.metadata,waterfall83:info};return info;
}
return{outer,spec,waterPolys,inside,prepare,partition,material,build,blocked,treeHit};});
