/* Explicitly approved named spaces; local surfaces and fittings, never inferred labels. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Plazas72=api;})(this,()=>{
 const places=[
 {id:'place-acro',name:'아크로폴리스',point:[-35.28,97.43],rect:[-43,90,-29,105]},
 {id:'place-abang',name:'아방궁',point:[41,174],rect:[30,166,46,181]},
 {id:'place-red',name:'붉은광장',point:[-80,-350],rect:[-101,-376,-43,-317],polygon:[[-101, -322], [-59, -317], [-54, -360], [-43, -363], [-44, -371], [-84, -376], [-95, -374], [-100, -345]]},
 {id:'place-liberation',name:'해방터',point:[138,141],rect:[109,115,169,166],polygon:[[109, 166], [128, 163], [143, 161], [157.5, 140], [169, 141.5], [158, 124], [151, 115], [128, 129], [112, 139], [109, 149]]},
 {id:'place-justice',name:'정의의광장',point:[-13,358],rect:[-50,315,18,390],polygon:[[-49.887, 335.823], [-41.098, 344.248], [5.943, 389.684], [17.029, 389.383], [-1.448, 372.834], [1.049, 370.928], [3.247, 369.022], [6.143, 365.211], [6.642, 360.998], [5.644, 357.187], [2.348, 352.473], [-1.847, 350.567], [-33.308, 320.778], [-38.501, 315.763], [-44.5, 322]]}];
 const poly=r=>[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];
 const posts=[[32,168],[38,168],[32,172],[38,172]],benches=[{id:'abang',x:34.9,z:170,w:3,d:.65}];

 // Reuse the modelled cultural-centre stair rather than crossing its solid flank.
 // The intermediate turns stay on the plaza paving at walking height; survey
 // line endpoints under the stairs or roof remain in the source OSM.
 function connectCivicApproaches(nav){
   const road=(id,x)=>nav.roads.find(r=>r.id===id&&(x==null||Math.abs(r.p[0][0]-x)<.01));
   const setRoute=(r,points)=>{if(!r)return;r.p=points.map(p=>p.slice(0,2));r.startFeet=points[0][2];r.endFeet=points.at(-1)[2];};
   const civic=road('167983988'),side=road('1544364829');
   const stair=nav.civic42?.routes.find(r=>r.road==='ST0');
   if(!civic||!side||!stair)return;
   const c0=[...stair.coords[0],stair.startFeet],landing=[...stair.coords.at(-1),stair.endFeet];
   const forecourt=[c0,[-96,217.6,92.95926],[-83.2,211.2,92.05377],[-70.4,198.4,92.17539],
     [-60,196,92.95506],[-44.8,201.6,91.67848],[-32,211.2,90.46063],[-19.2,217.6,89.92060],
     [-6.4,224,88.95922],[6.4,233.6,88.85981],nav.points[1112]];
   const sideApproach=[nav.points[12272],[-112,233.6,92.95926],c0,landing];
   setRoute(civic,forecourt);setRoute(side,sideApproach);
   const point=p=>nav.points.push(p.slice())-1;
   const route=forecourt.slice(0,-1).map(point).concat(1112);
   const flank=[12272,point(sideApproach[1]),route[0],point(landing)];
   // Only edges failing a two-way walk on the original approach are retired;
   // branch vertices and other incident edges still serve adjoining footways.
   const retired=new Set();
   const key=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
   const retireChain=chain=>{for(let i=1;i<chain.length;i++)retired.add(key(chain[i-1],chain[i]));};
   retireChain([1078,14793,14794,14795]);
   retireChain([14804,14805,14806,14807,14808,14809,14810]);
   retireChain([14815,14816,14817,14818,14819,14820,14821,14822,14823,14824,14825,14826]);
   retireChain([12273,12277,12276]);retireChain([1712,1713]);
   nav.edges=nav.edges.filter(([a,b])=>!retired.has(key(a,b)));
   const join=chain=>{for(let i=1;i<chain.length;i++)nav.edges.push([chain[i-1],chain[i]]);};
   join(route);join(flank);
   // Public paths joining these aprons at existing junctions; both directions
   // were walked to verify the small connectors remain on their respective levels.
   for(const [i,existing] of [[1,14795],[2,14800],[4,14812],[6,14826],[7,14828],[8,14833]])join([route[i],existing]);
   const passage=road('167984620',-47.935);
   // Leave body-width clearance at the exit of the administration passage.
   // This threshold point terminates only this spur.
   const threshold=nav.points[1116],towards=nav.points[1117];
   const inset=.55/Math.hypot(towards[0]-threshold[0],towards[1]-threshold[1]);
   nav.points[1116]=threshold.map((v,i)=>v+(towards[i]-v)*inset);
   setRoute(passage,[nav.points[1116],towards,nav.points[1118]]);
   const audience=road('193893596');
   // The canopy end is shared with an unrelated survey way. Use its dedicated
   // walkable arrival, leaving the shared vertex and the canopy itself in place.
   if(audience){const stop=nav.points[nav.anchors['193893586']];setRoute(audience,[stop,nav.points[1717],nav.points[1719]]);}
   const law=road('456523970');
   if(law)setRoute(law,[nav.points[5323],nav.points[15038],nav.points[15045],nav.points[15049],nav.points[1158]]);
 }
 // Route on the two existing stair flights. The historical survey centreline cuts
 // their side guards. The 3D stairs and their end landings are the height source.
 function connectForecourt(nav) {
   const lib=nav.library17;
   if(!lib?.routes||nav.forecourt132)return;
   const links=[
     {name:'main-front-49', lower:9427, upper:1217, chain:[9427,1226,1225,1224,1223,1222,1221,1220,1219,1218,1217]},
     {name:'main-front-82', lower:15356, upper:1240, chain:[15356,1248,14920,14919,14918,14917,14916,14915,14914,14913,14912,14911,14910,14909,1240]},
   ];
   const key=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);
   const removed=new Set();
   for(const {name,chain,lower,upper} of links){
     const route=lib.routes[name];
     if(!route)continue;
     for(let i=1;i<chain.length;i++)removed.add(key(chain[i-1],chain[i]));
     let last=lower;
     for(const [a,d,h] of route){
       const id=nav.points.push([lib.origin[0]+lib.u[0]*a+lib.v[0]*d, lib.origin[1]+lib.u[1]*a+lib.v[1]*d, lib.base+h])-1;
       nav.edges.push([last,id]);last=id;
     }
     nav.edges.push([last,upper]);
   }
   nav.edges=nav.edges.filter(([a,b])=>!removed.has(key(a,b)));
   // Both street approaches meet on the north side of the culture-hall corner.
   // The former shared endpoint lay in its stair rail.
   const corner=nav.points[1158];
   if(corner&&Math.hypot(corner[0]+39.1522,corner[1]-277.9587)<.05)nav.points[1158]=[corner[0],corner[1]+2,corner[2]];
   // Only the topographic patch east of the administration building owns these
   // single-level footways. Old graph heights predate the authored ground.
   if(nav.humanities45){
     const model=typeof require==='function'?require('./humanities45.js'):globalThis.Humanities45;
     for(const p of nav.points){
       if(p[0]<-43||p[0]>28||p[1]<103||p[1]>151)continue;
       const height=model.height(nav,p[0],p[1]);
       if(height!=null)p[2]=height;
     }
   }
   connectCivicApproaches(nav);
   nav.forecourt132=true;
 }
 function prepare(nav){connectForecourt(nav);const q=nav.points[5234];if(q&&Math.abs(q[0]+17.616)<.01&&Math.abs(q[1]-351.578)<.01){nav.points[5234]=[-14.5,349,q[2]];}nav.plazas72={posts,benches,bell:[-19,352,2.775]};}
 function blocked(s,x,z,r){return s.posts.some(p=>Math.abs(x-p[0])<r+.23&&Math.abs(z-p[1])<r+.23)||s.benches.some(p=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r)||Math.hypot(x-s.bell[0],z-s.bell[1])<s.bell[2]+r;}
 function register(data,nav,policy,world){for(const q of places){if(data.buildings.some(b=>b.id===q.id)||policy.approvedLabels.some(p=>p.id===q.id))throw Error('Duplicate plaza ID '+q.id);const anchor=q.id==='place-acro'&&nav.forecourt132?15356:world.nearest(...q.point,true);if(anchor===null)throw Error('No existing approach '+q.id);nav.anchors[q.id]=anchor;data.buildings.push({id:q.id,name:q.name,p:q.polygon||poly(q.rect),h:0,landmarkOnly:true,facility:true,plaza72:true,center:q.point});policy.approvedLabels.push({id:q.id,name:q.name,number:'',displayName:q.name,category:'광장',zone:'',aliases:[],change:'승인 등록',note:'인접 건물·기존 보행면에 대응한 명칭 위치; 경계는 실측 아님'});}}
 const regions=[{r:[34,166,46,179],kind:'plazaAbang72',id:'place-abang',only:['path','plaza','finishStone45']}];
 // Convex triangle clipping interpolates original XYZ, so every split retains the source plane.
 function clip(p,axis,v,positive){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=(a[axis]-v)*(positive?1:-1),db=(b[axis]-v)*(positive?1:-1);if(da>=-1e-9)out.push(a);if((da>1e-9&&db< -1e-9)||(da< -1e-9&&db>1e-9)){const t=da/(da-db);out.push(a.map((x,j)=>x+(b[j]-x)*t));}}return out;}
 function split(p,r){let inside=p,out=[];for(const[a,v,s]of[[0,r[0],true],[0,r[2],false],[2,r[1],true],[2,r[3],false]]){if(inside.length<3)break;const no=clip(inside,a,v,!s);if(no.length>=3)out.push(no);inside=clip(inside,a,v,s);}return{inside,out};}
 function partition(pos,indices,kind){const xs=[],zs=[];for(let i=0;i<pos.length;i+=3){xs.push(pos[i]);zs.push(pos[i+2]);}const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],overlap=r=>bounds[0]<r[2]&&bounds[2]>r[0]&&bounds[1]<r[3]&&bounds[3]>r[1];const rs=regions.filter(q=>overlap(q.r)&&(!q.only||q.only.includes(kind)));const labelAreas=places.filter(q=>q.id!=='place-liberation'&&q.id!=='place-justice'&&q.id!=='place-red'&&overlap(q.rect));if(!rs.length&&!labelAreas.length)return[{pos,indices,kind}];const groups=new Map(),put=(p,k,id)=>{if(p.length<3)return;const key=k+'|'+(id||''),g=groups.get(key)||{pos:[],indices:[],kind:k,labelSurfaceId49:id};groups.set(key,g);const off=g.pos.length/3;g.pos.push(...p.flat());for(let j=1;j<p.length-1;j++)g.indices.push(off,off+j,off+j+1);};
 for(let i=0;i<indices.length;i+=3){let fragments=[{p:Array.from(indices.slice(i,i+3),j=>Array.from(pos.slice(j*3,j*3+3))),k:kind,id:null}];for(const q of rs){const next=[];for(const f of fragments){const s=split(f.p,q.r);for(const p of s.out)next.push({...f,p});if(s.inside.length<3)continue;let inner=[s.inside];for(const h of q.holes||[]){const remain=[];for(const p of inner){const a=split(p,h);if(a.inside.length>=3)next.push({...f,p:a.inside,k:'planting'});remain.push(...a.out);}inner=remain;}for(const p of inner)next.push({p,k:q.kind,id:q.id});}fragments=next;}
 for(const q of labelAreas){const next=[];for(const f of fragments){if(f.id){next.push(f);continue;}const s=split(f.p,q.rect);next.push(...s.out.map(p=>({...f,p})));if(s.inside.length>=3)next.push({...f,p:s.inside,id:q.id});}fragments=next;}
 for(const f of fragments)put(f.p,f.k,f.id);}
 return [...groups.values()].filter(g=>g.indices.length);}
 function uv(kind,x,z){return kind==='plazaLiberation72'?[(x-130)/11,(z-145)/14]:[x/4,z/4];}
 function materials(B,scene){const result={};for(const [k,color]of Object.entries({plazaAbang72:'#c7c4b3',plazaWood72:'#947359',plazaLiberation72:'#bfc1b8',plazaStone72:'#c8c9be'})){const m=new B.StandardMaterial(k,scene),t=new B.DynamicTexture(k+'-texture',512,scene,true),c=t.getContext();c.fillStyle=color;c.fillRect(0,0,512,512);c.strokeStyle='rgba(70,65,53,.18)';c.lineWidth=1;
 if(k==='plazaWood72'){for(let y=0;y<=512;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(512,y);c.stroke();for(let j=1;j<4;j++){c.strokeStyle='rgba(230,209,174,.10)';c.beginPath();c.moveTo(0,y+j*4);c.lineTo(512,y+j*4+1);c.stroke();}c.strokeStyle='rgba(70,65,53,.18)';}for(let y=0;y<512;y+=24){const x=(y/24%2)*256;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+24);c.stroke();}}
 else if(k==='plazaAbang72'){for(let y=-1;y<7;y++)for(let x=-1;x<7;x++){const px=x*88+(y%2)*44,py=y*83;c.beginPath();c.moveTo(px+2,py+8);c.lineTo(px+65,py+1);c.lineTo(px+85,py+48);c.lineTo(px+59,py+80);c.lineTo(px+3,py+70);c.closePath();c.stroke();}}
 else{if(k==='plazaLiberation72'){c.fillStyle='#ad9790';c.fillRect(60,60,392,392);c.fillStyle='#bfc1b8';c.fillRect(82,82,348,348);}c.strokeStyle='rgba(80,84,78,.13)';for(let x=0;x<512;x+=32)for(let y=0;y<512;y+=32)c.strokeRect(x,y,32,32);}
 t.update();t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=8;m.diffuseTexture=t;m.specularColor=B.Color3.Black();m.metadata={facade53:true};result[k]=m;}return result;}
 function build(B,scene,world){const mats={},groups={};function mat(k){if(mats[k])return mats[k];const m=new B.StandardMaterial('plaza72-'+k,scene);m.diffuseColor=B.Color3.FromHexString({brick:'#a97554',timber:'#69543d',seat:'#a18761',steel:'#485354',leaf:'#788b52',stone:'#c4c5b9',bronze:'#72766a'}[k]);m.specularColor=B.Color3.FromHexString('#121512');m.metadata={facade53:true};if(k==='brick'){const t=new B.DynamicTexture('pergola-brick', {width:128,height:512},scene,true),c=t.getContext();c.fillStyle='#a97554';c.fillRect(0,0,128,512);c.strokeStyle='rgba(225,206,177,.32)';c.lineWidth=1.3;for(let y=0;y<512;y+=26)for(let x=-(y/26%2)*32;x<128;x+=64)c.strokeRect(x,y,64,26);t.update();m.diffuseColor=B.Color3.White();m.diffuseTexture=t;}return mats[k]=m;}function add(m,k,id){m.material=mat(k);m.metadata={plaza72:true,labelSurfaceId49:'place-'+id};(groups[id+'|'+k]||(groups[id+'|'+k]=[])).push(m);return m;}function box(k,id,x,y,z,w,h,d){const m=B.MeshBuilder.CreateBox('plaza72-part',{width:w,height:h,depth:d},scene);m.position.set(x,y+h/2,z);return add(m,k,id);}const floor=(x,z)=>world.floorAt(x,z);
 const roof=Math.max(...posts.map(p=>floor(...p)))+2.55;for(const[x,z]of posts)box('brick','abang',x,floor(x,z),z,.46,roof-floor(x,z),.46);for(const z of[168,172])box('timber','abang',35,roof,z,6.8,.22,.24);for(let x=31.8;x<=38.3;x+=.65)box('timber','abang',x,roof+.2,170,.14,.15,4.6);
 for(let i=0;i<12;i++){const m=B.MeshBuilder.CreateSphere('vine',{diameter:1,segments:4},scene);m.position.set(32.2+i*.51,roof+.4,168.5+(i%3)*1.3);m.scaling.set(.85,.25,.65);add(m,'leaf','abang');}
 for(const b of benches){const y=floor(b.x,b.z);for(const x of[b.x-b.w*.36,b.x+b.w*.36])box('steel',b.id,x,floor(x,b.z),b.z,.1,.43,.5);box('seat',b.id,b.x,y+.43,b.z,b.w,.09,b.d);}
 const x=-12,z=366,y=floor(x,z);let m=B.MeshBuilder.CreateCylinder('justice-base',{height:.14,diameter:3.7,tessellation:32},scene);m.position.set(x,y+.07,z);add(m,'stone','justice');for(const dx of[-1.35,1.35])box('steel','justice',x+dx,y+.14,z,.18,3.25,.24);box('steel','justice',x,y+3.3,z,2.88,.18,.24);box('steel','justice',x,y+2,z,.06,1.3,.06);m=B.MeshBuilder.CreateTorus('justice-ring',{diameter:2.45,thickness:.09,tessellation:32},scene);m.rotation.x=Math.PI/2;m.position.set(x,y+1.65,z);add(m,'steel','justice');m=B.MeshBuilder.CreateLathe('justice-bell',{shape:[new B.Vector3(.43,0,0),new B.Vector3(.38,.12,0),new B.Vector3(.30,1.04,0),new B.Vector3(.21,1.18,0),new B.Vector3(0,1.22,0)],tessellation:20,sideOrientation:B.Mesh.DOUBLESIDE},scene);m.position.set(x,y+1.05,z);add(m,'bronze','justice');
 for(const[key,ms]of Object.entries(groups)){const id=ms[0].metadata.labelSurfaceId49,m=B.Mesh.MergeMeshes(ms,true,true,undefined,false,true);if(id==='place-justice'){const ps=m.getVerticesData(B.VertexBuffer.PositionKind),oldY=floor(-12,366),newY=floor(-19,352);for(let i=0;i<ps.length;i+=3){ps[i]=-19+(ps[i]+12)*1.5;ps[i+1]=newY+(ps[i+1]-oldY)*1.5;ps[i+2]=352+(ps[i+2]-366)*1.5;}m.setVerticesData(B.VertexBuffer.PositionKind,ps);m.refreshBoundingInfo();}m.name='plaza72-'+key;m.metadata={plaza72:true,labelSurfaceId49:id};m.freezeWorldMatrix();}return{groups:Object.keys(groups).length};}
 function routes(world,nav){return places.map(q=>{const a=nav.anchors[q.id],path=[world.points[a]],seen=new Set([a]);let at=a,length=0;while(length<12){const next=world.adj[at].filter(([i])=>!seen.has(i)).sort((a,b)=>a[1]-b[1])[0];if(!next)break;const[i,len]=next;seen.add(i);const prev=path.at(-1),end=world.points[i];if(length+len>16){const t=(16-length)/len;path.push([prev[0]+(end[0]-prev[0])*t,prev[1]+(end[1]-prev[1])*t]);break;}path.push(end);length+=len;at=i;}const coords=path.map(p=>p.slice(0,2)).reverse();return{zone:q.name,road:q.id,coords,startFeet:world.floorAt(...coords[0]),endFeet:world.floorAt(...coords.at(-1))};});}
 return{places,prepare,blocked,register,partition,uv,materials,build,routes};});
