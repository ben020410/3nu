/* Outdoor details within the existing footprints. Sources: SNU campus map
 * F_BUILD_0000086 & 0000112; SNU story 121993; Withworks project 21.
 * General beds use the game's mapped landuse31 planting areas. The shrubs
 * and stage fixtures are illustrative, not surveyed plant or lamp positions. */
(() => {
 'use strict';
 const beds=[
  ["landuse31-science-court-garden-north-0-edge32-0",[[-138.123,-55.795,-144.384,-67.188],[-144.235,-49.987,-149.154,-58.939]]],
  ["landuse31-science-court-garden-north-1-edge32-0",[[-130.457,-79.183,-134.411,-86.045],[-132.938,-61.276,-139.428,-72.539]]],
  ["landuse31-science-court-garden-middle-1-edge32-0",[[-139.081,-115.206,-140.272,-118.35],[-147.923,-95.362,-152.526,-107.52]]],
  ["landuse31-science-court-garden-south-0-edge32-0",[[-138.63,-130.39,-146.625,-127.262]]],
  ["landuse31-science-22-east-planting-0-edge32-0",[[-75.817,-137.534,-76.36,-144.631],[-80.501,-149.707,-82.077,-154.13],[-84.71,-134.519,-87.418,-142.119]]],
  ["landuse31-cals-central-planting-0-edge32-0",[[-322.998,-155.712,-335.959,-156.725],[-326.007,-147.872,-338.968,-148.885]]],
  ["landuse31-cals-201-entry-garden-0-edge32-0-edge33-0-cut34-0",[[-286.065,-258.854,-286.813,-245.875]]],
  ["landuse31-eng-31-32-court-garden-0-edge32-0",[[-138.471,-263.104,-140.39,-250.247],[-134.833,-258.787,-136.753,-245.93]]],
  ["landuse31-pharmacy-garden-1-edge32-0-cut34-0",[[51.641,-119.905,48.204,-130.209],[48.126,-117.38,44.013,-129.713]]],
  ["landuse31-humanities-abang-garden-1-edge32-0",[[70.987,144.634,66.161,143.945],[50.971,157.973,46.286,147.895]]],
  ["landuse31-humanities-3-4-trees-1-edge32-0",[[131.023,207.614,127.51,202.137]]],
  ["landuse31-humanities-5-7-garden-1-edge32-0",[[207.199,169.468,199.988,158.651],[193.016,177.577,185.805,166.76]]],
  ["landuse31-education-inner-garden-0-edge32-0",[[280.1,133.415,274.804,123.529],[261.779,127.621,255.64,116.161]]],
  ["landuse31-social-north-garden-0-edge32-0",[[-26.432,546.219,-36.088,554.923],[-30.768,564.452,-40.424,573.157]]],
  ["landuse31-social-north-garden-2-edge32-0",[[-5.579,545.213,-8.913,554.376],[-2.218,547.828,-5.361,556.465]]],
  ["landuse31-upper-301-south-garden-3-edge32-0",[[66.468,-1098.092,66.307,-1094.962]]],
  ["landuse31-upper-301-south-garden-4-edge32-0-edge33-0",[[45.106,-1098.105,32.106,-1098.105],[45.062,-1091.241,32.062,-1091.241]]]
 ];
 function create(B,scene,world,data,nav){
  if(scene._gardens144)return scene._gardens144;
  const material=new B.StandardMaterial('gardens144',scene);
  material.specularColor=new B.Color3(.035,.035,.035);
  const cube=B.VertexData.CreateBox({size:1}),leaf=B.VertexData.CreateIcoSphere({radius:.5,subdivisions:1,flat:true});
  const groups=new Map(),colors=new Map(),list=[];
  function group(name,id){
   if(groups.has(name))return groups.get(name);
   const g={name,id,positions:[],normals:[],colors:[],indices:[]};groups.set(name,g);return g;
  }
  function place(g,shape,x,y,z,w,h,d,hex,a=1,b=0){
   if(!colors.has(hex))colors.set(hex,B.Color3.FromHexString(hex));
   const c=colors.get(hex),pos=shape.positions,normal=shape.normals,k=g.positions.length/3;
   for(let i=0;i<pos.length;i+=3){
    g.positions.push(x+pos[i]*w*a-pos[i+2]*d*b,y+pos[i+1]*h,z+pos[i]*w*b+pos[i+2]*d*a);
    const X=normal[i]/w,Y=normal[i+1]/h,Z=normal[i+2]/d,L=Math.hypot(X,Y,Z)||1;
    g.normals.push((X*a-Z*b)/L,Y/L,(X*b+Z*a)/L);
    g.colors.push(c.r,c.g,c.b,1);
   }
   for(const i of shape.indices)g.indices.push(k+i);
  }
  function bar(g,p,q,w,h,color){
   const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz);
   if(len<.001)return;
   const ix=g.positions.length;
   place(g,cube,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,len,h,w,color,dx/len,dz/len);
   for(let i=ix;i<g.positions.length;i+=3){
    const t=((g.positions[i]-p[0])*dx+(g.positions[i+2]-p[2])*dz)/len**2;
    g.positions[i+1]+=(t-.5)*(q[1]-p[1]);
   }
  }
  const palettes=[['#456c43','#63874c','#729851','#538448'],['#557043','#798748','#929d54','#687f42'],['#375e46','#53794e','#658c54','#48704b']];
  function hedge(g,p,q,y,r,seed,style=0){
   const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);
   const n=Math.max(1,Math.ceil(l/(r*1.06))),a=dx/l,b=dz/l;
   for(let i=0;i<=n;i++){
    const t=i/n,noise=Math.sin(seed+2.4*i),j=.13*r*noise;
    const x=p[0]+dx*t-b*j,z=p[1]+dz*t+a*j;
    const base=y??world.terrain(x,z),h=r*(.89+.1*noise),palette=palettes[style];
    if(!Number.isFinite(base))continue;
    // Save the bed layout so winter foliage stays inside the same strip.
    if(!g.id)(g.hedgeSites??=[]).push([x,base,z,r,h,a,b]);
    place(g,leaf,x,base+h*.3,z,1.98*r,h*1.04,r*1.59,palette[0],a,b);
    place(g,leaf,x+.12*b*r,base+h*.69,z-.12*a*r,1.82*r,h*.95,r*1.48,palette[1+i%3],a,b);
   }
  }
  // Glass lobby. Taper the plantings with the original pavement cut.
  {
   const g=group('museum','439693757'),pt=(u,d)=>[-17.228+.07764*u-.99698*d,616.966+.99698*u+.07764*d];
   for(const s of [-1,1]){
    const bank=[[12.48,1.75],[10.81,9.45],[8.68,13.81],[3.98,17.95],[3.76,27]];
    for(let i=1;i<bank.length;i++){
     const at=([u,d])=>pt(5.8+s*u-.052*Math.max(0,d-17),d);
     hedge(g,at(bank[i-1]),at(bank[i]),88.65926,i===4?.68:.91,i*18+s,i===4?0:1);
    }
    for(const [u,v,w] of [[14.7,6.8,1.12],[13.6,11.1,.83],[10.4,15.8,.65]]){
     const [x,z]=pt(5.8+s*u,v);
     place(g,leaf,x,88.65926+.38*w,z,2.87*w,1.7*w,2.69*w,s===1?'#4c753e':'#638345');
    }
   }
  }
  {
   const g=group('kyu','238935852'),at=(u,d)=>[-157+.734*u+.679*d,364-.679*u+.734*d];
   const base=89.034246,box=(u,d,h,w,l,t,c)=>{const [x,z]=at(u,d);place(g,cube,x,base+h,z,w,t,l,c,.734,-.679)};
   // Stone coping and wooded patches on the planted gallery terrace.
   for(const [u,v,w,d] of [[-23.6,14.8,12.9,7.4],[20.6,14,10,6.8]]){
    box(u,v,6.17,w,d,.34,'#a5a49a');box(u,v,6.36,w-.45,d-.45,.07,'#66794b');
    for(const s of [-1,1])hedge(g,at(u-w*.4,v+d*.34*s),at(u+w*.4,v+d*.34*s),base+6.4,.85,s,2);
    for(const s of [-1,1]){
     const [x,z]=at(u+s*w*.21,v);const h=1.9+.35*s;
     place(g,cube,x,base+6.35+h/2,z,.33,h,.34,'#625348');
     for(const [du,dv,dy,spread] of [[-1,0,.1,3.25],[.9,.63,.57,3.4],[-.3,-.36,1.29,3.01]]){
      place(g,leaf,x+du,base+6.36+h+dy,z+dv,spread,1.86,spread*.95,dy>1?'#587344':'#396047');
     }
    }
   }
   const f=window.Kyu79?.geometry?.features;
   if(f){
    const e=f.outerEave;
    for(let i=0;i<e.length;i++){
     const p=e[i],q=e[(i+1)%e.length],below=(v,h)=>[v[0],v[1]+h,v[2]];
     bar(g,below(p,-.13),below(q,-.13),.22,.23,'#a08d6a');
     bar(g,below(p,.016),below(q,.016),.29,.16,'#858e90');
    }
    for(let i=1;i<f.ridge.length;i++)bar(g,f.ridge[i-1],f.ridge[i],.75,.46,'#899292');
   }
   for(const v of [-25.56,5.56]){
    for(let i=0;i<46;i++)box(-18.6+i*1.05,v,11.23,.095,.18,2.49,'#7e7059');
    for(let i=0;i<16;i++)box(-18.4+i*3.12,v,12.36,.55,1.32,.36,'#a38d69');
   }
  }
  {
   const g=group('stage','193893586'),base=88.65926;
   const at=(u,d,h)=>[302+.7599342*u+.65*d,base+h,-66+.65*u-.7599342*d];
   const box=(u,d,h,w,l,t,c)=>place(g,cube,...at(u,d,h),w,t,l,c,.7599342,.65);
   const arch=u=>.18+5.86*Math.sqrt(Math.max(0,1-(u/12)**2));
   // Follow the existing half-ellipse, viewed from the terraced seating.
   for(let i=-38;i<=38;i++){
    const u=i*.31,h=5.59*Math.sqrt(1-(u/12)**2);
    box(u,1.885,.04+h/2,.296,.055,h,['#827d70','#898579','#948f83','#8c887e'][(i+40)%4]);
   }
   for(const d of [4.05,6.89]){
    for(let j=-20;j<20;j++){
     const p=j*.595,q=(j+1)*.595;
     bar(g,at(p,d,arch(p)-.079),at(q,d,arch(q)-.079),.19,.158,d>5?'#a3aaad':'#494c4e');
    }
   }
   for(let i=-6;i<=6;i++){
    const u=i*1.43,h=arch(u);
    box(u,4.05,h-.32,.075,.08,.46,'#383b3b');
    box(u,4.05,h-.66,.38,.68,.42,'#313638');
    box(u,4.399,h-.66,.28,.03,.29,'#eee1bc');
   }
   for(let i=-9;i<=9;i++)box(i*1.13,-5.077,arch(i*1.13)*.49,.065,.09,arch(i*1.13)*.95,'#415463');
  }
  // MoA, 151. Thin vertical channels across the U-glass in the head-on
  // view, and the planted sides of the cantilever. OMA / Lamberts photographs.
  {
   const g=group('moa','252233408'),base=88.659263199;
   const at=(u,d)=>[-197.703+.8719*u-.48964*d,796.003+.48964*u+.8719*d];
   for(let i=0;i<71;i++){
    const u=(i+.5)*.34,lo=6.78+1.91*u/24.16;
    if(u>22)continue;
    const [x,z]=at(u,-.045);
    place(g,cube,x,base+(lo+15.51)*.5,z,.034,15.51-lo,.04,'#779497',.8719,.48964);
   }
   for(const [u,v,a,b,r] of [[25,-4,26,8,1.12],[26,9,26.4,17,1.03],[27,4,29,14,1.65],[-12,9,-12,-1,1.03]]){
    hedge(g,at(u,v),at(a,b),null,r,u,2);
   }
   for(const [u,v,r] of [[28,2,1.3],[27.5,6,1.82],[29,11,2.05],[26.4,16,1.13],[29,19,1.8],[-13,6,1.34],[-12.5,2,1.68]]){
    const [x,z]=at(u,v);
    const y=world.terrain(x,z);
    for(const [dx,dz,h,c] of [[0,0,.72,'#3d6545'],[-.34,.01,1.4,'#577d4c'],[.43,.27,1.1,'#527d49'],[.1,-.38,1.7,'#63894f']]){
     place(g,leaf,x+dx*r,y+h*r*.76,z+dz*r,1.83*r,1.45*r,1.87*r,c);
    }
   }
  }
  // Only existing marked garden beds, trimmed back from routed footways.
  for(const [name,rows] of beds)for(const [x,z,X,Z] of rows){
   const g=group('bed-'+name),seed=Math.round(Math.abs(x+z));
   hedge(g,[x,z],[X,Z],null,.72,seed,seed%3);
  }
  for(const entry of groups.values()){
   if(!entry.positions.length)continue;
   const mesh=new B.Mesh('gardens144-'+entry.name,scene),v=new B.VertexData();
   for(const k of ['positions','normals','colors','indices'])v[k]=entry[k];
   v.applyToMesh(mesh);mesh.material=material;mesh.isPickable=false;
   mesh.metadata=entry.id?{buildingId:entry.id,labelSurfaceId49:entry.id,gardens144:true}:{gardens144:true,renderGroup99:'planting'};
   if(entry.hedgeSites)mesh.metadata.hedgeSites=entry.hedgeSites;
   mesh.freezeWorldMatrix();list.push(mesh);
  }
  scene._gardens144=list;return list;
 }
 window.TourGardens144={create};
})();
