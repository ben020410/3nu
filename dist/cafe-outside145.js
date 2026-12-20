// The outdoor stair and retaining wall are part of the Jahayeon approach.
// They remain walkable independently of the indoor cafe and its menu.
(function(global){
'use strict';
const base=88.65926319928778, stairStart=12.78-24*.326, rise=(4.16-.1)/23;
function stairLayout(){
 const site={origin:[33.70864,211.05696],normal:[-.53032155160935,-.84779658639243]};
 const [ox,oz]=site.origin,[a,b]=site.normal,L=Math.hypot(a,b),nx=a/L,nz=b/L;
 const pt=([x,y,z])=>[ox-nz*x+nx*z,base+y,oz+nx*x+nz*z];
 const loc=(X,Z)=>[-nz*(X-ox)+nx*(Z-oz),nx*(X-ox)+nz*(Z-oz)];
 const near=(X,Z)=>X>31&&X<55&&Z>192&&Z<210;
 function floor(X,Z,feet){
  if(!near(X,Z))return null;
  const [x,z]=loc(X,Z);
  // The staircase lands flush with the doorstep, not on its lower fascia.
  if(x>=stairStart&&x<12.78&&z>=2.55&&z<=5.51)return base+.1+Math.min(23,Math.floor((x-stairStart)/.326))*rise;
  if(x<12.78||x>23.126||z<.51||z>5.49||feet<base+2.46)return null;
  return base+(z<4.62?4.16:z<5?4.063:z<5.39?3.964:3.853);
 }
 function blocked(X,Z,r,feet){
  if(!near(X,Z))return false;
  const [x,z]=loc(X,Z);
  const hit=(l,h,n,f)=>{let u=Math.max(0,l-x,x-h),v=Math.max(0,n-z,z-f);return u*u+v*v<r*r};
  if(x<4.2||x>23.7||z>6.71||z<-.1)return false;
  if(x<13.2 && (hit(4.83,12.80,2.403,2.632)||hit(4.83,12.80,5.388,5.62)) && !(feet>base+1.32+Math.max(0,x-stairStart)*rise/.326))return true;
  // Keep the lower service passage behind the retaining wall open. The hall's
  // existing access graph and destination are in that lower passage.
  if(feet<base+2.46){
   if(x>=12.78&&hit(12.93,23.135,2.849,5.5))return true;
   if(z<2.55||z>5.51)return hit(stairStart,12.78,2.55,5.51);
   return false;
  }
  if(feet>base+5.05)return false;
  return hit(22.97,23.055,2.45,5.423)||hit(13.16,23.137,5.169,5.63);
 }
 function register(world){
  const tag='jahayeon-stairs';
  const clearFloor=world.registerLocalFloor(tag,floor),clearBlocker=world.registerLocalBlocker(tag,blocked);
  return ()=>{clearBlocker();clearFloor()};
 }
 return {center:pt([14,4.16,4]),pt,loc,nx,nz,floor,blocked,register};
}
function buildStairs(c,geo){
 const B=global.BABYLON,S=c.scene,V=B.Vector3,MB=B.MeshBuilder;
 const o=V.FromArray(geo.pt([0,0,0])),F=new V(geo.nx,0,geo.nz);
 const root=new B.Mesh('jahayeon-stairs',S);root.position.copyFrom(o);root.rotation.y=Math.atan2(-F.x,-F.z);
 const materials={};const tint=(s)=>B.Color3.FromHexString(s);
 function mat(hex){if(typeof hex!=='string')return hex;if(materials[hex])return materials[hex]; const m=new B.StandardMaterial("cafe-material",S);m.diffuseColor=tint(hex).scale(.88);m.emissiveColor=tint(hex).scale(.24);m.specularColor=B.Color3.Black();return materials[hex]=m}
 function finish(m,x,y,z,color,parent=root){m.parent=parent;m.position.set(x,y,-z);m.material=mat(color);m.isPickable=false;return m}
 const box=(x,y,z,w,h,d,k,parent=root)=>finish(MB.CreateBox('cafe-box',{width:w,height:h,depth:d},S),x,y,z,k,parent);
 function texture(w,h,draw,alpha=false){const tex=new B.DynamicTexture('cafe-type',{width:w,height:h},S,true);const g=tex.getContext();draw(g,w,h);tex.hasAlpha=alpha;tex.anisotropicFilteringLevel=8;tex.update();let m=new B.StandardMaterial('cafe-ink',S);m.diffuseTexture=tex;m.emissiveColor=new B.Color3(.97,.97,.97);m.disableLighting=true;m.useAlphaFromDiffuseTexture=alpha;m.backFaceCulling=false;return m}
 function print(x,y,z,w,h,m){return finish(MB.CreatePlane('cafe-letter',{width:w,height:h},S),x,y,z,m)}
 function bush(x,y,z,w,h,d,k){const l=finish(MB.CreateSphere('cafe-shrub',{segments:4,diameterX:w,diameterY:h,diameterZ:d},S),x,y,z,k);l.rotation.y=x*4;l.rotation.z=.09*Math.cos(x*5);return l}
 const stone='#e6dfd2',sill='#bcbab0',frame='#4a423d',metal='#263b40';
 // Recessed portico over the existing undercroft, two structural bays.
 box(17.96,3.705,2.74,10.36,.27,5.6,'#adab9d');
 box(17.96,3.843,2.74,10.39,.02,5.63,'#b0a89d');
 for(let x of [13,18,22.9]){box(x,1.778,5.16,.47,3.563,.49,'#cec7b9');box(x,.23,5.16,.45,.46,.465,'#857e73')}
 for(let j=0;j<24;j++){let xx=12.78-(23.5-j)*.326,h=.1+j*rise;box(xx,h/2-.195,4.03,.327,h+.29,2.95,sill);box(xx-.012,h-.025,4.03,.35,.05,2.97,stone)}
 for(let z of [2.52,5.5]){let m=box(8.87,2.27,z,8.864,.41,.18,stone);m.rotation.z=Math.atan2(4.16,7.824);m=box(8.87,2.5,z,8.864,.052,.2,'#bbb6a8');m.rotation.z=Math.atan2(4.16,7.824);for(let i=0;i<7;i++)box(4.99+i*1.295,.54+i*.69,z,.046,.82,.046,frame);box(8.87,3.03,z,8.864,.066,.082,frame).rotation.z=Math.atan2(4.16,7.824)}
 for(let zz of [3.002,4.009,5.389])box(23.01,4.593,zz,.044,.846,.043,metal);
 for(let y of [4.514,5.007])box(23.01,y,3.967,.054,.054,2.92,metal);
 
 // Light stone steps and an evergreen border planted above a stepped brick retaining wall.
 const terrace=texture(768,512,(g,W,H)=>{g.fillStyle='#b7b2a8';g.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=0;i<12;i++){g.fillStyle=['#d9d6cb','#dfdcd2','#dcd9cf','#dedad0'][(i*3+j*7)%4];g.fillRect(i*64,j*64,63,63)}});
 const floor=print(17.96,4.16,2.427,10.35,3.877,terrace);floor.rotation.x=Math.PI/2;
 const bricks=texture(1024,384,(g,W,H)=>{g.fillStyle='#cfad95';g.fillRect(0,0,W,H);for(let j=0;j<24;j++)for(let i=-1;i<32;i++){g.fillStyle=['#b57655','#bd805e','#a76243','#bf7e5a','#ae6a4a'][(i*3+j*7+5)%5];g.fillRect(i*32+(j%2)*16,j*16,31,15)}});
 box(18.03,1.758,4.163,10.21,3.528,2.635,'#9d715d');print(18.03,1.758,5.484,10.21,3.53,bricks);
 box(18.03,3.593,5.324,10.31,.153,.56,stone);
 box(17.974,3.978,2.199,10.31,.358,4.235,sill);
 for(let j=0;j<3;j++){let yy=4.108-j*.099,zz=4.43+j*.378;box(17.962,yy-.012,zz,10.335,.129,.401,'#b9b3aa');box(17.962,yy+.037,zz,10.362,.034,.425,'#d5d1c6')}
 for(let i=0;i<2;i++){let x=i?20.44:13.404,w=i?5.3:.437;
 box(x,4.083,5.403,w,.437,.41,'#c2b5a3');box(x,4.31,5.405,w+.04,.058,.477,'#ddd9c3');
 for(let j=0;j<(i?18:2);j++){let xx=x-w*.5+.138+j*.289,zz=5.331+.057*Math.sin(4*j),y=4.42+.084*Math.sin(j*.91);bush(xx,y,zz,.664+.14*Math.cos(2*j),.474+.143*Math.cos(j*.9),.647,['#517a46','#5b823f','#799249','#689546','#466b40'][j%5]);if(j%3){bush(xx-.04,y-.033,zz+.101,.479,.275+.089*Math.cos(j*.67),.368,['#47723c','#4a794d','#769042','#719044'][j%4])}}
 }
 for(let x of [13.598,15.7,17.831])box(x,4.174,5.469,.039,.604,.042,'#655242');
 box(15.721,4.469,5.468,4.287,.049,.069,'#5c4636');
 box(15.72,4.014,5.467,4.308,.343,.162,'#d4c8b5');box(15.72,4.208,5.467,4.332,.051,.211,'#e6ddc8');
 box(20.423,3.357,5.646,5.386,.387,.629,'#ba7353');box(20.423,3.57,5.646,5.417,.077,.692,sill);
 for(let i=0;i<20;i++){let x=17.953+i*.26;
 bush(x,3.71+.06*Math.cos(4*i),5.712,.583,.396+.116*Math.cos(i*2.012),.512,['#436f42','#668744','#628645','#719044'][i%4]);}
 for(let i=0;i<4;i++){let x=12.932+.211*i;bush(x,3.773,5.634,.59,.346,.534,['#66823f','#558744','#638349','#88a354'][i])}
 S.onDisposeObservable.addOnce(geo.register(c.world));
 return root;
}
global.CafeOutside145={buildStairs,stairLayout};
})(window);
