/* Immutable capture + one reusable compositor. No HTML interpretation or uploads. */
function createPhotoEditor103(dialog,onResult){
 const controls=document.createElement('section');controls.id='photoEditor103';controls.innerHTML='<label>프레임 <select id="photoFrame103"><option value="none">없음</option><option value="white">흰 여백</option><option value="instant">즉석사진</option><option value="navy">3NU 남색 테두리</option></select></label><div class="photoChecks103"><label><input type="checkbox" data-photo="place">장소명</label><label><input type="checkbox" data-photo="date">촬영 날짜</label><label><input type="checkbox" data-photo="logo">3NU 로고</label></div><label>한 줄 문구 <input id="photoCaption103" maxlength="60" placeholder="30자 이내" autocomplete="off"></label><button id="photoReset103" type="button">원본으로 되돌리기</button>';
 dialog.querySelector('footer').before(controls);const frame=controls.querySelector('select'),caption=controls.querySelector('#photoCaption103'),checks=[...controls.querySelectorAll('[data-photo]')],canvas=document.createElement('canvas'),logo=new Image();logo.src='assets/3nu-mark.svg';let source=null,meta=null,revision=0,pending=Promise.resolve(),count=0;
 const card=new Option('정문 엽서','postcard');card.hidden=true;frame.append(card);
 // Center a square print on the actual gate camera. Keep the original source for resets.
 function drawPostcard(src,opts){
  const unit=Math.min(src.width,src.height),side=Math.min(1440,Math.max(1080,Math.round(unit/4)*4));
  canvas.width=side;canvas.height=side*5/4;
  const ctx=canvas.getContext('2d'),ratio=side/1080;
  ctx.scale(ratio,ratio);
  ctx.fillStyle='#fffef8';ctx.fillRect(0,0,1080,1350);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(src,(src.width-unit)/2,(src.height-unit)/2,unit,unit,44,44,992,992);
  ctx.textBaseline='middle';
  const type=(size,weight)=>{ctx.font=weight+' '+size+'px "Apple SD Gothic Neo","Noto Sans KR",sans-serif'};
  const hasLogo=opts.logo&&logo.complete&&logo.naturalWidth>0;
  const text=opts.text.trim();
  const hasMeta=opts.place||opts.date;
  const labelY=text?1122:1188;
  if(hasMeta){
   let x=57;
   if(opts.place){
    ctx.save();ctx.translate(x+14,labelY-2);ctx.strokeStyle='#195094';ctx.lineWidth=3.8;
    ctx.beginPath();ctx.moveTo(0,18);ctx.bezierCurveTo(-4,14,-14,2,-14,-5);
    ctx.arc(0,-5,14,Math.PI,Math.PI*2);ctx.bezierCurveTo(14,2,4,14,0,18);ctx.stroke();
    ctx.beginPath();ctx.arc(0,-5,4,0,Math.PI*2);ctx.fillStyle=ctx.strokeStyle;ctx.fill();ctx.restore();
    x+=45;type(34,700);ctx.fillStyle='#195094';ctx.fillText(meta.place,x,labelY);x+=ctx.measureText(meta.place).width+32;
   }
   if(opts.date){
    if(opts.place){ctx.fillStyle='#acbbc6';ctx.fillRect(x,labelY-13,2,26);x+=29}
    type(32,500);ctx.fillStyle='#54667c';ctx.fillText(meta.date,x,labelY);
   }
  }
  const y=hasMeta&&text?1220:1188;
  if(text){
   const max=hasLogo?748:966;
   let size=71;type(size,850);
   while(size>30&&ctx.measureText(text).width>max)type(--size,850);
   ctx.fillStyle='#102949';ctx.fillText(text,54,y,max);
  }
  if(hasLogo){
   const w=187,h=w*logo.naturalHeight/logo.naturalWidth;
   ctx.drawImage(logo,1022-w,y-h/2-3,w,h);
  }
 }
 function resetControls(){frame.value='none';caption.value='';checks.forEach(e=>e.checked=false)}
 function render(){if(!source)return Promise.resolve();const rev=++revision,src=source,opts={frame:frame.value,text:[...caption.value].slice(0,30).join(''),...Object.fromEntries(checks.map(e=>[e.dataset.photo,e.checked]))};caption.value=opts.text;const buttons=[...dialog.querySelectorAll('footer button')];buttons.forEach(e=>e.disabled=true);
 pending=(async()=>{if(opts.logo)try{await logo.decode()}catch{}if(rev!==revision||!source)return;if(opts.frame==='postcard'&&meta.gate){drawPostcard(src,opts)}else{const w=src.width,h=src.height,unit=Math.min(w,h),pad=Math.round(unit*(opts.frame==='none'?0:opts.frame==='instant'?.065:.035)),info=opts.text||opts.place||opts.date||opts.logo,bottom=Math.round(unit*(opts.frame==='instant'?.16:info?.09:0));canvas.width=w+2*pad;canvas.height=h+2*pad+bottom;const c=canvas.getContext('2d');c.fillStyle=opts.frame==='navy'?'#101d50':'#faf9f2';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(src,pad,pad);if(info){const text=[opts.place?meta.place:'',opts.date?meta.date:'',opts.text].filter(Boolean).join(' · '),size=Math.max(12,Math.round(unit*.024)),logoW=opts.logo?unit*.095:0,x=Math.max(pad,unit*.025),y=pad+h+bottom*.52+pad/2;c.fillStyle=opts.frame==='navy'?'#faf9f2':'#273a4c';c.textBaseline='middle';let font=size;c.font='500 '+font+'px sans-serif';const max=canvas.width-2*x-logoW-(opts.logo?unit*.03:0);while(c.measureText(text).width>max&&font>8){font--;c.font='500 '+font+'px sans-serif'}c.fillText(text,x,y,max);if(opts.logo&&logo.complete&&logo.naturalWidth){if(opts.frame==='navy'){c.fillStyle='#faf9f2';c.fillRect(canvas.width-x-logoW-4,y-unit*.026,logoW+8,unit*.052)}c.drawImage(logo,canvas.width-x-logoW,y-logoW*logo.naturalHeight/logo.naturalWidth/2,logoW,logoW*logo.naturalHeight/logo.naturalWidth)}}}const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(rev!==revision||!source)return;if(blob){count++;onResult(blob,{width:canvas.width,height:canvas.height,meta,opts})}buttons.forEach(e=>e.disabled=false)})();return pending;}
 controls.addEventListener('change',e=>{if(e.target!==caption)render()});caption.addEventListener('input',render);controls.querySelector('button').onclick=()=>{resetControls();render()};
 return{async set(copy,metadata){this.clear();source=copy;meta=Object.freeze({...metadata});resetControls();
  card.hidden=card.disabled=!meta.gate;
  if(meta.gate){
   frame.value='postcard';caption.value='반가워, 관악!';
   checks.forEach(e=>e.checked=true);
  }
  await render()},clear(){revision++;if(source)source.width=source.height=0;source=null;meta=null;canvas.width=canvas.height=0;},get pending(){return pending},audit:()=>({source:source?{width:source.width,height:source.height}:null,meta,frame:frame.value,revision,compositions:count})};
}
