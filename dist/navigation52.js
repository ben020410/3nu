/* Guidance only: no navigation graph, terrain or building mutations. */
const Navigation52=(()=>{
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function nextStep(points,p,from=1){
  if(!points||points.length<2)return null;
  let best=null;
  for(let i=Math.max(1,from-1);i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len2=dx*dx+dz*dz;if(len2<1e-8)continue;
   const t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/len2)),x=a[0]+dx*t,z=a[1]+dz*t;
   const y=(a[2]??p.y)+((b[2]??p.y)-(a[2]??p.y))*t;
   const d=(x-p.x)**2+(z-p.z)**2+Math.min(100,(y-p.y)**2);
   if(!best||d<best.d)best={i,t,d};
  }
  if(!best)return null;
  let i=best.i;while(i<points.length-1&&Math.hypot(points[i][0]-p.x,points[i][1]-p.z)<1.2)i++;
  const to=points[i],dx=to[0]-p.x,dz=to[1]-p.z;if(Math.hypot(dx,dz)<.05)return null;
  return {index:i,to,bearing:Math.atan2(dx,dz)};
 }
 const arrived=(p,d)=>!!d&&Math.hypot(p.x-d[0],p.z-d[1])<3&&Math.abs(p.y-d[2])<2.5;
 function create(B,scene){
  const V=(x,y,z)=>new B.Vector3(x,y,z),root=new B.TransformNode('guidance52-arrow',scene),pin=new B.TransformNode('guidance52-destination',scene);
  const material=(name,color,alpha=1)=>{const m=new B.StandardMaterial(name,scene);m.disableLighting=true;m.emissiveColor=B.Color3.FromHexString(color);m.diffuseColor=m.emissiveColor;m.alpha=alpha;m.backFaceCulling=false;return m;};
  const blue=material('guidance52-blue','#2576ac'),white=material('guidance52-white','#f3fbff'),glow=material('guidance52-glow','#669ec2',.17);
  const shape=[[-.6,-1.3],[.6,-1.3],[.6,.1],[1.3,.1],[0,1.8],[-1.3,.1],[-.6,.1]];
  const arrow=B.MeshBuilder.ExtrudePolygon('guidance52-arrow-fill',{shape:shape.map(p=>V(p[0],0,p[1])),depth:.16,sideOrientation:B.Mesh.DOUBLESIDE},scene,earcut);arrow.parent=root;arrow.material=white;
  const edge=B.MeshBuilder.CreateLines('guidance52-arrow-edge',{points:[...shape,shape[0]].map(p=>V(p[0],.025,p[1]))},scene);edge.parent=root;edge.color=B.Color3.FromHexString('#236d9c');arrow.rotation.x=-Math.PI/2;edge.rotation.x=-Math.PI/2;
  const pole=B.MeshBuilder.CreateCylinder('guidance52-pin-post',{height:3.2,diameter:.1,tessellation:6},scene);pole.parent=pin;pole.position.y=1.6;pole.material=blue;
  const flag=B.MeshBuilder.CreatePlane('guidance52-pin-flag',{width:1.4,height:.85,sideOrientation:B.Mesh.DOUBLESIDE},scene);flag.parent=pin;flag.position.set(.7,2.7,0);flag.material=blue;flag.billboardMode=B.Mesh.BILLBOARDMODE_Y;
  const beam=B.MeshBuilder.CreateCylinder('guidance52-beam',{height:8,diameter:.45,tessellation:8},scene);beam.parent=pin;beam.position.y=4;beam.material=glow;
  const meshes=[arrow,edge,pole,flag,beam];for(const m of meshes){m.isPickable=false;m.checkCollisions=false;m.receiveShadows=false;m.metadata={navigationOverlay52:true};}
  root.setEnabled(false);pin.setEnabled(false);let bearing=null;
  function update({active,player,camera,step,destination,dt,flight,ceiling=Infinity}){
   const visible=!!(active&&step&&destination);root.setEnabled(false);pin.setEnabled(visible);if(!visible){bearing=null;return null;}
   const wanted=step.bearing;bearing=bearing===null?wanted:bearing+wrap(wanted-bearing)*(1-Math.exp(-12*Math.min(.1,dt)));
   const distance=B.Vector3.Distance(camera.position,player),size=Math.min(Math.max(.65,Math.min(2.4,distance*.055)),Math.max(.25,(ceiling-player.y-.2)/6.6),Number.isFinite(ceiling)?.35:Infinity);
   const forward=camera.getForwardRay().direction,flat=Math.hypot(forward.x,forward.z)||1;
   root.position.set(player.x+forward.x/flat*size*2,player.y+size*4.8,player.z+forward.z/flat*size*2);
   root.scaling.setAll(size*.55);
   // Keep the arrow readable above the avatar; project the real route bearing
   // into the camera plane instead of showing a horizontal face edge-on.
   const direction=V(Math.sin(bearing),0,Math.cos(bearing)),right=camera.getDirection(B.Axis.X),up=camera.getDirection(B.Axis.Y);
   const sx=B.Vector3.Dot(direction,right),sy=B.Vector3.Dot(direction,up),ahead=(direction.x*forward.x+direction.z*forward.z)/flat;
   const screenAngle=Math.atan2(sx,Math.abs(sy)>.12?sy:ahead*.25);
   root.rotationQuaternion=B.Quaternion.FromRotationMatrix(camera.getWorldMatrix().getRotationMatrix()).multiply(B.Quaternion.RotationAxis(B.Axis.Z,-screenAngle));
   pin.position.set(destination[0],destination[2]+.08,destination[1]);
   return {bearing,wanted,screenAngle,index:step.index,to:step.to,position:[root.position.x,root.position.y,root.position.z],objects:meshes.length,mode:flight?'destination':'route'};
  }
  return {update,objectCount:meshes.length};
 }
 // Use the path's heading (not a rotating camera) to describe the next turn.
 // Group very short edges at crossings; an individual curb cut isn't a turn.
 function cue152(points,index,auto,flying,position){
  if(!points?.length||!position)return null;
  const foot=position.y-.95;
  if(flying){
   const goal=points[index],dy=(goal?.[2]??foot)-foot;
   return dy>.15?{dir:'up',text:'위로 올라가기'}:dy<-.15?{dir:'down',text:'아래로 내려가기'}:{dir:'fly',text:'수평 비행'};
  }
  const p={x:position.x,z:position.z,y:foot};
  const start=auto?Math.max(1,index):(nextStep(points,p)?.index||1);
  if(!points[start])return null;
  const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1],(b[2]??0)-(a[2]??0));
  const bearing=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
  let d=dist([p.x,p.z,foot],points[start]);
  for(let i=start;i<points.length-1&&d<=95;i++){
   const at=points[i];
   let left=i-1,right=i+1;
   while(left>0 && dist(at,points[left])<3)left--;
   while(right<points.length-1 && dist(at,points[right])<3)right++;
   const a=points[left],b=points[right];
   const delta=wrap(bearing(at,b)-bearing(a,at));
   if(Math.abs(delta)>.59 && Math.hypot(a[0]-at[0],a[1]-at[1])>=1.5 &&
      Math.hypot(b[0]-at[0],b[1]-at[1])>=1.5){
    const u=Math.abs(delta)>2.65;
    const where=d<3?'바로':Math.round(d)+'m 앞';
    return {dir:u?'back':delta>0?'right':'left',text:where+' '+(u?'뒤로':delta>0?'오른쪽':'왼쪽')};
   }
   d+=dist(at,points[i+1]);
  }
  return {dir:'straight',text:'길 따라 직진'};
 }
 function format152(m){
  if(!Number.isFinite(m))return '';
  return (m>=1000?(m/1000).toFixed(1)+'km':Math.max(1,Math.round(m))+'m')+' 남음';
 }
 // Put the timetable number first so short screens never cut it off.
 function destination152(name){
  const label=name.split(' · ')[0];
  const match=/^(.*?)\s*\(([0-9]+[A-Z]?(?:-\d+)?동)\)$/.exec(label);
  return match?match[2]+' '+match[1]:label;
 }
 function mount152(q,hooks){
  const route=q('.route-status'),icon=q('.route-icon'),status=q('.route-eyebrow'),name=q('.route-name'),
        stop=q('.route-stop'),arrived=q('.arrival'),done=q('.arrival small');
  const svg=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  const marks={
   straight:'M12 21V3 M5 10l7-7 7 7',right:'M6 21v-7a6 6 0 0 1 6-6h8 M15 3l5 5-5 5',
   left:'M18 21v-7a6 6 0 0 0-6-6H4 M9 3 4 8l5 5',back:'M18 21V9a6 6 0 0 0-12 0v9 M2 14l4 4 4-4',
   up:'M5 15l7-7 7 7 M5 9l7-7 7 7 M12 11v10',down:'M5 9l7 7 7-7 M5 15l7 7 7-7 M12 13V3',
   fly:'M3 18 12 4l9 14-9-3.5z',near:'M6 21V4h13l-3 4 3 4H6',error:'M12 4v10 M12 19v.5'
  };
  const add=(el,cls)=>{const span=document.createElement('span');span.className=cls;el.append(span);return span};
  const body=name.parentElement,headline=add(body,'route-lead152'),turn=add(headline,'route-turn152'),
        left=add(headline,'remaining152'),label=add(body,'route-bottom152'),mode=add(label,'mode152'),
        summary=add(label,'target152');
  const end=document.createElement('button');
  end.type='button';end.className='end152';end.innerHTML=svg('M6 6l12 12M6 18 18 6');
  end.setAttribute('aria-label','길안내 종료');end.title='길안내 종료';end.hidden=true;
  end.onclick=()=>{hooks.cancelRoute();document.getElementById('world')?.focus({preventScroll:true})};
  stop.after(end);
  route.classList.add('way152');arrived.classList.add('destination152');
  // Distance updates every few frames. Announce changes of mode/destination, not each metre.
  route.removeAttribute('aria-live');status.setAttribute('aria-live','polite');
  icon.setAttribute('aria-hidden','true');mode.setAttribute('aria-hidden','true');summary.setAttribute('aria-hidden','true');
  const put=(el,s)=>{if(el.textContent!==s)el.textContent=s};
  return function update152(r,flying){
   if(!r)return;
   if(r.arrived){
    const near=r.near||/인근|근처/.test(r.name);
    const sub=near?'목적지 근처에 도착했어요':r.room151?'입구 도착 · '+r.room151+'호는 건물 안에서 확인하세요':r.facility?.floor&&!r.facility.shop?'입구에 도착했어요':'도착했어요';
    put(done,sub);
    return;
   }
   const close=!flying&&r.remaining<=8;
   const info=r.error?{dir:'error',text:'경로 확인 필요'}:
    close?{dir:'near',text:'거의 다 왔어요'}:hooks.wayfinding152?.()||{dir:'straight',text:'경로 확인 중'};
   if(icon.dataset.dir!==info.dir){icon.dataset.dir=info.dir;icon.innerHTML=svg(marks[info.dir])}
   const state=r.error?'error':r.moving?'auto':'paused';
   if(route.dataset.travel!==state)route.dataset.travel=state;
   put(turn,info.text);put(left,r.error?'':format152(r.remaining));
   put(mode,r.error?'안내':r.moving?(flying?'비행':'자동'):'멈춤');
   put(summary,destination152(r.name));
   if(summary.title!==r.name)summary.title=r.name;
   end.hidden=!!r.moving&&!r.error;
  };
 }
 return {nextStep,arrived,wrap,create,cue152,format152,destination152,mount152};
})();
if(typeof module!=='undefined')module.exports=Navigation52;
