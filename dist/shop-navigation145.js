/* Store routes are separate spurs off the existing pedestrian graph.
   The shop model owns both the interaction point and its counter direction.
   Layouts use Babylon x,y,z. Navigation always uses x,z,feetY. */
(function(root,factory){
 if(typeof module==='object')module.exports=factory();else root.ShopNavigation145=factory();
})(this,()=>{
 'use strict';
 // Course, search terms, and the approach taken in the last few metres.
 const directory={
  '01':['카페 · 잔디광장 60-1동 지하 1층','메가커피 메가엠지씨커피 mgc megacoffee 메가커피잔디광장점 메가MGC커피서울대잔디광장점 잔디광장카페','광장 옆 계단 아래, 노란 간판 앞까지 안내해요.'],
  '02':['카페 · 중앙도서관 62동','도서관점 중도점 중도카페 도서관카페 중도터널 관정터널 느티나무도서관점 느티나무중도점','중도터널 안 느티나무 주문대 앞까지 안내해요.'],
  '03':['카페 · 자연대 테라스','투썸 투썸서울대점 자연대카페 자연대투썸 atwosomeplace twosome','테라스 가운데 길을 따라 주문대 앞까지 안내해요.'],
  '04':['카페 · 자하연식당 109동','자하연카페 자하연느티나무점','자하연 옆 계단을 올라 매장 앞까지 안내해요.'],
  '05':['카페 · 동원관 113동','경영대 경영대카페 동원관느티나무점 동원관카페','동원관의 느티나무 주문대 앞까지 안내해요.'],
  '06':['기념품점 · 아시아연구소 101동','기념품 과잠 굿즈 snucos 스누코스샵','아시아연구소 앞에서 과잠을 입어 볼 수 있어요.'],
  '07':['식당 · 공대간이식당 30-2동','공깡 공대식당 공대간이식당 간이식당 짜장면 자장면 공간식당','공깡 칠판 앞까지 안내해요.'],
  '08':['편의점 · 중도터널 62동','중앙도서관편의점 중도터널편의점 중앙도서관본관 관정터널 도서관편의점 중편 간식 삼각김밥','중도터널 안 편의점 진열대 앞까지 안내해요.'],
  '09':['햄버거 · 아시아연구소 101동','아시아연구소점 버거운버거서울대점 햄버거 버거집 치즈버거','아시아연구소의 버거 주문대 앞까지 안내해요.'],
  '10':['식당 · 학생회관 63동 1층','학생식당 학식 학관 학관식당 학생회관식당 학관학식','학생회관 1층 배식대 앞까지 안내해요.'],
  '11':['편의점 · 제1공학관 301동 지하 1층','301동편의점 윗공대편의점 공대편의점 윗공대 간식 삼각김밥','301동 정류장 옆 낮은 길에서 편의점까지 안내해요.'],
  '12':['식당 · 제2공학관 302동 1층','302동식당 윗공대식당 윗공대 공대식당 학식 학생식당','302동 계단을 올라 오른쪽 배식대까지 안내해요.']
 };
 const tidy=x=>String(x||'').normalize('NFC').toLowerCase().replace(/[\s·()_.\-]/g,'');
 const foot=([x,y,z])=>[x,z,y];
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 function listing({id,name,branch,geo}){
  const [zone,aliases,copy]=directory[id],end=foot(geo.target);
  const title=id<='05'||id==='09'?name+' '+branch:id==='07'?'공간 (공깡)':name;
  const number=zone.match(/(\d+(?:-\d+)?)동/)?.[1];
  const terms=[title,name,branch,zone,zone.split(' · ')[0],...aliases.split(' ')];
  if(id<='05')terms.push('카페','커피','커피숍','카페'+name,'cafe','coffee',branch+name,name+'카페');
  if(number)terms.push(number+'동');
  return {id:'shop-'+id,name:title,displayName:title,zone,copy,center:end.slice(0,2),
   shop145:{id,end,aim:foot(geo.windowPoint),terms:terms.map(tidy),number}};
 }
 function matches(rows,query){
  const q=tidy(query);if(!q)return [];
  if(q==='편의시설')return rows.slice();
  if(['매장','상점','교내매장'].includes(q))return rows.filter(b=>b.shop145.id!=='I08');
  const number=String(query).trim().replace(/\s+/g,'').match(/^(\d+(?:-\d+)?)(?:동)?$/)?.[1];
  // Retain the hyphen in building numbers even inside a multi-word shop query.
  const namedBlock=String(query).normalize('NFC').match(/(\d+(?:-\d+)?)\s*동/)?.[1];
  const words=String(query).trim().split(/\s+/).map(tidy).filter(Boolean);
  return rows.filter(({shop145:{terms,number:n}})=>number?n===number:
   (!namedBlock||n===namedBlock)&&(terms.some(s=>s.includes(q))||words.length>1&&words.every(w=>terms.some(s=>s.includes(w)))));
 }
 function merge(rows,query,buildings){
  const hits=matches(rows,query);if(!hits.length)return buildings;
  // Keep building and building-number lookups first. A shop name wins over
  // unrelated places with the same prefix (e.g. the nursery named 느티나무).
  const q=tidy(query),first=!/^[0-9]+(?:동)?$/.test(q)&&hits.some(b=>tidy(b.name).startsWith(q))||['학식','공깡','카페','기념품','편의점','편의시설','매장'].includes(q);
  return first?hits.concat(buildings):buildings.concat(hits);
 }

 // Short, verified foot approaches from the same network used by the main map.
 // Each record is a graph node, door look-at [x,z], then [x,z,feetY] points.
 const stair109=[[33.95,205.787,88.582],[35.476,204.832,88.593],[42.801,200.25,92.819]];
 const doors={
  '카페드림 국제대학원점':[6394,[247.1049,603.4913],[242.8121,605.8331,88.6593],[245.7793,604.2145,88.7863]],
  '109:농협은행':[5425,[49.9996,200.331],[49.1214,198.927,88.7053]],
  '4:우리은행':[1071,[101.3443,200.503],[100.5977,199.8681,88.6993]],

  '아름드리식당':[4614,[68.40922,333.23781],[62.34747,338.92211,88.65926],[64.89326,336.53484,88.65926],[67.26398,334.31174,88.65926]],
  '느티나무 음대점':[1345,[90.24,426.91],[89.16,424.71,88.65926]],
  '101':[8423,[-137.21,474.868],[-134.595,477.397,88.65926]],
  '44-1':[11353,[1.314,-396.039],[1.137,-390.919,88.65926],[1.197,-392.66,88.65926]],
  'BBQ 프리미엄':[14137,[-121.84,-438.16],[-123.94,-433.1,88.65926]],
  '몽뜨레셰프':[12054,[175.843,841.232],[182.06,848.4,88.65926],[175.436,847.665,88.65926],[175.68,843.986,88.65926]],
  '137-2':[12054,[182.44,841.662],[182.06,848.4,88.65926],[182.2,844.51,88.65926]],
  '서울대학교 우체국':[5083,[-225.46332,499.68617],[-228.53257,498.11066,88.65926]],
  '500':[14021, [-295.73547, 115.0811], [-291.753, 114.075, 88.759262]],
  '75-1':[2088,[-290.29,-274.808],[-287.57,-274.57,88.65926]],
  '65':[3125,[198.05,-150.13],[200.67,-147.79,88.65926]],
  '125':[7265,[594.23,995.8],[590.72,996.15,83.98945]],
  '38':[5983,[-127.78,-439],[-128.39,-434.23,88.65926]],
  '프레퍼스':[2149,[-45.76,678.85],[-49.19,679.17,88.65926]],
  '113':[929,[-4.58,656.25],[-4.88,653.22,88.65926]],
  '파스쿠찌 관정도서관점':[14728,[35.9,-34.976],[33.839,-32.797,88.659]],
  '파리바게뜨':[14730,[40.986,-30.166],[38.924,-27.986,88.659]],
  '제이김밥':[14739,[61.327,-10.925],[59.266,-8.745,88.659]],
  '관정 후생시설 편의점':[14744,[71.498,-1.304],[69.437,.875,88.659]],
  '롯데리아':[14748,[80.943,7.629],[78.881,9.808,88.659]],
  '관정 후생시설 문구점':[14736,[61.327,-10.925],[51.274,-16.304,88.659]],
  '04':[4141,[45.5,201.4],...stair109,[44.893,199.897,92.819]],
  '자하연식당':[4141,[49.8,198.6],...stair109,[48.999,197.317,92.819]],
  '07':[15670,[-116.2,-190],[-116.483,-188.001,88.659]],
  '111':[423,[272.6,27.45],[270.786,27.454,88.659]],
  '137-1':[3044,[107.8,839.4],[106.553,843.109,88.659],[107.504,840.582,88.659]],
 };
 function doorstep(f){
  if(!f)return null;
  const key=f.shop||f.name;
  const spec=doors[f.number+":"+key]||doors[key]||doors[f.number];
  if(!spec)return null;
  const [anchor,aim,...via]=spec;
  return {anchor,aim,via,end:via.at(-1),key:'facility-'+f.number+'-'+key};
 }
 function create(c,items,build){
  const {nav,world:w}=c,P=nav.points,rows=items.map(listing),loaded=new Map();
  const scope=c.interactions?.spots.find(s=>s.id==='I08');
  if(scope){
   const {x,z,y,angle}=scope;
   const end=[x+1.25*Math.cos(angle)-.65*Math.sin(angle),z-1.25*Math.sin(angle)-.65*Math.cos(angle),y];
   // Keep the telescope beside the avatar in the follow camera.
   const aim=[end[0]+Math.sin(angle),end[1]+Math.cos(angle),y];
   const name='윗공대 전망대';
   rows.push({id:'shop-I08',name,displayName:name,zone:'유회진학술정보관 300동 · 상부 데크',
    copy:'300동 앞 데크에서 망원경으로 캠퍼스를 내려다보세요.',center:[x,z],
    shop145:{id:scope.id,end,aim,number:'300',terms:['윗공대전망대','300동전망대','전망대망원경','윗공대망원경','300동망원경','유회진학술정보관','전망데크','300동데크']}});
  }
  function ground(p){return [p[0],p[1],w.floorAt(...p)]}
  function prepare(b){
   const s=b.shop145,key=s.id;if(loaded.has(key))return loaded.get(key);
   if(key==='I08'){
    // Branch from the F3 walk between the stair landing and the main door.
    const anchor=P.findIndex(([x,z,y])=>Math.hypot(x-54.5,z+908,y-scope.y)<.05);
    if(anchor<0)return null;
    const approach=[scope.x-3.5*Math.sin(scope.angle),scope.z-3.5*Math.cos(scope.angle),scope.y];
    const entry={anchor,path:[ground(P[anchor]),approach,s.end],land:[anchor],key};
    loaded.set(key,entry);
    return entry;
   }
   const item=items.find(o=>o.id===key),room=build(item),g=item.geo;
   const cross=nav.library17?.crossingNodes145,stairs=nav.outdoor?.lawn?.cafeStairs145;
   const anchor={'01':4153,'02':cross?.[2],'03':14031,'04':4141,'05':2149,
    '06':8427,'07':15670,'08':cross?.[10],'09':8428,'10':14926,'11':7359,'12':15328}[key];
   if(!P[anchor])return null;
   s.end=ground(foot(room.target));s.aim=foot(room.windowPoint);
   let via=[];
   if(key==='12'){
    // Approach from the foot of the west stair; the legacy ground-level
    // nodes on the same x/z line are 2.4 m lower than the terrace.
    const h=s.end[2];
    via=[[5,-1132,h-2.4],[13.4,-1132,h],[16.76,-1132.01,h],[20.95,-1132.01,h]];
   }else if(key==='03'){
    // Approach the terrace through its central gap, clear of the research wing.
    via=[ground([-320,165,s.end[2]]),foot(g.W(0,.047,15.4)),foot(g.W(0,.047,7))];
   }else if(key==='04'||key==='05'){
    via=g.route.slice(0,-1).map(p=>ground(foot(p)));
   }else if(key==='06'||key==='09'){
    // Shared paved entrance between the two 101 storefronts.
    const side=key==='06'?10.73:-7.27;
    via=[foot(g.point(side,.013,13.08)),foot(g.point(side,.055,2.74))];
   }
   const path=[ground(P[anchor]),...via,s.end];
   const land=key==='01'?[stairs?.[1],stairs?.[2],17531]:
    key==='02'?[1053,434]:key==='08'?[434,1053]:key==='12'?[anchor,15325,15330,15323,15333,7312]:[anchor];
   const entry={anchor,path,land,key};loaded.set(key,entry);return entry;
  }
  function walking(coords,nodes){
   return {coords,nodes,distance:coords.slice(1).reduce((sum,q,i)=>sum+dist(coords[i],q),0)};
  }
  function prefix(path,coords){
   for(const i of path.nodes)coords.push(w.walkRoutePoint(P[i],coords.at(-1)));
   return coords;
  }
  function join(start,path){
   // Rejoin a paused approach without doubling back to the road.
   for(let i=path.length-1;i>=0;i--){
    if(dist(start,path[i])<24&&w.canWalkTo(start,path[i]))return i;
    if(i===0)continue;
    const a=path[i-1],d=path[i],x=d[0]-a[0],z=d[1]-a[1],
     t=Math.min(1,Math.max(0,((start[0]-a[0])*x+(start[1]-a[1])*z)/(x*x+z*z||1)));
    if(dist(start,[a[0]+t*x,a[1]+t*z,a[2]+t*(d[2]-a[2])])<1.3&&w.canWalkTo(start,d))return i;
   }
   return -1;
  }
  function walk(start,entry,excluded){
   const {anchor,path}=entry;
   if(!excluded?.size){
    const i=join(start,path);
    if(i>=0)return walking([start,...path.slice(i)]);
   }
   let route,coords=[start];
   // Leave the upper terrace or an isolated forecourt along its own spur.
   for(const origin of rows){
    const s=origin.shop145;
    if(s.id===entry.key||!['03','04','12','I08'].includes(s.id)||dist(start,s.end)>(s.id==='12'?18:9))continue;
    const last=prepare(origin);if(!last)continue;
    const back=last.path.slice().reverse();
    const i=join(start,back);if(i<0)continue;
    route=w.path(last.anchor,anchor,excluded);
    if(route)coords.push(...back.slice(i,-1));
    break;
   }
   route??=w.pathFromPosition(start,anchor,excluded);
   if(!route)return null;
   prefix(route,coords);coords.push(...path.slice(1));
   return walking(coords,route.nodes);
  }
  function fly(start,entry,planner,excluded){
   const {anchor,path,key}=entry;
   // Land outside the lawn soffit and both ends of the library arcade.
   const candidates=entry.land.map(i=>({i,p:P[i]&&ground(P[i])}));
   if(key==='I08')candidates.unshift({p:path[1],rest:[path[2]]});
   if(key==='03')candidates.unshift({p:path[2],rest:path.slice(3)});
   if(key==='06'||key==='09')candidates.unshift({p:path[1],rest:path.slice(2)});
   let error;
   for(const {i,p,rest} of candidates){
    if(!p||!planner.openColumn(p))continue;
    const leg=rest?null:w.path(i,anchor,excluded);if(!rest&&!leg)continue;
    const approach=rest?[p,...rest]:[p,...prefix(leg,[]).slice(1),...path.slice(1)];
    const flight=planner.plan(start,p);
    if(!flight.ok){error=flight.reason;if(flight.code!=='landing')break;continue}
    const walkDistance=walking(approach).distance;
    return {...flight,landing:p,walk:approach,walkDistance,distance:flight.distance+walkDistance};
   }
   return {ok:false,reason:error||'안전하게 착지할 수 없어요. 지상에서 다시 시도해 주세요.'};
  }
  return {doorstep,
   leaveNaturalTerrace(start){
    // Building routes can start beyond the pedestrian graph at the 03 counter.
    const origin=rows.find(b=>b.shop145.id==='03');
    if(!origin||dist(start,origin.shop145.end)>9)return null;
    const entry=prepare(origin);if(!entry)return null;
    const back=entry.path.slice().reverse(),i=join(start,back);
    return i<0?null:[start,...back.slice(i)];
   },
   leaveTerrace(start){
    // The upper landing at 109 is not part of the terrain graph. Recover
    // via the stair centre only when the avatar can walk to that exact level.
    if(start[2]<88.9||start[2]>93.15||dist(start,stair109[2])>12)return null;
    const back=[...stair109].reverse();
    const i=back.findLastIndex(p=>w.canWalkTo(start,p));
    if(i<0)return null;
    return [start,...back.slice(i),ground(P[4141])];
   },
   followDoor(door,start,excluded,planner){
    const {anchor,via,key}=door;
    if(!P[anchor])return null;
    const entry={anchor,key,path:[ground(P[anchor]),...via],land:[anchor]};
    return planner?fly(start,entry,planner,excluded):walk(start,entry,excluded);
   },search:(q,buildings)=>merge(rows,q,buildings),find:id=>rows.find(b=>b.id===id),
   route(b,start,excluded,planner){
    // Ignore stale shop IDs retained by a route or an old deep link.
    const destination=rows.find(row=>row.id===b?.id);
    if(!destination)return null;
    const entry=prepare(destination);if(!entry)return null;
    return planner?fly(start,entry,planner,excluded):walk(start,entry,excluded);
   }};
 }
 return {create,listing,matches,merge};
});
