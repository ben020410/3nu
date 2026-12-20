'use strict';
const {DatabaseSync}=require('node:sqlite'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {install112,createBulletin112}=require('./bulletin112.cjs'),{retention112}=require('./retention112.cjs');
const {installCards163,cardStatistics163,installCoverage146,installTour146,tourStatistics146,installCampus146,campusStatistics146}=require('./tour-statistics146.cjs');
const {visitStatistics}=require('./visit-statistics.cjs');
const Style125=require('../dist/character-style125.js');
const DAY=86400000,GAP=1800000,LEASE=25000,hash=s=>crypto.createHash('sha256').update(s).digest('hex');
class Problem extends Error{constructor(status,message,retry=0){super(message);Object.assign(this,{status,retry})}}
const fail=(status,message,retry)=>{throw new Problem(status,message,retry)};
function text(input){if(typeof input!=='string')fail(400,'내용을 입력해 주세요.');const s=input.normalize('NFKC').replace(/\r\n?/g,'\n').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'').trim();if(!s||[...s].length>300)fail(400,'내용은 1~300자로 작성해 주세요.');if(/(?:https?:|www\.|[a-z\d-]+\.[a-z]{2,63}(?:\b|\/)|[a-z]+:\/\/)/iu.test(s))fail(400,'외부 링크는 등록할 수 없어요.');return s}
const fingerprint=s=>hash(s.replace(/\s+/g,' ').trim().toLowerCase());
function openCommunity(file,{now=()=>Date.now(),environment='development'}={}){
 fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});const db=new DatabaseSync(file);fs.chmodSync(file,0o600);db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
 const version=db.prepare('PRAGMA user_version').get().user_version;if(version>2)throw Error('Newer database schema; refuse downgrade');
 if(version===0)db.exec(`BEGIN IMMEDIATE;
 CREATE TABLE owners(id TEXT PRIMARY KEY, created INTEGER NOT NULL);
 CREATE TABLE posts(id INTEGER PRIMARY KEY AUTOINCREMENT,owner TEXT NOT NULL REFERENCES owners(id),name TEXT NOT NULL,character TEXT NOT NULL,body TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'visible',created INTEGER NOT NULL,updated INTEGER NOT NULL);
 CREATE TABLE events(id INTEGER PRIMARY KEY,subject TEXT NOT NULL,kind TEXT NOT NULL,at INTEGER NOT NULL,fingerprint TEXT);CREATE INDEX event_lookup ON events(subject,kind,at);
 CREATE TABLE requests(owner TEXT NOT NULL,key TEXT NOT NULL,payload TEXT NOT NULL,post INTEGER NOT NULL,at INTEGER NOT NULL,PRIMARY KEY(owner,key));
 CREATE TABLE reports(post INTEGER NOT NULL REFERENCES posts(id),owner TEXT NOT NULL,reason TEXT NOT NULL,at INTEGER NOT NULL,state TEXT NOT NULL DEFAULT 'open',PRIMARY KEY(post,owner));
 CREATE TABLE visitors(id TEXT PRIMARY KEY,first INTEGER NOT NULL,last INTEGER NOT NULL,session INTEGER,accounted INTEGER NOT NULL,excluded INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE visits(id INTEGER PRIMARY KEY,visitor TEXT NOT NULL REFERENCES visitors(id),start INTEGER NOT NULL,last INTEGER NOT NULL,explored INTEGER NOT NULL DEFAULT 0,active_ms INTEGER NOT NULL DEFAULT 0,returning_visit INTEGER NOT NULL,excluded INTEGER NOT NULL,environment TEXT NOT NULL);CREATE INDEX visit_time ON visits(environment,start);
 CREATE TABLE tabs(visitor TEXT NOT NULL,tab TEXT NOT NULL,playing INTEGER NOT NULL,visible INTEGER NOT NULL,last INTEGER NOT NULL,PRIMARY KEY(visitor,tab));
 PRAGMA user_version=1;COMMIT;`);
 install112(db);
 const recordTour=installTour146(db),recordCampus=installCampus146(db);
 const coverage=installCoverage146(db,environment),links163=installCards163(db);
 function beginCollection(){tx(()=>coverage.begin(now()))}
 const q=(s,...a)=>db.prepare(s).all(...a),one=(s,...a)=>db.prepare(s).get(...a),run=(s,...a)=>db.prepare(s).run(...a);
 function tx(fn){db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}
 let cleanupAt=-Infinity;function cleanup(){const n=now();if(n-cleanupAt<60000)return;run('DELETE FROM events WHERE at <= ?',n-DAY);run('DELETE FROM requests WHERE at <= ?',n-DAY);for(const v of q('SELECT DISTINCT v.* FROM visitors v JOIN tabs t ON t.visitor=v.id WHERE t.last<? AND v.session IS NOT NULL',n-DAY))settle(v,n);run('DELETE FROM tabs WHERE last < ?',n-DAY);cleanupAt=n}
 function rate(subject,kind,max,window,record=true){const n=now(),rows=one('SELECT count(*) n,min(at) first FROM events WHERE subject=? AND kind=? AND at>?',subject,kind,n-window);if(rows.n>=max)fail(429,'잠시 후 다시 시도해 주세요.',Math.max(1,Math.ceil((rows.first+window-n)/1000)));if(record)run('INSERT INTO events(subject,kind,at) VALUES(?,?,?)',subject,kind,n)}
 function owner(id){run('INSERT OR IGNORE INTO owners VALUES(?,?)',id,now())}
 function post(ownerId,key,input,network){cleanup();return tx(()=>{if(typeof key!=='string'||!/^[\w-]{16,80}$/.test(key))fail(400,'올바른 요청 번호가 필요해요.');const body=text(input.body),name=typeof input.name==='string'?input.name.trim().normalize('NFKC'):'';if(!name||[...name].length>20||/[<>\x00-\x1f]/.test(name)||!Style125.kinds.includes(input.character))fail(400,'캐릭터와 이름을 확인해 주세요.');const payload=hash(JSON.stringify(['post113',body])),legacyPayload=hash(JSON.stringify([body,name,input.character])),old=one('SELECT * FROM requests WHERE owner=? AND key=?',ownerId,key);if(old){if(old.payload!==payload&&old.payload!==legacyPayload)fail(409,'요청 번호가 다른 내용에 사용됐어요.');return {id:old.post,replayed:true}}
 const n=now(),events=q("SELECT at,fingerprint FROM events WHERE subject=? AND kind='post' AND at>? ORDER BY at",ownerId,n-DAY);if(events.length>=5)fail(429,'24시간에 글을 5개까지 남길 수 있어요.',Math.ceil((events[0].at+DAY-n)/1000));const last=events.at(-1);if(last&&n-last.at<60000)fail(429,'새 글은 1분 간격으로 남겨 주세요.',Math.ceil((last.at+60000-n)/1000));const fp=fingerprint(body);if(one('SELECT id FROM events WHERE subject=? AND fingerprint=? AND at>?',ownerId,fp,n-DAY))fail(409,'24시간 안에 같은 내용을 다시 등록할 수 없어요.');rate(network,'post-network',60,3600000);owner(ownerId);const id=Number(run('INSERT INTO posts(owner,name,character,body,created,updated) VALUES(?,?,?,?,?,?)',ownerId,name,input.character,body,n,n).lastInsertRowid);run("INSERT INTO events(subject,kind,at,fingerprint) VALUES(?,'post',?,?)",ownerId,n,fp);run('INSERT INTO requests VALUES(?,?,?,?,?)',ownerId,key,payload,id,n);return{id,replayed:false}})}
 function list(ownerId,{mine=false,before=Number.MAX_SAFE_INTEGER,admin=false}={}){const rows=q(`SELECT id,name,character,body,status,created,updated,owner,(SELECT count(*) FROM reports WHERE post=posts.id AND state='open') reports FROM posts WHERE id<? AND ${admin?"status!='deleted'":mine?'owner=?':"status='visible'"} ORDER BY id DESC LIMIT 21`,...([before].concat(!admin&&mine?[ownerId]:[])));return{posts:rows.slice(0,20).map(({owner,...p})=>({...p,mine:owner===ownerId})),next:rows.length>20?rows[19].id:null}}
 function owned(id,o){const p=one('SELECT * FROM posts WHERE id=?',id);if(!p||p.status==='deleted')fail(404,'글을 찾을 수 없어요.');if(p.owner!==o)fail(403,'이 브라우저에서 작성한 글만 수정할 수 있어요.');return p}
 function edit(id,o,body,key){cleanup();return tx(()=>{owned(id,o);const t=text(body),payload=hash(JSON.stringify(['edit',id,t]));if(key!==undefined){if(typeof key!=='string'||!/^[\w-]{16,80}$/.test(key))fail(400,'올바른 요청 번호가 필요해요.');const old=one('SELECT * FROM requests WHERE owner=? AND key=?',o,key);if(old){if(old.payload!==payload)fail(409,'요청 번호가 다른 내용에 사용됐어요.');return{ok:true,replayed:true}}}rate(o,'edit',10,60000);run("INSERT INTO events(subject,kind,at,fingerprint) VALUES(?,'content',?,?)",o,now(),fingerprint(t));run('UPDATE posts SET body=?,updated=? WHERE id=?',t,now(),id);if(key!==undefined)run('INSERT INTO requests VALUES(?,?,?,?,?)',o,key,payload,id,now());return{ok:true}})}
 function remove(id,o){return tx(()=>{owned(id,o);rate(o,'delete',10,60000);run("UPDATE posts SET status='deleted',body='',name='',updated=? WHERE id=?",now(),id);return{ok:true}})}
 function report(id,o,reason){cleanup();return tx(()=>{const p=one("SELECT id FROM posts WHERE id=? AND status='visible'",id);if(!p)fail(404,'글을 찾을 수 없어요.');if(!['도배','부적절한 내용','삭제 요청','기타'].includes(reason))fail(400,'신고 사유를 선택해 주세요.');if(one('SELECT post FROM reports WHERE post=? AND owner=?',id,o))return{ok:true,replayed:true};rate(o,'report',10,3600000);run('INSERT INTO reports(post,owner,reason,at) VALUES(?,?,?,?)',id,o,reason,now());return{ok:true}})}
 function moderate(id,action){if(!['hide','restore','delete','resolve'].includes(action))fail(400,'알 수 없는 작업');return tx(()=>{const p=one("SELECT id FROM posts WHERE id=? AND status!='deleted'",id);if(!p)fail(404,'글을 찾을 수 없어요.');if(action==='resolve')run("UPDATE reports SET state='resolved' WHERE post=?",id);else if(action==='delete')run("UPDATE posts SET status='deleted',body='',name='',updated=? WHERE id=?",now(),id);else run('UPDATE posts SET status=?,updated=? WHERE id=?',action==='hide'?'hidden':'visible',now(),id);return{ok:true}})}
 function settle(v,n){if(!v?.session)return;const t=one('SELECT max(last) last FROM tabs WHERE visitor=? AND playing=1 AND visible=1',v.id);const end=Math.min(n,(t?.last??-Infinity)+LEASE),delta=Math.max(0,end-v.accounted);if(delta)run('UPDATE visits SET active_ms=active_ms+? WHERE id=?',delta,v.session);run('UPDATE visitors SET accounted=? WHERE id=?',n,v.id)}
 function track(id,{tab,kind,visible,source,tour,metrics,card,walkLink},excluded=false){if(typeof tab!=='string'||!/^[\w-]{8,80}$/.test(tab)||!['title','enter','heartbeat','leave'].includes(kind)||typeof visible!=='boolean')fail(400,'Invalid presence');cleanup();return tx(()=>{const n=now();let v=one('SELECT * FROM visitors WHERE id=?',id);if(!v){run('INSERT INTO visitors(id,first,last,accounted,excluded) VALUES(?,?,?,?,?)',id,n,n,n,+excluded);v=one('SELECT * FROM visitors WHERE id=?',id)}settle(v,n);if(excluded&&!v.excluded){run('UPDATE visitors SET excluded=1 WHERE id=?',id);run('UPDATE visits SET excluded=1 WHERE visitor=?',id);v.excluded=1}
 // A hidden/closing page can settle time, but cannot start or prolong a visit.
 const activity=visible&&kind!=='leave';if(activity){const fresh=!v.session||n-v.last>=GAP;if(fresh){const previous=one('SELECT count(*) n FROM visits WHERE visitor=? AND excluded=0',id).n;v.session=Number(run('INSERT INTO visits(visitor,start,last,returning_visit,excluded,environment) VALUES(?,?,?,?,?,?)',id,n,n,+(previous>0),v.excluded,environment).lastInsertRowid);run('DELETE FROM tabs WHERE visitor=?',id)}if(!v.excluded)recordTour(v.session,fresh,source,kind==='title'?undefined:tour);run('UPDATE visitors SET last=?,session=?,accounted=? WHERE id=?',n,v.session,n,id);run('UPDATE visits SET last=?,explored=max(explored,?) WHERE id=?',n,+(kind==='enter'||kind==='heartbeat'),v.session)}
 if(activity && !v.excluded && kind==='title' && card!==undefined)links163.card(v.session,card);
 if(activity && !v.excluded && kind==='heartbeat' && walkLink!==undefined)links163.walk(v.session,walkLink);
 const existingTab=one('SELECT tab,playing FROM tabs WHERE visitor=? AND tab=?',id,tab);
 // A closing tab may flush queued hits, but must never create or revive a visit.
 if(!v.excluded && v.session && kind!=='title' && (activity || (kind==='leave' && existingTab?.playing && n-v.last<GAP)))recordCampus(v.session,metrics);
 if(!existingTab){run('DELETE FROM tabs WHERE visitor=? AND last<?',id,n-LEASE);if(one('SELECT count(*) n FROM tabs WHERE visitor=?',id).n>=12)fail(429,'동시에 열린 창이 많아요.',25)}
 const playing=+(visible&&(kind==='enter'||kind==='heartbeat'));run('INSERT INTO tabs VALUES(?,?,?,?,?) ON CONFLICT(visitor,tab) DO UPDATE SET playing=excluded.playing,visible=excluded.visible,last=excluded.last',id,tab,playing,+visible,n);return{ok:true}})}
 function stats(period = 7) {
  const days = period === 'all' ? 'all' : Number(period);
  if (days !== 'all' && days !== 1 && days !== 7) fail(400, '기간을 확인해 주세요.');
  return tx(() => {
   const n = now();
   for (const visitor of q('SELECT * FROM visitors WHERE session IS NOT NULL')) settle(visitor, n);
   const summary = visitStatistics(db, environment, days, n);
   const active = one(`SELECT count(DISTINCT t.visitor) n FROM tabs t
    JOIN visitors v ON v.id=t.visitor JOIN visits r ON r.id=v.session
    WHERE v.excluded=0 AND r.excluded=0 AND r.environment=? AND t.playing=1 AND t.visible=1 AND t.last>?`,
    environment, n-LEASE).n;
   const definitions = {
    visitor: '브라우저 식별값 기준 추정치 · 사람 수 아님',
    session: '30분 비활동 후 새 방문 · 방문 시작일(KST) 기준',
    returning: '해당 방문 이전 방문 이력이 있는 브라우저',
    average: '탐험을 시작한 방문별 활성 시간의 평균 · 보이는 탭만 합집합 집계',
    expiry: '비정상 종료 시 마지막 heartbeat 이후 최대 25초 오차',
    excluded: '관리자 제외·자동화 추정·설정에 따라 테스트 이름으로 시작한 방문 제외'
   };
   if (summary.uniqueVisitors === null || summary.returningVisitors === null)
    definitions.archived = '— 표시는 일부 날짜가 일별 합계로만 보관되어 기간 내 브라우저 중복을 확인할 수 없는 항목입니다. CSV에서는 빈칸으로 표시합니다.';
   const tour=tourStatistics146(db,environment,summary.fromDate,n);
   return { environment, days, asOf: n, active, ...summary, coverage: coverage.read(), tour, ...cardStatistics163(db,environment,summary.fromDate,n,tour), campus: campusStatistics146(db, environment, summary.fromDate, n), definitions };
  });
 }
 function csv(days){const s=stats(days),rows=[['날짜(KST)','방문','고유 브라우저','재방문 브라우저','탐험 시작','평균 활성 초'],...s.daily.map(r=>[r.date,r.visits,r.uniqueVisitors,r.returningVisitors,r.explorations||0,(r.averageActiveMs/1000).toFixed(1)]),['기간 전체',s.visits,s.uniqueVisitors,s.returningVisitors,s.explorations||0,(s.averageActiveMs/1000).toFixed(1)]];return '\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n')}
 const bulletin=createBulletin112(db,{now,tx,rate,Problem,hash}),retention=retention112(db,now);
 return{db,file,environment,beginCollection,bulletin,retention,owner,rate,post,list,edit,remove,report,moderate,track,stats,csv,cleanup,close:()=>db.close()};
}
module.exports={openCommunity,Problem,hash,text,DAY,GAP,LEASE};
