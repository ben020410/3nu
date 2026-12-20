/* SNU campus photographs F_BUILD_0000112 / F_BUILD_0000086 and SNU News
 * 121993. Original 3NU massing, floor elevations and roof meshes are retained.
 * Dimensions below estimate visible proportions, not surveyed measurements. */
(() => {
  'use strict';
  const K='238935852',M='439693757';
  const kPoint=(u,v)=>[-157+.734*u+.679*v,364-.679*u+.734*v];
  const rect=(u,v,w,d)=>[kPoint(u,v),kPoint(u+w,v),kPoint(u+w,v+d),kPoint(u,v+d)];
  function prepare(nav){
    const site=nav.landmarks30,vols=site?.volumes;
    if(!vols||vols.some(q=>q.id==='103-west-post144'))return;
    const byId=id=>vols.find(q=>q.building===K&&q.id===id);
    const wall=byId('103-west-pylon-owned0'),plinth=byId('103-stone-plinth-owned0');
    const gallery=byId('103-glazed-upper-owned0'),wing=byId('103-low-rear-wing-owned0');
    if(!wall||!plinth||!gallery||!wing||!site.details)return;
    // The old full-width solid rose above the eave, hiding an already modelled
    // gallery. Keep its entire ground footprint. Render and collision both
    // consume this same schedule before construction, even in streaming mode.
    const solid=(id,p,lo,hi,material,extra={})=>vols.push({id,building:K,p,lo,hi,material,holes:[],...extra});
    wall.hi=plinth.hi;
    // Keep the shared plinth top single-faced at the former 0.8 m overlap.
    const [w0,w1,w2,w3]=wall.p,[p0,,,p3]=plinth.p;
    const intersect=(a,b,c,d)=>{
      const vx=b[0]-a[0],vz=b[1]-a[1],ux=d[0]-c[0],uz=d[1]-c[1];
      const t=((c[0]-a[0])*uz-(c[1]-a[1])*ux)/(vx*uz-vz*ux);
      return [a[0]+t*vx,a[1]+t*vz];
    };
    wall.p=[w0,intersect(w0,w1,p0,p3),p3,intersect(w1,w2,p3,plinth.p[2]),w2,w3];
    solid('103-west-post144',rect(-23.2,-25.7,1.35,2.4),plinth.hi,gallery.hi+.64,'darkStone');
    let i=0;
    for(const [u,d] of [[-18.1,-23.1],[-18.1,-14.5],[-18.1,-6],[-18.1,3.5],[-8,3.5],[1.5,3.5],[11,3.5],[20.5,3.5],[28,3.5]]){
      const p=kPoint(u,d),r=.69,lo=plinth.hi,hi=gallery.lo;
      site.details.push({kind:'cylinder',building:K,p,r,lo,hi});
      solid('103-gallery-column144-'+i++,Array.from({length:12},(_,j)=>[p[0]+r*Math.cos(j*Math.PI/6),p[1]+r*Math.sin(j*Math.PI/6)]),lo,hi,'concrete',{hidden:true});
    }
    // A single clerestory band on the existing gallery, with the solid
    // spandrel cut from the same volume. No panel over a second glass skin.
    const sill=gallery.lo+1.55;
    solid('103-spandrel144',gallery.p,gallery.lo,sill,'darkStone');
    gallery.lo=sill;
    gallery.facade={style:'curtain',rows:1,spacing:2.75};
    // Low, flat-roofed exhibition pavilion within the outline of the north terrace.
    solid('103-exhibition144',rect(-14,7.65,25,11.7),wing.hi,wing.hi+3.5,'bronzeGlass',
      {facade:{rows:1,spacing:3.15,style:'curtain'}});
  }
  function create(B,scene,world,data){
    if(scene._tourHeritage144)return scene._tourHeritage144;
    const meshes=[],sd=scene.metadata?.residency123;
    const unit=B.VertexData.CreateBox({size:1});
    const mat=new B.StandardMaterial('tour-heritage-stone144',scene);
    mat.specularColor=new B.Color3(.045,.05,.055);
    function batch(id,local){
      const pos=[],norm=[],colors=[],ix=[];
      function block(u,v,y,w,d,h,hex){
        const [x,z]=local(u,v),[i,j]=local(u+1,v),a=i-x,b=j-z,c=B.Color3.FromHexString(hex);
        const base=pos.length/3,q=unit.positions,n=unit.normals;
        for(let k=0;k<q.length;k+=3){
          pos.push(x+a*w*q[k]-b*d*q[k+2],y+h*q[k+1],z+b*w*q[k]+a*d*q[k+2]);
          norm.push(a*n[k]-b*n[k+2],n[k+1],b*n[k]+a*n[k+2]);colors.push(c.r,c.g,c.b,1);
        }
        for(const n of unit.indices)ix.push(n+base);
      }
      function finish(){
        const m=new B.Mesh('tour-heritage-'+id,scene),vert=new B.VertexData();
        Object.assign(vert,{positions:pos,normals:norm,colors,indices:ix});vert.applyToMesh(m);m.material=mat;
        m.metadata={buildingId:id,labelSurfaceId49:id,heritage144:true};m.isPickable=false;
        m.freezeWorldMatrix();meshes.push(m);
      }
      return {block,finish};
    }
    const pale='#dedbd0',stone='#c1beb4',rail='#8f9e99',edge='#414d50',glass='#36575e';
    const library=data.buildings.find(b=>b.id===K);
    if(library){
      const y=library.base??library.siteDatum,a=batch(K,kPoint);
      const box=(u,d,h,w,l,t,color)=>a.block(u,d,y+h,w,l,t,color);
      // Flush stone cornices and the return of the band beneath the eave.
      box(5,-10,12.78,50.2,32.2,.2,stone);
      box(5,-10,12.61,49.3,31.3,.14,edge);
      box(5,-10,7.84,48.85,30.85,.28,edge);
      box(-21.9,-10,2.56,4.5,31.98,.14,edge);
      box(5,-10,9.35,48.72,30.72,.096,edge);
      // The inner screen reads as a softly gridded surface between columns.
      for(const h of [3.4,4.22,5.04,5.86,6.68,7.5]){
        box(-17.04,-10.5,h,.08,16.98,.052,rail);
        box(4,-1.96,h,41.96,.08,.052,rail);
      }
      box(-1.5,13.5,9.55,26.55,13.22,.31,pale);
      box(-1.5,13.5,9.35,26.1,12.8,.12,edge);
      box(-1.5,13.5,9.73,25.98,12.67,.075,stone);
      for(const s of [-1,1])box(-1.5,13.5+5.89*s,6.37,25.6,.54,.6,stone);
      // Three open terrace edges, using slender posts and rails above the
      // existing glass. Preserve the original window and doorway geometry.
      for(const d of [6.96,7.37]){
        box(-3,23.78,d,65.72,.065,.068,rail);
        for(const i of [-35.75,29.75])box(i,15,d,.066,17.6,.066,rail);
      }
      for(let i=0;i<=25;i++)box(-35.75+65.5*i/25,23.78,6.69,.086,.086,1.38,rail);
      for(const s of [-35.75,29.75])for(let j=0;j<7;j++)box(s,6.25+j*2.5,6.69,.086,.086,1.38,rail);
      a.finish();
    }
    const museum=data.buildings.find(b=>b.id===M);
    if(museum){
      // West-facing, low end of the museum beside the curved gallery.
      // Tangent follows the original part1 wall. Positive depth faces west.
      const y=museum.siteDatum,omega=Math.atan2(641.339-616.966,-15.33+17.228);
      const ax=Math.cos(omega),az=Math.sin(omega);
      const point=(u,d)=>[-17.228+ax*u-az*d,616.966+az*u+ax*d];
      const a=batch(M,point);
      const box=(u,d,h,w,l,t,tone)=>a.block(u,d,y+h,w,l,t,tone);
      box(5.8,.045,2.56,22.4,.05,4.94,glass);
      box(5.8,.17,4.96,22.65,.32,.3,edge);
      box(5.8,.17,.126,22.68,.32,.22,edge);
      for(let i=0;i<=12;i++){
        const u=5.8+(i-6)*1.855;
        box(u,.122,2.54,.094,.16,4.75,edge);
      }
      for(const i of [-1,1]){
        box(5.8+i*4.21,.26,2.55,.77,.64,5.07,stone);
        box(5.8+i*4.21,.59,2.55,.59,.05,5.07,rail);
        box(5.8+i*11.32,.23,2.55,.36,.56,5.07,stone);
        box(5.8+i*1.855,.2,1.65,.12,.09,2.86,stone);
        box(5.8+i*.145,.21,1.52,.06,.09,.76,'#d2bc8b');
      }
      box(5.8,.143,3.09,22.45,.092,.105,rail);
      box(5.8,.75,5.42,23.33,1.56,.81,pale);
      box(5.8,.782,5.913,23.6,1.63,.18,edge);
      box(5.8,.75,4.987,23.35,1.54,.085,edge);
      a.finish();
      const tex=new B.DynamicTexture('tour-museum-title',{width:512,height:96},scene,true);
      const c=tex.getContext();c.font='700 75px "Apple SD Gothic Neo",sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#89560c';c.fillText('박    물    관',256,51);
      tex.update(true);tex.hasAlpha=true;
      const lettering=new B.StandardMaterial('tour-museum-bronze',scene);
      lettering.diffuseTexture=tex;lettering.useAlphaFromDiffuseTexture=true;
      lettering.transparencyMode=B.Material.MATERIAL_ALPHATEST;
      lettering.specularColor=B.Color3.Black();lettering.emissiveColor=new B.Color3(.16,.125,.06);
      const plate=B.MeshBuilder.CreatePlane('tour-heritage-museum-title',{width:4.35,height:.74},scene);
      const [x,z]=point(5.8,1.568);
      plate.position.set(x,y+5.42,z);plate.rotation.y=Math.PI-omega;plate.material=lettering;
      plate.metadata={buildingId:M,labelSurfaceId49:M,heritage144:true};
      plate.isPickable=false;plate.freezeWorldMatrix();meshes.push(plate);
    }
    if(sd){
      let prior=-1;
      const sync=()=>{
        const rev=sd.geometryRevision();if(rev===prior)return;prior=rev;
        const loaded=sd.isBuildingReady(M+'-part1');
        for(const m of meshes)if(m.metadata.buildingId===M)m.isVisible=loaded;
      };
      sync();scene.onBeforeRenderObservable.add(sync);
    }
    return scene._tourHeritage144={meshes,stats:{batches:meshes.length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)}};
  }
  window.TourHeritage144={prepare,create};
})();
