/* Gwanak, civic and library precinct. Facade details translated into the
 * existing model coordinates. Source imagery is used only for observation.
 * SNU Library VR https://lib.snu.ac.kr/vr/ · panorama 11923 and 11906.
 * Dimensions, colour, and window counts are estimates, not a field survey. */
(() => {
 'use strict';
 function create(B,scene,world,data,nav) {
  if(scene._central144)return scene._central144;
  const lib=nav.library17,groups=[],unit=B.VertexData.CreateBox({size:1}),pigments=new Map();
  if(!lib)return [];
  const plaster=new B.StandardMaterial('core144-matte',scene);
  plaster.specularColor=new B.Color3(.038,.039,.04);
  function batch(label,id,origin=lib.origin,ux=lib.u,ground=lib.base) {
   const vd=new B.VertexData(),positions=[],normals=[],indices=[],colors=[];
   function part(shape,x,d,y,w,t,h,tone,dir=ux,base=origin) {
    const start=positions.length/3,L=Math.hypot(dir[0],dir[1]),a=dir[0]/L,b=dir[1]/L;
    if(!pigments.has(tone))pigments.set(tone,B.Color3.FromHexString(tone));
    const c=pigments.get(tone),p=shape.positions,n=shape.normals;
    for(let j=0;j<p.length;j+=3) {
     const u=x+p[j]*w,v=d+p[j+2]*t;
     positions.push(base[0]+a*u-b*v,ground+y+p[j+1]*h,base[1]+b*u+a*v);
     const nx=n[j]/w,ny=n[j+1]/h,nz=n[j+2]/t,len=Math.hypot(nx,ny,nz)||1;
     normals.push((nx*a-nz*b)/len,ny/len,(nx*b+nz*a)/len);
     colors.push(c.r,c.g,c.b,1);
    }
    for(const i of shape.indices)indices.push(i+start);
   }
   function box(...args){part(unit,...args)}
   function finish(){
    const m=new B.Mesh('core144-'+label,scene);
    Object.assign(vd,{positions,normals,indices,colors});vd.applyToMesh(m);
    m.material=plaster;m.isPickable=false;
    m.metadata={buildingId:id,labelSurfaceId49:id,central144:true};
    m.freezeWorldMatrix();groups.push(m);
   }
   return {finish,box,part};
  }
  const MAIN='148286730',ANNEX='329398175',stone='#bbb6a4',ash='#8e8b7f',slate='#394c4a',lintel='#706f64',dark='#243b3b',trim='#bcc4be';
  // s.base is the campus datum, not the threshold. The raised library court
  // ends 2.20 m above it, and both stone entrance loggias end at +4.45.
  function vestibule(box,x,d,sill,w,h,count){
   const top=sill+h,head=top-.62,opening=head-sill;
   box(x,d+.024,sill+h*.5,w,.042,h,dark);
   box(x,d+.078,top-.28,w,.1,.54,'#2c3d3f');
   box(x,d+.106,head,w+.03,.089,.09,trim);
   for(let i=0;i<=count;i++)box(x-w/2+w*i/count,d+.08,sill+opening*.5,.085,.085,opening,trim);
   for(let i=0;i<count;i++){
    const a=x-w/2+w*(i+.5)/count;
    box(a,d+.05,sill+opening*.5,w/count-.12,.012,opening-.04,i%2?'#213735':'#2e4440');
    box(a+(i%2?-1:1)*(w/count/2-.19),d+.132,sill+1.18,.049,.084,.71,'#dfdfca');
   }
   for(const v of [.105,.89])box(x,d+.108,sill+v,w,.049,.064,trim);
   for(let i=0;i<count;i++)box(x-w/2+(i+.5)*w/count,d+.135,top-.19,.25,.025,.055,'#e7debd');
  }
  // The structural column under the existing canopy is real collision geometry.
  // Leave it and the open approach alone. A larger vestibule sits to its left.
  {
   const {box,finish}=batch('library-entrance',MAIN);
   box(66,69.16,5.41,70,.49,.85,stone);
   box(66,69.33,4.949,70,.19,.13,ash);
   box(66,69.24,2.49,70,.42,.58,slate);
   box(66,69.22,8.24,70,.42,.82,ash);
   for(let i=0;i<28;i++){
    const x=32.25+i*2.5;
    box(x,69.10,3.846,2.414,.071,2.117,['#386354','#476a60','#3f665b','#40645e'][i%4]);
    box(x,69.11,6.84,2.408,.075,1.99,['#36544c','#364b46','#46615b'][i%3]);
    for(const s of [-.42,.42])box(x+s,69.225,6.84,.078,.17,2.02,slate);
   }
   for(const [x,w,count] of [[62.3,6.18,4],[69.9,3.8,2]])vestibule(box,x,69.47,2.20,w,2.99,count);
   for(const x of [58.22,72.2]){
    box(x,72.5,4.95,.36,6.75,.72,'#bfbba9');
    box(x,74.66,2.4,.49,.47,4.79,stone);
   }
   box(65.5,75.96,5.43,15.08,.24,.71,'#d6d1c3');
   box(65.5,75.18,5.1,14.62,.18,.19,lintel);
   for(const x of [60.1,63.7,69.8])for(const v of [71,73.87])box(x,v,5.255,.22,.61,.11,'#fff6d4');
   finish();
  }
  {
   const {box,finish}=batch('kwan-entrances',ANNEX);
   for(const [x,d,w,end]of [[0,14.72,7.9,17.51],[131,12.25,5.9,14.01]]){
    vestibule(box,x,d,4.45,w,3.98,6);
    box(x,(end+d)*.5,8.51,w,end-d,.22,'#484740');
    for(const dx of [-.36,-.12,.12,.36])for(const v of [.25,.76])
     box(x+dx*w,d+(end-d)*v,8.383,.16,.16,.04,'#f8ebc4');
    for(const side of [-1,1])
     box(x+side*w*.491,(d+end)*.5,6.53,.12,end-d,4.16,'#4e5353');
   }
   finish();
  }
  // SNU Library VR, 9016 (aerial) and 9090 (garden). Small plants are
  // visual only: their footprints stay inside the existing planter strips.
  // SNU Library panoramas 9016, 10821 and 9090. One crown growing out
  // of each branch system, never a second tree sitting on top of the old one.
  // Species, branch angles and pruning are interpretations of the photos.
  function specimen(part,a,d,base,H,i) {
   let seed=Math.imul(87461,i+31)>>>0;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const offset=(p,t,r,y)=>[p[0]+r*Math.cos(t),p[1]+y,p[2]+r*Math.sin(t)];
   const bark=['#735d46','#78634e','#685848','#806950'][i%4];
   function limb(p,q,r,s) {
    // Overlap each knee by half a radius so the taper joints stay closed.
    const start=p;
    p=start.map((x,k)=>x+.035*(x-q[k]));
    q=q.map((x,k)=>x+.033*(x-start[k]));
    const v={positions:[],indices:[],normals:[]};
    const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],L=Math.hypot(dx,dy,dz),D=Math.hypot(dx,dy)||1;
    const u=[dy/D,-dx/D,0],w=[-dz*u[1]/L,dz*u[0]/L,(dx*u[1]-dy*u[0])/L],n=r>.10?6:4;
    for(let j=0;j<n;j++){
     const t=j*2*Math.PI/n,dir=u.map((x,k)=>x*Math.cos(t)+w[k]*Math.sin(t));
     v.positions.push(...p.map((x,k)=>x+r*dir[k]),...q.map((x,k)=>x+s*dir[k]));
     v.normals.push(...dir,...dir);
     const m=2*j,b=(m+2)%(2*n);v.indices.push(m,m+1,b,b,m+1,b+1);
    }
    part(v,a,d,base,1,1,1,bark);
   }
   const palettes=[
    ['#4c7847','#629044','#739f4c','#84ab56'],
    ['#527746','#638942','#779c45','#8fae52'],
    ['#436d46','#55824a','#659343','#7ba34e'],
    ['#486f45','#608646','#719348','#86a657']
   ],tones=palettes[(i*7+2)%4];
   // Each shoot ends in a broad, ragged spray. The upper ring sits off
   // the centre of its lower one so the silhouette never forms a sphere.
   function spray(p,t,r,h,idx){
    const g={positions:[],normals:[],indices:[]},n=r<H*.15?5:7;
    function vertex(x,y,z){
     const L=Math.hypot(x,y,z)||1;
     g.positions.push(x,y,z);g.normals.push(x/L,y/L,z/L);
    }
    vertex(0,-.68,0);
    for(let l=0;l<2;l++)for(let k=0;k<n;k++){
     const w=k*2*Math.PI/n+.39*l,j=(.775+rand()*.39)*(l?.81:1);
     vertex(Math.cos(w)*j+.13*l,(l?.46:-.15)+.49*(rand()-.5)+.13*Math.cos(w),Math.sin(w)*j);
    }
    const top=2*n+1;vertex(.27,.88,-.08);
    for(let k=0;k<n;k++){
     const u=k+1,v=1+(k+1)%n;
     g.indices.push(0,v,u,u,v,v+n,u,v+n,u+n,top,u+n,v+n);
    }
    const dir=[lib.u[0]*Math.cos(t)+lib.v[0]*Math.sin(t),lib.u[1]*Math.cos(t)+lib.v[1]*Math.sin(t)];
    const root=[lib.origin[0]+lib.u[0]*(a+p[0])+lib.v[0]*(d+p[2]),lib.origin[1]+lib.u[1]*(a+p[0])+lib.v[1]*(d+p[2])];
    part(g,0,0,base+p[1],r,r*(.72+rand()*.24),h,tones[idx],dir,root);
   }
   const phase=i*2.4,spread=H*[.45,.51,.35,.50,.42][i%5],stem=H*(.272+.087*rand());
   const root=[0,-.08,0],waist=offset(root,phase,.055,stem*.6),joint=offset(waist,phase+1.5,.085,stem*.4+.08);
   const radius=.026*H;
   limb(root,waist,radius*1.12,radius*.88);limb(waist,joint,radius*.92,radius*.75);
   const N=5+i%2,leader=offset(joint,phase,.07*H,.265*H);
   limb(joint,leader,.63*radius,.43*radius);
   limb(leader,offset(joint,phase+.25,.075*H,H*.62),.49*radius,.13*radius);
   for(let j=0;j<N;j++){
    const t=phase+j*2.399+.4*rand(),rise=.538+.318*j/(N-1)+.076*rand();
    const reach=spread*(.94-.095*j)*(.78+.30*rand());
    const branch=j<2?joint:joint.map((x,k)=>x+(leader[k]-x)*(.17*j));
    const bend=offset(branch,t+.39,.36*reach,.42*(rise*H-branch[1]));
    limb(branch,bend,.55*radius,.39*radius);
    const center=offset(bend,t,reach*.64,(rise*H-bend[1]));
    limb(bend,center,radius*.41,radius*.15);
    const side=offset(bend,t-1.02,.55*reach,.71*(rise*H-bend[1]));
    limb(bend,side,.31*radius,.11*radius);
    const k=rand()*.055+.20;
    // Small successive sprays break up the edge of the larger fans.
    const bud=offset(center,t-.64,H*.166,H*(.022+.044*Math.sin(i+j*2.7)));
    spray(bud,t-.4,H*.126,H*.098,j<2?1:2);
    spray(center,t,H*k,H*(.155+.064*rand()),j<N-2?1:2);
    spray(side,t-1.26,H*.21,H*.162,j<3?0:1);
    spray(offset(center,t+.94,.143*H,H*(.033+rand()*.072)),t+.85,H*.178,H*.155,j<3?2:3);
   }
   spray(leader,phase+.7,H*.218,.176*H,0);
   spray(offset(joint,phase+.25,.075*H,H*.62),phase,H*.211,.169*H,3);
   for(let j=0;j<3;j++){
    const t=phase+2.09*j;
    spray(offset(leader,t,.17*H,H*(.165+rand()*.068)),t,H*.209,H*.191,1+j%2);
   }
  }
  const crown=B.VertexData.CreateIcoSphere({radius:.5,subdivisions:1,flat:false});
  {
   const {part,finish}=batch('reading-garden',MAIN);
   const tones=['#52784a','#759353','#627b44','#476d46','#78874a'];
   const bush=(a,d,y,w,h,t,i)=>part(crown,a,d,y+h*.29,w,h,t,tones[i%tones.length]);
   for(const [a,d,w,h] of lib.beds37||[]){
    if(h>4){
     for(let j=1;j<5;j++)for(let i=1;i<4;i++)
      bush(a+i*w/4+.25*Math.cos(j),d+j*h/5,22.45,2.25,1.17+.38*Math.sin(i*j),3.71,i+j);
    }else{
     const n=Math.max(2,Math.floor((w-1)/1.62));
     for(let i=0;i<n;i++){
      const u=a+1.25+(w-2.5)*i/(n-1),v=d+h*.5;
      bush(u,v+.27*Math.cos(i*2.8),22.45,2.26,.92+.33*Math.cos(1.4*i),1.43,i+3);
      if(i%3===1)bush(u+.16,v-.36,22.47,1.2,1.11,1.03,i+2);
     }
    }
   }
   for(const [i,[a,d]] of [[34,27],[53,33],[79,30],[99,34]].entries()) {
    specimen(part,a,d,22.45,[4.1,3.7,4.45,3.84][i],i+11);
    for(let j=0;j<5;j++){
     const t=j*1.2566+a;
     bush(a+Math.sin(t),d+Math.cos(t),22.45,1.62,1.02,.73+.26*Math.cos(1.4*j),i+j);
    }
   }
   for(const [i,[a,d]] of [[-13,68],[-13,52],[-13,35],[145,67],[145,48],[143,29]].entries())
    specimen(part,a,d,(a<0?lib.levels.forecourt:4.45)+.52,[6.7,7.8,7.1,7.8,6.8,7.5][i],i+17);
   finish();
  }
  {
   const {part,finish}=batch('acro-groves',MAIN);
   const shades=['#52794c','#729251','#507147','#618051','#486b46','#83a05e'];
   function ground(a,d){
    const x=lib.origin[0]+a*lib.u[0]+d*lib.v[0],z=lib.origin[1]+a*lib.u[1]+d*lib.v[1];
    const y=window.Acro39?.ground(lib,x,z);
    return Number.isFinite(y)?y-lib.base:null;
   }
   // Existing nine tree positions and the two stair aisles are unchanged.
   for(const [i,[a,d,h]] of (lib.acro39?.trees||[]).entries()){
    const y=ground(a,d);if(y===null)continue;
    specimen(part,a,d,y,h*[1.26,1.15,1.25,1.21,1.17,1.23,1.18,1.29,1.16][i],i);
   }
   // Low shrubs in separated runs, leaving the trunks and both paths legible.
   for(const [i,[a,d,n]] of [[64,116,5],[67,105,4],[64,93,5],[25,105,9],[31,91,5],[103,107,8],[99,89,6],[-7,93,5],[66.3,110,4],[65,99,3],[26,114,6],[103,98,5]].entries()){
    for(let j=0;j<n;j++){
     const u=a+Math.sin(j*2.4+i)*1.08,v=d+Math.cos(j*2.4)*1.7;
     const floor=ground(u,v);if(floor===null)continue;
     part(crown,u,v,floor+.24,1.51,.99+Math.sin(j*1.8)*.29,1.37,shades[(i+j)%6]);
    }
   }
   finish();
  }
  // Administration, 60. SNU map photo 415e399d-814f-44c2-973b-6fab7278676a.
  // Use the actual outdoor court datum. The glazed door occupies the bay
  // between existing columns 6 and 7, below the existing fascia at +6.26.
  const admin=nav.civic42?.models?.find(q=>q.id==='167609409');
  if(admin){
   const {origin,u,datum}=admin.fit;
   const {box,finish}=batch('admin-court',admin.id,origin,u,datum);
   const x=43.10,frame='#88969a',glass='#244043';
   box(x,.152,5.28,5.85,.064,1.948,glass);
   for(let i=0;i<=6;i++){
    const left=x-2.88+i*.96;
    box(left,.203,5.27,.054,.094,1.94,frame);
    if(i===6)break;
    box(left+.48,.185,5.26,.884,.012,1.86,i<1||i>4?'#30444c':'#22343a');
    if(i>0&&i<5)box(left+(i%2?.838:.122),.289,5.29,.044,.107,.68,'#e2e0ce');
   }
   for(const y of [4.385,5.173,6.13])box(x,.237,y,5.84,.075,.071,trim);
   for(const center of [38.37,47.04])box(center,.145,5.28,center<x?2.08:1.07,.05,1.94,'#20333b');
   // Keep the full concrete grid and masks. Lintels, rails and a few lowered
   // shades break up the repeated unlit blue sheet behind the opening.
   for(let row=0;row<3;row++)for(let i=0;i<36;i++){
    const center=2.17+2.3394*i,y=7.414+row*3.7936;
    box(center,-.34,y+2.31,1.78,.32,.121,'#263637');
    box(center,-.459,y+1.81,1.78,.12,.07,'#2b3d3f');
    box(center,-.355,y+.023,1.785,.3,.078,'#425359');
    const seed=Math.sin((3.771*i+29.16*row)*3.821);
    if(seed<.35)continue;
    const h=.14+.606*(seed-.35);
    box(center+(i%2?-.438:.438),-.507,y+2.23-h/2,.786,.032,h,'#98a19c');
   }
   finish();
  }
  // The two public reading-room elevations above the acropolis. The vertex
  // order, rows and pier rhythm follow the existing Library37 structure.
  // The jambs and soffits are real returns; flush stone joints and glazing
  // only need their outward faces. Library VR 11923, looking back uphill.
  const main=lib.volumes.find(q=>q.id==='main-body');
  if(main){
   const {part,box,finish}=batch('reading-bays',MAIN);
   const face={positions:[-.5,-.5,0,-.5,.5,0,.5,.5,0,.5,-.5,0],
    normals:[0,0,1,0,0,1,0,0,1,0,0,1],indices:[0,1,2,0,2,3]};
   for(let side=0;side<2;side++){
    const p=main.p[side],e=main.p[side+1],axis=[e[0]-p[0],e[1]-p[1]];
    const len=Math.hypot(...axis),n=Math.round(len/2.75),step=len/n,dy=(main.hi-main.lo)/4;
    const plane=(x,d,y,w,h,color)=>part(face,x,d,y,w,1,h,color,axis,p);
    for(let row=0;row<4;row++){
     const y=main.lo+dy*row;
     box(len*.5,.37,y+.93,len,.52,.112,'#827a69',axis,p);
     box(len*.5,.249,y+dy-.165,len,.395,.17,'#5c5d51',axis,p);
     for(let i=0;i<n;i++){
      const x=(i+.5)*step,k=i+row*3;
      plane(x,.608,y+.437,step-.029,.852,['#bcb5a0','#bdb5a3','#c3bba7','#bab29e'][k%4]);
      plane(x,.107,y+1.07+(dy-1.27)*.5,step-.364,dy-1.27,['#5b7674','#67807a','#50716d','#425f61','#54706f'][k%5]);
      if((3*i+row*7)%11<3)plane(x-step*.196,.133,y+2.207,step*.37,1.23,'#7b9391');
      plane(x,.145,y+dy-.468,step-.34,.046,'#304140');
      plane(x,.15,y+1.34,.043,.555,'#273431');
      plane(x,.165,y+1.615,step-.364,.053,'#253939');
      box(x,.18,y+1.054,step-.32,.38,.068,'#3a4943',axis,p);
     }
    }
   }
   finish();
  }
  scene._central144=groups;return groups;
 }
 window.CoreDetails144={create};
})();
