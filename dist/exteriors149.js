/* Individual elevations from the area-review official photographs. Horizontal
 * coordinates follow the existing footprint in metres. All depths, obscured
 * returns and roof heights are visual estimates. No route or solid geometry. */
const Exteriors149 = (() => {
  const chalk='#e4e3d9', limestone='#d5cfc0', silver='#b8ccce', steel='#788f95',
    ink='#435b65', recess='#374d59', mist='#93bdc5', sea='#58949f', sky='#76a8b5',
    cocoa='#80655b', terracotta='#c28661', brass='#c79b62';
  const recipes = {
    '439687813': dentistry, '439687814': biotech, '439693755': management, '386889980': international,
    '167663455': lectureHall, '238937635': science24, '161950628': science27,
    '439696422': spc, '430040354': semiconductor, '148286666': education,
    '238935744': lawLibrary, '389628348': engineering, '193893591': college
  };

  function build(B,scene,b,datum,h,extension) {
    const draw=extension||recipes[b.id];
    if(!draw)return;
    const p=b.p, replaced=new Set(), colors=[], positions=[], indices=[];
    const palette=new Map();
    // All listed footprints run clockwise. A local face points out along +Z.
    function quad(color,a,b,c,d,skyLight=0) {
      let rgb=palette.get(color);
      if(!rgb){rgb=B.Color3.FromHexString(color).asArray();palette.set(color,rgb);}
      const n=positions.length/3;
      positions.push(...a,...b,...c,...d);
      for(let i=0;i<4;i++){
        const light=i>1?skyLight:0;
        colors.push(rgb[0]+light,rgb[1]+light,rgb[2]+light,1);
      }
      indices.push(n,n+2,n+1);
      if(!extension||c.some((v,i)=>v!==d[i]))indices.push(n,n+3,n+2);
    }
    function edge(i,end=(i+1)%p.length,overlay=false) {
      if(!overlay)for(let j=i;j!==end;j=(j+1)%p.length)replaced.add(j);
      const a=p[i],d=p[end],len=Math.hypot(d[0]-a[0],d[1]-a[1]);
      const u=(d[0]-a[0])/len,v=(d[1]-a[1])/len;
      const point=(x,y,z)=>[a[0]+u*x-v*z,datum+y,a[1]+v*x+u*z];
      // x and y are the centre line and sill. Only projecting solids need
      // side faces. Sashes, panel reveals and rails use a single opaque quad.
      function panel(k,x,y,w,height,z=.06) {
        const l=x-w/2,r=x+w/2,t=y+height;
        quad(k,point(l,y,z),point(r,y,z),point(r,t,z),point(l,t,z));
      }
      function box(k,x,y,w,height,z,back=0) {
        const l=x-w/2,r=x+w/2,t=y+height;
        const A=point(l,y,z),C=point(r,y,z),D=point(r,t,z),E=point(l,t,z);
        const F=point(l,y,back),G=point(r,y,back),H=point(r,t,back),I=point(l,t,back);
        quad(k,A,C,D,E);quad(k,C,G,H,D);quad(k,F,A,E,I);
        quad(k,E,D,H,I);quad(k,F,G,C,A);
        if(back>0||y+height>h)quad(k,G,F,I,H);
      }
      function screen(x,y,w,height,cols,rows,z=.1,glass=sea,trim=silver,rail=.095) {
        const l=x-w/2,r=x+w/2;
        quad(glass,point(l,y,z),point(r,y,z),point(r,y+height,z),point(l,y+height,z),.105);
        for(let j=0;j<=cols;j++)panel(trim,x+w*(j/cols-.5),y,rail,height,z+.026);
        for(let j=0;j<=rows;j++)panel(trim,x,y+height*j/rows-rail/2,w+rail,rail,z+.043);
      }
      function lobby(x,w,y=0,z=.15) {
        panel(recess,x,y,w,3.36,z);
        screen(x,y+.09,w-.44,3.02,6,1,z+.04,'#49727d',silver,.106);
        panel(silver,x,y+2.48,w-.32,.115,z+.12);
        for(const s of [-1,1])panel(chalk,x+s*.16,y+.91,.062,.67,z+.15);
      }
      // Small painted building numbers only where visible in the reference.
      // Stroke strips use the same vertex batch as the wall, with no atlas.
      function number(label,x,y,size,z,color=chalk){
        const paths={
          0:'105061675818070110', 1:'124048', 2:'0210506162530868',
          3:'01105061635434546567581807', 4:'58500565', 5:'60000414546567581807',
          7:'006028', 8:'1454636150100103145465675818070514', 9:'071858676150100103145463'
        };
        for(let j=0;j<label.length;j++){
          const path=paths[label[j]],cx=x+size*((label.length-1)/2-j)*.91;
          function at(i){return [cx+(3-Number(path[i]))*size*.101,y+(8-Number(path[i+1]))*size/8];}
          for(let k=2;k<path.length;k+=2){
            const [x1,y1]=at(k-2),[x2,y2]=at(k);
            const scale=size*.057/Math.hypot(x2-x1,y2-y1),u=(x2-x1)*scale,v=(y2-y1)*scale;
            quad(color,point(x1+v-u*.48,y1-u-v*.48,z),point(x1-v-u*.48,y1+u-v*.48,z),
              point(x2-v+u*.48,y2+u+v*.48,z),point(x2+v+u*.48,y2-u+v*.48,z));
          }
        }
      }
      return {len,mid:len/2,point,quad,panel,box,screen,lobby,number};
    }
    draw(edge,h,b);
    // One opaque draw per building, one shared material, no new textures or
    // per-frame callbacks. The mobile static loader already supports rgba.
    const mesh=new B.Mesh('building-'+b.id+'-detail-exterior'+(extension?'150':'149'),scene);
    const data=new B.VertexData(),normals=[];
    B.VertexData.ComputeNormals(positions,indices,normals);
    Object.assign(data,{positions,indices,normals,colors});
    data.applyToMesh(mesh);
    if(!scene._exterior149){
      const mat=new B.StandardMaterial('exterior149-matte',scene);
      mat.diffuseColor=B.Color3.White();
      mat.specularColor=new B.Color3(.055,.065,.07);
      mat.backFaceCulling=false;
      mat.metadata={facade53:true,exterior149:true};
      scene._exterior149=mat;
    }
    mesh.material=scene._exterior149;
    mesh.metadata={buildingId:b.id,labelSurfaceId49:b.id,[extension?"exterior150":"exterior149"]:true};
    mesh.freezeWorldMatrix();
    return replaced;
  }

  // P02 • 86. The short end is suspended over a transparent two-storey base.
  // Wrap its deep limestone sill onto the long, ochre-finned teaching wing.
  function dentistry(edge,h) {
    const {len:L,mid:x,box,screen}=edge(3);
    screen(x,.12,L-.24,7.15,15,2,.14,sky,chalk);
    box(limestone,x,7.23,L+.22,h-7.23,1.12);
    box(chalk,x,7.18,L+.42,.78,1.38);
    box(chalk,x,h-.48,L+.44,.8,1.34);
    // The seven bronze fins, head and entrance canopy are in campus-details144.
    screen(x,7.99,L*.72,9.28,7,1,1.17,ink,steel);
    screen(L*.075,8.34,1.11,h-9.28,1,4,1.2,sky,silver);
    box(chalk,L-.22,7.38,.82,h-7.52,1.29);
    const e=edge(2),w=e.len;
    e.screen(e.mid,.18,w-.25,7,32,2,.12,sky,silver);
    e.lobby(w-7.8,8.35,0,.52);
    e.box(chalk,e.mid,7.18,w+.2,.78,1.32);
    e.box('#d5ba92',e.mid,7.96,w,h-8.1,.52);
    e.box(chalk,e.mid,h-.48,w+.2,.8,1.28);
    for(const f of [9.1,13.32])e.screen(w*.4,f,w*.76,2.79,15,1,.58,sky,limestone);
    for(let j=0;j<=15;j++)e.box(brass,w*(.02+.76*j/15),8,.36,h-8.49,1.12,.51);
    e.box(chalk,w*.914,7.93,w*.172,h-8.36,1.12,.51);
    e.screen(w*.85,8.9,1.46,9.2,1,4,1.17,sky);
    // Short recessed terrace between the limestone end and the ochre wing.
    e.panel(ink,w*.792,8.03,w*.07,h-8.57,1.16);
    e.box(limestone,w*.792,11.87,w*.071,.36,1.46,.51);
    for(let i=0;i<6;i++)e.box(brass,w*(.761+i*.012),8.01,.21,3.83,1.35,1.15);
    e.quad('#d5c4a2',e.point(.757*w,12.2,1.22),e.point(.827*w,12.2,1.22),
      e.point(.827*w,13.11,1.22),e.point(.757*w,17.67,1.22));
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)e.panel(steel,w-2.5-1.56*i,9.2+j*3,.19,.52,1.18);
    e.box('#9d7d65',w*.4,h+.12,w*.43,2.54,-2.7,-11);
    e.box('#7c675a',w*.4,h+2.66,w*.43+.28,.18,-2.44,-11.1);
  }

  // P02 • 81. The laboratory box overhangs an open-looking dark storey.
  // A narrow aluminium band returns around the corner below the box.
  function biotech(edge,h) {
    for(const i of [6,7]){
      const {len:L,mid:x,box,panel,screen,number}=edge(i);
      screen(x,.1,L-.22,3.36,Math.round(L/3),1,.09,ink,steel);
      const n=i===6?8:5;
      for(let j=0;j<n;j++)box(limestone,L*(j+.5)/n,-.19,.46,3.72,.72,.24);
      box(ink,x,3.48,L+.22,4.05,1);
      screen(x,3.93,L-.14,3.1,n*3,2,1.04,mist,steel,.065);
      for(const y of [3.53,7.13])box(silver,x,y,L+.25,.24,1.16,.92);
      screen(x,7.46,L-.07,1.96,n*2,1,.12,recess,steel,.059);
      for(const y of [7.81,8.05,8.29])box(silver,x,y,L,.054,.69,.61);
      for(let j=0;j<=n;j++)box(silver,.22+(L-.44)*j/n,7.44,.28,1.99,.58);
      box('#879ba8',x,9.27,L,h-9.25,1.34);
      box(ink,x,9.24,L+.18,.27,1.53);
      if(i===6){
        screen(x,9.58,L-1.3,h-10,20,3,1.38,mist,ink,.13);
        panel('#d7d3c8',x,h-2.67,L-1.38,2.21,1.46);
        const pitch=(L-1.3)/20;
        for(let j=0;j<=20;j++){
          const u=.65+j*pitch;
          box(ink,u,9.58,.118,h-9.98,1.62,1.39);
          if(j<20)panel('#d1d5cb',u+pitch*.21,9.63,pitch*.32,h-12.45,1.49);
        }
        for(const y of [11.94,14.38])box(ink,x,y,L-1.31,.114,1.64,1.41);
      }else{
        for(const t of [.18,.26,.68,.88])screen(t*L,9.81,.88,h-10.66,1,3,1.4,sky,ink);
      }
      box(ink,x,h-.33,L+.15,.47,1.58);
      if(i===7)number('81',2.21,h-1.97,1.02,1.41);
    }
  }

  // P03 • 59. Projected smoky glass ends abruptly against a pale service core.
  function management(edge,h) {
    const {len:L,mid:x,box,panel,screen,lobby,number}=edge(15),core=L*.285,w=L-core;
    box(chalk,core/2,-.18,core,h+1.05,.44);
    for(let j=1;j<5;j++)panel('#bdc4c0',j*core/5,.08,.062,h+.75,.47);
    for(let j=1;j<10;j++)panel('#bdc4c0',core/2,j*h/10,core,.062,.49);
    panel(recess,core+w/2,0,w,3.98);
    lobby(core+w*.47,8.5);
    box(limestone,core+w/2,3.67,w,.43,1.97);
    box('#486b79',core+w/2,4.1,w,h-4.1,1.94);
    screen(core+w/2,4.15,w-.26,h-4.32,11,9,1.99,'#638995','#496874',.088);
    for(let j=1;j<=4;j++)panel('#587d89',core+w/2,4.12+j*(h-4.32)*2/9,w-.25,.19,2.06);
    number('59',core+2.45,h-2.01,1.13,2.1);
    for(const s of [-1,1])box(limestone,core+w*.47+s*4.63,-.18,.43,3.89,1.15,.67);
    box(chalk,x,h-.06,L,.83,-1.66,-5.7);
    box(ink,core+w/2,h-.17,w,.18,2.08);
  }

  // P03 • 140. Wrap the existing canopy at both returns. Its main span,
  // curved screen and two surveyed doors retain their original positions.
  function international(edge,h,b) {
    for(const i of [2,3,4]){
      const {len:L,mid:x,box,number}=edge(i,i+1,true);
      box(ink,x,h-1.15,L,.2,.6);
      box(chalk,x,h-.96,L,1.46,1.39);
      box(silver,x,h+.5,L,.1,1.45);
      if(i!==3){
        box(ink,x,3.31,L,.17,1.03);
        box(silver,x,3.48,L,.29,1.09);
        continue;
      }
      number('140',2.41,h-.73,.98,1.45,steel);
      for(const t of [.046,.166,.391,.517,.608,.83,.95])
        box(chalk,L*t,-.32,.32,3.69,2.95,2.63);
      for(const t of [.2685,.721]){
        for(const s of [-1,1])box(silver,L*t+s*1.26,0,.13,3.25,.43);
        box(ink,L*t,3.02,3.21,.24,.37);
      }
      const bays=Math.round(L/b.officialProfile.windowSpacing);
      for(let j=1;j<bays;j++)box(chalk,L*j/bays,3.84,.37,h-4.94,.69);
    }
  }

  // P05 • 83. Trace the existing polygonal drum. The tall porch is a dark
  // backing behind two free-standing columns, not an opening in the shell.
  function lectureHall(edge,h) {
    for(let i=5;i<=10;i++){
      const {len:L,mid:x,box,panel,screen,lobby,point,quad}=edge(i);
      const porch=i<=7,lip=16.8;
      const flare=[.26,.2,.38,.58,.55,.41][i-5];
      box('#98a7b0',x,lip,L+flare,h-lip+.23,1.55);
      for(let j=1;j<L/.51;j++)panel('#8b9aa4',j*.51,lip+.1,.036,h-lip-.2,1.58);
      box('#82969e',x,lip-.33,L+flare,.34,1.6);
      box(silver,x,h-.08,L+flare,.43,1.63);
      const slots=i===7?1:Math.ceil(L/6);
      for(let j=0;j<slots;j++){
        const cx=L*(j+.5)/slots;
        panel('#778e9a',cx,20.1,1.43,2.77,1.61);
        box('#c0d0d3',cx,20.23,1.16,2.56,1.88,1.57);
      }
      if(porch){
        panel(recess,x,0,L,lip);
        screen(x,.12,L-.08,8.75,3,2,.13,'#457780',steel);
        if(i===6){
          lobby(x,L-.13,0,.24);
          box(silver,x,3.54,L,.18,.84);
        }
        panel('#597883',x,8.97,L,1.61,.15);
        if(i===5||i===7){
          const u=i===5?L*.64:L*.29;
          const column=(t,y,r)=>point(u+r*Math.cos(t),y,.91+r*Math.sin(t));
          for(let j=0;j<10;j++){
            const a=j*Math.PI/5,b=(j+1)*Math.PI/5;
            for(const [lo,hi,r,c] of [[-.22,1.88,.54,sea],[1.88,lip,.49,chalk]])
              quad(c,column(a,lo,r),column(a,hi,r),column(b,hi,r),column(b,lo,r));
          }
        }
      }else{
        panel('#70838f',x,.05,L,lip);
        box('#889da9',x,3.32,L+.12,9.61,.74);
        panel(ink,x,13.06,L,2.33,.18);
        for(const t of [.21,.54,.8])box('#b1c2c7',L*t,6.6,1.1,2.55,.91,.69);
      }
    }
    const link=edge(4);
    link.screen(link.mid,.2,link.len-.2,h-.65,9,6,.1,sea,silver);
    for(const y of [8.7,17.5])link.box(steel,link.mid,y,link.len,.36,.63);
  }

  // P10 • 24. Narrow glazed stair, buff landing and different-sized lights
  // alongside the large brick return. Retain the slotted BUILD144 parapet.
  function science24(edge,h) {
    const {len:L,mid:x,box,panel,screen}=edge(0,2);
    const a=.43*L;
    panel('#805f53',x,-.13,L,h+.12,.16);
    for(const s of [-1,1])box(chalk,a+s*1.82,-.2,.38,h+.12,.43);
    screen(a,.09,3.34,h-.4,2,4,.25,sky,silver);
    for(const y of [3.57,7.44,11.29])panel('#aec3c4',a,y,3.37,.88,.35);
    box(limestone,a,3.29,4.24,.69,1.61);
    box(ink,a,3.21,4.31,.09,1.6);
    for(const u of [.18,L-.18])box(chalk,u,-.13,.42,h,.48);
    const e=edge(2),w=e.len;
    e.panel(cocoa,e.mid,0,w,h);
    e.screen(w*.77,.12,w*.35,h-.5,3,4,.25,sky,steel,.15);
    for(let r=0;r<4;r++){
      const y=4*r;
      for(let j=0;j<2;j++){
        const u=w*(.16+.265*j);
        e.screen(u,y+1.07,w*(r<2?.225:.17),1.86,2,1,.15,ink,limestone,.14);
      }
      if(r)e.box(chalk,w*.29,y-.38,w*.58,.47,.44);
    }
    e.box(chalk,w*.58,0,.4,h-.24,.45);
    e.lobby(w*.77,4.08,0,.37);
    e.box(steel,w*.76,3.49,5.74,.38,2.26);
  }

  // P11 • 27. Twin projecting stair landings on the dark brick gable.
  function science27(edge,h) {
    const {len:L,mid:x,box,panel,screen,number}=edge(4);
    panel('#735c53',x,-.22,L,h+.24,.1);
    const cx=L*.6;
    number('27',2.46,h-2.38,1.16,.16);
    screen(cx,.14,3.43,h-.56,2,4,.18,ink,steel);
    for(const y of [4.1,8.13]){
      box(chalk,cx,y,4.67,.68,1.53);
      for(let j=0;j<=6;j++)box(silver,cx+(j-3)*.75,y+.67,.072,.97,1.48,1.4);
      for(const t of [.98,1.28,1.62])box(silver,cx,y+t,4.56,.064,1.51,1.39);
      for(const s of [-1,1])box(silver,cx+2.24*s,y+1.62,.095,.075,1.49,.12);
    }
    for(const u of [.2,L-.2])box(chalk,u,-.21,.39,h+.25,.45);
    box(chalk,x,h-.26,L+.53,.39,1.41);
    for(let j=0;j<5;j++)box(chalk,.35+j*(L-.7)/4,h+.11,.24,.53,1.24,.98);
    box(chalk,x,h+.59,L+.41,.2,1.28,.98);
  }

  // P12 • 203. The two end segments are collinear. Use the full width
  // to place the asymmetric brick pier under the BUILD144 roof blades.
  function spc(edge,h) {
    const {len:L,mid:x,box,panel,screen,lobby,number}=edge(2,4);
    const u=L*.37,door=(L+u+1)/2;
    box(terracotta,x,-.19,L,h+.33,.82);
    screen(u/2-.27,.08,u-2.66,h-.34,4,6,.87,'#71a0ac',silver,.15);
    screen(door,.08,L-u-2.66,h-.34,5,6,.87,'#6b98a3',chalk,.17);
    for(const y of [4.5,8.5,12.5,16.5,20.5]){
      panel('#577d88',x,y-.53,L-1.98,.34,.95);
      panel(silver,x,y-.2,L-1.98,.105,.99);
    }
    box(terracotta,u,-.15,3.28,h+.98,1.2,.77);
    number('203',u,h-1.35,.92,1.25);
    box('#d5a077',u,h+.71,3.33,.16,1.32,.77);
    for(const side of [.53,L-.53])box(terracotta,side,-.13,1.06,h+.37,1.14);
    lobby(door,9.65,0,1.04);
    box(steel,door,3.59,10.79,.18,2.62,.8);
    for(let j=-2;j<=2;j++)box(limestone,door+2.49*j,3.77,.086,.14,2.66,.83);
  }

  // P16 • 104. Wide laboratory window between two smaller banks. The
  // projecting steel teeth shade only the centre of the two-storey frontage.
  function semiconductor(edge,h) {
    const {len:L,mid:x,box,panel,screen,lobby,number}=edge(3);
    const cx=L*.48;
    panel('#bf825f',x,-.13,L,h+.1,.05);
    for(const [t,width,count] of [[.105,.137,3],[.48,.422,8],[.864,.178,4]]){
      const u=L*t,w=L*width;
      screen(u,5.25,w,1.86,count,1,.12,'#486f79',chalk,.115);
      box(silver,u,7.17,w+.21,.14,.31);
      for(const s of [-1,1])box(silver,u+s*w/2,4.94,.108,2.29,.31);
      if(count!==8)screen(u,.46,w,2.44,count,1,.15,ink,limestone);
    }
    lobby(cx,8.58);
    box(steel,cx,3.37,10.14,.21,2.09);
    for(let j=-7;j<=7;j++){
      const u=cx+.69*j;
      box(silver,u,3.49,.155,.57,2.32);
      panel(ink,u,3.5,.158,.22,2.34);
    }
    number('104',L-1.8,h-1.18,.72,.09);
    for(let j=0;j<8;j++)box(limestone,cx+(j-3.5)*1.25,8.07,.24,.26,.27);
    box('#a95647',L*.74,h+.11,L*.48,.59,-.98,-5.8);
  }

  // P08 • 9. Three recessed landings sit over a full width glazed entrance.
  function education(edge,h) {
    const {len:L,mid:x,box,panel,screen,lobby,number}=edge(2,4),axis=L*.48;
    panel('#755b53',x,0,L,h,.12);
    number('9',L-1.42,h-2.25,1.02,.18);
    screen(x,.08,L-.42,3.41,10,1,.17,ink,silver);
    lobby(L*.6,5.9,0,.24);
    panel(recess,axis,3.63,2.65,h-3.8,.19);
    for(const u of [.19,L-.19,axis-1.51,axis+1.51])box(chalk,u,-.21,.36,h+.26,.5);
    for(let i=0;i<3;i++){
      const y=3.6+i*3.7;
      box(chalk,x,y,L,.62,.42);
      for(const u of [-1,-.34,.34,1])box(limestone,axis+u,y+.54,.095,.83,.39,.26);
      box(chalk,axis,y+1.31,2.76,.16,.43,.22);
    }
    box(chalk,x,h-.33,L+.78,.42,1.3);
    for(let i=0;i<=10;i++)box(silver,.2+(L-.4)*i/10,h,.062,.71,1.05,.98);
    for(const y of [h+.33,h+.7])box(silver,x,y,L,.067,1.07,.99);
  }

  // P04 • 72. The blue-green glass turns the corner continuously. The
  // recessed spine and the high, lightly tinted attic band break the grid.
  function lawLibrary(edge,h) {
    for(const i of [0,1]){
      const {len:L,mid:x,panel,box,screen}=edge(i);
      const spine=i===0?L*.24:L*.77;
      screen(x,.14,L-.15,3.18,Math.ceil(L/2.7),1,.08,ink,silver);
      box('#428696',x,3.33,L,h-3.16,.52);
      for(let r=0;r<3;r++){
        const lo=3.46+r*3.52;
        screen(x,lo,L-.08,3.41,Math.ceil(L/1.29),1,.57,
          ['#478795','#5094a5','#579dae'][r],'#79b0bb',.052);
        panel('#386d7f',x,lo+.18,L,.63,.64);
        box(chalk,x,lo-.16,L+.2,.17,.76,.36);
      }
      screen(x,14,L-.2,h-14,Math.ceil(L/1.29),1,.56,'#79b9c6','#638893',.07);
      box(steel,x,h-.11,L+.1,.27,.63);
      const end=i===0?L:0;
      box('#5c93a0',end,3.33,1.12,h-3.36,.59,-.1);
      for(let r=0;r<3;r++)box(chalk,end,3.3+r*3.52,1.49,.17,.76,.31);
      box(steel,end,h-.11,1.23,.27,.63,-.1);
      if(i===0){
        panel(ink,spine,3.5,4.65,h-3.5,.83);
        screen(spine,3.6,3.27,h-4.6,2,3,.87,sea,steel);
        for(const s of [-1,1])box(chalk,spine+2.41*s,3.25,.46,h-3,1.08);
        box(limestone,spine,h-.31,5.3,.61,1.12);
      }
    }
  }

  // P13 • 31. Stair tower, bevel at the top of the recess, and low
  // clerestory above the strip windows on the adjoining classroom block.
  function engineering(edge,h) {
    const {len:L,mid:x,box,screen,panel,point,quad,number}=edge(0);
    box(chalk,x,-.2,L,h+1.53,.81);
    const w=L*.41;
    panel('#bbc0ba',w/2,0,w,h*.69,.9);
    quad(limestone,point(0,h*.69,.91),point(w,h*.51,.91),
      point(w,h*.69,.91),point(0,h*.86,.91));
    box(chalk,(L+w)/2,-.15,L-w,h+1.43,1.43,.79);
    quad(chalk,point(0,h*.71,1.43),point(w,h*.53,1.43),
      point(w,h+1.31,1.43),point(0,h+1.31,1.43));
    quad('#a29886',point(0,h*.71,.8),point(w,h*.53,.8),
      point(w,h*.53,1.43),point(0,h*.71,1.43));
    quad(chalk,point(0,h*.71,.8),point(0,h*.71,1.43),
      point(0,h+1.31,1.43),point(0,h+1.31,.8));
    quad(chalk,point(0,h+1.31,.8),point(0,h+1.31,1.43),
      point(w,h+1.31,1.43),point(w,h+1.31,.8));
    number('31',1.25,h-.08,.83,1.49,steel);
    for(let j=0;j<4;j++)screen(.73*L,1.3+j*3.85,3.67,1.61,3,1,1.51,'#72929d',ink,.13);
    const e=edge(10);
    e.panel(chalk,e.mid,-.12,e.len,h+.14,.08);
    for(let r=0;r<4;r++){
      const y=1.41+r*3.69;
      e.screen(e.mid,y,e.len-1.1,1.49,36,2,.15,'#5e8189',ink,.084);
    }
    for(let j=0;j<=5;j++)e.box(chalk,.38+j*(e.len-.76)/5,0,.71,h,.44);
    e.box(limestone,e.mid,h-.25,e.len,.38,.78);
    e.box(silver,e.mid,h+.09,e.len-3,.99,-.36,-2.8);
    e.screen(e.mid,h+.23,e.len-3.15,.78,23,1,-.29,mist,chalk);
  }

  // P08 • 61. Sheltered learning-centre entrance with a horizontal brise-
  // soleil and an adjacent two-level turquoise oriel.
  function college(edge,h) {
    const {len:L,mid:x,panel,box,screen,lobby}=edge(11);
    const u=L*.555;
    screen(x,.14,L-.3,h-.42,12,6,.08,'#81a5ae',silver,.12);
    for(let r=1;r<=6;r++)box(limestone,x,r*h/6-.43,L,.43,.33);
    for(let j=0;j<=6;j++)box(chalk,.21+j*(L-.42)/6,.06,.33,h-.15,.39);
    box(limestone,u,-.18,12.32,6.03,.69);
    lobby(u,9.84,0,.79);
    box('#b5b5aa',u,3.56,11.78,1.96,1.25,.63);
    screen(u,5.93,11.93,3.84,5,1,.67,sea,silver);
    for(const t of [-5.85,0,5.85])box(silver,u+t,5.47,.14,4.54,1.24,1.09);
    for(let j=0;j<9;j++)box(limestone,u,9.87,13.27,.11,.69+j*.39,.47+j*.39);
    for(const t of [-6.49,0,6.49])box(steel,u+t,9.68,.154,.2,3.94,.15);
    for(const y of [5.82,6.15,6.47])box(silver,u,y,11.87,.074,1.23,1.16);
    const bay=L*.218;
    box(steel,bay,3.78,L*.31,6.36,1.65);
    screen(bay,4.01,L*.303,5.99,6,2,1.69,'#70acb0',ink,.1);
    box(limestone,bay,3.58,L*.32,.32,1.86);
    box(chalk,bay,10.12,L*.32,.27,1.85);
    box(silver,u,3.48,12.29,.21,1.38,.58);
    for(const s of [-1,1])box(limestone,u+s*5.36,-.14,1.06,3.78,1.19,.68);
    for(let j=0;j<5;j++)box(silver,u+(j-2)*2.92,5.52,.081,1.07,1.26,1.18);
  }

  return {build};
})();
