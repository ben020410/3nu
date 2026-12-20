/* Disposable local-only accessory. One dynamic mesh, no texture or network state. */
(function(root){
'use strict';
const held=new WeakMap();
const recipes={
 coffee:['#773E29','#BD7541','#1F534C'],
 latte:['#D39D61','#F6D395','#9A5337'],
 mango:['#EF8210','#FFF1C5','#F7AF28'],
 berry:['#D93754','#FFF1EB','#EE8290'],
 vanilla:['#C99150','#FFF1BA','#A87437'],
 mocha:['#512C20','#B68057','#653136']
};
function build(B,scene,drink){
 const [bottom,top,band]=recipes[drink],cap='#FFFAE9',trim='#FFF0CA',cream='#F6E6BF',dark='#32353A';
 const vd=new B.VertexData(),pos=[],norm=[],rgb=[],ix=[];
 const tone=new Map();
 function paint(col){if(!tone.has(col)){const c=B.Color3.FromHexString(col);tone.set(col,[c.r,c.g,c.b,1])}return tone.get(col)}
 function ring(y0,y1,r0,r1,col,col2=col,x0=0,x1=x0,segments=18){
  const base=pos.length/3,a=Math.atan2(r0-r1,y1-y0);
  for(let i=0;i<segments;i++){
   const t=i*Math.PI*2/segments,X=Math.sin(t),Z=Math.cos(t);
   pos.push(X*r0+x0,y0,Z*r0,X*r1+x1,y1,Z*r1);
   for(let j=0;j<2;j++)norm.push(X*Math.cos(a),Math.sin(a),Z*Math.cos(a));
   rgb.push(...paint(col),...paint(col2));
   const k=base+i*2,l=base+((i+1)%segments)*2;
   ix.push(k,k+1,l,l,k+1,l+1);
  }
 }
 ring(-.148,-.145,0,.096,cap);ring(-.145,-.13,.096,.099,cream);ring(-.13,.126,.099,.126,bottom,top);
 ring(-.085,.044,.107,.121,band);ring(-.087,-.079,.108,.109,trim);ring(.041,.048,.122,.123,trim);
 ring(.125,.134,.127,.137,trim);ring(.134,.155,.137,.137,cap);ring(.155,.166,.137,.123,cap);
 ring(.166,.177,.123,.104,cream);ring(.177,.178,.104,0,cap);
 ring(.178,.181,.021,.019,band,band,.019);ring(.181,.288,.012,.012,band,band,.019,.047,9);ring(.288,.29,.012,.001,dark,dark,.047,.047,9);
 // Paired seeds on opposite faces, visible when walking toward and away from the camera.
 for(const side of [-1,1]){
   if(drink==='berry'){
    // Wrap the small fruit mark around both sides of the sleeve.
    const patch=(points,color)=>{
     const base=pos.length/3;
     for(const [a,b] of points){const x=a*.004,y=b*.004-.018;
      pos.push(x,y,side*(.119+.108*y-x*x/.225+(color===cap?0:.002)));
      norm.push(x/.12,-.12,side);rgb.push(...paint(color))}
     for(let j=2;j<points.length;j++)ix.push(base,base+j-1,base+j);
    };
    patch([[0,-10],[-7,-3],[-9,3],[-6,7],[0,6],[6,7],[9,3],[7,-3]],cap);
    for(let k of [-1,0,1])patch([[0,6],[k*8-3,9-Math.abs(k)*3],[k*8+3,9-Math.abs(k)*3]],'#387346');
    for(let [a,b] of [[-4,2],[0,2],[4,2],[-2,-2],[2,-2],[0,-6]])patch([[a-1,b+1],[a+1,b+1],[a,b-1]],bottom);
    continue;
   }
   for(const part of [-1,1]){
    const o=pos.length/3;
    for(let i=0;i<=7;i++){
     const f=i/7-.5,h=f*.076,w=.026*Math.sqrt(Math.max(0,1-4*f*f));
     for(const edge of [0,1]){
      const x=drink==='tea'?(.0025+w*edge*(1-2*f*f))*part+.025*f:(.0028+w*edge)*part+.011*Math.sin(f*4);
      pos.push(x,-.019+h,side*(.118+.108*h-x*x/.23));norm.push(0,-.12,side);rgb.push(...paint(cap));
     }
     if(i){const k=o+2*i;ix.push(k-2,k-1,k,k,k-1,k+1)}
    }
   }
 }
 
 vd.positions=pos;vd.normals=norm;vd.indices=ix;vd.colors=rgb;
 const mesh=new B.Mesh('cafe-cup145',scene);vd.applyToMesh(mesh);
 const mat=new B.StandardMaterial('cafe-cup145-'+drink,scene);
 mat.specularColor=B.Color3.Black();mat.diffuseColor=new B.Color3(.82,.82,.82);mat.emissiveColor=new B.Color3(.08,.07,.052);
 mat.backFaceCulling=false;mat.freeze();mesh.material=mat;mesh.isPickable=false;
 mesh.metadata={renderRole99:'actor',cafeDrink145:drink};
 return mesh;
}
function set(c,drink){
 if(!c?.scene||!c.player||!c.rig?.handAnchor)return false;
 const key=c.player,current=held.get(key);
 const food=Object.hasOwn(root.CampusStores145?.foodNames||{},drink);
 if(drink!=null&&!food&&!Object.hasOwn(recipes,drink))return false;
 if(current?.drink===drink&&current&&!current.mesh.isDisposed())return true;
 if(current){held.delete(key);current.release()}
 if(!drink)return true;
 const B=root.BABYLON,{player,scene,rig}=c,mesh=food?root.CampusStores145.food(scene,drink):build(B,scene,drink);
 mesh.parent=player;
 const offset=new B.Vector3(),inWorld=new B.Vector3(),inv=B.Matrix.Identity();
 let joint=null,body=null;
 function sync(){
  const hand=rig.handAnchor(1);
  if(!hand?.parent||c.flying||c.shuttle?.riding||c.tour144?.active||c.interactions?.active){mesh.isVisible=false;return}
  if(joint!==hand.parent){
   joint=hand.parent;body=player.getChildMeshes().find(m=>m.metadata?.cast126);
   const kind=rig.styleAudit().kind;
   if(kind==='cat'||kind==='sol')offset.set(.125,-.018,.101);
   else if(kind==='rio')offset.set(.16,-.087,.036);
   else offset.set(.178,-.089,.051);
  }
  mesh.isVisible=!!body?.isVisible;
  if(!mesh.isVisible)return;
  // Follow the moving hand without inheriting a flapping wing's rotation or squash.
  B.Vector3.TransformCoordinatesToRef(offset,hand.computeWorldMatrix(true),inWorld);
  player.getWorldMatrix().invertToRef(inv);
  B.Vector3.TransformCoordinatesToRef(inWorld,inv,mesh.position);
 }
 const obs=scene.onBeforeRenderObservable.add(sync);sync();
 mesh.onDisposeObservable.addOnce(()=>{scene.onBeforeRenderObservable.remove(obs);held.delete(key)});
 c.viewDistance98?.register?.(mesh,'actor');
 held.set(key,{drink,mesh,release(){mesh.dispose(false,true)}});
 return true;
}
root.CafeCup145={set};
})(window);
