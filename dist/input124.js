/* Game-only selection protection. Text fields/editor content keep native editing.
 * Native selection attempts must never release another finger’s controls. */
function createInputSafety124(hooks){
 const game='#nu-next,#world,#mobile108,#gameTools124,#navigationHud,#joystick,#playerName,#buildingLabels,#interact97,#interaction103,#shuttleHint100,#guestPrompt107,#guide124',editable='input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-native-selection]';
 const pointers=new Map(),off=[];let clearing=false,clears=0,lastReason='';
 const element=t=>t?.nodeType===1?t:t?.parentElement,isGame=t=>{const el=element(t);return !!(hooks.active()&&el?.closest(game)&&!el.closest(editable))};
 function clear(reason){if(clearing)return;clearing=true;lastReason=reason;clears++;const old=[...pointers];pointers.clear();hooks.clear();for(const [id,el]of old)try{if(el.hasPointerCapture(id))el.releasePointerCapture(id)}catch{}clearing=false;}
 function on(target,type,fn,options=true){target.addEventListener(type,fn,options);off.push(()=>target.removeEventListener(type,fn,options))}
 const controls='#world,#mobile108 .m108Stick,#mobile108 [data-up],#mobile108 [data-down]';
 const control=t=>element(t)?.closest(controls);
 const mobileGame=()=>hooks.active()&&document.body.classList.contains('mobile108');
 const native=t=>element(t)?.closest(editable);
 const pageRoot=t=>t===document||t===document.body||t===document.documentElement;
 // WebKit can start a document selection across separate controls. Cancel only
 // the browser gesture on surfaces driven entirely by Pointer Events.
 on(document,'touchstart',e=>{
  if(mobileGame()&&e.cancelable&&control(e.target)&&!native(e.target))e.preventDefault();
 },{capture:true,passive:false});
 on(document,'pointerdown',e=>{
  if(isGame(e.target))pointers.set(e.pointerId,control(e.target)||element(e.target));
 });
 on(document,'pointerup',e=>pointers.delete(e.pointerId));
 for(const type of ['pointercancel','lostpointercapture'])on(document,type,e=>{
  if(!pointers.delete(e.pointerId))return;
  // Each captured control releases its own pointer locally during multi-touch.
  if(!pointers.size)clear(type);
 });
 on(document,'touchcancel',e=>{
  if(!e.touches.length&&pointers.size&&mobileGame())clear('touchcancel');
 });
 for(const type of ['contextmenu','selectstart','dragstart'])on(document,type,e=>{
  if(e.cancelable&&(isGame(e.target)||(mobileGame()&&pageRoot(e.target))))e.preventDefault();
 });
 on(document,'selectionchange',()=>{
  const s=getSelection();
  if(!s||s.isCollapsed||native(s.anchorNode)||native(s.focusNode)||native(document.activeElement))return;
  if(isGame(s.anchorNode)||isGame(s.focusNode)||
     (mobileGame()&&(pageRoot(s.anchorNode)||pageRoot(s.focusNode)||pointers.size)))s.removeAllRanges();
 });
 for(const type of ['blur','pagehide','orientationchange','resize'])on(window,type,()=>clear(type));
 on(document,'visibilitychange',()=>clear('visibilitychange'));on(document,'focusin',e=>{if(element(e.target)?.closest(editable))clear('editing')});
 const observer=new MutationObserver(records=>{for(const {target,attributeName}of records){if(target.matches?.('dialog[open]')||target.matches?.('#explorer:not([hidden]),#selection95:not([hidden]),#information95:not([hidden]),#guide124:not([hidden])')||target===document.body&&attributeName==='class'&&document.body.classList.contains('capturing97')){clear('overlay');break}}});observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','hidden','class']});
 return{forget(){pointers.clear()},clear,audit:()=>({pointers:pointers.size,clears,lastReason}),dispose(){clear('dispose');observer.disconnect();off.forEach(f=>f())}};
}
