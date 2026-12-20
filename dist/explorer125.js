/* BUILD125 approved campus-update-preview. Live controllers supply all navigation and character state. */
function createExplorer125(B,engine,hooks){
 const root=document.createElement('div');root.id='nu-next';root.hidden=true;root.innerHTML='<section class="game" data-panel="none" aria-label="캠퍼스 탐방 도구">'+"<header class=\"gamehead\">\n        <img class=\"brand\" alt=\"3NU\" draggable=\"false\">\n        <button type=\"button\" class=\"location\" aria-controls=\"navigationHud\" aria-expanded=\"false\" aria-labelledby=\"currentPlace125 mapLabel125\"><i data-lucide=\"map-pin\" aria-hidden=\"true\"></i><span class=\"location-overline\">현재 위치</span><strong id=\"currentPlace125\" class=\"current-place\">정문</strong><span id=\"mapLabel125\" hidden>미니맵</span></button>\n      </header>\n      <div class=\"route-status\" hidden aria-live=\"polite\"><div class=\"route-main\"><span class=\"route-icon\"><i data-lucide=\"navigation\" aria-hidden=\"true\"></i></span><div><span class=\"route-eyebrow\">자동 이동 중</span><strong class=\"route-name\">중앙도서관</strong></div><button type=\"button\" class=\"route-stop cursor-interaction\">멈추기</button></div><div class=\"route-track\"><div class=\"route-progress\"></div></div></div>\n      <div class=\"arrival\" hidden aria-live=\"polite\"><span class=\"arrival-check\"><i data-lucide=\"check\" aria-hidden=\"true\"></i></span><div><small>도착했어요</small><strong class=\"arrival-name\">중앙도서관</strong></div><button type=\"button\" class=\"arrival-close cursor-interaction\" aria-label=\"도착 안내 닫기\"><i data-lucide=\"x\" aria-hidden=\"true\"></i></button></div>\n      <div id=\"explorerPlaces125\" class=\"place-sheet product-sheet\" role=\"region\" aria-label=\"장소 선택\">\n        <header class=\"sheet-head\"><h2>장소</h2><button type=\"button\" class=\"close-sheet cursor-interaction\" aria-label=\"장소 선택 닫기\"><i data-lucide=\"x\" aria-hidden=\"true\"></i></button></header>\n        <div class=\"place-list\">\n          <label class=\"search-box\"><i data-lucide=\"search\" aria-hidden=\"true\"></i><input type=\"search\" placeholder=\"건물명, 매장명 또는 동 번호\" aria-label=\"장소 검색\" autocomplete=\"off\"></label>\n          <div class=\"place-topline\"><h3>주요 장소</h3><button type=\"button\" class=\"map-toggle cursor-interaction\"><i data-lucide=\"map\" aria-hidden=\"true\"></i><span>전체 지도</span></button></div>\n          <div class=\"place-grid\"></div><div class=\"search-results125\" hidden></div>\n          <div class=\"empty-search\" hidden>찾는 장소가 없어요.</div>\n        </div>\n        <div class=\"place-detail\" hidden>\n          <button type=\"button\" class=\"detail-back cursor-interaction\"><i data-lucide=\"arrow-left\" aria-hidden=\"true\"></i>다른 장소</button>\n          <img class=\"detail-photo\" alt=\"선택한 장소의 게임 화면\">\n          <div class=\"detail-info\"><div><span class=\"detail-kicker\">도서관</span><h3 class=\"detail-name\">중앙도서관</h3></div><span class=\"detail-number\">62·62-1동</span></div>\n          <p class=\"detail-copy\">본관과 관정관 앞에서 캠퍼스를 둘러보세요.</p>\n          <button type=\"button\" class=\"go-button main-action cursor-interaction\"><i data-lucide=\"navigation\" aria-hidden=\"true\"></i>자동으로 가기<i data-lucide=\"arrow-right\" aria-hidden=\"true\"></i></button>\n          <span class=\"go-note\">이동 중에도 주변을 둘러볼 수 있어요.</span>\n        </div>\n      </div>\n      <section class=\"wardrobe product-sheet\" hidden aria-label=\"내 캐릭터 꾸미기\">\n        <header class=\"sheet-head\"><div><h2>내 캐릭터</h2></div><button type=\"button\" class=\"close-sheet cursor-interaction\" aria-label=\"꾸미기 닫기\"><i data-lucide=\"x\" aria-hidden=\"true\"></i></button></header>\n        <div class=\"wardrobe-main\">\n          <div class=\"avatar-stage\"><span class=\"avatar-type\"></span><div class=\"preview-avatar\"><canvas aria-label=\"실제 3D 캐릭터 착용 미리보기\"></canvas></div><div class=\"avatar-ground\"></div><span class=\"avatar-state\">기본 자세</span><div class=\"pose-picker\" aria-label=\"동작 미리보기\"><button type=\"button\" data-pose=\"idle\" class=\"cursor-interaction\" aria-pressed=\"true\">기본</button><button type=\"button\" data-pose=\"greet\" class=\"cursor-interaction\" aria-pressed=\"false\">인사</button><button type=\"button\" data-pose=\"move\" class=\"cursor-interaction\" aria-pressed=\"false\">이동</button></div></div>\n          <div class=\"wardrobe-editor\"><div class=\"wardrobe-tabs\" role=\"tablist\" aria-label=\"꾸미기 항목\"><button type=\"button\" role=\"tab\" data-edit=\"species\" aria-selected=\"false\" class=\"cursor-interaction\">캐릭터</button><button type=\"button\" role=\"tab\" data-edit=\"wear\" aria-selected=\"true\" class=\"cursor-interaction\">의상</button><button type=\"button\" role=\"tab\" data-edit=\"color\" aria-selected=\"false\" class=\"cursor-interaction\">소품</button></div>\n            <div class=\"editor-content\"></div>\n            <div class=\"saved-style\"><i data-lucide=\"check\" aria-hidden=\"true\"></i><span>이 브라우저에 스타일 저장</span></div>\n          </div>\n        </div>\n        <footer class=\"wardrobe-foot\"><span>선택한 모습으로 탐방해요.</span><button type=\"button\" class=\"apply-look main-action cursor-interaction\">이 모습으로 적용<i data-lucide=\"check\" aria-hidden=\"true\"></i></button></footer>\n      </section>\n      <section class=\"photo-mode\" hidden aria-label=\"사진 촬영\"><header><button type=\"button\" class=\"photo-back cursor-interaction\"><i data-lucide=\"arrow-left\" aria-hidden=\"true\"></i>돌아가기</button><span>사진</span><button type=\"button\" class=\"photo-frame cursor-interaction\" aria-pressed=\"false\">프레임</button></header><div class=\"photo-corner tl\"></div><div class=\"photo-corner tr\"></div><div class=\"photo-corner bl\"></div><div class=\"photo-corner br\"></div><button type=\"button\" class=\"shutter cursor-interaction\" aria-label=\"사진 찍기\"><i data-lucide=\"camera\" aria-hidden=\"true\"></i></button></section>\n      <section class=\"help-sheet\" hidden aria-label=\"전체 화면 조작법\"><header class=\"guide-head\"><span>조작법 <b class=\"guide-count\">1 / 3</b></span><button type=\"button\" class=\"close-sheet cursor-interaction\" aria-label=\"조작법 닫기\"><i data-lucide=\"x\" aria-hidden=\"true\"></i></button></header><div class=\"guide-body\"></div><footer class=\"guide-footer\"><div class=\"guide-paging\"><button type=\"button\" class=\"guide-prev cursor-interaction\" aria-label=\"이전 안내\"><i data-lucide=\"chevron-left\" aria-hidden=\"true\"></i></button><span class=\"guide-dots\"></span><button type=\"button\" class=\"guide-next cursor-interaction\">다음<i data-lucide=\"chevron-right\" aria-hidden=\"true\"></i></button></div><small>화면을 눌러도 다음 안내로 넘어가요.</small></footer></section>\n      <nav class=\"dock\" aria-label=\"탐방 도구\"></nav>\n      <div class=\"toast\" role=\"status\" hidden></div>"+'</section>';document.body.append(root);document.body.classList.add('explorer125');
 const game=root.firstElementChild,q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)],$=id=>document.getElementById(id),asset=k=>'assets/explorer125/'+k+'.webp?v=126',colors=CharacterStyle125.colors,kinds=[...document.querySelectorAll('#startForm input[name=avatar]')].map(input=>({id:input.value,name:input.closest('label').querySelector('strong').textContent,animal:input.dataset.animal,poster:input.closest('label').querySelector('img[data-settings-src]').dataset.settingsSrc}));
 // Lucide 1.8.0 approved-reference icons; license in assets/explorer125/LUCIDE-LICENSE.txt.
 const iconMarkup={"x":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","check":"<path d=\"M20 6 9 17l-5-5\"/>","arrow-left":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","arrow-right":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","arrow-up":"<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>","arrow-down":"<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>","chevron-right":"<path d=\"m9 18 6-6-6-6\"/>","chevron-left":"<path d=\"m15 18-6-6 6-6\"/>","navigation":"<polygon points=\"3 11 22 2 13 21 11 13 3 11\"/>","focus":"<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>","search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","map":"<path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/>","map-pin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","shirt":"<path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z\"/>","camera":"<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>","circle-help":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","circle-slash":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"9\" x2=\"15\" y1=\"15\" y2=\"9\"/>","settings-2":"<path d=\"M14 17H5\"/><path d=\"M19 7h-9\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>","move":"<path d=\"M12 2v20\"/><path d=\"m15 19-3 3-3-3\"/><path d=\"m19 9 3 3-3 3\"/><path d=\"M2 12h20\"/><path d=\"m5 9-3 3 3 3\"/><path d=\"m9 5 3-3 3 3\"/>","mouse":"<rect x=\"5\" y=\"2\" width=\"14\" height=\"20\" rx=\"7\"/><path d=\"M12 6v4\"/>"};
 iconMarkup.camera='<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.1"/>';
 const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconMarkup[n]||iconMarkup['circle-help'])+'</svg>';
 function icons(){qa('[data-lucide]').forEach(el=>el.outerHTML=svg(el.dataset.lucide))}
 const featured=[{id:'gate',name:'정문',kind:'관악캠퍼스 입구',num:'',note:'캠퍼스의 시작',copy:'정문 조형물과 캠퍼스 진입로를 둘러보세요.'},{id:'lawn',name:'잔디광장',kind:'중앙광장',num:'',note:'빈백 · 스누베어',copy:'잔디광장의 빈백에 앉거나 스누베어 앞에서 사진을 찍어보세요.'},{id:'library',name:'중앙도서관',kind:'도서관',num:'62·62-1동',note:'본관 · 관정관',copy:'본관과 관정관 앞에서 캠퍼스를 둘러보세요.'},{id:'engineering',name:'제1공학관',kind:'공과대학',num:'301동',note:'공과대학 · 301동',copy:'301동 제1공학관 입구까지 안내해요.'}];
 let panel='none',selected=null,edit='wear',look=null,preview=null,page=0,guideLength=0,attempted=false,lastFocus=null,last=0,lastRouteId=null,initialDistance=0,toastTimer=null,helpStart=null,photoFrame=false;
 q('.brand').src='assets/title105/logo.webp';q('.place-sheet').hidden=true;icons();
 const dock=q('.dock');
 const soundButton=document.createElement('button');
 soundButton.id='musicToggle127';soundButton.type='button';soundButton.hidden=true;
 soundButton.setAttribute('aria-label','배경음악');soundButton.setAttribute('aria-pressed','true');
 soundButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><g class="sound-on"><path d="M15.5 8.5a5 5 0 0 1 0 7m2.5-9.5a8.5 8.5 0 0 1 0 12"/></g><path class="sound-off" d="m16 9 5 6m0-6-5 6"/></svg>';
 game.append(soundButton);
 const tools = [
  ['places','장소','map-pin'], ['flight','날기','arrow-up'],
  ['photo','사진','camera'], ['chat','채팅','message'],
  ['settings','더보기','settings-2']
 ];
 iconMarkup.message='<path d="M21 11.5a8.5 8.5 0 0 1-8.7 8.4 10.3 10.3 0 0 1-3.8-.7L4 20.5l1.3-4.1A8.1 8.1 0 0 1 3.5 11.5a8.7 8.7 0 0 1 17.5 0Z"/><path d="M8.8 11.5h.1m3 0h.1m3 0h.1"/>';
 const panelTools=new Set(['places','photo']);
 for(const [id,label,icon] of tools){
  const button=document.createElement('button');
  button.type='button';button.dataset.tool=id;
  if(panelTools.has(id)){button.dataset.open=id;button.setAttribute('aria-expanded','false')}
  button.innerHTML=svg(icon)+'<span>'+label+'</span>';
  dock.append(button);
 }
 const tool=id=>dock.querySelector('[data-tool="'+id+'"]');
 tool('places').setAttribute('aria-controls','explorerPlaces125');
 tool('flight').className='flight-toggle125';
 tool('flight').setAttribute('aria-keyshortcuts','G');
 tool('settings').setAttribute('aria-keyshortcuts','P');
 tool('chat').className='chat-open127';
 tool('chat').setAttribute('aria-label','주변 채팅');
 tool('chat').setAttribute('aria-keyshortcuts','Enter');
 tool('chat').onclick=()=>{close();window.CampusSocial127?.openChat()};
 const connectionBadge=$('multiplayer106');
 function fitConnectionBadge(active){
  if(!connectionBadge)return;
  const host=active&&connectionBadge.dataset.state==='connected'?$('settings'):document.body;
  if(connectionBadge.parentElement!==host)host.append(connectionBadge);
 }
 function text(sel,value){const el=q(sel);if(el.textContent!==value)el.textContent=value}
 function toast(value,duration=2700){clearTimeout(toastTimer);text('.toast',value);q('.toast').hidden=false;toastTimer=setTimeout(()=>q('.toast').hidden=true,duration)}
 const touchInput=matchMedia('(pointer:coarse)');
 let freshMode=false;
 const pin=document.createElement('button');
 pin.type='button';pin.className='pin146';pin.hidden=true;pin.textContent='새내기 안내';
 game.append(pin);
 const placeSheet=q('.place-sheet');
 function restoreGuide(){
  const idle=freshMode&&panel==='none'&&hooks.state().playing;
  const full=idle&&game.dataset.device==='pc'&&innerWidth>=680;
  pin.hidden=!idle||full;
  game.classList.toggle('guidePinned146',full);
  if(panel==='none')placeSheet.hidden=!full;
  if(full){
   q('.place-list').hidden=false;q('.place-detail').hidden=true;
   life146.fresh();
  }
 }
 function layout(){const coarse=touchInput.matches;game.dataset.input=coarse?'touch':'pointer';game.dataset.device=coarse&&innerWidth>innerHeight?'landscape':innerWidth<=600?'portrait':coarse||innerHeight<500?'landscape':'pc';if(panel==='help')drawGuide();restoreGuide()}
 // One local choice for this scene. No account or network state.
 const banner=hooks.gateBanner;
 const quick=document.createElement('button');
 quick.type='button';quick.className='plaza153';quick.hidden=true;
 quick.innerHTML=svg('camera')+'정문 사진 · 현수막';
 const gatePanel=document.createElement('section');
 gatePanel.className='banner153';gatePanel.hidden=true;
 gatePanel.setAttribute('aria-label','정문 기념사진');
 gatePanel.innerHTML='<div class="sheet-head"><h2>정문 기념사진</h2><button type="button" aria-label="닫기" class="close-sheet">'+svg('x')+'</button></div>'+
  '<canvas width="680" height="320" role="img"></canvas>'+
  '<div class="bannerChoices153" role="group" aria-label="현수막 바꾸기"></div>'+
  '<div class="bannerMsg153" aria-live="polite"></div>'+
  '<button type="button" class="shoot153">'+svg('camera')+'기념사진 찍기</button>';
 game.append(quick,gatePanel);
 const choices=gatePanel.querySelector('.bannerChoices153');
 function renderBanner(){
  banner.preview(gatePanel.querySelector('canvas'));
  for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.flag===banner.id));
  gatePanel.querySelector('.bannerMsg153').textContent=banner.options.find(([id])=>id===banner.id)[2]||'현수막 없이 촬영해요';
 }
 for(const [id,label] of banner.options){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.flag=id;
  b.onclick=()=>{banner.set(id);renderBanner()};
  choices.append(b);
 }
 let fromGuide153=false;
 function openGate(){
  if(!hooks.canGatePortrait())return false;
  fromGuide153=panel==='places';
  open('banner');quick.hidden=true;
  renderBanner();choices.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  return true;
 }
 quick.onclick=()=>{if(!openGate())toast('정문 광장에 서서 다시 눌러 주세요.')};
 gatePanel.querySelector('.close-sheet').onclick=()=>close(true);
 gatePanel.querySelector('.shoot153').onclick=()=>{
  close();hooks.gatePortrait();
 };

 const panels={banner:'.banner153',places:'.place-sheet',wardrobe:'.wardrobe',help:'.help-sheet',photo:'.photo-mode'};
 function setPanel(value){
  panel=value;game.dataset.panel=value;pin.hidden=true;game.classList.remove('guidePinned146');
  for(const [name,selector] of Object.entries(panels))q(selector).hidden=name!==value;
  for(const trigger of qa('.dock [data-open]'))trigger.setAttribute('aria-expanded',String(trigger.dataset.open===value));
  document.body.classList.toggle('panel125-open',value!=='none');
  document.body.classList.toggle('photo125-open',value==='photo');
  document.body.classList.toggle('help125-open',value==='help');
 }
 const guideSeenKey = '3nu.guide125.presented.v1';
 let settingsOrigin=null;
 function close(back=false){
  const was=panel;
  if(was==='none')return;
  preview?.close();preview=null;hooks.clear();setPanel('none');
  if(back&&was==='banner'&&fromGuide153){life146.openFresh();q('.gate146').focus({preventScroll:true});return}
  const shortcut=settingsOrigin;settingsOrigin=null;
  if(back&&shortcut){lastFocus=null;hooks.settings();shortcut.focus({preventScroll:true});return}
  const target=lastFocus?.isConnected&&lastFocus.getClientRects().length?lastFocus:$('world');
  if(hooks.state().playing)target.focus({preventScroll:true});
  lastFocus=null;restoreGuide();
 }
 function open(value,tryOn){
  if(!panels[value]||!hooks.state().playing)return;
  const trigger=tool(value);
  if(panel==='none')lastFocus=trigger||$('world');
  preview?.close();preview=null;hooks.clear();setPanel(value);q('.toast').hidden=true;
  if(value==='places'){q('.place-list').hidden=false;q('.place-detail').hidden=true;q('.place-list').scrollTop=0;drawPlaces();q('.place-sheet .close-sheet').focus({preventScroll:true})}
  if(value==='wardrobe'){
   look={...hooks.style()};regularDraft=null;edit='species';
   if(tryOn==='varsity'&&look.kind!=='sol'){look.wear='varsity';edit='wear'}
   preview=createStylePreview125(B,engine,q('.preview-avatar canvas'));preview.open(look);
   drawAvatar();drawEditor();q('.wardrobe .close-sheet').focus({preventScroll:true});
  }
  if(value==='help'){
   hooks.pause();page=0;attempted=true;drawGuide();
   // Entry can precede the next HUD frame. Expose the overlay before focusing its close button.
   root.hidden=false;q('.help-sheet .close-sheet').focus({preventScroll:true});
   try{localStorage.setItem(guideSeenKey,'true')}catch{}
  }
  if(value==='photo'){hooks.pause();q('.shutter').focus({preventScroll:true})}
 }
 const shopsButton=document.createElement('button');
 shopsButton.type='button';shopsButton.className='shop-list145 cursor-interaction';
 shopsButton.textContent='편의시설';shopsButton.setAttribute('aria-label','편의시설 모두 보기');
 q('.map-toggle').before(shopsButton);
 shopsButton.onclick=()=>{const field=q('.search-box input');field.value=field.value==='편의시설'?'':'편의시설';field.blur();drawPlaces()};
 pin.onclick=()=>life146.openFresh();
 placeSheet.addEventListener('focusin',e=>{
  if(game.classList.contains('guidePinned146')&&e.target.matches('.search-box input'))setPanel('places');
 });
 placeSheet.addEventListener('click',e=>{
  if(!game.classList.contains('guidePinned146'))return;
  if(e.target.closest('.close-sheet')){
   freshMode=false;restoreGuide();$('world').focus({preventScroll:true});return;
  }
  if(e.target.closest('button:not(.study146)'))setPanel('places');
 },true);
 const life146=Student146.mount(q,drawPlaces,open,detail,{...hooks,notice146:toast,
  tryGatePortrait:openGate
 });
 // Safari can pan the visual viewport while the layout itself stays tall.
 // Keep the search box and its first result within the visible part of the game.
 const search152=q('.search-box input');
 function fitSearch152(){
  const v=window.visualViewport;
  if(v&&document.activeElement===search152&&innerHeight-v.height>95){
   placeSheet.style.setProperty('--top152',Math.max(0,v.offsetTop)+'px');
   placeSheet.style.setProperty('--vh152',v.height+'px');
   placeSheet.classList.add('keyboard152');
  }else placeSheet.classList.remove('keyboard152');
 }
 search152.addEventListener('focus',fitSearch152);
 search152.addEventListener('blur',()=>placeSheet.classList.remove('keyboard152'));
 for(const type of ['resize','scroll'])window.visualViewport?.addEventListener(type,fitSearch152);
 const routeUi152=Navigation52.mount152(q,hooks);
 function drawPlaces(custom){life146.reset();const query=q('.search-box input').value.trim(),rows=Array.isArray(custom)?custom:hooks.search(query);shopsButton.setAttribute('aria-pressed',String(query==='편의시설'));q('.place-sheet').scrollTop=0;q('.place-grid').hidden=!!query;q('.search-results125').hidden=!query;q('.empty-search').hidden=!query||rows.length>0;text('.place-topline h3',query?rows.length+'곳':'주요 장소');const list=q('.search-results125');list.replaceChildren();if(query)for(const b of rows){const btn=document.createElement('button');btn.type='button';if(b.shop145)btn.dataset.shop=b.shop145.id;if(b.facility146?.shop)btn.dataset.facility=b.facility146.shop;const name=document.createElement('strong'),sub=document.createElement('span');name.textContent=b.name;sub.textContent=b.zone||'캠퍼스';btn.append(name,sub);
   if(b.disabled)btn.classList.add('noRoute152');
   btn.onclick=()=>{
   if(!Array.isArray(custom)&&!b.shop145&&!b.facility146&&b.number&&!q('.place-sheet').classList.contains('fromFresh146'))window.Community107?.metric?.('building',String(b.id));
   detail(b);
  };list.append(btn)}}
 for(const f of featured){const card=document.createElement('button');card.type='button';card.className='place-card';card.dataset.place=f.id;card.innerHTML='<img src="'+asset(f.id)+'" alt="'+f.name+' 게임 화면" draggable="false"><div class="place-name-row"><strong>'+f.name+'</strong><span aria-hidden="true">↗</span></div><small>'+f.note+'</small>';card.onclick=()=>{const b=hooks.featured(f.id);if(b)detail({...b,...f,targetId:b.id});else toast('등록된 도착 지점을 확인할 수 없어요.')};q('.place-grid').append(card)}
 const entrancePicker=document.createElement('select');
 entrancePicker.setAttribute('aria-label','도착 입구');
 q('.go-button').before(entrancePicker);
 function showEntrances(b){
  const options=b.entrances||[];
  entrancePicker.replaceChildren(...options.map(e=>new Option(e.label==='등록 출입 지점'?'건물 입구':e.label,String(e.node))));
  entrancePicker.hidden=options.length<2;
  if(options.length&&!b.facility146)text('.detail-copy',options.length>1?'도착할 입구를 선택해 주세요.':options[0].label==='등록 출입 지점'?'건물 입구까지 안내해요.':options[0].label+' 앞까지 안내해요.');
 }
 function detail(b){selected=b;q('.place-sheet').scrollTop=0;q('.place-list').hidden=true;q('.place-detail').hidden=false;q('.place-detail').scrollTop=0;text('.detail-name',b.fullName||b.name);const number=b.num||b.number||'';
  text('.detail-number',number&&(b.num||/^\d/.test(number))&&!(b.fullName||b.name).includes(number+'동')?(b.num||number+'동'):'');text('.detail-kicker',b.kind||b.zone||'캠퍼스');text('.detail-copy',b.copy||'등록된 출입·도착 지점까지 안내해요.');showEntrances(b);const tip=Student146.buildingTip(b);
  if(b.id==='gate'&&b.copy)text('.detail-copy',b.copy);
  if(tip)text('.detail-copy',tip+(entrancePicker.hidden?'':' 도착할 입구를 고르세요.'));
  const fromGuide=placeSheet.matches('.fromFresh146,.isFresh146,.type152');
  const image=q('.detail-photo'),src=featured.some(f=>f.id===b.id)?asset(b.id):
   fromGuide&&!b.facility146&&!b.shop145&&hooks.buildingImage152(b.id);
  image.hidden=!src;
  if(src){image.alt=(b.fullName||b.name)+' 전경';image.src=src}
  text('.go-note',b.disabled?'':'이동 중에도 주변을 둘러볼 수 있어요.');
  if(b.facility146&&String(b.zone||'').includes(number+'동'))text('.detail-number','');
  if(b.disabled&&b.copy)text('.detail-copy',b.copy);
  q('.go-button').disabled=!!b.disabled;q('.go-button').hidden=!!b.disabled;if(!b.disabled)q('.go-button').focus({preventScroll:true})}
 q('.search-box input').oninput=()=>life146.typing();q('.search-box input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&!e.repeat){e.preventDefault();if(/^(윗공대|아랫공대)$/.test(e.target.value.replace(/\s/g,'')))e.target.blur();else q('.search-results125 button')?.click()}};
 q('.detail-back').onclick=()=>{q('.place-list').hidden=false;q('.place-detail').hidden=true;if(!life146.back())drawPlaces()};q('.go-button').onclick=()=>{const id=selected.targetId||selected.id;
  close();const result=hooks.navigate(id,Number(entrancePicker.value),selected.facility146,selected.room151);if(!result?.ok){toast(result?.error||'안내를 시작할 수 없어요.');return;}lastRouteId=null;update(performance.now(),true)};
 q('.map-toggle').onclick=()=>{close();hooks.map()};tool('settings').onclick=()=>{close();hooks.settings()};q('.route-stop').onclick=()=>{hooks.toggleRoute();update(performance.now(),true)};q('.arrival-close').onclick=()=>{hooks.cancelRoute();update(performance.now(),true)};
 function drawAvatar(){const k=kinds.find(k=>k.id===look.kind);q('.wardrobe').dataset.cast=k.id;frameCastPortrait127(q('.preview-avatar canvas'),k.id,'wardrobe');text('.avatar-type',k.name);root.style.setProperty('--nu-wear',colors.find(c=>c.id===look.color).hex);preview?.set(look)}
 function drawEditor(){
  const fixed=look.kind==='sol';
  if(fixed)edit='species';
  qa('[data-edit]').forEach(b=>{
   b.hidden=fixed&&b.dataset.edit!=='species';
   b.setAttribute('aria-selected',String(b.dataset.edit===edit));
  });
  text('.wardrobe-foot>span',fixed?'솔이는 새내기 복장으로만 탐방해요.':'선택한 모습으로 탐방해요.');
  let html='';
  if(edit==='species')html='<div class="options-grid cast-options154">'+kinds.map(k=>'<button type="button" class="option" aria-label="'+k.name+', '+k.animal+'" data-kind-option="'+k.id+'" aria-pressed="'+(look.kind===k.id)+'"><img src="'+k.poster+'" alt=""><span>'+k.name+'</span></button>').join('')+'</div>';else {
   const outfits=CharacterStyle125.outfits, clothes=edit==='wear';
   const choices=clothes?Object.entries(outfits):[['none','기본'],['scarf','스카프'],['cap','비니']];
   html='<div class="options-grid wardrobe141">'+choices.map(([id,n])=>'<button type="button" class="option" data-wear-option="'+id+'" aria-pressed="'+(look.wear===id)+'">'+n+'</button>').join('')+'</div>';
   if(!clothes)html+='<div class="swatches accessory141">'+colors.map(c=>'<button type="button" class="swatch" style="--swatch:'+c.hex+'" data-color="'+c.id+'" aria-pressed="'+(look.color===c.id&&["cap","scarf"].includes(look.wear))+'" aria-label="'+c.name+'"></button>').join('')+'</div>';
  }
  q('.editor-content').innerHTML=html;
  qa('[data-kind-option]').forEach(b=>{frameCastPortrait127(b.querySelector('img'),b.dataset.kindOption,'poster');b.onclick=()=>selectKind(b.dataset.kindOption,true)});
  qa('[data-wear-option]').forEach(b=>b.onclick=()=>{look.wear=look.wear===b.dataset.wearOption?'none':b.dataset.wearOption;drawAvatar();drawEditor()});
  qa('[data-color]').forEach(b=>b.onclick=()=>{look.color=b.dataset.color;if(look.wear!=='cap')look.wear='scarf';drawAvatar();drawEditor()});
  text('.saved-style span',edit==='wear'?'입은 의상을 한 번 더 누르면 벗어요':edit==='color'?'소품은 기본 복장에 착용해요':hooks.freshVisit?.()?'새내기 안내에서만 적용':'이 브라우저에 스타일 저장');
 }
 // Keep the editable outfit when browsing past Sol's fixed look.
 let regularDraft=null;
 function selectKind(id,focus=false){
  if(id==='sol'){
   if(look.kind!=='sol')regularDraft=look;
   look=CharacterStyle125.normalize({kind:id});
  }else if(look.kind==='sol'){
   look={...(regularDraft||hooks.style(id)),kind:id};
  }else look.kind=id;
  drawAvatar();drawEditor();
  if(focus)q('[data-kind-option="'+id+'"]').focus({preventScroll:true});
 }
 function cycleKind(delta,focus=false){
  const i=kinds.findIndex(k=>k.id===look.kind);
  selectKind(kinds[(i+delta+kinds.length)%kinds.length].id,focus);
 }
 const avatarStage=q('.preview-avatar'),avatarName=q('.avatar-type');
 const nav=document.createElement('div');nav.className='cast-nav127';
 for(const [delta,label] of [[-1,'이전 캐릭터'],[1,'다음 캐릭터']]){
   const button=document.createElement('button');button.type='button';button.setAttribute('aria-label',label);
   button.innerHTML=svg(delta<0?'chevron-left':'chevron-right');button.onclick=()=>cycleKind(delta,false);
   if(delta===1)nav.append(avatarName);
   nav.append(button);
 }
 bindCastNav127(nav,delta=>cycleKind(delta,false));
 avatarStage.after(nav);
 avatarStage.tabIndex=0;avatarStage.setAttribute('role','group');avatarStage.setAttribute('aria-label','캐릭터 회전');avatarStage.setAttribute('aria-description','드래그하거나 좌우 방향키로 회전');
 bindCastRotation127(avatarStage,dx=>{if(!preview)return false;preview.rotate(dx);return true});
 qa('[data-edit]').forEach(b=>b.onclick=()=>{edit=b.dataset.edit;drawEditor()});qa('[data-pose]').forEach(b=>b.onclick=()=>{qa('[data-pose]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));preview?.pose({idle:'idle',greet:'wave',move:'walk'}[b.dataset.pose]);text('.avatar-state',{idle:'기본 자세',greet:'인사',move:'이동'}[b.dataset.pose])});
 q('.apply-look').onclick=()=>{if(preview?.ready()!==true){if(preview?.ready()===false){drawAvatar();toast('의상을 다시 불러오고 있어요.')}else toast('의상을 불러오고 있어요.');return;}if(hooks.applyStyle(look)){close();$('world').focus({preventScroll:true});toast('캐릭터를 적용했어요.')}else toast('안전한 곳에서 다시 바꿔 주세요.')};
 q('.photo-back').onclick=()=>close();q('.photo-frame').onclick=()=>{photoFrame=!photoFrame;q('.photo-mode').classList.toggle('framed',photoFrame);q('.photo-frame').setAttribute('aria-pressed',String(photoFrame))};q('.shutter').onclick=async()=>{close();await hooks.photo(photoFrame)};
 function drawGuide(){
  const pc=!touchInput.matches, landscape=innerWidth>innerHeight;
  const photo=(id,alt,label)=>'<figure><img src="'+asset(id)+'" alt="'+alt+'" draggable="false"><figcaption>'+label+'</figcaption></figure>';
  const pair=(left,right,wide=false)=>'<div class="guide-scenes'+(wide?' guide-flight-scenes':'')+'">'+left+right+'</div>';
  const keys='<div class="guide-keyboard" aria-label="W A S D">'+['W','A','S','D'].map(k=>'<kbd>'+k+'</kbd>').join('')+'</div>';
  const pages=[
   {title:pc?'바닥을 클릭해 걸어요':'바닥을 톡 눌러 걸어요',
    body:landscape?'먼 곳은 하단의 ‘장소’에서 골라요.':'가까운 곳은 바닥을 누르면 걸어가요. 먼 건물은 하단의 ‘장소’에서 골라 보세요.',
    extra:pc?keys+'<span>이동 · 드래그로 둘러보기</span>':'<span class="guide-stick" aria-hidden="true"></span><span>조이스틱 이동 · 밀어서 둘러보기</span>',
    art:'<div class="guide-ground"><img src="'+asset('lawn')+'" alt="잔디광장의 이동 지점" draggable="false"><span class="guide-target" aria-hidden="true"></span></div>'},
   {title:'날기와 착륙',
    body:landscape?'‘날기’로 뜨고 같은 자리의 ‘착륙’으로 내려와요.':'하단의 ‘날기’를 누르고, 내려올 때는 같은 자리의 ‘착륙’을 누르세요.',
    extra:pc?'<kbd>G</kbd> 이륙·착륙 <kbd>Space</kbd> 상승 <kbd>Q</kbd> 하강':'상승·하강으로 높이를 맞춰요.',
    art:pair(photo('guide-plaza-ground','중앙도서관 앞 잔디광장에 선 고양이','지상'),photo('guide-plaza-air','같은 광장에서 날개를 펴고 빈백 위로 떠오른 고양이','비행'),true)},
   {title:'건물과 시설 찾기',
    body:landscape?'‘장소’에서 동 번호나 별칭을 검색해요.':'‘장소’에 62동이나 중도를 입력해 보세요. 건물을 누르면 안에 있는 시설도 볼 수 있어요.',
    extra:'내 캐릭터와 주변 채팅은 ‘더보기’에 있어요.',
    art:pair(photo('library','중앙도서관 본관','중도 · 62동'),photo('engineering','제1공학관','공과대학 · 301동'))},
   {title:'셔틀 타기 · 빈백에 앉기',
    body:landscape?'정류장 표지판이나 빈백을 눌러요.':'정류장 표지판을 누르면 그곳까지 걸어가 셔틀 안내를 열어요. 빈백을 누르면 다가가 앉아요.',
    extra:pc?'<kbd>F</kbd> 가까운 시설 이용':'가까이 가면 이용 버튼이 떠요.',
    art:pair(photo('guide-shuttle-stop','중앙광장 정류장 쉼터 옆에 정차한 순환셔틀','셔틀 타기'),photo('guide-lawn-seat','잔디광장의 붉은 빈백에 앉아 있는 고양이','빈백에 앉기'))}
  ];
  guideLength=pages.length;
  const item=pages[page];
  text('.guide-footer small',page===1?'‘더보기’에서 조작법을 다시 볼 수 있어요.':page===guideLength-1?'화면을 누르면 탐방으로 돌아가요.':'화면을 누르면 다음으로 넘어가요.');
  text('.guide-count',(page+1)+' / '+pages.length);
  q('.guide-body').innerHTML='<div class="guide-copy" aria-live="polite"><h3>'+item.title+'</h3><p>'+item.body+'</p><div class="guide-input">'+item.extra+'</div></div><div class="guide-art">'+item.art+'</div>';
  q('.guide-dots').innerHTML=pages.map((_,i)=>'<i class="'+(i===page?'active':'')+'"></i>').join('');
  q('.guide-prev').disabled=page===0;
  q('.guide-next').innerHTML=(page===pages.length-1?'탐방으로':'다음')+svg(page===pages.length-1?'check':'chevron-right');
 }
 function next(){if(page===guideLength-1)close();else{page++;drawGuide()}}
 q('.help-sheet').onpointerdown=e=>helpStart={x:e.clientX,y:e.clientY};q('.help-sheet').onpointercancel=()=>helpStart=null;
 q('.help-sheet').onclick=e=>{e.stopPropagation();if(helpStart&&Math.hypot(e.clientX-helpStart.x,e.clientY-helpStart.y)>20){helpStart=null;return}helpStart=null;if(e.target.closest('.close-sheet'))return close(true);if(e.target.closest('.guide-prev')){page=Math.max(0,page-1);drawGuide()}else next()};
 qa('.place-sheet .close-sheet,.wardrobe .close-sheet').forEach(b=>b.onclick=()=>close(true));qa('[data-open]').forEach(b=>b.onclick=()=>panel===b.dataset.open?close():open(b.dataset.open));
 function keys(e){if(panel==='none'||(e.key==='Enter'&&e.target===q('.search-box input')))return;const editable=e.target.matches('input,textarea,select');if(e.key==='Escape'||e.code==='KeyP'&&!editable){e.preventDefault();close(e.key==='Escape');e.stopImmediatePropagation();return}if(e.key==='Tab'){const box=q(panels[panel]),items=[...box.querySelectorAll('button,input,[tabindex="0"]'),...dock.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length),i=items.indexOf(document.activeElement);if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0]?.focus()}}if(panel==='wardrobe'&&e.target===avatarStage&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();preview?.rotate(e.key==='ArrowLeft'?-18:18)}if(panel==='wardrobe'&&e.target.closest('[data-kind-option],.cast-nav127')&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();cycleKind(e.key==='ArrowRight'?1:-1,e.target.hasAttribute('data-kind-option'))}if(panel==='help'&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();if(e.key==='ArrowRight')next();else{page=Math.max(0,page-1);drawGuide()}}e.stopImmediatePropagation()}
 window.addEventListener('keydown',keys,true);const keyRelease=e=>{if(panel!=='none')e.stopImmediatePropagation()};window.addEventListener('keyup',keyRelease,true);window.addEventListener('resize',layout);touchInput.addEventListener('change',layout);
 const mobile=$('mobile108');game.append(mobile);mobile.classList.add('play-controls');mobile.querySelector('.m108StickArea').classList.add('joystick-wrap');mobile.querySelector('.m108Stick').classList.add('joystick');mobile.querySelector('.m108Stick i').classList.add('joystick-ring');mobile.querySelector('.m108Stick b').classList.add('joystick-knob');mobile.querySelector('.m108StickArea>span').textContent='이동';mobile.querySelector('.m108Actions').classList.add('action-controls');mobile.querySelector('[data-vertical]').classList.add('altitude');mobile.querySelector('[data-context]').classList.add('context-action');
 const flightButton=tool('flight');
 const changeFlight=()=>{close();hooks.flight();$('world').focus({preventScroll:true});update(performance.now(),true)};
 flightButton.onclick=changeFlight;
 const thumbStop=document.createElement('button');thumbStop.type='button';thumbStop.className='thumb-stop125';thumbStop.textContent='멈추기';thumbStop.hidden=true;
 mobile.querySelector('.m108Actions').prepend(thumbStop);thumbStop.onclick=()=>{hooks.toggleRoute();update(performance.now(),true);$('world').focus();};
 const shortcuts=document.createElement('div');shortcuts.className='settings-shortcuts';
 $('visitNameForm').after(shortcuts);$('characterSettings99').hidden=true;
 for(const [panelId,label,icon] of [['wardrobe','내 캐릭터','shirt'],['help','조작법','circle-help']]){
  const button=document.createElement('button');button.type='button';button.dataset.shortcut=panelId;
  button.innerHTML=svg(icon)+'<strong>'+label+'</strong>'+svg('chevron-right');shortcuts.append(button);
  button.onclick=()=>{
   $('settings').addEventListener('close',()=>{settingsOrigin=button;update(performance.now(),true);open(panelId)},{once:true});
   $('settings').close();
  };
 }
 const settingRow=document.createElement('section');settingRow.id='styleSettings125';
 settingRow.innerHTML='<label class="setting-row"><div><strong>진행 방향 따라가기</strong><span>이동할 때 카메라가 캐릭터 뒤로 돌아와요.</span></div><input type="checkbox" aria-label="카메라 진행 방향 따라가기"></label>';
 $('speedSettings99').before(settingRow);
 settingRow.querySelector('input').checked=hooks.follow();
 settingRow.querySelector('input').onchange=e=>hooks.setFollow(e.target.checked);
 const groundControl=document.createElement('label');
 groundControl.className='setting-row ground-controls125';
 groundControl.innerHTML='<div><strong>지상 보조 버튼</strong><span>걸을 때 점프와 웅크리기 버튼을 표시해요.</span></div><input type="checkbox">';
 settingRow.append(groundControl);
 const groundToggle=groundControl.querySelector('input');
 try{groundToggle.checked=localStorage.getItem('3nu.groundButtons125')==='true'}catch{}
 game.dataset.groundButtons=String(groundToggle.checked);
 groundToggle.onchange=()=>{hooks.clear();game.dataset.groundButtons=String(groundToggle.checked);try{localStorage.setItem('3nu.groundButtons125',String(groundToggle.checked))}catch{}};
 let lastArrival148=null;
 function recordArrival148(route){
  const facility=route?.facility;
  const key=route?.arrived&&!route.near&&!route.error&&!facility?.name?.endsWith(' 인근')?
   (facility?(facility.shop||'life-'+facility.number+'-'+facility.name):/^shop-(0[1-9]|1[0-2])$/.test(route.id)?route.id.slice(5):null):null;
  if(key&&key!==lastArrival148)window.Community107?.metric?.('facility',key);
  lastArrival148=key;
 }
 function update(now,force=false){if(!force&&now-last<150)return;last=now;const s=hooks.state();root.hidden=!s.playing||s.external;fitConnectionBadge(s.playing);if(!s.playing){freshMode=false;if(panel!=='none')close();}text('.current-place',s.zone||'서울대학교');const flightLabel=s.transition?(s.transition.landing?'착륙 중':'이륙 중'):s.flying?'착륙':'날기';
 game.dataset.flying=String(s.flying);
 const direction=s.transition?s.transition.landing:s.flying;
 if(flightButton.dataset.direction!==(direction?'down':'up')){
  flightButton.dataset.direction=direction?'down':'up';
  flightButton.querySelector('svg').outerHTML=svg('arrow-'+flightButton.dataset.direction);
 }
 text('.flight-toggle125 span',flightLabel);
 quick.hidden=!s.playing||s.external||panel!=='none'||!!s.route||game.classList.contains('guidePinned146')||!hooks.canGatePortrait();
 flightButton.disabled=!s.flightEnabled||!!s.transition;
 if(flightButton.getAttribute('aria-pressed')!==String(s.flying))flightButton.setAttribute('aria-pressed',String(s.flying));
 document.body.classList.toggle('stop-approach125',!!s.approachingStop);
 const r=s.usingBus?null:s.route;const touchStop=!!r?.moving&&game.dataset.input==='touch'&&panel==='none';thumbStop.hidden=!touchStop;
 q('.route-stop').hidden=touchStop;game.classList.toggle('has-route',!!r&&!r.arrived);game.classList.toggle('has-arrival',!!r?.arrived);q('.route-status').hidden=!r||r.arrived;q('.arrival').hidden=!r?.arrived;life146.arrival(r);if(s.playing)recordArrival148(r);if(r){if(lastRouteId!==r.id){lastRouteId=r.id;initialDistance=Math.max(r.remaining||0,1)}text('.route-name',r.name);text('.arrival-name',r.name);text('.route-eyebrow',r.error?'경로 확인 필요':r.moving?'자동 이동 중':'이동을 잠시 멈췄어요');text('.route-stop',r.moving?'멈추기':'계속 가기');q('.route-stop').disabled=!!r.error;q('.route-progress').style.width=Math.min(100,Math.max(0,100*(1-(r.remaining||0)/initialDistance)))+'%';}else lastRouteId=null;
 routeUi152(r,s.flying);
 }
 layout();return{openFresh(section){freshMode=true;life146.openFresh();if(game.dataset.device==='pc'&&innerWidth>=680)close();if(section==='college')life146.expandCollege()},openBuilding:life146.building,open,close,update,notice:toast,tick:now=>preview?.tick(now),get busy(){return panel!=='none'},get cameraHeld(){return panel==='photo'},guide:{open:()=>open('help'),close:()=>{if(panel==='help')close()},get opened(){return panel==='help'},first(){
  if(attempted)return;
  try{if(localStorage.getItem(guideSeenKey)==='true')return}catch{}
  open('help');
 },dispose(){close()},audit:()=>({opened:panel==='help',page,device:game.dataset.device})},audit:()=>({panel,device:game.dataset.device,look,preview:preview?.audit(),searchCount:q('.search-results125').children.length,selected:selected?.targetId||selected?.id}),dispose(){for(const type of ['resize','scroll'])window.visualViewport?.removeEventListener(type,fitSearch152);close();fitConnectionBadge(false);root.remove();window.removeEventListener('keydown',keys,true);window.removeEventListener('keyup',keyRelease,true);clearTimeout(toastTimer);window.removeEventListener('resize',layout);touchInput.removeEventListener('change',layout)}};
}
