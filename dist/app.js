/* Static campus map. x=east, z=north. Community and multiplayer use the local same-origin server. */
(async()=>{const retired=Object.fromEntries(['jump','sprint','ascend','descend','flightControls','motionControls','viewMode','character','quality','zoomValue'].map(id=>[id,document.createElement(['viewMode','character','quality'].includes(id)?'select':'button')]));Object.assign(retired,{destination:document.createElement('select'),reset:document.createElement('button'),visit:document.createElement('button')});const $=id=>document.getElementById(id)||retired[id],B=BABYLON;let bootEngine117=null,bootMemory117=null;try{
for(const [id,values]of Object.entries({character:CharacterStyle125.kinds,quality:['standard','high'],viewMode:['walk']}))for(const v of values){const o=document.createElement('option');o.value=v;retired[id].append(o);}
await window.Title105?.begin?.();
const appearance158=new URLSearchParams(location.search).has('bake119')?null:import('./winter156.js?v=163moa1').catch(error=>console.warn('Campus appearance unavailable',error));
const mark93=name=>{globalThis.performance?.mark?.('3nu:'+name);window.Title105?.mark(name)};mark93('app-start');
// BUILD104: let loading UI/input paint between unchanged construction batches.
let yieldAt104=performance.now();async function yield104(force=false){if(force||performance.now()-yieldAt104>=12){if(document.hidden&&matchMedia('(pointer:coarse)').matches)await new Promise(resolve=>{function visible(){if(!document.hidden){document.removeEventListener('visibilitychange',visible);resolve();}}document.addEventListener('visibilitychange',visible);});if(window.Title105?.failedState)throw Error('Startup interrupted');await (!matchMedia('(pointer:coarse)').matches&&globalThis.scheduler?.yield?globalThis.scheduler.yield():new Promise(resolve=>setTimeout(resolve,0)));yieldAt104=performance.now();}}
async function bootFetch113(url){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);try{const r=await fetch(url,{signal:controller.signal});if(!r.ok)throw Error();return r}catch{throw Error('캠퍼스 파일을 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.')}finally{clearTimeout(timer)}}
const loading=t=>window.Title105?.stage(t);
const castReady126=CampusCast126.prepare(Object.values(CampusCast126.species));castReady126.catch(()=>{});loading('캠퍼스 지도를 읽고 있어요.');
if(location.search.includes("touch"))document.body.classList.add("touch");
const [data,places,nav,architecture,officialProfiles,mapPlan50,engineering40,finish41,civic42,finish43,landmark44,humanities45,pungsan48,identities49,remove86,remove88,red90,plaza89,plaza88,field87]=await Promise.all(['data/campus.json?v=146u','data/places.json','data/walk.json','data/architecture.json','data/official-profiles.json?v=144','data/map-zones50.json','data/engineering40.json','data/finish41.json','data/civic42.json','data/finish43.json','data/landmark44.json','data/humanities45.json','data/pungsan48.json','data/identities49.json','data/remove86.json?v=86','data/remove88.json?v=88','data/red90.json?v=90','data/plaza89.json?v=89','data/plaza88.json?v=88','data/field87.json?v=87'].map(async url=>{const r=await bootFetch113(url.includes('?')?url:url+'?v='+(url==='data/map-zones50.json'?'91':'50'));if(!r.ok)throw Error('데이터 로딩 실패: '+url);return r.json()}));
mark93('data-ready');
Remove86.prepare(data,nav,identities49,remove86,earcut);Remove88.prepare(data,nav,identities49,remove88,earcut);Identity49.apply(data,places,nav,identities49);
data.buildings=data.buildings.filter(b=>!b.suppressedDuplicate14);
for(const b of data.buildings)if(officialProfiles[b.id])b.officialProfile=officialProfiles[b.id];else{const profile=Facades130.newProfile(b);if(profile)b.officialProfile=profile;}
Facades130.prepareWalk(data);PlaceNames.prepare(data,places);prepareLandmarkGeometry(data);prepareCentralCluster(data);Library17.prepare(data,nav);Library37.prepare(data,nav);Library38.prepare(data,nav);Acro39.prepare(data,nav);Student22.prepare(data,nav);prepareEngineering(data,architecture);preparePhotoMasses27(data);Engineering35.prepare(data,nav);Engineering36.prepare(data,nav);Landmarks30.prepare(data,nav);Engineering40.prepare(data,nav,engineering40);Finish41.prepare(data,nav,finish41);Civic42.prepare(data,nav,civic42);Finish43.prepare(data,nav,finish43);Landmark44.prepare(data,nav,landmark44);Humanities45.prepare(data,nav,humanities45);Pungsan48.prepare(data,nav,pungsan48);
Red90.prepare(red90,earcut);Plaza89.prepare(plaza89,earcut);Plaza88.prepare(plaza88,earcut);Field87.prepare(data,nav,field87,earcut);Repair85.prepare(data,nav,await bootFetch113('data/repair85.json?v=150b').then(r=>r.json()),earcut);Brick84.prepare(earcut,data);Kyu79.prepare(data);window.TourHeritage144?.prepare?.(nav);Arts78.prepare(data,nav);Surface74.prepare(nav);Waterfall73.prepare(nav);Plazas72.prepare(nav);Tennis81.prepare(nav);loading('걸어갈 길을 연결하고 있어요.');window.CafeLibrary145.prepare(nav);const world=WalkCore.create(data,nav);window.campusWorld=world;mark93('world-ready');
for(const f of [...nav.facilities||[],...nav.reviewFacilities||[]]){const c=f.outer.reduce((a,p)=>[a[0]+p[0]/f.outer.length,a[1]+p[1]/f.outer.length],[0,0]);data.buildings.push({id:f.id,name:f.name,p:f.outer,h:0,landmarkOnly:true,facility:true});if(f.id!=='main-lawn'||nav.anchors[f.id]==null)nav.anchors[f.id]=world.nearest(c[0],c[1],false);places.push({id:f.id,number:'',name:f.name,zone:'',category:'야외 시설',description:f.kind==='baseball'?'공식 지도와 위성영상의 흙 경기면·펜스. 베이스와 파울라인은 미확인입니다.':'공식 지도·위성영상과 공개 윤곽을 대조한 야외시설입니다. 세부 치수는 추정입니다.',aliases:[f.name],verification:'자료 대조 · 세부 치수 추정',sources:[f.source]});}
const bc=nav.outdoor.lawn.bear15.center;data.buildings.push({id:'snubear',name:'대형 스누베어',p:(()=>{const [a,b]=nav.outdoor.lawn.bear15.bounds42;return[a,[b[0],a[1]],b,[a[0],b[1]]];})(),h:20.003633497905724,base:nav.outdoor.lawn.base+nav.outdoor.lawn.rise,landmarkOnly:true,facility:true});places.push({id:'snubear',name:'대형 스누베어',number:'',category:'야외 시설',zone:'',aliases:['스누베어'],description:'첨부 사진의 앉은 모습. 설치 위치는 탐험용 배치입니다.'});nav.anchors.snubear=nav.outdoor.lawn.bear15.anchor42;places.push(...nav.extraPlaces);data.buildings.push({id:'gate',name:'정문',p:[nav.gate.center,[nav.gate.center[0]+.1,nav.gate.center[1]]],h:16,landmarkOnly:true});
Plazas72.register(data,nav,identities49,world);Identity49.register(data,places,nav,identities49);FacilityLabels.prepare(data,nav,world);
loading('탐방 화면을 열고 있어요.');const engine=new B.Engine($('world'),!matchMedia('(pointer:coarse)').matches,{preserveDrawingBuffer:false,stencil:true});bootEngine117=engine;engine.setHardwareScalingLevel(1);const scene=new B.Scene(engine);bootMemory117=compactBootGeometry117(B,scene);engine.onContextLostObservable.add(()=>{if(!window.Title105?.readyState){engine.stopRenderLoop();window.Title105?.fail('그래픽 준비가 중단됐어요. 다른 탭과 앱을 닫은 뒤 다시 시도해 주세요.');}});scene.clearColor=B.Color4.FromHexString('#c9e6f6ff');scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.000095;scene.fogColor=B.Color3.FromHexString('#c9e6f6');scene.collisionsEnabled=true;scene.blockMaterialDirtyMechanism=true;
const V=(x,y,z)=>new B.Vector3(x,y,z);const sky29=createClearSky29(B,scene),sky=sky29.sky;const light=new B.HemisphericLight('sky',V(.3,1,.2),scene);light.intensity=.72;light.groundColor=B.Color3.FromHexString('#bdcbd5');const sun=new B.DirectionalLight('sun',V(-.55,-1,.4),scene);sun.intensity=.68;sun.diffuse=B.Color3.FromHexString('#fff8ec');
function mat(n,c){const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor=B.Color3.Black();return m}const roofMaterials104=new Map();function genericRoof104(color){if(!roofMaterials104.has(color))roofMaterials104.set(color,mat('roof-shared104-'+color,color));return roofMaterials104.get(color)}const grass=mat('grass','#8ebc76'),roadMat=mat('road','#dfd8c1'),wallMats=['#ede9df','#e5d5c3','#d9e2df','#e8e1d5'].map((c,i)=>mat('wall'+i,c)),roofMat=mat('roof','#647e77');
const [xmin,zmin,xmax,zmax]=nav.bounds,N=nav.terrain.n,H=nav.terrain.values;const height=world.height;
loading('캠퍼스 지형과 도로를 펼치고 있어요.');const entry126=CampusSession126.entry(nav,world);
// A first visit from the newcomer menu opens on the paved side of the gate.
const freshStart151=window.fresh146&&entry126?.kind==='lawn'?gateArrival147():null;
scene.metadata={...scene.metadata,entry126:freshStart151?{kind:'gate',x:freshStart151.position.x,z:freshStart151.position.z}:entry126};const groundStats=await buildGround(B,scene,nav,yield104);mark93('ground-ready');await yield104(true);const ringStats=RingRoad33.build(B,scene,nav.ring33,(x,z)=>world.terrain(x,z));
data.buildings.forEach(b=>b.center=b.p.reduce((s,p)=>[s[0]+p[0]/b.p.length,s[1]+p[1]/b.p.length],[0,0]));data.renderBuildings=data.buildings.flatMap(b=>b.renderParts?b.renderParts.map((p,i)=>({...b,...p,id:b.id+'-part'+i})):b);
loading('건물과 광장을 불러오고 있어요.');const static119=await createStaticBuildings119(B,scene,data.renderBuildings);buildLandmarks30(B,scene,{...nav.landmarks30,rails:nav.landmarks30.rails.filter(q=>!q.civic42&&!q.landmark44),surfaces:nav.landmarks30.surfaces.filter(q=>!q.engineering35&&!q.engineering40&&!q.civic42&&!q.landmark44)});await yield104();Facades57.finishLandmark(B,scene);await yield104();Engineering35.build(B,scene,nav.engineering35);await yield104();Engineering40.build(B,scene,nav.engineering40);await yield104();Civic42.build(B,scene,nav.civic42);await yield104();Landmark44.build(B,scene,nav.landmark44);await yield104();Jaha82.build(B,scene,world,nav.landmark44);await yield104();Humanities45.build(B,scene,nav.humanities45);await yield104();Logo30136.render(B,scene,nav.engineering35);await yield104();Engineering36.build(B,scene,nav.engineering36);await yield104();buildLibrary17(B,scene,nav.library17);await yield104();buildStudent22(B,scene,nav.student21);const colliders=[];for(const [i,b]of data.renderBuildings.entries()){await yield104();let cx=b.p.reduce((s,p)=>s+p[0],0)/b.p.length,cz=b.p.reduce((s,p)=>s+p[1],0)/b.p.length;b.center=[cx,cz];if(static119&&await static119.build(b))continue;if(window.TourLandmarks144?.build?.(B,scene,b,height))continue;if(b.library17||b.landmark30)continue;if(Facades130.buildShelter(B,scene,b,height))continue;if(Arts78.build(B,scene,b,height))continue;if(Facades71.build(B,scene,b,height))continue;if(Facades70.build(B,scene,b,height))continue;if(Facades69.build(B,scene,b,height))continue;if(Facades68.build(B,scene,b,height))continue;if(Facades67.build(B,scene,b,height))continue;if(Facades66.build(B,scene,b,height))continue;if(Facades64.build(B,scene,b,height))continue;if(Facades63.build(B,scene,b,height))continue;if(Facades62.build(B,scene,b,height))continue;if(Facades61.build(B,scene,b,height))continue;if(Facades60.build(B,scene,b,height))continue;if(Facades59.build(B,scene,b,height))continue;if(Facades58.build(B,scene,b,height))continue;if(Facades57.build(B,scene,b,height))continue;if(Facades56.build(B,scene,b,height))continue;if(Facades54.build(B,scene,b,height))continue;if(Facades53.build(B,scene,b,height))continue;if(b.utilityHeight14){buildUtility14(B,scene,b,height);continue;}if(b.structure13){buildTaggedStructure(B,scene,b,height);continue;}if(b.reviewModel){buildReviewBuilding(B,scene,b,height);continue;}if(b.landmarkOnly)continue;if(b.engineering){buildEngineering(B,scene,b,height);continue;}if(b.clusterProfile){buildCentralBuilding(B,scene,b,data,height);continue;}if(b.model){buildLandmark(B,scene,b,height);continue;}if(b.officialProfile){buildOfficialBuilding(B,scene,b,height);continue;}let base=Math.min(...b.p.map(p=>height(...p)))-2,top=height(cx,cz)+b.h;b.base=base;b.top=top;const shape=b.p.map(p=>V(p[0],0,p[1]));const mesh=B.MeshBuilder.ExtrudePolygon('building-'+b.id,{shape,holes:(b.holes||[]).map(h=>h.map(p=>V(p[0],0,p[1]))),depth:top-base,sideOrientation:B.Mesh.DOUBLESIDE},scene,earcut);mesh.position.y=top;mesh.material=wallMats[(b.renderStyleIndex49??i)%4];mesh.checkCollisions=true;mesh.freezeWorldMatrix();colliders.push(mesh);const roof=B.MeshBuilder.CreatePolygon('roof-'+b.id,{shape,holes:(b.holes||[]).map(h=>h.map(p=>V(p[0],0,p[1]))),sideOrientation:B.Mesh.DOUBLESIDE},scene,earcut);roof.position.y=top+.1;roof.material=genericRoof104(b.roof||'#96a79b');roof.freezeWorldMatrix();if(Exteriors150.plain.has(b.id))Exteriors150.build(B,scene,b,top-b.h,b.h);}
await scene.metadata?.residency123?.warm();mark93('buildings-ready');
// Roads are unioned polygons baked into the single terrain material: no overlapping floating strips.
await yield104(true);const details=addCampusDetails(B,scene,data,nav,height);
await yield104();const facilities=addCampusFacilities(B,scene,data,nav,height);buildOutdoor(B,scene,nav,height);buildLandmarks15(B,scene,nav,height);
await yield104();Red90.build(B,scene,world);Field87.build(B,scene,world);const waterfall73=Waterfall73.build(B,scene,world);const plazas72=Plazas72.build(B,scene,world);const acceleration38=Optimize38.accelerate(B,scene);
await yield104(true);mark93('facilities-ready');await castReady126;const rig=createWalker15(B,scene),{player,head,bag}=rig,jump=JumpCore.create();let shuttle=null,life=null,interactions=null,multiplayer=null,guestbook=null,mobile=null,guide124=null,inputSafety124=null,explorer125=null;
let flying=false,lift=0,followDistance=NUSettings.defaults.camera;const wings={setEnabled(){}};let yaw=Math.PI,pitch=.32,playing=false,keys={},joy={x:0,y:0},target=null,travel=0;const sp=nav.points[nav.spawn],spawn=V(sp[0],height(sp[0],sp[1])+.95,sp[1]);player.position.copyFrom(spawn);const camera=new B.FreeCamera('follow',V(0,0,0),scene);camera.fov=.9;camera.minZ=.15;camera.maxZ=6000;scene.activeCamera=camera;
const qaSpawn=new URLSearchParams(location.search).get('spawn');if(['rear20','humanities20','lawn20'].includes(qaSpawn)){const s=nav.library17,coords={rear20:[20,-19,13,1,0],humanities20:[130,53,4.45,1,1],lawn20:[88,207,4.3,0,-1]}[qaSpawn],a=coords[0],d=coords[1];player.position.set(s.origin[0]+s.u[0]*a+s.v[0]*d,s.base+coords[2]+.95,s.origin[1]+s.u[1]*a+s.v[1]*d);yaw=Math.atan2(s.u[0]*coords[3]+s.v[0]*coords[4],s.u[1]*coords[3]+s.v[1]*coords[4]);followDistance=14;}if(qaSpawn==='student21'||qaSpawn==='student22'){const c=nav.student21,x=-15,z=21;player.position.set(c.origin[0]+c.u[0]*x+c.v[0]*z,c.base+.95,c.origin[1]+c.u[1]*x+c.v[1]*z);yaw=Math.atan2(-c.v[0],-c.v[1]);followDistance=10;}if(qaSpawn==='library17'){const s=nav.library17,a=18,d=109;player.position.set(s.origin[0]+s.u[0]*a+s.v[0]*d,s.base+.95,s.origin[1]+s.u[1]*a+s.v[1]*d);yaw=Math.atan2(-s.v[0],-s.v[1]);followDistance=14;}if(qaSpawn==='bear'){const q=nav.outdoor.lawn.bear15.approach42;player.position.set(q[0],nav.outdoor.lawn.base+nav.outdoor.lawn.rise+.95,q[1]);yaw=-2.37;player.rotation.y=.77;followDistance=14;}if(qaSpawn==='plaza-entry'){const l=nav.outdoor.lawn,x=l.center[0]+l.v[0]*49,z=l.center[1]+l.v[1]*49;player.position.set(x,height(x,z)+.95,z);yaw=Math.atan2(-l.v[0],-l.v[1]);}if(qaSpawn==='gate-entry'){player.position.set(-314,height(-314,842)+.95,842);yaw=Math.PI;}if(qaSpawn==='tennis-entry'){player.position.set(220, height(220,765)+.95,765);yaw=Math.PI;}
const reviewViews={"removed49-201": {"eye": [1190, 155, 1335], "at": [1120, 103, 1205], "fov": 0.9}, "removed49-rescue": {"eye": [-649, 112, -170], "at": [-622, 101.18, -196], "fov": 0.9}, "removed49-garage": {"eye": [-550, 130, 1210], "at": [-491, 83.03, 1174], "fov": 0.9}, "labels49-dorm": {"eye": [645, 142, 534], "at": [584, 110, 448], "fov": 0.95},"theater48-oblique": {"eye": [425, 182, -210], "at": [325, 100, -78], "fov": 0.68}, "theater48-close": {"eye": [358, 110, -119], "at": [302, 94, -66], "fov": 0.8}, "theater48-top": {"eye": [302, 230, -66.01], "at": [302, 89, -66], "span": 53}, "lawn48": {"eye": [474, 152, 99], "at": [349, 92, -26], "fov": 0.85}, "theater48-stage": {"eye": [317, 91.2, -84], "at": [299, 94, -63], "fov": 1}, "theater48-rear": {"eye": [280, 94, -42], "at": [302, 93, -66], "fov": 0.9},"pond47-oblique": {"eye": [-34.90962734419564, 128.65926000000002, 237.44012159969947], "at": [7.090374679601922, 88.6592612487551, 182.4401221256697], "fov": 0.8, "viewport": [1600, 1000]}, "pond47-top": {"eye": [8.87, 170, 184.42], "at": [8.87, 88.65999670859757, 184.32271405531554], "fov": 0.8}, "pond47-memorial": {"eye": [14.65, 91.15, 198.23], "at": [20.13364, 90.2, 193.8816], "fov": 0.8}, "pond47-deck": {"eye": [-10, 91.3, 206.8], "at": [-8, 89.8, 191.5], "fov": 0.95}, "pond47-side": {"eye": [23, 90.8, 194], "at": [17.5, 89.6, 189], "fov": 0.95},"junction46-1": {"eye": [-10.745930763844612, 110, 119.11535396552529], "at": [-3.7357484736973845, 91.3, 142.26394667132288], "fov": 0.85}, "junction46-2": {"eye": [70.04849740558899, 115, 99.18396222349594], "at": [44.99563110469868, 92, 114.02828403723046], "fov": 0.88}, "junction46-ground1": {"eye": [-7.407514942134995, 92, 137.4143971044809], "at": [-1.5562769836324577, 92.5, 144.3254762063997], "fov": 0.95}, "junction46-ground2": {"eye": [49.64861074656049, 94.6, 103.2881825268899], "at": [40.10676755286066, 93, 116.28638349728746], "fov": 0.95},"landmark44-sha-detail": {"eye": [-153.72628622442403, 135, 631.0806716427181], "at": [-170.0240258538834, 88.65926, 642.6730692795468], "fov": 0.65},"landmark44-museum-ground":{"eye":[-191,90.4,803],"at":[-202,92,826],"fov":0.9},"landmark44-pond-ground":{"eye":[-14,90.9,187],"at":[-5,90,197],"fov":0.9},"landmark44-149-ground":{"eye":[-140.1924413399671,90.4592632,593.6927370859432],"at":[-127.18844110534926,93.6592632,601.6234355355163],"fov":0.9},"landmark44-sha-top":{"eye":[-170.024,180,642.673],"at":[-170.024,88.659,642.673],"fov":0.8},"landmark44-gate":{"eye":[-367.0,125.0,864.0],"at":[-316.0,92.0,809.0],"fov":0.9},"landmark44-museum":{"eye":[-213.0,109.0,748.0],"at":[-202.0,96.0,823.0],"fov":0.9},"landmark44-pond":{"eye":[-34.90962734419564,128.65926000000002,237.44012159969947],"at":[7.090372655804357,88.65926,182.44012159969947],"fov":0.8},"landmark44-stadium":{"eye":[-290,185,755],"at":[-170,93,644],"fov":0.8},"finish43-1": {"eye": [-125, 120, 188], "at": [-48, 94, 230], "fov": 0.9}, "finish43-2": {"eye": [2, 121, 220], "at": [-50, 94, 247], "fov": 0.9}, "finish43-3": {"eye": [-25, 145, 167], "at": [5, 91, 104], "fov": 0.9}, "finish43-4": {"eye": [-47, 116, 24], "at": [-80, 92, -8], "fov": 0.9}, "finish43-ground-culture": {"eye": [-45.09846110860998, 94.50654292937791, 218.01505812305004], "at": [-35.339963408609975, 91.72952955297299, 207.97654614305003], "fov": 0.95}, "finish43-ground-court": {"eye": [-6.269045828726632, 91.29782537087009, 127.47941406082072], "at": [30.858961020892757, 93.43523812661941, 114.4214238871908], "fov": 0.95}, "finish43-ground-student": {"eye": [-80.13682903243497, 91.94474739793368, 14.938085631794486], "at": [-67.11978929527771, 94.30926319928778, -0.27890081366405184], "fov": 0.95},"yangdu23-error": {"eye": [-16.643028513249714, 106.65926319928778, -92.9346972915635], "at": [19.917380231142133, 96.65926319928778, -50.093869656666]}, "rear23-error": {"eye": [125.65164210090784, 104.65926319928778, 63.68339462252037], "at": [91.99719534326924, 95.65926319928778, 23.59127303439197]}, "yangdu23-ground": {"eye": [-10.595220629767006, 90.35926319928778, -78.95528314774171], "at": [48.40776554197047, 90.65926319928778, -17.639317667144756]}, "yangdu23-reverse": {"eye": [3.2474127923069727, 90.35926319928778, -64.48526241720782], "at": [-12.726776977194383, 90.35926319928778, -117.44822363736581]}, "pharmacy23-stair": {"eye": [1.9123737539184482, 90.65926319928778, -61.61861441545061], "at": [20.64731119088706, 92.65926319928778, -64.54472433014487]}, "road23-stair": {"eye": [-23.692524788392976, 90.65926319928778, -117.4969570057417], "at": [0.9876768807733356, 93.65926319928778, -120.30545225574318]},"precinct22-map": {"eye": [-28.4, 550, 33.2], "at": [-28.4, 90, 33.21], "span": 170.616},"student22-photo": {"eye": [-60.60553307752886, 91.25926319928777, 65.0191709659987], "at": [-109.94943705367378, 97.65926319928778, 39.7371785525636]}, "student22-wide": {"eye": [-45.012718076392915, 91.65926319928778, 75.6429236146794], "at": [-110.35181770966076, 97.65926319928778, 38.82170610202919]}, "student22-corner": {"eye": [-80.63521585072547, 91.65926319928778, 71.63821984065665], "at": [-117.02201103877725, 98.65926319928778, 55.95379648680739]}, "precinct22-top": {"eye": [-35, 550, 75], "at": [-35, 90, 75.01], "span": 155}, "admin22-lawn": {"eye": [-123, 95, 176], "at": [-66, 101, 113]}, "admin22-library": {"eye": [-10, 92, 65], "at": [-65, 97, 106]},"student21-front": {"eye": [-153.09577559699488, 90.65926319928778, -11.207825817885958], "at": [-136.3362825261527, 97.65926319928778, 12.01111886115563]}, "student21-close": {"eye": [-123.91136831845414, 91.65926319928778, -21.850681252413786], "at": [-130.91369506325194, 98.65926319928778, 1.9813858035318515]}, "student21-top": {"eye": [-100, 480, 80], "at": [-100, 89, 80.01], "span": 125}, "admin21-back": {"eye": [-35, 91, 65], "at": [-65, 96, 106]},"precinct20-top": {"eye": [-10.891, 550, 34.742], "at": [-10.891, 90, 34.752], "span": 123.465}, "lawn20-admin": {"eye": [-92.2463742117302, 94.65926319928778, 164.5320658434013], "at": [-64.07213723234676, 94.65926319928778, 134.74595547918048]}, "rear20-passage": {"eye": [11.474692165854618, 103.35926319928778, -48.44431873830921], "at": [76.85883686780278, 104.65926319928778, 13.40156731399589]}, "stairs20-court": {"eye": [-79.42917730250636, 91.45926319928778, 40.384091782645136], "at": [-31.719961334007184, 101.65926319928778, -24.60691306934268]}, "humanities20": {"eye": [44.09140944978989, 94.75926319928777, 81.51394284447684], "at": [51.53404557489349, 94.75926319928777, 120.21287264246095]},"vr-front":{"eye":[-111.01718517063821,203.65926319928778,150.90647756454382],"at":[12.67458693397197,112.65926319928778,20.138188160647513]},"vr-left":{"eye":[-225.98205125708876,198.65926319928778,-40.4259022505949],"at":[12.67458693397197,112.65926319928778,20.138188160647513]},"vr-right":{"eye":[60.58855508483451,198.65926319928778,216.87214978404933],"at":[12.67458693397197,112.65926319928778,20.138188160647513]},"vr-court":{"eye":[-53.25831710644404,94.75926319928777,-10.567709722288534],"at":[-28.519962685521996,100.65926319928778,-36.7213676030678]},"vr-approach":{"eye":[-43.63784594275213,94.75926319928777,-20.738576675924914],"at":[-79.74368918247464,89.65926319928778,29.07475571560041]},"vr-third":{"eye":[1.0884165204783658,103.35926319928778,-40.374295304745694],"at":[-20.01748541700211,104.15926319928778,-10.78475486550504]},"vr-garden":{"eye":[10.122450812183022,112.35926319928778,30.112485189303722],"at":[36.9223347681819,115.65926319928778,1.7793558184595213]},"vr-garden-out":{"eye":[13.165193520684074,112.35926319928778,12.343362622056244],"at":[-14.32186694700708,111.65926319928778,41.40298248958876]},"vr-education":{"eye":[57.1477631719432,94.75926319928777,67.7106234073989],"at":[72.26564642917333,97.65926319928778,51.72783248025601]},"library17-air": {"eye": [-107.581, 193.659, 147.274], "at": [12.675, 110.659, 20.138]}, "library17-rear": {"eye": [170.828, 137.659, -16.092], "at": [33.29, 108.659, -1.657]}, "library17-detail": {"eye": [87.833, 111.659, -24.395], "at": [34.546, 108.659, -7.351]}, "library17-side": {"eye": [55.461, 96.659, 108.786], "at": [67.22, 108.659, 48.331]}, "library17-stair-low": {"eye": [-75.07, 91.059, 44.507], "at": [-52.747, 97.659, 7.81]}, "library17-stair-mid": {"eye": [-48.134, 98.659, -4.344], "at": [-28.205, 103.659, -25.412]}, "library17-stair-top": {"eye": [-22.472, 112.659, -22.742], "at": [-67.59, 92.659, 33.688]}, "library17-roof": {"eye": [-10.807, 112.659, 40.598], "at": [29.049, 122.659, -1.539]},'basketball16':{eye:[-222,250,689.99],at:[-222,89,690],span:50},'character15':{eye:[-90.5,94.1,202.5],at:[-94.29,94.1,198.69]},'library15':{eye:[-197.5,192,252.5],at:[35,111,20]},'library15-top':{eye:[20,480,29.99],at:[20,90,30],span:120},'jahayon15':{eye:[-32,103,220],at:[9,89,184]},'parking15':{eye:[-220,91,202],at:[-145,91,165]},'bear15':{eye:[-76,96,216],at:[-101,97,193]},'science18':{eye:[35,103,-280],at:[68,98,-245]},'science19':{eye:[31,100,-346],at:[64,96,-312]},'science1819-top':{eye:[14.944,450,-248.604],at:[14.944,90,-248.594],span:85.32},'warehouse506':{eye:[-377,100,115],at:[-350,91,100]},'warehouse506-top':{eye:[-333.638,450,109.007],at:[-333.638,90,109.017],span:85.32},'apartments':{eye:[552,103,977],at:[479,92,963]},'apartments-top':{eye:[435,480,974.99],at:[435,80,975],span:150},'coway945':{eye:[696,101,749],at:[765,102,699]},'coway945-top':{eye:[709.558,500,698.682],at:[709.558,90,698.692],span:85.7142857},'samsung944':{eye:[850,145,805],at:[740,105,883]},'samsung944-top':{eye:[688.764,500,853.495],at:[688.764,90,853.505],span:85.7142857},'garage331':{eye:[-208,103,-1080],at:[-167,101,-1079]},'garage331-top':{eye:[-218.47,500,-1081.22],at:[-218.47,95,-1081.21],span:85.7142857},'lecture28':{eye:[-177,121,-226],at:[-151,106,-149]},'lecture28-top':{eye:[-205.185,450,-151.197],at:[-205.185,90,-151.187],span:85.7142857},'physics56':{eye:[-73,97,-114],at:[-35,101,-99]},'natural500':{eye:[-214,123,175],at:[-310,101,126]},'natural500-top':{eye:[-463.111,450,10.821],at:[-463.111,90,10.831],span:171.4285714},'engineer310':{eye:[-12,133,-1100],at:[-91,102,-1160]},'sports71':{eye:[130,107,785],at:[58,100,837]},'science13':{eye:[235,120,-40],at:[164,99,23]},'education12':{eye:[218,105,20],at:[246,97,55]},'faculty65':{eye:[230,112,-188],at:[170,95,-140]},'56-plan':{eye:[-87.03,450,-96.31],at:[-87.03,90,-96.30],span:85.7142857},'303-plan':{eye:[-89.613,600,-964.29],at:[-89.613,150,-964.28],span:85.7142857},'gate-human':{eye:[-347,92,842],at:[-324,96,820]},'gate-plan':{eye:[-374.03,450,817.815],at:[-374.03,88,817.825],span:85.7142857},'pungsan-top':{eye:[236.948,430,-72.91],at:[236.948,90,-72.9],span:85.7142857},'pungsan':{eye:[367,117,-124],at:[307,92,-65]},'pungsan-context':{eye:[340,550,0.01],at:[340,90,0],span:210},'gate-close':{eye:[-314,107,867],at:[-318,94,800]},'gate-ground':{eye:[-313,90.4,843],at:[-318,94,807]},'lawn':{eye:[-285,180,310],at:[-127,90,180]},'lawn-top':{eye:[-125,420,179.99],at:[-125,90,180],span:125},'tennis-top':{eye:[180,480,719.99],at:[180,90,720],span:100},'baseball-top':{eye:[-96,430,919.99],at:[-96,90,920],span:85},'303-west':{eye:[-150,125,-980],at:[-50,110,-973]},'303-east':{eye:[36,125,-945],at:[-50,109,-973]},'central':{eye:[-260,150,350],at:[-30,95,40]},'gate':{eye:[-310,110,900],at:[-310,75,785]},'campus':{eye:[150,2200,-125.01],at:[150,0,-125],span:1450}};Object.assign(reviewViews,{"arts78-SW": {"eye": [6.492999999999995, 138.65926000000002, 244.99], "at": [86.493, 96.65926, 324.99], "fov": 0.68}, "arts78-SE": {"eye": [166.493, 138.65926000000002, 244.99], "at": [86.493, 96.65926, 324.99], "fov": 0.68}, "arts78-NW": {"eye": [6.492999999999995, 143.65926000000002, 404.99], "at": [86.493, 96.65926, 324.99], "fov": 0.68}, "arts78-NE": {"eye": [166.493, 143.65926000000002, 404.99], "at": [86.493, 96.65926, 324.99], "fov": 0.68}, "arts78-top": {"eye": [86.493, 298.65926, 324.98], "at": [86.493, 88.65926, 324.99], "fov": 0.68}, "arts78-green-west": {"eye": [-58.507000000000005, 178.65926000000002, 349.99], "at": [46.492999999999995, 91.65926, 329.99], "fov": 0.68}, "arts78-west-entry": {"eye": [21.492999999999995, 100.65926, 309.99], "at": [86.493, 96.65926, 324.99], "fov": 0.68}, "arts78-baseline": {"eye": [19.4116, 138.9081, 257.9086], "at": [86.493, 90.25926, 324.99], "fov": 0.72}, "arts78-green": {"eye": [-18, 154, 212], "at": [70, 89, 280], "fov": 0.72}, "arts78-entry": {"eye": [49, 90.76, 290], "at": [67, 96, 308], "fov": 0.9}});
Object.assign(reviewViews,{"facade60-1": {"eye": [89.3349, 138.55913881907315, 81.1676], "at": [29.464000000000002, 99.03659881907318, 141.0385], "fov": 0.72}, "facade60-2": {"eye": [19.22735, 136.23210236997733, 90.20285000000001], "at": [81.8485, 95.05941236997732, 152.824], "fov": 0.72}, "facade60-3": {"eye": [201.3193, 137.59253999999999, 127.25319999999999], "at": [136.4305, 95.05925999999998, 192.142], "fov": 0.72}, "facade60-4": {"eye": [160.5605, 127.45926, 162.798], "at": [112.56049999999999, 90.25926, 210.798], "fov": 0.72}, "facade60-74": {"eye": [19.411599999999993, 138.9081, 257.9086], "at": [86.493, 90.25925999999998, 324.99], "fov": 0.72}, "facade60-82": {"eye": [125.23280000000004, 132.10458000000685, 300.29080000000005], "at": [180.97500000000002, 97.45926000000686, 356.033], "fov": 0.72}, "facade60-109": {"eye": [90.148, 127.45926000089902, 168.465], "at": [42.148, 96.65926000089902, 216.465], "fov": 0.72}});
Object.assign(reviewViews,{"facade59-49": {"eye": [67.13754999999999, 169.20873000023167, 371.70005000000003], "at": [184.72, 95.45926000023167, 489.2825], "fov": 0.65}, "facade59-52": {"eye": [164.08604999999997, 131.22278999999997, 557.09605], "at": [109.81349999999999, 95.69926, 502.82349999999997], "fov": 0.72}, "facade59-53": {"eye": [185.54219999999998, 130.10388, 407.5873], "at": [133.1345, 99.05926000000002, 459.995], "fov": 0.72}, "facade59-50": {"eye": [87.03280000000001, 129.87474000000003, 491.6598], "at": [35.007, 90.25926000000001, 439.634], "fov": 0.72}, "facade59-51": {"eye": [99.886, 127.45926000000081, 459.889], "at": [51.885999999999996, 90.25926000000081, 507.889], "fov": 0.72}, "facade59-52-1": {"eye": [157.68419999999998, 127.92077999999998, 588.9547], "at": [108.91499999999999, 95.69926, 540.1855], "fov": 0.72}, "facade59-54": {"eye": [168.19664999999998, 134.04884999999996, 349.80885], "at": [109.214, 95.05925999999998, 408.7915], "fov": 0.72}, "facade59-55": {"eye": [136.49095, 130.42593, 328.86605], "at": [83.54650000000001, 95.05926, 381.8105], "fov": 0.72}, "facade59-미등록": {"eye": [76.715, 127.45926, 526.751], "at": [28.715, 95.05926000000001, 478.751], "fov": 0.72}});
Object.assign(reviewViews,{"humanities45-oblique": {"eye": [25.836589650260223, 230, 239.06000453465907], "at": [8.358230841791396, 95, 119.2914486722691], "fov": 0.8}, "humanities45-top": {"eye": [8.358230841791396, 330, 119.39144867226909], "at": [8.358230841791396, 95, 119.2914486722691], "fov": 0.8}, "humanities45-reverse": {"eye": [-0.8723733748934421, 190, 41.73633313631673], "at": [8.358230841791396, 95, 119.2914486722691], "fov": 0.8}, "humanities45-ground-A": {"eye": [-26.78687444274324, 90.55, 127.34263333907293], "at": [-6.8382803854308065, 92.3, 132.4469055826508], "fov": 0.95}, "humanities45-ground-B": {"eye": [17.036802817055104, 94.3, 126.12389980419587], "at": [26.088366714338164, 94.1, 131.10678962972904], "fov": 0.95}, "humanities45-ground-C": {"eye": [27.402603244195028, 94.8, 91.88137972309337], "at": [36.62051517454674, 96, 79.95325750523028], "fov": 0.95}, "humanities45-target": {"eye": [11.816225069965753, 160, 192.76281912306382], "at": [13.16846642363734, 94, 114.20601519545093], "fov": 0.85}});Object.assign(reviewViews,{"humanities45-oblique": {"eye": [25.836589650260223, 230, 239.06000453465907], "at": [8.358230841791396, 95, 119.2914486722691], "fov": 0.8}, "humanities45-top": {"eye": [8.358230841791396, 330, 119.39144867226909], "at": [8.358230841791396, 95, 119.2914486722691], "fov": 0.8}, "humanities45-reverse": {"eye": [-0.8723733748934421, 190, 41.73633313631673], "at": [8.358230841791396, 95, 119.2914486722691], "fov": 0.8}});Object.assign(reviewViews,{"district27-engineering-low": {"eye": [-242.4905901639344, 203.6592631992878, -137.5287213114754], "at": [-107.4905901639344, 103.65926319928779, -297.5287213114754]}, "district27-engineering-research": {"eye": [-201.4142391304348, 203.65926319928778, -331.9374347826088], "at": [-66.41423913043478, 103.65926319928778, -491.9374347826088]}, "district27-engineering-high": {"eye": [-110.02700095058289, 210.4730687449295, -849.6286659072327], "at": [24.972999049417112, 110.47306874492949, -1009.6286659072327]}, "district27-science": {"eye": [-278.16684313725494, 203.6592631992878, 99.4073137254902], "at": [-143.16684313725494, 103.65926319928779, -60.5926862745098]}, "district27-agriculture": {"eye": [-444.0713076923077, 203.65926319928778, 10.089538461538467], "at": [-309.0713076923077, 103.65926319928778, -149.91046153846153]}, "district27-humanities": {"eye": [-2.170116666666587, 204.29497748500205, 324.6261], "at": [132.8298833333334, 104.29497748500206, 164.6261]}, "district27-education": {"eye": [128.96422857142863, 203.65926319928778, 255.63691428571428], "at": [263.96422857142863, 103.65926319928778, 95.63691428571427]}, "district27-social": {"eye": [-245.82402173913044, 203.75300895847542, 616.8943478260869], "at": [-110.82402173913044, 103.75300895847542, 456.89434782608697]}, "building27-31": {"eye": [-101.37463636363634, 124.65926319928778, -137.65490909090911], "at": [-176.37463636363634, 100.65926319928778, -217.65490909090911]}, "building27-32": {"eye": [-105.5438, 124.65926319928778, -190.0138], "at": [-180.5438, 100.65926319928778, -270.0138]}, "building27-43-1": {"eye": [21.429999999999993, 124.65926319928778, -182.145125], "at": [-53.57000000000001, 100.65926319928778, -262.145125]}, "building27-103": {"eye": [-86.42469230769228, 125.03424623603831, 457.3547692307692], "at": [-161.42469230769228, 101.03424623603831, 377.3547692307692]}, "building27-200": {"eye": [-234.0713076923077, 124.65926319928778, -69.91046153846153], "at": [-309.0713076923077, 100.65926319928778, -149.91046153846153]}, "building27-8": {"eye": [251.08083333333332, 124.65926319928778, 211.35983333333334], "at": [176.08083333333332, 100.65926319928778, 131.35983333333334]}, "building27-16": {"eye": [-6.787199999999999, 124.65926319928778, 590.5013999999999], "at": [-81.7872, 100.65926319928778, 510.50139999999993]}, "building27-133": {"eye": [-65.10300000000001, 124.65926319928778, -447.66628571428566], "at": [-140.103, 100.65926319928778, -527.6662857142857]}});Object.assign(reviewViews,{"zone25-0,2": {"eye": [200, 1400, 999.99], "at": [200, 100, 1000], "span": 220}, "zone25--1,0": {"eye": [-200, 1400, 199.99], "at": [-200, 100, 200], "span": 220}, "zone25--1,-1": {"eye": [-200, 1400, -200.01], "at": [-200, 100, -200], "span": 220}, "zone25-1,2": {"eye": [600, 1400, 999.99], "at": [600, 100, 1000], "span": 220}, "zone25-0,1": {"eye": [200, 1400, 599.99], "at": [200, 100, 600], "span": 220}, "zone25--1,1": {"eye": [-200, 1400, 599.99], "at": [-200, 100, 600], "span": 220}, "zone25--1,-2": {"eye": [-200, 1400, -600.01], "at": [-200, 100, -600], "span": 220}, "zone25-0,-3": {"eye": [200, 1400, -1000.01], "at": [200, 100, -1000], "span": 220}, "zone25-1,1": {"eye": [600, 1400, 599.99], "at": [600, 100, 600], "span": 220}, "zone25--1,2": {"eye": [-200, 1400, 999.99], "at": [-200, 100, 1000], "span": 220}, "zone25-0,-1": {"eye": [200, 1400, -200.01], "at": [200, 100, -200], "span": 220}, "zone25-0,-2": {"eye": [200, 1400, -600.01], "at": [200, 100, -600], "span": 220}, "zone25--1,-4": {"eye": [-200, 1400, -1400.01], "at": [-200, 100, -1400], "span": 220}, "zone25-0,0": {"eye": [200, 1400, 199.99], "at": [200, 100, 200], "span": 220}, "zone25--1,-3": {"eye": [-200, 1400, -1000.01], "at": [-200, 100, -1000], "span": 220}, "zone25-1,0": {"eye": [600, 1400, 199.99], "at": [600, 100, 200], "span": 220}, "zone25-2,2": {"eye": [1000, 1400, 999.99], "at": [1000, 100, 1000], "span": 220}, "zone25-2,-4": {"eye": [1000, 1400, -1400.01], "at": [1000, 100, -1400], "span": 220}, "zone25--2,2": {"eye": [-600, 1400, 999.99], "at": [-600, 100, 1000], "span": 220}, "zone25--3,2": {"eye": [-1000, 1400, 999.99], "at": [-1000, 100, 1000], "span": 220}, "zone25-2,3": {"eye": [1000, 1400, 1399.99], "at": [1000, 100, 1400], "span": 220}, "zone25--2,-1": {"eye": [-600, 1400, -200.01], "at": [-600, 100, -200], "span": 220}, "zone25-1,-1": {"eye": [600, 1400, -200.01], "at": [600, 100, -200], "span": 220}, "zone25-0,3": {"eye": [200, 1400, 1399.99], "at": [200, 100, 1400], "span": 220}, "zone25-0,-4": {"eye": [200, 1400, -1400.01], "at": [200, 100, -1400], "span": 220}, "zone25--2,0": {"eye": [-600, 1400, 199.99], "at": [-600, 100, 200], "span": 220}, "zone25--2,1": {"eye": [-600, 1400, 599.99], "at": [-600, 100, 600], "span": 220}, "zone25-2,1": {"eye": [1000, 1400, 599.99], "at": [1000, 100, 600], "span": 220}, "zone25-1,3": {"eye": [600, 1400, 1399.99], "at": [600, 100, 1400], "span": 220}, "zone25--2,3": {"eye": [-600, 1400, 1399.99], "at": [-600, 100, 1400], "span": 220}});Object.assign(reviewViews,{"ground25-0,0":{"eye":[78.591,94.49609391008424,93.364],"at":[103.24882452981784,94.29609391008424,118.2033174112477]},"ground25-0,-2":{"eye":[78.644,90.85926000128283,-402.188],"at":[113.51346520910496,90.65926000128283,-399.1680006571162]},"ground25--1,-2":{"eye":[-87.658,90.85925999999999,-419.899],"at":[-52.88824256072023,90.65925999999999,-415.8910120242634]},"ground25-0,-1":{"eye":[25.157,90.85926,-331.7],"at":[59.83761009551594,90.65926,-336.41755057236253]},"ground25--1,0":{"eye":[-233.486,90.85926000808647,230.021],"at":[-223.831073374681,90.65926000808646,196.37902633822284]},"ground25--1,-1":{"eye":[-141.348,90.85926,-329.63],"at":[-136.60645122902335,90.65926,-364.30733719956663]},"ground25-1,0":{"eye":[430,86.82466166284824,278.044],"at":[448.63363573223046,86.62466166284824,307.6714808142465]},"ground25-0,1":{"eye":[185.857,90.85926,636.205],"at":[201.68,90.65926,667.42]},"ground25--1,-3":{"eye":[-223.235,95.52212970896882,-819.482],"at":[-197.19971490576023,95.32212970896882,-796.0904645638287]},"ground25-1,2":{"eye":[551.262,86.15806277284328,853.802],"at":[524.0754609309865,85.95806277284328,831.7590398210901]},"ground25--1,2":{"eye":[-356.931,90.85925999999975,843.861],"at":[-347.8773539771229,90.65925999999975,810.0522512255711]},"ground25--1,1":{"eye":[-243.93,91.00485152067549,404.593],"at":[-208.9312416013347,90.80485152067548,404.298194043726]},"ground25-1,1":{"eye":[525.018,86.19109542746484,455.533],"at":[559.967899659679,85.99109542746484,453.6609653372945]},"ground25-2,2":{"eye":[809.393,89.71551273650823,1018.4],"at":[844.3326469657516,89.51551273650823,1020.4545242536052]},"ground25-1,-1":{"eye":[631.069,87.63799408317934,-24.865],"at":[596.8766383709486,87.43799408317933,-17.389546419903375]},"ground25-0,-3":{"eye":[2.58,97.67307000000002,-1161.368],"at":[-32.35948992435945,97.47307000000002,-1163.4251931911185]},"ground25-0,2":{"eye":[98.862,90.85925999999998,834.366],"at":[112.15136724205558,90.65925999999997,801.987106901165]},"ground25--1,-4":{"eye":[-262.169,97.6730906607893,-1428.647],"at":[-263.74500206351985,97.4730906607893,-1393.6825006113945]},"ground25-0,3":{"eye":[31.387,90.85926002475037,1217.807],"at":[50.38546985332458,90.65926002475037,1247.2018659332257]},"ground25-0,-4":{"eye":[76.7,97.67307002352632,-1272.454],"at":[80.43984201546488,97.47307002352632,-1307.2536204246449]},"ground25--2,2":{"eye":[-405.1390641775447,90.83462402390313,993.7139103159094],"at":[-433.2866511880627,90.63462402390313,1014.5156733538184]},"ground25--2,0":{"eye":[-360.607,88.88105766248084,535.872],"at":[-341.62516688228624,88.68105766248084,506.46638809527565]},"ground25--2,-1":{"eye":[-520.369,96.74607455755617,-113.368],"at":[-493.5623574304678,96.54607455755617,-90.86457994549849]},"ground25--2,1":{"eye":[-436.743,90.82123555609236,591.002],"at":[-402.4673517471122,90.62123555609236,583.9182201583964]},"ground25-2,1":{"eye":[829.465,86.18977359704837,441.373],"at":[805.7067255303859,85.98977359704837,415.6719417683535]},"ground25-1,3":{"eye":[534.537,83.77248746660166,1205.694],"at":[530.6257541192055,83.57248746660166,1170.9132272130137]},"ground25--2,3":{"eye":[-685.8680767691484,83.05468210095486,1212.7980039993736],"at":[-660.1901234501398,82.85468210095486,1189.0147596171028]}});Object.assign(reviewViews,{"stairs26-right":{"eye":[-102.38283653480043,122.65926319928778,3.531282827997984],"at":[-40.45668606102664,98.65926319928778,-8.094201570491656]},"stairs26-left":{"eye":[44.50502451798656,125.65926319928778,121.82310957582172],"at":[52.062329695125,102.65926319928778,62.90038782555294]},"plaza26":{"eye":[-113.5521189771441,140.65926319928778,85.19061866734432],"at":[-46.22765959806048,91.65926319928778,38.75337963104805]}});Object.assign(reviewViews,{"mark28-1":{"eye":[-98.64800796017721,218.65926319928778,137.8296486241542],"at":[-25.1594351940994,93.65926319928778,58.68149847012413]},"mark28-2":{"eye":[-65.86337822688125,123.65926319928778,-5.972882832182449],"at":[-22.51146878703532,101.65926319928778,-24.15562046762661]},"mark28-3":{"eye":[-19.6071432517587,136.65926319928778,-72.33824070755483],"at":[41.43689723681928,91.65926319928778,-39.37424336456178]},"mark28-4":{"eye":[21.8011786079985,114.65926319928778,-84.10050582779226],"at":[17.50202483110099,91.65926319928778,-60.637401242026385]},"mark28-5":{"eye":[129.91148189280932,118.65926319928778,38.80662302837388],"at":[102.42278497364153,92.65926319928778,16.934916609209058]},"mark28-6":{"eye":[57.05029643519142,122.65926319928778,89.64211902979609],"at":[48.98969238500776,100.65926319928778,66.87642856484064]},"mark28-2-ground":{"eye":[-45.26692164287259,98.85926319928778,-3.008768093673467],"at":[-15.44313374513236,103.15926319928778,-24.35219039260678]},"mark28-3-ground":{"eye":[61.2675493391436,97.35926319928778,-38.51097214612566],"at":[51.647078175451696,97.15926319928778,-28.34010519248928]},"mark28-4-ground":{"eye":[8.278133980426041,90.35926319928778,-51.467895389755235],"at":[22.708840725963896,95.15926319928778,-66.7241958202098]},"mark28-5-ground":{"eye":[96.43476629339119,90.35926319928778,30.54166612130684],"at":[109.45180603054845,95.15926319928778,15.324679675848298]},"mark28-6-ground":{"eye":[46.24098633823864,100.25926319928777,69.78239055159389],"at":[64.10757564223789,106.65926319928778,50.89363763769776]},"mark28-passage":{"eye":[10.70888768417027,90.35926319928778,-50.54516225838208],"at":[68.8281274192353,90.35926319928778,4.428958677000233]},"mark28-plaza-ground":{"eye":[-95.50943496640102,90.35926319928778,47.19770414781219],"at":[-68.02237449870987,92.65926319928778,18.138084280279678]},"mark28-roof-reverse":{"eye":[102.02964512368119,97.35926319928778,2.798246525403144],"at":[45.36338638199278,97.35926319928778,-50.801521386594615]}});Object.assign(reviewViews,{"landmark30-engineering":{"eye":[-150,260,-842],"at":[-4,110,-1030]},"landmark30-301":{"eye":[-110,142,-915],"at":[37,128,-1018]},"landmark30-302":{"eye":[-60,111,-1245],"at":[32,115,-1163]},"landmark30-303":{"eye":[15,121,-895],"at":[-40,111,-967]},"landmark30-deck":{"eye":[-2,99,-1005],"at":[-1,101,-937]},"landmark30-103":{"eye":[-200,112,299],"at":[-160,100,355]},"landmark30-73":{"eye":[-140,135,183],"at":[-72,103,280]},"landmark30-plan":{"eye":[-8,500,-1037],"at":[-8,95,-1036.99],"span":195}});Object.assign(reviewViews,{"landmark30-301-front": {"eye": [-60, 103, -1065], "at": [30, 123, -1065]}, "landmark30-deck-top": {"eye": [8, 103, -974], "at": [-36, 112, -965]}});Object.assign(reviewViews,{"landuse31-core": {"eye": [-20, 900, -135], "at": [-20, 90, -134.999], "span": 330}, "landuse31-science": {"eye": [-135, 900, -80], "at": [-135, 90, -79.999], "span": 140}, "landuse31-agriculture": {"eye": [-300, 900, -190], "at": [-300, 90, -189.999], "span": 175}, "landuse31-engineering": {"eye": [-110, 900, -295], "at": [-110, 90, -294.999], "span": 145}, "landuse31-library": {"eye": [55, 900, -60], "at": [55, 90, -59.999], "span": 110}, "landuse31-beodeul": {"eye": [245, 900, -135], "at": [245, 90, -134.999], "span": 170}, "landuse31-humanities": {"eye": [100, 900, 165], "at": [100, 90, 165.001], "span": 125}, "landuse31-social": {"eye": [-90, 900, 470], "at": [-90, 90, 470.001], "span": 160}, "landuse31-education": {"eye": [260, 900, 110], "at": [260, 90, 110.001], "span": 130}, "landuse31-upper": {"eye": [-8, 900, -1060], "at": [-8, 90, -1059.999], "span": 180}});Object.assign(reviewViews,{"landuse31-ground-science": {"eye": [-103.515, 92.45926, -103.581], "at": [-116.73, 89.95926000000001, -98.399]}, "landuse31-ground-agriculture": {"eye": [-249, 92.46, -212], "at": [-298, 90, -206]}, "landuse31-ground-engineering": {"eye": [-44.774, 92.45925999999999, -369.45], "at": [-66.283, 89.95926, -372.046]}, "landuse31-ground-library": {"eye": [26.22, 92.54215593378713, -167.397], "at": [23.937, 91.1873424724413, -156.384]}, "landuse31-ground-beodeul": {"eye": [191.52, 92.45926013774319, -130.386], "at": [200.938, 89.959329616589, -129.991]}, "landuse31-ground-humanities": {"eye": [53.954, 96.90926319928778, 107.315], "at": [67.974, 91.33343335587038, 132.069]}, "landuse31-ground-education": {"eye": [271, 92.46, 86], "at": [254, 90, 120]}, "landuse31-ground-social": {"eye": [-45, 92.46, 532], "at": [-63, 90, 564]}, "landuse31-ground-upper": {"eye": [-116, 99.27, -998], "at": [-48, 98, -964]}});Object.assign(reviewViews,{"landuse31-reference":{"eye": [-32.4, 900, -159.65], "at": [-32.4, 90, -159.649], "span": 276}});Object.assign(reviewViews,{"ring33-gate":{"eye":[-260,156.65926,883],"at":[-332,88.65925999999999,808]},"ring33-gate-ground":{"eye":[-337,90.85925999999999,833],"at":[-332,90.65925999999999,773]},"ring33-transition":{"eye":[-194,156.65926000000002,1],"at":[-266,88.65926,-74]},"ring33-transition-ground":{"eye":[-271,90.85926,-49],"at":[-266,90.65926,-109]},"ring33-lower":{"eye":[-275,169,-535],"at":[-175,89,-500]},"ring33-lower-ground":{"eye":[-180,90.85926000000111,-475],"at":[-175,90.65926000000111,-535]},"ring33-engineering":{"eye":[-138,188,-1210],"at":[15,112,-1068]},"ring33-engineering-ground":{"eye":[-4,97.7,-1145],"at":[1,98,-1040]},"ring33-return":{"eye":[465,155.69866012478678,235],"at":[393,87.69866012478677,160]},"ring33-return-ground":{"eye":[388,89.89866012478677,185],"at":[393,89.69866012478677,125]},"ring33-whole":{"eye":[20,2000,-230],"at":[20,90,-229.999],"span":1230}});Object.assign(reviewViews,{"photo1": {"eye": [-105.83919431149818, 154.65926319928778, -19.00876133609942], "at": [-41.26180452770702, 95.65926319928778, -11.60871209894512]}, "photo2": {"eye": [58.42464945857598, 131.65926319928778, 88.18913803641946], "at": [49.45040437010369, 110.05926319928778, 45.28852119828959]}, "facade": {"eye": [23.86761749750523, 126.65926319928778, 66.51400154223481], "at": [31.73943455461194, 123.65926319928778, 18.900615859010756]}, "campus": {"eye": [-111.01718517063821, 203.65926319928778, 150.90647756454382], "at": [12.67458693397197, 112.65926319928778, 20.138188160647513]}, "moving": {"eye": [27.687220522547115, 95.65926319928778, 89.39763396217833], "at": [42.11792726808497, 99.65926319928778, 74.14133353172377]}});Object.assign(reviewViews,{"roof38-ground": {"eye": [46.5051283983544, 112.35926319928778, 41.126148143139886], "at": [40.693204424847906, 112.35926319928778, 35.628736049601656]}, "roof38-reverse": {"eye": [42.14618541822453, 112.35926319928778, 37.003089072986214], "at": [53.043542868549224, 109.65926319928778, 47.31073674837039]}, "wing38-ground": {"eye": [-23.043025810220094, 91.65926319928778, -68.70578822411326], "at": [-46.40702720775758, 94.80926319928778, -44.00511133671063]}, "plaza38-ground": {"eye": [-67.51292914523805, 94.80926319928778, -14.41557089746997], "at": [-42.00877024263167, 95.65926319928778, -38.468385258176355]}});
Object.assign(reviewViews,{  "A": {    "eye": [      -298.33215490975823,      273.6592631992878,      28.78726485977498    ],    "at": [      -49.74217012651393,      95.65926319928778,      39.55849809772842    ],    "fov": 0.83  },  "B": {    "eye": [      -45.65678858987966,      92.95926319928778,      84.7172143959153    ],    "at": [      -64.2105544055712,      92.65926319928778,      104.33245780649975    ],    "fov": 1.05  },  "C": {    "eye": [      -56.730240746948205,      93.05926319928778,      93.51372832616713    ],    "at": [      -20.309885627257415,      96.65926319928778,      55.00973200168653    ],    "fov": 1.1  },  "D": {    "eye": [      -91.3470619112513,      91.95926319928778,      44.2524281760629    ],    "at": [      -59.69762838841045,      95.65926319928778,      12.247532336781106    ],    "fov": 1.04  },  "E": {    "eye": [      -65.31298243693678,      95.75926319928777,      13.81845528514583    ],    "at": [      -38.1592726159736,      95.65926319928778,      -1.791671010273042    ],    "fov": 1.12  },  "F": {    "eye": [      -56.948922341641335,      95.15926319928778,      9.341570350027851    ],    "at": [      -26.025979315488783,      103.65926319928778,      -23.350502000946225    ],    "fov": 1.02  },  "G": {    "eye": [      -28.774685362257898,      103.85926319928778,      -20.444540014192974    ],    "at": [      -85.08384533602873,      91.65926319928778,      40.541347722629276    ],    "fov": 1.02  },  "H": {    "eye": [      -93.78125607805217,      91.95926319928778,      58.467726229860894    ],    "at": [      -52.25335581183022,      90.65926319928778,      101.87778842146257    ],    "fov": 1.06  },  "I": {    "eye": [      -19.150941295612725,      95.95926319928778,      71.24724560556533    ],    "at": [      -14.812473533719185,      95.85926319928778,      49.19780802818003    ],    "fov": 1.02  }});
Object.assign(reviewViews,{"civic42-stair-joint":{"eye": [-85.68653116860996, 98.15926319928778, 248.29060222305003], "at": [-81.38431174860997, 99.15926319928778, 252.47281552305003], "fov": 0.9},"civic42-terrace":{"eye": [-47.026559448609966, 107.35926319928778, 281.68830556305005], "at": [-39.95619884860997, 108.25926319928777, 281.58830046305], "fov": 0.9},"civic42-side-ground":{"eye": [-53, 94.5, 198], "at": [-24, 91.8, 215], "fov": 0.9},"civic42-culture":{"eye": [-140, 135, 183], "at": [-72, 103, 280], "fov": 0.9},"civic42-side":{"eye": [20, 121, 257], "at": [-63, 94, 130], "fov": 0.9},"civic42-admin":{"eye": [-230, 142, 240], "at": [-96, 96, 158], "fov": 0.9},"civic42-under":{"eye": [-204, 90.6, 189], "at": [-138, 90.6, 185], "fov": 0.9},"civic42-entry":{"eye": [-123, 95, 176], "at": [-66, 101, 113], "fov": 0.9},"civic42-steps":{"eye": [-103, 96, 218], "at": [-65, 103, 273], "fov": 0.9},"civic42-bear":{"eye": [-81, 104, 188], "at": [-118, 101, 206], "fov": 0.9},"finish41-1":{"eye": [-2, 143, -1034], "at": [-2, 107, -1125], "fov": 1.05},"finish41-2":{"eye": [88, 142, -915], "at": [-13, 109, -895], "fov": 1.02},"finish41-3":{"eye": [-180, 165, -929], "at": [-60, 105, -966], "fov": 1.02},"finish41-ground1":{"eye": [9, 97.4, -1081], "at": [12, 97, -1115], "fov": 1.05},"finish41-ground2":{"eye": [18, 97.4, -911], "at": [-4, 98, -901], "fov": 1.05},"finish41-ground3":{"eye": [-91, 97.4, -927], "at": [-51, 99, -938], "fov": 1.05},"finish41-311":{"eye": [-76, 119, -1080], "at": [-32, 106, -1122], "fov": 1.02},"b40-310": {"eye": [-44, 122, -1110], "at": [-91, 105, -1160]}, "b40-311": {"eye": [8, 131, -1181], "at": [-29, 110, -1130]}, "b40-312": {"eye": [60, 133, -934], "at": [-20, 112, -903]}, "b40-313": {"eye": [-65, 117, -816], "at": [-24, 102, -863]}, "b40-314": {"eye": [120, 125, -740], "at": [25, 109, -811]}, "b40-campus": {"eye": [150, 225, -760], "at": [-20, 110, -1000]}, "entry40-310": {"eye": [-66.4636605, 97.3730687449295, -1168.82042], "at": [-78.3634165, 98.5764707449295, -1168.82042], "fov": 1.04}, "entry40-311": {"eye": [-13.567615794941945, 97.3730687449295, -1111.7127832595834], "at": [-21.802835663524924, 98.13805449775636, -1111.9726762265955], "fov": 1.04}, "entry40-312": {"eye": [4.004713277126223, 97.3730687449295, -909.0085884953912], "at": [-1.568630692135982, 97.1730687449295, -907.763722731765], "fov": 1.04}, "entry40-313": {"eye": [-16.014580468365818, 97.3730687449295, -845.0780828789465], "at": [-17.385400073478486, 97.1730687449295, -850.6217916897878], "fov": 1.04}, "entry40-314": {"eye": [43.5755299441045, 97.3730687449295, -827.0597915830269], "at": [37.665734158300026, 97.1730687449295, -824.9634838213299], "fov": 1.04}});
Object.assign(reviewViews,{"facade53-150": {"eye": [-98.83521000000007, 124.32731369999996, 846.9202100000001], "at": [-147.2655, 100.65926, 895.3505], "fov": 0.72}, "facade53-152": {"eye": [-12.527789999999996, 123.4355463, 761.29079], "at": [-59.275499999999994, 93.65926, 808.0385], "fov": 0.72}, "facade53-152-1": {"eye": [-26.27594, 121.3629018, 883.47356], "at": [-69.113, 102.65926, 840.6365000000001], "fov": 0.72}, "facade53-153": {"eye": [60.5134, 124.88201700000002, 773.9581], "at": [11.036499999999998, 99.65926000000002, 823.435], "fov": 0.72}, "facade53-71": {"eye": [-92.97117000000001, 157.33008510000002, 840.46783], "at": [17.7285, 97.65926000000002, 951.1675], "fov": 0.72}, "facade53-71-1": {"eye": [125.17033999999997, 134.2709352, 769.23216], "at": [57.9785, 98.65926000000002, 836.424], "fov": 0.72}, "facade53-71-2": {"eye": [-111.8663, 139.55421900000002, 1103.8548], "at": [-34.706, 96.65926000000002, 1026.6945], "fov": 0.72}, "facade53-70": {"eye": [-60.022189999999995, 140.29059570000038, 687.7921900000001], "at": [18.5275, 94.65926000000037, 609.2425000000001], "fov": 0.72}, "facade53-113": {"eye": [-65.80369, 121.7313207, 714.61019], "at": [-22.2715, 95.65925999999999, 671.078], "fov": 0.72}});
Object.assign(reviewViews,{"entry53-70": {"eye": [64.422, 90.75925999999998, 643.106], "at": [9.780526315789478, 92.65925999999999, 602.2954736842106], "fov": 0.9}, "entry53-71-2": {"eye": [-76.347, 90.75925999999998, 1019.335], "at": [-34.78075, 92.65925999999999, 1026.46875], "fov": 0.9}, "entry53-152-1": {"eye": [-34.701, 90.75925999999997, 838.017], "at": [-59.02562499999999, 92.65925999999997, 840.57375], "fov": 0.9}});
Object.assign(reviewViews,{"facade58-16": {"eye": [76.84245000000001, 195.85053, 671.9299500000001], "at": [-85.143, 99.57926, 509.94450000000006], "fov": 0.6}, "facade58-16-1": {"eye": [-141.533, 127.45926058940233, 369.869], "at": [-93.53299999999999, 95.53926058940233, 417.869], "fov": 0.72}, "facade58-64": {"eye": [-191.75, 127.45925998707952, 588.4365], "at": [-239.75, 96, 540.4365], "fov": 0.72}, "facade58-67": {"eye": [-161.6875, 127.45925999999986, 554.685], "at": [-209.6875, 95.85925999999986, 506.685], "fov": 0.72}, "facade58-83": {"eye": [32.274750000000026, 139.53681, 571.20375], "at": [-35.8545, 99.21926, 503.0745], "fov": 0.72}, "facade58-101": {"eye": [-108.32895, 131.27979048189462, 425.58745], "at": [-162.69650000000001, 95.05926048189463, 479.955], "fov": 0.72}});
Object.assign(reviewViews,{"roof79-main":{"eye":[-238.32519,140.5733617,281.36881],"at":[-159.9495,96.034246,359.7445],"fov":0.72},"roof79-oblique":{"eye":[-243,139,356],"at":[-157,100,364],"fov":0.68},"roof79-reverse":{"eye":[-78,143,441],"at":[-157,100,364],"fov":0.68},"roof79-top":{"eye":[-157,235,363.99],"at":[-157,100,364],"fov":0.68},"roof79-low":{"eye":[-147,93,315],"at":[-158,102,334],"fov":0.75}});
Object.assign(reviewViews,{"facade57-15": {"eye": [-86.55255, 129.79042650000002, 310.08395], "at": [-27.814500000000002, 96.65926000000002, 368.822], "fov": 0.72}, "facade57-15-1": {"eye": [-140, 133, 350], "at": [-72, 96, 389], "fov": 0.72}, "facade57-17": {"eye": [27.26021, 123.4816563, 474.68371], "at": [-19.5745, 97.65926, 427.849], "fov": 0.72}, "facade57-72": {"eye": [50.301030000000004, 128.54730090000004, 261.97796999999997], "at": [-6.091499999999998, 97.65926000000002, 318.3705], "fov": 0.72}, "facade57-84": {"eye": [61.37856999999996, 123.54067709999998, 409.34857], "at": [14.4325, 95.65926, 362.40250000000003], "fov": 0.72}, "facade57-103": {"eye": [-238.32519, 140.5733617, 281.36881000000005], "at": [-159.9495, 96.034246, 359.7445], "fov": 0.72}});
Object.assign(reviewViews,{"facade56-57": {"eye": [152.40923000000006, 126.13113690000003, 779.83223], "at": [100.5755, 96.65926, 727.9984999999999], "fov": 0.72}, "facade56-57-1": {"eye": [194.37288999999993, 128.99825669999998, 735.7938899999999], "at": [137.1295, 100.65926000000002, 678.5505], "fov": 0.72}, "facade56-58": {"eye": [-58.8103, 139.277559, 794.7572999999999], "at": [17.828, 96.65925999999999, 718.1189999999999], "fov": 0.72}, "facade56-59": {"eye": [142.48811999999998, 144.4815336, 760.79512], "at": [56.031, 100.65926, 674.338], "fov": 0.72}, "facade56-140": {"eye": [319.7805999999999, 141.76288799999998, 511.76640000000015], "at": [238.45299999999997, 95.65926, 593.094], "fov": 0.72}, "facade56-220": {"eye": [300.72420999999997, 157.4416713, 695.12771], "at": [189.814, 102.65926000000002, 584.2175], "fov": 0.72}, "facade56-221": {"eye": [300.71740000000005, 132.55933200000004, 721.7004000000002], "at": [236.755, 100.65926, 657.738], "fov": 0.72}, "facade56-222": {"eye": [45.813470000000066, 132.42054089999996, 539.5239700000001], "at": [109.51400000000001, 100.65925999999999, 603.2245], "fov": 0.72}});
Object.assign(reviewViews,{"facade54-80": {"eye": [54.36645000000005, 124.04973150005758, 1062.7150499999998], "at": [102.273, 98.6592600000576, 1014.8084999999999], "fov": 0.72}, "facade54-81": {"eye": [247.65335999999996, 125.1854208, 940.9363599999999], "at": [197.60399999999998, 98.65926, 890.887], "fov": 0.72}, "facade54-85": {"eye": [218.15097000000003, 142.68554910000003, 853.2550299999999], "at": [135.0825, 104.65926000000002, 936.3235], "fov": 0.72}, "facade54-85-1": {"eye": [168.1905, 119.8592600083397, 1052.853], "at": [128.1905, 91.6592600083397, 1012.853], "fov": 0.72}, "facade54-86": {"eye": [12.738259999999983, 134.6259822020488, 1031.09926], "at": [80.6, 98.65926000204878, 1098.961], "fov": 0.72}, "facade54-137": {"eye": [160.31921, 123.38943630000001, 912.12171], "at": [113.6585, 98.65926000000002, 865.461], "fov": 0.72}, "facade54-137-1": {"eye": [158.4025, 119.85925999999999, 785.6415], "at": [118.4025, 98.65925999999999, 825.6415], "fov": 0.72}, "facade54-137-2": {"eye": [217.04214, 127.48815419999998, 886.3041400000001], "at": [162.648, 100.65925999999999, 831.9100000000001], "fov": 0.72}, "facade54-223": {"eye": [265.0793, 127.29818099808169, 669.7793], "at": [319.115, 98.65925999808168, 723.815], "fov": 0.72}});
Object.assign(reviewViews,{'entry55-86':{eye:[4.429,90.76,1124.161],at:[52,99,1115],fov:.9},'entry55-223':{eye:[282.03,90.76,713.76],at:[304,95,705],fov:.9}});
Object.assign(reviewViews,{"facade61-5": {"eye": [246.2357, 143.53878, 105.4068], "at": [171.4365, 95.05926000000001, 180.20600000000002], "fov": 0.72}, "facade61-7": {"eye": [286.81579999999997, 145.02534000000003, 216.76080000000002], "at": [209.539, 95.05926000000002, 139.484], "fov": 0.72}, "facade61-8": {"eye": [223.73149999999998, 127.45925999999999, 79.749], "at": [175.73149999999998, 96.25925999999998, 127.749], "fov": 0.72}, "facade61-9": {"eye": [322.8778, 143.08164, 207.5033], "at": [248.8405, 95.05926000000001, 133.466], "fov": 0.72}, "facade61-10": {"eye": [346.12850000000003, 127.45926, 93.84100000000001], "at": [298.12850000000003, 95.05926000000001, 141.841], "fov": 0.72}, "facade61-10-1": {"eye": [400.54134999999997, 134.0693699999999, 171.77085], "at": [341.5245, 98.7392599999999, 112.754], "fov": 0.72}, "facade61-14": {"eye": [327.07269999999994, 132.47507999999732, 266.70619999999997], "at": [270.71299999999997, 95.05925999999735, 210.3465], "fov": 0.72}, "facade61-61": {"eye": [223.05815, 142.72741990342513, 163.63865], "at": [151.6115, 99.73942990342512, 92.19200000000001], "fov": 0.72}, "facade61-76": {"eye": [373.894, 127.45925999844424, 142.6375], "at": [325.894, 91.85925999844424, 190.6375], "fov": 0.72}});
Object.assign(reviewViews,{"facade62-11": {"eye": [352.66055, 140.33709, 154.18255], "at": [283.1975, 90.25926, 84.7195], "fov": 0.72}, "facade62-12": {"eye": [183.87165000000002, 136.58270954299758, 120.66785], "at": [245.04500000000002, 96.27869954299757, 59.4945], "fov": 0.72}, "facade62-13": {"eye": [254.14335, 158.7095447972893, -66.46584999999999], "at": [165.1445, 101.59023479728933, 22.533], "fov": 0.72}, "facade62-20": {"eye": [154.8132, 153.42298319928778, 39.9032], "at": [75.207, 102.05926319928778, -39.703], "fov": 0.72}, "facade62-21": {"eye": [107.67009999999999, 156.62785173346754, -43.935900000000004], "at": [19.626, 100.20139173346756, -131.98], "fov": 0.72}, "facade62-65": {"eye": [233.2749, 138.90810000000022, -205.38039999999995], "at": [166.1935, 93.01926000000022, -138.29899999999998], "fov": 0.72}, "facade62-143": {"eye": [156.0498, 143.3761215514994, -146.4438], "at": [91.636, 104.8878415514994, -82.03], "fov": 0.72}});
Object.assign(reviewViews,{"facade63-24": {"eye": [-101.64750000000002, 148.11246019648127, 129.82999999999998], "at": [-184.0695, 95.05926019648128, 47.408], "fov": 0.72}, "facade63-102": {"eye": [-326.09290000000004, 150.2853, 148.09539999999998], "at": [-240.04950000000002, 95.05926000000002, 62.05199999999999], "fov": 0.72}, "facade63-500-297047750": {"eye": [-368.1191, 132.50472, 183.6061], "at": [-311.71, 97.29926, 127.197], "fov": 0.72}, "facade63-500-179742150": {"eye": [-292.994, 135.20766000000003, 127.73], "at": [-353.908, 95.05926000000002, 66.816], "fov": 0.72}, "facade63-500-179742153": {"eye": [-280.60455, 134.58123, -90.14495000000001], "at": [-340.47450000000003, 95.05926000000002, -30.275], "fov": 0.72}, "facade63-500-179742155": {"eye": [-283.81570000000005, 137.59824, -45.474299999999964], "at": [-348.714, 95.05926000000002, 19.424], "fov": 0.72}, "facade63-500-329398248": {"eye": [-169.82725, 181.27220999999997, -107.43174999999998], "at": [-307.5155, 96.65925999999999, 30.256500000000003], "fov": 0.72}});
Object.assign(reviewViews,{"facade64-22": {"eye": [-179.40285, 150.57087000000004, -35.93215000000002], "at": [-92.8835, 95.05926000000007, -122.45150000000001], "fov": 0.72}, "facade64-23": {"eye": [-29.2284, 131.2792200011369, 7.442099999999996], "at": [-83.595, 95.0592600011369, -46.9245], "fov": 0.72}, "facade64-25": {"eye": [-264.28075, 148.9133100019732, 53.933249999999994], "at": [-180.524, 95.0592600019732, -29.823500000000003], "fov": 0.72}, "facade64-25-1": {"eye": [-297.6485, 139.98996000000008, -81.35600000000002], "at": [-228.764, 95.05926000000008, -12.471499999999999], "fov": 0.72}, "facade64-26": {"eye": [-98.916, 127.45926007562967, -72.6075], "at": [-146.916, 90.25926007562967, -24.6075], "fov": 0.72}, "facade64-27": {"eye": [-93.5854, 147.82632, -23.755899999999997], "at": [-175.53050000000002, 95.05926000000002, -105.70100000000001], "fov": 0.72}, "facade64-28": {"eye": [-204.89875, 131.77341, -204.96875], "at": [-149.70850000000002, 99.41926000000001, -149.7785], "fov": 0.72}, "facade64-56": {"eye": [15.27655, 140.933289531472, -212.47055], "at": [-54.281499999999994, 97.19845953147201, -142.9125], "fov": 0.72}, "facade64-56-1": {"eye": [-84.553, 128.89411477005999, -147.038], "at": [-36.553, 99.45411477005999, -99.038], "fov": 0.72}});
Object.assign(reviewViews,{"facade66-75": {"eye": [-207.97930000000008, 128.38817999999998, -372.60119999999995], "at": [-257.52750000000003, 93.29926, -323.053], "fov": 0.72}, "facade66-75-1": {"eye": [-258.28035, 128.5597500000062, -237.46135], "at": [-308.1145, 99.81926000000622, -287.2955], "fov": 0.72}, "facade66-129": {"eye": [-265.14790000000005, 127.53090000000003, -187.1704], "at": [-217.0285, 95.05926000000002, -139.051], "fov": 0.72}, "facade66-200": {"eye": [-203.37529999999998, 158.74638000000002, -248.2232], "at": [-303.52049999999997, 98.25926000000001, -148.078], "fov": 0.72}, "facade66-201": {"eye": [-264.9585, 127.45926000000004, -188.995], "at": [-312.9585, 98.57926000000005, -236.995], "fov": 0.72}, "facade66-203": {"eye": [-400.7147, 141.75468, -0.9768000000000114], "at": [-328.889, 97.53926000000001, -72.80250000000001], "fov": 0.72}});
Object.assign(reviewViews,{"facade67-30": {"eye": [-165.70354999999998, 138.33639, -307.93805], "at": [-99.575, 96.65926, -241.80949999999999], "fov": 0.72}, "facade67-30-2": {"eye": [-60.6635, 127.45925999999999, -147.21949999999998], "at": [-108.6635, 90.45925999999999, -195.21949999999998], "fov": 0.72}, "facade67-31": {"eye": [-113.03895000000003, 139.98939, -146.74695], "at": [-181.9225, 96.65926, -215.63049999999998], "fov": 0.72}, "facade67-32": {"eye": [-259.64485, 147.39027000000002, -347.45085], "at": [-178.4265, 95.05926000000002, -266.2325], "fov": 0.72}, "facade67-35": {"eye": [100.33770000000004, 156.97368000000003, -171.90029999999996], "at": [3.1470000000000002, 96.85926000000002, -269.091], "fov": 0.72}, "facade67-43": {"eye": [17.039499999999997, 127.69133154782415, -147.42000000000002], "at": [-30.960500000000003, 95.29133154782416, -195.42000000000002], "fov": 0.72}, "facade67-43-1": {"eye": [-4.360249999999979, 128.10261000000003, -212.14524999999995], "at": [-53.432500000000005, 97.21926000000002, -261.2175], "fov": 0.72}, "facade67-43-2": {"eye": [-21.063000000000002, 127.45926, -161.2615], "at": [-69.063, 95.05926000000001, -209.2615], "fov": 0.72}});
Object.assign(reviewViews,{"facade68-32-1": {"eye": [-148.654, 127.45925999999999, -361.37350000000004], "at": [-196.654, 95.65925999999999, -313.37350000000004], "fov": 0.72}, "facade68-33": {"eye": [-220.20445, 152.96943, -398.62495], "at": [-129.6875, 90.25925999999998, -308.108], "fov": 0.72}, "facade68-34": {"eye": [6.94295000000001, 129.13203000000001, -282.84655], "at": [-43.845, 92.33926000000002, -333.6345], "fov": 0.72}, "facade68-36": {"eye": [6.666899999999991, 134.2398, -328.0951], "at": [-52.634, 96.65926, -387.396], "fov": 0.72}, "facade68-37": {"eye": [-186.68544999999995, 144.45362999999998, -443.65945], "at": [-110.3615, 96.65926000000002, -367.3355], "fov": 0.72}, "facade68-38": {"eye": [-54.780649999999994, 143.06397, -534.72335], "at": [-128.7885, 95.05926000000002, -460.7155], "fov": 0.72}, "facade68-39": {"eye": [51.74500000000004, 155.77326000000005, -373.65], "at": [-43.445, 99.85926000000002, -468.84000000000003], "fov": 0.72}, "facade68-44-1": {"eye": [53.362249999999996, 128.15961, -372.38125], "at": [4.195, 95.53925999999998, -421.5485], "fov": 0.72}});
Object.assign(reviewViews,{"facade69-18": {"eye": [123.05050000000001, 130.96116000001376, -193.2385], "at": [69.214, 96.37926000001374, -247.07500000000002], "fov": 0.72}, "facade69-19": {"eye": [124.95905000000003, 134.5629900012941, -253.78494999999998], "at": [65.1195, 94.73926000129408, -313.6245], "fov": 0.72}, "facade69-29": {"eye": [205.07844999999998, 133.07643000418398, -380.71545], "at": [147.7165, 93.45926000418397, -323.3535], "fov": 0.72}, "facade69-46": {"eye": [251.9965, 127.85554890661808, -261.1735], "at": [203.9965, 90.65554890661808, -213.1735], "fov": 0.72}, "facade69-66": {"eye": [231.6715, 127.45926043120018, -221.442], "at": [183.6715, 95.05926043120019, -269.442], "fov": 0.72}, "facade69-138": {"eye": [282.24965, 128.50275001181328, -408.49865], "at": [232.5105, 98.2592600118133, -358.7595], "fov": 0.72}, "facade69-139": {"eye": [240.0617, 132.7030800000016, -329.80330000000004], "at": [183.322, 95.81926000000159, -386.543], "fov": 0.72}, "facade69-141": {"eye": [201.95850000000002, 127.45926000000665, -322.696], "at": [153.95850000000002, 90.25926000000665, -370.696], "fov": 0.72}, "facade69-142": {"eye": [97.56900000000002, 127.45926202887374, -216.6275], "at": [145.56900000000002, 98.61926202887375, -264.6275], "fov": 0.72}});
Object.assign(reviewViews,{"facade70-40": {"eye": [8.649500000000003, 127.45926000000003, -583.8405], "at": [-39.3505, 95.05926000000004, -535.8405], "fov": 0.72}, "facade70-104": {"eye": [-10.728900000000024, 154.11570000000003, -552.2904], "at": [81.6985, 93.05926000000002, -459.863], "fov": 0.72}, "facade70-104-1": {"eye": [54.01820000000001, 143.25263999999999, -366.48370000000006], "at": [128.3405, 98.73926, -440.80600000000004], "fov": 0.72}, "facade70-105": {"eye": [77.86120000000003, 133.59114, -584.2307999999999], "at": [136.08100000000002, 97.89926000000001, -526.011], "fov": 0.72}, "facade70-130": {"eye": [-59.515, 127.45926, -577.923], "at": [-107.515, 95.05926000000001, -529.923], "fov": 0.72}, "facade70-131": {"eye": [-63.210499999999996, 127.45926001845946, -562.2135000000001], "at": [-111.2105, 95.61926001845946, -610.2135000000001], "fov": 0.72}, "facade70-132": {"eye": [221.6048, 129.98874000000166, -409.3522], "at": [169.389, 97.01926000000167, -461.568], "fov": 0.72}, "facade70-133": {"eye": [-192.72305, 128.95988999999997, -573.8545499999999], "at": [-142.222, 95.05926, -523.3534999999999], "fov": 0.72}, "facade70-135": {"eye": [59.686, 127.45926, -566.84], "at": [11.686, 95.05926000000001, -518.84], "fov": 0.72}});
Object.assign(reviewViews,{"facade71-915": {"eye": [537.395, 123.13232966569376, 714.245], "at": [489.395, 89.13232966569376, 666.245], "fov": 0.72}, "facade71-916": {"eye": [508.005, 123.13233010354762, 756.9], "at": [460.005, 89.13233010354762, 708.9], "fov": 0.72}, "facade71-917": {"eye": [532.5350000000001, 123.13232962451066, 705.2249999999999], "at": [484.535, 89.13232962451066, 753.2249999999999], "fov": 0.72}});
Object.assign(reviewViews,{"plaza72-agora-oblique": {"eye": [-205, 152.65926000071227, 405], "at": [-125, 90.65926000071228, 485], "fov": 0.65}, "plaza72-agora-top": {"eye": [-125, 288.65926000071227, 484.99], "at": [-125, 88.65926000071228, 485], "fov": 0.65}, "plaza72-acro-oblique": {"eye": [-155, 177.39926319928776, -30], "at": [-45, 91.39926319928777, 80], "fov": 0.65}, "plaza72-acro-top": {"eye": [-45, 364.39926319928776, 79.99], "at": [-45, 89.39926319928777, 80], "fov": 0.65}, "plaza72-abang-oblique": {"eye": [-33, 146.1224355485441, 97], "at": [37, 92.12243554854409, 167], "fov": 0.65}, "plaza72-abang-top": {"eye": [37, 265.1224355485441, 166.99], "at": [37, 90.12243554854409, 167], "fov": 0.65}, "plaza72-red-oblique": {"eye": [-146, 143.05926000000002, -411], "at": [-78, 90.65926000000002, -343], "fov": 0.65}, "plaza72-red-top": {"eye": [-78, 258.65926, -343.01], "at": [-78, 88.65926000000002, -343], "fov": 0.65}, "plaza72-liberation-oblique": {"eye": [50, 152.65926000001085, 86], "at": [130, 90.65926000001085, 166], "fov": 0.65}, "plaza72-liberation-top": {"eye": [130, 288.6592600000108, 165.99], "at": [130, 88.65926000001085, 166], "fov": 0.65}, "plaza72-justice-oblique": {"eye": [-137, 156.65926000000198, 290], "at": [-52, 90.65926000000198, 375], "fov": 0.65}, "plaza72-justice-top": {"eye": [-52, 301.15926000000195, 374.99], "at": [-52, 88.65926000000198, 375], "fov": 0.65}, "plaza72-justice-correct": {"eye": [-67, 158.65926, 368], "at": [-12, 88.65925999999999, 363], "fov": 0.7}, "plaza72-red-clear": {"eye": [-61, 148.65926000000002, -321], "at": [-76, 88.65926000000002, -346], "fov": 0.7}, "plaza72-abang-clear": {"eye": [16, 154.4277415256327, 207], "at": [36, 89.42774152563271, 172], "fov": 0.7}});
Object.assign(reviewViews,{"plaza72-justice-close": {"eye": [-20, 96, 351], "at": [-12, 90.4, 366], "fov": 0.7}, "plaza72-abang-close": {"eye": [47, 95, 165], "at": [35, 91.3, 170], "fov": 0.8}, "plaza72-red-close": {"eye": [-94, 95, -355], "at": [-83, 89, -338], "fov": 0.85}, "plaza72-liberation-close": {"eye": [126, 103, 133], "at": [136, 88.7, 152], "fov": 0.8}, "plaza72-acro-close": {"eye": [-45, 97, 113], "at": [-35, 89, 97], "fov": 0.8}});
Object.assign(reviewViews,{"waterfall73-north": {"eye": [90, 138.65926112500966, -500], "at": [90, 88.65926112500968, -590], "fov": 0.65}, "waterfall73-south": {"eye": [90, 138.65926112500966, -680], "at": [90, 88.65926112500968, -590], "fov": 0.65}, "waterfall73-west": {"eye": [0, 138.65926112500966, -580], "at": [90, 88.65926112500968, -590], "fov": 0.65}, "waterfall73-top": {"eye": [90, 288.65926112500966, -590.01], "at": [90, 88.65926112500968, -590], "fov": 0.65}, "waterfall73-ground": {"eye": [82, 90.5, -571], "at": [97, 88.7, -587], "fov": 0.9}});
Object.assign(reviewViews,{'tunnel80-library':{eye:[12,103,106],at:[30,96,144],fov:.65},'tunnel80-jaha':{eye:[49,102,190],at:[30,96,144],fov:.65},'tunnel80-inside':{eye:[27.9,94.6,137],at:[36,94.2,160],fov:.9},'tunnel80-inside-reverse':{eye:[32.7,94.3,150.5],at:[23,94.5,124],fov:.9}});
Object.assign(reviewViews,{"surface74-jaha109-oblique": {"eye": [-66, 148.65926032905065, 307], "at": [9, 88.65926032905064, 232], "fov": 0.65}, "surface74-jaha109-top": {"eye": [9, 276.15926032905065, 231.99], "at": [9, 88.65926032905064, 232], "fov": 0.65}, "surface74-asia101-oblique": {"eye": [-204, 151.0621829016477, 372], "at": [-126, 88.6621829016477, 450], "fov": 0.65}, "surface74-asia101-top": {"eye": [-126, 283.6621829016477, 449.99], "at": [-126, 88.6621829016477, 450], "fov": 0.65}, "surface74-law15-oblique": {"eye": [-135, 156.65926000000053, 290], "at": [-50, 88.65926000000054, 375], "fov": 0.65}, "surface74-law15-top": {"eye": [-50, 301.15926000000053, 374.99], "at": [-50, 88.65926000000054, 375], "fov": 0.65}, "surface74-engineering38-oblique": {"eye": [-210, 156.65925999999996, -335], "at": [-125, 88.65925999999997, -420], "fov": 0.65}, "surface74-engineering38-top": {"eye": [-125, 301.15925999999996, -420.01], "at": [-125, 88.65925999999997, -420], "fov": 0.65}, "surface74-student63-oblique": {"eye": [-3, 159.05926319928778, 140], "at": [-91, 88.65926319928778, 52], "fov": 0.65}, "surface74-student63-top": {"eye": [-91, 308.6592631992878, 51.99], "at": [-91, 88.65926319928778, 52], "fov": 0.65}, "surface74-humanities1-oblique": {"eye": [-90, 159.0069580078125, 205], "at": [-5, 91.0069580078125, 120], "fov": 0.65}, "surface74-humanities1-top": {"eye": [-5, 303.5069580078125, 119.99], "at": [-5, 91.0069580078125, 120], "fov": 0.65}, "surface74-dongwon113-oblique": {"eye": [-102, 152.65926, 570], "at": [-22, 88.65925999999999, 650], "fov": 0.65}, "surface74-dongwon113-top": {"eye": [-22, 288.65926, 649.99], "at": [-22, 88.65925999999999, 650], "fov": 0.65}, "surface74-jaha109-detail-oblique": {"eye": [-27, 123.38920824101785, 292], "at": [15, 89.78920824101785, 250], "fov": 0.65}, "surface74-jaha109-detail-top": {"eye": [15, 194.78920824101783, 249.99], "at": [15, 89.78920824101785, 250], "fov": 0.65}, "surface74-jaha-ground": {"eye": [26, 91, 245], "at": [32, 90, 237], "fov": 0.9}, "surface74-admin-ground": {"eye": [-35, 92, 119], "at": [-20, 91, 127], "fov": 0.9}});
Object.assign(reviewViews,{"tennis81-engineering-oblique":{"eye":[-254,147,-437],"at":[-203,90,-363],"fov":0.69},"tennis81-engineering-reverse":{"eye":[-143,135,-300],"at":[-203,90,-363],"fov":0.69},"tennis81-engineering-top":{"eye":[-202,211,-365],"at":[-202,89,-364.99],"fov":0.67},"tennis81-headquarters-oblique":{"eye":[292,219,574],"at":[181,90,722],"fov":0.72},"tennis81-headquarters-reverse":{"eye":[67,212,868],"at":[181,90,722],"fov":0.72},"tennis81-headquarters-top":{"eye":[180,340,722],"at":[180,89,722.01],"fov":0.67},"tennis81-engineering-detail":{"eye":[-181,102,-400],"at":[-183,90,-358],"fov":0.72},"tennis81-headquarters-detail":{"eye":[232,126,759],"at":[195,90,727],"fov":0.72},"tennis81-engineering-compare":{"eye":[-254,147,-437],"at":[-203,90,-363],"fov":0.65},"tennis81-headquarters-compare":{"eye":[292,219,574],"at":[181,90,722],"fov":0.65}});
Object.assign(reviewViews,{"jaha82-approved-oblique":{"eye":[-34.9096,128.6593,237.4401],"at":[7.0904,88.6593,182.4401],"fov":0.8},"jaha82-reverse":{"eye":[51,124,143],"at":[9,90,185],"fov":0.8},"jaha82-top":{"eye":[8.87,180,184.42],"at":[8.87,88.66,184.32],"fov":0.8},"jaha82-waterfront":{"eye":[-17,96,215],"at":[15,93,176],"fov":0.9},"jaha82-monument":{"eye":[9,97,207],"at":[20,91,193.9],"fov":0.83}});
Object.assign(reviewViews,{"waterfall83-main-oblique": {"eye": [120, 116, -556], "at": [94, 94, -592], "fov": 0.75}, "waterfall83-road-approach": {"eye": [119, 108, -560], "at": [99, 94, -592], "fov": 0.8}, "waterfall83-front": {"eye": [97, 97, -554], "at": [98, 94, -595], "fov": 0.8}, "waterfall83-top": {"eye": [85, 181, -590], "at": [85, 89, -589.99], "fov": 0.75}, "waterfall83-baseline": {"eye": [120, 116, -556], "at": [94, 94, -592], "fov": 0.9}, "waterfall83-front-baseline": {"eye": [97, 97, -554], "at": [98, 94, -595], "fov": 0.9}});
Object.assign(reviewViews,{"remove86-A": {"eye": [-82, 144, -197], "at": [-74, 91, -132], "fov": 0.75}, "remove86-B": {"eye": [-23, 150, -231], "at": [-53, 91, -297], "fov": 0.75}, "remove86-ground-A": {"eye": [-80, 90.4, -141], "at": [-75, 90, -125], "fov": 0.9}, "remove86-ground-B": {"eye": [-24, 90.4, -304], "at": [-25, 90, -287], "fov": 0.9}});
Object.assign(reviewViews,{"red90-oblique": {"eye": [-20, 172, -298], "at": [-78, 89, -350], "fov": 0.9}, "red90-top": {"eye": [-78, 235, -350.01], "at": [-78, 89, -350], "fov": 0.65}, "red90-entry": {"eye": [-74, 102, -369], "at": [-80, 90, -340], "fov": 0.9}, "red90-ground": {"eye": [-90, 90.3, -355], "at": [-76, 90.3, -334], "fov": 0.9}});
Object.assign(reviewViews,{"plaza89-oblique": {"eye": [-72, 156, 320], "at": [-18, 89, 352], "fov": 0.9}, "plaza89-top": {"eye": [-16, 210, 354.99], "at": [-16, 89, 355], "fov": 0.68}, "plaza89-bell": {"eye": [-35, 106, 332], "at": [-19, 91, 353], "fov": 0.85}, "plaza89-ground": {"eye": [-27, 90.3, 348], "at": [-12, 90.3, 359], "fov": 0.9}});
Object.assign(reviewViews,{"plaza88-oblique": {"eye": [100, 165, 104], "at": [143, 89, 158], "fov": 0.9}, "plaza88-top": {"eye": [144, 225, 151.99], "at": [144, 89, 152], "fov": 0.72}, "plaza88-ground": {"eye": [143, 90.3, 171], "at": [134, 90, 153], "fov": 0.9}});
Object.assign(reviewViews,{"field87-oblique": {"eye": [128, 185, -264], "at": [194, 89, -331], "fov": 0.75}, "field87-top": {"eye": [194, 240, -333.01], "at": [194, 89, -333], "fov": 0.72}, "field87-gate": {"eye": [211, 91, -291], "at": [194.6, 89.5, -305], "fov": 0.9}, "field87-small": {"eye": [192.5, 90.4, -357.2], "at": [192.5, 89.8, -348], "fov": 0.9}});
Object.assign(reviewViews,{"brick84-oblique": {"eye": [-30, 225, 483], "at": [82, 90, 449], "fov": 0.75}, "brick84-top": {"eye": [80, 300, 450], "at": [80, 89, 450.01], "fov": 0.78}, "brick84-ground": {"eye": [64, 92, 423], "at": [90, 90, 449], "fov": 0.9}});
Object.assign(reviewViews,{"repair85-A": {"eye": [137, 137, 68], "at": [91, 90, 30], "fov": 0.75}, "repair85-B": {"eye": [19, 141, -65], "at": [-3, 94, -124], "fov": 0.75}, "repair85-stair": {"eye": [-12, 105, -105], "at": [-8, 93, -125], "fov": 0.95}, "repair85-ground-A": {"eye": [100, 90.4, 40], "at": [94, 90.5, 27], "fov": 0.9}, "repair85-ground-B": {"eye": [-22, 90.5, -132], "at": [-8, 93, -125], "fov": 0.9}});
let reviewView=reviewViews[new URLSearchParams(location.search).get('review')];if(new URLSearchParams(location.search).get('review')==='gate-human'){player.position.set(-332,height(-332,817.5)+.95,817.5);}if(reviewView){document.body.classList.add('review');const style=document.createElement('style');style.textContent='.review #intro,.review #mapbox,.review #openGuide,.review .toolbar,.review .controls,.review .hint,.review nav,.review #guide{display:none!important}';document.head.appendChild(style);const picker=document.createElement('select');picker.id='reviewSelect';picker.setAttribute('aria-label','비교 카메라');picker.style.cssText='position:fixed;top:24px;left:42%;z-index:20;padding:8px;background:#ffffffe0;border:0;border-radius:8px';for(const key of Object.keys(reviewViews)){const option=document.createElement('option');option.value=key;option.textContent=key;picker.appendChild(option);}picker.value=new URLSearchParams(location.search).get('review');picker.onchange=()=>{reviewView=reviewViews[picker.value];document.querySelector('#scaleProbe')?.remove();};document.body.appendChild(picker);const details=document.createElement('details');details.style.cssText='position:fixed;top:64px;left:42%;z-index:20;background:#ffffffe0;padding:4px;font:12px sans-serif';const summary=document.createElement('summary');summary.textContent='비교 카메라 좌표';details.appendChild(summary);for(const prop of ['eye','at']){const input=document.createElement('input');input.id='review-'+prop;input.setAttribute('aria-label','카메라 '+prop);input.value=reviewView[prop].join(',');input.oninput=input.onchange=()=>{const values=input.value.split(',').map(Number);if(values.length===3&&values.every(Number.isFinite)){if(!reviewView)reviewView={...reviewViews[picker.value]};reviewView[prop]=values;}};details.appendChild(input);}document.body.appendChild(details);picker.addEventListener('change',()=>{for(const prop of ['eye','at'])document.getElementById('review-'+prop).value=reviewView[prop].join(',');});}
if(reviewView){const cap=document.createElement('button');cap.textContent='화면만 보기';cap.style.cssText='position:fixed;bottom:4px;right:4px;z-index:200;opacity:.3;font-size:10px';cap.onclick=()=>{document.body.classList.toggle('capture42');cap.textContent=document.body.classList.contains('capture42')?'도구 표시':'화면만 보기';};document.body.appendChild(cap);const style=document.createElement('style');style.textContent='.capture42 #reviewSelect,.capture42 body>details,.capture42 details,.capture42 #profile38,.capture42 div:has(>#qa25zone){visibility:hidden!important}';document.head.appendChild(style);}
applyMiniatureStyle(B,scene,sky29.reflection);
if(new URLSearchParams(location.search).get('review')==='gate-human'){const meshes=[player,...player.getChildMeshes()].filter(m=>m.isEnabled());meshes.forEach(m=>m.computeWorldMatrix(true));const lo=Math.min(...meshes.map(m=>m.getBoundingInfo().boundingBox.minimumWorld.y)),hi=Math.max(...meshes.map(m=>m.getBoundingInfo().boundingBox.maximumWorld.y)),h=hi-lo,gh=16.6*(nav.gate.modelScale||1),el=document.createElement('div');el.id='scaleProbe';el.style.cssText='position:fixed;bottom:35px;left:24px;padding:10px;background:#ffffffe8;color:#234;font:14px system-ui;z-index:10';el.textContent='모델 치수 · 캐릭터 '+h.toFixed(2)+' m / 정문 '+gh.toFixed(2)+' m / 높이비 '+(gh/h).toFixed(1)+'배 · 정문 치수 추정';document.body.appendChild(el);}

$('jump').onclick=()=>{if(!flying&&playing){JumpCore.start(jump);uiBusy=false;$('world').focus()}};
$('zoom').value=Math.round((followDistance-6)/59*9);$('zoomValue').textContent=followDistance+'m';
const updateLabels=createBuildingLabels(B,scene,engine,camera,data,$('buildingLabels'),height);
const landmarks=[...new Map([...data.buildings.filter(b=>b.label49),...(data.facilityLabels||[]).map(q=>q.model)].map(b=>[b.id,b])).values()];for(const b of landmarks)if(!b.place)b.place={name:b.label49?.name||b.name,number:'',aliases:[]};
if(new URLSearchParams(location.search).has('audit49'))installIdentityAudit49(B,scene,data,nav,world,identities49);const visited=new Set();
function displayName(b){
 const n=b?.place?.number;
 if(n==='76')return '4식당(76동)';
 if(n==='75-1')return '3식당(75-1동)';
 return PlaceNames.format(b);
}
let orbitZoom=1,viewMode='walk',speedMultiplier=NUSettings.read('speed'),uiBusy=false;
$('speed').value=speedMultiplier;function speedLabel(){$('speedValue').textContent=speedMultiplier.toFixed(1)+'×';$('speed').setAttribute('aria-valuetext',speedMultiplier.toFixed(1)+'배')}speedLabel();try{localStorage.setItem('gwanak.speed',speedMultiplier)}catch{}$('speed').oninput=()=>{speedMultiplier=Math.max(.5,Math.min(3,Math.round(Number($('speed').value)*2)/2));speedLabel();try{localStorage.setItem('gwanak.speed',String(speedMultiplier))}catch{}};
const settings=$('settings'),profileStorage113=(()=>{try{return window.localStorage}catch{return null}})();let profile=PlayerState.load(profileStorage113);
const startIntent121=window.Title105?.startIntent;if(startIntent121)profile.character=startIntent121.character;
$('nickname').value=startIntent121?.nickname||'';
let appliedStyle125, freshVisit154=null;
 // The newcomer guide borrows the avatar for one visit. Restore the free-roam
 // choice before the title picker renders, even when storage is unavailable.
 function beginFresh154(){
  if(freshVisit154)return;
  freshVisit154={previous:profile.character,style:null};
  profile.character='sol';
 }
 function endFresh154(){
  if(!freshVisit154)return;
  profile.character=freshVisit154.previous;
  freshVisit154=null;syncCharacter();
 }
 function styleFor154(kind=profile.character){
  return freshVisit154?.style?CharacterStyle125.normalize({...freshVisit154.style,kind}):CharacterStyle125.load(profileStorage113,kind);
 }
 if(window.fresh146)beginFresh154();
function syncCharacter(){document.querySelectorAll('input[name="avatar"]').forEach(e=>e.checked=e.value===profile.character);$('character').value=profile.character;rig.setCharacter(profile.character);appliedStyle125=styleFor154();rig.setStyle(appliedStyle125);}
syncCharacter();
if(entry126){const y=entry126.y??world.floorAt(entry126.x,entry126.z,nav.outdoor.lawn.base+nav.outdoor.lawn.rise)+.95;player.position.set(entry126.x,y,entry126.z);if(entry126.kind==='resume'){yaw=entry126.yaw;pitch=entry126.pitch;player.rotation.y=entry126.facing;}}
const entryPosition125=player.position.clone();let entryYaw126=yaw,entryFacing126=player.rotation.y,recoverPose126=entry126?.kind==='resume',mobileSession126;
let verticalTarget125=null;
function canChangeFlight125(allowClosingPanel=false){
 return playing&&!settings.open&&!explorer.open&&!$('campusMapDialog').open&&!mobile?.busy&&(!explorer125?.busy||allowClosingPanel)&&!journey125?.busy&&!leisure.busy&&!leisure.seated&&!shuttle?.busy&&!shuttle?.riding&&!shuttle?.waiting&&!interactions?.active&&!guestbook?.busy&&(!residency123||residency123.ready());
}
function flightMessage125(message){explorer125?.notice(message)}
function toggleFlight125(){
 if(!canChangeFlight125()||verticalTarget125!==null)return;
 const {x,y,z}=player.position,feet=y-.95,floor=world.floorAt(x,z,feet),ceiling=world.ceilingAt(x,z,feet);
 if(!Number.isFinite(floor)||world.blocked(x,z,.42,floor)||floor>feet+.22||ceiling-feet<(flying?1.8:3.1)){
  flightMessage125(flying?'착륙할 수 있는 열린 지면으로 이동해 주세요.':'머리 위가 트인 곳에서 날 수 있어요.');return;
 }
 const next=flying?floor+.95:y+1.2;
 // Test the entire vertical column once before committing to the transition.
 const dir=Math.sign(next-y),distance=Math.abs(next-y);
 if(distance>.02){
  const solid=m=>m.name.startsWith('building-')||m.name.startsWith('roof-')||m.name.startsWith('gate-')||m.metadata?.solid15||m.metadata?.facilityId==='snubear';
  for(const [dx,dz] of [[0,0],[.32,0],[-.32,0],[0,.32],[0,-.32]]){
   const ray=new B.Ray(V(x+dx,y+(dir>0?.80:-.88),z+dz),V(0,dir,0),distance);
   if(rayQuery120.pick(ray,solid)?.hit){flightMessage125('장애물이 있어요. 조금 옆으로 이동해 주세요.');return;}
  }
 }
 clear();autoWalk=false;JumpCore.reset(jump);
 verticalTarget125={from:y,y:next,landing:flying,elapsed:0,duration:flying?JumpCore.landingDuration(distance):distance/4};
 flying=true;
 if(target&&!arrived52)choose(target);
 $('world').focus();
}
function applyCharacter(type){
 profile.character=type;syncCharacter();if(!freshVisit154)PlayerState.save(profileStorage113,profile);
 return true;
}
document.querySelectorAll('input[name="avatar"]').forEach(e=>e.addEventListener('change',()=>applyCharacter(e.value)));
$('character').onchange=()=>applyCharacter($('character').value);
function setVisitNickname(value){
 const name=PlayerState.nickname(value);
 const error=name && PlayerState.validate(name);
 if(error)return error;
 profile.nickname=name;
 Community107.rename(name);
 return '';
}
$('visitNameForm').onsubmit=e=>{
 e.preventDefault();
 const error=setVisitNickname($('visitNameInput').value);
 $('visitNameInput').setAttribute('aria-invalid',String(!!error));
 $('visitNameStatus').textContent=error||(profile.nickname?'닉네임을 적용했어요.':'방문자로 표시해요.');
 if(error)$('visitNameInput').focus();
};
function openSettings(){if(!playing||explorer.open||$('campusMapDialog').open)return;interactions?.end();clear();$('visitNameInput').value=profile.nickname;$('visitNameStatus').textContent='이번 탐방에서 함께 있는 사람에게 보여요.';$('visitNameInput').removeAttribute('aria-invalid');settings.showModal();settings.scrollTop=0;document.body.classList.add('settingsOpen');$('closeSettings').focus();}
function closeSettings(){settings.close();}
$('openSettings').onclick=openSettings;$('closeSettings').onclick=closeSettings;
settings.addEventListener('close',()=>{clear();uiBusy=false;document.body.classList.remove('settingsOpen');$('world').focus({preventScroll:true});});
settings.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const items=[...settings.querySelectorAll('button,input,select')].filter(n=>!n.disabled);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
const settingNotice=document.createElement('p');settingNotice.id='settingNotice';settingNotice.setAttribute('role','status');settings.append(settingNotice);
followDistance=NUSettings.read('camera');viewMode='walk';
followDistance=6+Math.round((followDistance-6)/59*9)*59/9;$('zoom').value=Math.round((followDistance-6)/59*9);$('viewMode').value='walk';orbitZoom=followDistance/32;
for(const [id,value]of [['ascend',1],['descend',-1]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);lift=value;uiBusy=false;$('world').focus()});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>lift=0)}$('zoom').oninput=()=>{followDistance=6+Number($('zoom').value)*59/9;$('zoomValue').textContent=followDistance+'m';if(viewMode!=='walk')orbitZoom=followDistance/32;try{localStorage.setItem('3nu.camera',followDistance)}catch{}};
$('viewMode').onchange=e=>{viewMode=e.target.value;orbitZoom=followDistance/32;clear();try{localStorage.setItem('3nu.view',viewMode)}catch{}};
document.querySelectorAll('button:not(#ascend):not(#descend),select,input').forEach(el=>{el.addEventListener('pointerdown',()=>{clear();uiBusy=true});el.addEventListener('focus',clear)});window.addEventListener('pointerup',()=>uiBusy=false);window.addEventListener('pointercancel',()=>uiBusy=false);
let routePath=null,routeIndex=0,autoWalk=false,routeMesh=null,routeDistance=0,sprint=false,arrived52=false,touchSprint=false,touchUp=false,touchDown=false;
const flightPlanner94=FlightNavigation94.create(B,scene,world,nav,data.buildings,mapPlan50.zones);let nearArrival128=null,routeError94='',manualFlight94=false;
const guidance52=Navigation52.create(B,scene),guidanceHint52=document.createElement('div');guidanceHint52.id='guidance52Hint';guidanceHint52.hidden=true;document.body.append(guidanceHint52);
function facilityLabel146(f){
 const where=f.number==='500'&&f.floor==='A동 1층'?'500A동 · 1층':[f.number+'동',f.floor].filter(Boolean).join(' · ');
 if(f.name==='관정 후생시설 문구점')return '관정 문구점 · 공용 통로';
 if(f.number==='500')return f.floor?'나인온스버거 · 500A동 1층 안쪽':'자연대 편의점 · 500동 앞 계단';
 if(f.name.includes(f.number+'동점'))return f.name;
 return (f.label||f.name)+' · '+where;
}
function entranceFor(b){return b?.entrance131||nav.exteriorArrivals[b?.id]?.[0];}
function arrivalNode(b){return entranceFor(b)?.node??nav.anchors[b?.id];}
function destination52(b){if(b?.door146)return b.door146.end;if(b?.shop145)return b.shop145.end;if(b?.point125)return b.point125;const p=b&&nav.points[arrivalNode(b)];if(!p)return null;return[p[0],p[1],world.floorAt(p[0],p[1],p[2]??height(p[0],p[1]))];}
const {detour,createWorldPicking}=await import('./world-movement125.js');
let repair125=null,failedEdges125=new Set(),repairCount125=0,seatIntent125=0,journey125=null;
function routeTo(b,origin){
 routeError94='';const end=destination52(b);if(!end)return null;
 const start=origin||[player.position.x,player.position.z,player.position.y-.95],distance=Math.hypot(end[0]-start[0],end[1]-start[1]);
 if(!origin&&!flying&&!b.waypoints125&&b.door146?.anchor!==4141&&!(distance<20&&world.canWalkTo(start,end))){
  const exit=cafes145?.navigation.leaveTerrace(start);
  if(exit){
   const tail=routeTo(b,exit.at(-1));
   if(tail){const coords=exit.concat(tail.coords.slice(1));return {...tail,coords,distance:FlightNavigation94.remaining(coords,1,start)};}
  }
 }
 if(b.shop145||b.door146){
  const route=b.door146?cafes145.navigation.followDoor(b.door146,start,failedEdges125,flying?flightPlanner94:null):cafes145.navigation.route(b,start,failedEdges125,flying?flightPlanner94:null);
  if(route?.ok===false){routeError94=route.reason;return null}
  return route;
 }
 if(flying){
  if(b.kind125==='level')return {mode:'flight',coords:[start,end],distance};
  const result=flightPlanner94.plan(start,end,b.point125?null:arrivalNode(b));if(!result.ok){routeError94=result.reason;return null;}return result;
 }
 if((b.id==='main-lawn'||b.id==='snubear')&&!b.waypoints125){
  const lawn=nav.outdoor.lawn,dx=start[0]-lawn.center[0],dz=start[1]-lawn.center[1];
  const u=dx*lawn.u[0]+dz*lawn.u[1],v=dx*lawn.v[0]+dz*lawn.v[1];
  if(start[2]<lawn.base+1&&Math.abs(u)<49.42&&v> -42.60&&v<44.42){
   // The parking floor reaches the upper lawn around the outer edge of the deck.
   // Using the horizontal distance alone sends players to the slab overhead.
   // A link saved on the old lower floor may still start inside. Walk
   // out toward the public apron. New paths can never enter the garage.
   const exit=[
    start,[-136.297,233.543,88.756],[-124.297,245.543,92.736],
    [-122.797,245.543,lawn.base+lawn.rise],end
   ];
   return routeTo({...b,waypoints125:exit});
  }
 }
 if(b.waypoints125){
  const course=b.waypoints125;
  let join=0,best=4;
  for(let i=1;i<course.length;i++){
   const a=course[i-1],c=course[i],q=WalkCore.segment(start[0],start[1],a,c);
   if(Math.abs(a[2]+(c[2]-a[2])*q.t-start[2])>.65||q.d>=best)continue;
   best=q.d;join=i;
  }
  const first=course[0],approach=join?null:routeTo({point125:first});
  if(!join&&!approach)return null;
  const coords=join?[start,...course.slice(join)]:[...approach.coords,...course.slice(1)];
  return {coords,distance:FlightNavigation94.remaining(coords,1,start)};
 }
 if(distance<45&&!failedEdges125.size&&world.canWalkTo(start,end))return {coords:[start,end],distance};
 const to=b.point125?(world.nearest(end[0],end[1],true)??world.nearest(end[0],end[1])):arrivalNode(b);
 let path=world.pathFromPosition(start,to,failedEdges125);
 if(!path&&!origin&&!b.point125){
  const exit=cafes145?.navigation.leaveNaturalTerrace(start);
  if(exit){
   const tail=routeTo(b,exit.at(-1));
   if(tail){const coords=exit.concat(tail.coords.slice(1));return {...tail,coords,distance:FlightNavigation94.remaining(coords,1,start)};}
  }
 }
 // A tapped lawn position can also be nearest to an isolated node on arrival.
 if(!path&&b.point125){
  const from=world.nearest(start[0],start[1],true)??world.nearest(start[0],start[1]);
  const reverse=world.pathFromPosition(end,from,failedEdges125);
  if(reverse)path={...reverse,nodes:reverse.nodes.slice().reverse()};
 }
 if(!path)return null;
 const coords=[start];
 for(const id of path.nodes)coords.push(world.walkRoutePoint(nav.points[id],coords.at(-1)));
 if(b.point125)coords.push(end);
 return {...path,coords,distance:path.distance+Math.hypot(start[0]-coords[1][0],start[1]-coords[1][1])};
}
function failRoute125(reason){choose(null);explorer125?.notice(reason);}
function cancelManual125(){
 seatIntent125++;
 if(target?.point125){choose(null);return;}
 if(autoWalk){autoWalk=false;repair125=null;}
}
function beginRepair125(){
 if(!target||++repairCount125>8){failRoute125('우회할 수 있는 길을 찾지 못해 이동을 종료했어요.');return;}
 const coords=routePath.coords,from=[player.position.x,player.position.z,player.position.y-.95];
 // Rejoin past a bad waypoint if the following section remains local.
 let join=routeIndex;
 while(join+1<coords.length&&Math.hypot(coords[join][0]-from[0],coords[join][1]-from[1])<7&&Math.hypot(coords[join+1][0]-from[0],coords[join+1][1]-from[1])<24)join++;
 const q=coords[join],len=Math.hypot(q[0]-from[0],q[1]-from[1]),t=Math.min(1,18/(len||1));
 const x=from[0]+(q[0]-from[0])*t,z=from[1]+(q[1]-from[1])*t;
 const y=world.floorAt(x,z,t===1?q[2]:from[2]);
 repair125={task:detour(world,from,[x,z,y]),resume:join+(t===1?1:0),from};
}
function advanceRepair125(){
 const repair=repair125,until=performance.now()+4;
 do{
  const next=repair.task.next();if(!next.done)continue;
  repair125=null;stuckTime=0;
  if(next.value){
   routePath={...routePath,coords:[repair.from,...next.value,...routePath.coords.slice(repair.resume)]};
   routeIndex=1;drawRoute();return;
  }
  const nodes=routePath.nodes;
  if(nodes?.length>1){
   let best=Infinity,edge;
   for(let i=1;i<nodes.length;i++){const a=nodes[i-1],b=nodes[i],d=WalkCore.segment(repair.from[0],repair.from[1],nav.points[a],nav.points[b]).d;if(d<best){best=d;edge=Math.min(a,b)+':'+Math.max(a,b);}}
   if(!failedEdges125.has(edge)){failedEdges125.add(edge);const alternate=routeTo(target);if(alternate){routePath=alternate;routeIndex=1;drawRoute();return;}}
  }else if(!failedEdges125.size){
   failedEdges125.add('direct');const alternate=routeTo(target);if(alternate){routePath=alternate;routeIndex=1;drawRoute();return;}
  }
  failRoute125('통과할 수 있는 경로가 없어 이동을 종료했어요.');return;
 }while(performance.now()<until);
}
function levelFlightClear125(x,z){
 const from=player.position,feet=from.y-.95,dx=x-from.x,dz=z-from.z,len=Math.hypot(dx,dz);
 if(!len)return true;
 const ux=dx/len,uz=dz/len;
 for(const side of [-.42,0,.42]){
  const sx=from.x-uz*side,sz=from.z+ux*side;
  const n=Math.ceil(len/.35);
  for(let i=1;i<=n;i++){const f=i/n,px=sx+dx*f,pz=sz+dz*f;
   if(world.floorAt(px,pz,feet)>feet+.025||world.ceilingAt(px,pz,feet)<feet+1.8)return false;}
  for(const h of [.12,.95,1.74]){
   const ray=new B.Ray(V(sx,feet+h,sz),V(ux,0,uz),len+.1);
   if(rayQuery120.pick(ray,m=>m.name.startsWith('building-')||m.name.startsWith('roof-')||m.name.startsWith('gate-')||m.metadata?.solid15||m.metadata?.facilityId==='snubear')?.hit)return false;
  }
 }
 return true;
}
let routeSignature52='';
function drawRoute(){const signature=routePath?JSON.stringify(routePath.coords):'';if(signature===routeSignature52)return;routeSignature52=signature;if(!routePath){if(routeMesh)routeMesh.dispose();routeMesh=null;return;}const points=routePath.coords.map(p=>V(p[0],(routePath.mode==='flight'?p[2]:world.floorAt(p[0],p[1],p[2]??height(p[0],p[1])))+.35,p[1]));if(routeMesh&&routeMesh.getTotalVertices()===points.length)B.MeshBuilder.CreateLines('route',{points,instance:routeMesh},scene);else{if(routeMesh)routeMesh.dispose();routeMesh=B.MeshBuilder.CreateLines('route',{points,updatable:true},scene);}routeMesh.color=B.Color3.FromHexString('#d3a347');routeMesh.isPickable=false;}
let linkedWalk163=null;
function choose(b){linkedWalk163=null;nearArrival128=null;seatIntent125++;repair125=null;repairCount125=0;failedEdges125.clear();stuckTime=0;manualFlight94=false;target=b;arrived52=false;autoWalk=false;routePath=routeTo(b);routeIndex=1;routeDistance=routePath?.distance||0;guidance52.update({active:false});guidanceHint52.hidden=true;$('destination').value=b?.id||'';$('autoWalk').hidden=!b||!routePath;$('autoWalk').textContent='길안내 시작';drawRoute();drawResults();campusMap50.selectDestination(b);return{ok:!b||!!routePath,error:routeError94||(!destination52(b)?'등록된 도착 지점이 없어 안내할 수 없어요.':'연결 가능한 길을 찾지 못했어요. 가까운 길로 이동한 뒤 다시 선택해 주세요.')};}
$('autoWalk').onclick=()=>{if(verticalTarget125||leisure.seated||!target||arrived52)return;if(autoWalk&&target.point125){cancelManual125();return;}repair125=null;autoWalk=!autoWalk;if(autoWalk){routePath=routeTo(target);routeIndex=1;drawRoute();if(!routePath)autoWalk=false;}$('autoWalk').textContent=autoWalk?'길안내 중지':'길안내 시작';$('world').focus();};
$('visit').onclick=()=>{if(!target)return;JumpCore.reset(jump);const p=nav.points[nav.anchors[target.id]];if(!p)return;player.position.set(p[0],height(p[0],p[1])+.95,p[1]);clear();autoWalk=false;routePath=null;if(routeMesh){routeMesh.dispose();routeMesh=null;}$('autoWalk').textContent='길안내 시작';};
$('sprint').onclick=()=>{sprint=!sprint;$('sprint').textContent=sprint?'달리기 켜짐':'달리기';};
for(const b of landmarks){const o=document.createElement('option');o.value=b.id;o.textContent=displayName(b);$('destination').append(o)}$('destination').onchange=e=>choose(landmarks.find(b=>b.id===e.target.value)||null);
const explorer=$('explorer');function openSearch94(){clear();drawResults();explorer.hidden=false;$('placeSearch').focus();}$('closeGuide').onclick=()=>{explorer.hidden=true;};explorer.addEventListener('close',clear);
function normalize(s){return s.toLowerCase().replace(/[\s·()]/g,'').replace(/동$/,'')}
function withShops145(query,buildings){return cafes145?.navigation.search(query,buildings)??buildings;}
function drawResults(){const q=normalize($('placeSearch').value);const buildings=landmarks.filter(b=>[displayName(b),b.name,b.place.number,...b.place.aliases].some(v=>normalize(v).includes(q))).sort((a,b)=>Number(b.place.number===q)-Number(a.place.number===q)||a.place.number.localeCompare(b.place.number,undefined,{numeric:true}));const rows=withShops145($('placeSearch').value,buildings);$('resultCount').textContent=`${rows.length}곳`;$('results').replaceChildren();for(const b of rows){const btn=document.createElement('button');btn.className='result';const num=document.createElement('span');num.className='number';num.textContent='↗';const text=document.createElement('span'),title=document.createElement('strong'),info=document.createElement('small');title.textContent=displayName(b);info.textContent=`${mapPlan50.assignments[b.id]||''}${visited.has(b.id)?' · 방문함':''} · 목적지로 선택`;text.append(title);btn.title=displayName(b);btn.setAttribute('aria-label',displayName(b));btn.append(text);btn.onclick=()=>{explorer.hidden=true;$('campusMapDialog').close();if(b.shop145)startTravel125(b);else choose(b)};$('results').append(btn)}if(!rows.length){const p=document.createElement('p');p.textContent='등록된 장소가 없어요. 다른 이름이나 번호로 검색해 보세요.';$('results').append(p)}}
$('placeSearch').oninput=drawResults;$('placeSearch').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();$('results').querySelector('button')?.focus();}if(e.key==='Enter'){$('results').querySelector('button')?.click();}});
function edgeDistance(b,x,z){let best=Infinity;for(let i=0;i<b.p.length;i++){const a=b.p[i],c=b.p[(i+1)%b.p.length],dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));best=Math.min(best,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz))}return best}
$('startForm').onsubmit=e=>{e.preventDefault();if(!window.Title105?.readyState)return;const takeTour=window.Title105.takeTour(),value=(takeTour||window.fresh146)?'':PlayerState.nickname($('nickname').value),error=value && PlayerState.validate(value);$('nicknameError').textContent=error;$('nickname').setAttribute('aria-invalid',String(!!error));if(error){$('nickname').focus();return;}profile.nickname=value;$('nickname').value=value;
 if(window.fresh146)beginFresh154();
 flying=recoverPose126&&entry126.flying;recoverPose126=false;verticalTarget125=null;applyCharacter(profile.character);playing=true;document.body.classList.add('playing');if(!window.Winter156?.enter)window.CampusMusic127?.enter(takeTour);engine.resize();window.Title105?.play();
 if(window.Winter156?.enter&&window.fresh146){
   uiBusy=false;clear();window.fresh146=false;
   window.Winter156.enter(window.__campus,angle=>{
     clear();choose(null);autoWalk=false;verticalTarget125=null;flying=false;JumpCore.reset(jump);
     pitch=.086;yaw=player.rotation.y=angle;followDistance=7.8;smoothFocusY=null;moveYaw125=null;viewMode='walk';
   });
   return;
 }
 // Carry the chosen postcard light into this visit without writing either preference.
 const cardSky=window.Title105?.cardSky;
 window.Winter156?.mount(window.__campus,cardSky?{night:cardSky==='night'}:undefined);
 Community107.metric?.('mode',takeTour?'tour':window.fresh146?'fresh':'free');Community107.enter(profile.nickname);uiBusy=false;clear();
 if(takeTour){tour144.begin();return;}
 if(window.fresh146&&entry126?.kind==='lawn'){
  const plaza=freshStart151||gateArrival147();
  if(plaza){
   player.position.copyFrom(plaza.position);yaw=plaza.yaw;player.rotation.y=yaw;
   pitch=.035; smoothFocusY=null;viewMode='walk';JumpCore.reset(jump);
   residency123?.setFocus([player.position],viewDistance98.level,performance.now(),true);
  }
 }
 multiplayer?.start();$('world').focus();queueMicrotask(()=>{if(window.fresh146){
  window.fresh146=false;
  const number=window.Title105.takeWalk?.();
  explorer125.openFresh();
  // Keep the guide reachable by its pin, without covering Sol on arrival.
  if(cardSky)explorer125.close();
  if(number){
   const building=landmarks.find(b=>b.place?.number===number);
   if(!building||!destination52(building)){explorer125.notice('도착할 건물을 다시 골라 주세요.');return}
   explorer125.close();
   if(startTravel125(building).ok){
    linkedWalk163=building;
    Community107.walkLink?.('start');
   }
  }
 }else if(!PhotoReply126.enter())guide124?.first();})};$('reset').onclick=()=>{JumpCore.reset(jump);player.position.copyFrom(spawn);keys={};joy={x:0,y:0};choose(null);$('world').focus()};scene.blockMaterialDirtyMechanism=false;await yield104(true);const rendering=createCampusRendering(B,scene,engine,camera,sun,$('quality'));loading('잔디광장에 빈백을 놓고 있어요.');$('start').disabled=true;
function placePhotoReply126(s){
 const [x,y,z]=s.player;
 if(x<xmin||x>xmax||z<zmin||z>zmax)return false;
 clear();choose(null);autoWalk=false;JumpCore.reset(jump);verticalTarget125=null;flying=s.flying;
 player.position.set(x,y,z);player.rotation.y=s.facing;viewMode='walk';smoothFocusY=y+.8;
 yaw=Math.atan2(s.at[0]-s.eye[0],s.at[2]-s.eye[2]);return true;
}
const leisure=await createLeisure97(B,scene,engine,rig,world,nav,{placePhotoReply:placePhotoReply126,afterPhotoReply:()=>guide124?.first(),state:()=>({playing,flying,paused:!!(scene.metadata?.residency123&&!scene.metadata.residency123.ready())||!!mobile?.busy||!!journey125?.busy||!!explorer125?.busy||!!guestbook?.busy||settings.open||$('campusMapDialog').open||uiBusy||shuttle?.busy,riding:!!shuttle?.riding||!!shuttle?.waiting||!!interactions?.active||!!interactions?.nearby,airborne:jump.airborne||flying,character:profile.character}),clearInput:clear,groundSeat:()=>{const wasFlying=flying;verticalTarget125=null;flying=false;if(wasFlying&&target&&!arrived52)choose(target);},stop:()=>{clear();autoWalk=false;JumpCore.reset(jump);$('autoWalk').textContent='길안내 시작';},character:applyCharacter,quality:q=>{retired.quality.value=q;retired.quality.onchange({target:retired.quality});},getQuality:()=>retired.quality.value,claimSeat:id=>multiplayer?.claimSeat(id)??Promise.resolve(true),releaseSeat:()=>multiplayer?.releaseSeat(),title:()=>{tour144.reset();explorer125?.close();guide124?.close();guestbook?.close();Community107.leave();multiplayer?.stop();interactions?.end();shuttle?.reset();choose(null);clear();autoWalk=false;JumpCore.reset(jump);playing=false;window.CampusMusic127?.leave();mobileSession126?.clear();flying=false;verticalTarget125=null;player.position.copyFrom(entryPosition125);yaw=entryYaw126;player.rotation.y=entryFacing126;settings.close();document.body.classList.remove('playing');endFresh154();window.Title105?.home();$('nickname').value='';$('nicknameError').textContent='';$('nickname').setAttribute('aria-invalid','false');$('start').focus();},location:()=>mapPlan50.zones.find(z=>z.polygons.some(p=>WalkCore.inside(player.position.x,player.position.z,p)))?.name||'서울대학교 캠퍼스',photoMeshes:()=>[routeMesh,...scene.meshes.filter(m=>m.name.startsWith('guidance52'))].filter(Boolean)});
loading('순환셔틀과 정류장을 준비하고 있어요.');
if(entry126){const p=CampusSession126.lawnPose(leisure.bags,nav.outdoor.lawn,world);if(p){entryPosition125.set(p.x,p.y,p.z);entryYaw126=p.yaw;entryFacing126=p.facing;if(entry126.kind==='lawn'){player.position.copyFrom(entryPosition125);yaw=p.yaw;player.rotation.y=p.facing;}}}
shuttle=await createShuttle100(B,scene,world,nav,data,player,camera,{state:()=>({playing,paused:!!(scene.metadata?.residency123&&!scene.metadata.residency123.ready())||!!mobile?.busy||!!journey125?.busy||!!explorer125?.busy||!!guestbook?.busy||settings.open||explorer.open||$('campusMapDialog').open||uiBusy,seated:leisure.seated,busy:leisure.busy,airborne:jump.airborne||flying}),range:()=>viewDistance98?.level||NUSettings.read('distance'),clear:clear,stop:()=>{clear();autoWalk=false;JumpCore.reset(jump);$('autoWalk').textContent='길안내 시작';},replan:()=>{if(target)choose(target);}});
loading('캠퍼스 친구들을 불러오고 있어요.');
life=await createCampusLife103(B,scene,world,nav,mapPlan50,player,shuttle,leisure,{range:()=>viewDistance98?.level||NUSettings.read('distance')});
interactions=createInteractions103(B,scene,rig,world,life,{state:()=>({playing,paused:!!(scene.metadata?.residency123&&!scene.metadata.residency123.ready())||!!mobile?.busy||!!journey125?.busy||!!explorer125?.busy||!!guestbook?.busy||settings.open||$('campusMapDialog').open||shuttle.busy||uiBusy,settings:settings.open,photo:leisure.busy,airborne:jump.airborne||flying,bus:shuttle.riding,waiting:shuttle.waiting,bag:leisure.seated}),clear,stop:()=>{clear();autoWalk=false;JumpCore.reset(jump);$('autoWalk').textContent='길안내 시작'},claimSeat:id=>multiplayer?.claimSeat(id)??Promise.resolve(true),releaseSeat:()=>multiplayer?.releaseSeat(),volume:()=>B.Engine.audioEngine?.getGlobalVolume?.()??1});
const savedAutoWalk100=$('autoWalk').onclick;$('autoWalk').onclick=e=>{if(!shuttle.riding&&!interactions.active)savedAutoWalk100?.(e)};
multiplayer=createMultiplayer106(B,scene,rig,shuttle,{state:()=>({name:profile.nickname||'방문자',character:profile.character,style:{wear:appliedStyle125.wear,color:appliedStyle125.color},flying,airborne:jump.airborne,seated:leisure.seated||shuttle.riding||interactions.seated,action:interactions.active?.action}),range:()=>viewDistance98?.level||NUSettings.read('distance'),hideLabels:()=>settings.open||$('campusMapDialog').open||leisure.busy,switchBlocked:()=>leisure.seated||interactions.active||shuttle.riding||shuttle.waiting,beforeSwitch:()=>{clear();autoWalk=false;$('autoWalk').textContent='길안내 시작'},reconcile:()=>{leisure.stand();interactions.end();shuttle.reset();clear();JumpCore.reset(jump);}});createChannels110(multiplayer);guestbook=createGuestbook107(B,scene,player,world,{lawn:nav.outdoor.lawn,profile:()=>profile,setNickname:setVisitNickname,state:()=>({playing,paused:!!(scene.metadata?.residency123&&!scene.metadata.residency123.ready())||!!mobile?.busy||!!journey125?.busy||!!explorer125?.busy||settings.open||explorer.open||$('campusMapDialog').open||leisure.busy||shuttle.busy||!!interactions.active,airborne:jump.airborne||flying,seated:leisure.seated||shuttle.riding}),clear,stop:()=>{clear();autoWalk=false;JumpCore.reset(jump);$('autoWalk').textContent='길안내 시작'}});mark93('controls-ready');loading('주변 풍경을 준비하고 있어요.');
window.addEventListener('keydown',e=>{const typing=e.target.isContentEditable||['INPUT','TEXTAREA'].includes(e.target.tagName)&&!['range','radio'].includes(e.target.type);if(window.CampusSocial127?.busy||explorer125?.busy||leisure.busy||shuttle?.busy||e.metaKey||e.ctrlKey||e.altKey)return;if(document.querySelector('dialog[open]:not(#settings):not(#campusMapDialog)'))return;if(e.code==='KeyP'&&!typing&&playing){e.preventDefault();if(!e.repeat){settings.open?closeSettings():openSettings()}return;}if(typing||!playing||settings.open||explorer.open||$('campusMapDialog').open||['SELECT','INPUT','TEXTAREA','BUTTON'].includes(e.target.tagName))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(!e.repeat&&e.code==='KeyM'){e.preventDefault();$('mapMode').click();return;}if(!e.repeat&&e.code==='KeyL'){e.preventDefault();leisure.capture();return;}if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyE','KeyQ','KeyC','KeyG'].includes(e.code))cancelManual125();if(interactions?.active&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyE'].includes(e.code))interactions.end();if((leisure.seated||shuttle?.riding)&&e.code!=='KeyF')return;if(['Space','KeyE'].includes(e.code)&&!flying&&!e.repeat&&playing)JumpCore.start(jump);if(e.code==='KeyG'){if(!e.repeat)toggleFlight125();e.preventDefault();return;}if(e.code==='KeyF'&&!e.repeat){e.preventDefault();interact108();}keys[e.code]=true});window.addEventListener('keyup',e=>keys[e.code]=false);function clear(){uiBusy=false;lift=0;look=null;jid=null;keys={};joy={x:0,y:0};touchSprint=false;touchUp=false;touchDown=false;inputSafety124?.forget();mobile?.clear();$('knob').style.transform=''}window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);window.addEventListener('pagehide',clear);
$('world').addEventListener('wheel',e=>{e.preventDefault();if(!playing||explorer125?.busy||settings.open||explorer.open||$('campusMapDialog').open)return;if(viewMode==='walk'){followDistance=6+Math.max(0,Math.min(9,Math.round((followDistance-6)/59*9)+Math.sign(e.deltaY)))*59/9;$('zoom').value=Math.round((followDistance-6)/59*9);$('zoomValue').textContent=Math.round(followDistance)+'m';try{localStorage.setItem('3nu.camera',followDistance)}catch{}return;}followDistance=6+Math.max(0,Math.min(9,Math.round((followDistance-6)/59*9)+Math.sign(e.deltaY)))*59/9;orbitZoom=followDistance/32;$('zoom').value=Math.round((followDistance-6)/59*9);$('zoomValue').textContent=Math.round(followDistance)+'m';try{localStorage.setItem('3nu.camera',followDistance)}catch{}},{passive:false});
let cameraFollow125=true,followHold125=0,moveYaw125=null;try{cameraFollow125=localStorage.getItem('3nu.cameraFollow125')!=='false'}catch{}
let look=null;$('world').addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&mobile?.enabled)return;if(!playing||explorer125?.busy||settings.open||explorer.open||$('campusMapDialog').open)return;$('world').focus();look={id:e.pointerId,x:e.clientX,y:e.clientY};$('world').setPointerCapture(e.pointerId)});$('world').addEventListener('pointermove',e=>{if(explorer125?.busy||settings.open||explorer.open||$('campusMapDialog').open||!look||look.id!==e.pointerId)return;moveYaw125=null;followHold125=performance.now()+3000;yaw-=(e.clientX-look.x)*.006;pitch=Math.max(-1.05,Math.min(1.35,pitch+(e.clientY-look.y)*.004));look={id:e.pointerId,x:e.clientX,y:e.clientY}});for(const evt of ['pointerup','pointercancel','lostpointercapture'])$('world').addEventListener(evt,()=>look=null);
let jid=null;const stick=$('joystick');function jmove(e){if(e.pointerId!==jid)return;const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/40,y=(e.clientY-r.top-r.height/2)/40,l=Math.max(1,Math.hypot(x,y));joy={x:x/l,y:-y/l};$('knob').style.transform=`translate(${joy.x*35}px,${-joy.y*35}px)`}stick.onpointerdown=e=>{$('world').focus();jid=e.pointerId;stick.setPointerCapture(jid);jmove(e)};stick.onpointermove=jmove;for(const evt of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(evt,()=>{jid=null;joy={x:0,y:0};$('knob').style.transform=''});
const mapTouch94=matchMedia('(pointer:coarse)'),mapInstruction94=()=>{$('mapInstructions94').textContent=mapTouch94.matches?'지도를 드래그해 이동하고, 두 손가락으로 확대·축소하세요.':'지도를 드래그해 이동하고, 스크롤로 확대·축소하세요.';};mapInstruction94();mapTouch94.addEventListener('change',mapInstruction94);
const campusMap50=createCampusMap50({data,nav,plan:mapPlan50,onOpen:clear,onClose:clear,onSearch:openSearch94,displayName,onNavigate:startTravel125});

const capsule95=document.createElement('div');capsule95.id='capsule95';capsule95.innerHTML='<span aria-hidden="true">↑</span><div><strong></strong><small></small></div>';$('autoWalk').before(capsule95);
function updateCapsule95(){let icon='↑',title='길안내 준비',sub='시작 버튼을 눌러 이동하세요.';
 if(arrived52){title=nearArrival128?'목적지 근처에 도착했어요':'목적지에 도착했어요';sub='주변을 자유롭게 둘러보세요.';}else if(!routePath){title='경로를 찾지 못했어요';sub=routeError94||'가까운 길에서 다시 선택해 주세요.';}else if(flying){const p=routePath.coords[routeIndex];title=p&&p[2]>player.position.y-.85?'안전 높이로 상승':p&&p[2]<player.position.y-1.05?'목적지로 하강':'목적지까지 직선 이동';icon=title.includes('하강')?'↓':'↑';sub=autoWalk?'안전 경로를 따라 이동하고 있어요.':'시작하면 현재 위치에서 경로를 확인해요.';}else{const points=routePath.coords,step=Navigation52.nextStep(points,{x:player.position.x,z:player.position.z,y:player.position.y-.95},autoWalk?routeIndex:1);if(step){let dist=Math.hypot(step.to[0]-player.position.x,step.to[1]-player.position.z);title='경로를 따라 직진';for(let i=step.index;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],ang=Math.atan2(Math.sin(Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1])),Math.cos(Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1])));if(Math.abs(ang)>.5){icon=ang>0?'↱':'↰';title=Math.round(dist)+'m 앞에서 '+(ang>0?'오른쪽':'왼쪽');break;}dist+=Math.hypot(c[0]-b[0],c[1]-b[1]);}}sub=autoWalk?'보행 경로를 따라 이동하고 있어요.':'길안내 시작으로 이동을 시작·재개하세요.';}
 capsule95.querySelector('span').textContent=icon;capsule95.querySelector('strong').textContent=title;capsule95.querySelector('small').textContent=sub;capsule95.dataset.state=arrived52?'arrived':!routePath?'unavailable':autoWalk?'moving':'paused';}

let cafes145=null;function interact108(){if(cafes145?.busy)return;if(flying||leisure.seated){leisure.interact();return;}if(shuttle?.waiting||shuttle?.riding||shuttle?.nearby){if(shuttle.interact())return;}if(guestbook?.interact())return;if(interactions?.interact())return;if(cafes145?.interact())return;$('world').dispatchEvent(new CustomEvent('campus-interact',{detail:{action:'interact'}}));}
function mobileState108(){
 const bus=shuttle.ui.getState(),busMode=bus.mode,usingBus=shuttle.waiting||shuttle.riding||['near','alighted','boarding'].includes(busMode),stop=shuttle.stops.find(s=>s.id===(shuttle.riding?bus.nextStopId:bus.stopId));
 let summary=null,action='';
 if(usingBus){const stopped=busMode==='stopped',requested=busMode==='requested';action=shuttle.riding?(stopped?'여기서 내리기':requested?'하차 예약 취소':'하차 예약'):shuttle.waiting?'대기 취소':busMode==='boarding'?'버스 타기':'셔틀 기다리기';summary={mode:'bus',kicker:shuttle.riding?'순환셔틀 탑승 중':(stop?.name||'정류장')+' · 순환셔틀',title:shuttle.riding?(stopped?'정차 중 · 내릴 수 있어요':requested?'다음 정류장 하차 예약됨':'다음 · '+(stop?.name||'정류장')):bus.busPresent?'순환셔틀이 도착했어요':Number.isFinite(bus.etaSeconds)?Math.ceil(bus.etaSeconds)+'초 후 도착':'도착 시간 확인 중',copy:shuttle.riding?'다음 정류장: '+(stop?.name||'확인 중'):shuttle.waiting?(bus.waitingPaused?'화면을 닫으면 탑승 조건을 다시 확인해요.':'도착하면 자동으로 탑승합니다.'): '버스 대기하기를 선택하면 도착 시 자동 탑승합니다.',primary:action,secondary:'정류장 지도 보기'};}
 else{if(shuttle.nearby)action='버스 대기';else if(guestbook.nearby)action='방명록 열기';else if(interactions.active||interactions.nearby)action=$('interaction103').textContent.replace(/^F\s*/,'').trim();else if(leisure.seated||!$('interact97').hidden)action=leisure.seated?'일어나기':'앉기';else if(cafes145?.action)action=cafes145.action;if(target)summary={mode:'route',kicker:displayName(target)+' · 길안내',title:capsule95.querySelector('strong').textContent,copy:$('routeDistances94').textContent+' · '+capsule95.querySelector('small').textContent,primary:arrived52?'':routePath?autoWalk?'길안내 중지':'길안내 시작':'',secondary:'안내 종료'};}
 return{playing,guiding:!!guide124?.opened,blocked:!!cafes145?.busy||!!window.CampusSocial127?.busy||settings.open||!explorer.hidden||$('campusMapDialog').open||leisure.busy||shuttle.busy||guestbook.busy||!!mobile?.busy||!!journey125?.busy||!!explorer125?.busy,character:profile.character,flying,verticalBusy:!!verticalTarget125||leisure.seated||!!interactions.active||shuttle.waiting,zone:$('mapRegion')?.textContent||mapPlan50.zones.find(z=>z.polygons.some(p=>WalkCore.inside(player.position.x,player.position.z,p)))?.name,riding:shuttle.riding,summary,action:flying?(leisure.nearby?'앉기':''):action};
}
function mobileAction108(){interact108();}
mobile=createMobile108({state:mobileState108,clear,help:()=>guide124?.open(),helpOpen:()=>guide124?.opened,move:(x,y,fast)=>{if(x||y)cancelManual125();joy={x,y};touchSprint=fast},vertical:(up,down)=>{if(up||down)cancelManual125();if(up&&!touchUp&&!flying&&playing&&!leisure.seated&&!shuttle.riding)JumpCore.start(jump);touchUp=up;touchDown=down},look:(dx,dy)=>{moveYaw125=null;followHold125=performance.now()+3000;yaw-=dx*.006;pitch=Math.max(-1.05,Math.min(1.35,pitch+dy*.004))},settings:openSettings,map:()=>$('mapMode').click(),photo:()=>leisure.capture(),action:mobileAction108,primary:()=>{if(mobileState108().summary?.mode==='bus')mobileAction108();else $('autoWalk').click()},secondary:()=>{if(mobileState108().summary?.mode==='bus')shuttle.ui.openMap();else choose(null)}});

 const profileImages152=new Map();
 const row125=b=>({id:b.id,entrances:nav.exteriorArrivals[b.id],name:displayName(b),number:b.place?.number||'',zone:mapPlan50.assignments[b.id]||''});
 const featured125=key=>{const b=key==='gate'?landmarks.find(b=>b.id==='gate'):key==='lawn'?landmarks.find(b=>b.id==='snubear'):landmarks.find(b=>b.place?.number===(key==='library'?'62':'301'));return b?row125(b):null};
 async function capturePhoto125(framed){
  await leisure.capture();
  if(framed&&leisure.busy){const f=$('photoFrame103');f.value='white';f.dispatchEvent(new Event('change',{bubbles:true}));await leisure.editor.pending}
 }
 explorer125=createExplorer125(B,engine,{
  flight:()=>{cancelManual125();toggleFlight125()},state:()=>({playing,flying,transition:verticalTarget125,flightEnabled:canChangeFlight125(true),external:settings.open||$('campusMapDialog').open||leisure.busy||shuttle.busy||guestbook.busy,usingBus:!!shuttle.riding||!!shuttle.waiting,zone:$('mapRegion').textContent.replace(/^현재 구역:\s*/, '').replace(/ 인근$/, ''),approachingStop:target?.kind125==='stop'&&autoWalk,route:target?{id:target.id,room151:target.room151,facility:target.facility146,near:!!nearArrival128,name:target.facility146?facilityLabel146(target.facility146):displayName(target)+(nearArrival128?' 근처':entranceFor(target)?' · '+(entranceFor(target).label==='등록 출입 지점'?'건물 입구':entranceFor(target).label):''),moving:autoWalk,arrived:arrived52,remaining:routeDistance,error:!routePath&&!arrived52}:null}),
  buildingImage152:id=>profileImages152.get(String(id)),
  wayfinding152:()=>Navigation52.cue152(routePath?.coords,routeIndex,autoWalk,flying,player.position),
  clear,pause:()=>{clear();autoWalk=false;},cancelRoute:()=>choose(null),toggleRoute:()=>$('autoWalk').click(),
  search:query=>{const q=normalize(query);const hits=withShops145(query,landmarks.filter(b=>[displayName(b),b.name,b.place?.number,...b.place?.aliases||[]].some(v=>normalize(String(v||'')).includes(q))).map(row125));const results=Student146.search(query,hits,landmarks.map(row125),destination52,player.position,withShops145("편의시설",[]));
   for(const h of results)if(cafes145?.navigation?.doorstep(h.facility146)){
    h.entrances=[];
    if(h.name==='BBQ 프리미엄')h.copy='38동 기둥 사이 야외 테이블 쪽으로 안내해요.';
    else if(h.name==='관정 후생시설 문구점')h.copy='관정 후생시설 가운데 통로까지 안내해요. 문구점의 현재 위치는 현장에서 확인해 주세요.';
    else if(['109','111','30-2','137-1','62-1'].includes(h.facility146.number)||h.name==='프레퍼스')h.copy=h.name+' 앞까지 안내해요.';
   }
   return results},featured:featured125,
  gateDistance:id=>{const a=nav.points[nav.anchors.gate],b=nav.points[nav.studentEntrance151?.id===id?nav.studentEntrance151.node:nav.exteriorArrivals[id]?.[0]?.node??nav.anchors[id]];return a&&b?Math.hypot(b[0]-a[0],b[1]-a[1]):null},
  indoor:id=>{const p=destination52(target);if(arrived52&&target?.facility146?.shop===id&&p&&Math.hypot(p[0]-player.position.x,p[1]-player.position.z)<3)return cafes145?.openIndoor(id)},
  navigate:(id,node,facility146,room151)=>{
   const source=cafes145?.navigation.find(id)??landmarks.find(b=>b.id===id);
   if(!source)return{ok:false};
   const b=room151?{...source,room151}:source;
   const entrance=!facility146&&nav.studentEntrance151?.id===id?nav.studentEntrance151:nav.exteriorArrivals[id]?.find(e=>e.node===node);return startTravel125(facility146?{...b,facility146,door146:cafes145?.navigation?.doorstep(facility146),entrance131:entrance}:entrance?{...b,entrance131:entrance}:b)},
  map:()=>$('mapMode').click(),settings:openSettings,
  photo:capturePhoto125,
  gateBanner:scene.metadata.gateBanner153,
  canGatePortrait:()=>!!nearGate151(),
  gatePortrait:()=>{
   const shot=nearGate151();
   if(!shot){explorer125.notice('정문 앞 광장에서 다시 찍어 주세요.');return}
   choose(null);clear();portrait147={...shot,keepsake:true};
  },
  freshVisit:()=>!!freshVisit154,style:styleFor154,applyStyle:style=>{
   const next=CharacterStyle125.normalize(style);
   if(freshVisit154){if(next.kind!=='sol')freshVisit154.style=next;}
   else CharacterStyle125.save(profileStorage113,next);
   return applyCharacter(next.kind);
  },
  follow:()=>cameraFollow125,setFollow:value=>{cameraFollow125=value;try{localStorage.setItem('3nu.cameraFollow125',String(value))}catch{}}
 });guide124=explorer125.guide;
 const locationButton125=document.querySelector('#nu-next .location');
 locationButton125.setAttribute('aria-expanded',String(document.body.classList.contains('minimap125')));
 locationButton125.onclick=event=>{
  const expanded=document.body.classList.toggle('minimap125');
  locationButton125.setAttribute('aria-expanded',String(expanded));
  if(event.detail>0)$('world').focus({preventScroll:true});
 };

 inputSafety124=createInputSafety124({clear,active:()=>playing});
 scene.onDisposeObservable.addOnce(()=>{inputSafety124.dispose();guide124.dispose();});

function startTravel125(b){
  const result=choose(b);
  if(result.ok){autoWalk=true;$('autoWalk').textContent='길안내 중지';$('world').focus();}
  else{failRoute125(result.error);}
  return result;
}
let tripSerial125=0;
function journeyPoint125(point,label,waypoints){
 if(flying||!canChangeFlight125()||!point?.every(Number.isFinite))return {ok:false,error:'지상에서 경로를 시작해 주세요.'};
 return startTravel125({id:'journey-point-'+(++tripSerial125),displayName:label,point125:point,kind125:'course',waypoints125:waypoints});
}
const journeyHooks125={
 state:()=>({playing,paused:!!explorer125.busy||settings.open||leisure.busy||guestbook.busy||shuttle.busy||$('campusMapDialog').open,
   route:target?{moving:autoWalk,arrived:arrived52}:null,flying,seated:leisure.seated||!!interactions.active,moving:autoWalk,arrived:arrived52,targetId:target?.id}),
 navigatePoint:(point,label)=>journeyPoint125(point,label),
 navigatePath:(coords,label,id)=>{
  const b=nav.exteriorArrivals[id]&&landmarks.find(row=>row.id===id);
  return b?startTravel125({...b,waypoints125:coords}):journeyPoint125(coords?.at(-1),label,coords);
 },
 navigateBuilding:id=>{const b=landmarks.find(b=>String(b.id)===String(id));return b?startTravel125(b):{ok:false,error:'등록된 목적지가 없어요.'};},
 closePanels:()=>explorer125.close(),stop:()=>choose(null),notice:text=>explorer125.notice(text)
};
await import('./campus-journey125.js?v=145r2');
journey125=window.CampusJourney125.create({B,scene,world,nav,data,player,shuttle,hooks:journeyHooks125});
scene.onDisposeObservable.addOnce(()=>journey125.dispose());
// Nearby conversation uses the same session, actors and keyboard ownership as the world.
const chatState127=()=>({playing,airborne:flying||jump.airborne,paused:!playing||!!document.querySelector('dialog[open]')||uiBusy||mobile.busy||journey125.busy||explorer125.busy||shuttle.busy||guestbook.busy||leisure.busy||explorer.open});
const social127=window.CampusSocial127?.create({B,scene,engine,player,multiplayer,life,hooks:{state:chatState127,clear,stop:cancelManual125,focus:()=>$('world').focus({preventScroll:true})}});
document.querySelector('.chat-open127').hidden=!social127;
const chatKey127=e=>{
 if(!social127||e.key!=='Enter'||e.repeat||e.isComposing||e.keyCode===229||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||window.CampusSocial127.busy||chatState127().paused)return;
 if(e.target.isContentEditable||e.target.closest?.('input,textarea,select,button,a,form,[contenteditable=true],[role=dialog]'))return;
 e.preventDefault();window.CampusSocial127.openChat();
};
window.addEventListener('keydown',chatKey127);
const music127=window.CampusMusic127,volume127=$('music127'),musicToggle127=$('musicToggle127');
volume127.closest('section').hidden=musicToggle127.hidden=!music127;
function syncMusic127(){
 if(!music127)return;
 const volume=music127.getVolume(),label=volume===0?'꺼짐':volume+'단계';
 volume127.value=String(volume);
 volume127.setAttribute('aria-valuetext',label);
 $('musicLevel127').value=label;
 musicToggle127.setAttribute('aria-pressed',String(volume>0));
 musicToggle127.title=volume>0?'배경음악 끄기':'배경음악 켜기';
}
volume127.oninput=()=>music127.setVolume(volume127.valueAsNumber);
musicToggle127.onkeydown=e=>{
 if(e.key===' '||e.key==='Enter')e.stopPropagation();
};
musicToggle127.onclick=e=>{
 music127.setEnabled(!music127.isEnabled());
 if(e.detail)$('world').focus({preventScroll:true});
};
syncMusic127();
window.addEventListener('campus-music-change',syncMusic127);
scene.onDisposeObservable.addOnce(()=>{window.removeEventListener('keydown',chatKey127);window.removeEventListener('campus-music-change',syncMusic127);volume127.oninput=musicToggle127.onkeydown=musicToggle127.onclick=null;social127?.destroy()});

const worldPicking125=createWorldPicking({B,scene,player,world,nav,shuttle,leisure,flying:()=>flying,
 enabled:()=>canChangeFlight125()&&!verticalTarget125&&!jump.airborne&&!document.querySelector('dialog[open]'),
 start:startTravel125,notice:m=>explorer125.notice(m)});
fetch('data/building-profiles95.json?v=145r2').then(r=>r.json()).then(profiles=>{
 for(const b of profiles.items)if(b.image)profileImages152.set(String(b.id),b.image);
 return BuildingInfo95.create({profiles,scene,canvas:$('world'),buildings:landmarks,onBoardTap:id=>shuttle.riding&&journey125?.handleBuildingTap(id),worldPicking:worldPicking125,onNavigate:startTravel125,onFacilities:n=>explorer125.openBuilding(n),onOpen:clear});
});

let last=0;function hud(now){if(now-last<150)return;last=now;const px=player.position.x,pz=player.position.z;campusMap50.update({x:px,z:pz,yaw,route:routePath?.coords||null,target:routePath||arrived52?(nearArrival128||routePath?.landing||destination52(target)):null,targetId:target?.id||null});const near=data.buildings.reduce((a,b)=>edgeDistance(b,px,pz)<edgeDistance(a,px,pz)?b:a);const gap=edgeDistance(near,px,pz);if(near.place&&gap<20)visited.add(near.id);$('route').hidden=!target;if(target){const dest=nearArrival128||routePath?.landing||destination52(target),dist=dest?Math.hypot(dest[0]-px,dest[1]-pz):Infinity;$('autoWalk').hidden=arrived52||!routePath;$('route').dataset.destinationId=target.id;$('route').dataset.anchor=JSON.stringify(dest);const name=displayName(target),last=name.replace(/[^가-힣0-9a-zA-Z]+$/g,'').slice(-1),tail=(last.charCodeAt(0)-0xac00)%28,suffix=/[가-힣]/.test(last)&&tail!==0&&tail!==8?'으로':'로';$('routeName94').textContent=name;$('routeSuffix94').textContent=suffix+' 길안내 중';$('routeLabel').title=name+suffix+' 길안내 중';$('routeLabel').setAttribute('aria-label',name+suffix+' 길안내 중');if(routePath){const index=flying?routeIndex:(Navigation52.nextStep(routePath.coords,{x:px,z:pz,y:player.position.y-.95},autoWalk?routeIndex:1)?.index||routeIndex);routeDistance=FlightNavigation94.remaining(routePath.coords,index,[px,pz,player.position.y-.95])+(routePath.walkDistance||0);}$('routeDistances94').textContent=(flying?'비행':'보행')+' 경로 '+(routePath?Math.round(routeDistance):arrived52?0:'—')+'m, 직선 거리 '+Math.round(dist)+'m';$('routeNote').textContent=arrived52?'도착했어요.':routeError94||(!routePath?'연결 가능한 길을 찾지 못했어요. 가까운 길로 이동해 주세요.':'');updateCapsule95();$('autoWalk').textContent=autoWalk?'길안내 중지':'길안내 시작';}$('stats').textContent=`${(Number.isFinite(engine.getFps())?Math.round(engine.getFps()):0)} FPS · ${Math.round(travel)}m 산책`;}
$('clearRoute').onclick=()=>choose(null);
let routeTimer=0,stuckTime=0;

let audit22Label='',audit22Status=null;
if(new URLSearchParams(location.search).has('audit22')||new URLSearchParams(location.search).has('audit23')){
 const panel=document.createElement('div');panel.style.cssText='position:fixed;bottom:100px;left:25px;z-index:40;background:#fffef2ee;padding:10px;max-width:500px;font:12px system-ui';
 const paths={학생회관_도서관:[[-3.8,109.7,0],[1.8,109.7,0],[1.8,118,0],[12,118,0],...nav.library17.routes['right-approach']],연결교_아래:[[20,-19,0],[120,-19,0]],잔디광장_행정관:[[88,207,4.3],[88,165,4.3]],인문대_접속:nav.library17.routes['humanities-connection']};

 if(new URLSearchParams(location.search).has('audit23')){for(const k of Object.keys(paths))delete paths[k];
 paths['하부_전체']=[[-65,-57,0],[-48,-52.5,0],[-34,-46.2,0],[-15,-26,0],[10,-22,0],[25,-22,0],[100,-22,0],[130,-22,0],[142,-22,0],[153.5,-10.4,0],[160.4,-12.1,0],[180,-24.7,0]];
 paths['홀옆_계단']=nav.library17.routes['pharmacy-near23'];paths['진입로_계단']=nav.library17.routes['pharmacy-road23'];
 for(const [k,v]of Object.entries({...paths}))paths[k+'_역방향']=v.slice().reverse();}
 for(const [label,nodes]of Object.entries(paths)){const button=document.createElement('button');button.textContent='검증 이동 '+label;button.onclick=()=>{const s=nav.library17,coords=nodes.map(p=>[s.origin[0]+s.u[0]*p[0]+s.v[0]*p[1],s.origin[1]+s.u[1]*p[0]+s.v[1]*p[1]]);target=null;flying=false;wings.setEnabled(false);JumpCore.reset(jump);player.position.set(coords[0][0],s.base+nodes[0][2]+.95,coords[0][1]);routePath={coords};routeIndex=1;autoWalk=true;stuckTime=0;keys={};joy={x:0,y:0};playing=true;speedMultiplier=1;$('speed').value='1';$('speedValue').textContent='1.0×';followDistance=14;$('zoom').value='14';$('zoomValue').textContent='14m';document.body.classList.add('playing');audit22Label=label;$('world').focus();};panel.appendChild(button);}
 audit22Status=document.createElement('pre');audit22Status.id='audit22Status';audit22Status.style.whiteSpace='pre-wrap';panel.appendChild(audit22Status);document.body.appendChild(panel);
}

// Explicit local QA controls; absent in normal visits.
let perfWalk38=()=>{},perfStop38=()=>{};let qa25Tick=()=>{};
if(['qa90','qa89','qa88','qa87','qa86','qa85','qa84','qa83','qa82','qa81','qa80','qa78','qa77','qa76','qa74','qa73','qa72','qa71','qa70','qa69','qa68','qa67','qa66','qa64','qa63','qa62','qa61','qa60','qa59','qa58','qa57','qa56','qa54','qa53','qa49','qa48','qa47','qa46','qa45','qa44','qa43','qa42','qa41','qa40','qa39','qa38','qa25','qa26','qa28','qa30','qa31','qa32','qa33','qa35','qa36','qa37'].some(q=>new URLSearchParams(location.search).has(q))){
 const qaVersion=['90','89','88','87','86','85','84','83','82','81','80','78','77','76','74','73','72','71','70','69','68','67','66','64','63','62','61','60','59','58','57','56','54','53','49','48','47','46','45','44','43','42','41','40','39','38','37','36','35','33','32','31','30','28','26','25'].find(v=>new URLSearchParams(location.search).has('qa'+v));
 const routes=qaVersion==='80'?Tunnel80.routes(world,nav):qaVersion==='78'?Arts78.routes(world,nav):qaVersion==='72'?Plazas72.routes(world,nav):qaVersion==='71'?Facades71.routes(world,nav):qaVersion==='70'?Facades70.routes(world,nav):qaVersion==='69'?Facades69.routes(world,nav):qaVersion==='68'?Facades68.routes(world,nav):qaVersion==='67'?Facades67.routes(world,nav):qaVersion==='66'?Facades66.routes(world,nav):qaVersion==='64'?Facades64.routes(world,nav):qaVersion==='63'?Facades63.routes(world,nav):qaVersion==='62'?Facades62.routes(world,nav):qaVersion==='61'?Facades61.routes(world,nav):qaVersion==='60'?Facades60.routes(world,nav):qaVersion==='59'?Facades59.routes(world,nav):qaVersion==='58'?Facades58.routes(world,nav):qaVersion==='57'?Facades57.routes(world,nav):qaVersion==='56'?Facades56.routes(world,nav):qaVersion==='54'?Facades54.routes(world,nav):qaVersion==='53'?Facades53.routes(world,nav):await fetch('data/qa'+qaVersion+'-routes.json?v='+qaVersion).then(r=>r.json()),panel=document.createElement('div');panel.style.cssText='position:fixed;left:12px;top:12px;z-index:60;background:#fffffff0;padding:8px;max-width:400px;font:12px system-ui';
 const select=document.createElement('select');select.id='qa25zone';select.setAttribute('aria-label','검증 구역');routes.forEach((r,i)=>select.add(new Option(r.zone+' / '+r.road,i)));
 const status=document.createElement('pre');status.id='qa25status';status.style.cssText='max-height:150px;overflow:auto;white-space:pre-wrap';let running=false,queue=[],current=null,log=[];
 function start(i,reverse=false){const r=routes[i],coords=reverse?r.coords.slice().reverse():r.coords;reviewView=null;target=null;flying=false;wings.setEnabled(false);JumpCore.reset(jump);const p=coords[0],floor=(reverse?r.endFeet:r.startFeet)??world.floorAt(...p,world.terrain(...p));player.position.set(p[0],floor+.95,p[1]);routePath={coords};routeIndex=1;autoWalk=true;stuckTime=0;keys={};joy={x:0,y:0};playing=true;speedMultiplier=qaVersion==='33'?3:1;followDistance=14;viewMode='walk';pitch=.24;document.body.classList.add('playing');$('world').focus();current={zone:r.zone,road:r.road,reverse};running=true;select.value=i;}
 for(const [text,fn]of [...(qaVersion==='42'?[['변경 난간 구간 검사',()=>{queue=routes.flatMap((r,i)=>/^ST|culture terrace|S1 /.test(r.road)?[[i,false],[i,true]]:[]);log=[];start(...queue.shift())}]]:[]),['왕복 전체 검사',()=>{queue=routes.flatMap((r,i)=>[[i,false],[i,true]]);log=[];start(...queue.shift())}],['선택 구역 걷기',()=>{queue=[];start(+select.value)}],['선택 구역 왕복',()=>{queue=[[+select.value,true]];start(+select.value)}],['검사 중지',()=>{queue=[];running=false;autoWalk=false}]] ){const b=document.createElement('button');b.textContent=text;b.onclick=fn;panel.appendChild(b);}
 perfWalk38=()=>{queue=Array.from({length:8},(_,i)=>[qaVersion==='47'?0:qaVersion==='48'?0:qaVersion==='44'?1:qaVersion==='42'?0:qaVersion==='41'?0:qaVersion==='40'?5:2,i%2===1]);log=[];start(...queue.shift());};perfStop38=()=>{queue=[];running=false;autoWalk=false;};
 panel.prepend(select);panel.appendChild(status);document.body.appendChild(panel);
 qa25Tick=()=>{if(running&&!autoWalk){log.push({...current,passed:routeIndex>=routePath.coords.length,at:[player.position.x,player.position.y-.95,player.position.z]});running=false;if(queue.length)start(...queue.shift());}status.textContent=JSON.stringify({current,running,remaining:queue.length,position:[player.position.x,player.position.y-.95,player.position.z].map(x=>+x.toFixed(2)),results:log,waterfall83:qaVersion==='83'?scene.metadata.waterfall83:undefined,jaha82:qaVersion==='82'?scene.metadata.jaha82:undefined,tennis81:qaVersion==='81'?scene.metadata.tennis81:undefined,arts78:qaVersion==='78'?{...scene.metadata.arts78,nonFinite:scene.meshes.filter(m=>m.metadata?.exterior78&&m.getVerticesData('position')?.some(x=>!Number.isFinite(x))).map(m=>m.name),anchor:nav.arts78.anchor}:undefined,facades:['53','54','56','57','58','59','60','61','62','63','64','66','67','68','69','70','71'].includes(qaVersion)?{meshes:scene.meshes.filter(m=>m.metadata?.['exterior'+qaVersion]).length,materials:Object.keys(scene['_facades'+qaVersion+'Materials']||{}).length,nonFinite:scene.meshes.filter(m=>m.metadata?.['exterior'+qaVersion]&&m.getVerticesData('position')?.some(x=>!Number.isFinite(x))).map(m=>m.name)}:undefined,geometryRevision:nav.library17.revision37,pondRevision:nav.landmark44?.revision,pungsanRevision:nav.pungsan48?.revision,finishRevision:nav.humanities45?.revision||nav.landmark44?.revision||nav.finish43?.revision||nav.civic42?.revision||nav.finish41?.revision||nav.engineering40?.revision||nav.library17.revision39||nav.library17.revision38,levels:nav.library17.audit37?.levels,render:rendering.metrics()});};
}

// Frame only the three seated activities. Keep the walker's heading and saved
// distance intact. A drag takes over the visible angle for the rest of the sit.
function seatFrame163(){
 let current=null,progress=0,turn=0,held=0,startZoom=0,manual=false;
 const frame={mix:0,turn:0,lift:0,take:0,range:0};
 return function(seat,dt,yaw,zoom,hold,drag,reduced){
  frame.take=0;
  if(!seat&&!current)return frame;
  if(reduced){current=null;progress=frame.mix=frame.turn=frame.lift=0;return frame;}
  if(seat&&current!==seat){
   current=seat;startZoom=zoom;manual=drag;held=hold;
   const toBack=yaw-seat.angle,side=Math.atan2(Math.sin(toBack),Math.cos(toBack));
   // Approach the nearer side of the seat. A front or three-quarter view stays put.
   turn=(side<0?-1:1)*Math.min(2.18,Math.max(0,2.4-Math.abs(side)));
   frame.lift=seat.action==='picnic'?.88:.72;
  }
  if(drag||hold!==held)manual=true;
  // Let the wheel step closer or farther from the framed distance, even if
  // the walking camera was on a very wide setting when the seat was taken.
  frame.range=Math.max(4.1,Math.min(zoom,5.65*Math.pow(1.28,(zoom-startZoom)*9/59)));
  const step=Math.min(.08,Math.max(0,dt));
  progress=Math.min(1,Math.max(0,progress+(seat?step/1.28:-step/1.04)));
  frame.mix=progress*progress*(3-2*progress);
  if(manual){frame.take=frame.turn;frame.turn=0;}
  else frame.turn=turn*frame.mix;
  if(!seat&&!progress)current=null;
  return frame;
 };
}
const frameSeat163=seatFrame163(),quietSeat163=window.matchMedia?.('(prefers-reduced-motion: reduce)');
let shopZoom145=0,shopTilt145=0;
const libraryCamera145=CafeLibrary145.createCamera(nav.library17);
let nameTick=0, smoothFocusY=null;
let worldRect125=$('world').getBoundingClientRect(),nameRects125=[];const rect125=()=>{worldRect125=$('world').getBoundingClientRect();};window.addEventListener('resize',rect125);window.visualViewport?.addEventListener('resize',rect125);
function updatePlayerName(){const label=$('playerName');label.hidden=true;if(!playing||settings.open||explorer.open||$('campusMapDialog').open||!profile.nickname||reviewView)return;if(performance.now()-nameTick>120){nameTick=performance.now();nameRects125=['mapbox','motionControls','flightControls','route'].map(id=>$(id)).filter(el=>el&&!el.hidden&&el.getClientRects().length&&getComputedStyle(el).display!=='none').map(el=>el.getBoundingClientRect());const anchor=player.position.add(V(0,1.23,0)),delta=anchor.subtract(camera.position),distance=delta.length(),ray=new B.Ray(camera.position,delta.normalize(),distance);const hit=rayQuery120.pick(ray,m=>m.isEnabled()&&m.isVisible&&(m.name.startsWith('building-')||m.name.startsWith('roof-')||m.name.startsWith('terrain-')||m.name.startsWith('gate-')||m.metadata?.solid15));label.dataset.occluded=String(!!(hit?.hit&&hit.distance<ray.length-.2));}if(label.dataset.occluded==='true')return;const point=B.Vector3.Project(player.position.add(V(0,1.23,0)),B.Matrix.Identity(),scene.getTransformMatrix(),camera.viewport.toGlobal(engine.getRenderWidth(),engine.getRenderHeight())),r=worldRect125,x=point.x/engine.getRenderWidth()*r.width,y=point.y/engine.getRenderHeight()*r.height;if(point.z<0||point.z>1||x<30||y<30||x>r.width-30||y>r.height-30)return;if(nameRects125.some(q=>x+80>q.left&&x-80<q.right&&y>q.top&&y-30<q.bottom))return;label.textContent=profile.nickname;label.style.left=x+'px';label.style.top=y+'px';label.hidden=false;}
scene.onAfterRenderObservable.addOnce(()=>mark93('first-frame'));
const ready105=scene.onAfterRenderObservable.add(()=>{
 if(!scene.isReady())return;
 scene.onAfterRenderObservable.remove(ready105);
 mark93('scene-ready');window.Title105?.ready();syncFramePolicy161();
});
const details144=window.TourLandmarks144?.create(B,scene,world,data);window.TourHeritage144?.create(B,scene,world,data);window.TourArchitecture144?.create(B,scene,world,data);window.CampusDetails144?.create(B,scene,world,data);window.TourGardens144?.create(B,scene,world,data,nav);window.CoreDetails144?.create(B,scene,world,data,nav);window.RouteDetails144?.create(B,scene,world,data,nav);const viewDistance98=createViewDistance99(B,scene,player,data,{nav,world});
window.addEventListener('campus-settings-reset',()=>{for(const [id,value] of [['speed',NUSettings.defaults.speed],['zoom',NUSettings.defaults.cameraStep],['distance98',NUSettings.defaults.distance]]){const el=$(id);el.value=value;el.dispatchEvent(new Event('input'));}});
const residency123=scene.metadata?.residency123;const rayQuery120=createCampusRayQuery120(B,scene);bootMemory117.release();mark93('distance-ready');loading('첫 장면을 그리고 있어요.');
if(matchMedia('(pointer:coarse)').matches)mobileSession126=CampusSession126.attach({engine,scene,residency:residency123,state:()=>{
 if(!playing||tour144.active||jump.airborne||verticalTarget125||leisure.seated||shuttle.riding||interactions.active||(residency123&&!residency123.ready())||!entry126)return null;
 const {x,y,z}=player.position;return{x,y,z,yaw,pitch,facing:player.rotation.y,flying};
},restorePage:()=>{if(playing&&!tour144.active)multiplayer.start();}});
// Keep the real player on dry paving in front of the same gate as the tour.
function gateArrival147(){
 const [gx,gz]=nav.gate.center,a=nav.gate.plaza12.angle,s=Math.sin(a),c=Math.cos(a);
 for(const d of [23,21,25]){
  const x=gx+s*d,z=gz-c*d,y=world.floorAt(x,z,world.height(x,z));
  if(Number.isFinite(y)&&!world.blocked(x,z,.42,y)&&world.ceilingAt(x,z,y)-y>1.85)
   return {position:V(x,y+.95,z),yaw:-a,depth:d,aim:V(gx,y+7.6,gz)};
 }
 return null;
}
// A photo angle may be requested from the plaza or the original gate route.
function nearGate151(){
 if(!playing||flying||jump.airborne||leisure.busy||leisure.seated||shuttle.riding||shuttle.waiting||interactions.active||tour144.active||verticalTarget125)return null;
 const [gx,gz]=nav.gate.center,{x,y,z}=player.position;
 const dx=x-gx,dz=z-gz;
 if(dx*dx+dz*dz>28*28)return null;
 const a=nav.gate.plaza12.angle,s=Math.sin(a),c=Math.cos(a);
 const across=dx*c+dz*s,front=dx*s-dz*c;
 // The pedestrian forecourt connects the route anchor and the portrait mark.
 if(Math.hypot(dx,dz)>=9&&(front<0||front>27||Math.abs(across)>10||!WalkCore.inside(x,z,nav.gate.plazaOutline)))return null;
 const shot=gateArrival147();
 return shot&&Math.abs(y-shot.position.y)<=1?shot:null;
}
// A soft contact shadow only in the shutter frame. No physics or picking.
let portrait147=null,contact151;
function portraitReady151(shot){
 if(!contact151){
  const tex=new B.DynamicTexture('portrait contact',{width:96,height:96},scene,false);
  const ctx=tex.getContext(),gradient=ctx.createRadialGradient(48,48,2,48,48,47);
  gradient.addColorStop(0,'rgba(22,31,44,.42)');gradient.addColorStop(.5,'rgba(22,31,44,.22)');gradient.addColorStop(1,'rgba(22,31,44,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);tex.hasAlpha=true;tex.update();
  const material=new B.StandardMaterial('portrait contact',scene);
  material.disableLighting=true;material.emissiveColor=B.Color3.White();
  material.diffuseTexture=tex;material.useAlphaFromDiffuseTexture=true;
  material.disableDepthWrite=true;material.zOffset=-1;
  contact151=B.MeshBuilder.CreateGround('portrait contact',{width:1.45,height:1.08},scene);
  contact151.material=material;contact151.isPickable=false;
  // Submit one hidden warm-up frame before the very first shutter.
  contact151.position.copyFrom(player.position);contact151.position.y-=.93;
  material.disableColorWrite=true;
  scene.onAfterRenderObservable.addOnce(()=>{contact151.setEnabled(false);material.disableColorWrite=false});
  return false;
 }
 // Some mobile drivers compile transparent materials asynchronously.
 // A slow driver must never prevent taking the photo.
 shot.requestedAt??=performance.now();
 return contact151.material.isReadyForSubMesh(contact151,contact151.subMeshes[0],false)||performance.now()-shot.requestedAt>350;
}
function portraitPose151(shot){
 const from=player.position.clone(),facing=player.rotation.y;
 contact151.position.copyFrom(shot.position);contact151.position.y-=.93;
 contact151.setEnabled(true);
 player.position.copyFrom(shot.position);player.rotation.y=shot.yaw+Math.PI;
 rig.visibility(1);rig.actionPose('portrait151',.54);
 return ()=>{contact151.setEnabled(false);player.position.copyFrom(from);player.rotation.y=facing};
}
const tour144=CampusTour144.create({B,scene,camera,world,engine,player,rig,shuttle,sky,residency:residency123,view:viewDistance98,
  notice:message=>explorer125.notice(message),
  canResume:()=>playing&&!leisure.busy&&!leisure.seated&&!interactions.active&&!shuttle.busy&&!shuttle.riding&&!explorer125.busy&&!guestbook.busy&&!mobile.busy&&!window.CampusSocial127?.busy&&!document.querySelector('dialog[open]')&&!guide124.opened,
  board(){
   syncFramePolicy161();
   portrait147=null;multiplayer.stop();shuttle.reset();clear();choose(null);autoWalk=false;JumpCore.reset(jump);
   flying=false;verticalTarget125=null;moveYaw125=null;viewMode='walk';smoothFocusY=null;uiBusy=false;
  },
  walk(point,facing,first,action){
   syncFramePolicy161();
   // S01 is the mid-tour bus stop. Its boarding panel obscures the college list.
   const plaza=action==='alight'?null:gateArrival147();
   portrait147=action==='finishPhoto'?plaza:null;
   clear();player.position.copyFrom(plaza?.position??point??entryPosition125);
   yaw=plaza?.yaw??facing??entryYaw126;player.rotation.y=portrait147?yaw+Math.PI:yaw;pitch=plaza?0:.40;
   smoothFocusY=null;moveYaw125=null;uiBusy=false;viewMode='walk';rig.visibility(1);
   residency123?.setFocus([player.position],viewDistance98.level,performance.now(),true);
   if(action==='finishCollege'){beginFresh154();syncCharacter();}
   multiplayer.start();$('world').focus({preventScroll:true});
   if(action==='finishCollege'){
    explorer125.update(performance.now(),true);
    explorer125.openFresh('college');
    const firstChoice=document.querySelector('#nu-next .major146:not([hidden]) button');
    firstChoice?.focus({preventScroll:true});
    firstChoice?.scrollIntoView({block:'center'});
   }
   else if(action==='finishPhoto'&&!portrait147)explorer125.notice('정문 촬영 자리가 막혀 정류장에서 내렸어요.');
   else if(action==='alight'&&first)guide124.first();
  },
  home(){
   syncFramePolicy161();
   Community107.leave();playing=false;player.position.copyFrom(entryPosition125);
   yaw=entryYaw126;player.rotation.y=entryFacing126;document.body.classList.remove('playing');endFresh154();window.Title105.home();$('tourStart144').focus();
  }
 });
 await appearance158;
 // Babylon treats a window blur as background even if the page is still visible.
 // Boot needs rendered frames to finish, and the tour follows its audio clock.
 // Keep free exploration's focus policy and always suspend hidden pages.
 function syncFramePolicy161(){
  engine.renderEvenInBackground=!document.hidden&&(!window.Title105?.readyState||tour144.active);
 }
 syncFramePolicy161();
 document.addEventListener('visibilitychange',syncFramePolicy161);
 scene.onDisposeObservable.addOnce(()=>document.removeEventListener('visibilitychange',syncFramePolicy161));
 let restorePortrait153=null;
 engine.runRenderLoop(()=>{if(document.hidden)return;
 if(restorePortrait153){
  const [w,h,W,H]=restorePortrait153;restorePortrait153=null;
  if(engine.getRenderWidth()===W&&engine.getRenderHeight()===H)engine.setSize(w,h);
 }
 if(playing&&window.Winter156?.preview?.showing){window.Winter156.preview.frame();return;}
 if(tour144.active){rendering.cadence(tour144.holding,true);if(tour144.tick(performance.now())){scene.render();rendering.sample()}return;}
 if(!playing&&!reviewView&&window.Title105?.readyState)return;const rawDt=engine.getDeltaTime()/1000,dt=rawDt>.5?0:rawDt,x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,z=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+joy.y;
rendering.cadence(settings.open||$('campusMapDialog').open||!!explorer125?.busy,Boolean(look||x||z||lift||touchUp||touchDown||keys.Space||keys.KeyE||keys.KeyQ||keys.KeyC||autoWalk||verticalTarget125||jump.airborne||shuttle.riding));
guestbook.update(performance.now());shuttle.update(performance.now());interactions.update(performance.now(),!!(x||z));life.update(performance.now(),dt);social127?.update(performance.now());if(playing) cafes145?.tick(performance.now());const paused=!!cafes145?.busy||!!window.CampusSocial127?.busy||!!(residency123&&!residency123.ready())||!!mobile?.busy||!!journey125?.busy||!!explorer125?.busy||guestbook.busy||!!interactions.active||shuttle.riding||shuttle.busy||leisure.seated||leisure.busy||!playing||settings.open||explorer.open||$('campusMapDialog').open||uiBusy||['INPUT','SELECT'].includes(document.activeElement?.tagName);
if(!(x||z))moveYaw125=null;else if(moveYaw125===null)moveYaw125=yaw;const motionYaw125=cameraFollow125?(moveYaw125??yaw):yaw;
function step(dx,dz){const oldY=player.position.y,next=world.move({x:player.position.x,z:player.position.z,y:oldY,airborne:jump.airborne},dx,dz);player.position.set(next.x,jump.airborne?oldY:next.y,next.z);travel+=next.distance;if(dx||dz)player.rotation.y=Math.atan2(dx,dz);return next.distance;}
if(!paused){if(autoWalk&&repair125){advanceRepair125();}else if(verticalTarget125){
 const transition=verticalTarget125;
 player.position.y=JumpCore.verticalStep(transition,dt);
 if(transition.elapsed>=transition.duration){flying=!transition.landing;verticalTarget125=null;if(target&&!arrived52)choose(target);}
 }else if(flying){const up=lift+(keys.Space||keys.KeyE||touchUp?1:0)-(keys.KeyQ||keys.KeyC||touchDown?1:0);if(x||z||up){autoWalk=false;manualFlight94=true;}else if(manualFlight94){manualFlight94=false;routeTimer=2.01;}if(autoWalk&&routePath?.mode==='flight'){
 let budget=12*speedMultiplier*(sprint?1.75:1)*Math.min(dt,.1),guard=0;
 while(budget>1e-6&&routeIndex<routePath.coords.length&&guard++<5){const q=routePath.coords[routeIndex],dx=q[0]-player.position.x,dz=q[1]-player.position.z,dy=q[2]+.95-player.position.y,len=Math.hypot(dx,dy,dz);
  if(target&&!target.point125&&dy<-.01&&routeIndex===routePath.coords.length-1&&!routePath.descentChecked){
   if(!flightPlanner94.openColumn(q,player.position.y-.95)){
    const alternate=target.shop145||target.door146?routeTo(target):flightPlanner94.plan([player.position.x,player.position.z,player.position.y-.95],destination52(target),nav.anchors[target.id]);
    if(!alternate?.ok||FlightNavigation94.distance(q,alternate.coords.at(-1))<.15){failRoute125('주변 건물을 확인했지만 안전하게 내려갈 곳을 찾지 못했어요.');break;}
    routePath=alternate;routeIndex=1;drawRoute();break;
   }
   routePath={...routePath,descentChecked:true};
  }
  if(len<.01){player.position.set(q[0],q[2]+.95,q[1]);routeIndex++;continue;}const amount=Math.min(budget,len),t=amount/len;if(target?.kind125==='level'){
  const checked=routePath.checkedUntil125??Infinity;
  if(len-amount<checked-.001){
   const span=Math.min(len,Math.max(amount,3)),part=span/len;
   if(!levelFlightClear125(player.position.x+dx*part,player.position.z+dz*part)){failRoute125('현재 높이에서 앞이 막혀 이동을 종료했어요.');break;}
   routePath.checkedUntil125=len-span;
  }
 }player.position.addInPlace(V(dx*t,dy*t,dz*t));travel+=amount;budget-=amount;if(Math.hypot(dx,dz)>.01){player.rotation.y=Math.atan2(dx,dz);}if(amount>=len-.001)routeIndex++;}
 if(routePath&&routeIndex>=routePath.coords.length){
  if(routePath.landing){
   const {landing,walk}=routePath;flying=false;JumpCore.reset(jump);
   if(walk){routePath={coords:walk,distance:FlightNavigation94.remaining(walk,1,landing)};routeIndex=1;drawRoute();}
   else{nearArrival128=landing;autoWalk=false;}
  }else{
   autoWalk=false;
   if(target&&!target.point125){flying=false;JumpCore.reset(jump);}
  }
 }
 }else{const v=WalkCore.velocity(x,z,motionYaw125,speedMultiplier,sprint||touchSprint||keys.ShiftLeft),norm=Math.max(1,Math.hypot(x,z,up)),horizontal=Math.max(1,Math.hypot(x,z))/norm,delta=V(v.dx*horizontal*dt,up/norm*v.speed*dt,v.dz*horizontal*dt);const next=FlightCore.move(player.position,delta,nav.bounds,(x,z)=>world.floorAt(x,z,player.position.y-.95),(a,b)=>{const from=V(a.x,a.y,a.z),d=V(b.x-a.x,b.y-a.y,b.z-a.z),length=d.length();if(length<1e-8)return false;const ray=new B.Ray(from,d.normalize(),length+.65);return rayQuery120.pick(ray,m=>m.name.startsWith('building-')||m.name.startsWith('roof-')||m.name.startsWith('gate-')||m.metadata?.solid15||m.metadata?.facilityId==='snubear')?.hit;});player.position.set(next.x,next.y,next.z);travel+=next.distance;if(x||z)player.rotation.y=Math.atan2(v.dx,v.dz);}}else if(x||z){autoWalk=false;$('autoWalk').textContent='길안내 시작';const v=WalkCore.velocity(x,z,motionYaw125,speedMultiplier,sprint||touchSprint||keys.ShiftLeft||keys.ShiftRight);step(v.dx*dt,v.dz*dt);}else if(autoWalk&&routePath){let budget=12*speedMultiplier*(sprint?1.75:1)*dt;let guard=0;while(budget>1e-6&&routeIndex<routePath.coords.length&&guard++<100){const next=routePath.coords[routeIndex],dx=next[0]-player.position.x,dz=next[1]-player.position.z,len=Math.hypot(dx,dz);if(len<.05){routeIndex++;continue}const amount=Math.min(budget,len),moved=step(dx/len*amount,dz/len*amount);budget-=amount;const progress=len-Math.hypot(next[0]-player.position.x,next[1]-player.position.z);
 if(progress<amount*.65){stuckTime+=dt;if(stuckTime>.18){if(target)beginRepair125();else autoWalk=false;}break;}stuckTime=0;}if(routePath&&routeIndex>=routePath.coords.length){autoWalk=false;$('autoWalk').textContent='도착했어요';if(target&&Math.abs(player.position.y-.95-destination52(target)[2])>=.35)failRoute125('목적지와 층이 달라 이동을 종료했어요.');}}}
if(!paused&&!flying){const foot=player.position.y-.95,floor=world.floorAt(player.position.x,player.position.z,foot);player.position.y=JumpCore.tick(jump,player.position.y,dt,floor,world.ceilingAt(player.position.x,player.position.z,foot));}rig.animate(paused?0:dt,!!(x||z||autoWalk),jump.airborne,flying&&!interactions.active,12*speedMultiplier*(sprint||touchSprint||keys.ShiftLeft?1.75:1),!paused&&!flying&&!!(keys.KeyQ||keys.KeyC||touchDown),leisure.seated||shuttle.riding||interactions.seated);interactions.pose(performance.now());multiplayer.update(performance.now(),dt,!paused&&!!(x||z||autoWalk),!paused&&!flying&&!!(keys.KeyQ||keys.KeyC||touchDown));
routeTimer+=dt;if(target&&!nearArrival128&&!arrived52&&!autoWalk&&routeTimer>2){routeTimer=0;routePath=routeTo(target);routeIndex=1;routeDistance=routePath?.distance||0;drawRoute();}
if(cameraFollow125&&!look&&performance.now()>followHold125&&!explorer125?.busy&&!paused&&(autoWalk||x||z)){
 let facing=player.rotation.y;
 // The 58 approach runs parallel to the facade. Ease toward its footprint
 // over the final walking approach while the regular follow camera is active.
 if(autoWalk&&!flying&&target?.shop145){
  const {end,aim}=target.shop145,remain=Math.hypot(end[0]-player.position.x,end[1]-player.position.z);
  if(remain<6){
   const angle=Math.atan2(aim[0]-end[0],aim[1]-end[1]);
   facing+=Math.atan2(Math.sin(angle-facing),Math.cos(angle-facing))*Math.min(1,(6-remain)/4);
  }
 }
 if(autoWalk&&!flying&&target?.id==='185936759'&&routePath){
  const end=routePath.coords.at(-1),remaining=Math.hypot(end[0]-player.position.x,end[1]-player.position.z);
  if(remaining<13){
   // Aim at the outer corner of the brick wing across the forecourt.
   const inward=Math.atan2(59.976-player.position.x,729.303-player.position.z);
   const ease=Math.min(1,(13-remaining)/7);
   facing+=Math.atan2(Math.sin(inward-facing),Math.cos(inward-facing))*ease;
  }
 }
 yaw+=Math.atan2(Math.sin(facing-yaw),Math.cos(facing-yaw))*(1-Math.exp(-5*dt));
}
// Frame a counter from inside the trees and awnings, without changing saved zoom.
const shopView=target?.shop145;
let zoomIn=0,tiltDown=0;
if(shopView&&cameraFollow125&&!look&&performance.now()>followHold125&&!flying&&viewMode==='walk'&&(autoWalk||arrived52)){
 const [sx,sz,sy]=shopView.end,d=Math.hypot(sx-player.position.x,sz-player.position.z,sy-player.position.y+.95);
 const weight=Math.max(0,Math.min(1,(13-d)/9));
 const near=shopView.id==='I08'?5.5:[0,6.7,5.6,8.2,5.25,7,9,8,7,9,7.6,9.4,10.3][+shopView.id];
 zoomIn=weight*Math.max(0,followDistance-near);tiltDown=weight*Math.max(0,pitch-.10);
}
// 301's last turn crosses a narrow deck. Keep the railing below the feet
// without changing zoom preferences, the lower side entrance or manual look.
if(target?.id==='228476658' && !shopView && (autoWalk||arrived52) &&
   cameraFollow125 && !look && performance.now()>followHold125 && !flying && viewMode==='walk'){
 const deck=nav.exteriorArrivals[target.id]?.[0];
 if(deck&&arrivalNode(target)===deck.node){
  const [x,z,y]=nav.points[deck.node];
  const d=Math.hypot(x-player.position.x,z-player.position.z,y-player.position.y+.95);
  const t=Math.min(1,Math.max(0,(22-d)/16)),weight=t*t*(3-2*t);
  zoomIn=weight*Math.max(0,followDistance-18);
  tiltDown=-weight*Math.max(0,.25-pitch);
 }
}
const blendShop=1-Math.exp(-7*dt);
shopZoom145+=(zoomIn-shopZoom145)*blendShop;shopTilt145+=(tiltDown-shopTilt145)*blendShop;
let walkDistance145=Math.max(4,followDistance-shopZoom145);
const walkPitch145=pitch-shopTilt145;
const canFrame163=cameraFollow125&&playing&&!flying&&!shuttle.riding&&!reviewView&&viewMode==='walk';
const chair163=frameSeat163(interactions.seated&&interactions.active,dt,yaw,followDistance,followHold125,!!look||performance.now()<followHold125,!canFrame163||quietSeat163?.matches);
if(chair163.take)yaw+=chair163.take;
if(chair163.mix)walkDistance145*=Math.pow(Math.min(1,chair163.range/walkDistance145),chair163.mix);
const viewYaw163=yaw+chair163.turn;
const desiredFocusY=player.position.y+.8-chair163.lift*chair163.mix;if(smoothFocusY===null||Math.abs(desiredFocusY-smoothFocusY)>6)smoothFocusY=desiredFocusY;else smoothFocusY+=(desiredFocusY-smoothFocusY)*(1-Math.exp(-14*dt));const focus=V(player.position.x,smoothFocusY,player.position.z);let cam,arcade145=null;
camera.fov=!playing?.65:.9;camera.mode=(playing&&(viewMode==='top'||viewMode==='campus'))?B.Camera.ORTHOGRAPHIC_CAMERA:B.Camera.PERSPECTIVE_CAMERA;sky.setEnabled(camera.mode!==B.Camera.ORTHOGRAPHIC_CAMERA);if(camera.mode===B.Camera.ORTHOGRAPHIC_CAMERA){const span=(viewMode==='campus'?1500:350)*orbitZoom,aspect=engine.getRenderWidth()/engine.getRenderHeight();camera.orthoTop=span;camera.orthoBottom=-span;camera.orthoLeft=-span*aspect;camera.orthoRight=span*aspect;const metres=viewMode==='campus'?500:100;$('scaleBar').style.width=(metres/(2*span*aspect)*$('world').clientWidth)+'px';$('scaleBar').firstElementChild.textContent=metres+' m · N ↑';}$('scaleBar').hidden=camera.mode!==B.Camera.ORTHOGRAPHIC_CAMERA;scene.fogMode=camera.mode===B.Camera.ORTHOGRAPHIC_CAMERA?B.Scene.FOGMODE_NONE:B.Scene.FOGMODE_EXP2;
if(!playing&&!entry126){const [gx,gz]=nav.gate.center,gy=height(gx,gz),portrait=$('world').clientWidth/$('world').clientHeight<.8;camera.mode=B.Camera.PERSPECTIVE_CAMERA;camera.position.set(gx+1,gy+(portrait?50:22),gz+(portrait?150:55));camera.setTarget(V(gx,gy+(portrait?-5:7),gz+(portrait?0:-30)));cam=camera.position;}else if(viewMode==='walk'){const passageCeiling=!flying?world.ceilingAt(player.position.x,player.position.z,player.position.y-.95):Infinity,insidePassage=Number.isFinite(passageCeiling)&&Math.abs(passageCeiling-Tunnel80.H)<.01,orbitPitch=insidePassage?Math.min(.12,Math.max(0,walkPitch145)):Math.max(0,walkPitch145),orbitDistance=insidePassage?Math.min(4,walkDistance145):walkDistance145,desired=focus.add(V(-Math.sin(viewYaw163)*orbitDistance*Math.cos(orbitPitch),insidePassage?Math.min(.5,Math.max(.1,passageCeiling-focus.y-.6)):Math.max(1.2,orbitDistance*Math.sin(orbitPitch)),-Math.cos(viewYaw163)*orbitDistance*Math.cos(orbitPitch))),direction=desired.subtract(focus).normalize(),distance=B.Vector3.Distance(desired,focus),ray=new B.Ray(focus,direction,distance),hit=rayQuery120.pick(ray,m=>m.name.startsWith('building-')||m.name.startsWith('gate-')||m.metadata?.solid15||m.metadata?.facilityId==='snubear');let safe=hit?.hit?Math.max(.3,hit.distance-.6):distance;safe=details.annexCameraDistance(ray,safe);for(let d=.3;d<safe;d+=.4){const q=focus.add(direction.scale(d));if(q.y<height(q.x,q.z)+.6){safe=Math.max(.3,d-.4);break}}cam=focus.add(direction.scale(safe));
 if(playing&&!flying&&!shuttle.riding&&!tour144.active)arcade145=libraryCamera145(player.position,focus,cam,viewYaw163,walkPitch145,walkDistance145,dt);
 if(arcade145){cam=arcade145.pos;camera.fov=arcade145.fov;}
 camera.position.copyFrom(cam);camera.setTarget(arcade145?.target??focus.add(V(0,pitch<0?Math.tan(-pitch)*safe:0,0)));
}else if(viewMode==='gatePhoto'){const [gx,gz]=nav.gate.center,gy=height(gx,gz);camera.position.set(gx+1,gy+22,gz+55);camera.setTarget(V(gx,gy+7,gz-30));cam=camera.position;}else{const center=viewMode==='campus'?[(xmin+xmax)/2,(zmin+zmax)/2]:target?.center||[player.position.x,player.position.z],f=V(center[0],height(...center),center[1]);camera.position.copyFrom(f.add((viewMode==='top'||viewMode==='campus')?V(0,2200,-.01):V(-Math.sin(yaw)*(target?.model==='museum'?140:400)*orbitZoom*Math.cos(Math.max(.12,pitch)),(target?.model==='museum'?140:400)*orbitZoom*Math.sin(Math.max(.12,pitch)),-Math.cos(yaw)*(target?.model==='museum'?140:400)*orbitZoom*Math.cos(Math.max(.12,pitch)))));if(viewMode==='oblique')camera.position.y=Math.max(camera.position.y,height(camera.position.x,camera.position.z)+5);camera.setTarget(f);cam=camera.position;}rig.visibility(!arcade145&&B.Vector3.Distance(cam,focus)<3?0:1);
if(reviewView){camera.mode=reviewView.span?B.Camera.ORTHOGRAPHIC_CAMERA:B.Camera.PERSPECTIVE_CAMERA;camera.fov=reviewView.fov||.9;camera.position.set(...reviewView.eye);camera.setTarget(V(...reviewView.at));sky.setEnabled(!reviewView.span);if(reviewView.span){camera.orthoTop=reviewView.span;camera.orthoBottom=-reviewView.span;camera.orthoLeft=-reviewView.span*engine.getRenderWidth()/engine.getRenderHeight();camera.orthoRight=-camera.orthoLeft;scene.fogMode=B.Scene.FOGMODE_NONE;$('scaleBar').hidden=false;$('scaleBar').style.width=(100/(2*reviewView.span)*$('world').clientHeight)+'px';$('scaleBar').firstElementChild.textContent='100 m · N ↑';}}
if(portrait147&&(!residency123||residency123.ready())&&portraitReady151(portrait147)){
 // Use the first ready walking frame, never the final coach frame. The normal
 // camera takes over again on the next tick without changing saved distance.
 const shot=portrait147;portrait147=null;
 if(!paused&&playing&&(shot.keepsake?nearGate151():B.Vector3.DistanceSquared(player.position,shot.position)<.1)){
  // A single sharper frame keeps the small lettering legible on a phone.
  // Respect small GPU limits, cap the buffer and restore it before the next scene.
  const w=engine.getRenderWidth(),h=engine.getRenderHeight();
  const max=engine.getCaps().maxTextureSize;
  const k=Math.min(1.8,1080/Math.min(w,h),Math.sqrt(2000000/(w*h)),max/Math.max(w,h));
  if(k>1.08){
   const W=Math.floor(w*k),H=Math.floor(h*k);
   if(engine.setSize(W,H))restorePortrait153=[w,h,W,H];
  }
  const aspect=engine.getRenderWidth()/engine.getRenderHeight(),distance=5.35;
  const [gx,gz]=nav.gate.center;
  camera.mode=B.Camera.PERSPECTIVE_CAMERA;
  camera.position.copyFrom(shot.position).addInPlace(V(-Math.sin(shot.yaw)*distance,.53,-Math.cos(shot.yaw)*distance));
  camera.setTarget(V(gx,shot.position.y+4.9,gz));
  camera.fov=2*Math.atan(.6/Math.min(1,aspect));
  // Pose only for this render. Physics, multiplayer and resume all use the real location.
  leisure.capture({gate:true,pose:()=>portraitPose151(shot)});
 }else if(shot.keepsake)explorer125.notice('정문 앞에 멈춰서 다시 찍어 주세요.');
}
leisure.reply.applyCamera(B,camera,engine,rig,sky,scene);
worldPicking125.clearMarker(target?.id);
const dest52=nearArrival128||routePath?.landing||destination52(target),foot52={x:player.position.x,y:player.position.y-.95,z:player.position.z};
if(target&&!arrived52&&routePath&&!(flying&&(routePath.landing||autoWalk&&!target.point125))){
 const near=Math.hypot(foot52.x-dest52[0],foot52.z-dest52[1]),dy=Math.abs(foot52.y-dest52[2]);
 const atEnd=routeIndex>=routePath.coords.length;
 if((autoWalk||atEnd||target.point125||target.shop145)?near<.16&&dy<.35:Navigation52.arrived(foot52,dest52)){
  const reached=target,entrance=entranceFor(target);
  if(linkedWalk163===reached){
   linkedWalk163=null;
   if(!nearArrival128&&!flying)Community107.walkLink?.('arrival');
  }
  const door=target.door146?.aim??target.shop145?.aim??entrance?.door;
  if(door&&!nearArrival128&&!flying){
   player.rotation.y=Math.atan2(door[0]-foot52.x,door[1]-foot52.z);
   if(cameraFollow125&&!look&&performance.now()>followHold125)yaw=player.rotation.y;
  }
  if(nearArrival128)explorer125?.notice(displayName(target)+' 근처에 도착했어요.');arrived52=true;autoWalk=false;routePath=null;drawRoute();$('autoWalk').hidden=true;
  if(reached.bag125){choose(null);const intent=seatIntent125;leisure.sitAt(reached.bag125,()=>intent===seatIntent125).then(ok=>{if(!ok&&intent===seatIntent125)explorer125.notice('지금은 이 빈백에 앉을 수 없어요.');});}
  else if(reached.stop125){choose(null);if(flying)toggleFlight125();}
 }
}
const step52=target&&!arrived52&&routePath?(flying?{index:null,to:dest52,bearing:Math.atan2(dest52[0]-player.position.x,dest52[1]-player.position.z)}:Navigation52.nextStep(routePath.coords,foot52,autoWalk?routeIndex:1)):null;
const guideState52=guidance52.update({active:playing&&!shuttle.riding&&!shuttle.busy&&!settings.open&&!explorer.open&&!$('campusMapDialog').open&&!arrived52,player:player.position,camera,step:step52,destination:target?.kind125==='level'||target?.kind125==='ground'?null:dest52,dt,flight:flying,ceiling:!flying?world.ceilingAt(player.position.x,player.position.z,player.position.y-.95):Infinity});
guidanceHint52.hidden=true;guidanceHint52.textContent=flying?'비행 중 · 목적지 방향':'다음 진행 방향';
if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('navqa')){const audit=document.getElementById('nav52Audit')||(()=>{const el=document.createElement('pre');el.id='nav52Audit';el.style.cssText='position:fixed;bottom:30px;left:8px;max-width:420px;max-height:115px;overflow:auto;z-index:60;background:#ffffffe8;font:10px monospace;white-space:pre-wrap';document.body.append(el);return el;})();audit.textContent=JSON.stringify({targetId:target?.id,anchor:dest52,player:foot52,routeIndex,routePoints:routePath?.coords.length||0,autoWalk,arrived:arrived52,flying,flight:routePath?.mode==='flight'?{cruise:routePath.cruise,ascent:routePath.ascent,descent:routePath.descent,distance:routeDistance,coords:routePath.coords,planMs:routePath.planMs}:null,routeError:routeError94,cameraYaw:yaw,guide:guideState52,guideObjects:guidance52.objectCount,sceneMeshes:scene.meshes.length,sceneMaterials:scene.materials.length});}
if(location.search.includes('debug')){const r=world.roadAt(player.position.x,player.position.z);$('debugPanel').hidden=false;$('debugPanel').textContent=JSON.stringify({x:+player.position.x.toFixed(3),z:+player.position.z.toFixed(3),height:+player.position.y.toFixed(3),ground:+height(player.position.x,player.position.z).toFixed(3),blocked:world.blocked(player.position.x,player.position.z),roadDistance:r?+r.d.toFixed(2):null,speed:speedMultiplier,character:profile.character,nickname:profile.nickname,settingsOpen:settings.open,viewMode,flying,jumping:jump.airborne,verticalVelocity:+jump.velocity.toFixed(3),cameraDistance:+followDistance.toFixed(1),pitch:+pitch.toFixed(2),paused,ringPaint:ringStats,render:rendering.metrics()});}if(audit22Status){audit22Status.textContent=JSON.stringify({route:audit22Label,running:autoWalk,segment:routeIndex,position:[player.position.x,player.position.y-.95,player.position.z].map(x=>+x.toFixed(2)),walkingFloor:+world.floorAt(player.position.x,player.position.z,player.position.y-.95).toFixed(2),render:rendering.metrics()});}if(playing){residency123?.startStreaming();mobileSession126?.checkpoint(performance.now());}qa25Tick();updatePlayerName();updateLabels(performance.now(),viewMode);hud(performance.now());leisure.update(performance.now());mobile.update(performance.now());journey125?.update(performance.now());explorer125.update(performance.now());residency123?.setFocus([player.position,camera.position],viewDistance98.level);residency123?.showStatus(playing);viewDistance98.update(performance.now());if(!residency123||residency123.ready()){scene.render();rendering.sample();explorer125.tick(performance.now())}});// A keyboard/viewport resize behind the ready title must not reallocate hidden
// WebGL targets. Coalesce active-game resize bursts, resize once on entry.
let resizeTimer121=null;const resize121=()=>{clearTimeout(resizeTimer121);if(!playing&&!reviewView&&window.Title105?.readyState)return;resizeTimer121=setTimeout(()=>{if(!document.hidden&&(playing||reviewView||!window.Title105?.readyState))engine.resize();},150);};window.addEventListener('resize',resize121);scene.onDisposeObservable.addOnce(()=>{window.removeEventListener('resize',rect125);window.visualViewport?.removeEventListener('resize',rect125);clearTimeout(resizeTimer121);window.removeEventListener('resize',resize121);});window.__campus={get flying(){return flying},tour144,details144,journey125,residency123,rayQuery120,static119:static119?.stats,bootMemory117:bootMemory117.stats,scene,engine,player,data,nav,height,spawn,world,details,leisure,shuttle,life,interactions,multiplayer,guestbook,mobile,guide124,inputSafety124,viewDistance98,explorer125,rig};
cafes145=window.__campus.cafes145=window.Cafes145.install(window.__campus,{
 playing:()=>playing,
 available:()=>playing&&!tour144.active&&!window.CampusSocial127?.busy&&!explorer125?.busy&&!leisure.busy&&!shuttle.busy&&!guestbook.busy&&!mobile?.busy&&!journey125?.busy&&!jump.airborne&&!autoWalk&&!verticalTarget125&&!settings.open&&!uiBusy,
 clear,stop:()=>{cancelManual125();clear()},
 tryVarsity:()=>explorer125.open('wardrobe',profile.character==='sol'?undefined:'varsity'),
 frame:(a,k)=>{clear();cancelManual125();yaw=a;player.rotation.y=a;pitch=k==='08'?-.032:+k>5?.045:.10;followDistance=[0,5.8,4.5,8.2,6.7,7,11.3,8,7,10.6,7.6,9.4,10.3][+k];smoothFocusY=null;moveYaw125=null}
});
for(const build of [window.buildWest147,window.buildEast147,window.buildCampus147,window.buildPost147,window.buildOutdoor149]) if(build) build(window.__campus);
installProfile38(B,scene,engine,camera,rendering,world,{view:k=>{reviewView=reviewViews[k];autoWalk=false;playing=false;},walk:()=>perfWalk38(),stop:()=>perfStop38()});
}catch(e){bootMemory117?.release();bootEngine117?.dispose();window.Title105?.fail('캠퍼스를 준비하지 못했어요. 연결을 확인하고 다시 시도해 주세요.');console.error(e)}})();
