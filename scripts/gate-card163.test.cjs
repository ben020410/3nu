'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const {openCommunity,DAY,GAP}=require('../server/community107.cjs');

function campaign(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'3nu-gate-test-'));
 let time=Date.parse('2026-12-18T23:59:55+09:00');
 const store=openCommunity(path.join(root,'stats.sqlite'),{environment:'test',now:()=>time});
 store.beginCollection();
 t.after(()=>{store.close();fs.rmSync(root,{recursive:true,force:true})});
 function send(id,attrs={},excluded=false){
   store.track(id,{tab:'visit163',visible:true,kind:'title',...attrs},excluded);
 }
 return {store,send,tick:ms=>time+=ms};
}
test('postcards follow the first source, count each action once and never count as campus photos',t=>{
 const {store,send,tick}=campaign(t);
 send('untagged',{source:'untagged'});
 assert.equal(store.stats(7).cards,null);
 send('one',{source:'ig-gate',card:'preview'});
 send('one',{source:'ig-gate-story',card:'preview'});
 send('one',{source:'ig-gate-story',card:'save',metrics:['p:save']});
 send('one',{card:'save'});send('one',{card:'walk'});
 send('one',{kind:'enter',metrics:['m:fresh']});
 send('two',{source:'ig-gate-story',card:'preview'});
 send('two',{card:'share'});send('two',{card:'share'});
 tick(6000);
 const s=store.stats(7);
 assert.equal(s.visits,3);
 assert.deepEqual(s.cards.since,{date:'2026-12-18',time:'23:59',basis:'listening'});
 assert.deepEqual(s.cards.rows.find(r=>r.source==='ig-gate'),{source:'ig-gate',visits:1,preview:1,save:1,share:0,walk:1,explorations:1});
 assert.deepEqual(s.cards.rows.find(r=>r.source==='ig-gate-story'),{source:'ig-gate-story',visits:1,preview:1,save:0,share:1,walk:0,explorations:0});
 assert.equal(s.campus.photos,0);assert.equal(s.campus.modes.fresh,1);assert.equal(s.tour.starts,0);
 assert.equal(store.stats(1).cards,null);
 tick(GAP);send('two',{source:'ig-gate',card:'preview'});
 assert.equal(store.stats(1).cards.rows[0].visits,1);
});
test('postcard records ignore arbitrary payloads, inactive views, excluded visitors and attempts via metrics',t=>{
 const {store,send}=campaign(t);
 send('old',{source:'instagram'}); send('old',{source:'ig-gate',card:'walk'});
 send('hidden',{source:'ig-gate',visible:false,card:'save'});
 send('excluded',{source:'ig-gate',card:'share'},true);
 send('other',{source:'ig-301',card:'preview'});
 send('other',{kind:'enter',metrics:['c:ig-gate/walk','p:save']});
 send('known',{source:'ig-gate-story',card:'가상 입력 내용'});
 send('known',{card:['share']});
 send('known',{card:{text:'가상 입력 내용'}});
 send('known',{kind:'leave',card:'walk'});send('known',{visible:false,card:'save'});
 const stats=store.stats('all');
 assert.equal(stats.campus.photos,1);
 assert.deepEqual(stats.cards.rows,[{source:'ig-gate-story',visits:1,preview:0,save:0,share:0,walk:0,explorations:0}]);
 assert.equal(store.db.prepare("SELECT count(*) n FROM campus_hits146 WHERE kind='c'").get().n,0);
 assert.doesNotMatch(JSON.stringify(stats),/가상 입력 내용/);
});
test('daily retention preserves aggregate actions and expires them with the matching visit day',t=>{
 const {store,send,tick}=campaign(t);
 send('one',{source:'ig-gate',card:'preview'});send('one',{card:'share'});send('one',{kind:'enter',metrics:['m:fresh','p:save']});
 const initial=store.stats('all');
 const archive=()=>store.retention.apply({enabled:true},{approved:true});
 tick(40*DAY);archive();archive();
 const later=store.stats('all');
 assert.deepEqual(later.cards,initial.cards);assert.deepEqual(later.campus,initial.campus);
 assert.equal(store.stats(7).cards,null);
 assert.equal(store.db.prepare("SELECT count(*) n FROM campus_hits146 WHERE kind='c'").get().n,0);
 assert.equal(store.db.prepare("SELECT count(*) n FROM campus_daily146 WHERE kind='c'").get().n,2);
 tick(366*DAY);archive();
 assert.equal(store.stats('all').cards,null);
 assert.equal(store.db.prepare("SELECT count(*) n FROM campus_daily146 WHERE kind='c'").get().n,0);
});
test('direct links send only allowed source and action codes, without URL extras or free text',async()=>{
 for(let tag of ['ig-gate','ig-gate-story','ig-220','ig-301','ig-library','ig-gate&from=ig-301','unrecognised']){
   const sent=[],ctx={window:{location:{search:'?from='+tag+'&text=secret'}},document:{hidden:false,addEventListener:()=>{}},URLSearchParams,
     addEventListener:()=>{},crypto:{randomUUID:()=> 'testtab163'},AbortController,setTimeout,clearTimeout,setInterval:()=>{},Drafts113:{configure:()=>{}},
     fetch:async(url,opt)=>{if(url==='/api/session')return{ok:true,json:async()=>({csrf:'test',environment:'test'})};sent.push(JSON.parse(opt.body));return{ok:true}}};
   vm.runInNewContext(fs.readFileSync(path.resolve('dist/community107.js'),'utf8'),ctx);
   const api=ctx.window.Community107;
   api.card('secret');api.card('preview');ctx.document.hidden=true;api.card('save');
   ctx.document.hidden=false;api.enter('');api.card('walk');
   await new Promise(done=>setImmediate(done));
   assert.equal(sent[0].source,tag.includes('&')||tag==='unrecognised'?'untagged':tag);
   assert.deepEqual(sent.filter(e=>e.card).map(e=>e.card),['ig-gate','ig-gate-story'].includes(tag)?['preview']:[]);
   assert.doesNotMatch(JSON.stringify(sent),/secret/);
 }
});
test('only the route on the entry link can report a start and a later arrival',t=>{
 const {store,send,tick}=campaign(t);
 const signal=(id,walkLink,more={})=>send(id,{kind:'heartbeat',walkLink,...more});
 for(const id of ['one','two','three'])send(id,{source:'ig-301'});
 send('one',{kind:'enter',metrics:['m:fresh']});
 signal('one','ig-301/arrival');signal('one','ig-220/start');
 signal('one','ig-301/start/extra');signal('one','ig-301/start',{visible:false});
 signal('two','ig-301/start',{kind:'title'});signal('two',{kind:'start'});
 const row=()=>store.stats('all').walks.rows[0];
 assert.equal(row().arrival,0);assert.equal(row().start,0);
 signal('one','ig-301/start');signal('one','ig-301/start');
 signal('one','ig-220/arrival');assert.equal(row().arrival,0);
 signal('one','ig-301/arrival');signal('one','ig-301/arrival');
 signal('two','ig-301/start');
 assert.deepEqual(row(),{source:'ig-301',visits:3,explorations:2,start:2,arrival:1});
 assert.equal(store.stats('all').cards,null);assert.equal(store.stats('all').campus.photos,0);
 const before=row();tick(41*DAY);store.retention.apply({enabled:true},{approved:true});
 assert.deepEqual(row(),before);assert.equal(store.stats(7).walks,null);
});
