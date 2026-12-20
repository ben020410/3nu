/* Persistent local community API. Ownership stays in HttpOnly cookies. */
(()=>{'use strict';let csrf='',session=null,playing=false,visitName='',presenceQueue=Promise.resolve();const tab=crypto.randomUUID();
async function timedFetch(url,options={}){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);try{return await fetch(url,{...options,signal:controller.signal})}finally{clearTimeout(timer)}}
async function timedJSON(url,options={}){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);try{const r=await fetch(url,{...options,signal:controller.signal});return{r,data:await r.json()}}finally{clearTimeout(timer)}}
async function connect(force=false){if(force)session=null;if(!session)session=(async()=>{try{const {r,data:s}=await timedJSON('/api/session',{cache:'no-store'});if(!r.ok)throw Error();if(typeof s.csrf!=='string')throw Error();csrf=s.csrf;Drafts113.configure(s.environment);return s}catch{session=null;throw Object.assign(Error('온라인 서버에 연결하지 못했어요. 혼자 탐방은 계속할 수 있고, 글은 연결 후 저장할 수 있어요.'),{uncertain:false})}})();return session}
async function request(url,method='GET',body){await connect();const write=method!=='GET';let r,data;try{({r,data}=await timedJSON(url,{method,cache:'no-store',headers:write?{'Content-Type':'application/json','X-CSRF-Token':csrf}:{},body:write?JSON.stringify(body||{}):undefined}))}catch{throw Object.assign(Error(write?'서버 응답을 확인하지 못했어요. 이미 저장됐을 수 있어요. 같은 내용으로 저장 확인을 누르면 중복 없이 확인합니다.':'서버 연결이 늦거나 끊겼어요. 잠시 후 다시 불러와 주세요.'),{uncertain:write})}if(!r.ok){if(r.status===401)session=null;throw Object.assign(Error(r.status>=500?'서버가 응답하지 못했어요. 저장 여부를 확인하려면 같은 요청으로 다시 시도해 주세요.':data.error||'요청을 처리하지 못했어요.'),{retryAt:data.retryAt,retryAfter:data.retryAfter,status:r.status,uncertain:write&&r.status>=500})}return data}
const tags=window.location?new URLSearchParams(window.location.search).getAll('from'):[];
const cardSource=tags.length===1&&['ig-gate','ig-gate-story'].includes(tags[0]);
const campaign=cardSource||tags.length===1&&['tour-reel','tour-quiz','snu-bear','instagram','youtube','ig-220','ig-301','ig-library'].includes(tags[0])?tags[0]:'untagged';
let firstVisit=true, pendingStart=false, pendingComplete=false;
// Batch with presence. A first mode may be queued just before enter().
const pendingMetrics=new Set();
let metricFlushAt=0;
function metric(kind,value){
 if(kind!=='mode'&&(!playing||document.hidden))return;
 let code;
 if(kind==='mode'&&['tour','free','fresh'].includes(value))code='m:'+value;
 if(kind==='photo')code='p:save';
 if(kind==='building'&&typeof value==='string'&&/^(?:(?:vw|relation)\/|official-)?[0-9-]{1,19}$/.test(value))code='b:'+value;
 if(kind==='facility'&&typeof value==='string'){
  if(/^(?:0[1-9]|1[0-2])$/.test(value))code='f:'+value;
  else{
   const row=window.Student146?.rows?.find(r=>'life-'+r.number+'-'+r.name===value);
   if(!row)return;
   let hash=2166136261;
   for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);
   code='f:'+(row.shop||'x'+(hash>>>0).toString(36));
  }
 }
 if(!code||pendingMetrics.has(code)||pendingMetrics.size>=96)return;
 pendingMetrics.add(code);
 // At most six optional flushes per minute alongside the normal heartbeat.
 if(playing&&!document.hidden&&Date.now()>=metricFlushAt){
  metricFlushAt=Date.now()+10000;
  event('heartbeat');
 }
}
// Send fixed labels through the existing serialized title queue, never the message or image.
function card(action){
 if(cardSource&&!playing&&!document.hidden&&['preview','save','share','walk'].includes(action))event('title',action);
}
// Report only a route that was started by the dedicated title button.
function walkLink(step){
 if(playing&&!document.hidden&&['ig-220','ig-301','ig-library'].includes(campaign)&&['start','arrival'].includes(step))
  event('heartbeat',undefined,campaign+'/'+step);
}
function event(kind,cardAction,walkAction){
 const visible=!document.hidden,name=playing?visitName:undefined;
 const active=visible&&kind!=='leave',inGame=active&&playing;
 const started=inGame&&pendingStart,completed=inGame&&pendingComplete;
 presenceQueue=presenceQueue.catch(()=>{}).then(async()=>{
  try{
   await connect();
   const source=active?(firstVisit?campaign:'untagged'):undefined;
   const tour=started&&pendingStart?'start':completed&&pendingComplete?'complete':undefined;
   const batch=(inGame||kind==='leave')?[...pendingMetrics].slice(0,24):[];
   const metrics=batch.length?batch:undefined;
   const response=await timedFetch('/api/visits',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({tab,kind,visible,name,source,tour,metrics,card:cardAction,walkLink:walkAction}),keepalive:true});
   if(!response.ok)return;
   for(const code of batch)pendingMetrics.delete(code);
   if(active)firstVisit=false;
   if(tour==='start')pendingStart=false;
   if(tour==='complete')pendingComplete=false;
  }catch{}
 });
 return presenceQueue;
}
function tour(step){
 if(!playing)return;
 if(step==='start')pendingStart=true;
 else if(step==='complete')pendingComplete=true;
 else return;
 if(!document.hidden)event('heartbeat');
}
window.Community107={cardSource,card,walkLink,tour,metric,request,connect,async socialToken(){let s=await connect();if(!s.social||s.social.expires<Date.now()+60000)s=await connect(true);return s.social?.token||null},timedFetch,timedJSON,enter(name){visitName=typeof name==='string'?name:'';playing=true;event('enter')},leave(){playing=false;event('leave')},rename(name){visitName=name;if(playing)event('heartbeat')},get playing(){return playing}};
connect().then(()=>event('title')).catch(()=>{});setInterval(()=>{if(playing&&!document.hidden)event('heartbeat')},15000);document.addEventListener('visibilitychange',()=>event(document.hidden?'leave':playing?'enter':'title'));addEventListener('pagehide',()=>event('leave'));
})();
function createGuestbook107(B,scene,player,world,hooks){
 const lawn=hooks.lawn,uv=(u,v)=>({x:lawn.center[0]+lawn.u[0]*u+lawn.v[0]*v,z:lawn.center[1]+lawn.u[1]*u+lawn.v[1]*v});
 const places=[{id:'gate',x:-328,z:810.5,angle:4.19},{id:'lawn',...uv(8,-41.5),angle:-Math.atan2(lawn.u[1],lawn.u[0]),hintY:lawn.base+lawn.rise}];
 const materials={},roots=[],boards=[];
 function mat(name,color){const m=new B.StandardMaterial('guestbook109.'+name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.specularColor.setAll(.08);materials[name]=m;return m}mat('frame','#23374e');mat('paper','#eee9db');mat('wood','#947354');mat('roof','#3e5367');
 const texture=new B.DynamicTexture('guestbook109.sign',{width:1536,height:1024},scene,false),ctx=texture.getContext();ctx.fillStyle='#eee9db';ctx.fillRect(0,0,1536,1024);ctx.fillStyle='#172e49';ctx.fillRect(0,0,1536,310);ctx.fillStyle='#ffffff';ctx.textAlign='center';ctx.font='bold 210px sans-serif';ctx.fillText('방명록',768,234);ctx.fillStyle='#4f5d65';ctx.font='42px sans-serif';ctx.fillText('캠퍼스에서의 이야기를 남겨주세요',768,400);
 // Blank colored notes communicate the purpose without inventing visitors or posts.
 const notes=['#dec99f','#b8d0c5','#b7cbd5','#d9b8ae','#d4c8df','#d4d8bb'];for(let i=0;i<6;i++){const x=122+i%3*450,y=475+Math.floor(i/3)*240;ctx.save();ctx.translate(x+175,y+85);ctx.rotate((i%2?1:-1)*.045);ctx.fillStyle=notes[i];ctx.fillRect(-175,-85,350,170);ctx.fillStyle='#8e9c9a';ctx.beginPath();ctx.arc(0,-70,6,0,Math.PI*2);ctx.fill();ctx.restore();}texture.update();materials.paper.diffuseTexture=texture;
 const unit=B.MeshBuilder.CreateBox('guestbook109.template',{size:1},scene);unit.setEnabled(false);unit.isPickable=false;unit.metadata={renderProxy99:true};
 function box(root,name,w,h,d,x,y,z,material){const m=unit.clone('guestbook109.'+root.metadata.id+'.'+name);m.parent=root;m.scaling.set(w,h,d);m.position.set(x,y,z);m.material=materials[material];m.isPickable=false;m.checkCollisions=false;m.metadata={renderGroup99:'guestbook109-'+root.metadata.id,guestbook109:true};m.setEnabled(true);return m}
 function toWorld(p,x,z){return{x:p.x+Math.cos(p.angle)*x+Math.sin(p.angle)*z,z:p.z-Math.sin(p.angle)*x+Math.cos(p.angle)*z}}
 for(const place of places){place.y=world.floorAt(place.x,place.z,place.hintY);const root=new B.TransformNode('guestbook109-'+place.id,scene);root.metadata={id:place.id};root.position.set(place.x,place.y,place.z);root.rotation.y=place.angle;roots.push(root);
 for(const x of[-1.96,1.96])box(root,'post',.18,2.9,.18,x,1.45,0,'frame');box(root,'frame',4.4,2.05,.22,0,1.72,0,'frame');box(root,'board',4.12,1.82,.025,0,1.72,-.126,'paper');box(root,'shelf',4.45,.09,.48,0,.68,-.2,'wood');box(root,'roof',4.65,.14,.85,0,2.94,-.08,'roof');
 const bench=toWorld(place,3.55,-1.15),benchY=world.floorAt(bench.x,bench.z,place.y)-place.y;box(root,'bench-seat',2.05,.12,.6,3.55,benchY+.48,-1.15,'wood');box(root,'bench-back',2.05,.45,.1,3.55,benchY+.84,-.86,'wood');for(const x of[2.8,4.3])box(root,'bench-leg',.12,.45,.44,x,benchY+.225,-1.15,'frame');
 const blockers=[{x:0,z:0,w:2.2,d:.28,top:2.85},{x:3.55,z:-1.15,w:1.03,d:.33,top:benchY+1.1}];world.registerLocalBlocker('guestbook109-'+place.id,(x,z,r,feet)=>{if(feet<place.y-.3)return false;const dx=x-place.x,dz=z-place.z,lx=Math.cos(place.angle)*dx-Math.sin(place.angle)*dz,lz=Math.sin(place.angle)*dx+Math.cos(place.angle)*dz;return blockers.some(q=>feet<place.y+q.top&&Math.abs(lx-q.x)<q.w+r&&Math.abs(lz-q.z)<q.d+r)});
 place.approach=toWorld(place,0,-2.5);place.approach.y=world.floorAt(place.approach.x,place.approach.z,place.y);place.front=toWorld(place,0,-1);boards.push({place,root,bench:{...bench,y:benchY+place.y},blockers});}
 // Reuse the existing paved perimeter/forecourt; do not overlay a second floor.
 const place=places[0],root=roots[0];
 const discovery=document.createElement('div');discovery.id='guestDiscovery109';discovery.hidden=true;document.body.append(discovery);let discovered=false;try{discovered=localStorage.getItem('3nu.guestbookDiscovery109')==='1'}catch{}let discoveryAt=0;
 const prompt=document.createElement('button');prompt.id='guestPrompt107';prompt.type='button';prompt.textContent='F 방명록 열기';prompt.hidden=true;document.body.append(prompt);
 const d=document.createElement('dialog');d.id='guestDialog107';d.className='community107';d.setAttribute('aria-label','방명록');d.innerHTML='<header class="communityTop"><img src="assets/title105/logo.webp" alt="3NU"><button data-close aria-label="방명록 닫기" data-centered-icon><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div class="communityHeading"><div><h2>방명록</h2><p>캠퍼스를 둘러본 소감을 남겨주세요.</p></div><button class="primary" data-write>글 남기기</button></div><div class="communityTabs"><button data-mode="all" class="selected">전체 글</button><button data-mode="mine">내 글</button></div><div class="communityBody" data-list></div><form class="communityForm" hidden><div class="identity"><img data-avatar alt=""><label for="guestName125">닉네임<input id="guestName125" data-name maxlength="16" autocomplete="off" placeholder="글에 표시할 이름" required></label></div><label for="guestText107">내용</label><textarea id="guestText107" maxlength="600" rows="6" placeholder="캠퍼스에서 남기고 싶은 이야기" required></textarea><div class="count"><span data-count>0</span> / 300</div><p class="notice">개인정보나 외부 링크는 남기지 마세요. 브라우저 데이터를 지우면 내 글을 직접 수정할 수 없어요. 이 경우 글의 신고 → 삭제 요청을 이용해 주세요.</p><p class="notice" data-draft-note></p><div class="formButtons"><button type="button" data-cancel>목록으로</button><button type="button" data-discard>초안 삭제</button><button class="primary" data-save>등록하기</button></div></form><div class="communityMessage" role="status" aria-live="polite"></div><div class="communityFooter"><small>최신순</small><button data-more hidden>더 보기</button></div>';document.body.append(d);
 const $=s=>d.querySelector(s),list=$('[data-list]'),form=$('form'),area=$('textarea'),message=$('.communityMessage'),more=$('[data-more]');let nearby=false,nearest=null,lastUpdate=0,mode='all',next=null,editing=null,record=null,slot='',draftScope='',saving=false,writeTurn=0,loadId=0,countdown=null,retryAt=0;
 const element=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 function status(s){message.textContent=s}function stopTimer(){clearInterval(countdown);countdown=null;retryAt=0}function failed(e){status(e.message||'연결하지 못했어요. 작성한 내용은 그대로 유지됩니다.');if(e.retryAfter){retryAt=Date.now()+e.retryAfter*1000;clearInterval(countdown);countdown=setInterval(()=>{const left=Math.max(0,Math.ceil((retryAt-Date.now())/1000));status(left?`${e.message} ${left}초 후 다시 시도할 수 있어요.`:'다시 시도할 수 있어요.');if(!left)stopTimer()},1000)}}
 function button(text,fn){const b=element('button',text);b.type='button';b.onclick=fn;return b}
 function guestPortrait(img,kind){
  const avatar=CharacterStyle125.kinds.includes(kind)?kind:'rio';
  img.src='assets/title125/'+encodeURIComponent(avatar)+'.webp?v=141';
  img.alt={cat:'고양이',baekhak:'백학',rio:'오리',sol:'솔이'}[avatar]||'';
 }
 function entry(p){const row=element('article',undefined,'communityEntry'),avatar=element('img');guestPortrait(avatar,p.character);const body=element('div'),head=element('div',undefined,'entryHead');head.append(element('strong',p.name+(p.mine?' · 내 글':'')),element('small',new Date(p.created).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})));body.append(head,element('p',p.status==='deleted'?'삭제한 글':p.body),element('small','글 #'+p.id+(p.status==='hidden'?' · 관리자 숨김':'')));const actions=element('div',undefined,'entryActions');if(p.mine&&p.status!=='deleted'){actions.append(button('수정',()=>write(p)),button('삭제',async()=>{if(!confirm('이 글을 삭제할까요? 삭제 후 되돌릴 수 없어요.'))return;try{await Community107.request('/api/posts/'+p.id,'DELETE');await load();status('글을 삭제했어요.')}catch(e){failed(e)}}))}if(!p.mine&&p.status==='visible')actions.append(button('신고',()=>report(p,actions)));body.append(actions);row.append(avatar,body);return row}
 function report(p,actions){actions.replaceChildren();const select=element('select');select.setAttribute('aria-label','신고 사유');for(const reason of['도배','부적절한 내용','삭제 요청','기타']){const option=element('option',reason);option.value=reason;select.append(option)}actions.append(select,button('신고 보내기',async()=>{try{await Community107.request('/api/posts/'+p.id+'/report','POST',{reason:select.value});actions.replaceChildren(element('small','신고를 접수했어요. 관리자가 확인합니다.'))}catch(e){failed(e)}}),button('취소',()=>load()))}
 async function load(append=false){const id=++loadId;status('글을 불러오는 중…');try{const r=await Community107.request('/api/posts?mine='+(mode==='mine'?1:0)+(append&&next?'&before='+next:''));if(id!==loadId||!d.open)return;if(!append)list.replaceChildren();r.posts.forEach(p=>list.append(entry(p)));if(!list.children.length)list.append(element('p',mode==='mine'?'이 브라우저에서 작성한 글이 없습니다.':'아직 등록된 글이 없어요. 첫 이야기를 남겨주세요.','empty'));next=r.next;more.hidden=!next;status('')}catch(e){if(id===loadId)failed(e)}}
 function listView(){writeTurn++;form.hidden=true;list.hidden=false;$('.communityTabs').hidden=false;$('[data-write]').hidden=false;$('.communityFooter').hidden=false;editing=null;stopTimer();load()}
 function draftUI(){area.readOnly=saving||!!record?.pending;$('[data-save]').disabled=saving;$('[data-discard]').disabled=saving;$('[data-cancel]').disabled=saving;$('[data-save]').textContent=record?.pending?'저장 확인':editing?'수정 저장':'등록하기';$('[data-draft-note]').textContent=Drafts113.message();$('[data-count]').textContent=[...area.value].length}
 async function write(post=null){if(saving)return;const turn=++writeTurn;try{await Community107.connect()}catch{}if(turn!==writeTurn||!d.open)return;editing=post;slot=post?'guest:edit:'+post.id:'guest:new';draftScope=Drafts113.scope;record=Drafts113.get(slot)||Drafts113.fresh(post?.body||'');area.value=record.body;$('[data-name]').value=hooks.profile().nickname||post?.name||'';guestPortrait($('[data-avatar]'),post?.character||hooks.profile().character);list.hidden=true;form.hidden=false;$('.communityTabs').hidden=true;$('[data-write]').hidden=true;$('.communityFooter').hidden=true;draftUI();status(record.pending?'이전 저장 응답을 확인하지 못했어요. 저장 확인으로 중복 없이 확인해 주세요.':'');area.focus()}
 area.oninput=()=>{if(saving||record?.pending)return;record=Drafts113.put(slot,Drafts113.fresh(area.value));draftUI()};
 form.onsubmit=async e=>{e.preventDefault();if(saving||retryAt>Date.now()||!record)return;const name=$('[data-name]'),nameError=PlayerState.validate(name.value);if(nameError){status(nameError);name.focus();return}const body=area.value;if(!body.trim()||[...body].length>300){status('내용은 1~300자로 작성해 주세요.');return}if(Date.now()-record.created>=86400000){status('초안 보관 시간이 지났어요. 내용을 복사한 뒤 다시 열어 주세요.');return}const requestSlot=slot,requestScope=draftScope,postId=editing?.id;let payload;saving=true;draftUI();try{await Community107.connect();if(Drafts113.scope!==requestScope)throw Error('연결한 환경이 달라졌어요. 내용을 복사한 뒤 글쓰기를 다시 열어 주세요.');hooks.setNickname(name.value);const p=hooks.profile();payload={...(record.payload||{key:record.key,body}),name:p.nickname,character:p.character};record=Drafts113.put(requestSlot,{...record,pending:true,payload:{key:payload.key,body:payload.body}});draftUI();await Community107.request('/api/posts'+(postId?'/'+postId:''),postId?'PUT':'POST',payload);Drafts113.clear(requestSlot,record.key);area.value='';listView();status('저장했어요.')}catch(e){if(!e.uncertain&&Drafts113.scope===requestScope){record=Drafts113.put(requestSlot,{...record,pending:false})}failed(e)}finally{saving=false;draftUI()}};
 $('[data-discard]').onclick=()=>{if(saving)return;if(!confirm(record?.pending?'이미 저장됐을 수 있어요. 브라우저의 초안만 삭제할까요?':'이 초안을 삭제할까요?'))return;Drafts113.clear(slot,record?.key);record=Drafts113.fresh();area.value='';draftUI();status('초안을 삭제했어요.')};
 $('[data-close]').onclick=()=>d.close();$('[data-cancel]').onclick=listView;$('[data-write]').onclick=()=>write();more.onclick=()=>load(true);d.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;d.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('selected',x===b));load()});
 d.addEventListener('close',()=>{loadId++;writeTurn++;stopTimer();hooks.clear();document.getElementById('world').focus()});d.addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.target.matches('input,textarea,[contenteditable=true]'))e.preventDefault();e.stopPropagation()});
 function interact(){if(!nearest||!eligible(nearest)||d.open)return false;discovery.hidden=true;discovered=true;try{localStorage.setItem('3nu.guestbookDiscovery109','1')}catch{}hooks.stop();d.showModal();prompt.hidden=true;listView();return true}prompt.onclick=interact;
 function eligible(p){const s=hooks.state();if(!s.playing||s.paused||s.airborne||s.seated)return false;const dx=player.position.x-p.x,dz=player.position.z-p.z,front=Math.sin(p.angle)*dx+Math.cos(p.angle)*dz;return Math.hypot(dx,dz)<4.4&&Math.abs(player.position.y-.95-p.y)<.8&&front<-.35;}
 return{place,root,places,boards,interact,get busy(){return d.open},get nearby(){return nearby},get nearest(){return nearest?.id||null},close(){if(d.open)d.close()},update(now){if(now-lastUpdate<150)return;lastUpdate=now;nearest=places.filter(eligible).sort((a,b)=>Math.hypot(player.position.x-a.x,player.position.z-a.z)-Math.hypot(player.position.x-b.x,player.position.z-b.z))[0]||null;nearby=!!nearest;prompt.hidden=!nearby||d.open;
 const st=hooks.state();discovery.hidden=true;if(!discovered&&st.playing&&!st.paused&&!st.airborne&&!st.seated&&!d.open){const p=places[0],cam=scene.activeCamera;if(Math.hypot(player.position.x-p.x,player.position.z-p.z)<55&&cam){const q=B.Vector3.Project(new B.Vector3(p.x,p.y+3.45,p.z),B.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(scene.getEngine().getRenderWidth(),scene.getEngine().getRenderHeight())),r=scene.getEngine().getRenderingCanvas().getBoundingClientRect(),x=q.x/scene.getEngine().getRenderWidth()*r.width,y=q.y/scene.getEngine().getRenderHeight()*r.height;const touch=matchMedia('(pointer:coarse)').matches;const hud=document.querySelector(touch?'#mobile108 .m108Guide':'#navigationHud')?.getBoundingClientRect(),tools=document.querySelector(touch?'#mobile108 .m108Tools':'#controls97')?.getBoundingClientRect();const clear=[hud,tools].every(h=>!h||x+95<h.left||x-95>h.right||y+30<h.top||y-25>h.bottom);if(q.z>0&&q.z<1&&x>100&&x<r.width-100&&y>80&&y<r.height-150&&clear){discovery.textContent=touch?'방명록 · 가까이에서 눌러 열기':'방명록 · F로 열기';discovery.style.left=x+'px';discovery.style.top=y+'px';discovery.hidden=false;discoveryAt||=now;if(now-discoveryAt>9000){discovered=true;discovery.hidden=true;try{localStorage.setItem('3nu.guestbookDiscovery109','1')}catch{}}}}}}
 };
}
