/* Explicit ten leisure actions. No map/search/label registrations, no new control scheme. */
function createInteractions103(B,scene,rig,world,life,hooks){
 let viewer=null;
 const player=rig.player,V=(x,y,z)=>new B.Vector3(x,y,z),spots=life.spots,materials=new Map(),meshes=[],staticMeshes=[],colors={wood:'#947454',metal:'#405b60',cloth:'#a96e59',cream:'#f3e4c7',green:'#73916a',water:'#9cc9ce',navy:'#22394e',mustard:'#b88b3f'};
 function mat(k){if(materials.has(k))return materials.get(k);const m=new B.StandardMaterial('leisure103-'+k,scene);m.diffuseColor=B.Color3.FromHexString(colors[k]);m.specularColor=B.Color3.FromHexString('#161a17');materials.set(k,m);return m}
 function box(name,size,pos,k,parent){const m=B.MeshBuilder.CreateBox('life103-'+name,{width:size[0],height:size[1],depth:size[2]},scene);m.position.set(...pos);m.material=mat(k);m.parent=parent;m.isPickable=false;m.metadata={renderGroup99:'interaction-'+name.split('-')[0]};meshes.push(m);return m}
 function cyl(name,h,d,pos,k,parent){const m=B.MeshBuilder.CreateCylinder('life103-'+name,{height:h,diameter:d,tessellation:12},scene);m.position.set(...pos);m.material=mat(k);m.parent=parent;m.isPickable=false;meshes.push(m);return m}
 const roots=[];
 for(const s of spots){const root=new B.TransformNode('interaction103-'+s.id,scene);root.position.set(s.x,s.y,s.z);root.rotation.y=s.angle;roots.push(root);const start=meshes.length;
  if(s.id==='I02'||s.id==='I05'){
   // The seat plane and the return point stay fixed. Fit the back behind
   // the largest seated tail, with both uprights tied into the frame.
   const cafe=s.id==='I02',span=cafe?.78:1.8;
   const wood=(size,y,z)=>box(s.id+'-slat',size,[0,y,z],'wood',root);
   for(let i=0;i<5;i++)wood([span,.064,.153],.483,(i-2)*.165-.019);
   for(let i=0;i<3;i++)wood([span,.111,.054],.655+i*.126,-.458-i*.012);
   for(const x of [-span*.379,span*.379]){
    const frame=(size,y,z)=>box(s.id+'-frame',size,[x,y,z],'metal',root);
    frame([.057,.056,.91],.426,-.047);
    frame([.057,.471,.057],.206,.295);
    frame([.057,.471,.057],.206,-.351);
    frame([.057,.455,.046],.679,-.506);
   }
   s.seatHeight=.515;
   if(cafe){
    cyl(s.id+'-table',.07,.80,[0,.795,1.228],'wood',root);
    cyl(s.id+'-pedestal',.76,.1,[0,.38,1.228],'metal',root);
    cyl(s.id+'-foot',.045,.41,[0,.023,1.228],'metal',root);
   }
  }
  if(s.id==='I04'){for(const x of[-.35,.35]){const m=box(s.id+'-easel',[.05,1.5,.05],[x,.75,.75],'wood',root);m.rotation.z=-x*.25}box(s.id+'-canvas',[.85,.65,.04],[0,1.12,.72],'cream',root);box(s.id+'-hill',[.75,.12,.012],[0,1,.69],'green',root);box(s.id+'-campus',[.36,.18,.012],[-.1,1.15,.69],'navy',root);box(s.id+'-sky',[.75,.10,.012],[0,1.36,.69],'water',root)}
  if(s.id==='I06'){cyl(s.id+'-pot',.25,.65,[0,.125,.8],'cloth',root);for(const x of[-.19,0,.19]){cyl(s.id+'-stem',.35,.035,[x,.4,.8],'green',root);const m=B.MeshBuilder.CreateSphere('life103-flower',{diameter:.16,segments:6},scene);m.position.set(x,.6,.8);m.parent=root;m.material=mat('cream');meshes.push(m)}}
  if(s.id==='I08'){
   // Building 300 C3 supplies the walkable floor and perimeter guard.
   s.label='망원경 보기';
   const sn=Math.sin(s.angle),cs=Math.cos(s.angle),base=s.y;
   root.position.y-=.102; // Furniture origin includes the former board thickness.
   Object.assign(colors,{cedar:'#b47c55',honey:'#ce9864',edge:'#6a4935',leaf:'#486d43',sage:'#87a44d',rose:'#e69674',brass:'#ebb95e',snow:'#fff4db',teal:'#2b5556'});
   const slab=(x,y,z,w,h,d,k,rot=0)=>{const m=box('I08-trim',[w,h,d],[x,y,z],k,root);m.rotation.y=rot;return m};
   const post=(x,y,z,w,h,k)=>cyl('I08-stem',h,w,[x,y,z],k,root);
   const barrel=(x,y,z,w,h,k)=>{const m=post(x,y,z,w,h,k);m.rotation.x=Math.PI/2;return m};
   const leaf=(x,y,z,w,h,d,k)=>{const m=B.MeshBuilder.CreateSphere('life103-I08-garden',{diameter:1,segments:3},scene);m.scaling.set(w,h,d);m.position.set(x,y,z);m.material=mat(k);m.isPickable=false;m.parent=root;meshes.push(m)};
   const obstacles=[];
   function solid(x,z,w,d,height=1.08,angle=0){obstacles.push([x,z,w*.5,d*.5,height,Math.cos(angle),Math.sin(angle)])}
   // The two seating bays and planting are offset from the approach.
   for(const sign of [-1,1]){
    const x=sign*4.07;
    for(const k of [-1,1])slab(x,.298,k*1.194,.604,.391,.102,'teal');
    for(let j=0;j<4;j++)slab(x+(j-1.5)*.159,.547,0,.145,.083,2.883,'honey');
    for(const k of [-1,1])slab(x+sign*.276,.793,k*1.195,.064,.756,.062,'teal');
    for(let j=0;j<3;j++)slab(x+sign*.28,.777+j*.165,0,.057,.137,2.871,'honey');
    solid(x,0,.65,2.89,1.2);
    slab(sign*4.821,.365,0,.692,.54,3.298,'edge');
    for(let j=0;j<10;j++){
     const z=-1.414+j*.314;
     leaf(sign*(4.844+.104*Math.cos(j)),.727,z,.68,.505+.243*Math.cos(j*2.4),.654,j%3===0?'sage':'leaf');
     if(j%2===1)for(let k=0;k<3;k++)leaf(sign*(4.59+.155*k),.971+.075*Math.cos(k*4+j),z+.089*k,.178,.165,.205,k===1?'snow':'rose')
    }
    solid(sign*4.821,0,.691,3.284,.96);
   }
   // The canopy is confined to one wing so the centre stays open to the sky.
   for(const x of [-5.108,-2.584]){
    for(const z of [-1.675,1.675]){
     slab(x,1.58,z,.117,2.96,.117,'teal');
     slab(x,.213,z,.185,.222,.185,'metal');
     solid(x,z,.139,.139,3.07);
    }
    slab(x,3.009,0,.139,.183,3.925,'teal');
   }
   for(let j=0;j<14;j++)slab(-3.847,3.141,-1.927+j*.296,3.306,.115,.198,j%3?'honey':'cedar');
   for(let j=0;j<9;j++){
    let z=-1.41+.358*j;
    leaf(-5.253+.117*Math.sin(j),3.238,z,.624,.299,.786,j%3?'leaf':'sage');
    if(j%2===0)leaf(-5.421,3.087,z,.317,.489,.33,'leaf')
   }
   // Cream enamel binoculars, dark eyecups and a pair of brass bearing rings.
   for(const [y,h,d,k]of [[.149,.094,.519,'navy'],[.22,.058,.378,'brass'],[.638,.829,.175,'teal'],[.96,.099,.214,'brass'],[1.107,.222,.279,'navy']])post(0,y,.79,d,h,k);
   const headStart=meshes.length;
   slab(0,1.253,.785,.591,.258,.323,'teal');
   for(const sign of [-1,1]){
    let x=sign*.134;
    for(const [z,len,d,k]of [[.762,.518,.257,'snow'],[.948,.058,.279,'brass'],[1.069,.144,.294,'teal'],[1.145,.03,.232,'water'],[.489,.089,.172,'brass'],[.403,.106,.19,'navy']])barrel(x,1.332,z,d,len,k);
   }
   // Turn the optics toward the library, independently of the terrace edge.
   const turn=Math.atan2(-37-46.79,-8+913.15)-s.angle;
   for(const part of meshes.slice(headStart)){
    const {x,z}=part.position;
    part.position.x=x*Math.cos(turn)+(z-.79)*Math.sin(turn);
    part.position.z=.79-x*Math.sin(turn)+(z-.79)*Math.cos(turn);
    part.rotation.y=turn;
   }
   solid(0,.79,.51,.51,1.39);
   function local(x,z){x-=s.x;z-=s.z;return [x*cs-z*sn,x*sn+z*cs]}
   const clearBlocker=world.registerLocalBlocker('upper-overlook145',(x,z,r,y)=>{
    if(Math.abs(x-s.x)>7+r||Math.abs(z-s.z)>7+r||y<base-1.6||y>base+3.22)return false;
    const [u,v]=local(x,z);
    return obstacles.some(([X,Z,w,d,t,c,f])=>{
     if(y>=base+t)return false;
     const a=u-X,b=v-Z;
     return Math.max(0,Math.abs(c*a-f*b)-w)**2+Math.max(0,Math.abs(f*a+c*b)-d)**2<r*r
    })
   });
   scene.onDisposeObservable.addOnce(clearBlocker);
  }

  if(s.id==='I09'){
   box(s.id+'-mat',[2.1,.04,1.65],[0,.02,0],'cloth',root);
   for(const side of [-1,1]){
    box(s.id+'-border',[2.1,.003,.019],[0,.04,side*.758],'cream',root);
    box(s.id+'-border',[.019,.004,1.65],[side*.98,.04,0],'cream',root);
   }
   box(s.id+'-basket',[.4,.263,.32],[.74,.158,.481],'wood',root);
   box(s.id+'-lining',[.412,.048,.33],[.74,.258,.481],'cream',root);
   for(const x of [.59,.89])box(s.id+'-handle',[.032,.17,.044],[x,.356,.481],'wood',root);
   box(s.id+'-handle',[.332,.031,.044],[.74,.439,.481],'wood',root);
   s.seatHeight=.04;
  }
  // Merge only same material within this facility; never merge with another facility's mesh.
  const own=meshes.slice(start);for(const k of new Set(own.map(m=>m.material))){const parts=own.filter(m=>m.material===k);parts.forEach(m=>m.computeWorldMatrix(true));const merged=B.Mesh.MergeMeshes(parts,true,true,undefined,false,false);if(merged){merged.name='interaction103-'+s.id+'-'+k.name;merged.metadata={renderGroup99:'interaction103-'+s.id};merged.isPickable=false;merged.freezeWorldMatrix();staticMeshes.push(merged)}}
 }
 const props=new B.TransformNode('interaction103-hand-props',scene),held={};
 held.sketch=box('held-pencil',[.025,.27,.025],[.12,-.16,.16],'wood',props);held.water=cyl('held-can',.23,.25,[.12,-.15,.15],'metal',props);
 // Keep the paper cup upright between both hands, even after changing looks.
 const cup=cyl('held-cup',.222,.183,[0,0,0],'cream',player);
 cyl('cup-lid',.024,.204,[0,.122,0],'navy',cup).metadata={renderRole99:'actor'};
 cyl('cup-sleeve',.097,.19,[0,-.012,0],'wood',cup).metadata={renderRole99:'actor'};
 held.drink=cup;
 const bite=box('held-snack',[.201,.058,.176],[0,0,0],'mustard',player);
 box('snack-filling',[.197,.03,.17],[0,.04,0],'green',bite).metadata={renderRole99:'actor'};
 box('snack-toast',[.201,.045,.176],[0,.076,0],'cream',bite).metadata={renderRole99:'actor'};
 held.picnic=bite;
 let serving=null;
 function sitDown(action){
  const kind=rig.styleAudit().kind,duck=kind==='rio',bird=duck||kind==='baekhak';
  const snack=action==='picnic';
  held[action].position.set(0,(bird?-.117:-.119)-(snack?.035:0),bird?(duck?.716:.664):.542);
  serving=rig.head;
 }
 // The spine stays between both hands. Build its two draw calls only for
 // a reader, then reuse them across seat changes, costumes and page turns.
 let reader=null;
 function makeBook(){
  const root=new B.TransformNode('life103-open-book',scene);
  root.parent=player;
  const paper=new B.StandardMaterial('life103-book-paper',scene);
  paper.specularColor=B.Color3.Black();
  const unit=B.VertexData.CreateBox({size:1});
  function parts(name,draw){
   const data=new B.VertexData();
   data.positions=[];data.normals=[];data.colors=[];data.indices=[];
   function panel(w,h,d,x,y,z,roll,tint){
    const base=data.positions.length/3,c=Math.cos(roll),s=Math.sin(roll);
    const color=B.Color3.FromHexString(tint);
    for(let i=0;i<unit.positions.length;i+=3){
     const p=unit.positions,u=x+p[i]*w,v=y+p[i+1]*h,n=unit.normals;
     data.positions.push(c*u-s*v,s*u+c*v,z+p[i+2]*d);
     data.normals.push(c*n[i]-s*n[i+1],s*n[i]+c*n[i+1],n[i+2]);
     data.colors.push(color.r,color.g,color.b,1);
    }
    for(const i of unit.indices)data.indices.push(base+i);
   }
   draw(panel);
   const mesh=new B.Mesh(name,scene);
   data.applyToMesh(mesh);
   mesh.parent=root;mesh.isPickable=false;mesh.material=paper;
   mesh.metadata={renderRole99:'actor'};
   return mesh;
  }
  const fold=.24;
  parts('life103-held-book',p=>{
   for(const side of [-1,1]){
    const a=fold*side;
    p(.313,.021,.356,side*.156,-.022,0,a,'#244475');
    p(.291,.036,.332,side*.151,.006,0,a,'#eddbb7');
    p(.287,.006,.324,side*.153,.027,0,a,'#fff1cd');
    for(let i=0;i<4;i++)p(i===3?.141:.202,.002,.010,side*(i===3?.179:.152),.031,.082-i*.038,a,'#b4aaa1');
    p(.014,.007,.353,side*.049,-.034,0,a,'#3c62a0');
   }
   p(.046,.046,.356,0,-.014,0,0,'#142f52');
   p(.027,.008,.13,-.079,-.003,-.159,-fold,'#cc4d41');
   p(.095,.008,.01,.169,-.035,.062,fold,'#f8d77f');
   p(.126,.008,.01,.169,-.035,.036,fold,'#f8d77f');
   p(.042,.008,.04,.169,-.035,-.042,fold,'#f8d77f');
  });
  const leaf=parts('life103-held-page',p=>p(.276,.006,.317,.143,0,0,0,'#fff3db'));

  let applied=null;
  return {root,close(){root.setEnabled(false);applied=null},update(time){
   if(applied!==rig.head){
    applied=rig.head;
    const kind=rig.styleAudit().kind,duck=kind==='rio',bird=duck||kind==='baekhak';
    root.position.set(0,bird?-.159:-.217,bird?(duck?.792:.736):.654);
    root.rotation.x=bird?-.78:-.70;
   }
   const phase=Math.min(1,Math.max(0,(time%4.25-2.91)/.82));
   // Hide the loose sheet inside the page stack at both ends of the turn.
   leaf.position.y=.017+.096*phase*(1-phase);
   leaf.rotation.z=fold+(Math.PI-2*fold)*phase*phase*(3-2*phase);
  }};
 }
 const spout=box('held-spout',[.04,.04,.24],[.12,-.1,.33],'metal',props);held.water.metadata={};
 const drops=Array.from({length:6},(_,i)=>{const m=B.MeshBuilder.CreateSphere('interaction103-drop',{diameter:.035,segments:4},scene);m.material=mat('water');m.isPickable=false;m.setEnabled(false);m.metadata={renderRole99:'actor'};return m});
 Object.values(held).forEach(m=>{m.setEnabled(false);m.metadata={renderRole99:'actor'}});spout.setEnabled(false);spout.metadata={renderRole99:'actor'};
 const prompt=document.createElement('button');prompt.id='interaction103';prompt.hidden=true;document.body.append(prompt);let pendingSeat=false;let active=null,near=null,start=0,returnPoint=null,last=0,audio=null,lastBell=-1e9,bell=scene.meshes.find(m=>m.name==='plaza72-justice|bronze'),bellStart=-1e9;
 if(bell){bell.unfreezeWorldMatrix();bell.setPivotPoint(V(-19,world.floorAt(-19,352)+4.95,352));}
 function sound(){if(performance.now()-lastBell<3000)return;lastBell=performance.now();const volume=hooks.volume();if(volume<=0)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();for(const [f,amp]of [[440,.035],[660,.018],[1040,.01]]){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(amp*volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+1.4);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+1.45);o.onended=()=>{o.disconnect();g.disconnect()}}}catch{}}
 function valid(s){const st=hooks.state();return st.playing&&!st.paused&&!st.photo&&!st.airborne&&!st.bus&&!st.bag&&!st.waiting&&Math.hypot(player.position.x-s.x,player.position.z-s.z)<2.1&&Math.abs(player.position.y-.95-s.y)<.4;}
 function end(){if(!active)return;if(active.id==='I08')viewer?.close();if(active.seated)hooks.releaseSeat?.();Object.values(held).forEach(m=>m.setEnabled(false));spout.setEnabled(false);reader?.close();serving=null;drops.forEach(m=>m.setEnabled(false));props.parent=null;if(returnPoint)player.position.copyFrom(returnPoint);active=null;returnPoint=null;prompt.hidden=true;hooks.clear();}
 function interact(){if(active){end();return true}if(pendingSeat)return true;if(!near||!valid(near))return false;const s=near;if(s.seated&&hooks.claimSeat){pendingSeat=true;hooks.claimSeat('action:'+s.id).then(ok=>{pendingSeat=false;if(ok&&valid(s))begin(s);else if(ok)hooks.releaseSeat?.();}).catch(()=>{pendingSeat=false});return true}return begin(s);}function begin(s){returnPoint=player.position.clone();hooks.stop();active=s;start=performance.now();player.position.set(s.x,s.y+.95+(s.seated?(s.seatHeight??.04)-.32:0),s.z);player.rotation.y=s.angle;if(s.id==='I08'){
  if(!viewer){viewer=UpperLookout145.create(end);scene.onDisposeObservable.addOnce(()=>viewer.dispose())}
  viewer.open();
 }props.parent=rig.handAnchor(1);Object.entries(held).forEach(([key,m])=>m.setEnabled(key===s.action));spout.setEnabled(s.action==='water');
 if(s.action==='drink'||s.action==='picnic')sitDown(s.action);
 if(s.action==='read'){reader??=makeBook();reader.update(0);reader.root.setEnabled(true)}
 if(s.action==='bell'){sound();bellStart=start}return true;}
 prompt.onclick=()=>{interact();document.getElementById('world').focus()};
 function update(now,moving=false){const st=hooks.state();if(active&&(!st.playing||st.settings||st.bus||st.bag||st.waiting))end();if(active&&moving&&!st.photo)end();if(active&&active.duration&&(now-start)/1000>active.duration&&!st.photo)end();if(now-last>120){last=now;near=null;if(!active)for(const s of spots)if(valid(s)&&(!near||Math.hypot(player.position.x-s.x,player.position.z-s.z)<Math.hypot(player.position.x-near.x,player.position.z-near.z)))near=s;const show=st.playing&&!st.paused&&!st.photo&&!st.bus&&!st.waiting&&(active||near);prompt.hidden=!show;const text=active?'F 그만하기':'F '+(near?.label||'');if(prompt.textContent!==text)prompt.textContent=text;}
  if(bell&&now-bellStart<1800){bell.rotation.z=Math.sin((now-bellStart)*.012)*.07*Math.exp(-(now-bellStart)/650)}else if(bell)bell.rotation.z=0;
 }
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 function pose(now){
  if(!active)return;
  const time=active.action==='read'&&still?.matches?0:(now-start)/1000;
  if((active.action==='drink'||active.action==='picnic')&&serving!==rig.head)sitDown(active.action);
  rig.actionPose(active.action,time);
  if(active.action==='read')reader.update(time);
  if(active.action==='water')for(let i=0;i<drops.length;i++){const m=drops[i],phase=(time*1.2+i/6)%1;m.setEnabled(true);m.position.set(active.x+Math.sin(active.angle)*(.35+phase*.4),active.y+.75-phase*.6,active.z+Math.cos(active.angle)*(.35+phase*.4));}}
 return{spots,staticMeshes,interact,end,update,pose,get active(){return active},get nearby(){return !!near},get seated(){return !!active?.seated},audit:()=>({count:spots.length,active:active?.id,near:near?.id,spots:spots.map(({id,label,x,y,z,action,seated})=>({id,label,x,y,z,action,seated})),effects:drops.filter(m=>m.isEnabled()).length})};
}
