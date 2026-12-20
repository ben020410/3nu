(()=>{'use strict';const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};let csrf='',next=null,panel='stats';const message=s=>$('adminMessage').textContent=s;
async function api(url,method='GET',body){const r=await fetch(url,{method,cache:'no-store',headers:method==='GET'?{}:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:method==='GET'?undefined:JSON.stringify(body||{})}),data=await r.json();if(!r.ok){if(r.status===401){$('adminContent').hidden=true;$('adminLogin').hidden=false;$('adminLogout').hidden=true}throw Error(data.error+(data.retryAfter?' ('+data.retryAfter+'초 후)':''))}return data}
async function ready(){try{const a=await api('/api/admin/session');csrf=a.csrf;$('adminLogin').hidden=true;$('adminContent').hidden=false;$('adminLogout').hidden=false;message('');await stats()}catch(e){if(csrf)message(e.message)}}
$('adminLogin').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{const a=await api('/api/admin/login','POST',{password:$('adminPassword').value});csrf=a.csrf;$('adminPassword').value='';await ready()}catch(e){message(e.message)}finally{b.disabled=false}};
$('adminLogout').onclick=async()=>{try{await api('/api/admin/logout','POST');csrf='';$('adminContent').hidden=true;$('adminLogin').hidden=false;$('adminLogout').hidden=true;message('로그아웃했습니다.')}catch(e){message(e.message)}};
function duration(ms){return Math.round(ms/1000)+'초'}let statsSerial = 0;
function coverage146(id,info,from) {
 const node=$(id);
 if(!info){node.textContent='집계 시작일을 확인할 수 없습니다.';return}
 const first=info.basis==='first-record';
 const label=first?'보관된 첫 기록 '+info.date+' (KST)':info.date+' '+info.time+' (KST)부터 집계';
 const note=first?' · 도입 시각은 확인되지 않습니다.':'';
 const partial=from && (from<info.date || (from===info.date && !first));
 node.replaceChildren(el('strong',label),document.createTextNode(note+(partial?' 이전 기간은 0건으로 간주하지 않습니다.':'')));
}
const sourceNames163={'ig-gate':'정문 엽서 · 프로필','ig-gate-story':'정문 엽서 · 스토리','ig-220':'정문 → 220동','ig-301':'정문 → 301동','ig-library':'정문 → 중앙도서관'};
function renderCards163(cards,from,walk=false) {
 const section=$(walk?'adminWalk163':'adminCard163'),rows=$(walk?'walkRows163':'cardRows163');
 rows.replaceChildren();section.hidden=!cards?.rows?.length;
 if(section.hidden)return;
 coverage146(walk?'walkSince163':'cardSince163',cards.since,from);
 for(const r of cards.rows){
  const row=el('tr'),label=sourceNames163[r.source]||'기타';
  const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—';
  const values=walk?[label,r.visits,r.explorations,r.start,r.arrival,pct(r.arrival,r.start)]:
    [label,r.visits,r.preview,r.save,r.share,r.walk,r.explorations,pct(r.explorations,r.visits)];
  const headers=section.querySelectorAll('thead th');
  values.forEach((v,i)=>{
   const cell=el('td',v);
   cell.dataset.label=headers[i].textContent;
   row.append(cell);
  });
  rows.append(row);
 }
}
function renderTour146(tour, visits, since, from) {
 const section=$('adminTour146'), rows=$('tourRows146');
 section.hidden=!tour;
 rows.replaceChildren();
 if(!tour)return;
 coverage146('tourSince146',since,from);
 rows.closest('.tableScroll107').hidden=!tour.visits;
 if(!tour.visits){
  $('tourSummary146').textContent='이 기간에는 유입 경로와 투어를 집계한 방문이 없습니다.';
  return;
 }
 const labels={...sourceNames163,'tour-reel':'캠퍼스 투어 릴스','tour-quiz':'투어 퀴즈','snu-bear':'스누베어',instagram:'인스타그램',youtube:'유튜브',untagged:'유입 코드 없음'};
 const rate=r=>r.starts?(100*r.completions/r.starts).toFixed(1)+'%':'—';
 $('tourSummary146').textContent='투어 시작 '+tour.starts+'건 · 완료 '+tour.completions+'건 · 완료율 '+rate(tour)
  +' · 유입 집계 '+tour.visits+'건'+(visits>tour.visits?' (이전 버전 등 미집계 '+(visits-tour.visits)+'건 제외)':'');
 for(const item of tour.campaigns){
  const row=el('tr');
  for(const value of [labels[item.source]||'유입 코드 없음',item.visits,item.explorations,item.starts,item.completions,rate(item)])row.append(el('td',value));
  rows.append(row);
 }
}
function renderCampus146(data, since, from) {
 const section=$('adminCampus146');
 section.hidden=!data;
 if(!data)return;
 coverage146('campusSince146',since,from);
 const {modes,photos}=data, total=modes.tour+modes.free+modes.fresh;
 const fmt=n=>n.toLocaleString('ko-KR');
 const empty=!(total||photos||data.buildings.length||data.facilities.length);
 const cards=[['캠퍼스 투어',modes.tour],['자유롭게 둘러보기',modes.free],['새내기 안내',modes.fresh],['사진 저장',photos]];
 $('campusCards146').replaceChildren(...cards.map(([name,count],i)=>{
  const node=el('div'), value=i===3?'저장 요청 방문':total?(100*count/total).toFixed(1)+'%':'기록 없음';
  node.append(el('span',name),el('strong',empty||(!total&&i<3)?'—':fmt(count)+'건'),el('small',value));
  return node;
 }));
 $('campusScope146').textContent=empty?'이 기간에는 새 항목을 집계한 방문이 없습니다. — 표시는 0건을 뜻하지 않습니다.':
  (total?'비율은 첫 모드가 기록된 방문 '+fmt(total)+'건을 기준으로 계산합니다. ':'이 기간에 첫 모드 기록은 없습니다. ')+'사진은 저장을 요청한 방문당 한 번만 세며 기기에 저장됐는지는 확인하지 않습니다.';
 function rank(id,items) {
  const list=$(id);
  list.replaceChildren(...items.map(({label,hits},index)=>{
   const item=el('li');item.append(el('small',index+1),el('span',label),el('strong',fmt(hits)+'건'));return item;
  }));
  if(!items.length)list.append(el('li','이 기간에는 기록이 없습니다.'));
 }
 rank('campusBuildings146',data.buildings);
 rank('campusFacilities146',data.facilities);
}
async function stats() {
 const serial = ++statsSerial;
 const period = $('adminDays').value;
 $('adminRange').textContent = '불러오는 중…';
 try {
  const s = await api('/api/admin/stats?days=' + period);
  if (serial !== statsSerial || panel !== 'stats') return;
  $('adminTestNickname124').checked = s.testNicknameExclusion === true;
  const environment = {development:'로컬 개발',test:'검증',production:'운영'}[s.environment] || '별도 환경';
  $('adminEnvironment').textContent = environment + ' 데이터 · KST · ' + new Date(s.asOf).toLocaleTimeString('ko-KR', {timeZone:'Asia/Seoul'});
  const range = s.fromDate === s.toDate ? s.toDate : s.fromDate + ' ~ ' + s.toDate;
  $('adminRange').textContent = s.fromDate ? '조회 기간 · ' + range + ' (KST)' : '집계할 방문이 아직 없습니다.';
  const metrics = [['현재 탐험 중', s.active], ['기간 방문', s.visits], ['기간 고유 브라우저', s.uniqueVisitors],
   ['재방문 브라우저', s.returningVisitors], ['탐험 시작', s.explorations], ['평균 활성 탐험', duration(s.averageActiveMs)], ['누적 방문', s.totalVisits]];
  $('adminMetrics').replaceChildren(...metrics.map(([name, value]) => {
   const card = el('div'); card.className = 'metric107';
   card.append(el('small', name), el('strong', value ?? '—'));
   return card;
  }));
  const rows = document.createDocumentFragment();
  for (const day of s.daily) {
   const row = el('tr');
   for (const value of [day.date, day.visits, day.uniqueVisitors, day.returningVisitors, day.explorations, duration(day.averageActiveMs)])
    row.append(el('td', value ?? '—'));
   rows.append(row);
  }
  $('adminDaily').replaceChildren(rows);
  renderCards163(s.cards,s.fromDate);
  renderCards163(s.walks,s.fromDate,true);
  renderCampus146(s.campus,s.coverage?.campus,s.fromDate);
  renderTour146(s.tour,s.visits,s.coverage?.tour,s.fromDate);
  $('adminDefinitions').replaceChildren(...Object.values(s.definitions).map(t => el('p', t)));
  message('');
 } catch (error) {
  if (serial !== statsSerial || panel !== 'stats') return;
  $('adminRange').textContent = '조회하지 못했습니다. 새로고침해 주세요.';
  renderCards163(null);
  renderCards163(null,null,true);
  renderCampus146(null);
  renderTour146(null);
  $('adminMetrics').replaceChildren(); $('adminDaily').replaceChildren(); $('adminDefinitions').replaceChildren();
  message(error.message);
 }
}
$('adminRefresh').onclick=stats;$('adminDays').onchange=stats;$('adminExport').onclick=async()=>{try{const r=await fetch('/api/admin/export?days='+$('adminDays').value,{cache:'no-store'});if(!r.ok)throw Error('로그인 후 다시 내려받아 주세요.');const url=URL.createObjectURL(await r.blob()),a=el('a');a.href=url;a.download='3nu-visits.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){message(e.message)}};
$('adminExclude').onclick=async()=>{try{await api('/api/admin/exclusion','POST',{exclude:true});message('이 브라우저의 이후 접속을 통계에서 제외합니다. 현재 방문도 다음 heartbeat에 제외됩니다.')}catch(e){message(e.message)}};
async function posts(append=false){try{const r=await api('/api/admin/posts'+(append&&next?'?before='+next:''));if(!append)$('adminPostList').replaceChildren();for(const p of r.posts){const row=el('article');row.className='adminPost';row.append(el('strong',`#${p.id} · ${p.name} · ${p.status==='hidden'?'숨김':'공개'}`),el('p',p.body));for(const report of p.reportDetails){const t=el('p',`${report.reason} · ${report.state==='open'?'확인 전':'처리 완료'} · ${new Date(report.at).toLocaleString('ko-KR')}`);t.className='warning';row.append(t)}for(const [action,label]of[[p.status==='hidden'?'restore':'hide',p.status==='hidden'?'복원':'숨기기'],['resolve','신고 처리 완료'],['delete','삭제']]){const b=el('button',label);b.onclick=async()=>{if(action==='delete'&&!confirm('글 본문을 영구 삭제할까요? 되돌릴 수 없습니다.'))return;b.disabled=true;try{await api('/api/admin/posts/'+p.id,'POST',{action});await posts()}catch(e){message(e.message);b.disabled=false}};row.append(b)}$('adminPostList').append(row)}if(!$('adminPostList').children.length)$('adminPostList').append(el('p','등록된 글이 없습니다.'));next=r.next;$('adminMore').hidden=!next;message('')}catch(e){message(e.message)}}
let visitNext=null,visitSerial=0,visitQuery=new URLSearchParams();
const visitTime=value=>new Date(value).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false});
async function visits(append=false){const serial=++visitSerial;$('visitMore123').disabled=true;
 if(!append){visitNext=null;visitQuery=new URLSearchParams({from:$('visitFrom123').value,to:$('visitTo123').value,excluded:$('visitExcluded123').checked?'1':'0'});$('visitRows123').replaceChildren();$('visitMore123').hidden=true;$('visitSummary123').textContent='불러오는 중…';}
 try{const d=await api('/api/admin/visits?'+visitQuery+(append&&visitNext?'&before='+visitNext:''));if(serial!==visitSerial||panel!=='visits')return;
 for(const r of d.items){const row=el('tr');[visitTime(r.start),r.name||'-',visitTime(r.last),duration(r.activeMs),r.explored?'입장':'미입장',r.returningVisit?'재방문':'첫 방문',r.excluded?r.testVisit?'제외 · 테스트':'제외':'포함'].forEach(v=>row.append(el('td',v)));$('visitRows123').append(row)}
 visitNext=d.next;$('visitMore123').hidden=!visitNext;$('visitSummary123').textContent=(!visitQuery.get('from')&&!visitQuery.get('to')?'전체 기간 · ':'')+'총 '+d.total+'건 · '+$('visitRows123').children.length+'건 표시'+(d.oldest!==null?' · 가장 오래된 접속 '+visitTime(d.oldest):'')+' · 조회 '+visitTime(d.asOf);message('');
 }catch(e){if(serial!==visitSerial)return;$('visitSummary123').textContent='조회하지 못했습니다. 조건을 확인하고 다시 조회해 주세요.';message(e.message)}finally{if(serial===visitSerial)$('visitMore123').disabled=false}}
$('visitAllDates').onclick = () => {
 $('visitFrom123').value = '';
 $('visitTo123').value = '';
 visits();
};
$('visitFilters123').onsubmit=e=>{e.preventDefault();visits()};$('visitMore123').onclick=()=>visits(true);
let bulletinNext=null,editId=null,noticeKey=crypto.randomUUID(),loadSerial=0;
function resetNotice(){editId=null;noticeKey=crypto.randomUUID();$('noticeEditor112').reset();$('noticeHeading112').textContent='새 공지'}
$('noticeNew112').onclick=resetNotice;
$('noticeEditor112').onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector('[type=submit]');button.disabled=true;try{await api('/api/admin/notices'+(editId?'/'+editId:''),editId?'PUT':'POST',{key:noticeKey,title:$('noticeTitle112').value,body:$('noticeBody112').value,status:$('noticeStatus112').value});resetNotice();await bulletin()}catch(e){message(e.message)}finally{button.disabled=false}};
async function bulletin(append=false){const kind=panel,serial=++loadSerial;if(!append){$('bulletinList112').replaceChildren(el('p','불러오는 중…'));$('bulletinMore112').hidden=true;}$('noticeEditor112').hidden=kind!=='notices';$('bulletinPrivacy112').textContent=kind==='feedback'?'피드백은 관리자에게만 보입니다. 삭제하면 본문을 복구할 수 없습니다.':'공개 상태의 공지만 시작 화면에 표시됩니다.';try{const d=await api('/api/admin/'+kind+(append&&bulletinNext?'?before='+bulletinNext:''));if(serial!==loadSerial||panel!==kind)return;const list=$('bulletinList112');if(!append)list.replaceChildren();for(const item of d.items){const row=el('article');row.className='adminPost bulletin112';row.append(el('strong','#'+item.id+' · '+(item.title||'비공개 피드백')+' · '+({published:'공개',draft:'임시 저장',new:'확인 전',resolved:'처리 완료'}[item.status]||item.status)),el('small',new Date(item.updated).toLocaleString('ko-KR')),el('p',item.body));const actions=kind==='notices'?[['edit','수정'],['delete','삭제']]:[[item.status==='resolved'?'reopen':'resolve',item.status==='resolved'?'다시 열기':'처리 완료'],['delete','삭제']];for(const [action,label]of actions){const b=el('button',label);b.onclick=async()=>{if(action==='edit'){editId=item.id;$('noticeTitle112').value=item.title;$('noticeBody112').value=item.body;$('noticeStatus112').value=item.status;$('noticeHeading112').textContent='공지 #'+item.id+' 수정';$('noticeTitle112').focus();return}if(action==='delete'&&!confirm('본문을 영구 삭제할까요?'))return;b.disabled=true;try{await api('/api/admin/'+kind+'/'+item.id,kind==='notices'?'DELETE':'POST',{action});await bulletin()}catch(e){message(e.message);b.disabled=false}};row.append(b)}list.append(row)}if(!list.children.length)list.append(el('p','등록된 내용이 없습니다.'));bulletinNext=d.next;$('bulletinMore112').hidden=!d.next;message('')}catch(e){message(e.message)}}
$('bulletinMore112').onclick=()=>bulletin(true);
let chatNext=null,chatSerial=0;
async function chats(append=false){const serial=++chatSerial;$('chatMore127').disabled=true;try{const r=await api('/api/admin/chat'+(append&&chatNext?'?before='+chatNext:''));if(serial!==chatSerial||panel!=='chat')return;if(!append)$('chatRows127').replaceChildren();for(const c of r.items){const row=el('article');row.className='adminPost';row.append(el('strong',c.name+' · 채널 '+c.channel),el('small',visitTime(c.at)+' (KST)'),el('p',c.body));$('chatRows127').append(row)}chatNext=r.next;$('chatMore127').hidden=!chatNext;if(!$('chatRows127').children.length)$('chatRows127').append(el('p','보관 중인 채팅이 없습니다.'));message('')}catch(e){message(e.message)}finally{if(serial===chatSerial)$('chatMore127').disabled=false}}
$('chatRefresh127').onclick=()=>chats();$('chatMore127').onclick=()=>chats(true);
$('adminMore').onclick=()=>posts(true);document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{panel=b.dataset.panel;visitSerial++;chatSerial++; document.querySelectorAll('[data-panel]').forEach(n=>n.classList.toggle('selected',n===b));$('adminStats').hidden=panel!=='stats';$('adminVisits').hidden=panel!=='visits';$('adminPosts').hidden=panel!=='posts';$('adminChat127').hidden=panel!=='chat';$('adminBulletin').hidden=!['notices','feedback'].includes(panel);panel==='stats'?stats():panel==='visits'?visits():panel==='posts'?posts():panel==='chat'?chats():bulletin()});ready();

$('adminTestNickname124').onchange=async()=>{const e=$('adminTestNickname124');e.disabled=true;try{const r=await api('/api/admin/test-nickname-exclusion','POST',{enabled:e.checked});e.checked=r.enabled;message('이후 입장부터 적용합니다. 이미 제외한 방문은 유지됩니다.')}catch(err){e.checked=!e.checked;message(err.message)}finally{e.disabled=false}};

})();
