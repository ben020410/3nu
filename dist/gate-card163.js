// The photo and its message stay in this browser. Only a fixed action code reaches analytics.
export async function openGateCard(onExit,signal,dayPhoto){
  const style=document.createElement('link');
  style.dataset.optionalRuntime='';style.rel='stylesheet';style.href='gate-card163.css?v=163';
  const remove=()=>style.remove();
  if(signal.aborted)return;
  signal.addEventListener('abort',remove,{once:true});
  try{
    await new Promise((resolve,reject)=>{
      style.onload=resolve;style.onerror=reject;
      document.head.append(style);
    });
  }catch(e){remove();throw e}
  if(signal.aborted)return;
  signal.removeEventListener('abort',remove);
  const panel=document.createElement('dialog');
  panel.id='gateCard163';
  panel.setAttribute('aria-labelledby','g163Title');
  const icon=path=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
  panel.innerHTML=`
   <div class="g163wrap">
    <div class="g163bar">
     <img src="assets/title105/logo.webp" alt="3NU" width="74">
     <button type="button" data-home>첫 화면 ${icon('<path d="m9 5 7 7-7 7"/>')}</button>
    </div>
    <div class="g163body">
     <div class="g163paper">
      <img id="g163Print" hidden alt="눈 쌓인 서울대 정문 앞에서 손을 흔드는 솔이">
      <p id="g163Load" role="status">정문 사진을 불러오고 있어요</p>
     </div>
     <div class="g163tools">
      <h1 id="g163Title" tabindex="-1" autofocus>서울대 합격 축하 엽서</h1>
      <div class="g163toggle" role="group" aria-label="엽서의 시간대">
       <button type="button" data-sky="day" aria-pressed="true">${icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')}낮</button>
       <button type="button" data-sky="night" aria-pressed="false">${icon('<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>')}밤</button>
      </div>
      <div class="g163write">
       <label for="g163Text">엽서에 쓸 한마디</label><span id="g163Count"></span>
       <input id="g163Text" autocomplete="off" enterkeyhint="done" spellcheck="false" placeholder="여기에 직접 써 보세요" maxlength="120" aria-describedby="g163Count">
      </div>
      <div class="g163buttons">
       <button type="button" id="g163Save" disabled>${icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>')}이미지 저장</button>
       <button type="button" id="g163Share" disabled hidden>${icon('<path d="M12 15V3m-5 5 5-5 5 5M5 10H4v10h16V10h-1"/>')}보내기</button>
      </div>
      <p id="g163Note" role="status"></p>
      <button type="button" id="g163Walk">솔이랑 정문부터 걷기 ${icon('<path d="M4 12h15m-6-6 6 6-6 6"/>')}</button>
     </div>
    </div>
   </div>`;
  const q=s=>panel.querySelector(s),input=q('input'),image=q('#g163Print'),save=q('#g163Save'),share=q('#g163Share');
  const busy=q('#g163Load'),note=q('#g163Note'),count=q('#g163Count'),canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d'),skies=[...panel.querySelectorAll('[data-sky]')];
  let disposed=false,composing=false,sharing=false,sky='day',file=null,url='',frame=0,revision=0;
  const photos=new Map(),hits=new Set();
  const record=action=>{
    if(hits.has(action))return;
    hits.add(action);window.Community107?.card?.(action);
  };
  const title=()=>sky==='night'?'겨울밤':'눈 내린 낮';
  const split=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null;
  const letters=s=>split?Array.from(split.segment(s),p=>p.segment):Array.from(s);
  const png=()=>new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  const valid=r=>r===revision&&!disposed;
  function caption(s){
    ctx.fillStyle='#142f55';
    let size=66;
    do{ctx.font='bold '+size+'px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';size--}
    while(size>=32&&ctx.measureText(s).width>953);
    ctx.fillText(s,57,1230,953);
  }
  function photo(key){
    if(!photos.has(key)){
      const img=key==='day'&&dayPhoto?dayPhoto:new Image();
      if(img===dayPhoto)dayPhoto=null; // A failed first request must be retryable.
      else img.src='assets/gate163-'+key+'.webp';
      photos.set(key,img.decode().then(()=>img).catch(e=>{photos.delete(key);throw e}));
    }
    return photos.get(key);
  }
  function draw(src,text,logo){
    ctx.fillStyle='#fffefa';ctx.fillRect(0,0,1080,1350);
    ctx.drawImage(src,34,34,1012,1012);
    ctx.textBaseline='middle';ctx.fillStyle='#1c518b';ctx.lineWidth=3.6;ctx.strokeStyle=ctx.fillStyle;
    ctx.beginPath();ctx.moveTo(75,1141);ctx.bezierCurveTo(70,1135,59,1126,59,1117);
    ctx.arc(75,1117,16,Math.PI,0);ctx.bezierCurveTo(91,1126,80,1135,75,1141);ctx.stroke();
    ctx.beginPath();ctx.arc(75,1117,5,0,2*Math.PI);ctx.fill();
    ctx.font='bold 36px "Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.fillText('서울대학교 정문',107,1121);
    if(logo)ctx.drawImage(logo,871,1096,150,47);
    caption(text);
  }
  const brand=q('.g163bar img'),logoReady=brand.decode().then(()=>brand,()=>null);
  function refresh(){
    if(disposed||composing)return;
    const r=++revision,when=sky;
    const chars=letters(input.value),text=chars.slice(0,30).join('');
    if(chars.length>30)input.value=text;
    count.textContent=Math.min(chars.length,30)+' / 30';
    save.disabled=share.disabled=true;file=null;
    note.textContent='';
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(async()=>{
      try{
        const [src,logo]=await Promise.all([photo(when),logoReady]);
        if(!valid(r))return;
        draw(src,text.trim(),logo);
        const blob=await png();
        if(!valid(r))return;
        if(!blob)throw Error('PNG');
        const next=URL.createObjectURL(blob);
        try{
          const ready=new Image();ready.src=next;
          await ready.decode();
          if(!valid(r)){URL.revokeObjectURL(next);return}
        }catch(e){URL.revokeObjectURL(next);throw e}
        if(url)URL.revokeObjectURL(url);
        url=next;image.src=url;
        image.alt=title()+' 서울대 정문 앞의 솔이. '+text.trim();
        file=new File([blob],'3NU-gate-'+when+'.png',{type:'image/png'});
        busy.hidden=true;image.hidden=false;save.disabled=false;
        let supported=false;
        try{supported=!!navigator.share&&!!navigator.canShare?.({files:[file]})}catch{}
        share.hidden=!supported;share.disabled=!supported||sharing;
        record('preview');
      }catch{
        if(!valid(r))return;
        busy.hidden=false;image.hidden=true;
        busy.textContent='사진을 불러오지 못했어요. 낮이나 밤을 눌러 다시 시도해 주세요.';
      }
    });
  }
  input.value='정말 고생했어. 합격 축하해!';
  input.onfocus=()=>{if(input.value==='정말 고생했어. 합격 축하해!')input.select()};
  // An older encoding can finish while the Korean keyboard is still
  // composing a syllable. Never re-enable Save for the previous text.
  function beginComposition(){
    composing=true;revision++;cancelAnimationFrame(frame);
    file=null;save.disabled=share.disabled=true;
  }
  input.addEventListener('compositionstart',beginComposition);
  input.oninput=e=>{if(e.isComposing)beginComposition();else refresh()};
  input.addEventListener('compositionend',()=>{composing=false;refresh()});
  const viewport=window.visualViewport;
  let fullHeight=viewport?.height||innerHeight;
  function keepInputVisible(){
    if(disposed)return;
    const height=viewport?.height||innerHeight,editing=document.activeElement===input;
    if(!editing)fullHeight=height;
    const compact=editing&&fullHeight-height>86;
    panel.classList.toggle('g163keyboard',compact);
    if(compact){
      panel.style.setProperty('--g163room',Math.floor(height)+'px');
      input.scrollIntoView({block:'nearest'});
    }
  }
  viewport?.addEventListener('resize',keepInputVisible);
  input.onblur=()=>requestAnimationFrame(keepInputVisible);
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.blur()};
  for(const button of skies)button.onclick=()=>{
    sky=button.dataset.sky;
    for(const b of skies)b.setAttribute('aria-pressed',String(b===button));
    refresh();
  };
  save.onclick=()=>{
    if(!file||save.disabled)return;
    const link=document.createElement('a');
    link.href=url;link.download=file.name;panel.append(link);link.click();link.remove();
    record('save');
    note.textContent='저장이 안 되면 엽서를 길게 눌러 보세요.';
  };
  share.onclick=async()=>{
    if(!file||share.disabled||sharing)return;
    sharing=true;share.disabled=true;
    try{
      await navigator.share({files:[file]});
      if(!disposed)record('share');
    }catch(e){
      if(!disposed&&e.name!=='AbortError')note.textContent='이미지를 저장한 뒤 직접 보내 주세요.';
    }finally{
      sharing=false;
      if(!disposed)share.disabled=!file||share.hidden;
    }
  };
  function leave(walk){
    if(disposed)return;
    disposed=true;cancelAnimationFrame(frame);
    viewport?.removeEventListener('resize',keepInputVisible);
    if(walk)record('walk');
    if(url)URL.revokeObjectURL(url);
    canvas.width=canvas.height=0;photos.clear();file=null;
    panel.close();panel.remove();style.remove();
    onExit(walk,sky);
  }
  q('#g163Walk').onclick=()=>leave(true);
  q('[data-home]').onclick=()=>leave(false);
  panel.oncancel=e=>{e.preventDefault();leave(false)};
  document.body.append(panel);panel.showModal();refresh();
}
