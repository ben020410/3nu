(function(g){
'use strict';
const stores=g.CampusStores145;
const shops=[
 ['01','메가MGC커피','잔디광장점','#f9c537','#443218'],
 ['02','느티나무','중앙도서관점','#225947','#fbf6e9'],
 ['03','투썸플레이스','서울대점','#803842','#fff9ed'],
 ['04','카페 109','자하연 · SNUCOS','#983f53','#fff8ed'],
 ['05','카페 113','동원관 · SNUCOS','#785340','#fff8e9'],
 ...stores.shops
];
// Only sites facing an accessible outdoor space or library passage get a
// model, a map spur, a proximity action, a preview target and a return station.
const exterior=new Set(['01','02','03','08']);
const indoor=new Map(shops.filter(([id])=>!exterior.has(id)).map(([id,name,branch,col,ink])=>[id,{id,name,branch,col,ink}]));
const drinks={
 coffee:['아이스 아메리카노','#74402b'],latte:['카페라떼','#d29a64'],
 mocha:['카페모카','#684334'], vanilla:['바닐라 라떼','#deb276'],
 mango:['리얼 망고 라떼','#ffa323'],berry:['리얼 딸기 라떼','#ed687c']
};
const treeMenu=['mango','berry','coffee'];
const menus={'01':['coffee','latte','vanilla'],'02':treeMenu,'03':['coffee','latte','mocha'],'04':treeMenu,'05':treeMenu};
function compact(c,root,id){
 const B=BABYLON, groups=new Map(),solid=new B.StandardMaterial('cafe-palette-'+id,c.scene);
 solid.diffuseColor=new B.Color3(.88,.88,.88);solid.emissiveColor=new B.Color3(.24,.24,.24);solid.specularColor=B.Color3.Black();
 for(const m of root.getChildMeshes()){
  if(m.isDisposed()||!m.getTotalVertices()||!m.material||m.metadata?.preserveCafe145)continue;
  let k=m.material;
  if(!k.diffuseTexture&&k.alpha===1&&!k.disableLighting&&k.name==='cafe-material'){
    const data=new Float32Array(m.getTotalVertices()*4),rgb=k.diffuseColor;
    for(let i=0;i<data.length;i+=4){data[i]=rgb.r/.88;data[i+1]=rgb.g/.88;data[i+2]=rgb.b/.88;data[i+3]=1}
    m.setVerticesData('color',data);m.material=k=solid;
  }
  if(!groups.has(k))groups.set(k,[]);groups.get(k).push(m);
 }
 let result=[];
 for(const [k,arr] of groups){
  let joined=null;
  if(arr.length>1){for(const m of arr)m.computeWorldMatrix(true);joined=B.Mesh.MergeMeshes(arr,true,true);if(joined){joined.material=k;joined.isPickable=false}}
  for(const m of joined?[joined]:arr){m.name='cafe-site-'+id+'-'+result.length;m.freezeWorldMatrix();c.viewDistance98?.register?.(m,'building');result.push(m)}
 }
 return result;
}
function locations(c){
 return shops.filter(([id])=>exterior.has(id)).map(([id,name,branch,col,ink])=>({id,name,branch,col,ink,geo:id==='08'?stores.layout(c,id):CafeModels145.place(c,id)}));
}
function install(c,hooks){
 const D=document,make=(tag,id)=>{const n=D.createElement(tag);n.id=id;D.body.appendChild(n);return n};
 const C=make('button','cafeApproach145'),pop=make('dialog','cafeDialog145'),tip=make('div','cafeToast145');
 C.type='button';C.hidden=true;tip.hidden=true;tip.setAttribute('role','status');
 pop.setAttribute('aria-labelledby','cafeName145');
 const host=new Map(),items=locations(c);
 const bins=g.ReturnStations145.install(c,items,g.BABYLON),returns=g.ReturnStations145.actions;
 let station=null,hinted=false;
 let near=null,held=null,last=-Infinity,refresh=-Infinity,timer,opened=null,previewDone=false;
 function build(o){
  if(host.has(o.id))return host.get(o.id);
  const room=o.id==='08'?stores.build(c,o.id,o.geo):CafeModels145.build(c,o.id);
  room.meshes=compact(c,room.root,o.id);
  if(room.stairs)room.meshes.push(...compact(c,room.stairs,o.id+'S'));
  host.set(o.id,room);return room
 }
 const before=new Set();
 let stepsBuilt=false,board;
 const steps=g.CafeOutside145.stairLayout();
 function available(){
  return !pop.open&&hooks.available()&&!c.flying&&!c.leisure.seated&&!c.interactions.active&&!c.shuttle.waiting&&!c.shuttle.riding&&!c.shuttle.nearby&&!c.guestbook.nearby&&!c.interactions.nearby&&!c.leisure.nearby&&!c.guide124?.opened&&!D.querySelector('dialog[open]')&&!D.hidden
 }
 function label(){if(station&&held)return returns[held][0];if(near&&stores.actions[near.id])return stores.actions[near.id];return held&&!stores.foodNames[held]?'음료 바꾸기':'음료 받기'}
 function area(o,p){
  const [a,b,d]=o.geo.target,x=p.x,z=p.z;
  if(Math.abs(p.y-.95-b)>.54||Math.abs(x-a)>11||Math.abs(z-d)>11)return false;
  if(o.geo.near)return o.geo.near(x,z);
  if(o.id==='02'){const [u,v]=o.geo.L(x,z);return Math.abs(u)<6.66&&v>.08&&v<3.47}
  if(o.id==='01'){const [u,v]=o.geo.L(x,z);return u>=-6.55&&u<-.81&&v>-4.33&&v<.62}
  if(o.id==='03'){const [u,v]=o.geo.L(x,z);return Math.abs(u)<2.46&&v>.04&&v<5.95}
  return false;
 }
 function visit(k){
  const o=items.find(q=>q.id===k);if(!o)return false;
  const room=build(o);const pos=room.target,aim=room.windowPoint;
  c.player.position.set(pos[0],pos[1]+.95,pos[2]);hooks.frame(Math.atan2(aim[0]-pos[0],aim[2]-pos[2]),k);
  c.residency123?.setFocus([c.player.position],c.viewDistance98.level,performance.now(),true);
  last=-Infinity;return true
 }
 function tick(now){
  if(!previewDone&&hooks.playing()&&location.hostname==='127.0.0.1'){
   previewDone=true;const id=new URLSearchParams(location.search).get('cafe');if(id&&items.some(s=>s.id===id))visit(id)
  }
  const p=c.player.position;
  if(!stepsBuilt&&(p.x-steps.center[0])**2+(p.z-steps.center[2])**2<122**2){
   stepsBuilt=true;
   compact(c,g.CafeOutside145.buildStairs(c,steps),'jahayeon-stairs');
  }
  if(now-last<96)return;last=now;
  let hit=null;
  for(const o of items){
   const [x,,z]=o.geo.target,dist2=(p.x-x)**2+(p.z-z)**2;
   if(dist2<122**2&&!host.has(o.id)&&!before.has(o.id)){
    before.add(o.id);try{build(o)}catch(e){console.error('카페 외관 생성 실패',o.id,e)}
   }
   const room=host.get(o.id);if(!room)continue;
   if(now-refresh>=950&&dist2<130**2)room.refresh?.();
   if(area(o,p))hit=o;
  }
  if(now-refresh>=950)refresh=now;
  const bin=held?bins.find(p,held):null,ready=(bin||hit)&&available();
  station=ready?bin:null;near=ready&&!station?hit:null;
  const shown=station?'bin-'+station.id:near?.id;
  const hide=!shown||D.body.classList.contains('mobile108')||D.querySelector('#nu-next .game')?.dataset.device!=='pc';
  if(C.hidden!==hide)C.hidden=hide;
  if(!hide&&C.dataset.site!==shown+held){C.dataset.site=shown+held;C.innerHTML='<kbd>F</kbd><span>'+(station?'':near.name+' · ')+label()+'</span>'}
 }
 function toast(text){tip.textContent=text;tip.hidden=false;clearTimeout(timer);timer=setTimeout(()=>tip.hidden=true,2400)}
 const svg=(fill,key)=>`<svg viewBox="0 0 74 80" width="74" height="80" aria-hidden="true">
 <ellipse cx="38" cy="73" rx="24" ry="3.4" fill="#1c2732" opacity=".10"/>
 <path d="M15 21h44l-5 47q-.5 4-17 4t-17-4z" fill="${fill}"/><path d="M17 27h40l-1 9H18Z" fill="#fff" opacity=".16"/>
 <path d="M17 39q20 3 40 0L55 57q-18 4-36 0Z" fill="#fbf5e4"/>
 <path d="M15 18l2-7q20-5 40 0l2 7" fill="#37443f"/><rect x="11" y="16" width="52" height="7" rx="3" fill="#202d2c"/>
 ${key==='mango'||key==='berry'?'<path fill="#fff2db" d="M16 23H58L57 34Q52 38 46 34T34 36T17 33Z"/>'+(key==='berry'?'<path fill="#d93951" d="M37 43C28 39 25 47 31 54Q37 62 43 54C49 47 46 39 37 43Z"/><path fill="#387346" d="M37 42L33 39L34 42L29 43L34 45L32 48L37 45L42 48L40 45L45 43L40 42L41 39Z"/><path d="M31 48l.4 1M36 48l.4 1M42 48l-.4 1M34 51l.4 1M39 51l-.4 1M37 54v1" stroke="#ffdf9b" stroke-width="1.4" stroke-linecap="round"/>':'<ellipse cx="37" cy="49" rx="7" ry="6" fill="'+fill+'"/><path d="M36 44Q37 39 43 41Q40 45 36 44" fill="#407046"/>'):'<ellipse cx="37" cy="49" rx="4.1" ry="6.1" fill="#85543a" transform="rotate(30 37 49)"/><path d="M40 44q-4 4-6 10" fill="none" stroke="#ffedc8" stroke-width="1.4"/>'}</svg>`;
 function interact(){
  if(station&&held){
   if(!available()||bins.find(c.player.position,held)!==station)return false;
   if(CafeCup145.set(c,null)===false)return false;
   const status=returns[held][1];
   held=null;station=null;last=-Infinity;C.hidden=true;toast(status);return true;
  }
  if(!near||!area(near,c.player.position)||!available())return false;
  return openMenu(near)
 }
 // The building arrival control checks the entrance and active destination.
 // It may overlap a pedestrian interaction such as a nearby bench or stop.
 function openIndoor(id){
  const item=indoor.get(id);
  if(!item||pop.open||!hooks.available()||c.flying||c.leisure.seated||c.interactions.active||c.shuttle.waiting||c.shuttle.riding||c.guide124?.opened||D.querySelector('dialog[open]')||D.hidden)return false;
  return openMenu(item)
 }
 function openMenu(item){
  opened=item;hooks.stop();C.hidden=true;tip.hidden=true;
  if(opened.id==='06'){opened=null;hooks.tryVarsity();return true}
  pop.style.setProperty('--accent',opened.col);pop.style.setProperty('--ink',opened.ink);
  const heading=`<div class="cf-head"><div><small>${opened.branch}</small><h2 id="cafeName145">${opened.name}</h2></div><button type="button" aria-label="닫기" data-exit autofocus><svg viewBox="0 0 24 24" width="20" height="20"><path d="m5 5 14 14M5 19 19 5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg></button></div>`;
  pop.innerHTML=heading+(stores.menus[opened.id]?stores.controls(opened.id,held):`<p>캐릭터가 들고 갈 음료를 골라주세요.</p><div class="cf-drinks">${menus[opened.id].map(key=>`<button type="button" data-drink="${key}" aria-pressed="${key===held}">${svg(drinks[key][1],key)}<b>${drinks[key][0]}</b></button>`).join('')}</div><div class="cf-foot"><span>3NU 안에서만 사용하는 소품이에요.</span>${held?'<button type="button" data-return>'+(stores.foodNames[held]?'내려놓기':'컵 반납')+'</button>':''}</div>`);
  g.ShopLetters145.heading(pop.querySelector('#cafeName145'),opened.name);
  const form=pop.querySelector('.cf-note');
  if(form){
   const room=board??=stores.noteBook(),input=form.querySelector('input');
   input.value=room.readNote();
   const save=value=>{
    const stored=room.writeNote(value);
    pop.close();
    toast(stored?(room.readNote()?'칠판에 한 줄 남겼어요.':'한 줄을 지웠어요.'):'이번 접속 동안만 보여요.');
   };
   form.onsubmit=e=>{e.preventDefault();if(input.value.trim())save(input.value);else input.focus()};
   form.querySelector('[data-erase]').onclick=()=>save('');
  }
  pop.showModal();window.Community107?.metric?.("facility",item.id);return true
 }
 C.onclick=interact;
 pop.addEventListener('click',e=>{
  const n=e.target.closest('button');if(!n){if(e.target===pop){const a=pop.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)pop.close()}return}
  if(n.hasAttribute('data-exit'))return pop.close();
  const key=n.dataset.drink||null;if(!key&&!n.hasAttribute('data-return'))return;
  if(CafeCup145.set(c,key)===false&&key){toast('잠시 후 다시 시도해 주세요.');return}
  const wasFood=!!stores.foodNames[held];
  held=key;pop.close();
  if(!key)toast(wasFood?'소품을 내려놓았어요.':'컵을 반납했어요.');
  else if(!hinted){hinted=true;toast('다 드신 뒤엔 가까운 수거함을 이용해 주세요.')}
  else if(stores.foodNames[key])toast(stores.foodNames[key]+' 받았어요!');
  else toast(drinks[key][0]+' 한 잔을 받았어요.')
 });
 pop.addEventListener('close',()=>{hooks.clear();last=-Infinity;opened=null;D.getElementById('world').focus({preventScroll:true})});
 c.scene.onDisposeObservable.addOnce(()=>{clearTimeout(timer);for(let n of [C,pop,tip])n.remove()});
 return {tick,interact,openIndoor,items,host,navigation:g.ShopNavigation145.create(c,items,build),get action(){return (station||near)&&available()?label():''},get near(){return near?.id},get held(){return held},get busy(){return pop.open},...((location.hostname==='127.0.0.1')?{visit,bins}:{})}
}
g.Cafes145={install,locations};
})(window);
