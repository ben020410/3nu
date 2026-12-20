(function(g){
'use strict';
function place(c,id){
 const t=id==='01'?c.nav.outdoor.lawn:c.nav.precinct29.library;
 const map=(a,y,d)=>{const b=t.origin||t.center;return [b[0]+t.u[0]*a+t.v[0]*d,t.base+y,b[1]+t.u[1]*a+t.v[1]*d]};
 const [O,N]=id==='01'?[map(-38.75,0,-47.2),map(-38.75,0,-57)]:id==='02'?[map(27.25,4.45,28.5),map(27.25,4.45,33.5)]:[[-323.38885189,88.6712632,133.63579113],[-328.18946866,88.6712632,135.03367475]];
 let a=N[0]-O[0],b=N[2]-O[2],l=Math.hypot(a,b); a/=l;b/=l;
 const W=(x,y,z)=>[O[0]-b*x+a*z,O[1]+y,O[2]+a*x+b*z];
 const L=(x,z)=>[-b*(x-O[0])+a*(z-O[2]),a*(x-O[0])+b*(z-O[2])];
 const target=id==='01'?W(-4.77,0,-2.44):id==='02'?W(0,0,1.51):W(0,.205,2.42);
 const windowPoint=id==='01'?W(-4.77,1.4,-4.29):id==='02'?W(0,1.42,0):W(0,1.54,.15);
 return {O,N,W,L,target,windowPoint}
}
function build(c,id){
 const geo=place(c,id),{O,N,W,L}=geo,B=BABYLON,S=c.scene,V=B.Vector3,MB=B.MeshBuilder,o=V.FromArray(O),p=V.FromArray(N),r={system:id==='02'?'lib':''},replacements=new Map();
  const F=p.subtract(o);F.y=0;F.normalize();
 const root=new B.Mesh("cafe-assembly-"+id,S);root.position.copyFrom(o);root.rotation.y=Math.atan2(-F.x,-F.z);
 const materials={};const tint=(s)=>B.Color3.FromHexString(s);
 function mat(hex){if(typeof hex!=='string')return hex;if(materials[hex])return materials[hex]; const m=new B.StandardMaterial("cafe-material",S);m.diffuseColor=tint(hex).scale(.88);m.emissiveColor=tint(hex).scale(.24);m.specularColor=B.Color3.Black();return materials[hex]=m}
 function finish(m,x,y,z,color,parent=root){m.parent=parent;m.position.set(x,y,-z);m.material=mat(color);m.isPickable=false;return m}
 const box=(x,y,z,w,h,d,k,parent=root)=>finish(MB.CreateBox('cafe-box',{width:w,height:h,depth:d},S),x,y,z,k,parent);
 function texture(w,h,draw,alpha=false){const k=Math.min(1,1024/Math.max(w,h));const tex=new B.DynamicTexture('cafe-type',{width:Math.round(w*k),height:Math.round(h*k)},S,true);const g=tex.getContext();g.scale(k,k);draw(g,w,h);tex.hasAlpha=alpha;tex.anisotropicFilteringLevel=8;tex.update();let m=new B.StandardMaterial('cafe-ink',S);m.diffuseTexture=tex;m.emissiveColor=new B.Color3(.97,.97,.97);m.disableLighting=true;m.useAlphaFromDiffuseTexture=alpha;m.backFaceCulling=false;return m}
 function print(x,y,z,w,h,m){return finish(MB.CreatePlane('cafe-letter',{width:w,height:h},S),x,y,z,m)}
 const shadow=texture(256,256,(ctx)=>{let gr=ctx.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(18,30,41,.37)');gr.addColorStop(.55,'rgba(21,33,40,.18)');gr.addColorStop(1,'rgba(27,35,40,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,256,256)},true);
 const shade=(x,z,w,d,h=.018)=>{const m=print(x,h,z,w,d,shadow);m.rotation.x=Math.PI/2;return m};
 const navy='#1e3852',ink='#18334b',white='#fffdf4',gray='#e5e4dc',wood='#b37c50',edge='#324956',clay='#b25d42',pine='#286054',cream='#f8f5e9';
 const cup=(g,x,y,s,color)=>{g.save();g.translate(x,y);g.scale(s/100,s/100);g.lineWidth=5.7;g.strokeStyle=color;g.lineJoin='round';g.lineCap='round';g.beginPath();g.moveTo(-35,-9);g.lineTo(26,-9);g.lineTo(26,3);g.bezierCurveTo(26,42,-35,42,-35,3);g.closePath();g.moveTo(27,-6);g.bezierCurveTo(50,-8,48,15,24,15);g.moveTo(-39,36);g.lineTo(34,36);g.stroke();g.lineWidth=4.7;for(let i of [-16,-2,12]){g.beginPath();g.moveTo(i,-22);g.bezierCurveTo(i+6,-29,i-6,-31,i,-39);g.stroke()}g.restore()};
 function type(g,t,x,y,size,weight,color,align='left',limit=1000){g.fillStyle=color;g.font=weight+' '+size+'px Arial, "Apple SD Gothic Neo", sans-serif';g.textAlign=align;g.textBaseline='middle';if(weight>=750){g.lineJoin="round";g.lineWidth=size*.037;g.strokeStyle=color;g.strokeText(t,x,y,limit)}g.fillText(t,x,y,limit)}
 function bush(x,y,z,w,h,d,k){const l=finish(MB.CreateSphere('cafe-shrub',{segments:4,diameterX:w,diameterY:h,diameterZ:d},S),x,y,z,k);l.rotation.y=x*4;l.rotation.z=.09*Math.cos(x*5);return l}
 function garden(x,z,w,h=.41,depth=.78){shade(x,z,w*1.4,depth*1.7);box(x,h/2,z,w,h,depth,'#d4cbb8');box(x,h+.009,z,w-.12,.02,depth-.11,'#5d5141');box(x,.053,z,w+.02,.105,depth+.02,'#818982');for(let i=0;i<Math.round(w*2.6);i++){let dt=i/(Math.round(w*2.6)-1);const b=x+(dt-.5)*(w-.48);bush(b,h+.13+.075*Math.sin(i*2),z+.07*Math.cos(i*3.4),.55+.24*Math.abs(Math.cos(i*12)),.48+.14*Math.sin(i*5.2),depth*.93,['#658845','#8baa58','#4d7c48','#84a74f','#3f7351'][i%5])}}
 function bench(x,z,w){shade(x,z,w*1.55,1.4);for(let i of [-1,1]){box(x+(w*.5-.21)*i,.205,z,.12,.41,.53,edge);box(x+(w*.5-.21)*i,.049,z,.21,.095,.66,edge)}for(let j=-2;j<=2;j++)box(x,.45,z+j*.137,w,.096,.122,j%2?wood:'#c89864')}
 function tree(x,z,sz){let t=finish(MB.CreateCylinder('cafe-trunk',{diameterTop:.14*sz,diameterBottom:.28*sz,height:3.4*sz,tessellation:9},S),x,1.7*sz,z,'#755c45'); for(const [dx,dy,dz,w,h,col] of [[0,4,0,3.1,3.2,'#477844'],[-1,3.4,.13,2.35,2,'#538649'],[.96,3.82,-.2,2.22,2.42,'#739845'],[-.25,4.67,-.14,2.55,2,'#6a974a'],[.3,3.42,.84,2.31,1.97,'#547d39']])bush(x+dx*sz,dy*sz,z+dz*sz,w*sz,h*sz,w*.94*sz,col)}

 if(id==='01'){
  const logo=(x,y,z,diam,col)=>{const disk=finish(MB.CreateCylinder('cafe-round',{diameter:diam,height:.13,tessellation:64},S),x,y,z,col);disk.rotation.x=Math.PI/2; print(x,y,z+.069,diam*.98,diam*.98,texture(512,512,(g)=>{g.fillStyle=col;g.beginPath();g.arc(256,256,253,0,Math.PI*2);g.fill();cup(g,256,255,340,white)},true))};
   // Place the sign on the plaza side of the end pier, clear of the footway.
   box(6.25,1.83,-4.18,1.25,3.66,.14,navy);
   box(6.25,1.83,-5.36,1.2,3.66,2.29,'#b9b9aa');
   print(6.25,1.83,-4.09,1.235,3.64,texture(512,1508,(g,w,h)=>{g.fillStyle=ink;g.fillRect(0,0,w,h);g.fillStyle='#f5cb70';g.fillRect(0,0,w,20);cup(g,256,244,247,'#ffdf92');type(g,'B1',256,548,210,700,white,'center');g.fillStyle='#9fb3b8';g.fillRect(58,719,396,3);window.ShopLetters145.draw(g,'메가MGC커피',256,850,448,64,white);type(g,'잔디광장점',256,955,58,500,'#e4eced','center');type(g,'60-1동',256,1355,64,700,white,'center');g.fillStyle='#f7cd73';g.fillRect(0,1460,w,48)}));
   garden(8.07,-4.26,2.21);bench(4.86,-4.04,1.44);
   // New geometry only. The branch's left pickup opening, clear front, warm
   // counter and gridded soffit informed the design. Scale and fittings are a proposal.
   const flat=hex=>texture(16,16,g=>{g.fillStyle=hex;g.fillRect(0,0,16,16)});
   const lamp=flat('#fff0ca'), warm=flat('#ffda83'), haze=flat('#fffbe7');
   const gold='#f3b630',lemon=mat('#ffcb32'),rim='#425456',oak='#c48851',slate='#34494d';
   const cylinder=(x,y,z,top,bottom,h,k)=>finish(MB.CreateCylinder('cafe-cylinder',{height:h,diameterTop:top,diameterBottom:bottom,tessellation:16},S),x,y,z,k);
   const glass=(alpha,color)=>{let m=new B.StandardMaterial('cafe-window',S);m.diffuseColor=tint(color);m.emissiveColor=tint(color).scale(.2);m.specularColor=B.Color3.Black();m.alpha=alpha;m.backFaceCulling=false;m.disableDepthWrite=true;return m};
   const clear=glass(.175,'#648e98'),sheet=glass(.15,'#b6ded9');
   box(-1.25,1.8,-7.42,10.35,3.65,.20,'#cfac79');
   for(const x of [-6.38,3.89])box(x,1.81,-6.035,.17,3.64,2.86,'#987349');
   box(-1.25,.028,-5.92,10.32,.055,3.01,'#d6c095');
   box(-1.25,3.28,-5.83,10.32,.13,3.38,'#9f825e');
   box(-1.2,2.12,-7.2,10.18,.082,.22,lamp);
   box(-1.25,1.04,-7.11,10.12,.91,.38,oak);
   for (let j=0;j<21;j++)box(-6.2+.49*j,1.82,-7.28,.014,.6,.07,'#ad855b');
   for (let j=0;j<3;j++)box(-1.1,3.16,-6.67+j*1.05,10.19,.035,.06,lamp);
   for(let j=0;j<7;j++)box(-5.95+1.56*j,3.17,-5.93,.053,.052,2.94,'#77664d');
   // Inset menu panels contain only original geometric shapes; no pasted artwork.
   const menu=texture(1536,256,(g,w,h)=>{
    g.fillStyle='#283d40';g.fillRect(0,0,w,h);
    for(let i=0;i<5;i++){let x=7+i*305;
     g.fillStyle=['#fff4d4','#ffe09a','#fffbe4','#f6ebd4','#e9f0cf'][i];g.fillRect(x,6,298,244);
     if(i===1||i===4){cup(g,x+147,121,151,i===1?'#ae693e':'#50745c');continue}
     g.fillStyle='#775439';g.fillRect(x+29,38,121,10);
     for(let j=0;j<6;j++){g.fillStyle='#9b7f5f';g.fillRect(x+29,78+24*j,[101,157,119,169,153,130][(j+i)%6],5);g.fillRect(x+228,78+24*j,41,5)}
    }
   });
   box(-1.69,2.223,-6.33,5.55,.818,.08,'#514837');print(-1.69,2.223,-6.285,5.5,.79,menu);
   for(let x of [-4,-2,.6])box(x,2.88,-6.33,.025,.55,.025,slate);
   box(-1.65,.575,-5.91,6.17,1.04,.81,oak);
   for(let j=0;j<56;j++)box(-4.64+.109*j,.54,-5.48,.03,.88,.026,'#ac7444');
   box(-1.65,1.084,-5.91,6.24,.095,.90,'#faf1d0');box(-1.65,.987,-5.465,6.16,.04,.035,warm);
   for(let x of [-3.49,-1.42]){box(x,1.265,-5.82,.07,.26,.11,slate);let t=box(x,1.45,-5.81,.38,.31,.071,slate);t.rotation.x=-.14;box(x,1.45,-5.767,.331,.247,.016,'#94a5a0').rotation.x=-.14}
   for(let j=0;j<4;j++){let x=-.28+j*.27;cylinder(x,1.29,-5.66,.155,.121,.34,cream);cylinder(x,1.28,-5.66,.154,.143,.108,j%2?gold:'#b98755')}
   box(-.16,1.363,-6.44,1.52,.47,.55,'#465756');box(-.16,1.545,-6.14,1.48,.07,.045,'#b9b7a6');
   for(let x of [-.69,-.12,.31]){cylinder(x,1.72,-6.47,.26,.21,.31,'#ad8754');cylinder(x,1.885,-6.47,.28,.28,.055,slate)}
   for(let i=0;i<3;i++){let x=1.74+.68*i;
    box(x,1.06,-5.26,.66,.12,.53,'#c18d57');box(x,.47,-5.26,.08,.91,.1,slate);
    cylinder(x,.71,-5,.221,.139,.27,'#e9c19b');
   }
   // Recessed glazing with narrow uprights and a paired entrance.
   lemon.emissiveColor=tint('#ffcc2e').scale(.369);box(-1.25,3.49,-4.81,10.37,.38,.44,'#29404b');box(-1.25,3.269,-4.64,10.38,.084,.31,lemon);
   for(let i=0;i<=8;i++){let x=-6.41+i*1.29;box(x,1.64,-4.66,.054,3.27,.074,i<3?lemon:'#8a9993');
    if(i==8)break;
    box(x+.645,2.89,-4.66,1.24,.69,.027,clear);
    if(i>1)box(x+.645,1.30,-4.66,1.25,2.45,.025,i==2||i==3?sheet:clear);
   }
   box(-1.25,2.532,-4.6,10.36,.051,.088,'#a9a99a');
   box(-1.25,.075,-4.619,10.36,.092,.12,'#747a6e');
   for(let i of [-1,1]){let x=-2.54+i*.116;
    box(x,1.19,-4.51,.042,.696,.079,'#48544d');
    for(let y of [.854,1.526])box(x,y,-4.573,.039,.033,.159,cream)}
   for(let x of [-6.422,3.91])box(x,1.8,-4.68,.18,3.62,.26,slate);
   // Yellow walk-up bay left of the entry.
   box(-5.125,.64,-4.487,2.48,1.18,.456,lemon);
   box(-5.125,1.248,-4.47,2.68,.099,.775,'#f2dfbc');
   box(-5.125,2.45,-4.37,2.64,.113,.87,gold);
   box(-5.125,2.385,-4.049,2.43,.04,.046,lamp);
   for(let x of [-6.32,-5.61,-3.98])box(x,1.83,-4.34,.063,1.2,.063,'#e7ce8e');
   box(-5.95,1.844,-4.46,.66,1.10,.084,'#3b4b45');
   box(-5.95,1.87,-4.403,.561,.905,.058,'#edf1d9');
   for(let i of [0,1,2])box(-5.948,2.128-.135*i,-4.364,.42,.045,.013,i===0?gold:'#9cac9e');
   for(let i of [0,1]){let x=-4.51-i*.235;cylinder(x,1.46,-4.44,.159,.119,.322,cream);cylinder(x,1.465,-4.44,.154,.148,.11,gold);cylinder(x,1.63,-4.44,.172,.172,.025,slate)}
   const pickup=texture(512,112,(g)=>{g.fillStyle='#f4c743';g.fillRect(0,0,512,112);type(g,'음료 받는 곳',256,58,62,700,'#44382b','center')});print(-5.27,.792,-4.25,1.58,.346,pickup);
   // The real fascia is illuminated. Here only a new standalone cup pictogram and plain Hangul identify the venue.
   for(let x of [-3.4,-1.06,.94,2.61]){box(x,2.844,-5.08,.018,.752,.018,'#414742');cylinder(x,2.353,-5.08,.09,.35,.23,'#ad7135');cylinder(x,2.229,-5.08,.344,.31,.04,lamp)}
   for(let j=0;j<5;j++){let z=-4.11+.865*j;box(-1.39,3.64,z,10.6,.06,.051,'#4f5a5b')}
   for(let x of [-5.85,-2.33,1.15,3.68])box(x,3.634,-2.38,.036,.06,3.6,'#556061');
   box(-1.4,3.57,-.43,10.55,.105,.11,'#556462');
   for(const k of [-4.12,2.67])box(k,3.48,-.43,1.43,.05,.16,lamp);
   // Bring the lit fascia to the daylit edge of the roof. A real canopy
   // bridges the projecting part back into the existing slab.
   box(-1.29,3.704,-2.01,10.65,.09,3.38,'#526266');
   box(-1.29,3.581,-.362,10.67,.21,.122,slate);
   box(-1.29,3.475,-.291,10.68,.054,.065,lemon);
   for(const x of [-6.51,3.92]){
    box(x,3.577,-2.12,.105,.22,3.51,slate);
    box(x,3.14,-2.62,.065,.073,3.33,slate).rotation.x=.219;
   }
   // Set the hanging name over the pickup bay, leaving the glass entrance clear.
   for(const x of [-5.4,-3.95,-1.15])box(x,3.395,-.728,.047,.422,.056,edge);
   logo(-5.4,2.868,-.74,.87,'#243d50');
   const textboard=texture(1664,256,(g,w,h)=>{
    g.fillStyle='#223d4a';g.fillRect(0,0,w,h);
    const mark=window.ShopLetters145.draw;
    mark(g,'메가',395,126,369,173,'#ffcd35','#152b33');
    mark(g,'MGC',834,126,421,145,'#fff8e5','#142730');
    mark(g,'커피',1269,126,359,173,'#ffcd35','#152b33');
   });
   box(-2.77,2.868,-.736,4.20,.67,.14,'#243d50');print(-2.77,2.868,-.658,4.18,.65,textboard);
   box(1.84,1.014,-4.48,3.96,.084,.4,'#aa7449');
   for(const x of [.12,3.52])box(x,.549,-4.49,.07,.917,.308,slate);
   for(let j=0;j<9;j++)box(3.102+j*.091,1.76,-4.47,.04,3.2,.113,oak);

   box(-1.21,.047,-4.397,10.40,.089,.39,'#68706a');
   box(-2.54,.101,-4.31,2.48,.013,.4,'#b4a99b');
   for(let i of [-.84,-.42,0,.42,.84])box(-2.54+i,.11,-4.305,.013,.009,.39,'#9f9180');
   const ray=texture(1024,512,(g,w,h)=>{
      const f=g.createLinearGradient(0,0,w,h);f.addColorStop(0,'rgba(191,224,234,.18)');f.addColorStop(1,'rgba(222,240,240,.0)');g.fillStyle=f;
      for(let x of [0,87,657]){g.beginPath();g.moveTo(x,0);g.lineTo(x+55,0);g.lineTo(x+234,h);g.lineTo(x+179,h);g.closePath();g.fill()}
   },true);print(-.095,1.48,-4.577,7.35,2.59,ray);

 c.world.registerLocalBlocker('cafe-01',(x,z,rad,feet)=>{
  if(feet>O[1]+3.68||feet<O[1]-1||Math.abs(x-O[0])>15||Math.abs(z-O[2])>15)return false;
  const [u,v]=L(x,z);
  return u>=-6.49-rad&&u<=4.05+rad&&v>=-7.49-rad&&v<=-4.29+rad||u>=4.1-rad&&u<=9.24+rad&&v>=-6.55-rad&&v<=-3.69+rad
 });
 return {...geo,root};
 }
  const lib=r.system==='lib',green='#20574b', jade='#2b6959',ochre='#deac6c',oak='#c79664',nut='#905e40',milk='#f6ecd6',metal='#263b40',russet='#894c42',iron='#433b37';
 const emit=(col)=>{let m=mat(col+'');m.emissiveColor=tint(col);m.diffuseColor=B.Color3.Black();m.disableLighting=true;return m}, bulb=emit('#ffedbd'),strip=emit('#ffdda1');
 const cyl=(x,y,z,dt,db,h,col,n=24)=>finish(MB.CreateCylinder('cafe-tube',{height:h,diameterTop:dt,diameterBottom:db,tessellation:n},S),x,y,z,col);
 const ball=(x,y,z,w,h,d,k)=>finish(MB.CreateSphere('cafe-orb',{segments:9,diameterX:w,diameterY:h,diameterZ:d},S),x,y,z,k);
 const glazing=(x,y,z,w,h)=>{const m=new B.StandardMaterial('cafe-glass',S);m.disableLighting=true;m.emissiveColor=tint('#95bbca');m.alpha=.145;m.backFaceCulling=false;return print(x,y,z,w,h,m)};
 function mug(x,y,z,k=milk,s=1,hot=true){
   cyl(x,y+.013*s,z,.245*s,.225*s,.025*s,k);
   cyl(x,y+.098*s,z,.173*s,.132*s,.15*s,k);
   cyl(x,y+.174*s,z,.152*s,.153*s,.004*s,hot?'#704631':k);
   const hand=finish(MB.CreateTorus('cafe-handle',{diameter:.085*s,thickness:.021*s,tessellation:16},S),x+.087*s,y+.109*s,z,k);hand.rotation.x=Math.PI/2;
 }
 function takeaway(x,y,z,s,k){cyl(x,y+.112*s,z,.17*s,.129*s,.224*s,milk);cyl(x,y+.104*s,z,.161*s,.148*s,.083*s,k);cyl(x,y+.229*s,z,.19*s,.19*s,.029*s,metal);cyl(x,y+.25*s,z,.17*s,.18*s,.022*s,metal)}
 function plant(x,y,z,s,k){
   cyl(x,y+.153*s,z,.38*s,.29*s,.306*s,k);cyl(x,y+.285*s,z,.399*s,.39*s,.061*s,k);cyl(x,y+.32*s,z,.353*s,.353*s,.009*s,'#655541');
   for(let i=0;i<9;i++){const a=i*2.4,t=.19*s*(i%3===0?.42:1),l=ball(x+t*Math.cos(a),y+s*(.47+.057*Math.sin(i*2.6)),z+t*Math.sin(a),.14*s,s*(.48+.09*Math.sin(i*1.4)),.091*s,['#3c7956','#7d9b49','#54904c','#638847'][i%4]);l.rotation.z=-Math.cos(a)*.87;l.rotation.x=-Math.sin(a)*.87}
 }
 function pendant(x,y,z,top,co,s=1,globe=false){
   cyl(x,(top+y)/2,z,.018,.018,top-y,metal,8);cyl(x,y+.115*s,z,.096*s,.096*s,.17*s,'#a67749');
   if(globe){ball(x,y-.09*s,z,.39*s,.41*s,.39*s,bulb);cyl(x,y+.1*s,z,.132*s,.161*s,.054*s,co);return}
   cyl(x,y,z,.155*s,.54*s,.204*s,co);cyl(x,y-.099*s,z,.535*s,.56*s,.027*s,'#cb9a62');cyl(x,y-.117*s,z,.51*s,.51*s,.014*s,bulb);ball(x,y-.123*s,z,.14*s,.14*s,.14*s,bulb);
 }
 function shelf(x,y,z,w,h,d,col,bookcase){
   box(x,y+h/2,z,w,h,d,'#493f34');let n=Math.max(1,Math.floor(h/.405));
   for(const side of [-1,1])box(x+side*w/2,y+h/2,z+d/2,.039,h,d,col);
   for(let i=0;i<=n;i++){let yy=y+i*h/n;box(x,yy,z+d/2,w,.045,d,col);if(i===n)continue;
     if(bookcase){const pal=['#c19a6e','#638985','#d6c8a6','#b96947','#425f64','#d8ac56','#848040','#d6d4c3'];let off=-w/2+.046;
       for(let u=0;u<26;u++){const bw=.042+.051*(.5+.5*Math.cos(u*2.9+i*2)),bh=h/n*(.51+.34*(.5+.5*Math.sin(u*4.52+i*3.21))); if(off+bw>w/2-.035)break;
       if(u!==3||i%2){box(x+off+bw/2,yy+.024+bh*.5,z+d*.73,bw-.006,bh,d*.45,pal[(u*3+i*5)%pal.length]);if(u%3===1)box(x+off+bw/2,yy+.055,z+d*.962,bw-.014,.011,.01,milk)}
       off+=bw}}
     else{for(let j=0;j<4;j++){let xx=x-w*.39+j*w*.252;
       if(i===0)mug(xx,yy+.026,z+d*.74,milk,.8,false);
       else {cyl(xx,yy+.14,z+.19,.171,.171,.235,j%2===1?'#b68758':'#d9bd91');cyl(xx,yy+.261,z+.19,.19,.19,.025,iron)}
     }}
   }
 }
 function barista(x,y,z){
   box(x,y+.056,z,.95,.112,.48,metal);box(x,y+.259,z-.165,.94,.41,.19,'#a69a80');box(x,y+.415,z,.98,.231,.49,'#ccd1c4');box(x,y+.531,z,.99,.029,.5,milk);
   for(let dx of [-.27,0,.27]){cyl(x+dx,y+.258,z+.08,.097,.087,.111,metal);box(x+dx+.063,y+.212,z+.136,.16,.02,.053,metal);ball(x+dx,y+.414,z+.25,.054,.054,.016,metal);cyl(x+dx,y+.585,z,.108,.143,.084,milk)}
   cyl(x-.699,y+.153,z,.229,.275,.309,metal);cyl(x-.699,y+.415,z,.232,.139,.187,'#6f5140');cyl(x-.699,y+.518,z,.235,.235,.034,iron);
 }
 function bistro(x,z,s=1,kind=green){
  shade(x,z,1.78*s,1.15*s);cyl(x,.06*s,z,.41*s,.46*s,.085*s,metal);cyl(x,.417*s,z,.072*s,.072*s,.75*s,metal);cyl(x,.817*s,z,.96*s,.96*s,.076*s,oak,40);mug(x+.14*s,.855*s,z+.08*s,milk,.94*s);plant(x-.17*s,.855*s,z-.094*s,.45*s,kind);
  for(let side of [-1,1]){let xx=x+side*.78*s; shade(xx,z+.01,.88*s,.69*s);for(let dd of [-1,1])for(let l of [-1,1]){let m=box(xx+l*.162*s,.228*s,z+dd*.158*s,.042*s,.462*s,.042*s,metal);m.rotation.z=l*.12}
  cyl(xx,.481*s,z,.458*s,.443*s,.076*s,kind);for(let k of [-1,1])box(xx+side*.163*s,.69*s,z+k*.173*s,.035*s,.445*s,.035*s,metal);
  box(xx+side*.17*s,.891*s,z,.066*s,.178*s,.443*s,kind)}
 }
 function lettering(x,y,z,w,h,co,fn){const M=texture(2048,Math.round(2048*h/w),(g,W,H)=>{g.fillStyle=co;g.fillRect(0,0,W,H);fn(g,W,H)});print(x,y,z,w,h,M)}
 function slats(x,y,z,w,h,tint1,tint2,spacing=.083){box(x,y,z,w,h,.09,tint2);let n=Math.floor(w/spacing);for(let i=0;i<n;i++)box(x-w/2+(i+.5)*w/n,y,z+.048,w/n*.841,h-.007,.064,tint1)}
 function platform(x,z,w,d){box(x,.036,z,w,.073,d,'#a39984');box(x,.077,z,w,.022,d,'#d0b68f')}
 function pastry(x,y,z){
  box(x,y+.049,z,1.14,.089,.54,'#704b31');for(let h of [.11,.341]){box(x,y+h,z,1.11,.024,.515,'#dbb384');for(let i of [-1,0,1]){let xx=x+i*.333;if(h<.3){ball(xx,y+h+.079,z,.276,.13,.211,'#d49049');for(let k=-1;k<2;k++)box(xx+k*.064,y+h+.139,z,.024,.011,.063,'#f4c786').rotation.y=-.21}else{cyl(xx,y+h+.082,z,.18,.18,.137,'#f5d9ac');cyl(xx,y+h+.125,z,.188,.188,.022,'#b57051');ball(xx,y+h+.17,z,.085,.081,.083,'#b54f39')}}}
  for(let xx of [x-.556,x+.556])for(let zz of [z-.233,z+.233])box(xx,y+.364,zz,.02,.624,.02,'#af865b');
  box(x,y+.677,z,1.155,.049,.554,'#ba9161');glazing(x,y+.385,z+.259,1.092,.549)
 }
// Clip the existing 500-complex window bays in the preview only. All vertices
// outside this rectangular aperture retain the source normals, UVs and tint.
function hollow(){
 const inv=root.computeWorldMatrix(true).clone().invert(),old=[],newMeshes=[];
 const planes=[[0,1,-8.52],[0,-1,-8.52],[1,1,-.025],[1,-1,-5.89],[2,1,-.64],[2,-1,-6.24]];
 for(const m of S.meshes.slice()){
  if(m.name.endsWith("cafeWall")||replacements.has(m)||!m.name.startsWith("building-297047750-")||!m.isEnabled()||!m.isVisible||!m.getTotalVertices())continue;
  const T=m.computeWorldMatrix(true).multiply(inv),d=B.VertexData.ExtractFromMesh(m,true),Q=d.positions,I=d.indices,cs=d.colors?d.colors.length/(Q.length/3):0;
  const pos=[],norm=[],uv=[],cols=[],ids=[],verts=[];
  for(let i=0;i<Q.length/3;i++){
   let p=V.TransformCoordinates(V.FromArray(Q,i*3),T);
   verts.push([p.x,p.y,p.z,...Q.slice(i*3,i*3+3),...d.normals.slice(i*3,i*3+3),...(d.uvs?d.uvs.slice(i*2,i*2+2):[0,0]),...(cs?d.colors.slice(i*cs,i*cs+cs):[])]);
  }
  let changed=0;
  function emitPoly(a){if(a.length<3)return;let n=pos.length/3;for(const v of a){pos.push(...v.slice(3,6));norm.push(...v.slice(6,9));uv.push(...v.slice(9,11));if(cs)cols.push(...v.slice(11))}for(let i=2;i<a.length;i++)ids.push(n,n+i-1,n+i)}
  for(let i=0;i<I.length;i+=3){
   let poly=[verts[I[i]],verts[I[i+1]],verts[I[i+2]]];
   if(planes.some(([ax,s,t])=>poly.every(v=>v[ax]*s<t))){emitPoly(poly);continue}
   for(const [ax,s,t] of planes){
    if(!poly.length)break;
    const keep=[],out=[];let prev=poly[poly.length-1],a=prev[ax]*s-t;
    for(let cur of poly){let b=cur[ax]*s-t;if((a<0)!=(b<0)){const f=a/(a-b),q=prev.map((p,j)=>p+(cur[j]-p)*f);keep.push(q);out.push(q)}(b<0?out:keep).push(cur);prev=cur;a=b}
    emitPoly(out);poly=keep;
   }
   if(poly.length>=3)changed++;
  }
  if(!changed)continue;
  let neo=new B.Mesh('building-297047750-cafeWall',S),data=new B.VertexData();
  data.positions=pos;data.normals=norm;data.indices=ids;data.uvs=uv;if(cs)data.colors=cols;data.applyToMesh(neo);neo.material=m.material;neo.freezeWorldMatrix(m.getWorldMatrix().clone());neo.receiveShadows=m.receiveShadows;old.push(m);newMeshes.push(neo);m.setEnabled(false);
 }
 for(let i=0;i<old.length;i++)replacements.set(old[i],newMeshes[i]);
}
function label(x,y,z,w,h,t,col='#fffaf0',weight=600){
  print(x,y,z,w,h,texture(1024,Math.round(1024*h/w),(g,W,H)=>{
   if(!window.ShopLetters145.draw(g,t,W/2,H*.494,W*(t==='느티나무'?.875:.93),H*(t==='느티나무'?.807:.853),col,'#152c293a'))type(g,t,W/2,H*.51,H*.82,weight,col,'center',W*.97);
  },true))
}
function counter(x,z,w,h=1.03){
 box(x,h*.5,z,w,h,.86,'#947454');slats(x,h*.51,z+.405,w,h*.86,'#c49660','#966943',.094);
 box(x,h-.033,z,w+.12,.094,1.04,'#ddd0b5');box(x,h-.102,z+.473,w,.021,.03,strip);
 barista(x-.7,h+.014,z);pastry(x+1.09,h+.014,z);
 for(let i=0;i<3;i++)takeaway(x-.12+i*.2,h+.014,z+.31,.83,green);
}
function spot(x,y,z){cyl(x,y,z,.28,.28,.064,metal);cyl(x,y-.038,z,.20,.20,.027,bulb)}
function door(x,y,z,w,h,col){
 for(let i of [-1,1]){
  let X=x+i*w/4;
  for(let u of [-1,1])box(X+(w/4-.025)*u,y+h/2,z,.05,h,.1,col);
  for(let v of [.06,h-.048])box(X,y+v,z,w/2,.095,.10,col);
  for(let u of [-1,1])box(x+i*.155,y+1.15+.365*u,z+.08,.03,.033,.15,'#a7987c');
  cyl(x+i*.155,y+1.15,z+.15,.038,.038,.81,'#ded8c7');
 }
}
function linearTable(x,z,w){
 box(x,.81,z,w,.092,1.04,'#cca372');for(let a of [-1,1])for(let b of [-1,1])box(x+a*(w/2-.23),.403,z+b*.39,.08,.82,.08,metal);
 for(let i=0;i<4;i++)for(let s of [-1,1]){
  let X=x+(i-1.5)*w/4,Z=z+s*.818;
  box(X,.51,Z,.473,.071,.476,metal);for(let a of [-1,1])for(let b of [-1,1])box(X+a*.19,.25,Z+b*.186,.04,.5,.04,metal);
  box(X,.773,Z+s*.219,.464,.437,.059,metal);
  if(s===-1)mug(X,.858,z-.251,milk,.88)
 }
}


 if(id==='02'){
 root.scaling.x=.77;
 const dark='#313b39',bone='#d4c4a6',floor='#989892',frame='#343c3b';
box(0,2.06,-5.63,18.6,4.14,.17,'#826951');
box(0,3.79,-2.84,18.5,.84,5.96,'#56554c');
box(0,.002,-2.69,18.6,.043,5.59,'#b49b77');
for(const k of [-1,1]){box(k*9.18,2.08,-2.75,.17,4.15,5.78,bone);box(k*9.18,2.086,.08,.54,4.175,.4,bone)}
box(0,3.83,.11,18.39,.703,.21,'#797669');
box(0,.23,.03,18.1,.46,.21,dark);
for(let x=-9;x<=9;x+=2.25)box(x,1.965,.09,.073,3.02,.124,frame);
for(let y of [.49,1.04,2.89,3.48])for(const x of [-5.625,5.625])box(x,y,.103,6.75,.064,.14,frame);
for(const x of [-5.625,5.625])glazing(x,1.95,.033,6.75,3.01);
glazing(0,3.185,.033,4.44,.58);
box(0,2.855,.06,4.53,.13,.29,bone);
for(const x of [-2.18,2.18])box(x,1.95,-.17,.102,1.9,.63,oak);
box(0,1.01,-.054,4.58,.107,.53,oak);
let foliage;for(let i=0;i<8;i++){
 const bef=i*2.25-7.875;
 print(bef,.769,.125,2.157,.481,foliage??=texture(1024,228,(g,W,H)=>{
  g.fillStyle='#2d4238';g.fillRect(0,0,W,H);
  for(let j=0;j<17;j++){g.save();g.translate((j+.45)*W/17, j%2?62+16*Math.sin(j*6):167+11*Math.cos(2*j));g.rotate((j%2?1:-1)*(.78+.445*Math.cos(j*2.4)));g.strokeStyle=['#a7ba55','#879c4a','#c2ce7a'][j%3];g.lineWidth=6.1;g.beginPath();g.moveTo(-33,0);g.quadraticCurveTo(-3,-39,36,0);g.quadraticCurveTo(3,35,-33,0);g.stroke();g.beginPath();g.moveTo(-32,0);g.lineTo(13,-1);g.stroke();g.restore()}
 }));
 if(i===2){box(bef,1.98,.133,2.093,.516,.026,"#1d483c");label(bef,1.98,.158,1.89,.427,'느티나무','#fffdf1',900)}
}
counter(2.1,-3.24,5.67);
for(let x of [-.8,4.8,7.6])shelf(x,.87,-5.18,1.74,1.69,.34,oak,false);
for(let x of [-7,-5])shelf(x,.21,-5.18,1.91,2.5,.34,oak,true);
for(let x of [1.03,2.62]){box(x,2.04,-5.39,1.46,1.039,.128,green);for(let i=0;i<5;i++){box(x-.21,2.29-i*.14,-5.3,.68-.041*(i%3),.022,.044,milk);box(x+.456,2.29-i*.14,-5.3,.168,.021,.04,milk)}}
for(let x of [-7.9,-5.7,-1.125,1.125,5.625]){pendant(x,2.58,-1.25,3.37,green,.84,true);spot(x,3.338,-3.77)}
for(let x of [-6.65,-3.67,6.82])bistro(x,-2.4,1.05,'#c7994b');
for(let x of [-8.33,-1.53,5.21])plant(x,.023,-1.34,1.98,'#c2ad85');
box(0,1.02,-.57,17.94,.083,.555,'#c19460');
for(let i of [0,1,4,7,9]){let x=-7.91+i*1.75;mug(x,1.065,-.54,milk,.86);if(i%3===1)plant(x+.52,1.065,-.46,.655,milk)}
// Piloti, column cladding and arrays of slim drop lights.
for(let i=0;i<12;i++)for(let j=0;j<5;j++){
 let x=(i-5.5)*1.83,z=.92+j*1.83;
 box(x,4.131,z,1.814,.115,1.817,'#696963');
 if(i%2===1&&j%2===0&&j!==4){cyl(x,3.782,z,.056,.056,.66,bulb);cyl(x,4.065,z,.089,.089,.08,'#d3c3a2')}
 if(i%2===0&&j===3)box(x,4.055,z,.8,.031,.75,bulb)
}
for(let i=2;i<=14;i++)for(let j=0;j<8;j++)box((i-8)*1.36,.003,.64+j*1.32,1.349,.018,1.313,j===2||j===6?'#535451':(i+j)%3?'#73736f':'#767675');
for(let x of [4.805,-6.75]){box(x,2.056,5.05,1.18,4.12,1.17,bone);for(let side of [-1,1]){slats(x,2.06,5.05+.599*side,1.19,4.104,'#d1bf9f','#b09e83',.11);for(let i=0;i<11;i++)box(x+.61*side,2.063,4.48+i*.112,.06,4.12,.101,'#cfbc99')}box(x,.115,5.05,1.295,.23,1.30,'#787972');shade(x,5.05,2.66,2.58,.026)}

 const stairs=g.CafeLibrary145.install(c);
 return {...geo,root,stairs}
 }
 hollow();
const charcoal='#333b3d', bronze='#8f7765',sil='#a2a8a5',dark='#313234', claret='#853c45',soft='#d5c4aa';
box(0,3,-6.14,17.1,6.02,.15,'#593b33');box(0,.09,-2.92,17.08,.18,6.48,'#a48060');box(0,5.795,-2.85,17.12,.42,6.18,'#433e39');
for(const side of [-1,1]){
 box(8.461*side,2.94,-2.93,.18,5.87,6.37,'#7c6550');box(side*8.474,2.99,.18,.233,5.98,.35,sil)
}
// Long glazed bays, narrower double doors and steel transoms.
glazing(0,2.969,.11,16.94,5.684);
for(let x of [-8.4,-6.02,-3.62,-1.205,1.205,3.62,6.02,8.4])box(x,2.94,.17,.095,5.685,.161,charcoal);
for(let y of [.226,2.875,4.41,5.8])box(0,y,.179,17.125,.104,.175,charcoal);
door(0,.196,.224,2.36,2.648,charcoal);
for(let side of [-1,1])for(let x of [2.4,4.8,7.2])box(side*x,1.533,.133,.044,2.69,.079,charcoal);
for(let i=-4;i<=4;i++){box(0,3.612+i*.194,-5.98,16.88,.171,.07,i%2?'#7e5941':'#886044')}
for(let i=-5;i<=5;i++){let x=i*1.5;box(x,5.415,-2.97,.072,.327,6.134,'#865738');spot(x,5.241,-3.31)}
for(let x of [-6.86,-5.05,-3.25,.05,3.3,5.12,6.87]){
 let y=Math.abs(x)<1?4.29:3.31;
 cyl(x,(5.584+y)*.5,-1.8,.025,.025,5.584-y,charcoal);let hoop=finish(MB.CreateTorus('cafe-ring',{diameter:1.21,thickness:.085,tessellation:42},S),x,y,-1.8,bulb);cyl(x,y+.073,-1.8,1.263,1.277,.112,'#c39b69');cyl(x,y+.006,-1.8,1.21,1.214,.042,bulb);
}
box(.24,2.38,-6.002,5.76,4.375,.158,'#393331');
// The old inner wordmark overlapped the entrance sign from the path.
print(.24,3.54,-5.90,5.28,2.201,texture(1024,420,(g,w,h)=>{
 g.fillStyle='#e1c29c';g.fillRect(0,0,w,h);g.fillStyle='#fff1c5';g.beginPath();g.arc(712,108,66,0,7);g.fill();
 for(let k=0;k<3;k++){g.beginPath();g.moveTo(0,h);for(let j=0;j<=w;j+=8)g.lineTo(j,172+k*76+Math.sin(j*.008+k*3.4)*48+19*Math.sin(j*.021+k));g.lineTo(w,h);g.closePath();g.fillStyle=['#ae8170','#765450','#354c4b'][k];g.fill()}
}));
box(0,3.614,.303,4.29,.948,.184,'#4a3032');label(0,3.613,.403,3.71,.604,'투썸플레이스','#fff4dc',900);
box(0,3.138,.34,4.28,.031,.15,bronze);
box(0,2.946,.747,5.14,.149,1.25,charcoal);
box(0,2.943,1.387,5.15,.134,.059,claret);
for(const x of [-1.89,-.62,.62,1.89])spot(x,2.843,.889);
for(const x of [-2.09,2.09])box(x,3.245,.743,.04,.047,1.204,bronze).rotation.x=-.456;
counter(.24,-4.59,5.25);
for(let x of [-7.22,-4.48,4.49,7.25])shelf(x,.76,-5.76,2.12,1.96,.38,wood,false);
// Library-side study table and a separate low lounge on the opposite side.
for(let x of [-4.74]){linearTable(x,-2.21,4.49);plant(x+1.22,.864,-2.09,.9,milk);plant(x-1.14,.864,-2.09,.72,claret)}
box(5.14,.55,-3.86,5.34,.68,.83,'#865543');
box(5.14,1.08,-4.23,5.34,.9,.19,'#743e3a');
for(let x of [3.65,6.42])bistro(x,-2.32,1.05,'#946747');
for(let x of [-7.91,-1.75,7.91])plant(x,.191,-1.27,2.35,'#b5a38a')
box(0,.097,3.1,17.1,.21,5.94,'#86715e');
for(let i=0;i<26;i++)box(0,.196,.306+i*.221,17.06,.043,.211,['#ad8e70','#af9174','#ac8e72','#b6987a'][i%4]);
for(let x of [-8.49,8.49]){
 for(let z of [.44,1.8,3.16,4.54,5.98])cyl(x,.776,z,.058,.064,1.166,sil);
 for(let y of [.467,.741,1.013,1.302])box(x,y,3.156,.065,.057,5.74,sil);
}
for(let s of [-1,1]){
 for(let i=0;i<6;i++){let x=s*(1.81+1.325*i);cyl(x,.764,5.96,.044,.056,1.118,sil)}
 for(let y of [.451,.715,.977,1.313])box(s*5.124,y,5.96,6.68,.056,.054,sil)
}
box(0,.046,6.246,3.68,.121,.4,'#c1b9aa');
function terrace(x,z,hasShade){
 shade(x,z,2.72,1.81,.225);
 cyl(x,.303,z,.48,.54,.127,charcoal);cyl(x,.626,z,.065,.065,.67,charcoal);cyl(x,.98,z,.99,1.01,.071,'#484642',36);cyl(x,1.014,z,.981,.981,.016,'#ae987d',36);
 mug(x-.229,1.021,z+.158,white,.94);takeaway(x+.206,1.024,z-.125,.93,claret);
 for(let j of [-1,1]){
 let X=x+j*.87,Z=z+j*.15;shade(X,Z,.94,.964,.225);
 for(let a of [-1,1])for(let b of [-1,1]){let leg=box(X+a*.19,.458,Z+b*.195,.033,.484,.033,charcoal);leg.rotation.z=a*.076}
 box(X,.692,Z,.486,.063,.51,charcoal);
 for(let a of [-1,1])box(X+j*.212,.936,Z+a*.232,.035,.51,.035,charcoal).rotation.z=-j*.11;
 for(let i=0;i<8;i++)box(X+j*.218,.911,Z-.21+.06*i,.024,.442,.019,charcoal).rotation.z=-j*.116;
 box(X+j*.244,1.18,Z,.045,.056,.51,charcoal);
 }
 if(hasShade){
  shade(x,z,4.61,3.97,.228);cyl(x,1.937,z,.058,.06,3.4,bronze);
  cyl(x,2.967,z,.13,3.716,.917,'#f0eadb',10);cyl(x,2.482,z,3.716,3.71,.074,'#913f49',10);cyl(x,2.418,z,3.706,3.712,.076,'#e6decc',10);
  cyl(x,3.452,z,.125,.153,.154,'#805d4a',10);
  for(let k=0;k<10;k++){
    const t=k*Math.PI/5,ax=Math.sin(t),az=Math.cos(t);
    const q=box(x+.959*ax,2.987,z+.959*az,.018,.019,2.018,'#c4b99d');
    q.rotation.y=-t;q.rotation.x=-.469;
  }
 }
}
for(let s of [-1,1]){terrace(s*5.73,3.694,true);terrace(s*2.978,1.908,false);plant(s*7.913,.226,1.08,2.2,'#b48c68');plant(s*7.928,.223,5.214,1.78,'#cbc4ad');garden(s*5.15,6.451,6.71,.411,.723)}
for(let [x,z,t] of [[-10.83,3.48,1.563],[-12.96,6.43,1.12],[-9.44,7.12,1.238],[10.12,5.73,1.56],[8.82,8.41,1.31],[10.6,10.91,1.03]])tree(x,z,t);
for(let i=0;i<23;i++)for(let s of [-1,1])bush(s*(8.79+.84*Math.sin(i)),.416,1.4+i*.412,1.589,.793+.857*Math.cos(i*2.4)**2,1.5,['#496f48','#68924d','#86a357','#537d49'][i%4])
// Continue the deck threshold onto the garden walk.
for(let i=0;i<10;i++){
 let z=6.925+i*.928;
 for(let s of [-1,1])box(s*.858,.005,z,1.7,.083,.918,(i+(s+1)*.5)%3===0?'#bab7a9':'#c2bebb');
}
for(let i=0;i<8;i++)for(let s of [-1,1]){let X=s*(1.79+.14*Math.sin(i*1.744)),Z=6.85+i*.812; if(i===0||i===1||i===5)for(let j=0;j<3;j++){bush(X+s*(.45+j*.37),.136,Z,.74,.28+.12*Math.cos(j),.631,['#749343','#6c8c45','#80a65b'][j])}}
for(let s of [-1,1]){
 let X=s*5.73;shade(X+.27,3.8,5.6,4.85,.234);shade(X+.12,3.81,4.66,3.91,.231);shade(s*4.8,-2.21,7.8,3.71,.19);
 for(let x of [1,3,5,7])shade(x*s,.27,4,1.22,.233)
}

 c.world.registerLocalFloor('cafe-03',(x,z,y)=>{
 if(Math.abs(x-O[0])>15||Math.abs(z-O[2])>15||y<O[1]-.64||Number.isFinite(y)&&y>O[1]+2.7)return null;
 const [a,b]=L(x,z);if(Math.abs(a)<8.55&&b>.1&&b<=6.064)return O[1]+.217;
 if(Math.abs(a)<1.86&&b>6.064&&b<6.46)return O[1]+.107;
 if(Math.abs(a)<1.74&&b>=6.46&&b<15.74)return O[1]+.047;return null});
 c.world.registerLocalBlocker('cafe-03',(x,z,rad,y)=>{
 if(Math.abs(x-O[0])>14||Math.abs(z-O[2])>14||y>O[1]+2.64||y<O[1]-1)return false;
 let [a,b]=L(x,z);a=Math.abs(a);
 return a<8.57+rad&&b>=-.11-rad&&b<=.24+rad||Math.abs(a-8.49)<.065+rad&&b>.3-rad&&b<6.06+rad||a>1.76-rad&&a<8.6+rad&&b>5.94-rad&&b<6.85+rad||Math.abs(a-5.73)<1.15+rad&&Math.abs(b-3.694)<.49+rad||Math.abs(a-2.978)<1.17+rad&&Math.abs(b-1.908)<.515+rad||a>7.46-rad&&a<8.4+rad&&(Math.abs(b-1.08)<.53+rad||Math.abs(b-5.2)<.36+rad)
 });
 return {...geo,root,refresh(){
 for(const [m,n] of replacements){if(m.isDisposed()){n.dispose(false,false);replacements.delete(m)}else if(m.isEnabled())m.setEnabled(false)}
 hollow()
 }};
}
g.CafeModels145={place,build};
})(window);