/* 3NU • street elevations, drawn against our existing building frames.
 * References: SNU map F_BUILD_0000058, 0000091, 0000179; SNU News 71890;
 * EAN 432898; OMA and Lamberts, National University Museum of Art.
 * Dimensions are visual estimates. Existing terrain, entrances and decks stay authoritative.
 */
(() => {
  'use strict';
  const OBS='439703632', ARTS='439693758', MUSEUM='252233408', E1='228476658', E2='482207537';
  function create(B,scene,world,data){
    if(scene._tourArchitecture144)return scene._tourArchitecture144;
    const unit=B.VertexData.CreateBox({size:1}), meshes=[], material=new B.StandardMaterial('architecture144',scene);
    material.specularColor=new B.Color3(.055,.065,.07);
    const ink='#273e4c',glass='#406575',ivory='#e5e7e0',edge='#899b9e',steel='#b6c2c2',terra='#b56b4c';
    // One static vertex-colour draw per building. The local v axis points left of u in plan.
    function batch(id,x,z,base,dx,dz,scale=1){
      const length=Math.hypot(dx,dz);
      let a=dx/length,b=dz/length;
      function spine(A,D){
        const l=Math.hypot(D[0]-A[0],D[1]-A[1]);
        x=A[0];z=A[1];a=(D[0]-x)/l;b=(D[1]-z)/l;return l;
      }
      function panel(lo,hi,bottom,top,d,hex){
        const start=positions.length/3,c=B.Color3.FromHexString(hex);
        for(const [u,h] of [[lo,bottom],[lo,top],[hi,top],[hi,bottom]]){
          positions.push(x+scale*(a*u-b*d),base+h*scale,z+scale*(b*u+a*d));
          normals.push(-b,0,a);colors.push(c.r,c.g,c.b,1);
        }
        indices.push(start,start+1,start+2,start,start+2,start+3);
      }
      const positions=[],normals=[],colors=[],indices=[];
      function box(u,v,y,w,d,h,hex,tilt=0){
        const c=B.Color3.FromHexString(hex),start=positions.length/3,q=unit.positions,n=unit.normals;
        const cs=Math.cos(tilt),sn=Math.sin(tilt);
        for(let i=0;i<q.length;i+=3){
          const s=u+w*q[i]*cs-h*q[i+1]*sn,t=v+d*q[i+2],up=y+w*q[i]*sn+h*q[i+1]*cs;
          positions.push(x+scale*(s*a-t*b),base+scale*up,z+scale*(s*b+t*a));
          const nx=cs*n[i]-sn*n[i+1];
          normals.push(a*nx-b*n[i+2],sn*n[i]+cs*n[i+1],b*nx+a*n[i+2]);
          colors.push(c.r,c.g,c.b,1);
        }
        for(const j of unit.indices)indices.push(start+j);
      }
      function finish(){
        const m=new B.Mesh('tour-architecture-'+id,scene),vd=new B.VertexData();
        Object.assign(vd,{positions,normals,colors,indices});vd.applyToMesh(m);m.material=material;
        m.metadata={buildingId:id,labelSurfaceId49:id,architecture144:true};m.isPickable=false;
        m.freezeWorldMatrix();meshes.push(m);return m;
      }
      return {box,finish,length,spine,panel};
    }
    // The observation station has a deep white window bay between solid end returns.
    const obs=data.buildings.find(b=>b.id===OBS);
    if(obs){
      const [[x,z],[r,t]]=obs.p.slice(2),o=batch(OBS,x,z,obs.base??obs.siteDatum,r-x,t-z),{box}=o;
      for(const [u,w,h] of [[1.44,2.82,12.68],[20.42,3.98,13.32]]){
        box(u,.97,h/2,w,2.96,h,'#d4d7cf');
        box(u,.97,h+.06,w+.09,3.05,.12,edge);
        for(const y of [3.95,7.55,11.15])box(u,-.524,y,w,.06,.06,edge);
      }
      box(21.42,-.59,7.12,1.61,.22,8.62,ink);
      for(let i=0;i<5;i++)box(20.77+i*.325,-.73,7.12,.07,.13,8.62,edge);
      box(19.68,-.54,12.36,1.25,.09,.65,ink);
      for(let i=0;i<4;i++)box(19.68,-.61,12.11+i*.16,1.24,.14,.07,edge);
      const u=10.61,w=15.75;
      box(u,-.22,1.8,w,.26,3.55,'#3f5155');
      box(u,-.37,1.62,4.65,.14,3.12,'#c0c5bb');
      for(const v of [5.55,15.64]){
        box(v,-.37,1.47,3.86,.15,2.86,'#30444b');
        box(v,-.47,1.47,.08,.1,2.86,edge);
        box(v,-.47,2.38,3.85,.1,.075,edge);
      }
      for(const v of [3.27,7.95,13.23,17.97])box(v,-.46,1.86,.5,.63,3.72,ivory);
      for(const y of [3.61,7.21,10.82]){
        box(u,-.38,y+.55,w,.96,1.1,'#dbdeda');
        box(u,-.884,y+.52,w,.06,.042,edge);
        box(u,-.882,y+.015,w,.12,.105,steel);
        for(let i=1;i<5;i++)box(u-w/2+w*i/5,-.89,y+.55,.045,.05,1.09,edge);
      }
      for(const y of [5.96,9.56]){
        box(u,-.44,y,w,.52,2.51,'#557381');
        for(let i=0;i<=5;i++)box(u-w/2+w*i/5,-.796,y,.22,.35,2.55,steel);
        for(let i=0;i<5;i++)box(u-w/2+w*(i+.5)/5,-.73,y,.062,.15,2.55,ivory);
        box(u,-.73,y+.87,w,.13,.066,steel);
      }
      const m=o.finish(),stream=scene.metadata?.residency123;
      if(stream){
        let revision=-1;
        const sync=()=>{const next=stream.geometryRevision();if(next===revision)return;revision=next;m.isVisible=stream.isBuildingReady(OBS);};
        sync();scene.onBeforeRenderObservable.add(sync);
      }
    }
    // Rather than duplicating the angled glass roof, tint the existing flat waterproofing.
    const roof=scene.getMeshByName('building-'+ARTS+'-arts78-roof');
    if(roof){
      roof.material.diffuseColor=B.Color3.FromHexString('#7ba47c');
      const bay=batch(ARTS,81.849,346.956,88.659263199,39.95,-12.939),{box,length:L}=bay;
      const w=.75*L,centre=.575*L;
      // Continuous projecting glass, exposed side returns and a folded sill.
      box(centre,.75,9.74,w+.45,1.55,.7,terra);
      box(centre,.78,11.6,w,1.35,3.03,'#3f6677');
      box(centre,.84,13.18,w+.32,1.68,.16,steel);
      box(centre,1.54,10.14,w+.12,.18,.16,ink);
      for(let i=0;i<=14;i++)box(centre-w/2+w*i/14,1.49,11.58,.096,.19,3.06,ink);
      box(centre,1.485,11.03,w,.13,.077,ink);
      for(let i=0;i<7;i++){
        const v=-2.32-i*1.46;
        box(37.22,v,19.53,2.42,1.3,.36,edge);
        box(37.22,v,20.29,2.27,1.25,1.34,ivory);
        box(38.37,v,20.38,.115,.97,.85,glass);
        box(37.22,v,20.99,1.86,1.04,.095,ink);
        for(let j=0;j<3;j++)box(36.69+.53*j,v,21.063,.08,1,.075,edge);
      }
      for(const v of [-2.43,-11.02])box(37.22,v,19.48,2.73,.14,.23,steel);
      bay.finish();
    }
    // MoA's U-glass screen sits in front of the truss. Keep all new posts behind it.
    const back=scene.getMeshByName('building-'+MUSEUM+'-landmark44-151-uglassBack');
    if(back){
      back.material.diffuseColor=B.Color3.FromHexString('#486c70');
      const a=batch(MUSEUM,-197.703,796.003,88.659263199,21.074,11.835),{box,length:L}=a;
      for(let i=0;i<=6;i++){
        const lo=6.72+1.92*i/6;
        box(.105+(L-.21)*i/6,.215,(lo+15.61)/2,.22,.225,15.61-lo,'#e1ebe1');
      }
      box(L/2,.36,9.15,L,.17,.17,steel,Math.atan2(1.72,L));
      box(L/2,-.065,15.84,L+.25,.27,.082,ink);
      box(L/2,-.06,16.05,L+.27,.37,.09,ivory);
      // Splayed reveal of the small projecting opening in the last bay.
      for(let i=0;i<8;i++){
        const t=(i+.5)/8;
        box(L-2+t*1.91,-.13,12.16+t*.34,.242,.39,.72+.71*t,'#679092');
      }
      box(L-1.05,-.351,12.885,2.1,.17,.102,ivory,.355);
      box(L-1.05,-.351,11.79,1.99,.17,.095,ivory);
      box(L-1.99,-.35,12.16,.105,.18,.85,ivory);
      box(L-.105,-.35,12.51,.105,.18,1.51,ivory);
      a.finish();
    }
    // Modulate the original glass vertices, not the shared material used by 300 and 303.
    function tint(id,base,h){
      const mesh=scene.getMeshByName('building-'+id+'-engineering35-glass');
      if(!mesh)return false;
      const points=mesh.getVerticesData(B.VertexBuffer.PositionKind),colors=new Float32Array(points.length/3*4);
      for(let i=0,k=0;i<points.length;i+=3){
        const t=Math.max(0,Math.min(1,(points[i+1]-base)/h));
        colors[k++]=.53+.62*t;colors[k++]=.73+.49*t;colors[k++]=.89+.45*t;colors[k++]=1;
      }
      mesh.setVerticesData(B.VertexBuffer.ColorKind,colors,false,4);return true;
    }
    if(tint(E1,100.2730687,64.6)){
      const a=batch(E1,53,-948,100.2730687,0,-1,.34),{box}=a;
      for(const u of [317,362]){
        box(u,-106.46,95,3.68,.46,189.9,ink);
        for(const e of [-2,2])box(u+e,-106.55,95,.33,.56,190,edge);
        for(let i=0;i<10;i++){
          box(u,-106.79,15+i*18,3.19,.33,4.15,steel);
          box(u,-106.87,12.81+i*18,3.41,.56,.36,ink);
        }
      }
      for(const [u,y] of [[295.5,158],[295.5,140],[295.5,122],[344.5,93],[386.5,153],[386.5,72]]){
        box(u,-106.45,y,6.49,.3,1.47,ink);
        box(u,-106.69,y+.7,6.86,.82,.23,edge);
      }
      for(const y of [5.5,15.5,25.5,35.5])box(161,-100.63,y,233.7,.28,.21,edge);
      a.finish();
    }
    if(tint(E2,97.8730687,39.7)){
      const a=batch(E2,18,-1110,97.8730687,0,-1,.62),{box}=a;
      for(const u of [133.55,152.25]){
        for(const sign of [-1,1])box(u+.65*sign,4.87,33,.14,.6,52,ink);
        for(let i=0;i<7;i++)box(u,4.88,8.6+8*i,1.1,.62,1.01,steel);
      }
      // Align the folded shadow boxes with the tower's own 24-row curtain wall.
      for(let i=1;i<8;i++){
        const y=i*64.03/8-.45;
        for(const [from,to] of [[119.35,132.9],[134.2,151.6],[152.9,166.13]]){
          box((from+to)/2,4.981,y,to-from,.138,.78,'#496579');
        }
        box(119.5,37.1,y,.135,64.52,.78,'#425f70');
      }
      a.finish();
    }
    // The campus map's photographs show different elevations even among the
    // adjacent residence halls. All dimensions below are local to the existing
    // footprint. A change in the streaming revision never spawns more detail.
    const stream=scene.metadata?.residency123,streamed=[],registered=new Map();
    const building=id=>data.buildings.find(b=>b.id===id);
    function exterior(id){
      const b=building(id),p=b.p,o=batch(id,0,0,b.siteDatum,1,0);
      const wall=(i,j=(i+1)%p.length)=>o.spine(p[i],p[j]);
      function commit(key=id){const m=o.finish();streamed.push([m,key]);registered.set(id,m);}
      return {...o,wall,commit};
    }
    function digits(box,text,u,v,y,h,color,dir=1){
      const paths={
        0:[[.04,.65],[.11,.90],[.32,.99],[.53,.90],[.61,.65],[.61,.35],[.53,.1],[.32,.02],[.11,.1],[.04,.35],[.04,.65]],
        3:[[.07,.92],[.24,.99],[.47,.96],[.59,.86],[.6,.70],[.51,.57],[.32,.51],[.47,.49],[.6,.39],[.63,.25],[.55,.10],[.33,.02],[.13,.05],[.045,.15]],
        1:[[.11,.78],[.37,1],[.37,0]],
        2:[[.03,.79],[.14,.95],[.31,1],[.49,.98],[.61,.84],[.60,.69],[.51,.53],[.03,.04],[.64,.04]],
        5:[[.61,.98],[.10,.98],[.06,.57],[.23,.64],[.44,.63],[.59,.53],[.64,.32],[.56,.11],[.37,.01],[.17,.03],[.02,.17]],
        6:[[.57,.93],[.41,.99],[.21,.95],[.09,.76],[.04,.4],[.09,.16],[.21,.04],[.41,.02],[.58,.11],[.62,.31],[.55,.47],[.42,.54],[.23,.53],[.065,.41]],
        7:[[.02,.99],[.64,.99],[.21,.01]]
      };
      for(const d of text){
        const p=paths[d];
        for(let i=1;i<p.length;i++){
          const [a,b]=p[i-1],[c,f]=p[i];
          box(u+dir*h*(a+c)/2,v,y+h*(b+f)/2,h*(Math.hypot(c-a,f-b)+.04),.065,h*.117,color,Math.atan2(f-b,dir*(c-a)));
        }
        u+=dir*h*.82;
      }
    }
    // 75. SNU Now 326. Deep jambs on the main glazed box, high-level fins,
    // continuous lintel and the number on the upper parapet.
    const fusion=exterior('347806723');
    {
      const {box,wall,commit}=fusion,L=wall(6,4),stone='#d9d4c5',seal='#9f9b90';
      box(L/2,-.53,23.94,L+.07,1.10,1.0,stone);
      box(L/2,-1.09,23.5,L+.21,.17,.092,ivory);
      for(let u=4.7;u<L;u+=3.25)box(u,-1.095,23.95,.032,.04,.96,seal);
      digits(box,'75',1.05,-1.122,23.54,.79,ink);
      box(8.51,-.935,4.31,16.9,1.82,.27,seal);
      for(const u of [.47,16.43]){
        box(u,-1.14,12.09,.91,1.15,15.53,stone);
        box(u,-1.728,12.09,.94,.08,15.53,ivory);
      }
      box(8.47,-1.247,19.49,16.96,1.16,1.17,ivory);
      box(8.47,-1.31,18.849,15.06,1.04,.104,seal);
      for(const y of [8.63,11.93,15.23])box(8.46,-.984,y,15.02,.111,.11,ink);
      for(let i=1;i<5;i++)box(.94+i*3.012,-.984,12.03,.099,.111,13.59,ink);
      for(let i=0;i<3;i++){
        const u=18.35+2.3*i;
        for(const y of [1.2,6.16])box(u,-.245,y+.10,1.03,.43,.104,seal);
      }
      for(const y of [1.45,6.68]){
        box((30.1+L-1.7)/2,-.716,y+.12,L-31.8,.68,.245,stone);
        box((30.1+L-1.7)/2,-.75,y+2.9,L-31.8,.75,.22,ivory);
        box((30.5+L-2.1)/2,-.732,y+2.19,L-32.6,.08,.088,steel);
        for(let i=0;i<=9;i++)box(30.5+i*(L-32.6)/9,-.76,y+1.54,.123,.22,2.56,edge);
      }
      // The long brickwork below the upper sunshades is individually coursed.
      for(let y=3.8;y<12.54;y+=.35)if(y<6.6||y>9.7)box((24.8+L)/2,-.436,y,L-25,.04,.025,'#9d644f');
      for(const y of [12.88,16.72,20.52]){
        const a=y>20?1.01:16.98;
        box((a+39.4)/2,-.29,y,39.4-a,.55,.098,stone);
      }
      commit();
    }
    // 316. Three separate horizontal bands turn the corners above a deeply
    // shaded lower storey. The generic four-ribbon frame is retired as a unit.
    const hall=exterior('439703637');
    {
      const {box,wall,commit,panel}=hall;
      for(let i=0;i<10;i++){
        const L=wall(i),cols=Math.max(2,Math.round(L/3.12));
        box(L/2,.057,2.03,L,.12,4.12,'#3c5055');
        for(let j=0;j<cols;j++){
          panel(L*j/cols+.08,L*(j+1)/cols-.06,.21,3.82,.131,'#415e64');
          panel(L*j/cols+.067,L*(j+1)/cols-.064,3.18,3.24,.144,'#243943');
        }
        for(let j=0;j<=Math.floor(L/6);j++){
          const u=L<6?L/2:.45+j*(L-.9)/Math.floor(L/6);
          box(u,.175,2.14,.46,.42,4.41,'#989891');
        }
        for(let row=0;row<3;row++){
          const lo=4.13+4.1*row,d=[.94,.59,.92][row];
          box(L/2,d*.48,lo+.42,L+1.93*d,d,.94,'#a7aba8');
          box(L/2,d*.5,lo-.077,L+2*d,d+.025,.176,'#354346');
          box(L/2,d-.046,lo+.85,L+2*d+.028,.164,.155,'#d6d6cf');
          const glaze=d-.249;
          box(L/2,glaze*.50,lo+1.99,L+1.92*glaze,glaze,2.16,'#8a9fa5');
          for(let j=0;j<cols;j++){
            const u=L*(j+.5)/cols;
            box(u,glaze+.044,lo+2.0,.101,.185,2.15,'#4d5d62');
            panel(u+.09,u+L/cols*.46,lo+1.02,lo+2.90,glaze+.008,'#91a7aa');
          }
          box(L/2,glaze+.04,lo+2.73,L,.11,.055,edge);
          box(L/2,d*.49,lo+3.54,L+2*d,d+.03,1.058,'#c3c4bc');
          box(L/2,d*.5,lo+3.01,L+2*d+.044,d+.035,.122,'#4a5454');
          for(let j=1;j<cols;j++)panel(j*L/cols-.017,j*L/cols+.017,lo+3.04,lo+4.05,d+.014,'#969f9c');
        }
        box(L/2,.395,16.83,L+1.69,.924,.736,'#d0d0c9');
        box(L/2,.5,17.24,L+1.87,1.02,.105,edge);
      }
      commit();
    }
    // 221. The playing-field elevation has a glazed circulation core. Its
    // open roof canopy and the entrance lintel are visible in F_BUILD_0000176.
    const health=exterior('297047243');
    {
      const {box,wall,commit}=health,L=wall(6,0),a=L*.42,b=L*.605;
      const stone='#e1ddcf',iv='#eee9dd',brick='#c08a67';
      box((a+b)/2,.541,19.11,b-a+3.36,.92,.78,stone);
      for(const u of [a-.8,b+.82]){
        box(u,.457,9.77,1.55,.81,19.32,stone);
        for(let j=1;j<11;j++)box(u,.88,j*1.74,1.55,.035,.035,'#b7b6ae');
      }
      box(a*.5-1.04,1.27,18.88,a-1.25,2.66,.265,iv);
      box(a*.5-1.04,1.27,18.68,a-1.24,2.65,.095,'#7a817e');
      box(a*.5-1.04,1.19,15.19,a-1.67,2.44,.195,stone);
      box(a*.5-1.04,1.19,15.055,a-1.74,2.429,.092,edge);
      for(let u=1.1;u<a-2.34;u+=4.38)box(u,.852,16.966,.199,.71,3.45,stone);
      box(a-5.05,.98,3.14,7.08,1.93,.24,iv);
      box(a-5.05,1.03,3.0,7.02,1.91,.096,edge);
      for(let j=0;j<=3;j++)box(a-7.62+1.75*j,.478,1.55,.105,.18,2.76,steel);
      box(a-5,.398,1.47,5.4,.133,2.77,'#36535d');
      box(8.13,.33,10.29,15.49,.19,8.8,brick);
      for(let y=6.15;y<14.7;y+=.42)health.panel(.49,15.79,y,y+.016,.431,'#ae765a');
      for(const y of [6.23,9.23,12.25])box(8.13,.458,y,15.56,.144,.145,stone);
      digits(box,'221',10.5,.494,10.42,1.23,'#134976',-1);
      for(let i=0;i<=4;i++){
        const u=b+1.74+i*(L-b-2.8)/4;
        box(u,.45,1.96,.52,.67,3.94,iv);
      }
      box((b+L+1.67)/2,.288,1.95,L-b-1.65,.42,3.84,'#465457');
      box((b+L+1.67)/2,.68,3.99,L-b-1.58,1.31,.21,stone);
      // SNU 221. The light stair enclosure and its intermediate landings
      // read separately from the adjoining dark curtain wall in the photo.
      const width=b-a;
      for(let i=0;i<=4;i++)box(a+i*width/4,.545,9.64,.077,.1,17.94,'#cedad7');
      for(let j=0;j<10;j++)box((a+b)/2,.548,1.38+j*1.76,width,.086,.07,steel);
      for(let i=0;i<5;i++)box((a+b)/2,.613,2.52+i*3.47,width-.32,.06,.098,iv,.282);
      // Courtyard wall, not the sports field facade. p[5] is the mapped
      // 4563745385 doorway. Use the building's existing glass and stone tones.
      const door=wall(4,5);
      wall(4,6);
      box(door,.21,1.42,4.14,.32,2.84,stone);
      box(door,.397,1.36,3.78,.13,2.72,ink);
      for(const offset of [-1.41,-.51,.51,1.41]){
        box(door+offset,.477,1.165,Math.abs(offset)<1?.948:.764,.06,2.09,glass);
        box(door+offset,.478,2.49,Math.abs(offset)<1?.948:.764,.062,.324,'#72949b');
      }
      for(const offset of [-.135,.135])box(door+offset,.563,1.02,.054,.11,.54,iv);
      box(door,.824,2.94,4.64,1.77,.19,iv);
      box(door,.89,2.795,4.42,1.56,.092,edge);
      commit();
    }
    // SNU map photographs for 2 and 36. Keep the authored wall segments,
    // floor heights and opening centres. Both finishes share the existing
    // streaming group of their parent, including after unloading and return.
    {
      const id='167983080',hum=exterior(id),{box}=hum;
      const L=hum.wall(3),s=building(id).officialProfile;
      const bays=Math.round(L/s.windowSpacing),pitch=L/bays;
      // The long brick elevation has a projecting pale soffit, short paired
      // upper windows and closely spaced grilles at pedestrian level.
      box(L/2,.62,s.height+.04,L+.92,1.56,.32,ivory);
      box(L/2,.995,s.height-.18,L+.76,.8,.105,'#afa894');
      for(let j=0;j<bays;j++){
        const u=(j+.5)*pitch,w=.7*pitch;
        for(let k=1;k<10;k++)box(u+(k/10-.5)*w,.215,1.65,.049,.058,1.5,steel);
        for(const y of [5.85,9.45,13.05])box(u,.151,y,.113,.108,1.5,ink);
        box(u,.19,12.445,w+.27,.34,.505,'#85665a');
        box(u,.19,13.734,w+.27,.34,.327,'#85665a');
        box(u,.215,13.14,.35,.315,.92,'#85665a');
        for(const y of [6.62,10.22])box(u,.39,y,w+.23,.49,.12,ivory);
      }
      // Node 4564750849 sits at p[1], on the return of the west wing.
      // Leave the rail and the corner path clear. The canopy is overhead.
      const [south,corner,north]=building(id).p;
      const unitTo=v=>{
        const x=v[0]-corner[0],z=v[1]-corner[1],len=Math.hypot(x,z);
        return [x/len,z/len];
      };
      const back=unitTo(south),front=unitTo(north);
      hum.spine(corner,corner.map((v,i)=>v+front[i]-back[i]));
      box(0,.29,1.49,3.98,1.02,2.98,ivory);
      box(0,.832,1.405,3.44,.128,2.81,ink);
      for(const side of [-1,1]){
        box(side*.555,.919,1.15,1.013,.064,2.12,glass);
        box(side*1.397,.919,1.15,.545,.064,2.12,'#789399');
        box(side*.125,.997,1.03,.048,.104,.52,ivory);
      }
      box(0,.918,2.52,3.33,.063,.398,'#76919a');
      box(0,.944,2.985,4.41,2.22,.204,ivory);
      box(0,1.038,2.841,4.29,1.97,.08,edge);
      hum.commit();
    }
    {
      const id='347806719',eng=exterior(id),{box}=eng,s=building(id).officialProfile;
      const L=eng.wall(3),bays=Math.round(L/5.9),pitch=L/bays;
      // Open roof guard above the eave, and dark transoms in the classroom
      // windows. No new support lands on the paths in front of the hall.
      box(L/2,.22,s.height+.78,L+.22,.29,.19,ivory);
      box(L/2,.22,s.height+.06,L+.22,.38,.18,ivory);
      for(let k=0;k<=bays*2;k++)box(k*pitch/2,.22,s.height+.41,.18,.22,.72,ivory);
      let y=0;
      for(const h of s.floorHeights){
        box(L/2,.346,y+.756,L,.22,.395,'#775e55');
        for(let j=0;j<bays;j++){
          const u=(j+.5)*pitch;
          box(u,.247,y+2.36,pitch*.74,.07,.055,ink);
          for(const d of [-.186,.186])box(u+d*pitch,.255,y+1.88,.071,.063,1.7,ink);
        }
        y+=h;
      }
      box(L/2,.507,s.height-.325,2.49,.265,.91,ivory);
      digits(box,'36',L/2+.53,.65,s.height-.677,.735,'#46737d',-1);
      eng.commit();
    }
    // The 300 terrace, soffit and oval reading room follow the published KIRA
    // west elevation. Keep the front access break and both arcs of the door free.
    if(tint('430289534',103.0930687,18)){
      const m=batch('430289534',62,-869,103.0930687,0,-1,.30),{box}=m;
      const timber=scene.getMeshByName('building-430289534-engineering35-timber');
      if(timber){
        const mat=timber.material.clone('engineering300-timber144');
        mat.diffuseColor=B.Color3.FromHexString('#b96037');timber.material=mat;
      }
      const west=[0,5.05,9.09,15.15,20.2,24.24,29.29,35.35,39.39,44.44,49.49,53.54,59.6,64.65,69.7,73.74,79.8,84.85,88.89,94.95];
      for(const u of west)box(u+.094,-.24,36.6,.313,.49,46.37,'#b2c5cd');
      digits(box,'300',90,-.628,55.03,3.31,ivory);
      for(const x of [0,100])box(x,-.25,36.81,.46,.65,46.59,'#e7e2da');
      box(50,-.36,13.25,100.58,.84,.46,'#263746');
      box(50,-.22,59.84,100.72,.8,.4,'#dfe6e4');
      for(let i=0;i<6;i++)box(50,.42+i*.96,13.088,99.76,.38,.123,'#976b48');
      box(64,4.08,8.42,14.36,4.41,.6,ink);
      box(64,1.96,8.78,14.7,.37,.17,steel);
      for(let i=0;i<32;i++){
        const p=j=>[62+.3*(5+21*Math.sin(j*Math.PI/16)),-869-.3*(158+28*Math.cos(j*Math.PI/16))];
        const len=m.spine(p(i),p(i+1))/.3;
        box(len/2,-.09,6.63,len+.13,.44,.33,'#364754');
        box(len/2,-.02,18.14,len+.09,.37,.38,ivory);
        box(.08,-.03,12.34,.106,.238,11.2,'#879799');
        if(i!==23&&i!==24){
          box(len/2,.24,3.32,len+.09,.31,6.18,'#4b7378');
          box(len/2,-.043,4.97,len,.12,.105,steel);
        }
      }
      m.finish();
    }
    // Museum. Deep door reveals and the limestone joint lines turn the
    // curved wall. No dated exhibition poster is made into a permanent sign.
    const museum=exterior('439693757');
    {
      const {box,wall,commit,panel}=museum;
      wall(18);
      for(let i=0;i<6;i++){
        const x=5.8+(i-2.5)*1.855;
        box(x,.22,2.45,1.7,.196,4.32,i===2||i===3?'#263937':'#30484b');
      }
      for(const i of [-1,1]){
        box(5.8+i*4.02,.518,2.49,.31,.96,4.92,'#7b8884');
        box(5.8+i*1.86,.405,1.58,.128,.42,2.88,edge);
        box(5.8+i*.079,.46,1.56,.056,.081,2.92,steel);
        box(5.8+i*.191,.534,1.44,.055,.08,.62,'#e2c597');
      }
      box(5.8,.427,3.055,7.9,.35,.14,'#91a59f');
      for(const u of [1.58,10.02])box(u,.675,2.52,.588,.17,4.78,'#7e7970');
      for(let j=0;j<12;j++)box(5.8+(j-5.5)*1.855,.224,4.416,1.69,.17,.403,'#435b5b');
      box(5.8,1.16,4.868,22.89,1.17,.155,'#34474c');
      const long=museum.spine([-25.873144,605.07986],[44.49793,598.24762]);
      for(let y=7.56;y<11.9;y+=1.16)panel(.06,long-.1,y,y+.029,.055,'#aaa89e');
      for(let u=.74;u<long;u+=1.56)panel(u,u+.037,6.88,11.72,.054,'#bbb7ad');
      for(const i of [11,12,13,14,15,16,17]){
        const l=wall(i),max=i<=14?14.4:6.53;
        for(let y=1.172;y<max-.3;y+=1.16)panel(.008,l-.009,y,y+.032,.044,'#b9b6ac');
        for(let u=1.5;u<l-.05;u+=1.52)panel(u,u+.023,.05,max-.088,.046,'#c1bdb3');
        if(i<=14)box(l*.5,.066,14.385,l+.084,.247,.302,'#40474a');
      }
      commit('439693757-part1');
    }
    // Residence blocks. Preserve every opening in the pre-authored balconies;
    // only deepen the existing recesses at 902 and 905. Photos 192,194–197.
    function stair(h,u,w,top,rows){
      h.box(u,.142,top/2,w,.318,top,'#3e575c');
      for(const dir of [-1,1])h.box(u+dir*(w/2+.18),.215,top/2,.38,.59,top,'#e6ddca');
      for(let i=0;i<rows;i++){
        const y=3.32+2.9*i;
        h.box(u,.344,y,w,.23,.38,'#d2cdbd');
        h.box(u,.328,y-.55,w,.12,.066,steel);
        h.box(u,.335,y-1.61,.066,.11,2.26,steel);
      }
    }
    function porch(h,u){
      h.box(u,.18,1.46,4.38,.34,2.91,'#354c51');
      for(const dx of [-2.12,0,2.12])h.box(u+dx,.42,1.41,.112,.184,2.77,steel);
      h.box(u,.46,2.13,4.28,.15,.088,steel);
      h.box(u,.883,2.951,4.87,1.815,.295,'#eee4d2');
      h.box(u,.934,2.77,4.69,1.74,.11,'#796a59');
    }
    function gallery(h,n,rowCount){
      const L=h.wall(n),w=L*.72;
      for(let i=0;i<rowCount;i++){
        const y=3.6+i*2.9;
        h.box(L/2,.595,y+.13,w+.48,1.38,.215,'#e9e1d3');
        h.box(L/2,1.17,y+1.081,w+.443,.12,.106,'#6a716e');
        for(let k=0;k<=8;k++)h.panel((L-w)/2+k*w/8-.039,(L-w)/2+k*w/8+.039,y+.2,y+1.055,1.198,'#ccc9bc');
        for(const dir of [-1,1])h.box(L/2+dir*(w/2+.17),.592,y+.679,.13,1.32,.94,ivory);
      }
    }
    const d900=exterior('482220667'),d902=exterior('482220680'),d903=exterior('482220678'),
          d904=exterior('482220673'),d905=exterior('482220675');
    d900.wall(6);porch(d900,6.87);stair(d900,24.7,1.68,15.64,5);d900.commit();
    gallery(d902,0,5);d902.wall(5);porch(d902,14.39);stair(d902,2.35,1.52,18.56,6);d902.commit();
    d903.wall(11);porch(d903,14.26);stair(d903,2.02,1.63,18.66,6);
    d903.wall(2);stair(d903,18.58,1.76,18.66,6);d903.commit();
    for(const i of [5,7]){
      const L=d904.wall(i);
      d904.box(L/2,.12,1.656,L,.28,3.37,'#495451');
      const n=Math.round(L/5.1);
      for(let j=0;j<=n;j++)d904.box(.31+(L-.62)*j/n,.278,1.7,.466,.635,3.46,steel);
      d904.box(L/2,.21,3.455,L,.58,.217,steel);
      if(i===7)stair(d904,5.38,2.25,21.55,7);
    }
    d904.commit();gallery(d905,6,7);d905.commit();
    // At most one visibility refresh per residency revision, including
    // restoration after the user has moved away and returned to this hillside.
    let revision=-1;
    function sync(){
      const next=stream?.geometryRevision()??0;
      if(next===revision)return;
      revision=next;
      for(const [m,key] of streamed)m.isVisible=!stream||stream.isBuildingReady(key);
      if(registered.get('439703637').isVisible){
        for(const type of ['glass','frame']){
          const mesh=scene.getMeshByName('building-439703637-detail-'+type);
          if(mesh)mesh.isVisible=false;
        }
      }
    }
    sync();if(stream)scene.onBeforeRenderObservable.add(sync);
    return scene._tourArchitecture144={meshes,stats:{batches:meshes.length,triangles:meshes.reduce((sum,m)=>sum+m.getTotalIndices()/3,0)}};
  }
  window.TourArchitecture144={create};
})();
