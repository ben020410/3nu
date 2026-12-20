/* Campus waste stations. A front slot for packaging, a second recycling
   slot and a shallow return shelf above them. All locations belong to the
   3NU scene, not a survey of real-world recycling facilities. */
(function(root,factory){
 if(typeof module==='object')module.exports=factory();else root.ReturnStations145=factory();
})(this,()=>{
'use strict';
const actions={
 coffee:['컵 버리기','컵을 버렸어요.'],latte:['컵 버리기','컵을 버렸어요.'],mango:['컵 버리기','컵을 버렸어요.'],berry:['컵 버리기','컵을 버렸어요.'],
 mocha:['컵 버리기','컵을 버렸어요.'],vanilla:['컵 버리기','컵을 버렸어요.'],
 milk:['우유팩 버리기','우유팩을 분리배출했어요.'],teaCan:['캔 버리기','캔을 분리배출했어요.'],
 burger:['포장지 버리기','포장지를 버렸어요.'],rice:['포장지 버리기','포장지를 버렸어요.'],
 noodles:['그릇 반납','그릇을 반납했어요.'],tray:['식판 반납','식판을 반납했어요.']
};
// Local frontage basis. x follows the storefront, z points out into the public space.
// The last two values are floor rise and facing relative to the shop.
const bays={
 '01':[-7.32,-3.85,0,0], '02':[5.65,.75,0,0], '03':[-2.49,4.93,.217,90],
 '04':[22.53,4.124,4.16,-90], '05':[-9.10,.79,.048,0],
 '06':[7.97,.71,.055,0], '07':[-4.08,1.395,0,0], '08':[-3.37,1.32,0,0],
 '09':[6.818,1.58,.055,0], '10':[4.295,1.52,0,0],
 '11':[6.86,.535,0,0], '12':[-5.71,1.89,0,0]
};
function sites(c,items){
 const {nav:n}=c,L=n.outdoor.lawn,sites=[];
 const add=(id,at,next,shop)=>{
  const [x,y,z]=at,a=next[0]-x,b=next[2]-z,l=Math.hypot(a,b),nx=a/l,nz=b/l;
  sites.push({id,x,y,z,nx,nz,shop,width:id==='04'?.87:1.24});
 };
 for(const o of items){
  const a=o.geo,[x,z,y,deg]=bays[o.id],r=deg*Math.PI/180;
  const pt=(u,v)=>a.W?a.W(u,y,v):a.pt?a.pt([u,y,v]):a.point(u,y,v);
  add(o.id,pt(x,z),pt(x+Math.sin(r),z+Math.cos(r)),o.id);
 }
 const lawn=(u,v)=>[L.center[0]+u*L.u[0]+v*L.v[0],L.base+L.rise,L.center[1]+u*L.u[1]+v*L.v[1]];
 add('lawn-a',lawn(-35.88,-38.79),lawn(-35.88,-37.79));
 add('lawn-b',lawn(35.90,35.82),lawn(35.90,34.82));
 const publicSite=(id,x,z,h,a,b)=>{const y=c.world.floorAt(x,z,h);add(id,[x,y,z],[x+a,y,z+b])};
 publicSite('gate',-300.51,813.25,88.66,-1,-.1);
 publicSite('pond',-14.03,188.31,88.66,.57,.82);
 return sites;
}
function offset(s,right,front){
 return [s.x-s.nz*right+s.nx*front,s.z+s.nx*right+s.nz*front,s.y]
}
function obstacle(s,x,z,r,feet){
 const dx=x-s.x,dz=z-s.z;
 if(Math.abs(dx)>1+r||Math.abs(dz)>1+r||Number.isFinite(feet)&&(feet>s.y+1.30||feet<s.y-1.85))return false;
 const u=Math.max(0,Math.abs(dx*s.nz-dz*s.nx)-s.width*.5);
 const v=Math.max(0,Math.abs(dx*s.nx+dz*s.nz)-.31);
 return u*u+v*v<r*r||(!r&&!u&&!v)
}
function nearby(s,p,w){
 const dx=p.x-s.x,dz=p.z-s.z,h=p.y-.95;
 if(dx*dx+dz*dz>1.92**2||Math.abs(h-s.y)>.42||dx*s.nx+dz*s.nz<-.10)return false;
 // Check the same floor and a walkable approach, including the arcade pillars.
 return w.canWalkTo([p.x,p.z,h],offset(s,0,1.05))
}
function artwork(B,scene){
 const tex=new B.DynamicTexture('campus-sort-labels145',512,scene,true);
 const g=tex.getContext();g.fillStyle='#ffffff';g.fillRect(0,0,512,512);
 const box=(x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const white='#fffdf2',dark='#233c44';
 box(0,0,484,512,0,'#d5d9ce');
 for(let i=0;i<2;i++){
  const x=122+i*240,color=i?'#147464':'#244561',trim=i?'#308c77':'#42617c';
  box(x-119,0,238,512,12,'#f4f0e5');
  box(x-117,2,234,193,12,color);
  box(x-90,54,180,90,36,trim);
  box(x-88,51,176,88,35,'#0e2228');
  box(x-72,61,144,18,8,'#08171e');
  box(x-68,131,136,5,2,'#8faaa4');
  g.save();g.translate(x,302);g.strokeStyle=color;g.lineJoin='round';g.lineCap='round';g.lineWidth=12;
  if(!i){
   g.beginPath();g.moveTo(-37,-22);g.lineTo(-29,45);g.lineTo(29,45);g.lineTo(37,-22);g.stroke();
   box(-52,-43,104,11,5,color);box(-19,-56,38,15,5,color);
   box(-14,-17,8,46,4,color);box(6,-17,8,46,4,color)
  }else{
   for(let j=0;j<3;j++){
    g.save();g.rotate(j*2*Math.PI/3);g.fillStyle=color;
    g.beginPath();g.moveTo(-40,-3);g.lineTo(-11,-51);g.quadraticCurveTo(0,-64,11,-51);
    g.lineTo(28,-22);g.lineTo(41,-29);g.lineTo(33,5);g.lineTo(-1,-4);g.lineTo(11,-11);
    g.lineTo(-1,-32);g.lineTo(-21,3);g.closePath();g.fill();g.restore()
   }
  }
  g.restore();
  g.fillStyle=dark;g.font='800 48px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(i?'재활용':'일반',x,420,207);
  box(x-29,478,58,6,3,'#c2c5b9')
 }
 tex.update();tex.anisotropicFilteringLevel=4;
 const m=new B.StandardMaterial('campus-return145',scene);
 m.diffuseTexture=tex;m.diffuseColor=new B.Color3(.86,.86,.86);m.emissiveColor=new B.Color3(.23,.23,.23);m.specularColor=B.Color3.Black();
 return m
}
// One reusable mesh and one small atlas for every stop. z is towards the viewer.
function model(B,scene){
 const positions=[],normals=[],uvs=[],colors=[],indices=[];
 const V=B.VertexData,unit=V.CreateBox({size:1}),ink=new Map();
 function tone(hex){if(!ink.has(hex)){const c=B.Color3.FromHexString(hex);ink.set(hex,[c.r,c.g,c.b,1])}return ink.get(hex)}
 function box(x,y,z,w,h,d,col){
  const start=positions.length/3,k=tone(col);
  for(let j=0;j<unit.positions.length;j+=3){
   positions.push(x+w*unit.positions[j],y+h*unit.positions[j+1],-z+d*unit.positions[j+2]);
   normals.push(unit.normals[j],unit.normals[j+1],unit.normals[j+2]);colors.push(...k);uvs.push(.975,.5)
  }
  for(const i of unit.indices)indices.push(start+i)
 }
 const frame='#263f49',steel='#536d6d',ash='#d4ab77',edge='#c6c9bd';
 box(0,.066,0,1.074,.177,.475,frame);
 box(0,.621,0,1.18,1.031,.559,'#664f36');
 box(0,.145,0,1.216,.08,.612,steel);
 for(const side of [-1,1]){
  for(let i=0;i<5;i++)box(.592*side,.649,-.222+i*.111,.042,.96,.098,i%2?'#c69c68':ash);
  box(.585*side,.645,.28,.064,.96,.044,'#e0bb89');
  box(.585*side,.645,-.28,.064,.96,.044,'#e0bb89');
 }
 for(let i=0;i<11;i++)box((i-5)*.102,.646,-.285,.092,.944,.022,i%2?ash:'#c59b6b');
 box(0,1.117,0,1.24,.072,.624,frame);
 box(0,1.16,0,1.235,.042,.61,edge);
 box(0,1.184,0,1.123,.023,.50,steel);
 for(const sign of [-1,1])box(sign*.587,1.224,-.02,.044,.109,.555,edge);
 box(0,1.24,-.269,1.16,.159,.049,edge);
 box(0,1.208,-.238,1.11,.041,.018,frame);
 const b=positions.length/3;
 positions.push(-.554,.182,-.292,.554,.182,-.292,.554,1.082,-.292,-.554,1.082,-.292);
 for(let i=0;i<4;i++){normals.push(0,0,-1);colors.push(1,1,1,1)}
 uvs.push(.001,.002,.944,.002,.944,.998,.001,.998);indices.push(b,b+1,b+2,b,b+2,b+3);
 const vd=new V();Object.assign(vd,{positions,normals,colors,uvs,indices});
 const mesh=new B.Mesh('campus-returns145',scene);vd.applyToMesh(mesh);
 mesh.material=artwork(B,scene);mesh.isPickable=false;mesh.receiveShadows=true;
 return mesh;
}
function install(c,items,B){
 const all=sites(c,items),shape=model(B,c.scene),grid=new Map();
 const cell=(x,z)=>Math.floor(x/16)*4096+Math.floor(z/16);
 for(const [i,s] of all.entries()){
  const m=i?shape.clone('return145-'+s.id):shape;
  m.name='return145-'+s.id;m.metadata={renderRole99:'facilities',return145:s.id};
  m.position.set(s.x,s.y,s.z);m.rotation.y=Math.atan2(-s.nx,-s.nz);m.scaling.x=s.width/1.24;
  m.computeWorldMatrix(true);m.freezeWorldMatrix();
  for(const u of [-3,3])for(const v of [-3,3]){
   const key=cell(s.x+u,s.z+v);if(!grid.has(key))grid.set(key,[]);
   const list=grid.get(key);if(!list.includes(s))list.push(s)
  }
 }
 const off=c.world.registerLocalBlocker('return-stations145',(x,z,r,y)=>{
  const group=grid.get(cell(x,z));if(!group)return false;
  for(const s of group)if(obstacle(s,x,z,r,y))return true;
  return false;
 });
 c.scene.onDisposeObservable.addOnce(()=>{off();grid.clear()});
 return {all,find(p,key){
  if(!Object.hasOwn(actions,key))return null;
  const group=grid.get(cell(p.x,p.z));return group?.find(s=>nearby(s,p,c.world))||null
 }}
}
return{sites,offset,obstacle,nearby,actions,install};
});
