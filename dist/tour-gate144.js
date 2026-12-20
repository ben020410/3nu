// The opening and closing share the in-world plaza, the tour coach and the cast seated in it.
// Every pose is a function of chapter time, including the door and the final logo.
(()=>{
 'use strict';
 function create({B,scene,bus,world,pane}){
  const V=(x,y,z)=>new B.Vector3(x,y,z),clamp=v=>Math.max(0,Math.min(1,v));
  const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
  const {root,gateCast:cast}=bus;
  const cx=-318.5542550373605,cz=820.2057599999551,h=world.terrain(cx,cz);
  const angle=Math.PI+.105,C=Math.cos(angle),S=Math.sin(angle);
  const plaza=(x,y,z)=>V(cx+C*x-S*z,h+y,cz+S*x+C*z);
  const guide=cast.guide,people=[guide,...cast.passengers].map((actor,i)=>{
   const node=actor.mesh.parent;
   return {actor,node,position:node.position.clone(),yaw:node.rotation.y,scale:node.scaling.x,post:i?'seat':''};
  });
  function restore(p){
   const {node,actor,yaw,scale,position,post}=p;
   node.parent=root;node.position.copyFrom(position);node.rotation.y=yaw;node.scaling.setAll(scale);
   actor.pose('',0,post);
  }
  // Match gate-plaza.js's scaled front steel skin. Separate strokes share the
  // actual corner and the upright. They stay attached if the aspect ratio changes.
  function layer(label,verts,indices,hex,colors){
   const mat=new B.StandardMaterial('tour-'+label,scene),mesh=new B.Mesh('tour-'+label,scene);
   mat.disableLighting=true;mat.emissiveColor=B.Color3.FromHexString(hex);
   mat.backFaceCulling=false;mat.disableDepthWrite=true;mat.alpha=.75;
   const data=new B.VertexData();data.positions=verts;data.indices=indices;
   if(colors){data.colors=colors;mesh.hasVertexAlpha=true}
   data.applyToMesh(mesh);mesh.material=mat;mesh.metadata={renderRole99:'actor',tour144:true};
   mesh.isPickable=false;mesh.setEnabled(false);
   return mesh;
  }
  function stroke(name,ring,z){
   return layer(name,ring.flatMap(([x,y])=>plaza(1.2*x,1.2*y,1.2*z).asArray()),earcut(ring.flat()),'#ffdc29');
  }
  const strokes=[
   stroke('gate-giyeok',[[5.15,16.6],[9.55,16.6],[9.55,.15],[8.35,.15],[8.35,15.45],[5.15,15.45]],-1.099),
   stroke('gate-siot',[[-9.6,.15],[-8.1,.15],[0,7.45],[8.35,.15],[8.35,1.95],[0,9.05]],-1.099),
   stroke('gate-digeut',[[8.35,14.35],[11.35,14.35],[11.35,13.25],[9.55,13.25],[9.55,12.35],[11.35,12.35],[11.35,11.25],[8.35,11.25]],-1.116)
  ];
  function contact(i){
   const pos=[0,0,0],colors=[1,1,1,1],ix=[];
   for(let n=0;n<20;n++){
    const a=n*Math.PI*.1;pos.push(Math.cos(a)*.77,0,Math.sin(a)*.53);colors.push(1,1,1,0);
    ix.push(0,1+n,1+(n+1)%20);
   }
   return layer('feet-'+i,pos,ix,'#172c40',colors);
  }
  const shadows=people.map((p,i)=>contact(i));
  const end=document.createElement('div'),logo=document.createElement('img');
  end.className='t144GateEnd';end.hidden=true;end.setAttribute('aria-hidden','true');
  logo.src='assets/title105/logo.webp';logo.alt='';end.append(logo);pane.prepend(end);
  root.onDisposeObservable.addOnce(()=>{
   end.remove();for(const m of [...strokes,...shadows])m.dispose(false,true);
   for(const {node} of people)if(!node.parent)node.dispose();
  });
  let scenePart='';
  function clear(){
   if(!scenePart)return;
   for(const m of [...strokes,...shadows])m.setEnabled(false);
   end.hidden=true;
   people.forEach(restore);cast.active=false;root.setEnabled(true);
   bus.setDoorOpen(bus.doorOpen[0],1);scenePart='';
  }
  function plazaShot(t,final,portrait,aspect){
   const compact=innerHeight<490;
   const span=compact?34.3:Math.max(31.1,29.5/aspect);
   const ease=smooth(0,final?8.8:7.35,t),d=27.8-1.55*ease;
   const x=final?-.05-.9*ease:1.6-2.6*ease;
   const eye=plaza(x,5.8-.45*ease,-d),aim=plaza(1.03,9.9-span*(portrait?.051:compact?.107:.094),0);
   return {eye,aim,fov:2*Math.atan(.5*span/(d-1.1)),kind:'frontGate144'};
  }
  function greet(t,final,portrait,aspect,farewellAt){
   const pos=plaza(.25,.012,-2.8),{node}=people[0];
   node.parent=null;node.position.copyFrom(pos);node.rotation.y=-.105;node.scaling.setAll(1.04);
   const u=final?t-farewellAt+.17:t-.68;
   guide.mesh.setEnabled(true);guide.pose('Signature',Math.max(0,u),'','tourWave144');
   const shade=shadows[0];shade.setEnabled(true);shade.position.copyFrom(pos);shade.position.y+=.02;shade.material.alpha=.38;
   const close=final?t>=farewellAt-.31:t>=.82&&t<4.03;
   if(!close)return plazaShot(t,final,portrait,aspect);
   const pan=smooth(0,4.5,u),dist=(portrait?5.42:4.7)-.45*pan;
   const eye=plaza(.56-.51*pan,1.28-.18*pan,-2.8-dist);
   const aim=plaza(.25,innerHeight<490?.46:portrait?.7:.535,-2.8);
   return {eye,aim,fov:.79,kind:'jahaHello144'};
  }
  const berth=V(-349.2,world.terrain(-349.2,843.25)+.035,843.25);
  const yaw=Math.PI-.095;
  function board(t,portrait,aspect){
   const depart=Math.max(0,t-13.34),travel=depart*depart*1.75;
   root.position.set(berth.x+Math.sin(yaw)*travel,berth.y,berth.z+Math.cos(yaw)*travel);
   root.rotation.set(0,yaw,0);root.computeWorldMatrix(true);
   for(const wheel of bus.wheelPivots)wheel.rotation.x=travel/.49;
   const rel=(x,y,z)=>B.Vector3.TransformCoordinates(V(x,y,z),root.getWorldMatrix());
   bus.setDoorOpen(0,0);bus.setDoorOpen(smooth(7.08,7.58,t)*(1-smooth(12.68,13.27,t)),1);
   for(let i=0;i<3;i++){
    const p=people[i+1],{node,actor,position,yaw:seat}=p,shade=shadows[i+1];
    const age=t-(8.86+1.32*i),wait=clamp((age+2.2)/1.65);
    const x=.23+Math.max(0,1.05-1.165*age);
    const step=smooth(-.42,.02,age),inside=smooth(.82,1.72,age),seated=smooth(1.61,2.05,age);
    const z=-.65-(1-wait)**2*(.23+i*.09);
    const floor=.645*step+.10*Math.sin(step*Math.PI);
    if(age>=2.05){restore(p);shade.setEnabled(false);continue}
    node.position.set(x+(position.x-x)*seated,floor+(position.y-floor)*seated,z+(position.z-z)*inside);
    node.rotation.y=-Math.PI/2+.07*(1-wait)+(i===0?-1:1)*Math.PI*.5*smooth(.48,1.05,age);
    node.rotation.y+=(seat-node.rotation.y)*seated;
    actor.pose('Walk',.82*t+i*.27,seated>.65?'seat':'');
    shade.setEnabled(age<.06);shade.position.copyFrom(rel(x,.022,z));shade.material.alpha=.4*(1-step);
   }
   if(t<12.87){
    const u=smooth(7.05,12.8,t),first=portrait?1-smooth(7.05,8.48,t):0;
    const pull=portrait?Math.max(1.45,.46/aspect*(2.07-.51*u+.14*first)):1;
    return {eye:rel(2.08+(4.1-.96*u)*pull,1.46-.24*u,-.65+(4.94-1.66*u)*pull),
     aim:rel(3.64-2.05*u+.46*first,portrait?.64:.53,-.88+.27*u),fov:portrait?.91:.78,kind:'coachDoor144'};
   }
   const d=portrait?Math.max(1.38,.89/aspect):1;
   return {eye:rel(9.6*d,3.48,11.1*d-travel*(portrait?.28:.77)),aim:rel(0,portrait?1.5:1.28,portrait?.9:.4),fov:.83,kind:'coachLaunch144'};
  }
  // The ring turns up campus at the museum. Follow its actual departure
  // lane to the fork, then the southbound side of gate road 468202819.
  // The curb beside footway 1544364849 is opposite the boarding stop.
  let path;
  const blend=(a,b,u)=>a+(b-a)*u;
  function approach(at,roadDistance){
   const points=[],first=roadDistance(5060),fork=roadDistance(5159);
   const append=(x,z,y=world.terrain(x,z)+.035)=>{
    const p=points[points.length-1],d=p?p.d+Math.hypot(x-p.x,z-p.z,y-p.y):0;
    points.push({x,y,z,d});
   };
   for(let i=0;i<=100;i++){const q=at(blend(first,fork,i/100));append(q.x,q.z,q.y)}
   function bend(a,b,c){
    const prev=points[points.length-1];
    for(let i=1;i<=36;i++){
     const v=i/36,u=1-v;
     const f=(k,j)=>prev[k]*u**3+3*v*u*u*a[j]+3*v*v*u*b[j]+v**3*c[j];
     append(f('x',0),f('z',1));
    }
   }
   bend([-295.8,733.12],[-298.53,727.4],[-306.24,746.32]);
   bend([-310.82,757.61],[-315.74,766.41],[-320.52,778.82]);
   bend([-325.39,791.46],[-331.21,804.02],[-334.67,816.12]);
   bend([-337.07,824.52],[-336.83,836.77],[-337.45,844.85]);
   const length=points[points.length-1].d;
   // Cubic distance and speed keys preserve the incoming speed and ramp
   // down to a complete stop before either door moves.
   const keys=[[0,0,20.5],[2.73,77,26.5],[4.77,114,14.6],[6.59,153,29.7],[8.04,length-33,31],[10.03,length,0]];
   function distance(time){
    const i=Math.max(0,Math.min(keys.length-2,keys.findLastIndex(a=>time>=a[0])));
    const [start,s,v]=keys[i],[end,e,w]=keys[i+1],dt=end-start,u=clamp((time-start)/dt);
    return blend(s,e,u*u*(3-2*u))+dt*u*(1-u)*((1-u)*v-u*w);
   }
   function sample(d){
    if(d<=0)return at(first+d);
    let a=0,b=points.length-1;
    while(a+1<b){const m=(a+b)>>1;if(points[m].d<d)a=m;else b=m}
    const p=points[a],q=points[b],u=(d-p.d)/(q.d-p.d);
    return {x:blend(p.x,q.x,u),y:blend(p.y,q.y,u),z:blend(p.z,q.z,u)};
   }
   return {first,distance,sample};
  }
  function passenger(index,t,rel){
   const p=people[index],{node,actor,position,yaw:seat,scale}=p,shadow=shadows[index];
   const stage=index===0,upstairs=index===3;
   const age=t-[10.63,10.48,11.23,11.98][index];
   const yawTurn=Math.PI*.5,y=stage?4.345:-.65;
   const size=upstairs?.915:scale;
   // The upper-deck lead cat takes the aisle and the 12-step starboard stair.
   if(age<0){
    shadow.setEnabled(false);node.parent=root;
    const steps=upstairs?[
     [-5.83,position.x,position.y,position.z,seat],[-5.48,-.06,3.03,4.17,Math.PI],
     [-2.64,-.06,3.03,-4.384,Math.PI],[-2.34,.63,3.03,-4.34,0],
     [-.96,.63,.65,-1.54,0],[-.52,.53,.645,y,yawTurn],[0,1.24,.645,y,yawTurn]
    ]:stage?[
     [-1.35,position.x,position.y,position.z,seat],[-.59,.39,.645,y,1.3],[0,1.24,.645,y,yawTurn]
    ]:[
     [-1.96,position.x,position.y,position.z,seat],[-1.51,-.04,.645,position.z,index===1?0:Math.PI],
     [-.65,.04,.645,y,yawTurn],[0,1.24,.645,y,yawTurn]
    ];
    if(age<=steps[0][0]){
     restore(p);
     if(upstairs)actor.pose('',t,'seat','tourLook144',0);
     return;
    }
    const k=steps.findLastIndex(a=>age>=a[0]),a=steps[k],b=steps[k+1];
    const u=(age-a[0])/(b[0]-a[0]);
    node.position.set(...[1,2,3].map(j=>blend(a[j],b[j],u)));
    node.rotation.y=blend(a[4],b[4],u);node.scaling.setAll(blend(scale,size,smooth(-1.5,-.62,age)));
    actor.pose('Walk',t*.91+index*.26);return;
   }
   const start=rel(1.24,0,y),down=smooth(0,.32,age);
   const u=stage?clamp(age/8.62):clamp(age/9.68);
   const end=stage?plaza(.25,.012,-2.8):plaza((index-2)*1.48,.015,-5.35);
   const ctrlX=start.x+(stage?8.5:8.3),ctrlZ=start.z+1;
   // The first strides clear the curb along the crosswalk, then turn into
   // the plaza. Both the feet and their shadows remain in world coordinates.
   const x=blend(blend(start.x,ctrlX,u),blend(ctrlX,end.x,u),u);
   const z=blend(blend(start.z,ctrlZ,u),blend(ctrlZ,end.z,u),u);
   const facing=Math.atan2(blend(ctrlX-start.x,end.x-ctrlX,u),blend(ctrlZ-start.z,end.z-ctrlZ,u));
   const floor=blend(start.y,end.y,u);
   node.parent=null;node.position.set(x,floor+.645*(1-down)+.12*Math.sin(down*Math.PI),z);
   node.rotation.y=blend(facing,stage?-.105:Math.PI,smooth(.89,1,u));
   node.scaling.setAll(size);
   actor.pose(u<1?'Walk':'Signature',t*.91+.26*index);
   shadow.position.set(x,floor+.024,z);shadow.material.alpha=.39*down;shadow.setEnabled(down>0);
  }
  function arrive({t,portrait,aspect,at,roadDistance,arriveView,offset}){
   if(!path)path=approach(at,roadDistance);
   const d=path.distance(t),q=path.sample(d),a=path.sample(d-3.15),b=path.sample(d+3.25);
   root.position.set(q.x,q.y,q.z);
   root.rotation.set(-Math.atan2(b.y-a.y,6.4),Math.atan2(b.x-a.x,b.z-a.z),0);root.computeWorldMatrix(true);
   for(const wheel of bus.wheelPivots)wheel.rotation.x=(path.first+d)/.49;
   const rel=(x,y,z)=>B.Vector3.TransformCoordinates(V(x,y,z),root.getWorldMatrix());
   const opening=smooth(10.03,10.47,t)*(1-smooth(12.61,13.18,t));
   bus.setDoorOpen(opening);
   for(let i=0;i<people.length;i++)passenger(i,t,rel);
   if(t<8.22){
    const deck=arriveView(),rise=smooth(3.75,5.95,t),slide=smooth(4.09,6.3,t);
    const away=rel(portrait?2.4:3.7,portrait?10.3:9.28,portrait?-17.4:-16.2);
    const eye=B.Vector3.Lerp(deck.eye,away,slide);
    eye.y=blend(deck.eye.y,away.y,rise);
    const aim=B.Vector3.Lerp(deck.aim,rel(portrait?1.35:.65,portrait?.65:-.36,portrait?4.6:3.24),slide);
    return {eye,aim,fov:blend(deck.fov,portrait?1.17:.87,slide),near:.12,kind:'coachApproach144'};
   }
   const gate=plazaShot(t-offset,true,portrait,aspect);
   if(t>=offset+2.69)return gate;
   const u=smooth(8.22,10.08,t);
   const curb=V(-331.65,h+1.55,848.58);
   const door=rel(1.05+u*1.24,1.63-u*.97,1.98-u*2.61);
   const pan=smooth(offset+1.47,offset+2.69,t);
   const eye=B.Vector3.Lerp(curb,gate.eye,pan);
   // Dolly around the plaza pine, keeping the lens below its crown.
   eye.z-=4.4*Math.sin(Math.PI*pan);
   eye.y=blend(curb.y,gate.eye.y,smooth(.41,1,pan));
   const ray=door.subtract(curb).normalize(),out=gate.aim.subtract(gate.eye).normalize();
   const heading=B.Vector3.Lerp(ray,out,pan).normalize();
   const aim=eye.add(heading.scale(blend(B.Vector3.Distance(curb,door),B.Vector3.Distance(gate.eye,gate.aim),pan)));
   return {eye,aim,fov:blend(portrait?2*Math.atan(.395/aspect):.86,gate.fov,pan),kind:'coachStop144'};
  }
  function shot({cue,local:t,duration,mode,portrait,aspect,at,roadDistance,arriveView}){
   const final=cue.s===5060;
   if(mode||(!final&&(cue.s!==45||t>=15))){clear();return null}
   const offset=final?(cue.logoAt??14)-14:0;
   const arrival=final&&offset>0&&at&&roadDistance&&arriveView&&t<(cue.farewellAt??9.25)-.31;
   const kind=arrival?'arrival':final?'farewell':t<7.05?'welcome':'boarding';
   if(scenePart!==kind){
    clear();scenePart=kind;cast.active=true;
    for(const p of people)p.actor.mesh.setEnabled(true);
    root.setEnabled(kind==='boarding'||kind==='arrival');
   }
   if(kind==='boarding')return board(t,portrait,aspect);
   if(final){
    strokes.forEach((mesh,i)=>{
     const u=t-(cue.letterTimes||[2.74,3.38,3.977])[i]+.06,fade=smooth(0,.19,u)*(1-smooth(7.9,8.72,t-offset));
     mesh.setEnabled(fade>0);mesh.material.alpha=fade*(.85-.45*smooth(.4,.63,u)+.18*smooth(5.12,5.68,t-offset));
    });
    const mark=cue.logoAt??14,fade=smooth(mark-.48,mark+.43,t),u=clamp((t-mark+.07)/.84);
    end.hidden=fade<=0;
    if(fade>0){
     end.style.opacity=String(fade);logo.style.opacity=String(smooth(0,.52,u));
     // Make room for the closing choices before they appear over the canvas.
     const lift=smooth(duration-.87,duration-.15,t),small=innerHeight<490;
     const shift=(small?24:portrait?16:17)*lift,size=(1+.28*(u-1)**2*(3.2*u-1))*(1-(small?.46:.29)*lift);
     logo.style.transform='translate(-50%,-50%) translateY(-'+shift+'vh) scale('+size+')';
    }
   }
   if(arrival)return arrive({t,portrait,aspect,at,roadDistance,arriveView,offset});
   return greet(t,final,portrait,aspect,cue.farewellAt??9.25);
  }
  return {shot,clear};
 }
 window.TourGate144={create};
})();
