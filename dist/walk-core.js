/* Shared by browser and Node validation. Units: metres; no rendering dependency. */
(function(root,factory){if(typeof module==='object')module.exports=factory();else root.WalkCore=factory()})(this,()=>{
class Heap{constructor(){this.a=[]}push(v){let a=this.a,i=a.length;a.push(v);while(i){let p=(i-1)>>1;if(a[p][0]<=v[0])break;a[i]=a[p];i=p}a[i]=v}pop(){const a=this.a,out=a[0],v=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1][0]<a[j][0])j++;if(v[0]<=a[j][0])break;a[i]=a[j];i=j}a[i]=v}return out}get length(){return this.a.length}}
const segment=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return {d:Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t,x:a[0]+dx*t,z:a[1]+dz*t}};
function inside(x,z,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit}
// Connect the front canopy of building 62 to the existing forecourt footpath.
function connectLibraryEntrance(nav){
 const lib=nav.library17,anchor=nav.anchors?.['148286730'],cur=nav.points[anchor];
 if(!lib||!cur)return;
 const door=[lib.origin[0]+65*lib.u[0]+78*lib.v[0],lib.origin[1]+65*lib.u[1]+78*lib.v[1],lib.base+2.2];
 if(Math.hypot(cur[0]-door[0],cur[1]-door[1])<.01)return;
 const forecourt=nav.points[1217];
 if(!forecourt||Math.hypot(forecourt[0]-door[0],forecourt[1]-door[1])>12||Math.abs(forecourt[2]-door[2])>.3)return;
 nav.anchors['148286730']=nav.points.push(door)-1;
 nav.edges.push([1217,nav.anchors['148286730']]);
}
// Place 62-1 arrivals just outside its existing ground passage, facing the opening.
function connectGwanjeongPassage(nav){
 const lib=nav.library17,owner='329398175',old=nav.points[nav.anchors?.[owner]];
 if(!lib?.volumes||!old)return;
 const west=lib.volumes.find(q=>q.id==='wing-stone-back')?.local;
 const east=lib.rearPassageEastDatum??lib.volumes.find(q=>q.id==='rear-wall-west')?.local;
 if(!west||!east||east[0]-west[0]-west[2]<2)return;
 const a=(west[0]+west[2]+east[0])/2,d=Math.min(west[1],east[1])-1.5;
 const threshold=[lib.origin[0]+a*lib.u[0]+d*lib.v[0],lib.origin[1]+a*lib.u[1]+d*lib.v[1],lib.base];
 if(Math.hypot(old[0]-threshold[0],old[1]-threshold[1])<.01)return;
 const approachId=14719,approach=nav.points[approachId];
 // Only connect the existing model's pavement node by the pharmacy stair.
 if(!approach||Math.hypot(approach[0]-threshold[0],approach[1]-threshold[1])>10||Math.abs(approach[2]-threshold[2])>.25)return;
 nav.anchors[owner]=nav.points.push(threshold)-1;
 nav.edges.push([approachId,nav.anchors[owner]]);
}
// The parking aisle passes under the centre of the lawn. Its nearest X/Z node
// is on the lower floor, beside a structural column. Approach on the upper deck.
function connectUpperLawn(nav){
 const lawn=nav.outdoor?.lawn;
 if(!lawn?.deck15||!Array.isArray(lawn.center)||!nav.anchors||nav.anchors['main-lawn']!=null)return;
 const top=[...lawn.center,lawn.base+lawn.rise];
 const approaches=[
  {node:1180,x:-110.24,z:130.07},
  {node:14800,x:-81.43,z:211.04},
  {node:15029,x:-123.30,z:246.58}
 ].filter(a=>{
  const p=nav.points[a.node];
  return p&&Math.hypot(p[0]-a.x,p[1]-a.z)<.12&&Math.abs(p[2]-top[2])<.75;
 });
 if(!approaches.length)return;
 const node=nav.points.push(top)-1;
 for(const a of approaches)nav.edges.push([a.node,node]);
 nav.anchors['main-lawn']=node;
 // Both segments stay on the upper deck, west of the bear. Reuse the
 // existing north landing for arrivals from Gyujanggak.
 const bear=lawn.bear15?.anchor42, pad=nav.points[bear];
 if(pad&&bear===nav.anchors.snubear&&Math.abs(pad[2]-top[2])<.1){
  nav.edges.push([node,bear]);
  const north=approaches.find(a=>a.node===15029);
  if(north)nav.edges.push([north.node,bear]);
 }
}
// The stairs and the footway shared OSM node 4527843428. The path
// realignment at Jahayeon left two intermediate points with no edges.
function connectJahayeonLanding(nav){
 const spine=[[1109,3.049,223.931],[1110,5.057,227.16],[1111,7.066,230.388],[1112,9.075,233.616]];
 if(!spine.every(([id,x,z])=>{
  const p=nav.points[id];
  return p&&Math.hypot(p[0]-x,p[1]-z)<.05&&Math.abs(p[2]-88.6)<.65;
 }))return;
 for(let i=1;i<spine.length;i++){
  const a=spine[i-1][0],b=spine[i][0];
  if(!nav.edges.some(([s,t])=>(s===a&&t===b)||(s===b&&t===a)))nav.edges.push([a,b]);
 }
}
// Exterior arrival pads. Coordinates are [x,z,feetY]. Each record starts on
// an existing walkway and follows the tested side of the steps to its door.
// Source is either the engineered model entrance or its building-owned OSM node.
const exteriorApproaches = [
 ["228476658","데크 정문","model",15284,[2.46638,-1004.7341,95.47307],[36,-948],[[7,-1003,95.47307],[7,-1001,95.62307],[7,-989,97.87307],[7,-987,97.87307],[12,-987,97.87307],[12,-985,98.03307],[12,-974,100.27307],[12,-970,100.27307],[8,-957,100.27307],[14,-949,100.27307],[24,-944.6,100.27307],[36,-944.6,100.27307],[36,-945.28,100.27307],[36,-947,100.27307]]],
 ["228476658","지상 측면 입구","model",15304,[6.50375,-1065.0015,95.47307],[16.96,-1065],[[7.15,-1065,95.47307],[8,-1065,95.47307],[12,-1065,96.67307],[15.96,-1065,96.67307]]],
 ["482207537","서쪽 현관","model",15328,[4.46733,-1132.45933,95.47307],[24.0016,-1132.01],[[5,-1132,95.47307],[13.4,-1132,97.87307],[16.76,-1132.01,97.87307],[23.0016,-1132.01,97.87307]]],
 ["official-303","데크 현관","model",15284,[2.46638,-1004.7341,95.47307],[-25,-966.75],[[7,-1003,95.47307],[7,-1001,95.62307],[7,-989,97.87307],[7,-987,97.87307],[12,-987,97.87307],[12,-985,98.03307],[12,-974,100.27307],[12,-970,100.27307],[-15,-966.75,100.27307],[-24,-966.75,100.27307]]],
 // Keep the bend on the narrow side of the lower deck, clear of the orange rail.
 ["430289534","테라스 현관","model",8556,[46.736,-852.809,95.47307],[63.8,-888.2],[[50.9,-852.5,95.47307],[53,-852.5,95.59307],[54.2,-852.5,95.59307],[59.6,-854.9,98.89307],[62.3,-854.9,98.89307],[62.3,-858.5,98.89307],[59.6,-858.5,98.89307],[58.1,-869,98.89307],[53.5,-897,98.89307],[48.2,-902.6,98.89307],[38.6,-917,98.89307],[38,-923.9,98.89307],[38.6,-923.9,98.89307],[54.8,-923.9,103.09307],[56.6,-923.9,103.09307],[57.8,-922.4,103.09307],[54.5,-908,103.09307],[56,-902,103.09307],[59,-896,103.09307],[60.8,-888.2,103.09307],[62.6,-888.2,103.09307]]],
 ["167983611","등록 출입구","4564750862",543,[203.518,207.799,88.65926],[199.289,206.915],[[200.18717,206.3711,88.65926]]],
 ["439693765","등록 출입구","4564623357",6416,[121.021,377.332,88.65926],[121.748,378.754],[[121.80428,377.70547,88.65926]]],
 ["439703622","등록 출입구","4564999919",14105,[-156.211,-534.831,88.65926],[-152.364,-534.948],[[-153.40634,-535.07442,88.65926]]],
 ["460919054","등록 출입구","4564999916",1772,[35.067,-443.411,88.65926],[31.911,-445.514],[[32.95985,-445.46539,88.65926]]],
 ["179742149","등록 출입 지점","4566528838",13965,[-263.114,-139.061,88.65926],[-269.857,-144.159],[[-268.57994,-143.90815,88.65926]]],
 ["231167704","등록 출입 지점","4564809464",9614,[-73.369,428.198,88.65926],[-71.619,432.389],[[-72.53199,431.51526,88.65926]]],
 ["161957772","등록 출입 지점","4562088370",2428,[-165.016,13.676,88.65926],[-164.561,10.854],[[-164.13,12.02759,88.65926]]],
 ["251646340","등록 출입 지점","4564809437",5639,[150.859,-1.038,94.75982],[149.495,5.21],[[149.99522,4.10033,94.54904]]],
 ["297047243","등록 출입 지점","4563745385",6531,[245.698,621.889,88.65926],[245.963,624.483],[[245.35905,623.38315,88.65926]]],
 ["439703618","등록 출입 지점","4564998553",880,[-282.25124,-236.50704,88.65926],[-289.456,-235.375],[[-288.23947,-235.32782,88.65926]]],
 ["167595745","등록 출입 지점","4562091892",1804,[-72.628,-155.302,88.96002803],[-70.868,-156.65],[[-72.02419,-156.19629,88.99795433]]],
 ["167983080","등록 출입 지점","4564750849",1057,[50.505,166.17,88.73991],[56.659,163.039],[[55.45927,163.27551,88.70133]]],
 ["238936704","등록 출입 지점","4564809431",5620,[230.531,77.223,91.36782],[233.989,72.97],[[232.88471,73.57566,91.56098]]],
 ["238937058","등록 출입 지점","4564750869",527,[164.723,143.371,88.65926],[168.591,140.408],[[167.54988,141.05074,88.65926]]]
];
// BUILD150. Append after historic links so saved node indices do not shift.
// Columns: owner, label, source OSM node (or exterior pavement), parent,
// surveyed parent X/Z, landing X/Z/Y, and camera target X/Z. A pavement
// destination is a tested exterior stop, not a claim about a real entrance.
const exteriorStops150=[
 ["297046999","등록 출입 지점","4531515085",5689,145.428,548.394,144.81048,548.68117,88.65926,145.857,548.136],
 ["93549089","등록 출입 지점","4531601930",5983,-128.594,-434.887,-128.69052,-434.21351,88.65926,-128.541,-435.384],
 ["310022287","건물 앞 보행로","walkway",12799,526.582,663.256,529.32479,663.32056,83.99547,530.57445,663.34998],
 ["167659979","건물 앞 보행로","walkway",3126,203.665,-145.52,199.18137,-149.5231,88.65934,198.24893,-150.3556],
 ["386890380","등록 출입 지점","3902467478",5440,193.319,506.948,193.06566,506.34759,88.65926,193.737,507.318],
 ["167598052","등록 출입 지점","4332551622",4032,0.829,-174.255,0.59212,-174.89246,89.49061,1.043,-173.802],
 ["167663455","등록 출입 지점","4564809463",2277,-10.339,503.166,-10.55614,502.58498,88.65926,-11.735,502.533],
 ["161950628","등록 출입 지점","1790388362",642,-157.581,-91.225,-156.94302,-91.45955,88.65926,-158.044,-91.035],
 ["386890828","북서쪽 출입 지점","4531518017",5779,100.453,618.347,99.86064,618.68238,88.65926,100.898,618.12],
 ["386890828","서쪽 출입 지점","4563745378",5783,88.346,602.306,90.70364,601.79138,88.65926,91.741,601.229],
 ["386890828","남동쪽 출입 지점","4531517992",5709,119.202,604.118,119.82601,603.84166,88.65926,118.793,604.412],
 ["297047243","서쪽 출입 지점","4563745384",4337,215.362,655.726,217.72121,657.03478,88.65926,219.08,656.289],
 ["167983611","북동쪽 출입 지점","4564750858",5490,192.317,217.477,193.31012,214.67199,88.6806,192.695,213.665],
 ["167983611","남쪽 출입 지점","4564750861",530,171.623,156.034,169.15634,154.88074,88.65926,168.147,155.492],
 ["167660634","등록 출입 지점","2583216312",2088,-289.786,-274.803,-289.11105,-274.71428,88.65926,-290.287,-274.812],
 ["231168241","건물 앞 보행로","walkway",8421,-125.107,467.911,-132.92722,471.15149,88.65927,-134.082,471.63],
 ["167595745","북쪽 출입 지점","4562091891",1813,-58.206,-118.3,-57.48138,-119.22134,88.8784,-56.382,-119.65],
 ["482220673","등록 출입 지점","4750650869",2212,472.506,191.144,471.7391,191.54656,84.86858,472.22,190.469],
 ["167983080","동쪽 출입 지점","4564750853",5493,111.892,159.624,109.54405,156.61546,88.65926,109.177,155.494],
 ["167983080","동쪽 출입 지점 2","4564750852",5494,113.884,157.455,112.70665,155.24914,88.65926,111.844,154.444],
 ["439693765","북서쪽 출입 지점","4564623352",1345,88.418,424.062,91.48763,424.94841,88.65926,92.017,426.003],
 ["482220672","등록 출입 지점","4752760186",7635,563.569,341.956,563.64964,341.2807,84.04815,563.446,342.443],
 ["439703622","등록 출입 지점","4564999919",14105,-155.54124,-534.66803,-153.53541,-535.0901,88.65926,-152.364,-534.948],
 ["439693756","등록 출입 지점","4373702817",5763,110.265,710.23,110.98935,710.34133,88.65926,109.814,710.446],
 ["434754623","등록 출입 지점","4332551620",4026,74.003,-110.421,74.70069,-110.41595,94.47295,73.549,-110.159],
 ["238935767","등록 출입 지점","4564809476",5239,-4.153,366.744,0.32903,369.99303,88.65926,1.045,370.931],
 ["167665986","등록 출입 지점","1790463228",5424,53.136,198.335,52.64322,197.8216,88.65954,53.269,198.822],
 ["439693761","등록 출입 지점","4527864818",5465,64.334,495.305,64.27897,494.62138,88.65926,64.249,495.801],
 ["167666702","등록 출입 지점","4564750842",1072,104.872,196.448,106.53835,196.73451,88.65926,107.756,198.402],
 ["297044753","건물 앞 보행로","walkway",5078,-242.838,517.972,-239.71052,521.27441,88.65926,-238.851,522.182],
 ["179742151","건물 앞 보행로","walkway",4518,-127.563,-44.751,-136.68319,-39.70605,88.65926,-137.777,-39.101],
 ["377154957","건물 앞 보행로","walkway",508,-110.58569,-185.11493,-111.00413,-188.21862,88.65926,-111.211,-189.753],
 ["official-56-1","건물 앞 보행로","walkway",2055,-42.525,-79.378,-44.08967,-84.01591,89.73227,-44.48925,-85.20033],
];
function connectStops150(nav,adj,floorAt,canWalkTo){
 if(nav.stops150)return;
 const {points,anchors,exteriorArrivals:arrivals}=nav;
 nav.stops150=[];
 for(const [id,label,source,start,x,z,u,v,y,tx,tz] of exteriorStops150){
  const parent=points[start];
  if(anchors[id]==null||!adj[start]?.length||!parent||Math.hypot(parent[0]-x,parent[1]-z)>.06)continue;
  const from=[x,z,floorAt(...parent)],to=[u,v,floorAt(u,v,y)];
  if(Math.abs(to[2]-y)>.18||!canWalkTo(from,to)||!canWalkTo(to,from))continue;
  const node=points.length,d=Math.hypot(u-parent[0],v-parent[1]);
  if(d<.08)continue;
  points.push(to);adj.push([[start,d,d]]);adj[start].push([node,d,d]);
  // Reusing the nav object must restore the link on a subsequent graph build.
  nav.exteriorLinks.push([start,node]);
  nav.stops150.push({id,start,node});
  if(!arrivals[id])arrivals[id]=[];
  arrivals[id].push({label,source,door:[tx,tz],node});
 }
}

// The model's central stair ends two metres in front of the 63동 glass doors.
// Keep the old side anchor for stores, facilities and scripted journeys.
function connectStudent151(nav,adj,floorAt,canWalkTo){
 const id='167607356',start=14922,s=nav.student21,p=nav.points[start];
 if(nav.studentEntrance151||nav.anchors[id]!==1208||!s?.entry?.to||!s.v||!adj[start]?.length||
    Math.hypot(p[0]+94.3,p[1]-33.5)>.06)return;
 const [x,z]=s.entry.to,y=s.base+s.entry.rise;
 const landing=[x,z,floorAt(x,z,y)],foot=[p[0],p[1],floorAt(...p)];
 if(Math.abs(landing[2]-y)>.05||!canWalkTo(foot,landing)||!canWalkTo(landing,foot))return;
 const node=nav.points.length,d=Math.hypot(x-p[0],z-p[1]);
 nav.points.push(landing);adj.push([[start,d,d]]);adj[start].push([node,d,d]);
 nav.exteriorLinks.push([start,node]);
 // A raised entrance must never take over a nearby path or map tap below it.
 nav.navigation77.excludedNearest.push(node);
 nav.studentEntrance151={id,node,label:'중앙계단 위 현관',door:[x-2*s.v[0],z-2*s.v[1]]};
}

function connectExteriorApproaches(nav){
 if(nav.exteriorArrivals)return;
 const arrivals=nav.exteriorArrivals={},links=nav.exteriorLinks=[],points=new Map(),edges=new Set();
 // South of 301, the old approach bends into the end of 302's stair rail.
 // This short, bidirectional pavement segment passes outside the rail.
 const north=nav.points[15325],east=nav.points[15385];
 if(north&&east&&Math.hypot(north[0]-4.934,north[1]+1126.626)<.1&&Math.hypot(east[0]-6.744,east[1]+1128.344)<.1)links.push([15325,15385]);
 for(const [id,label,source,start,expected,door,course] of exteriorApproaches){
  const p=nav.points[start];
  if(nav.anchors[id]==null||!p||Math.hypot(...p.map((v,i)=>v-expected[i]))>.12)continue;
  let from=start;
  for(const point of course){
   const key=point.join(',');
   if(!points.has(key))points.set(key,nav.points.push(point)-1);
   const to=points.get(key),pair=Math.min(from,to)+':'+Math.max(from,to);
   if(from!==to&&!edges.has(pair)){edges.add(pair);links.push([from,to]);}
   from=to;
  }
  if(!arrivals[id]){arrivals[id]=[];nav.anchors[id]=from;}
  arrivals[id].push({label,source,door,node:from});
 }

 // Short joins across existing hard paving outside the physics building and
 // its neighbour. Register them after the numbered destination points.
 links.push([476,14221],[206,14217]);
 const courtCorner=[[-113.95,-56.9],[-114.16,-56.45],[-116.1,-55.5],
                    [-117.6,-54.2],[-119.65,-54.0],[-119.96,-54.32]];
 let previous=654;
 for(const [x,z] of courtCorner){
  const next=nav.points.push([x,z,nav.points[654][2]])-1;
  links.push([previous,next]);
  previous=next;
 }
 links.push([previous,653]);
 // The glazed west entrance of the museum opens onto the walk from 279275159.
 // Append last so external references to existing numbered nodes stay valid.
 const approach=nav.points[2137],museum='439693757';
 if(nav.anchors[museum]===915&&approach&&Math.hypot(approach[0]+58.665,approach[1]-624.312)<.1){
  const node=nav.points.push([-18.607,622.892,approach[2]])-1;
  links.push([2137,node]);nav.anchors[museum]=node;
  arrivals[museum]=[{label:'박물관 정문',source:'279275159',door:[-16.78,622.75],node}];
 }
 // Both original map destinations used the same low-canopy endpoint. An
 // entrance at the unnumbered footprint is unmapped. Give it the existing,
 // accessible plaza approach and keep its original map anchor available.
 const plaza=nav.pungsan48,original=nav.anchors['vw/170'],publicStop=plaza&&nav.anchors[plaza.id];
 if(original===1712&&Number.isInteger(publicStop)&&publicStop!==original){
  const a=nav.points[original],b=nav.points[publicStop];
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<3){
   arrivals['vw/170']=[{label:'풍산마당 쪽 보행로',node:publicStop,source:plaza.id}];
  }
 }
}
// Take the open stairs beside the cafe, even when crossing the underground
// parking level would be shorter in plan. These links are for walking only.
function connectLawnStairs145(nav){
 const l=nav.outdoor?.lawn, top=nav.anchors?.['main-lawn'], entry=nav.points[4151];
 if(!l?.deck15 || top==null || !entry || l.cafeStairs145)return;
 const point=(u,v,h=0)=>[l.center[0]+l.u[0]*u+l.v[0]*v,l.center[1]+l.u[1]*u+l.v[1]*v,l.base+h];
 const check=point(-46.74,-44.34);
 if(Math.hypot(...check.map((n,i)=>entry[i]-n))>.05)return;
 const steps=[point(-49.5,-45.67),point(-59.85,-45.67),point(-59.85,-33),
              point(-48.1,-33,l.rise),point(-36,-23,l.rise)];
 const nodes=l.cafeStairs145=[4151,...steps.map(p=>nav.points.push(p)-1),top];
 for(let i=1;i<nodes.length;i++)nav.exteriorLinks.push([nodes[i-1],nodes[i]]);
}
function connectLibraryCrossing(nav){
 const l=nav.library17;
 if(!l?.crossing145||l.crossingNodes145)return;
 const nodes=l.crossingNodes145=[1053,...l.crossing145.map(p=>nav.points.push(p)-1),1052];
 for(let i=1;i<nodes.length;i++)nav.exteriorLinks.push([nodes[i-1],nodes[i]]);
}

// Walk-only joins on continuous paving, checked in both directions. Keep them
// out of nav.edges: those also determine road grade and terrain materials.
// Shared centre lines for the terrain cuts and pedestrian graph.
// 140–221 follows the campus plan's exterior gap to OSM steps 460771011.
// The forest section follows way 481940215, outside the closed pool.
// At the tennis court keep to the open side of way 456922935.
// Short exterior links. Coordinates guard both ends against a future map reindex.
// Width zero denotes continuous existing paving. Keep the other centre lines
// shared with the terrain cut so no separate floor or duplicate curb is needed.
const passages148=[
 {a:8426,b:8427,width:2.85,points:[[-133.428,490.054],[-135.4,491.35],[-139.3,495.51],[-139.17,496.13],[-138.052,497.115]]},
 {a:5099,b:5100,width:1.4,points:[[-205.593,472.588],[-204,472.25],[-203,471.52],[-203.096,470.721]]},
 {a:8467,b:8468,width:2.85,points:[[258.58,-360.376],[259.45,-361.42],[255.95,-367.4],[254.964,-366.696]]},
 {a:5418,b:10882,width:2.35,points:[[16.451,219.877],[18.6,222.9],[18.6,226.7],[16.622,228.371]]},
 {a:540,b:543,width:3.24,points:[[194.623,198.245],[197.7,203.4],[200,206.5],[203.518,207.799]]},
 {a:5793,b:4377,width:3.18,points:[[109.493,572.096],[113.8,569.3],[117.09,563.453]]},
 {a:12763,b:12764,width:3.05,points:[[558.83,978.194],[560,979.85],[565.7,979.1],[566.529,977.163]]},
 {a:2084,b:2085,width:2.75,points:[[-259.078,-231.381],[-257.18,-232.6],[-256.81,-235.05],[-258.372,-236.12]]},
 {a:14888,b:5219,width:2.3,points:[[-51.7522,321.3587],[-46.655,326.093]]},
 {a:12071,b:3049,width:2.25,points:[[73.98,861.13],[83.9739,861.7649]]},
 {a:2272,b:2179,width:2.16,points:[[-3.287,489.006],[0.203,493.86]]},
 {a:11375,b:6146,width:0,points:[[-47.68,-304.585],[-22.153,-305.039]]},
 {a:3968,b:15938,width:0,points:[[35.639,-139.16],[47.5313,-142.9607]]},
 {a:12763,b:7287,width:0,points:[[558.83,978.194],[559,980.35],[559.881,983.455]]},
 {a:2233,b:2234,width:3.3,points:[[113.817,-1.163],[121.774,-10.497]]},
 {a:12712,b:6978,width:2.2,points:[[520.78,763.816],[532.529,765.091]]},
 {a:7615,b:7661,width:2.38,points:[[587.826,338.008],[587,334],[593.65,292.05],[598.2,289.85],[602.4,290.5],[602.876,292.538]]},
 {a:4709,b:4713,width:2.6,points:[[-338.159,783.273],[-340.3,780],[-337.1,753.1],[-332,752.9],[-329.1,753.65],[-328.925,756.609]]},
 // Outdoor connectors checked against public walking directions and street views.
 {a:3125,b:2076,width:2.45,points:[[205.505,-149.887],[214,-144],[228,-131],[239,-118],[249,-101],[256,-84],[262,-62],[266,-42],[268.867,-26.973]]},
 {a:3164,b:14080,width:2.3,points:[[-75.985,-525.686],[-76.5,-533],[-80,-542],[-86,-552],[-92,-559],[-98.566,-563.535]]},
 {a:1984,b:7190,width:2.9,points:[[716.617,803.828],[716,809],[686,807],[655,807],[636,814],[619.731,828.202]]},
 {a:3755,b:7870,width:2.65,points:[[111.42709475697792,-551.0827126808751],[98,-548],[82,-544],[70.824,-541.794]]},
 {a:2236,b:5078,width:2.6,points:[[-177.728,534.692],[-186,539],[-195,541],[-212,539],[-228,531],[-242.838,517.972]]},
 {a:1240,b:1035,width:2.85,points:[[-11.32,70.677],[5.7,95],[11,102],[18.2,106.9],[21,110.3],[21.941,117.81]]},
 {a:12465,b:4628,width:2.55,points:[[-151.086,835.657],[-151,812],[-153,792],[-157.779,772.937]]},
 {a:5129,b:5105,width:2.15,points:[[-175.192,421.001],[-173,438],[-168.794,449.427]]},
 {a:3707,b:11107,width:2.7,points:[[14.669,1023.777],[14,1038],[10,1048],[1,1062],[-6,1077],[-8,1091],[-5.518,1102.667]]},
 {a:7660,b:13159,width:2.35,points:[[547.922,364.439],[532,376],[524,383],[521,393],[518,407],[515.678,423.951]]},
 {a:4774,b:2999,width:2.15,points:[[-275.491,484.135],[-289,487],[-303.099,485.956]]},
 // 16–101 court, 131 approach, and the ground-level crossing south of the 301 deck.
 {a:5021,b:8420,width:2.9,points:[[-113.341,464.939],[-121.97,464.06]]},
 {a:14092,b:11582,width:2.46,points:[[-148.16,-561.02],[-149.0,-567.8],[-148.96,-577.53],[-147.8,-588.7],[-146.98,-598.77],[-146.28,-608.38],[-153.41455,-608.87839]]},
 {a:11582,b:13595,width:0,points:[[-153.41455,-608.87839],[-160.817,-609.738]]},
 {a:8773,b:8579,width:2.85,points:[[-8.483,-946.71],[-10.33,-951.76],[-11.83,-958.68],[5.03,-961.31],[7.158,-962.528]]}
];
function joinFootpaths148(nav,adj,added,floorAt){
 const P=nav.points,indices=nav.passages148??={};
 const matches=(i,[x,z])=>adj[i]?.length&&Math.hypot(P[i][0]-x,P[i][1]-z)<.01;
 // The canopy anchor is generated during initialization. Resolve the
 // actual door instead of persisting its browser-specific node index.
 const door=nav.anchors?.['148286730'];
 if(matches(door,[-20.31,55.01])&&matches(1240,[-11.32,70.677])&&Math.abs(P[door][2]-P[1240][2])<.10&&!adj[door].some(e=>e[0]===1240)){
  const len=Math.hypot(P[door][0]-P[1240][0],P[door][1]-P[1240][1]);
  adj[door].push([1240,len,len]);adj[1240].push([door,len,len]);
  added.add(Math.min(door,1240)+':'+Math.max(door,1240));
 }
 for(const {a,b,points} of passages148){
  if(!matches(a,points[0])||!matches(b,points.at(-1)))continue;
  const via=indices[a+':'+b]??=points.slice(1,-1).map(([x,z])=>{
   adj.push([]);return P.push([x,z,floorAt(x,z,P[a][2])])-1;
  });
  let i=a;
  for(const j of [...via,b]){
   const len=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);
   adj[i].push([j,len,len]);adj[j].push([i,len,len]);
   added.add(Math.min(i,j)+':'+Math.max(i,j));i=j;
  }
 }
 // Keep the road vertices in place. Only building searches terminate at
 // the forecourt (131) or the west sidewalk (47), never in a traffic lane.
 for(const [owner,original,base,x,z] of [
  ['439703629',11582,[-153.415,-608.878],-135.7,-607.65],
  ['439703632',13609,[-154.059,-677.61],-155.64,-677.7]
 ]){
  if(!matches(original,base)||nav.anchors?.[owner]==null)continue;
  const from=original===11582?indices['14092:11582']?.at(-1):original;
  if(from==null)continue;
  const key='front-'+owner;
  if(nav.anchors[owner]!==original&&nav.anchors[owner]!==indices[key])continue;
  if(indices[key]==null){
   indices[key]=P.push([x,z,floorAt(x,z,P[from][2])])-1;
   adj.push([]);
  }
  const j=nav.anchors[owner]=indices[key],len=Math.hypot(x-P[from][0],z-P[from][1]);
  adj[from].push([j,len,len]);adj[j].push([from,len,len]);
  added.add(Math.min(from,j)+':'+Math.max(from,j));
 }
}
const passages147=[
 {a:4605,b:6398,width:2.16,points:[[203.04,558.564],[201.60,559.4],[214.4,586.5],[217.9,585],[221,585.9],[230.278,591.287]]},
 {a:7439,b:7440,width:2,points:[[299.579,-605.503],[302.295,-607.003],[325.871,-644.117],[346.486,-648.714],[366.183,-654.937],[373.773,-630.903],[363.028,-605.923],[347.193,-589.704],[333.921,-582.357],[327.93,-573.663],[327.638,-565.047],[325.762,-562.986]]},
 {a:5704,b:5707,width:2.24,points:[[143.177,637.93],[145.45,642.7],[148.528,645.645]]}
];
function joinFootpaths147(nav,adj,joined,floorAt){
 const P=nav.points;
 function join(a,b){
  const len=Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]);
  joined.add(Math.min(a,b)+':'+Math.max(a,b));
  adj[a].push([b,len,len]);adj[b].push([a,len,len]);
 }
 const matches=(i,x,z)=>P[i]&&Math.hypot(P[i][0]-x,P[i][1]-z)<.01;
 // Source point IDs with X/Z guards against future campus re-indexing.
 for(const [a,b,x,z,u,v] of [
  [11188,14366,-302.543,859.504,-301.725,857.364],
  [12688,6992,536.329,833.008,539.554,832.87],
  [13873,15951,-281.408,-319.107,-277.9693,-319.2855],
  [12776,7255,601.506,957.719,602.222,961.627],
  [13525,15960,-283.376,-290.812,-279.2121,-291.3205],
  [3040,12115,99.9374,820.5718,103.956,821.953],
  [11798,12906,499.642,825.429,503.953,824.352],
  [14138,18060,-119.095,-427.943,-118.873,-423.4897],
  [15592,11742,398.666,236.6,403.071,237.601],
  [11785,12918,502.257,765.743,506.794,766.351],
  [7848,4072,492.526,271.532,496.876,273.059],
  [3037,12118,105.2582,806.8417,109.051,809.541],
  [4183,15011,-159.424,283.1147,-156.417,286.8273],
  [11677,15535,391.57,105.064,395.97,103.149],
  [1398,13000,550.598,1061.46,550.975,1056.56],
  [12809,1860,548.832,636.06,550.98,631.635],
  [874,13907,-280.7061,-263.4136,-275.795,-263.027],
  [8029,8217,-303.921,988.183,-303.603,983.204],
  [15959,13900,-279.0879,-294.117,-272.949,-294.252],
  [15321,15174,5.8673,-1114.9593,12.689,-1116.772],
  [15334,7307,5.5571,-1150.1998,15.054,-1149.742],
  [3971,15943,30.93,-153.278,41.505,-154.367],
  [14252,1799,-93.8448,-173.2527,-81.083,-176.979],
  [14230,1815,-69.105,-105.2497,-54.985,-110.04],
  [8460,8773,-21.2671,-939.0377,-8.483,-946.71],
  [4574,11375,-70.361,-311.591,-47.68,-304.585],
  [7395,7393,30.205,-1084.852,56.93,-1084.82],
  [14811,1094,-62.3287,192.9488,-39.578,173.937],
  [5225,14894,-63.208,332.484,-62.952,332.559], // road
  [219,14237,-75.887,-124.834,-75.55,-124.596], // road
  [15038,14857,-15.008,272.557,-14.642,272.315], // road
  [12642,13022,542.498,1205.595,543.07,1205.588], // road
  [14521,4148,-200.568,171.573,-200.523,170.924], // road
  [10466,10359,-293.353,204.773,-293.141,205.63], // path
  [14240,223,-82,-140.006,-81.251,-139.217], // road
  [221,467,-77.391,-130.123,-76.151,-130.17], // road
  [18163,13842,-236.083,-338.788,-235.282,-337.799], // road
  [6805,8747,-20.774,-842.94,-20.215,-841.775], // road
  [2090,15965,-281.333,-274.612,-280.096,-274.004], // plaza
  [8730,6824,41.923,-818.271,43.225,-818.727], // road
  [15307,15225,6.636,-1073.845,7.15,-1072.392], // plaza
  [464,1809,-66.451,-134.603,-64.894,-135.459], // path
  [1698,14926,-94.414,18.202,-93.45,19.9], // path/plaza
  [5978,14141,-106.85,-426.222,-104.901,-426.469], // path
  [8446,8757,15.834,-875.004,17.722,-875.777], // road
  [19521,15179,10.312,-1103.865,12.076,-1105.046], // plaza
  [18170,13895,-239.587,-351.254,-238.346,-353.029], // road
  [4174,15026,-128.972,252.333,-127.884,254.218], // road
  [8454,8765,3.8,-912.368,5.685,-911.261], // road
  [10690,1448,782.937,1020.637,784.993,1021.545], // road
  [12833,1897,631.665,685.531,633.17,687.241], // road
  [13129,7576,596.947,529.538,599.204,530.41], // road
  [18165,13845,-235.677,-344.502,-233.247,-344.435], // road
  [8188,14561,-373.767,925.267,-371.4,924.555], // road
  [18154,13852,-237.908,-313.077,-235.426,-313.239], // road
  [13885,18183,-271.88,-359.552,-271.173,-356.769], // road
  [3955,4003,55.128,-79.806,58.104,-79.825], // road
  [5804,11357,5.895,-371.971,8.06,-374.174], // road
  [12684,6989,533.722,818.87,536.933,818.71], // path/road
  [4187,15006,-170.33,293.132,-168.071,295.574], // road/path
  [289,11745,400.567,251.524,403.858,250.975], // road/path
  [12718,4097,551.262,853.802,554.125,852.077], // path/road
  [13877,18192,-280.496,-337.17,-277.268,-336.251], // path/road
  [13870,15956,-281.985,-305.156,-278.591,-305.303], // plaza
  [14885,1138,-49.39,313.221,-46.842,315.715], // road
  [12771,7259,586.458,969.92,589.144,972.358], // path/road
  [13023,1953,635.695,1050.616,639.044,1049.202], // path/road
  [11726,425,254.49,20.06,254.512,23.717], // path/road
  [11903,15397,376.521,263.673,377.052,260.003], // path/road
  [7249,12782,622.484,959.256,624.084,955.883], // road/path
  [11793,12910,500.492,803.291,504.12,804.409], // path/road
  [14152,163,-136.453,-394.77,-132.573,-393.806], // path/road
  [13436,2059,-193.554,148.79,-191.286,152.156], // path/road
  [16421,12112,94.808,833.808,98.862,834.366], // road/path
  [6094,11378,-87.027,-395.881,-86.474,-391.816], // path
  [11788,12915,501.545,780.089,505.791,780.623], // path/road
  [3249,15633,-217.492,-176.754,-217.279,-172.457], // path/road
  [14043,6301,-1.926,-550.121,2.376,-550.63], // path/road
  [5970,14131,-156.456,-427.962,-155.971,-432.36], // road/path
  [3729,4677,-24.468,847.318,-23.196,843.071], // road/path
  [5948,18071,-158.473,-423.784,-157.089,-428.038], // path/road
  [11680,250,383.75,95.101,386.952,91.972], // path/road
  [4668,4690,-23.16,826.228,-19.935,823.111], // path/road
  [13169,12796,521.039,677.163,525.63,677.052], // road/path
  [11781,12921,503.21,751.711,507.796,752.079], // path/road
  [13446,15616,-229.037,162.189,-228.256,166.738], // path/road
  [11308,12188,-49.033,731.595,-44.545,732.849], // road/path
  [12045,3669,205.318,817.99,208.212,821.669], // path/road
  [12285,17733,-168.635,407.181,-168.099,411.884], // path/road
  [12997,1401,564.675,1054.089,564.708,1058.846], // path/road
  [4068,3938,489.116,289.809,493.702,291.592], // road
  [4075,3930,504.818,255.887,509.428,257.634], // road
  [13081,3644,588.944,626.798,589.957,631.619], // path/road
  [13241,13010,525.028,1030.393,529.863,1029.31], // road/path
  [15976,13912,-281.922,-242.307,-276.979,-241.809], // plaza
  [4085,3920,524.56,213.137,528.947,215.482], // road
  [1411,13028,610.475,1050.352,612.34,1054.98], // road/path
  [13174,12791,519.578,700.611,524.582,700.728], // road/path
  [12061,17212,171.569,873.472,174.853,877.272], // path/road
  [2300,2124,-40.347,581.202,-36.45,584.377], // path/road
  [6053,14156,-179.893,-322.427,-179.506,-327.456], // road/path
  [11674,15530,400.016,115.73,404.22,112.893], // path/road
  [1401,13037,564.708,1058.846,565.472,1063.938], // road/path
  [15473,14063,-35.461,-573.465,-34.515,-568.311], // road/path
  [13214,12737,515.17,897.306,520.273,896.104], // road/path
  [4063,3943,479.528,310.506,484.386,312.948], // road
  [14166,153,-144.723,-345.626,-139.323,-344.439], // parking/road/plaza
  [5761,5764,108.323,704.963,111.472,709.632], // path
  [15340,7305,7.145,-1167.988,15.572,-1167.886], // path/plaza
  [3974,859,26.22,-167.397,34.877,-170.184], // plaza/road
  [4519,651,-129.76,-48.563,-120.807,-50.435], // plaza
  [15274,7366,4.613,-976.528,13.982,-977.583], // parking/plaza
  [15663,4545,-136.435,-182.709,-133.229,-170.832], // road/plaza
  [14936,14273,-85.549,1.535,-76.5,-6.8], // path/plaza
  [6271,5799,-13.33,-402.702,-4.586,-393.884], // road
  [5323,4131,-22.008,259.957,-15.773,247.95], // path/plaza
 ]){
  if(!matches(a,x,z)||!matches(b,u,v)||!adj[a].length||!adj[b].length)continue;
  if(Math.abs(P[a][2]-P[b][2])>.23+.15*Math.hypot(u-x,v-z))continue;
  join(a,b);
 }
 // 137-2 terrace access to the adjoining service road at 68-1.
 if(matches(12054,191.129,847.988)&&matches(3678,199.046,849.575))join(12054,3678);
 // The open corridor east of the business school. Turn at the corner
 // rather than cutting diagonally through the building's footprint.
 if(matches(5300,63.501,717.056)&&matches(10861,74.942,684.376)){
  if(nav.businessWalk147==null){
   nav.businessWalk147=P.push([76.771873,703.359392,P[5300][2]])-1;
   adj.push([]);
  }
  join(5300,nav.businessWalk147);join(nav.businessWalk147,10861);
 }
 const links=nav.passages147??={};
 for(const {a,b,points} of passages147){
  if(!matches(a,...points[0])||!matches(b,...points.at(-1))||!adj[a].length||!adj[b].length)continue;
  const via=links[a]??=points.slice(1,-1).map(([x,z])=>{
   adj.push([]);return P.push([x,z,floorAt(x,z)])-1;
  });
  let last=a;
  for(const next of [...via,b]){join(last,next);last=next}
 }
 // 456540230 stops at both corners of 10-1. Offset the route into the
 // corridor between buildings 10 and 10-1 to clear the wall at each end.
 if(!matches(5676,321.372,125.477)||!matches(5601,333.046,145.117))return;
 const path=nav.educationWalk147??= [[319.75,126.7],[323.1,132.6],[327.55,140.1],[329.45,142.4]].map(([x,z])=>{
  adj.push([]);return P.push([x,z,P[5676][2]])-1;
 });
 let prev=5676;
 for(const next of [...path,5601]){join(prev,next);prev=next}
}
function create(data,nav){const localBlockers107=new Map(),localFloors145=new Map();(typeof require==='function'?require('./repair85.js'):globalThis.Repair85).prepareNav(nav);const tunnel80=(typeof require==='function'?require('./tunnel80.js'):globalThis.Tunnel80),tunnelBuilding80=data.buildings.find(b=>b.id===tunnel80.ID);tunnel80.prepareNav(nav);(typeof require==='function'?require('./navigation77.js'):globalThis.Navigation77).prepare(nav);(typeof require==='function'?require('./navigation76.js'):globalThis.Navigation76).prepare(nav);connectLibraryEntrance(nav);connectGwanjeongPassage(nav);connectUpperLawn(nav);connectJahayeonLanding(nav);connectExteriorApproaches(nav);connectLibraryCrossing(nav);connectLawnStairs145(nav);
const dining147=typeof require==='function'?require('./seodang147.js'):globalThis.Seodang147;
const raised76=dining147?.prepare(nav);
if(raised76)localBlockers107.set('76-stairs',dining147.blocked);
const [xmin,zmin,xmax,zmax]=nav.bounds,P=nav.points,E=nav.edges,cell=24,bgrid=new Map(),rgrid=new Map(),adj=P.map(()=>[]);let radius=.42;
const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
function register(grid,id,minx,minz,maxx,maxz){for(let x=Math.floor(minx/cell);x<=Math.floor(maxx/cell);x++)for(let z=Math.floor(minz/cell);z<=Math.floor(maxz/cell);z++){const k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(id)}}
data.buildings.forEach((b,i)=>{const ps=(b.collisionPolygons||[b.collisionOutline||b.p]).flat();register(bgrid,i,Math.min(...ps.map(p=>p[0]))-1,Math.min(...ps.map(p=>p[1]))-1,Math.max(...ps.map(p=>p[0]))+1,Math.max(...ps.map(p=>p[1]))+1)});
// BUILD25: local floor/solid broad phase; shared by runtime and whole-campus QA.
const floorGrid=new Map(),solidGrid=new Map();
for(const [grid,items]of [[floorGrid,nav.library17?.surfaces||[]],[solidGrid,[...nav.library17?.volumes||[],...nav.library17?.groundSolids||[]]]])items.forEach(q=>register(grid,q,Math.min(...q.p.map(p=>p[0]))-1,Math.min(...q.p.map(p=>p[1]))-1,Math.max(...q.p.map(p=>p[0]))+1,Math.max(...q.p.map(p=>p[1]))+1));
function libraryFloor17(x,z,feet=Infinity){const surfaces=floorGrid.get(key(x,z));return surfaces?Library17.floor({...nav.library17,surfaces},x,z,feet):null;}
function libraryBlocked17(x,z,r,feet){const volumes=solidGrid.get(key(x,z))||[],surfaces=floorGrid.get(key(x,z))||[];return (volumes.length||surfaces.length)?Library17.blocked({...nav.library17,volumes,surfaces,groundSolids:[]},x,z,r,feet):false;}
const landmarkFloors=new Map(),landmarkSolids=new Map();
for(const [grid,items]of [[landmarkFloors,nav.landmarks30?.surfaces||[]],[landmarkSolids,nav.landmarks30?.volumes||[]]])for(const q of items)register(grid,q,Math.min(...q.p.map(p=>p[0]))-1,Math.min(...q.p.map(p=>p[1]))-1,Math.max(...q.p.map(p=>p[0]))+1,Math.max(...q.p.map(p=>p[1]))+1);
function landmarkLocal(x,z){return {...nav.landmarks30,volumes:landmarkSolids.get(key(x,z))||[],surfaces:landmarkFloors.get(key(x,z))||[]};}
// Height constraints retain their original, unsplit boundary and priority.
// Material tessellation must not change which side of a boundary supports feet.
const groundPatches25=nav.groundProfiles32||(nav.surfaces||[]).filter(s=>Number.isFinite(s.groundY)||s.heightProfile),groundGrid32=new Map();for(const s of groundPatches25)register(groundGrid32,s,Math.min(...s.outer.map(p=>p[0])),Math.min(...s.outer.map(p=>p[1])),Math.max(...s.outer.map(p=>p[0])),Math.max(...s.outer.map(p=>p[1])));
const ringGrade33=(typeof require==='function'?require('./ring-road33.js'):globalThis.RingRoad33).createGrade(nav.ring33);
const gradeGrid32=new Map();for(const g of nav.roadGrades32||[])register(gradeGrid32,g,Math.min(...g.profile.map(p=>p[0]))-g.halfWidth-g.shoulder,Math.min(...g.profile.map(p=>p[1]))-g.halfWidth-g.shoulder,Math.max(...g.profile.map(p=>p[0]))+g.halfWidth+g.shoulder,Math.max(...g.profile.map(p=>p[1]))+g.halfWidth+g.shoulder);
const routing74=(typeof require==='function'?require('./path74.js'):globalThis.Path74).create(nav);
// BUILD093: static fence broad phase belongs to this shared world, not to a character.
// AABB rejection is conservative; the original distance, grade and collision tests remain authoritative.
const outdoorFences93=(nav.outdoor?.fences||[]).map(f=>({a:f.a,b:f.b,minX:Math.min(f.a[0],f.b[0]),maxX:Math.max(f.a[0],f.b[0]),minZ:Math.min(f.a[1],f.b[1]),maxZ:Math.max(f.a[1],f.b[1]),reach:Math.hypot(f.b[0]-f.a[0],f.b[1]-f.a[1])+2}));
// The old diagonal crosses a continuous handrail of the library's
// right-hand stair. Keep both usable sides, and follow the footway at 4252.
const librarySteps=nav.library17?.surfaces?.some(s=>s.id==='right-approach-3');
const hasRail=librarySteps&&P[14326]&&P[14327]&&
 Math.hypot(P[14326][0]+74.056,P[14326][1]-13.668,P[14327][0]+75.823,P[14327][1]-11.582)<.05;
E.forEach(([a,b],i)=>{
 if(hasRail&&Math.min(a,b)===14326&&Math.max(a,b)===14327)return;
 const aa=P[a],bb=P[b],len=Math.hypot(aa[0]-bb[0],aa[1]-bb[1]);if(outdoorPassable(aa,bb)&&gatePassable(aa,bb)){adj[a].push([b,len,len*routing74.factors[i]]);adj[b].push([a,len,len*routing74.factors[i]]);}register(rgrid,i,Math.min(aa[0],bb[0])-12,Math.min(aa[1],bb[1])-12,Math.max(aa[0],bb[0])+12,Math.max(aa[1],bb[1])+12)});
// These are navigation links only. They do not generate roads or floor heights.
for(const [a,b] of nav.exteriorLinks){
 const len=Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]);
 adj[a].push([b,len,len]);adj[b].push([a,len,len]);
}

// Sample the finished slopes at the existing centreline, not the
// pre-terracing waypoint elevation. Keep multi-level nodes outside these
// four approaches untouched. The passage at 11222–11224 is generated at load.
function fitLanding(nodes,x,z,u,v){
 const first=P[nodes[0]],last=P[nodes[nodes.length-1]];
 if(!first||!last||Math.hypot(first[0]-x,first[1]-z)>.08||
    Math.hypot(last[0]-u,last[1]-v)>.08)return;
 for(const id of nodes){
  const p=P[id],h=floorAt(...p);
  if(Number.isFinite(h)&&Math.abs(h-p[2])<1.6)p[2]=h;
 }
}
fitLanding([637,638,639,624],-82.173,-16.657,-78.768,-7.937);
fitLanding([14864,14865,14866,14867,14868,14869],-4.266,255.384,3.146,243.291);
fitLanding([4487,4488,4489],30.729,115.014,39.52,112.22);
if(nav.tunnel80?.addedNodes?.length)fitLanding(nav.tunnel80.addedNodes,26.31,132.52,33.39,152.59);

// The stair foundation lies below the treads. An old feet hint from
// the foundation makes floorAt reject the tread as an overhead surface.
// Read the top only on these exposed stairs and their two open landings.
if(hasRail){
 const exposed=[1702,1711];
 for(let id=15361;id<=15374;id++)exposed.push(id);
 for(let id=14324;id<=14333;id++)exposed.push(id);
 for(const id of exposed){
  const p=P[id];
  if(!p||p[0]<-89||p[0]>-58||p[1]<-4||p[1]>38)continue;
  const h=floorAt(p[0],p[1]);
  if(h>=nav.library17.base-.05&&h<=nav.library17.base+4.46)p[2]=h;
 }
}
const joins147=new Set();
joinFootpaths147(nav,adj,joins147,floorAt);
const joins148=new Set();
joinFootpaths148(nav,adj,joins148,floorAt);
// On this exposed grade by 21 the stale feet hint was 0.287 m below
// the actual walk, greater than the movement controller's 0.26 m step.
fitLanding([15056,15057,15058,15059],-8.40633,-176.843,-7.81676,-168.27457);

// Keep the paved forecourt and the lawn above it accessible. Only the
// unfinished lower parking footprint is closed. Leave the stair cut-out open.
function inParking145(q,r,feet){
 if(!q?.l.deck15 || !Number.isFinite(feet) || feet>=q.l.base+q.l.rise-.30)return false;
 return Math.abs(q.u)<49+r && q.v> -42.18-r && q.v<44+r &&
   !(q.v>34+r && Math.abs(q.u)<12-r);
}
function blocked(x,z,r=radius,feet=-Infinity,fromX,fromZ){for(const test of localBlockers107.values())if(test(x,z,r,feet))return true;if((typeof require==='function'?require('./red90.js'):globalThis.Red90).blocked(x,z,r))return true;if((typeof require==='function'?require('./field87.js'):globalThis.Field87).blocked(x,z,r,feet,terrain))return true;if((typeof require==='function'?require('./repair85.js'):globalThis.Repair85).blocked(x,z,r,feet))return true;if(nav.jaha82&&(typeof require==='function'?require('./jaha82.js'):globalThis.Jaha82).blocked(x,z,r,feet,terrain))return true;if(nav.arts78&&(typeof require==='function'?require('./arts78.js'):globalThis.Arts78).blocked(x,z,r))return true;if(nav.waterfall73&&(typeof require==='function'?require('./waterfall73.js'):globalThis.Waterfall73).blocked(x,z,r,feet,terrain))return true;if(nav.plazas72&&(typeof require==='function'?require('./plazas72.js'):globalThis.Plazas72).blocked(nav.plazas72,x,z,r))return true;if(nav.pungsan48&&(typeof require==='function'?require('./pungsan48.js'):globalThis.Pungsan48).blocked(nav.pungsan48,x,z,r,feet))return true;if(nav.landmarks30&&Library17.blocked(landmarkLocal(x,z),x,z,r,feet))return true;if(nav.library17&&libraryBlocked17(x,z,r,feet))return true;const local=lawnLocal(x,z);
// A saved position in the former garage may leave it. Test the previous
// location only on entry into the closed footprint.
if(inParking145(local,r,feet) && (fromX===undefined||!inParking145(lawnLocal(fromX,fromZ),r,feet)))return true;
if(local&&local.u>49&&local.u<=59&&local.v>=-44&&local.v<=34&&Number.isFinite(feet)){
 const top=eastFlightTop(local.l,local.u,local.v);
 if(feet+.26<top&&feet+1.79>local.l.base)return true;
}
if(local&&feet>=local.l.base+local.l.rise-.25&&Math.abs(local.u+43)<2.5+r&&Math.abs(local.v-30)<2+r)return true;if(local&&feet>=local.l.base+local.l.rise-.3&&Math.abs(local.u)<9.3+r&&local.v>28.5-r&&local.v<33.5+r)return true;if(local&&Math.abs(local.u)<7+r&&local.v>=34&&local.v<=44&&feet>=local.l.base-.2)return true;const lawn=nav.outdoor?.lawn,bear=lawn?.bear15;if(bear&&feet>=lawn.base+lawn.rise-.25&&(bear.collision42?bear.collision42.some(q=>{const dx=x-bear.center[0],dz=z-bear.center[1],a=Math.cos(bear.rotation)*dx-Math.sin(bear.rotation)*dz,b=Math.sin(bear.rotation)*dx+Math.cos(bear.rotation)*dz;return ((a-q[0])/(q[2]+r))**2+((b-q[1])/(q[3]+r))**2<1;}):Math.hypot(x-bear.center[0],z-bear.center[1])<r+2.8))return true;for(const c of (feet<(nav.outdoor?.lawn?.base||0)+(nav.outdoor?.lawn?.rise||0)?nav.outdoor?.lawn?.columns15||[]:[]))if(Math.abs(x-c[0])<r+.55&&Math.abs(z-c[1])<r+.55)return true;for(const f of nav.gate?.wallSegments||[])if(segment(x,z,f.a,f.b).d<r+f.r)return true;for(const p of nav.gate?.solidPolygons||[]){if(inside(x,z,p))return true;for(let i=0;i<p.length;i++)if(segment(x,z,p[i],p[(i+1)%p.length]).d<r)return true;}for(const f of nav.outdoor?.fences||[])if(segment(x,z,f.a,f.b).d<r+.04)return true;for(const f of nav.facilities||[])if(f.kind==='pond'){if(inside(x,z,f.outer))return true;for(let i=0;i<f.outer.length;i++)if(segment(x,z,f.outer[i],f.outer[(i+1)%f.outer.length]).d<r)return true;}if(nav.gate){const [gx,gz]=nav.gate.center,dx=x-gx,dz=z-gz,lx=Math.cos(.105)*dx+Math.sin(.105)*dz,lz=-Math.sin(.105)*dx+Math.cos(.105)*dz;const gs=nav.gate.modelScale||1;// Ground walker clearance is derived from the lower diagonal edges (1.79 m avatar).
const gateX=-lx,gateZ=-lz,clearY=1.79/gs,inner=8.1*(7.45-clearY)/7.3;
if(Math.abs(gateZ)<1.07*gs+r&&((gateX>-9.6*gs-r&&gateX<-inner*gs+r)||(gateX>inner*gs-r&&gateX<9.55*gs+r)))return true;
for(const side of [-1,1])for(const bx of [-1.5,1.5])for(const bz of [-1.9,1.9])if(Math.hypot(gateX-(side*8.9+bx)*gs,gateZ-bz*gs)<r+.23*gs)return true;}for(const i of bgrid.get(key(x,z))||[]){const b=data.buildings[i];if(b.library17||b.landmark30)continue;if(tunnel80.passable(b,x,z,r,feet))continue;if(b.walkableRoof15&&feet>=b.walkableRoof15-.25)continue;for(const outline of b.collisionPolygons||[b.collisionOutline||b.p]){if(inside(x,z,outline)&&!(b.holes||[]).some(h=>inside(x,z,h)))return true;for(const p of [outline,...b.holes||[]])for(let j=0;j<p.length;j++)if(segment(x,z,p[j],p[(j+1)%p.length]).d<r)return true}}return false}
function rawTerrain32(x,z){for(const s of groundGrid32.get(key(x,z))||[])if(inside(x,z,s.outer)&&!(s.holes||[]).some(h=>inside(x,z,h))){if(!s.heightProfile)return s.groundY;let best=null;for(let i=1;i<s.heightProfile.length;i++){const a=s.heightProfile[i-1],b=s.heightProfile[i],q=segment(x,z,a,b);if(!best||q.d<best.d)best={d:q.d,y:a[2]+(b[2]-a[2])*q.t};}return best.y;}const q=lawnLocal(x,z);if(q?.l.adminJoin20&&Math.abs(q.u)<49&&Math.abs(q.v)<44)return q.l.base;const n=nav.terrain.n,h=nav.terrain.values,u=Math.max(0,Math.min(n-1.000001,(x-xmin)/(xmax-xmin)*(n-1))),v=Math.max(0,Math.min(n-1.000001,(z-zmin)/(zmax-zmin)*(n-1))),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,A=h[j*n+i],B=h[j*n+i+1],C=h[(j+1)*n+i],D=h[(j+1)*n+i+1];return a+b<=1?A+a*(B-A)+b*(C-A):D+(1-a)*(C-D)+(1-b)*(B-D)}
// BUILD32: road grade and shoulder share the rendered terrain, never an overlay.

function terrainBase32(x,z){let y=rawTerrain32(x,z),sum=0,weight=0,strong=0;for(const g of gradeGrid32.get(key(x,z))||[]){let near=null;for(let i=1;i<g.profile.length;i++){const a=g.profile[i-1],b=g.profile[i],q=segment(x,z,a,b);if(!near||q.d<near.d)near={d:q.d,y:a[2]+q.t*(b[2]-a[2])};}const t=Math.max(0,Math.min(1,(near.d-g.halfWidth)/g.shoulder)),w=1-t*t*(3-2*t);sum+=w*near.y;weight+=w;strong=Math.max(strong,w);}return weight?y*(1-strong)+sum/weight*strong:y;}
function terrainOriginal78(x,z){if(nav.humanities45){const h=(typeof require==='function'?require('./humanities45.js'):globalThis.Humanities45).height(nav,x,z);if(h!==null)return h;}if(nav.finish43){const h=(typeof require==='function'?require('./finish43.js'):globalThis.Finish43).height(nav,x,z);if(h!==null)return h;}if(nav.library17?.acro39){const q=(typeof require==='function'?require('./acro39.js'):globalThis.Acro39).ground(nav.library17,x,z);if(q!==null)return q;}const y=ringGrade33.apply(x,z,terrainBase32(x,z));if(!nav.library17?.revision37)return y;const lib=(typeof require==='function'?require('./library37.js'):globalThis.Library37);const result=lib.meshHeight(nav.library17,x,z,lib.groundHeight(nav.library17,x,z,y));return nav.library17.revision38?(typeof require==='function'?require('./library38.js'):globalThis.Library38).ground(nav.library17,x,z,result):result;}
// Only the upper cultural-centre apron was welded. Keep other levels and stairs.
function apronHeight135(x,z,ground){
 const patch=nav.courtApron135;
 if(!patch||x<patch.bounds[0]||z<patch.bounds[1]||x>patch.bounds[2]||z>patch.bounds[3])return ground;
 for(const [a,b,c] of patch.faces){
  const bx=b[0]-a[0],bz=b[1]-a[1],cx=c[0]-a[0],cz=c[1]-a[1];
  const det=bx*cz-bz*cx,u=((x-a[0])*cz-(z-a[1])*cx)/det,v=(bx*(z-a[1])-bz*(x-a[0]))/det;
  if(u<-.00001||v<-.00001||u+v>1.00001)continue;
  const old=a[3]+u*(b[3]-a[3])+v*(c[3]-a[3]);
  const height=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);
  if(ground>=old-.035&&ground<=height+.005)return Math.max(ground,height);
 }
 return ground;
}
function terrain(x,z){const repair=(typeof require==='function'?require('./repair85.js'):globalThis.Repair85).height(x,z);if(repair!==null)return repair;const y=apronHeight135(x,z,terrainOriginal78(x,z));return nav.arts78?(typeof require==='function'?require('./arts78.js'):globalThis.Arts78).height(x,z,y):y;}
function roadAt(x,z){let best=null;for(const i of rgrid.get(key(x,z))||[]){const [a,b]=E[i],s=segment(x,z,P[a],P[b]);if(!best||s.d<best.d){best={...s,height:P[a][2]*(1-s.t)+P[b][2]*s.t,edge:i}}}return best}
function eastFlightTop(l,u,v){
 const landing=l.cultureLanding;
 if(landing&&u<=landing.endU&&v>=landing.minV&&v<=landing.maxV)return landing.y;
 return l.base+l.rise*Math.max(1,Math.ceil((59-u)*2.4))/24;
}
function height(x,z){if(raised76&&x>343&&x<399&&z>171&&z<219)return dining147.grade(x,z,terrain(x,z));
if(raised76){const h=dining147.floor(x,z);if(h!==null)return Math.max(h,terrain(x,z))}if(nav.pungsan48){const h=(typeof require==='function'?require('./pungsan48.js'):globalThis.Pungsan48).floor(nav.pungsan48,x,z);if(h!==null)return h;}if(nav.library17){const h=libraryFloor17(x,z);if(h!==null){const main=data.buildings.find(b=>b.id==='148286730');if(!inside(x,z,main.p))return h;}}const lh=libraryFloor(x,z);if(lh!==null&&!inside(x,z,nav.library15.roof))return lh;const p=nav.pungsan13;if(p&&!nav.pungsan48){const dx=x-p.center[0],dz=z-p.center[1],f=p.front,a=-f[1]*dx+f[0]*dz,d=f[0]*dx+f[1]*dz-(p.seatOffset14||0),r=Math.hypot(a,d),theta=Math.abs(Math.atan2(a,d)),k=Math.floor((r-p.innerRadius)/p.tread);if(k>=0&&k<p.tiers&&theta<(k<9?1.36:1.18))return terrain(...p.center)+(k+1)*p.rise;}const l=nav.outdoor?.lawn;if(l){const dx=x-l.center[0],dz=z-l.center[1],u=dx*l.u[0]+dz*l.u[1],v=dx*l.v[0]+dz*l.v[1];if(Math.abs(u)<12&&v>44&&v<=64)return l.base+l.rise+1.8*(64-v)/20;if(Math.abs(u)<12&&v>34&&v<=44)return l.base+l.rise+1.8*Math.ceil((v-34)*2.4)/24;if(Math.abs(u)<=59&&Math.abs(v)<=44){if(l.adminJoin20&&v>34&&Math.abs(u)>=12)return l.base+l.rise;let t=1;if(u>49)t=(59-u)/10;else if(u< -49)t=(59+u)/10;else if(v>34&&Math.abs(u)<12)t=(44-v)/10;const tread=l.base+l.rise*Math.min(24,Math.max(1,Math.ceil(t*24)))/24;
 // The culture-side flight enters the rising forecourt. Where paving covers a
 // tread the visible paving supports the walker. The deck still has two levels.
 if(u<=49||v>34)return tread;
 return Math.max(eastFlightTop(l,u,v),terrain(x,z));}}return terrain(x,z)}
function lawnLocal(x,z){const l=nav.outdoor?.lawn;if(!l)return null;const dx=x-l.center[0],dz=z-l.center[1];return{l,u:dx*l.u[0]+dz*l.u[1],v:dx*l.v[0]+dz*l.v[1]}}
function libraryFloor(x,z){const l=nav.library15;if(!l)return null;const dx=x-l.origin[0],dz=z-l.origin[1],a=dx*l.u[0]+dz*l.u[1],d=dx*l.v[0]+dz*l.v[1];if(l.stairs.some(q=>a>=q&&a<=q+l.width)&&d>=l.end&&d<=l.start)return l.base+l.rise*Math.ceil((l.start-d)/(l.start-l.end)*110)/110;if(inside(x,z,l.roof)||a>=7&&a<=127&&d>=0&&d<=10)return l.base+l.rise;return null;}
function floorAt(x,z,feet=Infinity){for(const f of localFloors145.values()){const h=f(x,z,feet);if(Number.isFinite(h))return h}if(nav.humanities45){const h=(typeof require==='function'?require('./humanities45.js'):globalThis.Humanities45).height(nav,x,z);if(h!==null)return h;}if(nav.landmark44){const h=(typeof require==='function'?require('./landmark44.js'):globalThis.Landmark44).deck(nav.landmark44,x,z);if(h!==null)return h;}if(nav.finish43){const h=(typeof require==='function'?require('./finish43.js'):globalThis.Finish43).height(nav,x,z);if(h!==null)return h;}if(nav.landmarks30){const h=Library17.floor(landmarkLocal(x,z),x,z,feet);if(h!==null)return h;}if(nav.library17){const h=libraryFloor17(x,z,feet);if(h!==null)return h;if(Number.isFinite(feet)&&libraryFloor17(x,z)!==null)return terrain(x,z);}const pond=(nav.facilities||[]).find(f=>f.id==='jahayon');if(pond&&!nav.landmark44){const ps=pond.outer,c=ps.reduce((a,q)=>[a[0]+q[0]/ps.length,a[1]+q[1]/ps.length],[0,0]);for(const i of[0,3,4]){const a=ps[i],b=ps[(i+1)%ps.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);let nx=-dz/len,nz=dx/len;if((a[0]-c[0])*nx+(a[1]-c[1])*nz<0){nx=-nx;nz=-nz}const along=((x-a[0])*dx+(z-a[1])*dz)/len,out=(x-a[0])*nx+(z-a[1])*nz;if(along>=-.5&&along<=len+.5&&out>=.2&&out<=3.2)return terrain(x,z)+.12;}}const lh=libraryFloor(x,z);if(lh!==null&&lh<=feet+.26)return lh;const q=lawnLocal(x,z),h=height(x,z);if(q&&q.l.deck15&&Math.abs(q.u)<=49&&Math.abs(q.v)<=44&&!(q.v>34&&Math.abs(q.u)<12)&&feet<h-.30)return terrain(x,z);return h;}
// Ground graph points through the parking level share X/Z with the upper lawn.
function walkRoutePoint(point,previous){
 // Road graph points on the west edge of 301 can sit just inside the driving lane.
 // Lead pedestrians along the paved 13 m strip outside the side-entry parapet.
 const [x,z,y]=point;
 if(z>=-1076&&z<=-1057&&x>=6.3&&x<=7.8&&Math.abs(y-nav.engineering35?.ground)<.3){
  const weight=Math.min(1,(z+1076)/3,(-1057-z)/3);
  return [x+(7.15-x)*weight,z,y];
 }
 return previous?lawnRoutePoint(point,previous):point;
}
function lawnRoutePoint(point,previous){
 const [x,z]=point,q=lawnLocal(x,z);
 if(!q||Math.abs(q.u)>59||Math.abs(q.v)>44)return point;
 const before=lawnLocal(previous[0],previous[1]);
 const enteredFromTreads=Math.abs(before.u)>49&&Math.abs(before.v)<=44;
 const feet=enteredFromTreads?Infinity:previous[2];
 return [x,z,floorAt(x,z,feet)];
}
function ceilingAt(x,z,feet){let ceiling=nav.landmark44?(typeof require==='function'?require('./landmark44.js'):globalThis.Landmark44).ceiling(nav.landmark44,x,z):Infinity;if(nav.arts78&&x>48&&x<83&&z>321&&z<358)ceiling=Math.min(ceiling,(typeof require==='function'?require('./arts78.js'):globalThis.Arts78).ceiling147?.(x,z,feet)??Infinity);ceiling=Math.min(ceiling,tunnel80.ceiling(tunnelBuilding80,x,z,feet));for(const q of landmarkSolids.get(key(x,z))||[])if(inside(x,z,q.p)&&!(q.holes||[]).some(p=>inside(x,z,p))&&q.lo>feet+.1)ceiling=Math.min(ceiling,q.lo);for(const q of nav.library17?.volumes||[])if(inside(x,z,q.p)&&nav.library17.base+q.lo>feet+.1)ceiling=Math.min(ceiling,nav.library17.base+q.lo);const q=lawnLocal(x,z);if(q&&q.l.deck15&&Math.abs(q.u)<49&&Math.abs(q.v)<44&&!(q.v>34&&Math.abs(q.u)<12)&&feet<q.l.base+q.l.rise-.55)return q.l.base+q.l.rise-.55;return ceiling;}
function outdoorPassable(a,b){if(!nav.outdoor)return true;const l=nav.outdoor.lawn;const nearLawn=l&&segment(l.center[0],l.center[1],a,b).d<80;const minX=Math.min(a[0],b[0]),maxX=Math.max(a[0],b[0]),minZ=Math.min(a[1],b[1]),maxZ=Math.max(a[1],b[1]);const nearFence=outdoorFences93.some(f=>f.a[0]+f.reach>=minX&&f.a[0]-f.reach<=maxX&&f.a[1]+f.reach>=minZ&&f.a[1]-f.reach<=maxZ&&segment(f.a[0],f.a[1],a,b).d<f.reach);if(!nearLawn&&!nearFence)return true;
if(nearLawn && Number.isFinite(a[2]) && Number.isFinite(b[2])){
 const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5)||1;
 for(let j=0;j<=n;j++){
  const t=j/n,q=lawnLocal(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);
  if(inParking145(q,.42,a[2]+(b[2]-a[2])*t))return false;
 }
}
const fences=outdoorFences93.filter(f=>f.maxX+.5>=minX&&f.minX-.5<=maxX&&f.maxZ+.5>=minZ&&f.minZ-.5<=maxZ);const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.12);let old=height(...a);for(let i=0;i<=n;i++){const t=n?i/n:0,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=height(x,z);if(Math.abs(y-old)>.26)return false;for(const f of fences)if(segment(x,z,f.a,f.b).d<.5)return false;old=y;}return true;}
function gatePassable(a,b){if(!nav.gate?.plaza12||segment(...nav.gate.center,a,b).d>100)return true;const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.3);for(let i=0;i<=n;i++){const t=n?i/n:0;if(blocked(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.5))return false;}return true;}
function clearLine(a,b){if(!outdoorPassable(a,b))return false;const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.35);for(let i=0;i<=n;i++){const f=n?i/n:0;if(blocked(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,.6))return false}return true}
function move(state,dx,dz){const distance=Math.hypot(dx,dz),steps=Math.max(1,Math.ceil(distance/.15));let x=state.x,z=state.z,feet=state.y==null?floorAt(x,z):state.y-.95;for(let i=0;i<steps;i++){const ax=dx/steps,az=dz/steps;let moved=false;for(const [sx,sz]of [[ax,az],[ax,0],[0,az]]){if(!sx&&!sz)continue;const nx=x+sx,nz=z+sz,nextFloor=floorAt(nx,nz,feet);if(nx<xmin+1||nx>xmax-1||nz<zmin+1||nz>zmax-1||blocked(nx,nz,radius,feet,x,z)||(!state.airborne&&Math.abs(nextFloor-feet)>.26))continue;x=nx;z=nz;if(!state.airborne)feet=nextFloor;moved=true;break}if(!moved)break}return{x,z,y:feet+.95,distance:Math.hypot(x-state.x,z-state.z)}}
function nearest(x,z,check=false){let candidates=P.map((p,i)=>[Math.hypot(p[0]-x,p[1]-z),i]).filter(q=>adj[q[1]].length>0&&!nav.navigation77.excludedNearest.includes(q[1])).sort((a,b)=>a[0]-b[0]);for(const[d,i]of candidates.slice(0,100))if(!check||(d<.1&&!blocked(x,z))||clearLine([x,z],P[i]))return i;return null}
// A connection can lower road-weighted cost while lengthening the walk.
 // In that case retain the original route, respecting any blocked segments.
 function path(start,end,excluded){
  const best=searchPath(start,end,excluded);
  if(!best||!best.nodes.some((a,i,n)=>i&&joins148.has(Math.min(a,n[i-1])+':'+Math.max(a,n[i-1]))))return choose147(best,start,end,excluded);
  // Preserve the previous route when road weights favour a longer walk.
  const skip=excluded?.size?new Set([...joins148,...excluded]):joins148;
  const previous=choose147(searchPath(start,end,skip),start,end,skip);
  const next=choose147(best,start,end,excluded);
  return previous&&previous.distance<=next.distance?previous:next;
 }
 function choose147(best,start,end,excluded){
  if(!best||!best.nodes.some((a,i,n)=>i&&joins147.has(Math.min(a,n[i-1])+':'+Math.max(a,n[i-1]))))return best;
  const without=excluded?.size?new Set([...joins147,...excluded]):joins147;
  const original=searchPath(start,end,without);
  let route=original&&original.distance<best.distance?original:best;
  // The long forest trail can win on road weights alone. Compare the
  // previous campus route as well, retaining all other short connections.
  const forest=nav.passages147?.[7439];
  if(forest&&best.nodes.includes(7439)&&best.nodes.includes(7440)){
   const skip=new Set(excluded);
   skip.add('7439:'+forest[0]);
   const alternative=searchPath(start,end,skip);
   if(alternative&&alternative.distance<route.distance)route=alternative;
  }
  return route;
 }
 function searchPath(start,end,excluded){if(start==null||end==null)return null;const dist=new Float64Array(P.length);dist.fill(Infinity);dist[start]=0;const prev=new Int32Array(P.length);prev.fill(-1);const heap=new Heap();heap.push([0,start]);while(heap.length){const [cost,a]=heap.pop();if(cost>dist[a])continue;if(a===end)break;for(const[b,len,weighted]of adj[a]){if(excluded?.size&&excluded.has(Math.min(a,b)+':'+Math.max(a,b)))continue;const next=cost+(weighted??len);if(next<dist[b]){dist[b]=next;prev[b]=a;heap.push([next,b]);}}}if(!Number.isFinite(dist[end]))return null;const nodes=[];for(let i=end;i!==-1;i=prev[i]){nodes.push(i);if(i===start)break}nodes.reverse();let distance=0;for(let i=1;i<nodes.length;i++)distance+=Math.hypot(P[nodes[i]][0]-P[nodes[i-1]][0],P[nodes[i]][1]-P[nodes[i-1]][1]);return {nodes,distance,cost:dist[end]}}
// A nearby path can belong to an isolated part of the walk graph, e.g. on the lawn.
function canWalkTo(start,point){
 const landing=move({x:start[0],z:start[1],y:start[2]+.95},point[0]-start[0],point[1]-start[1]);
 return Math.hypot(landing.x-point[0],landing.z-point[1])<.07&&Math.abs(landing.y-.95-point[2])<.3;
}
// Start at the pedestrian arch when leaving the photo plaza for campus.
// The nearest vertex is behind the player and favours the outer access road.
// Keep the usual route for repairs, nearby stops and significant detours.
function plazaDeparture(start,end,usual){
 const gate=nav.gate,entry=nav.anchors?.gate,portal=P[entry];
 if(!portal||!gate?.plaza12||!adj[entry]?.length||usual.nodes[0]===entry)return usual;
 const [gx,gz]=gate.center,[x,z,y]=start,dx=x-gx,dz=z-gz;
 const angle=gate.plaza12.angle,c=Math.cos(angle),s=Math.sin(angle);
 const depth=([u,v])=>(v-gz)*c-(u-gx)*s;
 if(Math.abs(dx*c+dz*s)>gate.width/2||depth(start)<-gate.width||depth(start)>=depth(portal)||
    depth(P[end])<=gate.width||Math.abs(y-portal[2])>.3)return usual;
 const via=path(entry,end);
 if(!via||via.nodes.length<2||depth(P[via.nodes[1]])<=depth(portal))return usual;
 const length=route=>{
  const p=P[route.nodes[0]];
  return route.distance+Math.hypot(x-p[0],z-p[1]);
 };
 const baseline=length(usual);
 if(length(via)>baseline+Math.min(gate.width,baseline*.05))return usual;
 return clearLine(start,portal)&&canWalkTo(start,portal)?via:usual;
}
function pathFromPosition(start,end,excluded){
 if(end==null||!adj[end])return null;
 const [x,z,feet]=start;
 // Only leave via this spur when actually standing at the student hall door.
 const entry=nav.studentEntrance151?.node,landing=P[entry];
 if(landing&&Math.abs(feet-landing[2])<.3&&Math.hypot(x-landing[0],z-landing[1])<2&&canWalkTo(start,landing)){
  const down=path(entry,end,excluded);
  if(down)return down;
 }
 const nearestNode=nearest(x,z,true)??nearest(x,z);
 const usual=path(nearestNode,end,excluded);
 if(usual&&(Math.abs(P[nearestNode][2]-feet)<.65||canWalkTo(start,lawnRoutePoint(P[nearestNode],start))))
  return excluded?.size?usual:plazaDeparture(start,end,usual);

 // Only try nearby entries that belong to the destination's connected roads.
 const visited=new Uint8Array(P.length),queue=[end],candidates=[];
 visited[end]=1;
 for(let head=0;head<queue.length;head++){
  const node=queue[head],point=P[node];
  const distance=Math.hypot(point[0]-x,point[1]-z);
  if(distance<=24&&!nav.navigation77.excludedNearest.includes(node))candidates.push({node,distance});
  for(const [next] of adj[node]){
   if(visited[next]||excluded?.size&&excluded.has(Math.min(node,next)+':'+Math.max(node,next)))continue;
   visited[next]=1;queue.push(next);
  }
 }
 candidates.sort((a,b)=>a.distance-b.distance);
 for(const {node} of candidates){
  const point=P[node];
  if(canWalkTo(start,lawnRoutePoint(point,start)))return path(node,end,excluded);
 }
 return null;
}
connectStops150(nav,adj,floorAt,canWalkTo);
connectStudent151(nav,adj,floorAt,canWalkTo);
return {registerLocalFloor:(id,f)=>{localFloors145.set(id,f);return()=>{if(localFloors145.get(id)===f)localFloors145.delete(id)}},registerLocalBlocker:(id,test)=>{localBlockers107.set(id,test);return()=>localBlockers107.delete(id)},routing74,height,floorAt,lawnRoutePoint,walkRoutePoint,ceilingAt,terrain,roadAt,blocked,move,canWalkTo,nearest,path,pathFromPosition,clearLine,points:P,edges:E,adj};}
function velocity(x,z,yaw,multiplier=1,sprint=false){const len=Math.max(1,Math.hypot(x,z)),speed=12*Math.max(.5,Math.min(5,multiplier))*(sprint?1.75:1);return {dx:(Math.cos(yaw)*x+Math.sin(yaw)*z)/len*speed,dz:(-Math.sin(yaw)*x+Math.cos(yaw)*z)/len*speed,speed}}
return{create,segment,inside,velocity,passages148,passages147};});
