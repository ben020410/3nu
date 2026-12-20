// 76, 제4식당. Photo: map.snu.ac.kr/api/upload/default/F_BUILD_0000094.jpg
// The landing, paired runs and handrails follow the photo. Dimensions are
// fitted to the existing plaza and door, not measured building elevations.
(function(root,make){
 if(typeof module==='object'&&module.exports)module.exports=make();
 else root.Seodang147=make();
})(globalThis,()=>{
 'use strict';
 // LKJAP 4-6, Before Renewal: the long elevation opposite the courts.
 const ox=320.65,oz=180.655,nx=-.5205889676757549,nz=-.8538074295380029;
 const local=(x,z)=>[-nz*(x-ox)+nx*(z-oz),nx*(x-ox)+nz*(z-oz)];
 const point=(u,d)=>[ox-nz*u+nx*d,oz+nx*u+nz*d];
 const base=88.65926319928778,r=.15,rise=31*r,left=-6.5,right=6.5,mid=0;
 const top=7.55,rest=top+14*.33,lower=rest+1.28,foot=lower+12*.381,apron=28*r;
 const edges=[2.12,2.46,2.8,...Array.from({length:28},(_,i)=>i<15?top+i*.33:lower+(i-15)*.381)];
 const bands=edges.map((end,i)=>({start:i?edges[i-1]:-.06,end,h:rise-i*r}));
 const rails=[left,mid,right];
 const trees=[[-11.2,9.84,5.5],[-14.5,13.6,4.8],[10.8,9.2,5.8],[14.5,13,5.04]];
 const level=d=>bands.find(b=>d<=b.end)?.h??0;
 // Each triangle in the two planted shoulders also defines its walkable grade.
 const faces=[];
 function strip(a,b,c,d,k){faces.push([a,b,c,k],[a,c,d,k])}
 const grass='#799c56',moss='#70944d',pave='#b5afa1';
 // The transverse access lane meets the upper landing. Its east return
 // tapers to the original approach, clear of the parallel side stair.
 for(const sign of [-1,1]){
  const a=sign*6.5,b=sign*16.45,c=sign*(sign===1?24.1:21.6);
  strip([a,-.08,rise],[b,-.08,rise],[b,2.8,apron],[a,2.8,apron],grass);
  strip([a,2.8,apron],[b,2.8,apron],[b,top,apron],[a,top,apron],pave);
  strip([a,top,apron],[b,top,apron],[b,rest,2.03],[a,rest,1.95],grass);
  strip([a,rest,1.95],[b,rest,2.03],[b,foot,0],[a,foot,0],moss);
  strip([b,-.08,rise],[c,-.08,0],[c,sign===1?5.24:2.8,0],[b,2.8,apron],grass);
  strip([b,2.8,apron],[c,sign===1?5.24:2.8,0],[c,sign===1?11.36:top,0],[b,top,apron],sign===1?'#898f90':grass);
  strip([b,top,apron],[c,sign===1?11.36:top,0],[c,rest+.15,0],[b,rest,2.03],moss);
  faces.push([[b,rest,2.03],[c,rest+.15,0],[b,foot,0],grass]);
  // Return the bank along the side walls. Keep the side-door path clear.
  strip([b,-.08,rise],[b,-6.8,0],[c,-6.8,0],[c,-.08,0],moss);
  strip([b,-.08,rise],[sign*15.5,-.08,rise],[sign*15.5,-6.8,0],[b,-6.8,0],moss);
 }
 function onBank(u,d){
  for(const [[a,b,h],[c,e,k],[f,g,m]] of faces){
   const den=(c-a)*(g-b)-(e-b)*(f-a);
   const s=((u-a)*(g-b)-(d-b)*(f-a))/den,t=((c-a)*(d-b)-(e-b)*(u-a))/den;
   if(s>=-1e-7&&t>=-1e-7&&s+t<=1.0000001)return h+s*(k-h)+t*(m-h);
  }
  return null;
 }
 // SNU TLS directions identify the timber stair by the parking tower.
 // OSM 167609545 / 167609543, ascending towards the ring crossing. The
 // existing crossing fixes the upper elevation. The lower cut is modelled.
 const startX=375.655,startZ=201.4,dx=395.423-startX,dz=211.541-startZ,
       span=Math.hypot(dx,dz),ux=dx/span,uz=dz/span,high=86.766,low=high-1.92;
 const station=(x,z)=>(x-startX)*ux+(z-startZ)*uz;
 const cross=(x,z)=>(z-startZ)*ux-(x-startX)*uz;
 const runs=[4.2,13.6],pitch=.46,step=.16;
 function deckHeight(t){
  let h=low;
  for(const s of runs)h+=step*Math.max(0,Math.min(6,1+Math.floor((t-s)/pitch)));
  return h;
 }
 // Blend the existing path and its two banks, keeping the side entrance,
 // court and the crosswalk at their original height.
 function grade(x,z,y,mesh=false){
  if(x<343||x>399||z<171||z>219)return y;
  const t=station(x,z);
  if(t< -35||t>span)return y;
  let u=Math.abs(cross(x,z)),target;
  if(t<0){
   const tx=357.48,tz=187.07,turn=station(tx,tz),v=cross(tx,tz),s=station(347.688,174.271);
   if(t<s)return y;
   const middle=t>=turn?v*t/turn:v+(cross(347.688,174.271)-v)*(turn-t)/(turn-s);
   u=Math.abs(cross(x,z)-middle);
   const f=(t-s)/(-s);
   target=base+(low-base)*f;
  }else{
   if(!mesh&&u<1.29)return deckHeight(t);
   target=low;
   for(const s of runs)target+=.96*Math.max(0,Math.min(1,(t-s+.45)/(6*pitch+.45)));
   target-=.32*Math.max(0,Math.min(1,t/2,(span-1.65-t)/2));
  }
  const fade=Math.max(0,Math.min(1,(u-1.64)/5.8));
  return target+(y-target)*fade*fade*(3-2*fade);
 }
 function timber(face){
  const pos=(u,t,h)=>{
   const [x,z]=local(startX+t*ux-u*uz,startZ+t*uz+u*ux);
   return [x,h-base-rise,z];
  };
  function slab(u,w,a,b,h,k,thick,color){
   const L=u-w/2,R=u+w/2;
   const v=[pos(L,a,h),pos(R,a,h),pos(R,b,k),pos(L,b,k),
            pos(L,a,h-thick),pos(R,a,h-thick),pos(R,b,k-thick),pos(L,b,k-thick)];
   for(const [i,j,m,n] of [[0,1,2,3],[4,5,1,0],[5,6,2,1],[6,7,3,2],[7,4,0,3]]){
    const c=i===0?color:'#70513c';
    face([v[i],v[j],v[m]],c);face([v[i],v[m],v[n]],c);
   }
  }
  const breaks=[0,...runs.flatMap(s=>Array.from({length:6},(_,i)=>s+pitch*i)),span-1.65];
  for(let i=1;i<breaks.length;i++){
   const a=breaks[i-1],b=breaks[i],h=deckHeight((a+b)/2),n=Math.ceil((b-a)/.26);
   for(let j=0;j<n;j++){
    const l=a+(b-a)*j/n,r=a+(b-a)*(j+1)/n;
    slab(0,2.58,l,r,h,h,.38,(i+j)%3===0?'#b58c61':'#b18963');
    slab(0,2.56,l,l+.011,h+.002,h+.002,.012,'#806149');
   }
  }
  const rail=[.36,...runs.flatMap(s=>[s-.23,s+pitch*5.5]),span-2.22];
  for(const sign of [-1,1]){
   const u=1.22*sign;
   for(let i=1;i<rail.length;i++){
    const a=rail[i-1],b=rail[i],h=deckHeight(a+.001),k=deckHeight(b+.001);
    for(const y of [.21,.61,1.01])slab(u,y===1.01?.14:.07,a,b,h+y,k+y,.078,'#98673d');
    const count=Math.ceil((b-a)/1.55);
    for(let j=0;j<count+(i===rail.length-1?1:0);j++){
     const t=a+(b-a)*j/count,H=h+(k-h)*j/count+1.045;
     slab(u,.117,t-.059,t+.059,H,H,1.29,'#b38557');
    }
   }
  }
 }
 function floor(x,z){
  if(x<291||x>346||z<150||z>199)return null;
  const [u,d]=local(x,z);
  if(d< -6.8||d>foot)return null;
  if(u>=left&&u<=right&&d>=-.08)return base+level(d);
  const h=onBank(u,d);return h===null?null:base+h;
 }
 function blocked(x,z,rad,feet){
  if(x>374&&x<397&&z>199&&z<214){
   const t=station(x,z),u=Math.abs(cross(x,z));
   if(t>=.36-rad&&t<=span-2.22+rad&&Math.abs(u-1.22)<rad+.065)return true;
  }
  if(x<296||x>333||z<155||z>184)return false;
  const [u,d]=local(x,z);
  for(const [a,b,h] of trees)if((u-a)**2+(d-b)**2<(rad+.133)**2&&feet<base+onBank(a,b)+h)return true;
  for(const axis of rails){
   const center=axis===mid,start=top-.15;
   const side=Math.max(0,Math.abs(u-axis)-(center ? .031 : .136)),along=Math.max(start-d,d-foot,0);
   if(side*side+along*along<rad*rad&&feet<base+level(d)+1.06)return true;
  }
  return false;
 }
 function prepare(nav){
  const id='167983986';
  if(nav.diningEntry147)return true;
  if(nav.anchors?.[id]!==1582||!nav.points[1586])return false;
  const P=nav.points;
  for(let i=579;i<=594;i++){
   const p=P[i];if(p)p[2]=grade(...p);
  }
  for(let i=1583;i<=1595;i++){
   const p=P[i],h=floor(p[0],p[1]);if(h!==null)p[2]=h;
  }
  // Keep 1582 available at the side path, add a real connection to the door.
  const end=P.push([...point(-.78,1.65),base+rise])-1;
  nav.edges.push([1586,end],[1590,end]);
  // The median rail rules out crossing from one flight to the other.
  // Keep a separate route on the right up to the shared forecourt.
  let prev=442;
  for(const d of [16.81,12.86,8.61]){
   const xy=point(2.45,d),node=P.push([...xy,floor(...xy)])-1;
   nav.edges.push([prev,node]);prev=node;
  }
  nav.edges.push([prev,1590]);
  nav.anchors[id]=end;nav.diningEntry147=end;
  return true;
 }
 // Move each original shell/detail once, including later mobile residency reloads.
 function attach(scene){
  if(scene._seodang147)return;
  const lifted=new WeakSet();
  function lift(m){
   if(!m.name?.startsWith('building-167983986-')||lifted.has(m)||m.isDisposed())return;
   lifted.add(m);m.unfreezeWorldMatrix();m.position.y+=rise;m.computeWorldMatrix(true);m.freezeWorldMatrix();
  }
  scene.meshes.forEach(lift);
  scene._seodang147=scene.onNewMeshAddedObservable.add(lift);
 }
 function draw({box,leaf,cube,face,footprint}){
  timber(face);
  // Local zero for all 76 fittings is the new threshold.
  const ash='#b0aa9c',metal='#b9c6c9',shadow='#887f72',stone='#ccc5b6';
  for(const [a,b,c,tint] of faces)face([a,b,c].map(([u,d,h])=>[u,h-rise,d]),tint);
  // Carry the masonry down to the service lane without widening its collision hull.
  for(let i=0;i<footprint.length;i++){
   const a=local(...footprint[i]),b=local(...footprint[(i+1)%footprint.length]);
   for(const [lo,hi,tint] of [[-rise-.14,-rise+.37,'#706f64'],[-rise+.37,-2.36,'#928f82'],[-2.36,-2.29,'#746f64'],[-2.29,-.22,'#a39c8b'],[-.22,-.08,'#a3998a'],[-.08,.001,'#756b5c']]){
    const at=([u,d],y)=>[u+(u-2)*.00045,y,d+(d+15)*.00045];
    const q=[at(a,lo),at(a,hi),at(b,hi),at(b,lo)];
    face(q.slice(0,3),tint);face([q[0],q[2],q[3]],tint);
   }
  }
  for(const [i,{start,end,h}] of bands.entries()){
   const y=h-rise,depth=end-start;
   box(0,y-h*.5-.05,(start+end)/2,13,h+.1,depth,i===3?pave:i%3===1?'#b5aea2':ash);
   box(0,y-.026,end-.041,12.99,.052,.088,stone);
   if(i===0||i===3||i===18)box(0,y+.003,end-.153,12.96,.006,.028,shadow);
  }
  for(const u of rails){
   const side=u!==mid;
   const spans=[[top-.15,-3*r,top,-3*r],[top,-3*r,rest,-18*r],[rest,-18*r,lower,-18*r],[lower,-18*r,foot,-rise]];
   for(const [a,h,b,k] of spans){
    const len=Math.hypot(b-a,k-h),tilt=Math.atan2(k-h,b-a),d=(a+b)/2,y=(h+k)/2;
    if(side){
     box(u,y+.058,d,.27,.352,len+.02,'#988f81',cube,tilt);
     box(u,y+.24,d,.29,.057,len+.023,stone,cube,tilt);
    }
    for(const offset of [.963,.383])box(u,y+offset,d,.053,offset>.9?.062:.035,len+.023,metal,cube,tilt);
    const n=Math.ceil((b-a)/.59);
    for(let j=0;j<n;j++){
     const t=j/n,z=a+(b-a)*t,Y=h+(k-h)*t,bot=side?Y+.22:level(z+.001)-rise-.024;
     box(u,(Y+.96+bot)/2,z,.041,Y+.96-bot,.041,metal);
    }
   }
   box(u,.472-rise,foot,.056,.99,.056,metal);
  }
  // Loosely paired trees leave both sight lines to the lobby open.
  for(const [i,[u,d,h]] of trees.entries()){
   const ground=onBank(u,d)-rise;
   box(u,ground+h*.29-.085,d,.237,h*.62,.229,'#645444',cube,i%2 ? .056 : -.036);
   for(const j of [-1,1]){
    box(u,ground+h*.486,d+j*.47,.136,h*.367,.14,'#655343',cube,-j*.607);
   }
   for(const [j,[a,b,y,w,k,l]] of [[-.68,-.3,.68,.57,.61,.61],[.64,.15,.72,.55,.56,.63],[.05,-.16,.874,.51,.59,.52],[.21,.74,.634,.53,.49,.48]].entries()){
    box(u+a,ground+h*y,d+b,h*w,h*k,h*l,['#548345','#639345','#689847','#507e3b','#4e8043'][j+i%2],leaf)
   }
  }
  for(const [u,d] of [[-8.2,8.36],[-9.4,8.42],[-10.24,8.39],[7.87,8.17],[8.8,8.42],[9.64,8.26],[-12.3,10.45],[12.2,11.2]]){
   for(let j=0;j<3;j++){
    const a=u+.393*j,b=d+.173*Math.cos(j+u),y=onBank(a,b)-rise;
    box(a,y+.214,b,.961,.695+j*.099,.984,['#5c7d35','#618443','#789141'][j],leaf);
   }
  }
  for(const [u,d,size] of [[-7.45,1.32,.78],[-8.24,1.29,.65],[-7.56,2.17,.67],[7.42,1.62,.7],[8.26,1.82,.58],[9.7,1.83,.55],[10.59,1.92,.63],[11.28,1.73,.62]]){
   const h=(onBank(u,d)??rise)-rise;
   box(u,h+.27,d,1.55*size,size,1.39*size,'#4c733f',leaf);
   box(u-.17,h+.37,d+.074,1.21*size,size*.88,size,'#718f43',leaf);
  }
 }
 return {grade,base,rise,top,rest,foot,local,point,floor,blocked,draw,attach,prepare,edges};
});
