/* Campus buildings viewed along the ring road. Modelled from SNU facility
   photos F_BUILD_0000082/171/170/176 and the references in each builder.
   Heights, mullion spacing and the observatory equipment location are approximate. */
(() => {
  'use strict';
  const FUSION='347806723';
  const stone='#e0d9ca', porcelain='#f2eee3', shade='#bbb6a9', brick='#b47a60',
    brickEdge='#98604b', glass='#6d98ac', darkGlass='#39566b', frame='#426071';
  function batch(B,scene) {
    const positions=[], colors=[], indices=[], palette=new Map();
    function face(c,...points) {
      let rgb=palette.get(c);
      if (!rgb) {rgb=B.Color3.FromHexString(c);palette.set(c,rgb)}
      const n=positions.length/3;
      for(const p of points){positions.push(...p);colors.push(rgb.r,rgb.g,rgb.b,1)}
      for(let i=1;i<points.length-1;i++) indices.push(n,n+i,n+i+1);
    }
    function wall(b,i,j=(i+1)%b.p.length,reverse=false) {
      const [x,z]=b.p[i],[x2,z2]=b.p[j],L=Math.hypot(x2-x,z2-z),dx=(x2-x)/L,dz=(z2-z)/L,
        h=b.siteDatum,sign=reverse?-1:1;
      const point=(u,y,d=0)=>[x+u*dx-d*dz*sign,h+y,z+u*dz+d*dx*sign];
      function panel(a,k,y,t,d,c,inner) {
        if(k<=a || t<=y)return;
        const A=point(a,y,d),D=point(k,y,d),C=point(k,t,d),E=point(a,t,d);
        const side=(q,...ps)=>face(q,...(reverse?ps.reverse():ps));
        side(c,A,E,C,D);
        if(inner===undefined)return;
        const v=point(a,y,inner),w=point(k,y,inner),g=point(k,t,inner),f=point(a,t,inner);
        side(c,v,f,E,A);side(c,D,C,g,w);side(c,E,f,g,C);side(c,v,A,D,w);
      }
      function panes(a,k,y,t,d,n,c=glass,metal=frame,width=.075) {
        panel(a,k,y,t,d,c);
        for(let i=1;i<n;i++) {
          const u=a+(k-a)*i/n;
          panel(u-width/2,u+width/2,y,t,d+.018,metal);
        }
      }
      return {L,point,panel,panes};
    }
    function finish(name,id,solid=false) {
      if(!positions.length)return;
      const mesh=new B.Mesh(name,scene),vd=new B.VertexData(),normals=[];
      B.VertexData.ComputeNormals(positions,indices,normals);
      Object.assign(vd,{positions,indices,colors,normals});vd.applyToMesh(mesh);
      const key=id===FUSION?'fusion144-skin':'tour144-stone-glass';
      let m=scene.getMaterialByName(key);
      if(!m) {
        m=new B.StandardMaterial(key,scene);m.specularColor=B.Color3.Black();
        m.diffuseColor=B.Color3.White();m.backFaceCulling=false;m.freeze();
      }
      mesh.material=m;mesh.isPickable=solid;mesh.hasVertexAlpha=false;
      mesh.metadata={buildingId:id,labelSurfaceId49:id};
      mesh.freezeWorldMatrix();return mesh;
    }
    return {face,wall,finish};
  }
  // SNU Now 326 and SNU Alumni Magazine 11788 show the new six-storey wing.
  function build(B,scene,b) {
    if(b.id!==FUSION)return false;
    const model=batch(B,scene),p=b.p,H=24.45;
    b.base=b.foundationDatum46??b.siteDatum-.7;b.top=b.siteDatum+H;b.h=H;b.levels=6;
    b.heightRecord={groundDatum:b.siteDatum,structureHeight:H,roofElevation:b.top,
      source:'SNU 융합관 75동 · https://now.snu.ac.kr/category/3/326',uncertainty:'6층, 층고·옥상 높이 추정'};
    const roof=window.earcut(p.flat(),null,2);
    for(let i=0;i<roof.length;i+=3){
      const a=roof.slice(i,i+3).map(k=>[p[k][0],b.top,p[k][1]]);
      model.face('#c9c8b8',...a);
    }
    for(let i=0;i<p.length;i++) {
      const {L,panel,panes}=model.wall(b,i);
      panel(0,L,b.base-b.siteDatum,11.7,0,brick);
      panel(0,L,11.7,H,0,stone);
      if (i===4||i===5||L<4)continue;
      const n=Math.max(1,Math.round((L-1)/3.2)),span=(L-1)/n;
      for(let r=0;r<3;r++){
        const lo=[1.18,5.55,9.42][r];
        for(let k=0;k<n;k++) {
          const u=.5+k*span;
          panel(u+.16,u+span-.19,lo,lo+1.75,.035,brickEdge);
          panel(u+.27,u+span-.30,lo+.12,lo+1.65,.055,darkGlass);
        }
      }
      for(const lo of [12.93,16.73,20.53])panes(.43,L-.43,lo,lo+2.28,.035,n*2,'#7594a7');
      for(let j=0;j<=n;j++) {
        const a=.5+j*span;panel(a-.12,a+.12,11.77,23.4,.23,porcelain,.013);
      }
      panel(0,L,23.4,23.58,.29,porcelain,0);
    }
    const {L,panel,panes}=model.wall(b,6,4,true);
    // The south bay cantilevers over the mapped pedestrian entrance.
    panel(.18,16.6,.07,4.35,.046,darkGlass);
    panes(5.9,11.2,.14,3.8,.08,4,'#628592','#e2ded0',.115);
    panel(5.7,11.4,3.72,3.96,.15,stone,.059);
    for(let u of [2.7,13.8])panel(u,u+.64,.02,4.4,.50,stone,.015);
    panel(.02,16.9,4.33,19.96,.87,stone,.01);
    panes(.94,16,5.25,18.92,.896,5,'#7096b2','#334f65',.12);
    for(const y of [8.57,11.87,15.17])panel(.94,16,y,y+.12,.916,'#385366');
    for(const [a,k] of [[0,.97],[15.95,16.92]]) panel(a,k,4.34,19.98,1.19,stone,.869);
    for(const y of [4.34,18.94])panel(0,16.92,y,y+.97,1.21,stone,.86);
    panel(16.94,L-.04,0,11.74,.035,brick);
    for(let u of [17.9,20.2,22.5]){
      for(const y of [1.2,6.16]){
        panel(u,u+.9,y,y+3.53,.092,brickEdge);
        panel(u+.08,u+.82,y+.13,y+2.29,.126,darkGlass);
        panel(u+.08,u+.82,y+2.3,y+3.36,.126,'#c3947b');
      }
    }
    panel(24.7,L-.1,.02,12.53,.42,brick,0);
    for(const y of [1.45,6.68]){
      panel(30.1,L-1.7,y,y+3,.61,stone,.411);
      panes(30.5,L-2.1,y+.36,y+2.66,.635,9,darkGlass,shade,.15);
    }
    for(const y of [13.1,16.94,20.72]){
      panes(y===20.72?.82:16.93,39.4,y,y+2.1,.105, y===20.72?22:13,'#7896ad');
    }
    for(let x=.98;x<=39.6;x+=1.7) {
      const lo=x<16.92?19.98:x<24.7?11.83:12.55;
      panel(x,x+.26,lo,23.32,.62,porcelain,.04);
    }
    panel(39.4,L-.4,12.56,23.5,.22,stone,.02);
    panes(40.27,L-1.98,15.42,22.88,.269,5,'#567b97');
    for(let y=16.8;y<22.8;y+=1.53)panel(40.27,L-1.98,y,y+.076,.293,frame);
    for(let u of [39.4,L-1.7])panel(u,u+.61,12.64,23.42,.64,porcelain,.179);
    panes(40.3,L-1.88,12.68,14.68,.29,5,'#638395');
    panel(39.4,L-.2,14.72,15.40,.64,stone,.13);
    panel(0,L,23.31,23.56,.67,porcelain,0);
    model.finish('building-'+b.id,b.id,true);
    return true;
  }
  function durae(m,b) {
    // Faceted curtain wall of the round ground-floor hall and the straight lintel.
    for(const i of [11,12,13]) {
      const {L,panel,panes}=m.wall(b,i);
      const n=Math.round(L/1.78);
      panes(0,L,.29,7.28,.353,n,'#537d87','#b7ceca',.093);
      for(const y of [.28,1.33,3.13,4.98,6.03])panel(0,L,y,y+.083,.381,'#a1b9b9');
      panel(0,L,3.56,4.23,.386,'#49636a');
      panel(0,L,7.27,7.79,.49,stone,0);
      if(i===12) {
        for(const x of [.23,L-.64])panel(x,x+.42,.01,5.29,.774,stone,.35);
        panel(.21,L-.21,4.88,5.47,.799,porcelain,.348);
        panes(.68,L-.68,.03,3.22,.4,4,darkGlass,'#bac6c4');
      }
      if(i===13) {
        panel(2.8,L,7.81,11.82,.36,stone,.019);
        panes(0,2.8,8.16,10.86,.352,2,'#588092','#b6c7c6');
        panel(0,2.8,9.18,9.27,.379,'#b6c7c6');
        panel(0,2.8,10.85,11.55,.44,porcelain,.03);
        for(let y=8.42;y<11.8;y+=.68) panel(2.8,L,y,y+.035,.386,shade);
      }else{
        panes(.1,L-.1,8.16,10.86,.352,Math.round(L/1.55),'#588092','#b6c7c6');
        panel(0,L,9.18,9.27,.379,'#b6c7c6');
        panel(0,L,10.85,11.55,.44,porcelain,.03);
      }
    }
  }
  function agri(m,b) {
    for(const i of [0,1]) {
      const {L,panel,panes}=m.wall(b,i);
      const n=i===0?14:12,w=L/n;
      panes(0,L,22.43,25.57,.355,n*2,'#4d7177','#98aeb1',.064);
      panel(0,L,23.66,23.73,.38,'#98aeb1');
      for(let j=0;j<n;j++) {
        const t=w*(j+.5);
        panel(t-.102,t+.102,22.37,25.61,.45,stone,.346);
      }
      panel(0,L,25.56,26.16,.59,porcelain,.01);
      for(let j=1;j<=6;j++) {
        const y=4.22+(j-1)*3.6;
        panel(0,L,y,y+.12,.355,stone,.001);
      }
      // Only two stacks of inset galleries. The dark spandrel sits behind the balustrade.
      if(i!==1)continue;
      for(const [j,s] of [[.03,2.78],[8.09,11.85]]) {
        const a=w*j,k=w*s;
        for(let r=0;r<5;r++){
          const y=4.39+r*3.6;
          panes(a,k,y,y+3.33,.369,Math.round((k-a)/1.47),'#34535f','#63777b');
          panel(a,k,y,y+.78,.42,'#547778');
          panel(a,k,y+.8,y+.9,.56,frame,.414);
          panel(a,k,y+3.11,y+3.35,.72,stone,.344);
          for(let h=a+.1;h<k;h+=2.22)panel(h,h+.064,y,y+.84,.54,'#c8c8bb');
        }
        for(const x of [a,k-.23]) panel(x,x+.23,4.32,22.18,.68,brick,.326);
      }
    }
  }
  function ujeong(m,b) {
    for(const i of [3,4,5,6,7]) {
      const {L,panel}=m.wall(b,i),n=Math.max(2,Math.round(L/3.8)),sz=L/n;
      for(let k=0;k<n;k++) {
        const x=sz*(k+.5),w=sz*.353;
        for(let j=0;j<4;j++) {
          const y=4.78+j*3.60;
          panel(x-w,x+w,y,y+2.45,.184,'#86bab5');
          panel(x-w,x+w,y+.53,y+.615,.21,'#547674');
          panel(x-.036,x+.036,y,y+.53,.218,'#b5c5bd');
        }
        panel(x-w,x+w,17.93,18.58,.222,'#766f63');
        for(let l=1;l<4;l++)panel(x-w,x+w,17.93+l*.14,17.97+l*.14,.25,shade);
      }
      panel(.01,L-.01,18.59,18.96,.312,stone,0);
      if(i!==3&&i!==7) {
        panel(0,L,.02,3.57,.352,darkGlass);
        for(let j=0;j<4;j++)panel(j*L/4,j*L/4+.078,.05,3.54,.377,'#9aa9a6');
        for(const x of [0,L-.42]) panel(x,x+.42,.018,3.99,.47,stone,.012);
        panel(0,L,3.56,4.18,.5,stone,.018);
      }
    }
  }
  function health(m,b) {
    const {L,panel,panes,point}=m.wall(b,6,0);
    const a=L*.42;
    panel(a-2,L*.64,.16,19.38,.33,stone,.016);
    panes(a,L*.605,.18,18.34,.364,8,'#729fa2','#bcd1cd',.12);
    for(let y=1.64;y<18.3;y+=1.56)panel(a,L*.605,y,y+.088,.395,'#cbd6cf');
    panes(a-8.4,a-2.04,.46,15.23,.359,5,'#608691','#b5c8c7');
    for(let y=1.5;y<15;y+=1.33)panel(a-8.4,a-2.04,y,y+.079,.387,'#c5d1cb');
    panel(.08,a-2.05,15.29,18.42,.35,'#425967');
    for(let x=1.02;x<a-2.5;x+=4.38)panel(x,x+.161,15.24,18.65,.694,stone,.344);
    panel(0,a-2.03,18.50,18.77,.87,porcelain,.026);
    panel(.08,a-8.42,.44,15.15,.339,'#be896c');
    for(let i=1;i<=4;i++){
      const y=4.1+(i-1)*3.6;
      panel(.1,a-8.41,y,y+.142,.36,stone);
      panel(a-9.49,a-9.03,y-2.55,y-.68,.377,darkGlass);
    }
    // The stair flights are visible behind the central glazed strip.
    for(let j=0;j<5;j++) {
      const y=.47+j*3.47;
      m.face('#93b1b2',...[[a+.15,y],[a+.15,y+.27],[L*.605-.16,y+3.36],[L*.605-.16,y+3.09]].map(([x,t])=>point(x,t,.375)));
    }
    panel(a-8.58,L*.64,18.78,19.34,.53,stone,.33);
  }
  // SNU's 6 m radio telescope. The west lawn clearance is checked against the
  // game's paths and walls. This placement is indicative, not a surveyed pier.
  function radio(B,m,world) {
    const V=B.Vector3,Y=world.terrain(268,-494),P=(x,y,z)=>new V(268+x,Y+y,-494+z),
      vec=v=>v.asArray(),cross=V.Cross,axis=new V(-.72,.69,-.25).normalize(),
      side=cross(axis,new V(0,1,0)).normalize(),up=cross(axis,side).normalize(),O=P(0,5.05,0);
    function bar(a,b,r,c,n=5) {
      const dir=b.subtract(a).normalize(),u=cross(dir,Math.abs(dir.y)>.95?new V(1,0,0):new V(0,1,0)).normalize(),v=cross(dir,u);
      const delta=i=>u.scale(r*Math.cos(i*Math.PI*2/n)).add(v.scale(r*Math.sin(i*Math.PI*2/n)));
      for(let i=0;i<n;i++){
        const h=delta(i),k=delta(i+1);
        m.face(c,vec(a.add(h)),vec(b.add(h)),vec(b.add(k)),vec(a.add(k)));
      }
    }
    const grey='#747e80',silver='#b0b7b4',rim='#d8ded7';
    bar(P(0,-.45,0),P(0,2.63,0),.91,'#acae9f',8);
    bar(P(0,2.61,0),P(0,3.4,0),1.12,grey,8);
    const point=(r,i,offset=0)=>O.add(axis.scale(r*r/10+offset)).add(side.scale(r*Math.cos(i*Math.PI/16))).add(up.scale(r*Math.sin(i*Math.PI/16)));
    for(let i=0;i<32;i++) {
      for(let k=0;k<5;k++){
        const r=.6*k;
        const p=[vec(point(r,i)),vec(point(r+.6,i)),vec(point(r+.6,i+1))];
        if(k)p.push(vec(point(r,i+1)));
        m.face('#faf8ed',...p.reverse());
      }
      m.face(silver,...[point(3,i),point(3,i+1),point(3,i+1,-.145),point(3,i,-.145)].map(vec));
      if(i%4===0) {
        bar(point(3,i,-.11),point(.1,i,-.46),.035,grey,4);
        // Follow the dish curvature. A chord across the rim cuts through the aperture.
        bar(point(3,i,-.14),point(3,i+2,-.14),.028,grey,4);
        bar(point(3,i+2,-.14),point(3,i+4,-.14),.028,grey,4);
      }
      if(i%8===0)bar(point(2.97,i),O.add(axis.scale(2.55)),.048,silver,4);
    }
    bar(O.add(axis.scale(2.27)),O.add(axis.scale(2.68)),.15,frame,8);
    for(const i of [-1,1]){
      bar(P(0,3,0),O.add(side.scale(i*1.3)).subtract(axis.scale(.12)),.175,grey);
      const a=P(-1.6,2.42,i*1.48),b=P(1.6,2.42,i*1.48);
      bar(a,b,.128,silver);bar(P(-1.6,3.18,i*1.48),P(1.6,3.18,i*1.48),.051,rim);
      for(let j=-1;j<=1;j++)bar(P(j*1.57,2.44,i*1.48),P(j*1.57,3.2,i*1.48),.045,rim);
      bar(P(i*1.6,2.42,-1.48),P(i*1.6,2.42,1.48),.126,silver);
      bar(P(i*1.6,3.18,-1.48),P(i*1.6,3.18,1.48),.044,rim);
    }
    return Y;
  }
  function create(B,scene,world,data) {
    const models=[],res=scene.metadata?.residency123;
    const treatments={'231168242':durae,'179742149':agri,'456356711':ujeong,'297047243':health};
    for(const b of data.buildings){
      const apply=treatments[b.id],observatory=b.id==='439704947';
      if(!apply&&!observatory)continue;
      const m=batch(B,scene);
      if(observatory){
        const y=radio(B,m,world);
        const remove=world.registerLocalBlocker('radio-dish144',(x,z,r,feet)=>
          feet<y+3.28&&Math.abs(x-268)<1.67+r&&Math.abs(z+494)<1.53+r);
        scene.onDisposeObservable.addOnce(remove);
      }else apply(m,b);
      const mesh=m.finish('tour-landmark-'+b.id,b.id,observatory);
      if(observatory)mesh.metadata.solid15=true;
      models.push(mesh);
    }
    if(res) {
      let previous=-1;
      function sync(){
        const revision=res.geometryRevision();
        if(revision===previous)return;
        previous=revision;
        for(const m of models)m.isVisible=res.isBuildingReady(m.metadata.buildingId);
      }
      sync();scene.onBeforeRenderObservable.add(sync);
    }
    return {stats:{buildings:models.length,triangles:models.reduce((s,m)=>s+m.getTotalIndices()/3,0)}};
  }
  window.TourLandmarks144={build,create};
})();
