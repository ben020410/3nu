'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const {openCommunity,DAY,GAP}=require('../server/community107.cjs');
const {createVisitLog}=require('../server/visit-log123.cjs');
function fixture(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'3nu-tour146-'));
 let n=Date.parse('2026-12-08T23:59:50+09:00');
 const file=path.join(dir,'community.sqlite'),now=()=>n;
 const store=openCommunity(file,{now,environment:'test'}),log=createVisitLog(store,now);
 t.after(()=>{store.close();fs.rmSync(dir,{recursive:true,force:true})});
 function visit(id,data={},excluded=false){
  const event={tab:'newTab146',visible:true,kind:'heartbeat',...data};
  store.track(id,event,excluded);log.remember(id,event);
 }
 return {file,now,store,visit,advance:ms=>n+=ms};
}
test('tour146 counts one successful start and finish per eligible visit, attached to first KST day and first source',t=>{
 const {store,visit,advance}=fixture(t);
 visit('legacy',{kind:'title'});
 visit('a',{kind:'title',source:'tour-reel',tour:'start'});
 visit('a',{source:'instagram',tour:'complete'});
 assert.equal(store.stats(1).tour.completions,0);
 visit('a',{source:'instagram',tour:'start'});
 advance(11000);
 visit('a',{tab:'otherTab146',tour:'start'});
 visit('a',{tour:'complete',visible:false});
 assert.equal(store.stats(7).tour.completions,0);
 visit('a',{tour:'complete'});visit('a',{tour:'complete'});
 assert.equal(store.stats(1).tour.starts,0);
 assert.equal(store.stats(7).visits,2);
 assert.deepEqual(JSON.parse(JSON.stringify(store.stats(7).tour)),{
  visits:1,starts:1,completions:1,campaigns:[{source:'tour-reel',visits:1,explorations:1,starts:1,completions:1}]
 });
 advance(GAP);visit('a',{source:'youtube',tour:'start'});
 assert.equal(store.stats(1).tour.starts,1);
 assert.equal(store.stats(7).tour.starts,2);
 assert.equal(store.stats(7).tour.completions,1);
});
test('tour146 excludes bots, admins and test entries, validates source server-side and aggregates without identities',t=>{
 const {store,visit,now,file}=fixture(t);
 visit('bot',{source:'tour-reel',tour:'start'},true);
 visit('admin',{source:'youtube',tour:'start'});visit('admin',{},true);
 visit('test',{source:'tour-reel',kind:'title'});visit('test',{kind:'enter',tour:'start',name:'테스트'});
 visit('other-name',{source:'https://example.test?name=identity',name:'스누',tour:'fake'});
 visit('normal',{source:['instagram'],kind:'title'});
 const other=openCommunity(file,{now,environment:'other'});
 try{other.track('crossEnvironment',{visible:true,kind:'enter',tab:'otherTab146',source:'snu-bear',tour:'start'})}finally{other.close()}
 const s=store.stats('all');
 assert.equal(s.visits,2);assert.equal(s.tour.visits,2);assert.equal(s.tour.starts,0);
 assert.equal(s.tour.campaigns.length,1);assert.equal(s.tour.campaigns[0].source,'untagged');
 assert.doesNotMatch(JSON.stringify(s.tour),/other-name|스누|identity|youtube|tour-reel|snu-bear/);
 assert.doesNotMatch(JSON.stringify(store.db.prepare('SELECT * FROM tour_visits146').all()),/identity|example|스누/);
});
test('tour146 aggregate survives authorized retention and expires with its parent day',t=>{
 const {store,visit,advance}=fixture(t);
 visit('a',{source:'tour-quiz',tour:'start'});visit('a',{tour:'complete'});
 visit('b',{source:'tour-quiz',kind:'title'});visit('c',{source:'youtube',tour:'start'},true);
 const before=store.stats('all').tour;
 advance(40*DAY);
 const apply=()=>store.retention.apply({enabled:true},{approved:true});
 apply();apply();
 assert.deepEqual(store.stats('all').tour,before);
 assert.equal(store.db.prepare('SELECT count(*) n FROM tour_visits146').get().n,0);
 assert.equal(store.db.prepare('SELECT count(*) n FROM tour_daily146').get().n,1);
 advance(366*DAY);apply();
 assert.equal(store.db.prepare('SELECT count(*) n FROM tour_daily146').get().n,0);
 assert.equal(store.stats('all').tour.starts,0);
});
test('tour146 client filters unknown or repeated sources before sending and defers hidden starts',async()=>{
 for(const [search,source] of [['?from=tour-reel&name=secret','tour-reel'],['?from=secret','untagged'],['?from=instagram&from=secret','untagged']]){
  const sent=[],handlers={},ctx={window:{location:{search}},document:{hidden:false,addEventListener:(k,v)=>handlers[k]=v},URLSearchParams,
   addEventListener:()=>{},crypto:{randomUUID:()=> 'testtab00'},AbortController,setTimeout,clearTimeout,setInterval:()=>{},Drafts113:{configure:()=>{}},
   fetch:async(url,options)=>{if(url==='/api/session')return{ok:true,json:async()=>({csrf:'test',environment:'test'})};sent.push(JSON.parse(options.body));return{ok:true}}};
  vm.runInNewContext(fs.readFileSync(path.resolve('dist/community107.js'),'utf8'),ctx);
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  await flush();const api=ctx.window.Community107;api.enter('');await flush();
  ctx.document.hidden=true;api.tour('start');await flush();assert.equal(sent.length,2);
  ctx.document.hidden=false;handlers.visibilitychange();await flush();api.tour('complete');await flush();
  assert.equal(sent[0].source,source);assert.equal(sent[1].source,'untagged');
  assert.deepEqual(sent.map(r=>r.tour).filter(Boolean),['start','complete']);
  assert.doesNotMatch(JSON.stringify(sent),/secret|\?from=/);
 }
});
