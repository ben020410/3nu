/* One high-resolution frame from the 3NU scene, above the deck facing the
   library. Keep the mobile working set local rather than streaming the entire
   campus into an active walking session. The image is loaded only on use. */
(function(g){
'use strict';
g.UpperLookout145={create(onExit){
 const d=document.createElement('dialog');
 d.id='upperLookout145';d.setAttribute('aria-label','윗공대에서 본 캠퍼스');
 d.innerHTML='<div class="uo-field"><img alt="윗공대 상공에서 바라본 관정관, 잔디광장과 대운동장" draggable="false"><div class="uo-vignette"></div><div class="uo-reticle" aria-hidden="true"></div></div>'+
 '<div class="uo-caption"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="m2.3 14 3.1-9H10v8m4 0V5h4.6l3.1 9M10 9h4"/><circle cx="6.2" cy="15.4" r="4.2"/><circle cx="17.8" cy="15.4" r="4.2"/></g></svg>윗공대에서 본 캠퍼스</div>'+
 '<button class="uo-close" aria-label="망원경 닫기" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/></svg></button>'+
 '<div class="uo-hint" role="status"></div><div class="uo-controls" role="group" aria-label="배율">'+[1,2,3].map(n=>'<button data-power="'+n+'" aria-label="'+n+'배">'+n+'×</button>').join('')+'</div>';
 document.body.appendChild(d);
 const field=d.querySelector('.uo-field'),img=field.querySelector('img'),hint=d.querySelector('.uo-hint'),buttons=[...d.querySelectorAll('[data-power]')];
 const pointers=new Map(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 let scale=1,cx=.501,cy=.463,width,height,gesture,timer;
 function draw(){
  if(!d.open)return;
  const w=field.clientWidth,h=field.clientHeight,k=Math.max(w/3328,h/1920)*scale;
  width=3328*k;height=1920*k;
  cx=clamp(cx,w/(2*width),1-w/(2*width));cy=clamp(cy,h/(2*height),1-h/(2*height));
  img.style.width=width+'px';img.style.height=height+'px';img.style.transform='translate3d('+(w*.5-cx*width)+'px,'+(h*.5-cy*height)+'px,0)';
  for(const b of buttons)b.setAttribute('aria-pressed',String(Math.round(scale)===+b.dataset.power));
 }
 function indicate(msg,delay){clearTimeout(timer);hint.textContent=msg;hint.hidden=false;if(delay)timer=setTimeout(()=>hint.hidden=true,delay)}
 function zoom(next,x=field.clientWidth/2,y=field.clientHeight/2){
  const ratio=scale/clamp(next,1,3);cx+=(x-field.clientWidth/2)*(1-ratio)/width;cy+=(y-field.clientHeight/2)*(1-ratio)/height;
  scale=clamp(next,1,3);draw();
 }
 function read(){
  const [a,b]=pointers.values();if(!a)return null;
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))}:{...a,r:0}
 }
 field.onpointerdown=e=>{e.preventDefault();field.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture=read()};
 field.onpointermove=e=>{
  if(!pointers.has(e.pointerId)||!gesture)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const now=read();
  cx-=(now.x-gesture.x)/width;cy-=(now.y-gesture.y)/height;
  if(gesture.r&&now.r)zoom(scale*now.r/gesture.r,now.x,now.y);else draw();gesture=now;
 };
 field.onlostpointercapture=field.onpointercancel=field.onpointerup=e=>{pointers.delete(e.pointerId);gesture=read()};
 field.addEventListener('wheel',e=>{e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.002),e.clientX,e.clientY)},{passive:false});
 field.ondblclick=e=>zoom(scale>=1.9?1:2,e.clientX,e.clientY);
 for(const b of buttons)b.onclick=()=>zoom(+b.dataset.power);
 d.querySelector('.uo-close').onclick=onExit;
 d.oncancel=e=>{e.preventDefault();onExit()};
 d.onkeydown=e=>{
  e.stopPropagation();if(e.code==='Escape'||e.code==='KeyF'){e.preventDefault();if(!e.repeat)onExit();return}
  if(['1','2','3'].includes(e.key))zoom(+e.key);
  else if(e.key.startsWith('Arrow')){e.preventDefault();cx+=(+(e.key==='ArrowRight')-+(e.key==='ArrowLeft'))*68/width;cy+=(+(e.key==='ArrowDown')-+(e.key==='ArrowUp'))*68/height;draw()}
 };
 const resize=new ResizeObserver(draw);resize.observe(field);
 img.onload=()=>{if(d.open){d.classList.add('is-ready');indicate(matchMedia('(pointer:coarse)').matches?'드래그해서 둘러보고 두 손가락으로 확대해 보세요':'드래그로 둘러보기 · 휠로 확대',2900)}};
 img.onerror=()=>{if(d.open)indicate('전경을 불러오지 못했어요. 닫고 다시 시도해 주세요.')};
 return {
  open(){
   if(d.open)return;
   cx=.501;cy=.463;scale=1;indicate('캠퍼스를 불러오는 중…');
   d.showModal();draw();img.src='assets/upper145/campus-from-300.jpg?v=145r3';
  },
  close(){if(!d.open)return;d.close();clearTimeout(timer);pointers.clear();gesture=null;d.classList.remove('is-ready');img.removeAttribute('src')},
  dispose(){this.close();resize.disconnect();d.remove()}
 }
}};
})(window);
