/* Guided tours run on a private clock over the actual ring lane. No clock,
   occupancy, pose or vehicle reservation is changed for other visitors. */
((root,factory)=>{
  const api=factory();
  if(typeof module==='object')module.exports=api;else root.CampusTour144=api;
})(globalThis,()=>{
 'use strict';
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function timetable(sim,roadDistance,story){
  const {length,segments,cycle}=sim;
  if(!story.length||!segments.length)throw Error('Tour has no stops');
  const origin=segments[0].s.distance;
  return story.map((cue,i)=>{
   const dist=i?roadDistance(cue.s):origin;
   const seg=segments.findLast(t=>t.s.distance<=dist)||segments[0];
   const time=i?seg.depart+(dist-seg.s.distance)/sim.speed:0;
   if((i&&cue.s<=story[i-1].s)||!Number.isFinite(time)||time<0||time>=cycle||dist>=length||!cue.lines?.length)throw Error('Invalid tour cue');
   return {...cue,time};
  });
 }
 function facing(stop){return Math.atan2(stop.tangent.z,-stop.tangent.x)+.42}
 function nearest(sim,t){
  const segment=sim.segments.find(a=>t<a.depart+a.travel)||sim.segments.at(-1);
  return t<segment.depart+segment.travel/2?segment.s:segment.next;
 }
 // Narration uses its own edit. Convert that time to distance along the
 // existing graded lane without changing the live shuttles or their clock.
 function ridePlan(sim,roadDistance,story,cycle){
  const chapters=timetable(sim,roadDistance,story).map((c,i)=>({
   ...c,time:c.at,distance:i?roadDistance(c.s):sim.segments[0].s.distance
  }));
  // A narration cue is not a physical stop. Pass the best stretch of
  // window for each building near the middle of its film. This matters on
  // hairpins, where the same building changes sides within a few seconds.
  const focus={250:321,395:461,565:526,735:587,935:1036,1230:1430,1600:1750,1960:2115,
   2270:2392,2480:2536,2640:2692,2800:2935,3180:3152,3460:3550,3740:3856,
   4010:4118,4240:4208,4440:4456,4650:4750,4880:4992};
  const stops=[{time:13.65,distance:chapters[0].distance}];
  for(let i=0;i<chapters.length;i++){
   const q=chapters[i],end=chapters[i+1]?.time??cycle;
   if(!Number.isFinite(q.time)||(!i&&q.time!==0)||!(end>q.time+q.voiceEnd))throw Error('Invalid tour edit');
   if(!i||i===chapters.length-1)continue;
   const [start,span]=highlights[q.s]||[0,end-q.time];
   stops.push({time:q.time+start+span/2+(q.s===735?4.1:0),distance:roadDistance(focus[q.s]??q.s),s:q.s});
  }
  stops.push({time:chapters.at(-1).time,distance:roadDistance(5060),s:5060});
  const slope=stops.slice(1).map((v,i)=>{
   const u=stops[i];
   if(!(v.time>u.time&&v.distance>u.distance))throw Error('Invalid sightseeing route');
   return (v.distance-u.distance)/(v.time-u.time);
  });
  // Continuous speed, easing off by the nearer facades.
  const tangent=stops.map(({s},i)=>i&&i<slope.length?
   ([935,1230,1960,2270,2480,2640,3180,4440].includes(s) ? .46 : .82)*2*slope[i-1]*slope[i]/(slope[i-1]+slope[i]):0);
  tangent[tangent.length-1]=20.5; // Meet the gate approach at its entry speed.
  function vehicle(t){
   const i=clamp(stops.findLastIndex(c=>t>=c.time),0,stops.length-2),a=stops[i],b=stops[i+1];
   const dt=b.time-a.time,u=clamp((t-a.time)/dt,0,1),s=u*u*(3-2*u);
   const d=a.distance+(b.distance-a.distance)*s+dt*u*(1-u)*((1-u)*tangent[i]-u*tangent[i+1]);
   return {distance:d%sim.length,dwell:false,remaining:0};
  }
  function closest(t){
   if(t>=chapters.at(-1).time)return sim.segments[0].s;
   const p=vehicle(t).distance;
   let stop=sim.segments[0].s,best=Infinity;
   for(const {s} of sim.segments){
    const delta=Math.abs(s.distance-p),gap=Math.min(delta,sim.length-delta);
    if(gap<best){stop=s;best=gap}
   }
   return stop;
  }
  return {chapters,vehicle,closest,cycle};
 }
 // A readable interval begins after the panel settles. Leave the road
 // unobstructed between landmarks; 1600 is a continuous uphill drive.
 const highlights={
  250:[.62,8.45],395:[.44,7.35],565:[1.81,9.15],735:[.68,17.55],
  935:[4.94,8.45],1230:[3.46,9.35],1960:[1.88,9.72],2270:[2.09,9.57],
  2480:[.48,8.33],2640:[.72,8.45],2800:[.7,7.45],
  3180:[2.25,9.92],3460:[.63,10.55],3740:[2.81,10.12],4010:[1.69,9.74],
  4240:[.44,8.82],4440:[3.06,9.37],4650:[1.61,9.85],4880:[.51,7.92]
 };
 function tourShot(cue,local,duration){
  if(cue.s===5060)return 'closing';
  if(cue.s===45&&local<15)return 'opening';
  if(cue.s===45&&local<17.35)return 'hero';
  const clip=highlights[cue.s];
  if(clip&&local>=clip[0]&&local<Math.min(duration,clip[0]+clip[1]))return 'place';
  return 'ride';
 }
 // The road stays live. Each pack is a silent camera pass recorded in our
 // scene plus a poster, so a phone only needs to render one WebGL view.
 const cuts={
  250:'slash',395:'fan',565:'rise',735:'double',935:'slash',
  1230:'port',1960:'fan',2270:'slash',2480:'rise',2640:'slash',
  2800:'port',3180:'port',3460:'double',3740:'slash',
  4010:'rise',4240:'double',4440:'slash',4650:'fan',4880:'slash'
 };
 const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
 // Signed bearing in bus space. Choose the split side once per film, but
 // continue tracking the geographic target, not the building in the film.
 function bearing(q,x,z){
  const dx=x-q.x,dz=z-q.z;
  return Math.atan2(dx*q.tz-dz*q.tx,dx*q.tx+dz*q.tz);
 }
 function sightline(c,q,local,at,ride){
  const slot=highlights[c.s];
  if(!slot)return null;
  const t=local-slot[0],remaining=slot[1]-t;
  if(t<-.48||remaining<-.48)return null;
  const library=c.s===735,annex=library&&t>=5.7;
  const name=library?(annex?'관정관':'중앙도서관 본관'):c.title.split(' · ')[0];
  const mix=library?ease((t-5.1)/1.2):0;
  const x=library?-32+54*mix:c.target[0],z=library?37-25*mix:c.target[1];
  const pivot=at(ride.vehicle(c.at+slot[0]+slot[1]/2).distance);
  const sign=bearing(pivot,...c.target)<0?-1:1;
  const angle=bearing(q,x,z);
  const w=ease((Math.min(t,remaining)+.48)/1.65);
  return {x,z,angle,sign,name,w,turn:sign*clamp(sign*angle,-.25,1.52)};
 }
 // Roof ridges sit above and behind the address points on the pavement.
 // These anchors are for the marker only. The seated camera keeps its target.
 const ridge={250:[-160.1,110,353.2],935:[-257,114,-323],4010:[86,111,326]};
 // The live scene also covers a one-visit night preview. Its light takes
 // priority over saved preferences. No active effects means classic daylight.
 function landmarkFolder163(env,still){
  const light=env?.winter?(env.night?'winter-night/':'winter-day/'):(env?.night?'classic-night/':'');
  return still?'still/'+light:light;
 }
 function splitTour(pane,scene,camera){
  const engine=scene.getEngine(),canvas=engine.getRenderingCanvas();
  // At full split the viewport is shifted beneath the opaque film. Only
  // shade the live strip, with overscan for angled edges, rounding and FXAA.
  // Never scissor shadows, post-process draws, port holes or moving seams.
  let strip='',clipped=false;
  if(engine.enableScissor&&engine.disableScissor){
   scene.onBeforeDrawPhaseObservable.add(()=>{
    if(!strip||scene.activeCamera!==camera||panel.hidden)return;
    const w=engine.getRenderWidth(),h=engine.getRenderHeight();
    if(strip==='portrait')engine.enableScissor(0,Math.floor(h*.08),w,Math.ceil(h*.74));
    else engine.enableScissor(Math.floor(w*.18),0,Math.ceil(w*.64),h);
    clipped=true;
   });
   scene.onAfterDrawPhaseObservable.add(()=>{
    if(clipped){engine.disableScissor();clipped=false}
   });
  }
  const panel=document.createElement('div'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  panel.className='t144Frame';panel.hidden=true;panel.setAttribute('aria-hidden','true');
  panel.innerHTML='<div class="t144Crop"><div class="t144Lens"><img alt=""><video muted playsinline disablepictureinpicture preload="auto"></video></div><div class="t144Detail"><img alt=""></div></div>';
  const pointer=document.createElement('div');
  pointer.className='t144Direction';pointer.hidden=true;pointer.setAttribute('aria-hidden','true');
  pointer.innerHTML='<svg viewBox="0 0 64 60" aria-hidden="true"><g stroke-linejoin="round" stroke="white" stroke-width="1.2"><path d="M13 10L32 22L51 10V21L32 33L13 21Z" fill="white" opacity=".47"/><path d="M13 30L32 42L51 30V41L32 54L13 41Z" fill="white" opacity=".90"/></g></svg><span></span>';
  pane.prepend(panel,pointer);
  const film=panel.querySelector('video'),poster=panel.querySelector('img'),detail=panel.querySelector('.t144Detail img');
  film.muted=film.defaultMuted=true;film.playsInline=true;
  let current=null,shown=false,attempt=0,queued=null;
  // Keep at most one future compressed file. No second video decoder, even
  // for the 2 s transition from the plaza into the longer library film.
  let folder=null;
  function matchView(){
   const next=landmarkFolder163(window.__campus?.environment158?.scene,
     motion.matches||navigator.connection?.saveData===true);
   if(next!==folder){clear();folder=next;}
  }
  function download(s){
   const controller=new AbortController();
   const data=fetch('assets/tour144/landmarks/'+folder+s+'.bin?v=163snow2',{signal:controller.signal})
    .then(r=>r.ok?r.blob():null).catch(()=>null);
   return {s,controller,data,still:folder.startsWith('still/')};
  }
  function discardNext(){queued?.controller.abort();queued=null}
  function hide(){
   strip='';
   if(!film.paused)film.pause();
   if(!shown)return;
   pointer.hidden=true;
   shown=false;panel.hidden=true;canvas.style.removeProperty('translate');
  }
  function clear(){
   discardNext();hide();if(!current)return;
   ++attempt;current.controller.abort();
   film.removeAttribute('src');film.load();poster.removeAttribute('src');detail.removeAttribute('src');
   for(const url of current.urls)URL.revokeObjectURL(url);
   current=null;
  }
  async function prepare(s){
   const load=queued?.s===s?queued:null;
   if(load)queued=null;
   clear();
   const task=load||download(s);
   const rec=current={s,urls:[],controller:task.controller,ready:false,blocked:false};
   function url(blob){const u=URL.createObjectURL(blob);rec.urls.push(u);return u}
   try{
    // Keep the compressed movie out of the JS heap. Only inspect its header.
    const blob=await task.data;if(current!==rec||!blob||blob.size<12)return;
    const bytes=await blob.slice(0,12).arrayBuffer();if(current!==rec)return;
    const data=new DataView(bytes),a=12+data.getUint32(4,true),b=a+data.getUint32(8,true);
    if(data.getUint32(0)!==0x4e553600||a<=12||(task.still?b!==blob.size:b+8>blob.size))throw Error('Invalid landmark pack');
    rec.cover=url(blob.slice(12,a,'image/jpeg'));poster.src=rec.cover;
    if(b>a)detail.src=url(blob.slice(a,b,'image/jpeg'));
    if(film.style.opacity!=='0')film.style.opacity='0';
    if(!task.still&&!motion.matches)film.src=url(blob.slice(b,blob.size,'video/mp4'));
    await poster.decode();if(current===rec)rec.ready=true;
   }catch{ /* A missing insert leaves the complete moving view available. */ }
  }
  function sync(t,hold){
   if(!film.hasAttribute('src')||current.blocked||motion.matches||film.error){
    if(!film.paused)film.pause();film.style.opacity='0';return;
   }
   const target=Number.isFinite(film.duration)?Math.min(t,Math.max(0,film.duration-.055)):t;
   if(film.readyState>=1&&!film.seeking&&Math.abs(film.currentTime-target)>.19){
    film.currentTime=target;
   }
   if(hold){if(!film.paused)film.pause()}
   else if(film.paused&&!film.ended&&!current.starting){
    const rec=current,id=++attempt;rec.starting=true;
    film.play().catch(e=>{if(id===attempt&&e.name!=='AbortError')rec.blocked=true}).finally(()=>rec.starting=false);
   }
   if(film.readyState>=2&&!film.seeking&&film.style.opacity!=='1')film.style.opacity='1';
  }
  function update(chapters,index,time,selected,hold,look){
   if(!selected){clear();return}
   if(document.hidden){hide();return}
   matchView();
   const c=chapters[index],slot=highlights[c.s],style=cuts[c.s],t=time-c.at-(slot?.[0]||0);
   if(!look||!style||t<0||t>=slot[1]){
    hide();
    const next=style&&t<0?c:chapters[index+1];
    if(next&&cuts[next.s]&&next.at+highlights[next.s][0]-time<8){
     if(current?.s!==next.s)prepare(next.s);
    }else if(current&&current.s!==next?.s)clear();
    return;
   }
   if(current?.s!==c.s)prepare(c.s);
   if(!current?.ready)return;
   const next=chapters[index+1];
   if(!hold&&!queued&&next&&cuts[next.s]&&next.at+highlights[next.s][0]-time<10){
    queued=download(next.s);
   }
   // Skip a late download instead of flashing the facade as the bus leaves.
   if(current.enter==null&&slot[1]-t<2.2)return;
   if(current.enter==null)current.enter=hold?0:t;
   const left=look.sign>0,type=style,vertical=innerHeight>innerWidth;
   const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
   const p=motion.matches?1:Math.min(smooth((t-current.enter)/.51),smooth((slot[1]-t)/.44));
   const side=left?-1:1,slide=100*(1-p),shift=Math.max(0,(p-.36)/.64);
   if(!shown){
    panel.className='t144Frame '+type+(left?' fromLeft':'');
    panel.hidden=false;shown=true;current.progress=-1;
   }
   sync(t,hold);
   const circle=type==='port';
   strip=p===1&&!circle?(vertical?'portrait':'wide'):'';
   // Once settled, the split is static until the orientation or progress changes.
   if(current.progress!==p||current.vertical!==vertical){
    current.progress=p;current.vertical=vertical;
    panel.style.transform=circle?'scale('+(.7+.3*p)+')':vertical?'translate3d(0,'+(-slide)+'%,0)':'translate3d('+side*slide+'%,0,0)';
    panel.style.opacity=circle?String(p):'1';
    // A round insert leaves the corners visible. Reframe the camera
    // instead of exposing the background outside the WebGL canvas.
    canvas.style.translate=circle?'none':vertical?'0 '+(shift*12.8)+'vh':(-side*shift*22.5)+'vw 0';
   }
   // Reduced-motion and poster-only playback still get the facade close-up.
   const still=motion.matches||current.blocked||film.error||!film.hasAttribute('src');
   if(c.s===735){
    const frame=still&&t>=5.7&&detail.hasAttribute('src')?detail.src:current.cover;
    if(poster.src!==frame)poster.src=frame;
   }
   if(type==='double'){
    const fold=c.s===735?smooth((t-4.85)/.62):0;
    const inset=motion.matches?(c.s===735?1:0):Math.max(fold,1-smooth((t-1.04)/.53));
    if(current.inset!==inset){current.inset=inset;panel.style.setProperty('--unfold',inset*105+'%')}
   }
   // 102 crosses the annex sightline, and the 300 approach runs
   // below a deck. Keep the films playing when their targets are hidden.
   const marker=c.s===735?1-ease((t-12.0)/.46):c.s===2640?ease((t-2.65)/.44):1;
   const hidden=p<.72||marker<=0;
   if(pointer.hidden!==hidden)pointer.hidden=hidden;
   if(!pointer.hidden){
    const nx=look.px+(vertical||circle?0:-side*shift*.225);
    const ny=look.py+(vertical&&!circle?shift*.128:0);
    const lo=vertical?.18:left?.62:.11,hi=vertical?.82:left?.89:.38;
    const edge=nx<lo-.025||nx>hi+.025||!look.ahead||c.s===2480||c.s===2640;
    const label=look.name+(edge?' 방향':'');
    if(pointer.lastChild.textContent!==label)pointer.lastChild.textContent=label;
    // Respect the sloped seam and keep the label out of the mobile controls.
    const pin=clamp(nx,lo,hi);
    const seam=(type==='slash'||type==='double') ? .48-.0672*(left?1-pin:pin) : .48;
    // Only measure on entry and resize, never on every animation frame.
    if(!current.bounds||current.bounds.w!==innerWidth||current.bounds.h!==innerHeight){
     current.bounds={w:innerWidth,h:innerHeight,bar:pane.querySelector('.t144Top').getBoundingClientRect().bottom,tag:pointer.offsetHeight,inset:circle?panel.offsetTop+panel.offsetHeight:0};
    }
    const {bar,tag,inset}=current.bounds;
    const minTip=vertical?((circle?inset:seam*innerHeight)+tag+10)/innerHeight:(bar+tag+14)/innerHeight;
    // The pointer follows the moving roof without relaying out its text.
    const px=Math.round(pin*innerWidth*2)*.5;
    const py=Math.round(clamp(ny,minTip,vertical?.684:.56)*innerHeight*2)*.5;
    if(current.px!==px||current.py!==py){
     pointer.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-100%)';
     current.px=px;current.py=py;
    }
    const alpha=Math.min(1,(p-.72)/.28)*marker;
    if(current.alpha!==alpha){pointer.style.opacity=String(alpha);current.alpha=alpha}
   }
  }
  function jump(s){
   hide();
   if(!cuts[s]){clear();return}
   matchView();
   if(current?.s!==s){prepare(s);return}
   // A pre-rolled film can already be loaded when Next is pressed.
   current.enter=null;
   if(film.readyState>=1)film.currentTime=0;
  }
  return {update,clear,jump,hold:()=>film.pause(),hide};
 }
 function create({B,scene,world,player,camera,rig,shuttle,view,residency,sky,board,walk,home,canResume,notice}){
  const V=(...a)=>new B.Vector3(...a),sim=shuttle.sim,at=shuttle.at;
  const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
  const x=icon('<path d="m6 6 12 12M6 18 18 6"/>'),busIcon=icon('<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M5 7h14M5 13h14M8 16h1m6 0h1M7 19v2m10-2v2"/>');
  const next=icon('<path fill="currentColor" d="M6 5v14l10-7z"/><path d="M19 5v14"/>');
  const cameraIcon=icon('<path d="M8 6l2-3h4l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="4"/>');
  const songIcon=icon('<path d="M10 17V5l10-2v12M10 9l10-2"/><ellipse cx="6.5" cy="17.5" rx="3.5" ry="2.6"/><ellipse cx="16.5" cy="15.5" rx="3.5" ry="2.6"/>');
  const voiceIcon=on=>icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/>'+(on?'<path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>':'<path d="m16 10 5 5m-5 0 5-5"/>'));
  const btn=(id,name,body)=>'<button type="button" data-t="'+id+'" aria-label="'+name+'" title="'+name+'">'+body+'</button>';
  const pane=document.createElement('section'),back=document.createElement('div');
  pane.id='tour144';pane.hidden=true;pane.tabIndex=-1;pane.setAttribute('aria-label','캠퍼스 투어');
  pane.innerHTML='<div class="t144Top"><div class="t144Place">'+busIcon+'<b>캠퍼스 투어</b><span></span></div><div>'+btn('song','투어 음악',songIcon)+btn('view','시점 바꾸기',cameraIcon+'<span>버스 투어</span>')+btn('quit','투어 종료',x)+'</div></div>'+
   '<div class="t144Panel"><div class="t144Story"><img alt=""><div><small>가이드 자하</small><p aria-live="polite"></p></div></div><div class="t144Rail" role="progressbar" aria-label="투어 진행률" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="t144Tools">'+
    btn('voice','음성 해설 켜기',voiceIcon(false)+'<span>해설</span>')+'<div>'+btn('prev','이전 장소','<span style="display:flex;transform:rotate(180deg)">'+next+'</span>')+btn('play','일시정지','')+btn('next','다음 장소',next)+'</div>'+btn('walk','근처 정류장에서 내리기','내리기')+'</div></div>'+
   '<div class="t144Toast" hidden role="status"></div><div class="t144Shade" hidden><div class="t144Center" role="dialog" aria-modal="true" aria-labelledby="tourQuestion144"><strong id="tourQuestion144"></strong><p></p><div></div></div></div>';
  back.id='tourReturn144';back.hidden=true;back.innerHTML=btn('resume','투어 이어 타기',busIcon+'투어 이어 타기')+btn('discard','투어 이어 타기 닫기',x);
  document.body.append(pane,back);
  const inserts=splitTour(pane,scene,camera);
  const el=sel=>pane.querySelector(sel),control=id=>el('[data-t="'+id+'"]'),label=(b,t)=>{b.title=t;b.setAttribute('aria-label',t)};
  const screen=el('.t144Shade'),story=el('.t144Story p'),rail=el('.t144Rail'),toast=el('.t144Toast');
  let bus,ride=null,cycle=sim.cycle,chapters=[],active=false,loading=false,paused=false,time=0,index=-1,mode=0,voice=false;
  let prevRange=view.level,prevFog=scene.fogDensity,last=null,clockId=0,prompt='',timer,drag,az=0,elv=0,spin=0,prevFov=.9,prevNear=.15,autoMode='',returning=false,firstWalk=true,completed=false;
  const names=['버스 투어','2층 왼쪽 창가','버스 따라가기','2층 오른쪽 창가','상공 시점','2층 정면 고정'],events=new AbortController(),opts={signal:events.signal};
  function tell(text){clearTimeout(timer);toast.textContent=text;toast.hidden=false;timer=setTimeout(()=>toast.hidden=true,2300)}
  // Local, pre-timed Korean narration. Keep one player across chapters, including
  // silent intervals, so a chapter boundary never requires a new touch on iOS.
  let musicOn=true,scoreLevel=-1;
  function score(level){
   if(scoreLevel===level)return;
   scoreLevel=level;window.CampusMusic127?.setTourGain(level);
  }
  function songButton(){
   const b=control('song');b.setAttribute('aria-pressed',String(musicOn));label(b,musicOn?'투어 음악 끄기':'투어 음악 켜기');
   window.CampusMusic127?.setTourPlayback?.(active,active&&(!musicOn||loading||awaitingIntro||paused||!!prompt));
  }
  let audio=null,playId=0,trackURL='',ownTrack=false,preparing=false;
  let awaitingIntro=false,waitMs=0;
  function armIntro(){
   awaitingIntro=voice&&time===0;waitMs=0;
   if(awaitingIntro&&audio?.readyState)audio.currentTime=0;
  }
  // Some local/share hosts return 200 even for byte ranges. A compressed blob
  // stays seekable on those hosts without decoding a whole lap into RAM.
  async function prepareTrack(){
   if(trackURL||preparing)return;
   preparing=true;
   const rideId=clockId;
   try{
    if(window.CampusMusic127?.guideTrack){
     trackURL=await window.CampusMusic127.guideTrack();
    }else{
     const response=await fetch('assets/tour144/guide-ko.m4a?v=144t',opts);
     if(!response.ok)throw Error('Tour track unavailable');
     const blob=await response.blob();
     if(!events.signal.aborted){trackURL=URL.createObjectURL(blob);ownTrack=true}
    }
   }catch{if(rideId===clockId&&voice&&active)noVoice()}
   finally{preparing=false}
  }
  function hush(){++playId;if(audio&&!audio.paused)audio.pause()}
  function voiceButton(){
   const b=control('voice');b.innerHTML=voiceIcon(voice)+'<span>음성 해설</span>';b.setAttribute('aria-pressed',String(voice));label(b,voice?'음성 해설 끄기':'음성 해설 켜기');
   score(active?(voice ? .36 : .88):1);songButton();
  }
  function noVoice(){
   hush();awaitingIntro=false;voice=false;voiceButton();
   if(audio){audio.onerror=null;audio.onloadedmetadata=null;audio.removeAttribute('src');audio.load();audio=null}
   if(active)tell('해설을 불러오지 못했어요. 자막으로 계속 안내할게요.');
  }
  function align(){
   if(awaitingIntro||!audio||!audio.readyState||!voice||audio.seeking)return;
   if(Math.abs(audio.currentTime-time)>.38)audio.currentTime=time;
  }
  function narrate(){
   if(!voice||!active||loading||paused||prompt||document.hidden||residency&&!residency.ready())return;
   try{
    if(!trackURL){prepareTrack();return}
    if(!audio){
     audio=window.CampusMusic127?.guidePlayer?.()||new Audio();audio.preload='auto';audio.onloadedmetadata=align;
     audio.onerror=()=>{if(active&&voice)noVoice()};
     if(audio.src!==trackURL)audio.src=trackURL;
    }
    if(audio.error){noVoice();return}
    align();
    if(audio.paused&&time<cycle-.08){
     const id=++playId;
     audio.play().catch(()=>{if(playId===id&&voice&&active)noVoice()});
    }
   }catch{noVoice()}
  }
  function setPause(value){
   paused=value;last=null;const b=control('play');label(b,paused?'계속 재생':'일시정지');b.innerHTML=icon(paused?'<path fill="currentColor" d="M7 4v16l12-8Z"/>':'<path stroke-width="4" d="M8 6v12m8-12v12"/>');
   songButton();if(paused){hush();inserts.hold()}else if(!loading)narrate();
  }
  function ask(kind,title,detail,actions){
   hush();inserts.hold();prompt=kind;songButton();screen.hidden=false;el('#tourQuestion144').textContent=title;el('.t144Center p').textContent=detail;
   const row=el('.t144Center div'),ending=kind==='finish';
   screen.classList.toggle('t144Finish',ending);row.replaceChildren();
   for(const [i,[id,name]] of actions.entries()){
    const b=document.createElement('button');b.type='button';b.dataset.t=id;b.textContent=name;if(id==='finishPhoto')b.insertAdjacentHTML('afterbegin',cameraIcon);
    if(ending?i===0:i===actions.length-1)b.className='t144Primary';row.append(b);
   }
   el('.t144Panel').inert=el('.t144Top').inert=true;row.querySelector('.t144Primary').focus({preventScroll:true});
  }
  function dismiss(){screen.hidden=true;prompt='';songButton();last=null;el('.t144Panel').inert=el('.t144Top').inert=false;pane.focus({preventScroll:true})}
  // With all of campus visible, three high-resolution shadow cascades can
  // dominate a slow desktop. Reuse only the previous frame on steady rides.
  // Keep the map size, geometry, film and saved quality settings intact.
  let tourShadow=null,late=0,seen=0,balanced=false,shadowChapter=-1,shadowMode=-1;
  const shadowEye=V(0,0,0),shadowRay=V(0,0,0),ray=V(0,0,0);
  let shadowFov=0;
  function restoreShadow(){
   if(tourShadow&&tourShadow.refreshRate===2)tourShadow.refreshRate=1;
   tourShadow=null;late=seen=0;balanced=false;shadowChapter=shadowMode=-1;
  }
  function shadowCadence(dt,cut,aim){
   if(residency)return;
   if(!tourShadow){
    const map=scene.lights.find(l=>l.getShadowGenerator?.()?.getShadowMap?.())?.getShadowGenerator().getShadowMap();
    if(!map||map.refreshRate!==1)return;
    tourShadow=map;
   }
   if(!balanced&&dt>0&&!cut){
    if(dt>.024)late++;
    if(++seen===24){balanced=late>=10;seen=late=0}
   }
   if(!balanced)return;
   aim.subtractToRef(camera.position,ray);ray.normalize();
   const changed=cut||index!==shadowChapter||mode!==shadowMode||Math.abs(camera.fov-shadowFov)>.025||
    B.Vector3.DistanceSquared(shadowEye,camera.position)>9||B.Vector3.Dot(ray,shadowRay)<.999;
   const rate=dt>0&&!changed&&!drag&&index>0&&index<chapters.length-1?2:1;
   if(tourShadow.refreshRate!==rate)tourShadow.refreshRate=rate;
   shadowEye.copyFrom(camera.position);shadowRay.copyFrom(ray);
   shadowFov=camera.fov;shadowChapter=index;shadowMode=mode;
  }
  function reset(){
   restoreShadow();bus?.gate?.clear();inserts.clear();awaitingIntro=false;
   ++clockId;active=false;loading=false;prompt='';returning=false;drag=null;back.hidden=true;pane.hidden=true;toast.hidden=true;clearTimeout(timer);
   document.body.classList.remove('tour144');hush();voiceButton();bus?.setEnabled(false);rig.visibility(1);
   view.set(prevRange,false);camera.minZ=prevNear;camera.fov=prevFov;scene.fogDensity=prevFog;residency?.showStatus(false);
  }
  function finish(){
   // A replay or return from the alighting prompt is still the same tour visit.
   if(!completed){completed=true;window.Community107?.tour?.('complete')}
   ask('finish','정문에 도착했어요','캠퍼스 한 바퀴를 마쳤어요.',[
    ['finishPhoto','정문 기념사진'],['finishCollege','내 단과대 찾아가기'],['finishWalk','자유롭게 둘러보기'],
    ['home','첫 화면'],['replay','다시 타기']
   ]);
  }
  function getOff(action){
   const lastStop=action!=='alight';
   const stop=lastStop?shuttle.stops[0]:ride.closest(time),point=shuttle.safeAlight(stop);
   if(!point&&lastStop){ask('blocked','지금은 내리기 어려워요','잠시 후 다시 시도해 주세요.',[['home','첫 화면'],['cancel','완주 화면으로']]);return}
   if(!point){ask('blocked','이곳은 내리기 어려워요','다음 장소에서 다시 시도해 주세요.',[['home','첫 화면'],['cancel','계속 타기']]);return}
   reset();returning=!lastStop;back.hidden=!returning;
   walk(point,facing(stop),firstWalk,action);firstWalk=false;
  }
  function viewMode(n,notify=true){mode=n;az=elv=spin=0;drag=null;control('view').querySelector('span').textContent=names[mode];label(control('view'),names[mode]+' · 시점 바꾸기');if(notify)tell(names[mode])}
  function seek(n){
   const dest=chapters[clamp(n,0,chapters.length-1)];
   if(mode===0)inserts.jump(dest.s);else inserts.clear();
   window.CampusMusic127?.tourLogo?.(null);
   time=dest.time;index=-1;last=null;az=elv=spin=0;drag=null;hush();armIntro();songButton();toast.hidden=true;
  }
  async function begin(resume=false){
   if(active)return;
   const id=++clockId;lastFocus=-1;
   active=loading=true;returning=false;back.hidden=true;pane.hidden=false;document.body.classList.add('tour144');
   prevRange=view.level;prevNear=camera.minZ;prevFov=camera.fov;prevFog=scene.fogDensity;board();rig.visibility(0);shuttle.visuals.forEach(v=>v.setEnabled(false));
   el('.t144Story img').src='assets/title125/baekhak.webp?v=141';
   dismiss();story.textContent='투어버스에 탑승하고 있어요.';el('.t144Place b').textContent='캠퍼스 투어';el('.t144Place span').textContent='';
   el('.t144Panel').inert=true;control('view').disabled=true;lastProgress=-1;rail.firstChild.style.transform='scaleX(0)';
   index=-1;last=null;if(!resume){time=0;firstWalk=true;completed=false;voice=musicOn=true;viewMode(0,false)}
   armIntro();voiceButton();setPause(false);prepareTrack();
   try{
    await Promise.all([import('./tour-story144.js?v=144t'),import('./tour-bus144.js?v=144s'),import('./tour-gate144.js?v=144r')]);
    if(id!==clockId)return;
    cycle=window.TourDuration144??sim.cycle;
    ride=ridePlan(sim,shuttle.roadDistance,window.TourStory144,cycle);chapters=ride.chapters;
    if(!bus){
     const candidate=await window.TourBus144.create(B,scene);
     if(id!==clockId){candidate.dispose();return}
     bus=candidate;bus.gate=window.TourGate144.create({B,scene,bus,world,camera,pane});bus.root.getChildMeshes().forEach(m=>{m.metadata={...m.metadata,renderRole99:'actor'};m.isPickable=false;view.register(m,'actor')});
    }
    const tourRange=()=>residency?4:5;
    view.set(tourRange(),false);bus.setEnabled(true);loading=false;songButton();camera.minZ=.055;scene.fogDensity=.00072;sky.setEnabled(true);camera.mode=B.Camera.PERSPECTIVE_CAMERA;
    el('.t144Panel').inert=!!prompt;control('view').disabled=false;
    if(!resume)window.Community107?.tour?.('start');
   }catch(err){
    if(id!==clockId)return;
    console.warn('Tour could not start',err);ask('failure','버스를 준비하지 못했어요','연결을 확인한 뒤 다시 시도해 주세요.',[['home','첫 화면'],['retry','다시 시도']]);
   }
  }
  function act(id){
   if(id==='discard'){back.hidden=true;returning=false;return}
   if(id==='resume'){if(returning&&canResume())begin(true);else if(returning)notice('현재 동작을 마친 뒤 다시 타세요.');return}
   if(!active)return;
   if(id==='home'){
    window.CampusMusic127?.leave();reset();home();
    // The title has no scene render loop. Release distant tour cells here.
    if(residency){
     const now=performance.now();
     residency.setFocus([player.position],view.level,now,true);
     view.update(now,true);
    }
    return;
   }
   if(id==='retry'){reset();begin();return}
   if(id==='cancel'){dismiss();el('.t144Panel').inert=loading;return}
   if(id==='quit'){ask('quit','투어를 마칠까요?','첫 화면으로 돌아가면 투어가 처음부터 시작돼요.',[['home','첫 화면으로'],['cancel','계속 타기']]);return}
   if(loading)return;
   if(prompt==='finish'&&['finishWalk','finishPhoto','finishCollege'].includes(id)){getOff(id);return}
   if(prompt==='stop'&&id==='alight'){getOff(id);return}
   if(id==='replay'&&prompt==='finish'){dismiss();seek(0);viewMode(0,false);setPause(false);return}
   if(prompt)return;
   if(id==='walk'){const stop=ride.closest(time);ask('stop',stop.name+'에서 내릴까요?','가까운 정류장에서 자유롭게 둘러보세요. 투어는 여기서 이어 탈 수 있어요.',[['cancel','계속 타기'],['alight','내리기']]);return}
   if(id==='song'){musicOn=!musicOn;songButton();tell(musicOn?'투어 음악을 켰어요.':'투어 음악을 껐어요.')}
   if(id==='voice'){hush();voice=!voice;if(!voice)awaitingIntro=false;voiceButton();if(voice){narrate();if(voice)tell('음성 해설을 켰어요.')}else tell('음성 해설을 껐어요.')}
   if(id==='play')setPause(!paused);
   if(id==='prev'||id==='next')seek(index+(id==='next'?1:-1));
   if(id==='view')viewMode((mode+1)%names.length);
  }
  const click=e=>{const b=e.target.closest('button[data-t]');if(b&&!b.disabled)act(b.dataset.t)};
  pane.addEventListener('click',click);back.addEventListener('click',click);
  function keys(e){
   if(!active||e.metaKey||e.ctrlKey||e.altKey)return;
   e.stopImmediatePropagation();
   if(e.type==='keyup'||e.repeat)return;
   if(e.key==='Escape'){e.preventDefault();if(!prompt)act('quit');else if(['quit','stop','blocked'].includes(prompt))act('cancel');return}
   if(e.key==='Tab'){
    const buttons=[...pane.querySelectorAll('button')].filter(b=>!b.disabled&&!b.closest('[inert]')&&b.getClientRects().length);
    if(buttons.length){e.preventDefault();let n=buttons.indexOf(document.activeElement);buttons[(n+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}
   }
   if(prompt||loading)return;
   if(e.code==='Space'&&e.target===pane){e.preventDefault();act('play')}
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();act(e.key==='ArrowRight'?'next':'prev')}
  }
  window.addEventListener('keydown',keys,{...opts,capture:true});window.addEventListener('keyup',keys,{...opts,capture:true});
  pane.onpointerdown=e=>{if(e.target!==pane||prompt||loading||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};pane.setPointerCapture(e.pointerId)};
  pane.onpointermove=e=>{if(drag?.id!==e.pointerId)return;az-=(e.clientX-drag.x)*.006;elv=clamp(elv+(e.clientY-drag.y)*.005,-.38,.5);drag.x=e.clientX;drag.y=e.clientY;spin=performance.now()+2700};
  pane.onpointerup=pane.onpointercancel=pane.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
  document.addEventListener('visibilitychange',()=>{last=null;if(document.hidden){inserts.hold();hush();drag=null}},opts);
  window.addEventListener('pagehide',()=>{last=null;hush()},opts);
  scene.onDisposeObservable.addOnce(()=>{events.abort();inserts.clear();hush();if(ownTrack&&trackURL)URL.revokeObjectURL(trackURL);pane.remove();back.remove();clearTimeout(timer)});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let look=null;
  // A shoulder shot can cross either side even with a small look angle.
  // Fade the near rail over the last 24 cm, never the rim across the road.
  function sideRail(parts,offset){
   const opacity=1-ease((offset-1.01)/.24);
   for(const part of parts){
    if(part.isVisible!==(opacity>0))part.isVisible=opacity>0;
    if(part.visibility!==opacity)part.visibility=opacity;
   }
  }
  function rails(x){sideRail(bus.leftRail,-x);sideRail(bus.rightRail,x)}
  function shot(p,cue,local,duration,now,dt){
   const portrait=innerWidth<innerHeight,aspect=innerWidth/innerHeight;
   const q=at(p.distance),r=bus.root,a=at(p.distance-3.15),b=at(p.distance+3.25);
   r.position.set(q.x,q.y,q.z);r.rotation.y=Math.atan2(q.tx,q.tz);r.rotation.x=-Math.atan2(b.y-a.y,6.4);r.computeWorldMatrix(true);
   for(const w of bus.wheelPivots)w.rotation.x=p.distance/.49;
   const door=p.dwell?clamp(Math.min(4-p.remaining,p.remaining)*1.8,0,1):0;if(bus.doorOpen[0]!==door)bus.setDoorOpen(door);
   look=mode===0?sightline(cue,q,local,at,ride):null;
   const rel=(x,y,z)=>B.Vector3.TransformCoordinates(V(x,y,z),r.getWorldMatrix());
   function shoulder(line,fov,mix){
    const right=V(line.z,0,-line.x).normalize();
    const up=B.Vector3.Cross(line,right);
    const front=rel(-.687,3.76,3.98);
    const depth=portrait?2.36:2.28;
    const dx=portrait?-.245:clamp(-.24+mix*(.24+(look?.sign||0)*.145),-.24,.15);
    const round=cuts[cue.s]==='port';
    const dy=portrait?.685+(round?.018:-.098)*mix:innerHeight<=500?.645:.678;
    const size=2*depth*Math.tan(fov/2);
    const eye=front.subtract(line.scale(depth)).subtract(right.scale(dx*aspect*size)).add(up.scale((dy-.5)*size));
    return {eye,aim:eye.add(line.scale(16)),fov};
   }
   function arriveView(){
    return shoulder(rel(0,3.68,16).subtract(rel(0,4.21,4.03)).normalize(),portrait?1.34:Math.min(1.12,2*Math.atan(1.16/aspect)),0);
   }
   const book=bus.gate.shot({cue,local,duration,mode,portrait,aspect,at,roadDistance:shuttle.roadDistance,arriveView});
   if(book){
    rails(0);
    autoMode=book.kind;az=elv=0;player.position.copyFrom(book.aim);
    camera.minZ=book.near??.12;camera.position.copyFrom(book.eye);camera.fov=book.fov;camera.setTarget(book.aim);return book.aim;
   }
   player.position.copyFrom(r.position);player.position.y+=1.53;
   const [into=0,span=duration]=highlights[cue.s]||[];
   let kind=mode?['','upper','follow','window','drone','ride'][mode]:tourShot(cue,local,duration);
   // Only the bookends own the full frame. The moving lane remains the
   // main camera beneath all of the intermediate shots.
   if(kind==='place'&&cue.s!==5060)kind='ride';
   if((drag||now<spin)&&autoMode&&mode===0&&autoMode==='ride')kind=autoMode
   else {az*=Math.exp(-dt*3);elv*=Math.exp(-dt*3)}
   if(kind!==autoMode){az=elv=0;autoMode=kind}
   let eye,aim,fov=portrait?1.12:.85;
   if(kind==='opening'){
    const u=Math.min(1,local/6.35),t=u*(1.21-.21*u),x=-318.55,z=820.21,y=world.terrain(x,z);
    const compact=!portrait&&innerHeight>520?Math.min(1,Math.max(0,(700-innerHeight)/170)):0;
    eye=V(x+11.4-12.85*t,y+7.4-3.6*t,z+43-(portrait?3.4:8.35)*t);
    aim=V(x-.28-.57*t,y+6.37-1.75*compact,z);
    fov=portrait?2*Math.atan((.34+.042*t)/Math.min(aspect,.49)):.82+.11*compact;
   }else if(kind==='guide'){
    eye=rel(.06,1.92,1.42);aim=rel(.19,1.73,3.45);fov=portrait?1.17:.94;
   }else if(kind==='ride'){
    // The deck floor is 3.02 above the lane and the windshield ends at
    // 3.98. Keep both forward and tracking views at seated eye height.
    const eyeHeight=4.21;
    eye=rel(0,eyeHeight,4.03);
    const ahead=at(p.distance+20),lead=(ahead.x-q.x)*q.tz-(ahead.z-q.z)*q.tx;
    const approach=cue.s===4880?ease((duration-local)/.65):1;
    aim=rel(approach*clamp(lead*.40,-1.65,1.65),eyeHeight-.53+approach*clamp((ahead.y-q.y)*.15,-.46,.46),16);
    fov=portrait?1.34:Math.min(1.12,2*Math.atan(1.16/aspect));
    if(look&&look.w&&!reduced.matches){
     const w=look.w,side=look.sign,normal=aim.subtract(eye);
     const yaw=Math.atan2(normal.x,normal.z),target=Math.atan2(q.tx,q.tz)+look.turn;
     const delta=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
     const h=(cue.s===735?103+26*ease((local-5.78)/1.2):world.terrain(look.x,look.z)+cue.height)-eye.y;
     const pitch=Math.atan2(normal.y,Math.hypot(normal.x,normal.z));
     const round=cuts[cue.s]==='port';
     const lift=round&&portrait?.165*w:0;
     const pan=round&&!portrait?side*Math.atan(.34*aspect*Math.tan(fov/2))*w:0;
     const tilt=pitch*(1-w)+clamp(Math.atan2(h,Math.hypot(look.x-q.x,look.z-q.z))-.068,-.13,.22)*w+lift;
     const head=yaw+delta*w-pan;
     eye=B.Vector3.Lerp(eye,rel(.53*side,eyeHeight,4.03),w);
     aim=eye.add(V(Math.sin(head),Math.tan(tilt),Math.cos(head)).scale(14));
    }
   }else if(kind==='upper'||kind==='window'){
    const side=kind==='upper'?-1:1;
    eye=rel(side*.44,4.10,4.03);
    aim=rel(side*10,4.38,9.67);
    fov=portrait?1.34:Math.min(1.12,2*Math.atan(1.16/aspect));
   }else if(kind==='hero'){
    const pan=clamp((local-15)/2.35,0,1);
    eye=rel((portrait?5.1:9.55)-pan*2.1,6.4-pan*1.7,portrait?15.7:13.5+pan*1.4);
    aim=rel(0,1.26,portrait?1.8:.6);fov=portrait?1.095:.635;
   }else if(kind==='place'){
    const u=clamp((local-into)/Math.min(span,duration-into),0,1),angle=.23*(u-.5);
    const [x,z]=cue.target,dx=8,dz=65,dy=19,k=(portrait?clamp(.73/aspect,1.15,1.75):1)*(1.055-.09*u);
    const h=world.terrain(x,z)+cue.height;
    eye=V(x+(dx*Math.cos(angle)-dz*Math.sin(angle))*k,h+dy*k,z+(dz*Math.cos(angle)+dx*Math.sin(angle))*k);
    aim=V(x,h-(portrait?1:0),z);fov=portrait?1.09:.77;
   }else{
    const front=kind==='front',high=kind==='drone';
    const dist=front?15:high?49:20;
    const look=at(p.distance+(front?-2:high?4:3));
    const pos=at(p.distance+(front?dist:-dist));
    const side=front?(portrait?-1.75:-3.25):high?-8:1.85;
    eye=V(pos.x+side*pos.tz,pos.y+(high?39:front?4.3:7.5),pos.z-side*pos.tx);
    aim=V(look.x,look.y+(high?2:front?1.5:1.55),look.z);
    fov=portrait?1.16:front ? .67 : .84;
   }
   // Follow the same passenger who just boarded. Use the seat as the pivot
   // so the open deck, cat and city remain in the same world-space shot.
   const cat=bus.frontPassenger,third=kind==='ride'&&mode===0;
   const turn=third&&look&&!reduced.matches?look.turn*look.w:0;
   cat.mesh.parent.rotation.y=.29*turn;
   cat.pose('',time,'seat','tourLook144',.67*turn);
   if(third){
    ({eye,aim}=shoulder(aim.subtract(eye).normalize(),fov,look&&!reduced.matches?look.w:0));
   }
   if(Math.abs(az)+Math.abs(elv)>.0005){
    const inside=kind==='upper'||kind==='window'||kind==='guide'||kind==='ride',vec=inside?aim.subtract(eye):eye.subtract(aim);
    const len=vec.length(),a=Math.atan2(vec.x,vec.z)+az,angle=clamp(Math.asin(vec.y/len)+elv,inside?-.75:kind==='place'?-.28:.12,1.4);
    const off=V(Math.sin(a)*Math.cos(angle),Math.sin(angle),Math.cos(a)*Math.cos(angle)).scale(len);
    if(inside)aim=eye.add(off);else eye=aim.add(off);
   }
   // Under the shared 301–300 deck the lowest girder clears the lane by
   // 4.2 m. Ease down to the seated view before the slab and rise beyond it.
   if((cue.s===2480||cue.s===2640)&&['ride','upper','window'].includes(kind)){
    const under=ease((q.z+1002)/19)*ease((-920-q.z)/16);
    const drop=under*Math.max(0,eye.y-q.y-3.94);
    eye.y-=drop;aim.y-=drop;
   }
   // Keep both rails continuous right up to the sides of the viewport.
   // Do not use the near plane to carve out a seat-sized opening.
   rails(third?(eye.x-q.x)*Math.cos(r.rotation.y)-(eye.z-q.z)*Math.sin(r.rotation.y):0);
   camera.minZ=third ? .12 : kind==='place'?1:kind==='guide'?.055:.5;
   camera.position.copyFrom(eye);camera.fov=fov;camera.setTarget(aim);
   if(look){
    // Project the actual roof anchor in the bus view before the split offset.
    const forward=aim.subtract(eye).normalize(),right=V(forward.z,0,-forward.x).normalize();
    const up=B.Vector3.Cross(forward,right);
    const top=ridge[cue.s];
    const height=top?top[1]:cue.s===735?113+25*ease((local-5.78)/1.2):world.terrain(look.x,look.z)+cue.height;
    const delta=V(top?top[0]:look.x,height,top?top[2]:look.z).subtract(eye),depth=B.Vector3.Dot(forward,delta);
    const unit=.5/(Math.max(1,depth)*Math.tan(fov/2));
    look.ahead=depth>1;
    look.px=.5+B.Vector3.Dot(delta,right)*unit/aspect;
    look.py=.5-B.Vector3.Dot(delta,up)*unit;
   }
   return aim;
  }
  function tick(now){
   if(loading||!bus)return false;
   const pending=residency&&!residency.ready();
   const elapsed=last===null||paused||prompt||pending||document.hidden?0:Math.max(0,now-last);
   last=now;
   // WebKit can report playing while its media clock still reads zero. Draw
   // the gate, but never seek past the greeting to catch up with wall time.
   const dt=awaitingIntro?0:Math.min(elapsed/1000,.2);
   if(awaitingIntro&&elapsed){
    waitMs+=elapsed;
    if(audio&&audio.src===trackURL&&!audio.paused&&!audio.seeking&&audio.readyState>=2&&audio.currentTime>0){
     time=Math.min(audio.currentTime,.25);awaitingIntro=false;songButton();
    }else if(waitMs>=8000)noVoice();
   }
   time=Math.min(cycle,time+dt);
   if(time>=cycle&&!prompt)finish();
   const i=chapters.findLastIndex(c=>c.time<=time),cue=chapters[i],local=time-cue.time,duration=(chapters[i+1]?.time??cycle)-cue.time;
   if(index!==i){
    index=i;el('.t144Place b').textContent=cue.title;el('.t144Place span').textContent=(index+1)+' / '+chapters.length;
    control('view').disabled=cue.s===5060;
    if(cue.s===5060&&mode)viewMode(0,false);
    control('prev').disabled=!i;control('next').disabled=i===chapters.length-1;
   }
   const progress=time/cycle;
   const percent=String(Math.round(progress*100));
   if(lastProgress!==progress){rail.firstChild.style.transform='scaleX('+progress+')';lastProgress=progress}
   if(rail.getAttribute('aria-valuenow')!==percent)rail.setAttribute('aria-valuenow',percent);
   const previous=autoMode,p=ride.vehicle(time),aim=shot(p,cue,local,duration,now,dt);
   // A camera cut can cross campus in one frame. Refresh both the visible
   // set and mobile residency before drawing any of the new view.
   const cut=previous!==autoMode || (dt===0&&lastFocus!==index);
   residency?.startStreaming();residency?.setFocus([player.position,camera.position,aim],view.level,now,cut);
   lastFocus=index;residency?.showStatus(true);view.update(now,cut);
   if(residency&&!residency.ready()){hush();inserts.hold();return false}
   shadowCadence(dt,cut,aim);
   inserts.update(chapters,index,time,mode===0,paused||!!prompt,look);
   const line=awaitingIntro?'투어버스에 탑승하고 있어요.':cue.lines[cue.lineTimes.findLastIndex(t=>t<=local)];
   if(story.textContent!==line)story.textContent=line;
   const breathing=(local>cue.voiceEnd+.03&&local<duration-.36)||
    (cue.musicBreaks?.some(([a,b])=>local>a+.03&&local<b-.32)??false);
   const ending=cue.s===5060&&mode===0,logo=ending?local-cue.logoAt:null;
   window.CampusMusic127?.tourLogo?.(musicOn&&!prompt&&!paused?logo:null);
   score(ending && logo>-.65 ? .10 : !voice ? .88 : breathing ? .56 : .36);
   narrate();return true;
  }
  let lastFocus=-1,lastProgress=-1;
  return {begin,tick,reset,get active(){return active},get holding(){return !drag&&(paused||!!prompt)},state:()=>({active,loading,paused,prompt,time,chapter:index,mode,shot:autoMode,voice,audioTime:audio?.currentTime??null,audioPlaying:!!audio&&!audio.paused,returning,cycle,chapters:chapters.map(c=>[c.title,c.time])})};
 }
 return {create,timetable,nearest,facing,ridePlan,tourShot,sightline,landmarkFolder163};
});
