/* BUILD33: one metre-based alignment for the carriageway, paint and future lanes.
 * Road paint is batched in 160 m spatial cells; it is not a second road surface.
 */
(function(root,factory){if(typeof module==='object')module.exports=factory();else root.RingRoad33=factory();})(this,()=>{
function createGrade(spec){
 const grid=new Map(),cell=24,half=7.65,shoulder=10,radius=half+shoulder;
 for(const path of [spec?.profile||[],spec?.approachProfile||[]])for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],q={a,b};
  for(let x=Math.floor((Math.min(a[0],b[0])-radius)/cell);x<=Math.floor((Math.max(a[0],b[0])+radius)/cell);x++)for(let z=Math.floor((Math.min(a[1],b[1])-radius)/cell);z<=Math.floor((Math.max(a[1],b[1])+radius)/cell);z++){
   const key=x+','+z;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(q);
  }
 }
 function sample(x,z){let d=Infinity,y=0;for(const {a,b}of grid.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]){
  const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),dd=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
  if(dd<d){d=dd;y=a[2]+(b[2]-a[2])*t;}
 }const t=Math.max(0,Math.min(1,(d-half)/shoulder));return{d,y,weight:1-t*t*(3-2*t)};}
 return {sample,apply(x,z,base){const q=sample(x,z);return base*(1-q.weight)+q.y*q.weight;}};
}
function alignment(points,closed=false){const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));const length=cumulative.at(-1);
 const tangent=points.map((p,i)=>{const last=points.length-1,ai=i===0?(closed?last-1:0):i-1,bi=i===last?(closed?1:last):i+1,a=points[ai],b=points[bi],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;return[dx/len,dz/len];});
 function at(distance,offset=0){let s=closed?((distance%length)+length)%length:Math.max(0,Math.min(length,distance)),lo=1,hi=points.length-1;while(lo<hi){const m=(lo+hi)>>1;if(cumulative[m]<s)lo=m+1;else hi=m;}
  const i=lo,a=points[i-1],b=points[i],t=(s-cumulative[i-1])/(cumulative[i]-cumulative[i-1]||1),dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
  const ax=tangent[i-1][0]*(1-t)+tangent[i][0]*t,az=tangent[i-1][1]*(1-t)+tangent[i][1]*t,tl=Math.hypot(ax,az)||1,tx=ax/tl,tz=az/tl;
  return{x:a[0]+t*dx-tz*offset,z:a[1]+t*dz+tx*offset,tx,tz,s};
 }return{at,length,cumulative};
}
// Service way 1513607848: a through lane and parallel parking each way.
// Stations are measured on the existing ring, independent of the tile grid.
const campusEdge={start:1329,end:1443,inner:3.64,curb:5.94,crossing:2629.3,
 bays:[[1332,1352,3],[1366,1398,5],[1398,1438,6]]};
function shuttleOffset(s,normal){
 const t=Math.min(1,Math.max(0,Math.min((s-1306)/26,(1466-s)/26)));
 return normal+(-1.92-normal)*t*t*(3-2*t);
}
function build(B,scene,spec,height){if(!spec)return{meshes:0};const groups=new Map(),materials={};
 for(const [k,color]of [['yellow',spec.centerMark.color],['white',spec.laneMark.color]]){const m=new B.StandardMaterial('ring33-paint-'+k,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor=B.Color3.Black();m.backFaceCulling=false;materials[k]=m;}
 const ring=alignment(spec.route,true),entry=alignment(spec.approach),period=spec.laneMark.dash+spec.laneMark.gap;
 // At these verified model junctions, one outer edge borders uninterrupted
 // grass/wood/planting. Key by the snapped centre as one road may join twice.
 const vergeSide=new Map([
  ["-147.94,-700.97",-1],
  ["-238.19,-1180.41",-1],
  ["-54.52,-1322.61",-1],
  ["3.27,-1197.80",1],
  ["30.29,-883.83",1],
  ["117.09,-623.80",-1],
  ["138.37,-575.51",-1],
  ["222.34,-442.97",-1],
  ["284.19,-335.42",-1],
  ["434.17,143.50",-1],
  ["383.56,241.01",1],
  ["265.97,754.25",-1],
  ["217.26,794.04",1],
  ["74.58,784.60",-1]
 ]);
 const junctionVerge=new Map(spec.junctions.map(j=>[j,vergeSide.get(j.point?.map(v=>v.toFixed(2)).join(','))]));
 function junctionAt(s){
  return spec.junctions.find(j=>Math.min(Math.abs(s-j.s),ring.length-Math.abs(s-j.s))<j.halfGap);
 }
 function point(path,s,offset){
  const q=path.at(s,offset);
  return [q.x,height(q.x,q.z)+.035,q.z];
 }
 function isStraight(a,b,c,t){
  return a.every((v,i)=>Math.abs(b[i]-(v+(c[i]-v)*t))<.0001);
 }
 // Reuse the seam within a strip. Remove a seam only if both painted edges
 // follow the same straight 3D segment to within 0.1 mm per coordinate.
 // Cut the six existing lane/edge strokes at mapped crosswalks. Offsets have
 // independent intervals because diagonal crossings meet each lane at a different station.
 const ranges={route:new Map(),approach:new Map()};
 for(const kind of ['route','approach']){
  for(const [offset,intervals] of Object.entries(spec.crossingGaps129?.[kind]||{})){
   if(intervals.length)ranges[kind].set(Number(offset),{intervals,index:0});
  }
 }
 // The source map explicitly marks these sections as two-way with two lanes.
 // The shared road profile has the same pavement width throughout. Omit only
 // the inner dashed dividers, clipping exactly at each mapped boundary.
 for(const offset of [-spec.laneWidth,spec.laneWidth]){
  const cuts=[...(ranges.route.get(offset)?.intervals||[]),...(spec.twoLaneRanges131||[])];
  if(!cuts.length)continue;
  const merged=[];
  for(const [start,end] of cuts.sort((a,b)=>a[0]-b[0])){
   const previous=merged.at(-1);
   if(previous&&previous[1]>=start)previous[1]=Math.max(previous[1],end);
   else merged.push([start,end]);
  }
  ranges.route.set(offset,{intervals:merged,index:0});
 }
 function face(path,s0,s1,offset,width,color){
  const state=(path===ring?ranges.route:ranges.approach).get(offset);
  if(!state){drawFace(path,s0,s1,offset,width,color);return;}
  while(state.index<state.intervals.length && state.intervals[state.index][1]<=s0) state.index++;
  let start=s0;
  for(let i=state.index;i<state.intervals.length;i++){
   const [a,b]=state.intervals[i];if(a>=s1)break;
   if(a>start)drawFace(path,start,a,offset,width,color);
   start=Math.max(start,b);if(start>=s1)return;
  }
  if(start<s1)drawFace(path,start,s1,offset,width,color);
 }
 // Across the repaired Humanities 7 apron a single 65 cm paint segment can
 // bridge a ridge in the final pavement. Follow its grade on both edges of
 // the original stroke without changing the dash cycle or any junction cuts.
 function drawFace(path,s0,s1,offset,width,color){
  if(path===ring && s1>4037 && s0<4043 && s1-s0>.04){
   const mid=(s0+s1)/2;
   drawFace(path,s0,mid,offset,width,color);
   drawFace(path,mid,s1,offset,width,color);
   return;
  }
  const q=path.at(s0,offset-width/2);
  const key=Math.floor(q.x/160)+','+Math.floor(q.z/160)+','+color;
  if(!groups.has(key))groups.set(key,{p:[],i:[],color,strips:new Map()});
  const g=groups.get(key),prev=g.strips.get(offset);
  const end=[point(path,s1,offset-width/2),point(path,s1,offset+width/2)];
  const connected=prev&&prev.path===path&&prev.s1===s0;
  if(connected&&s1-prev.s0<=3){
   const t=(s0-prev.s0)/(s1-prev.s0);
   if(isStraight(prev.start[0],prev.end[0],end[0],t)&&isStraight(prev.start[1],prev.end[1],end[1],t)){
    for(let side=0;side<2;side++)for(let axis=0;axis<3;axis++)g.p[(prev.endIndex+side)*3+axis]=end[side][axis];
    prev.s1=s1;prev.end=end;
    return;
   }
  }
  const start=connected?prev.end:[point(path,s0,offset-width/2),point(path,s0,offset+width/2)];
  const startIndex=connected?prev.endIndex:g.p.length/3;
  if(!connected)g.p.push(...start[0],...start[1]);
  const endIndex=g.p.length/3;
  g.p.push(...end[0],...end[1]);
  g.i.push(startIndex,endIndex+1,startIndex+1,startIndex,endIndex,endIndex+1);
  g.strips.set(offset,{path,s0,s1,start,end,endIndex});
 }
 function paint(path,phase,isRing){for(let s=0;s<path.length-.001;){
  // Boundaries at every dash start/end, independently of source road records.
  const u=((s+phase)%period+period)%period,edge=u<spec.laneMark.dash?spec.laneMark.dash:period,step=Math.min(.65,edge-u,path.length-s),end=s+Math.max(.001,step),mid=(s+end)/2;
  const junction=isRing?junctionAt(mid):null;
  const blocked=isRing?!!junction:mid>path.length-13;
  const {start,end:finish,inner,curb,crossing}=campusEdge;
  if(isRing&&Math.abs(mid-crossing)<2.24){s=end;continue;}
  if(isRing&&mid>=start&&mid<finish){
   // A striped speed table, distinct from the pedestrian crossing at 301.
   if(mid<1355.7||mid>1359.3){
    if(mid<1370)for(const sign of [-1,1])drawFace(ring,s,end,sign*spec.centerMark.offset,.11,'yellow');
    else drawFace(ring,s,end,0,.13,'yellow');
   }
   for(const sign of [-1,1]){
    if(mid<1352||mid>1366)drawFace(ring,s,end,sign*inner,.11,'white');
    drawFace(ring,s,end,sign*(curb-.1),.10,'white');
   }
   s=end;continue;
  }
  if(!blocked){for(const sign of[-1,1])face(path,s,end,sign*spec.centerMark.offset,spec.centerMark.width,'yellow');
   if(u<spec.laneMark.dash-.0001)for(const sign of[-1,1])face(path,s,end,sign*spec.laneWidth,spec.laneMark.width,'white');
   for(const sign of[-1,1])face(path,s,end,sign*spec.edgeMark.offset,spec.edgeMark.width,'white');
  }else if(junction){
   const sign=junctionVerge.get(junction);
   if(sign)face(path,s,end,sign*spec.edgeMark.offset,spec.edgeMark.width,'white');
  }
  s=end;
 }}
 paint(ring,0,true);paint(entry,-entry.length,false);
 // Transverse stall ends stop at the kerb. Leave the entrance open.
 for(const [a,b,count] of campusEdge.bays)for(let i=0;i<=count;i++){
  if(i===0&&a===1398)continue;
  const s=a+(b-a)*i/count;
  for(const sign of [-1,1])drawFace(ring,s-.055,s+.055,sign*4.74,2.15,'white');
 }
 for(let j=0;j<20;j++)drawFace(ring,1356,1359,(j-9.5)*.36,.36,j%2?'white':'yellow');
 for(let j=-8;j<=8;j++){
  const s=campusEdge.crossing;
  drawFace(ring,s-1.86,s+1.86,j*.84,.46,'white');
 }
 let vertices=0;for(const [key,g]of groups){const m=new B.Mesh('ring33-paint-'+key,scene),v=new B.VertexData();v.positions=g.p;v.indices=g.i;v.normals=[];B.VertexData.ComputeNormals(g.p,g.i,v.normals);v.applyToMesh(m);m.material=materials[g.color];m.isPickable=false;m.receiveShadows=true;m.freezeWorldMatrix();vertices+=g.p.length/3;}
 return{meshes:groups.size,vertices,dashPeriod:period};
}
return{createGrade,alignment,build,campusEdge,shuttleOffset};});
