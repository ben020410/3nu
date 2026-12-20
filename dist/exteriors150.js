/* Elevations based on the archived SNU campus map photographs. Only the visible
 * features are transferred. Bay pitch, orientation on ambiguous wings, relief,
 * and the backs of the parapets are estimates. No added doors or collision hulls. */
const Exteriors150=(()=>{
 const pearl='#e6e4db',pale='#c9d3d1',aluminium='#9eafb4',blue='#426c85',
       slate='#385668',shadow='#314452',aqua='#669eae',clay='#bb8060',sand='#c7aa87';
 const plain=new Set(['439707877','439707878','439707886']);
 const schedules={
  '439707875':researchPark, '230089557':vaccine, '310022287':bk,
  '167598052':pharmacy, '386890828':homeEconomics, '482220673':dormCourt,
  '482220672':dormBridge, '439703622':bands, '439707884':bands,
  '439707877':baekhak, '439707878':zelkova, '439707886':residence,
  '456300256':dormTower, '482425584':dormTower, '460919054':tank
 };
 function build(B,scene,b,datum,h){
  const recipe=schedules[b.id];if(!recipe)return;
  // 121 uses the opposite vertex order. Keep the simulation polygon intact.
  const row=b.id==='439707886'?{...b,p:[...b.p].reverse()}:b;
  return Exteriors149.build(B,scene,row,datum,h,recipe);
 }
 // 940. Three faceted bays at the inner fold. The soffit projects above the walk.
 function researchPark(edge,h){
  const {len:L,mid:x,point,quad,box,screen,panel}=edge(4);
  screen(x,.16,L-.12,3.9,13,1,.1,shadow,aluminium);
  box(pearl,x,4.13,L+.18,.45,2.15);
  box(pale,x,4.57,L,1.04,1.42);
  screen(x,5.61,L-.08,h-5.73,16,9,.1,blue,slate);
  for(let k=-1;k<=1;k++){
   const u=x+k*2.46;
   for(const sign of [-1,1]){
    const a=u+sign*1.23;
    quad(sign<0?shadow:blue,point(a,5.61,.28),point(u,5.61,1.28),point(u,h,1.28),point(a,h,.28),.14);
    for(let j=0;j<=9;j++){
     const y=5.63+j*(h-5.74)/9;
     quad(aluminium,point(a,y,.3),point(u,y,1.31),point(u,y+.07,1.31),point(a,y+.07,.3));
    }
   }
   panel(slate,u,5.61,.1,h-5.61,1.33);
  }
  for(const i of [3,5]){
   const {mid,len,screen,box}=edge(i);
   screen(mid,.12,len-.1,h-.24,Math.round(len/2),12,.12,'#5e859c',slate,.08);
   box(aluminium,mid,h-.27,len,.24,.37);
  }
 }
 // 950. White stone piers and a glass corner distinguish the L-shaped court.
 function vaccine(edge,h){
  for(const i of [0,4,5]){
   const {mid:x,len:L,box,screen,panel}=edge(i);
   const count=Math.max(5,Math.round(L/3.55)),pitch=L/count;
   panel(pearl,x,0,L,h);
   if(i===5){
    screen(x,.18,L-.34,h-.52,count*2,11,.11,blue,aluminium);
    for(let j=0;j<8;j++)box(pale,x,7.1+j*1.93,L,.11,.43);
   }else{
    screen(x,.12,L-.3,6.05,count*2,2,.12,slate,pale);
    for(let j=0;j<count;j++){
     const u=(j+.5)*pitch;
     for(let k=0;k<4;k++)screen(u,7.21+k*4.39,pitch*.64,2.81,2,1,.095,blue,aluminium);
     box(pearl,j*pitch+.23,6.29,.45,h-6.29,.36);
     if(j%3===0)box(pale,j*pitch+.23,0,.44,6.24,.32);
    }
    box(pearl,x,6.16,L,.71,.83);
   }
   box(pearl,x,h-.4,L,.56,.52);
  }
 }
 // 946. Salmon infill recurs at alternating window stacks inside broad white frames.
 function bk(edge,h){
  for(const i of [10,11,6]){
   const {len:L,mid:x,panel,box,screen}=edge(i);
   const groups=i===11?6:3,step=(L-2)/groups;
   panel('#c9b6a5',x,0,L,h);
   for(let j=0;j<groups;j++){
    const u=1+step*(j+.5);
    for(let k=0;k<10;k++){
     const y=.63+k*3.6;
     screen(u,y,step-.42,2.71,6,1,.12,slate,aluminium);
     panel('#d08c70',u+(j%2?1:-1)*step*.23,y,step*.23,2.78,.21);
     box(pearl,u,y+2.79,step,.18,.42);
    }
    box(pearl,1+j*step,0,.48,h,.56);
   }
   for(const t of [.49,L-.49])box(pearl,t,0,1,h,.64);
   box(pearl,x,h-.25,L,.34,.54);
  }
 }
 // 21. Project a lintel over the existing surveyed double door. Leave both jambs clear.
 function pharmacy(edge,h,b){
  const {len:L,box,screen,panel}=edge(5,0),u=Math.hypot(b.p[5][0]-1.043,b.p[5][1]+173.802);
  panel('#8b7364',L/2,0,L,h);
  for(let k=0;k<4;k++){
   const y=k?4.2+(k-1)*3.6:0;
   for(let j=0;j<4;j++){
    const x=(j+.5)*L/4;
    if(k||Math.abs(x-u)>6.05)screen(x,y+1.28,L*.17,1.57,2,1,.12,slate,pale);
   }
   box(pearl,L/2,y+(k?3.24:3.84),L,.35,.53);
  }
  for(const x of [.2,L*.25,L*.75,L-.2])box(pearl,x,0,.38,h,.44);
  box(pearl,u,3.67,6.82,.57,2.28);
  box(shadow,u,3.56,6.46,.11,2.15);
  for(const s of [-1,1])screen(u+s*1.91,.97,1.78,2.48,2,1,.115,slate,pale);
 }
 // 222. Thin horizontal metal reveals, recessed ribbon windows, lighter return.
 // Retain the glazed plinth either side of mapped entrances, including
 // doors on an OSM vertex shared by two adjacent wall segments.
 function groundLights(face,b,i){
  const {len:L,screen}=face,a=b.p[i],d=b.p[(i+1)%b.p.length];
  const n=Math.max(1,Math.round(L/3.62)),w=L/n;
  for(let j=0;j<n;j++){
   const t=(j+.5)/n;
   if(b.officialProfile.entrances129?.some(({p})=>Math.hypot(p[0]-a[0]-(d[0]-a[0])*t,p[1]-a[1]-(d[1]-a[1])*t)<w/2+1))continue;
   screen(t*L,.89,w-.21,2.01,2,1,.095,blue,aluminium);
  }
 }
 function homeEconomics(edge,h,b){
  for(const i of [0,1,2,3,4,5,6,7,8,9,10]){
   const face=edge(i),{mid:x,len:L,box,panel,screen}=face;
   groundLights(face,b,i);
   const bays=Math.max(2,Math.round(L/1.42));
   // At ground level keep the original door geometry clear even at a split vertex.
   panel(i===8||i===9?'#c6bbad':'#ae795e',x,3.8,L,h-3.8);
   for(let j=0;j<5;j++){
    const y=4.2+j*3.6;
    screen(x,y+1.02,L-.20,1.47,bays,1,.103,blue,pale,.076);
    box(pale,x,y+.84,L,.16,.26);
    box(pale,x,y+2.59,L,.135,.23);
   }
   box(pearl,x,h-.26,L,.28,.38);
   for(let j=1;j<bays;j+=3)panel('#785f54',j*L/bays,3.83,.036,h-4.12,.08);
  }
 }
 function dormCourt(edge,h){
  const {len:L,box,screen}=edge(7,0,true);
  // The full-height dark glazed bay is on the inside of the bent wing.
  const x=L*.13;
  box('#916a53',x,0,4.42,h,.39);
  screen(x,.32,3.72,h-.52,3,14,.43,slate,shadow);
  for(let i=0;i<=6;i++)box(sand,x,3.34+i*2.90,4.3,.19,.64);
 }
 function dormBridge(edge,h){
  const {len:L,box,panel,screen}=edge(3,4,true),x=L-4.47;
  box(shadow,x,.3,8.64,h-.51,.31);
  for(let i=0;i<7;i++){
   const y=3.51+i*2.89;
   screen(x,y+.18,7.94,2.35,4,1,.34,shadow,slate);
   box(pearl,x,y,8.67,.24,1.12);
   box(pale,x,y+1.22,8.48,.08,1.06,.94);
   for(let k=-8;k<=8;k++)panel(aluminium,x+k*.48,y+.21,.053,1.01,1.04);
  }
  for(const side of [-1,1])box(sand,x+side*4.18,0,.32,h,.76);
 }
 // 133 and 126 have very different core positions but both carry continuous blue glass.
 function bands(edge,h,b){
  const lab=b.id==='439703622',rows=lab?5:6,step=lab?4:3.6;
  for(const i of [0,1,2,3,...(lab?[4,5,6]:[])]){
   const face=edge(i),{len:L,mid:x,panel,screen,box}=face;
   if(lab&&i>=5)groundLights(face,b,i);
   panel(lab?pearl:'#d8d5cc',x,3.32,L,h-3.32);
   const n=Math.max(2,Math.round(L/1.73));
   for(let j=lab&&i>=5?1:0;j<rows;j++){
    const y=(j?j*step+(lab?.5:.6):0)+1.03;
    screen(x,y,L-.13,1.82,n,1,.105,lab?'#31768b':'#416c99',slate,.064);
    box(pale,x,y-.13,L,.12,.205);
    box(pearl,x,y+1.9,L,.12,.245);
   }
   box(pearl,x,h-.34,L,.36,.27);
   if(!lab&&i===0){
    box('#c9b8ab',x,0,1.71,h,.59);
    for(const u of [2.42,L-2.42]){
     box(pearl,u,.04,4.75,h-.06,.83);
     for(let j=0;j<rows;j++)screen(u,1.25+j*step,1.9,1.69,2,1,.85,blue,pale);
    }
   }
  }
 }
 // 919 B/C share one official reference. Fit each core to its own wing.
 function dormTower(edge,h,b){
  const n=b.id==='456300256'?[1,4,5]:[0,1];
  for(const i of n){
   const {len:L,mid:x,box,panel,screen}=edge(i),pitch=L/Math.round(L/3.23);
   panel('#e1e2de',x,0,L,h);
   for(let j=0;j<Math.round(L/pitch);j++)for(let k=0;k<9;k++)
    screen(pitch*(j+.5),.88+k*2.93,1.16,1.66,1,2,.12,slate,aluminium,.078);
   for(let j=1;j<=8;j++)box(pearl,x,.36+j*2.93,L,.12,.225);
   const num=L>35?2:1;
   for(let j=0;j<num;j++){
    const t=L*(j+.5)/num;
    box(pearl,t,.02,3.95,h+.46,.48);
    screen(t,.46,2.16,h-.61,2,16,.50,slate,pale);
    box(pearl,t+1.34,h-.3,1.31,1.33,.65);
   }
  }
 }
 function tank(edge,h,b){
  const {box,panel,screen}=edge(1,3),u=Math.hypot(b.p[1][0]-31.911,b.p[1][1]+445.514);
  // 42-1. The amber return runs beside, not over, the glass door.
  box('#ce994e',u-2.33,0,2.45,h,.42);
  screen(u,2.66,1.89,h-3.09,2,6,.135,aqua,pale);
  box(aluminium,u,2.51,2.53,.24,.91);
  for(let j=1;j<=6;j++)panel('#967d5c',u-2.33,j*2.01,2.43,.045,.44);
  for(let j=0;j<3;j++)screen(u+6.32,1.82+j*4.04,2.45,.93,3,1,.13,blue,pearl);
 }
 function backing(edge,h,b,color){
  for(let i=0;i<b.p.length;i++){
   const {mid:x,len:L,panel,box,screen}=edge(i);
   panel(color,x,-.32,L,h+.34);
   box(pale,x,h-.17,L,.23,.25);
   const n=Math.max(1,Math.floor(L/5.1));
   const levels=Math.round(h/4.16);
   // Keep the wrapped elevations free of concealed panes.
   if(b.id==='439707877'&&[10,11,12,0,1,2,3].includes(i))continue;
   for(let j=0;j<n;j++)for(let k=0;k<levels;k++)
    screen((j+.5)*L/n,1+k*h/levels,Math.min(L/n*.54,2.97),1.43,2,1,.094,slate,pale);
  }
 }
 function baekhak(edge,h,b){
  backing(edge,h,b,'#bd976c');
  for(const i of [10,11,12,0,1,2,3]){
   const {mid:x,len:L,box,screen,panel}=edge(i);
   screen(x,.21,L-.15,2.94,Math.round(L/1.42),1,.17,slate,aluminium);
   box('#bc9365',x,3.28,L,h-3.32,.24);
   for(let k=0;k<13;k++)panel('#936d4d',x,3.58+k*.64,L,.046,.26);
   box(pearl,x,3.14,L+.11,.27,1.21);
  }
  // The rooftop drum sits inside the rounded end of the existing footprint.
  const {quad}=edge(1),pt=(j,y,r)=>[550+r*Math.cos(Math.PI*j/14),b.top+y,810+r*Math.sin(Math.PI*j/14)];
  for(let j=0;j<28;j++){
   quad('#775449',pt(j,-.14,6),pt(j+1,-.14,6),pt(j+1,2.81,6),pt(j,2.81,6));
   quad('#937569',pt(j,2.81,6),pt(j+1,2.81,6),pt(j+1,2.81,0),pt(j,2.81,0));
  }
 }
 function zelkova(edge,h,b){
  backing(edge,h,b,'#b8bab1');
  const {len:L,mid:x,point,quad,box}=edge(0);
  box('#eab04c',x,3.87,L-.84,5.52,1.75);
  box('#f6ba50',x,3.71,L-.64,.18,2.62);
  // Rounded triangular lights, modelled as fans with a separate reveal.
  for(const [u,y,r,angle]of [[.29,7.09,1.73,.48],[.49,7.37,1.04,-.17],[.68,5.91,1.72,1.28]]){
   const at=(j,k,d)=>{const t=j*Math.PI/18,rho=k*r*(1+.105*Math.cos(3*t));return point(L*u+rho*Math.cos(t+angle),y+.78*rho*Math.sin(t+angle),d)};
   for(let j=0;j<36;j++){
    quad(shadow,at(j,1,1.77),at(j+1,1,1.77),at(j+1,.91,1.77),at(j,.91,1.77));
    quad(blue,at(j,.91,1.79),at(j+1,.91,1.79),at(0,0,1.79),at(0,0,1.79));
   }
   box(aluminium,L*u,y-.03,1.42*r,.065,1.83,1.8);
   box(slate,L*u,y-r*.58,.067,1.16*r,1.83,1.8);
  }
 }
 function residence(edge,h,b){
  backing(edge,h,b,'#c9b18e');
  const {mid:x,len:L,box,screen}=edge(1);
  box('#c7ad8b',x,3.19,L,h-3.21,.22);
  for(const t of [.17,.42,.81])screen(L*t,5.42,5.29,2.76,2,1,.26,shadow,sand);
  box(pearl,L*.42,5.04,6.31,.39,1.19);
  for(const t of [.35,.49])box(pearl,L*t,5.04,.33,4.32,1.19);
  box(pearl,L*.42,9.06,6.68,.32,1.19);
 }
 return {build,plain,ids:Object.keys(schedules)};
})();
