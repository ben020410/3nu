/* A single scoped terrain owner; float32 render triangles are also the walking surface. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Humanities45=api;})(this,()=>{
function prepare(data,nav,s){if(nav.humanities45)return;nav.humanities45=s;nav.library17.humanities45=s;
 // Retire old grade closures independently from the current surface owner.
 if(s.retiredGradeZones){const inRing=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<.03)return true;if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;},owns=(x,z)=>s.retiredGradeZones.some(q=>inRing(x,z,q.outer)&&!(q.holes||[]).some(h=>inRing(x,z,h))),old=nav.precinct29.gradeFaces,keep=[];let removed=0;for(let i=0;i<old.length;i+=9){const x=(old[i]+old[i+3]+old[i+6])/3,z=(old[i+2]+old[i+5]+old[i+8])/3;if(owns(x,z))removed++;else keep.push(...old.slice(i,i+9));}nav.precinct29.gradeFaces=keep;s.removedGradeTriangles46=removed;}
 if(s.fixedFoundation46)for(const b of [...data.buildings,...(data.renderBuildings||[])])if(String(b.id)===s.fixedFoundation46.id)b.foundationDatum46=s.fixedFoundation46.base;
s.grid=new Map();s.normals=new Map();const key=p=>p.slice(0,3).map(x=>Math.round(x*10000)).join(',');for(const t of s.triangles){const xs=t.map(p=>p[0]),zs=t.map(p=>p[2]);for(let x=Math.floor(Math.min(...xs)/4);x<=Math.floor(Math.max(...xs)/4);x++)for(let z=Math.floor(Math.min(...zs)/4);z<=Math.floor(Math.max(...zs)/4);z++){const k=x+','+z;if(!s.grid.has(k))s.grid.set(k,[]);s.grid.get(k).push(t);}const[a,b,c]=t,u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[2]*v[1]-u[1]*v[2],u[0]*v[2]-u[2]*v[0],u[1]*v[0]-u[0]*v[1]];for(const p of t){const k=key(p),q=s.normals.get(k)||[0,0,0];for(let i=0;i<3;i++)q[i]+=n[i];s.normals.set(k,q);}}for(const n of s.normals.values()){const len=Math.hypot(...n)||1;for(let i=0;i<3;i++)n[i]/=len;}
 // The library exit descends along these same rendered triangles. Its old
 // route assumed the forecourt level continued across the entire slope.
 const library=nav.library17;
 for(const stop of library.routes['humanities-connection']){
  const [a,d]=stop;
  const x=library.origin[0]+a*library.u[0]+d*library.v[0];
  const z=library.origin[1]+a*library.u[1]+d*library.v[1];
  const floor=height(nav,x,z);
  if(floor!==null)stop[2]=floor-library.base;
 }
 for(const t of s.trees){const r=t.radius;nav.library17.groundSolids.push({id:t.id,p:[[t.x-r,t.z-r],[t.x+r,t.z-r],[t.x+r,t.z+r],[t.x-r,t.z+r]],lo:t.y-nav.library17.base,hi:t.y+t.height-nav.library17.base});}
}
function height(nav,x,z){const s=nav.humanities45;if(!s)return null;for(const[a,b,c]of s.grid.get(Math.floor(x/4)+','+Math.floor(z/4))||[]){const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],det=dx*ez-dz*ex;if(Math.abs(det)<1e-9)continue;const u=((x-a[0])*ez-(z-a[2])*ex)/det,v=(dx*(z-a[2])-dz*(x-a[0]))/det;if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);}return null;}
function build(B,scene,s){const V=(...p)=>new B.Vector3(...p),mat=(n,c)=>{const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor=B.Color3.Black();return m;},leaf=mat('humanities45-leaf','#789957'),bark=mat('humanities45-bark','#857765');const foliage=B.MeshBuilder.CreateIcoSphere('humanities45-crowns',{radius:1,subdivisions:2,flat:false},scene),trunk=B.MeshBuilder.CreateCylinder('humanities45-trunks',{height:1,diameter:1,tessellation:7},scene),ls=[],ts=[];foliage.material=leaf;trunk.material=bark;const put=(arr,p,scale)=>arr.push(...B.Matrix.Compose(V(...scale),B.Quaternion.Identity(),V(...p)).toArray());for(const t of s.trees){put(ts,[t.x,t.y+t.height*.42,t.z],[t.radius*2,t.height*.84,t.radius*2]);for(let j=0;j<5;j++){const a=j*2.399,rr=t.crown*.42;put(ls,[t.x+Math.cos(a)*rr,t.y+t.height*.69+(j%3)*.35,t.z+Math.sin(a)*rr],[t.crown*.71,t.crown*.83,t.crown*.68]);}}for(const[m,arr]of[[foliage,ls],[trunk,ts]]){m.thinInstanceSetBuffer('matrix',new Float32Array(arr),16,true);m.isPickable=false;m.metadata={humanities45:true};m.receiveShadows=true;m.freezeWorldMatrix();} }
return{prepare,height,build};});
