'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const {openCommunity,DAY,GAP}=require('../server/community107.cjs');
const {createVisitLog}=require('../server/visit-log123.cjs');
const labels=require('../server/campus-catalog146.cjs'),{catalog,facilityKey}=require('./build-campus-catalog146.cjs');

function fixture(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'3nu-campus146-'));
 let n=Date.parse('2026-12-08T23:59:50+09:00');
 const now=()=>n,store=openCommunity(path.join(dir,'community.sqlite'),{now,environment:'test'}),log=createVisitLog(store,now);
 t.after(()=>{store.close();fs.rmSync(dir,{recursive:true,force:true})});
 function hit(id,metrics,opts={},excluded=false){
   const event={tab:'testtab146',kind:'heartbeat',visible:true,metrics,...opts};
   store.track(id,event,excluded);log.remember(id,event);
 }
 return {store,hit,advance:ms=>n+=ms};
}
test('campus146 first mode wins across tabs and visits deduplicate each action on their KST start day',t=>{
 const {store,hit,advance}=fixture(t);
 hit('first',['m:fresh','p:save'],{kind:'title'});
 hit('first',['m:free','b:148286730','f:01','p:save','p:save'],{kind:'enter'});
 advance(11000);
 hit('first',['m:tour','b:148286730','f:01','p:save'],{tab:'secondTab'});
 hit('next',['m:fresh','b:148286730']);
 hit('next',['f:03'],{kind:'leave',visible:false});
 assert.deepEqual(store.stats(1).campus.modes,{tour:0,free:0,fresh:1});
 const s=store.stats(7).campus;
 assert.deepEqual(s.modes,{tour:0,free:1,fresh:1});
 assert.deepEqual(s.buildings,[{label:'중앙도서관 본관(62동)',hits:2}]);
 assert.equal(s.photos,1);assert.equal(s.facilities.length,2);
 advance(GAP);
 hit('first',['m:tour','b:148286730','f:01','p:save']);
 assert.equal(store.stats('all').campus.photos,2);
 assert.equal(store.stats('all').campus.facilities[0].hits,2);
});
test('campus146 ignores malformed, unlisted, test, bot, excluded and hidden data',t=>{
 const {store,hit}=fixture(t);
 const valid=['m:tour','p:save','f:01','b:148286730'];
 hit('excluded',valid);hit('excluded',valid,{},true);
 hit('bot',valid,{},true);
 hit('tester',valid,{kind:'enter',name:'테스트'});
 hit('other',valid,{visible:false});
 hit('bad',['b:99999999','f:free text','p:screenshot',{},'m:__proto__','__proto__','m:tour?query=secret',null,'f:constructor']);
 hit('bad',Array(25).fill('m:tour'));
 hit('bad',{key:'raw-user-input'});
 assert.deepEqual(store.stats('all').campus,{modes:{tour:0,free:0,fresh:0},photos:0,buildings:[],facilities:[]});
 assert.doesNotMatch(JSON.stringify(store.db.prepare('SELECT * FROM campus_hits146').all()),/secret|99999999|free text|raw-user-input|screenshot/);
});
test('campus146 visit deletion archives only totals and expires them with existing retention',t=>{
 const {store,hit,advance}=fixture(t);
 hit('a',['m:tour','b:148286730','p:save','f:02'],{source:'tour-quiz',tour:'start'});
 hit('a',['m:free','f:02'],{tour:'complete'});
 const before=store.stats('all');
 advance(40*DAY);
 const apply=()=>store.retention.apply({enabled:true},{approved:true});
 apply();apply();
 assert.deepEqual(store.stats('all').campus,before.campus);assert.deepEqual(store.stats('all').tour,before.tour);
 assert.equal(store.db.prepare('SELECT count(*) n FROM campus_hits146').get().n,0);
 assert.equal(store.db.prepare('SELECT count(*) n FROM campus_daily146').get().n,4);
 assert.equal(store.stats(7).campus.photos,0);
 advance(366*DAY);apply();assert.equal(store.stats('all').campus.photos,0);
});
test('campus146 accepts only listed facilities and sends stable public codes with no text; catalog matches production labels',async()=>{
 assert.deepEqual(catalog(),labels);
 const sent=[],timers=[],ctx={window:{location:{search:''}},document:{hidden:false,addEventListener(){}},URLSearchParams,
 addEventListener(){},crypto:{randomUUID:()=> 'testtab00'},AbortController,setTimeout,clearTimeout,setInterval:f=>timers.push(f),Drafts113:{configure(){}},
 fetch:async(url,options)=>{if(url==='/api/session')return{ok:true,json:async()=>({csrf:'test',environment:'test'})};sent.push(JSON.parse(options.body));return{ok:true}}};
 for(const file of ['student146','community107'])vm.runInNewContext(fs.readFileSync(path.resolve('dist/'+file+'.js'),'utf8'),ctx);
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 await flush();
 const api=ctx.window.Community107,call=api.metric;
 call('photo');call('mode','fresh');api.enter('');await flush();
 const rows=ctx.window.Student146.rows;
 for(const [i,row] of rows.entries()) {
   call('facility','life-'+row.number+'-'+row.name);
   if(row.shop)call('facility',row.shop);
   if((i+1)%20===0){timers[0]();await flush()}
 }
 for(let i=0;i<8;i++){timers[0]();await flush()}
 call('building','148286730');call('facility','01');call('facility','03');
 call('facility','life-12-secret');call('building','secret');call('photo');call('photo');
 api.leave();await flush();
 const metrics=sent.flatMap(s=>s.metrics||[]);
 for(const row of rows)assert.ok(metrics.includes('f:'+(row.shop||facilityKey(row))),row.name);
 assert.equal(metrics.filter(k=>k==='p:save').length,1);
 assert.ok(metrics.includes('m:fresh')&&metrics.includes('b:148286730')&&metrics.includes('f:01')&&metrics.includes('f:03'));
 assert.doesNotMatch(JSON.stringify(metrics),/secret|life-|[가-힣]/);
});
